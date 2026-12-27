package com.ah.web.service;
import com.ah.web.dto.request.ChatRequest;
import com.ah.web.dto.response.ChatResponse;
import com.ah.web.entity.Product;
import com.ah.web.repository.ProductRepository;
import org.springframework.ai.document.Document;
import org.springframework.ai.vectorstore.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.*;
@Service
public class RagChatService {
    private final VectorStore vectors;
    private final ProductRepository products;
    private final ApprovedKnowledge knowledge;
    public RagChatService(VectorStore vectors,ProductRepository products,ApprovedKnowledge knowledge) {
        this.vectors=vectors; this.products=products; this.knowledge=knowledge;
    }
    @Transactional(readOnly=true)
    public ChatResponse chat(ChatRequest request) {
        String question=request.getMessage();
        String refusal=ChatBoundary.refusal(question);
        if(refusal!=null) return answer(refusal);
        String q=ChatBoundary.normalized(question);
        if(q.matches("(?s).*\\b(hi|hello|hey|namaste|namaskar)\\b.*") && q.length()<40) {
            return answer("Namaste! I am Vaidya from Anjaneya Herbals. Tell me a shelf — Hair Care, Face Care, Body Care, Spices, Dry Fruits, or Health & Wellness — or a herb name, and I will list options with prices. You can also ask things like \"hair products under 100\".");
        }
        if(q.contains("wholesale") || q.contains("bulk")) {
            return answer("We are wholesalers since 2003 — raw herbs, powders and oils from our Vijayawada factory, supplied to wellness brands across India. For bulk pricing, use the Wholesale enquiry button on the homepage or download the full catalogue PDF from the footer, then write to us with the items and quantities.");
        }
        if(q.contains("catalogue") || q.contains("catalog") || q.contains("price list")) {
            return answer("Our full Telugu catalogue (hundreds of items) is at anjaneya-herbals.vercel.app/anjaneya-herbals-catalogue.pdf — also linked in the footer. Prices on this website are final for online orders.");
        }
        Shelf shelf=detectShelf(q);
        if(shelf!=null) return shelfAnswer(shelf, priceCap(q));
        var entries=new LinkedHashMap<String,ApprovedKnowledge.Entry>();
        for(var entry:knowledge.match(question)) entries.put(entry.id(),entry);
        var suggestions=new LinkedHashMap<Long,ChatResponse.ProductSuggestion>();
        // Retrieval is restricted to an explicitly versioned, locally managed collection.
        // Rehydrate every result from the DB or approved file; vector payloads are not trusted facts.
        for(Document doc:retrieve(question)) {
            if("knowledge".equals(doc.getMetadata().get("kind"))) {
                knowledge.find(String.valueOf(doc.getMetadata().get("knowledgeId"))).ifPresent(e->{
                    if(e.keywords().stream().anyMatch(ChatBoundary.normalized(question)::contains)) entries.put(e.id(),e);
                });
            } else if("product".equals(doc.getMetadata().get("kind"))) {
                Object id=doc.getMetadata().get("productId");
                if(id instanceof Number n) products.findById(n.longValue()).filter(p->matchesCatalogIntent(question,p)).ifPresent(p->suggestions.put(p.getId(),card(p)));
            }
        }
        // A keyword fallback keeps factual catalog lookup useful during embedding-provider outages.
        if(suggestions.isEmpty()) for(Product product:products.findAll()) {
            if(matchesCatalogIntent(question,product) && suggestions.size()<3) suggestions.put(product.getId(),card(product));
        }
        if(entries.isEmpty() && suggestions.isEmpty()) return answer(ChatBoundary.SCOPE+" I do not have an approved answer for that question.");
        // Answers are assembled directly from reviewed passages. This makes the
        // safety boundary deterministic and removes any local chat-model need.
        List<ApprovedKnowledge.Entry> selected=new ArrayList<>(entries.values());
        StringBuilder reply=new StringBuilder();
        for(var entry:selected.stream().limit(2).toList()) reply.append(entry.text()).append("\nSource: ").append(entry.source()).append("\n\n");
        if(!suggestions.isEmpty()) reply.append("These catalog matches show current prices and availability. Check each product page and package label for details. Product listings are not evidence of medical effectiveness.");
        return new ChatResponse(reply.toString().trim(),suggestions.values().stream().limit(3).toList());
    }

    // ---- Catalogue intent engine (works without any AI keys) ----
    // Maps everyday words to the six shelves so "hair products" lists the
    // hair shelf instead of only name matches. No medical claims: products
    // are presented as shelf browsing with label facts and a follow-up.
    private record Shelf(String slug, String label, List<String> words, String followUp) {}
    private static final List<Shelf> SHELVES = List.of(
        new Shelf("hair-care", "Hair Care", List.of("hair", "dandruff", "scalp", "shampoo", "henna", "mehndi", "grey hair", "gray hair", "hair fall", "hairfall"),
            "Are you looking for a powder to mix as a pack, or something ready to use like our hair wash?"),
        new Shelf("face-care", "Face Care", List.of("face", "glow", "acne", "pimple", "skin", "tan", "pigmentation", "face pack", "multani"),
            "Is your skin usually oily, dry, or sensitive? That helps me narrow the shelf."),
        new Shelf("body-care", "Body Care", List.of("body", "bath", "joint", "muscle", "massage", "soap", "ubtan"),
            "Were you thinking of a bath powder, or something for after-bath care?"),
        new Shelf("spices", "Spices", List.of("spice", "kitchen", "cooking", "masala", "pepper", "cinnamon", "dalchini", "saunf", "fennel"),
            "Is this for daily cooking, or a specific recipe?"),
        new Shelf("dry-fruits", "Dry Fruits", List.of("dry fruit", "dry fruits", "nuts", "almond", "cashew", "raisin", "pistachio", "snack"),
            "For snacking at home, or gifting?"),
        new Shelf("health-wellness", "Health & Wellness", List.of("health", "wellness", "digestion", "gas", "immunity", "energy", "ashwagandha", "triphala", "tonic", "daily"),
            "What is the routine for — morning tonic, digestion after meals, or general daily use?")
    );

    private Shelf detectShelf(String q) {
        Shelf best = null; int bestScore = 0;
        for (Shelf shelf : SHELVES) {
            int score = 0;
            for (String w : shelf.words()) if (q.contains(w)) score += w.contains(" ") ? 3 : 1;
            if (score > bestScore) { bestScore = score; best = shelf; }
        }
        return bestScore > 0 ? best : null;
    }

    private java.math.BigDecimal priceCap(String q) {
        var m = java.util.regex.Pattern.compile("(?:under|below|less than|within|upto|up to|max)\\s*(?:rs\\.?|₹|inr)?\\s*(\\d{2,5})").matcher(q);
        return m.find() ? new java.math.BigDecimal(m.group(1)) : null;
    }

    private ChatResponse shelfAnswer(Shelf shelf, java.math.BigDecimal cap) {
        List<Product> inShelf = products.findAll().stream()
            .filter(p -> p.getCategory() != null && shelf.slug().equals(p.getCategory().getSlug()))
            .filter(p -> p.getStock() != null && p.getStock() > 0)
            .filter(p -> cap == null || p.getPrice().compareTo(cap) <= 0)
            .sorted(Comparator.comparing(Product::getPrice))
            .toList();
        if (inShelf.isEmpty()) {
            return answer("Our " + shelf.label() + " shelf has nothing"
                + (cap != null ? " under ₹" + cap.toPlainString() : " in stock")
                + " right now. Shall I show the closest options instead?");
        }
        // Spread the picks: a classic, a mid pick, a premium pick.
        List<Product> picks = new ArrayList<>();
        picks.add(inShelf.get(0));
        if (inShelf.size() > 2) picks.add(inShelf.get(inShelf.size() / 2));
        if (inShelf.size() > 1) picks.add(inShelf.get(inShelf.size() - 1));
        StringBuilder reply = new StringBuilder();
        reply.append("From our ").append(shelf.label()).append(" shelf (").append(inShelf.size())
             .append(" products").append(cap != null ? ", under ₹" + cap.toPlainString() : "").append("), here are three to start with:\n");
        for (Product p : picks) {
            reply.append("• ").append(p.getName()).append(" — ₹").append(p.getPrice().stripTrailingZeros().toPlainString());
            if (p.getWeight() != null) reply.append(" / ").append(p.getWeight().intValue()).append(" g");
            reply.append("\n");
        }
        reply.append("All are raw, factory-made packs — weight and MRP are printed on every label. ")
             .append(shelf.followUp());
        return new ChatResponse(reply.toString(),
            picks.stream().map(this::card).toList());
    }

    private boolean matchesCatalogIntent(String question, Product product) {
        String q=ChatBoundary.normalized(question);
        if(ChatBoundary.refusal(product.getName())!=null) return false;
        String name=product.getName().toLowerCase(Locale.ROOT);
        return Arrays.stream(name.split("[^a-z]+"))
            .filter(word->word.length()>3 && !Set.of("organic","premium","powder","natural","pure").contains(word))
            .anyMatch(word->q.matches("(?s).*\\b"+java.util.regex.Pattern.quote(word)+"s?\\b.*"));
    }
    private List<Document> retrieve(String q) {
        try { return vectors.similaritySearch(SearchRequest.builder().query(q).topK(8).similarityThreshold(0.55)
            .filterExpression("collection == 'ah-approved-v1'").build()); }
        catch(Exception ignored) { return List.of(); }
    }
    @Transactional(readOnly=true)
    public List<ChatResponse.ProductSuggestion> semanticSearch(String query) {
        if(query==null || query.length()>1000 || ChatBoundary.refusal(query)!=null) return List.of();
        var found=new LinkedHashMap<Long,ChatResponse.ProductSuggestion>();
        for(var doc:retrieve(query)) {
            Object id=doc.getMetadata().get("productId");
            if("product".equals(doc.getMetadata().get("kind")) && id instanceof Number n)
                products.findById(n.longValue()).filter(p->ChatBoundary.refusal(p.getName())==null).ifPresent(p->found.put(p.getId(),card(p)));
        }
        if(found.isEmpty()) products.findAll().stream().filter(p->matchesCatalogIntent(query,p)).limit(8).forEach(p->found.put(p.getId(),card(p)));
        return found.values().stream().limit(8).toList();
    }
    private ChatResponse.ProductSuggestion card(Product p) {
        return new ChatResponse.ProductSuggestion(p.getId(),p.getName(),p.getImageUrl(),p.getPrice(),p.getRating(),
            p.getStock()!=null && p.getStock()>0 ? "In stock" : "Out of stock");
    }
    private ChatResponse answer(String text) { return new ChatResponse(text,List.of()); }
}
