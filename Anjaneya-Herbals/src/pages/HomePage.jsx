import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react';
import { AlmondIcon, CategoryIcon, LeafIcon, MortarIcon, TurmericIcon } from '../components/HerbIcons';
import ProductCard from '../components/ProductCard';
const HerbScene3D = React.lazy(() => import('../components/HerbScene3D'));
import StoreLocator from '../components/StoreLocator';
import { LeafSprig, SpiceScatter } from '../components/Apothecary';
import Footer from '../components/Footer';
import { productsApi } from '../services/api';
import turmericImage from '../assets/hero-turmeric.webp';
import spicesImg from '../assets/category-covers/spices.webp';
import dryFruitsImg from '../assets/category-covers/dry-fruits.webp';
import hairCareImg from '../assets/category-covers/hair-care.webp';
import bodyCareImg from '../assets/category-covers/body-care.webp';
import faceCareImg from '../assets/category-covers/face-care.webp';
import healthImg from '../assets/category-covers/health-wellness.webp';

const CATEGORIES = [
  { slug: 'health-wellness', name: 'Health & Wellness', line: 'Ashwagandha, Triphala, Guduchi & the daily tonics', img: healthImg },
  { slug: 'hair-care', name: 'Hair Care', line: 'Bhrungaraj, Shikakai, Henna — the old way to strong hair', img: hairCareImg },
  { slug: 'face-care', name: 'Face Care', line: 'Multani matti, orange peel & glow powders', img: faceCareImg },
  { slug: 'body-care', name: 'Body Care', line: 'Herbal bath powders and cooling body rituals', img: bodyCareImg },
  { slug: 'spices', name: 'Spices', line: 'Curry leaf, dalchini, saunf from the family shelf', img: spicesImg },
  { slug: 'dry-fruits', name: 'Dry Fruits', line: 'Premium raisins, pistachio & festive staples', img: dryFruitsImg },
];

const RAILS = [
  { slug: 'hair-care', name: 'Hair Care', kicker: 'The hair ritual', title: 'Roots first.', copy: 'Bhrungaraj and shikakai have washed and strengthened Indian hair for centuries — no foam, no fuss, just the powder and patience.' },
  { slug: 'face-care', name: 'Face Care', kicker: 'The glow ritual', title: 'Skin, the slow way.', copy: 'Multani matti, wild turmeric and orange peel — face packs your grandmother would recognise, priced like she would expect.' },
  { slug: 'health-wellness', name: 'Health & Wellness', kicker: 'The daily tonic', title: 'One spoon, every morning.', copy: 'Ashwagandha for strength, triphala for balance, guduchi for immunity. Single-herb powders, nothing hidden.' },
];

const CURATED = ['Ashwagandha Powder', 'Triphala Powder (Seedless)', 'Brungaraj Powder', 'Multani Matti', 'Curry Leaf Powder', 'Herbal Bath Powder', 'Tulasi Powder', 'Henna Powder'];

const fadeUp = {
  initial: { opacity: 0, y: 28 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-80px' },
  transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] },
};

function SectionHead({ kicker, title, copy, dark = false }) {
  return (
    <motion.div {...fadeUp} className="mb-6 max-w-2xl sm:mb-8">
      <p className={`mb-3 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.22em] ${dark ? 'text-brand-yellow' : 'text-brand-terracotta'}`}><LeafIcon className="h-4 w-4 shrink-0" />{kicker}</p>
      <h2 className={`font-serif text-3xl leading-[1.08] sm:text-5xl ${dark ? 'text-brand-cream' : 'text-brand-moss'}`}>{title}</h2>
      {copy && <p className={`mt-3 text-sm leading-relaxed sm:text-base ${dark ? 'text-brand-cream/70' : 'text-brand-earth/70'}`}>{copy}</p>}
    </motion.div>
  );
}

export default function HomePage() {
  const location = useLocation();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const railRefs = useRef({});
  const scrollRail = (slug, dir) => {
    const el = railRefs.current[slug];
    if (el) el.scrollBy({ left: dir * Math.min(el.clientWidth * 0.85, 640), behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  };

  useEffect(() => {
    if (location.hash) document.getElementById(location.hash.replace('#', ''))?.scrollIntoView({ behavior: 'smooth' });
    else window.scrollTo(0, 0);
  }, [location]);

  useEffect(() => {
    let active = true;
    productsApi.getAll({ size: 100 })
      .then((data) => { if (active) setProducts(data.content || data || []); })
      .catch(() => {})
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const byCategory = useMemo(() => {
    const map = {};
    products.forEach((p) => { (map[p.categoryName] ||= []).push(p); });
    return map;
  }, [products]);

  const curated = useMemo(() => {
    const picked = CURATED.map((n) => products.find((p) => p.name === n)).filter(Boolean);
    return picked.length >= 4 ? picked : products.slice(0, 8);
  }, [products]);

  return (
    <div className="min-h-screen overflow-x-hidden bg-brand-cream font-sans text-brand-black">
      {/* ---------- HERO ---------- */}
      <section className="grain relative overflow-hidden pt-20 sm:pt-28">
        <div className="pointer-events-none absolute -right-40 -top-40 h-[34rem] w-[34rem] rounded-full bg-brand-sage/25 blur-3xl" />
        <div className="pointer-events-none absolute -left-52 top-72 h-[26rem] w-[26rem] rounded-full bg-brand-yellow/20 blur-3xl" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-8 px-5 pb-12 sm:gap-12 sm:px-8 lg:grid-cols-12 lg:pb-20">
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }} className="lg:col-span-7">
            <p className="mb-4 flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.22em] text-brand-terracotta">
              <span className="h-px w-8 bg-brand-terracotta" /> Since 2003 · Vijayawada
            </p>
            <h1 className="font-serif text-[clamp(2.45rem,10vw,5.4rem)] font-medium leading-[1.02] text-brand-moss">
              The old herbs,<br />
              <em className="font-light italic text-brand-terracotta">exactly</em> as they<br />
              were meant to be.
            </h1>
            <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-brand-earth/75 sm:mt-5 sm:text-lg">
              76 products — single-herb powders, spices and dry fruits from our own factory, honestly weighed and priced from ₹50.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3 sm:mt-8">
              <Link to="/products" className="group inline-flex min-h-11 items-center gap-2 rounded-full bg-brand-moss px-6 py-3 text-sm font-semibold text-brand-cream transition-colors hover:bg-brand-terracotta">
                Shop all {products.length || 76} products <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
              </Link>
              <Link to="/about" className="inline-flex min-h-11 items-center gap-2 rounded-full border border-brand-moss/30 px-6 py-3 text-sm font-semibold text-brand-moss transition-colors hover:border-brand-moss hover:bg-brand-moss hover:text-brand-cream">
                Our story since 2003
              </Link>
            </div>
            <p className="mt-7 flex flex-wrap items-center gap-x-2.5 gap-y-1 border-t border-brand-moss/15 pt-4 text-[13px] font-semibold text-brand-earth/70">
              <LeafIcon className="h-4 w-4 shrink-0 text-brand-terracotta" aria-hidden="true" />
              <span>76 products</span><span aria-hidden="true" className="text-brand-sage">·</span>
              <span>6 shelves</span><span aria-hidden="true" className="text-brand-sage">·</span>
              <span>Since 2003</span><span aria-hidden="true" className="text-brand-sage">·</span>
              <span>Delivered across India</span>
            </p>
          </motion.div>

          <motion.div initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 1.1, delay: 0.15, ease: [0.22, 1, 0.36, 1] }} className="relative lg:col-span-5">
            <div className="relative mx-auto aspect-[4/3] max-w-md overflow-hidden rounded-[1.75rem] shadow-[0_32px_64px_-30px_rgba(30,58,47,0.45)] lg:aspect-[4/5]">
              <img src={turmericImage} alt="Turmeric and Ayurvedic herbs" className="h-full w-full object-cover" fetchPriority="high" />
              <div className="absolute inset-0 bg-gradient-to-t from-brand-moss/35 via-transparent to-transparent" />
            </div>
            <motion.img src="/products/ashwagandha-powder.webp" alt="Ashwagandha Powder packet" initial={{ y: 16, opacity: 0, rotate: -7 }} animate={{ y: 0, opacity: 1, rotate: -7 }} transition={{ delay: 0.7, duration: 0.8 }}
              className="absolute -left-1 bottom-6 w-20 rounded-lg shadow-xl ring-4 ring-brand-cream sm:-left-8 sm:w-32" />
            <motion.img src="/products/triphala-powder-seedless.webp" alt="Triphala Powder packet" initial={{ y: -16, opacity: 0, rotate: 6 }} animate={{ y: 0, opacity: 1, rotate: 6 }} transition={{ delay: 0.9, duration: 0.8 }}
              className="absolute -right-1 top-6 w-[4.5rem] rounded-lg shadow-xl ring-4 ring-brand-cream sm:-right-6 sm:w-28" />
            <div className="absolute -bottom-4 right-4 rounded-xl bg-brand-moss px-4 py-2.5 text-brand-cream shadow-xl sm:right-6">
              <p className="font-serif text-lg leading-none">Ashwagandha</p>
              <p className="mt-1 text-[11px] uppercase tracking-[0.2em] text-brand-cream/70">100 g · ₹160</p>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ---------- MARQUEE ---------- */}
      <div className="overflow-hidden bg-brand-moss py-2.5 text-brand-cream" aria-hidden="true">
        <div className="marquee-track flex w-max items-center gap-8 whitespace-nowrap font-serif text-base italic">
          {[0, 1].map((n) => (
            <span key={n} className="flex items-center gap-8">
              {['Ashwagandha', 'Bhrungaraj', 'Triphala', 'Multani Matti', 'Shikakai', 'Guduchi', 'Curry Leaf', 'Tulasi', 'Henna', 'Yashti Madhu'].map((w) => (
                <span key={w} className="flex items-center gap-8">{w}<LeafIcon className="h-4 w-4 shrink-0 text-brand-yellow" /></span>
              ))}
            </span>
          ))}
        </div>
      </div>

      {/* ---------- CATEGORIES ---------- */}
      <section id="categories" className="relative overflow-hidden">
        <SpiceScatter opacity="opacity-[0.06]" />
        <div className="relative mx-auto max-w-7xl px-5 py-12 sm:px-8 sm:py-16 lg:py-20">
        <SectionHead kicker="Shop by ritual" title={<>Six shelves,<br /><em className="font-light italic text-brand-terracotta">one apothecary.</em></>} copy="Every powder now lives where you would actually use it — hair, face, body, kitchen, or the morning tonic shelf." />
        <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3">
          {CATEGORIES.map((cat, i) => {
            const count = byCategory[cat.name]?.length;
            return (
              <motion.div key={cat.slug} {...fadeUp} transition={{ ...fadeUp.transition, delay: (i % 3) * 0.07 }}>
                <Link to={`/category/${cat.slug}`}
                  className="group relative block overflow-hidden rounded-[1.4rem] shadow-[0_18px_36px_-20px_rgb(23_56_43/0.55)] ring-1 ring-brand-moss/10 transition-all duration-500 hover:-translate-y-1 hover:shadow-[0_28px_48px_-22px_rgb(23_56_43/0.65)]">
                  <img src={cat.img} alt={cat.name} loading="lazy" className="aspect-[4/5] w-full object-cover saturate-[0.94] sepia-[0.10] transition-transform duration-700 ease-out group-hover:scale-[1.06] sm:aspect-[16/10]" />
                  <span className="absolute inset-0 bg-gradient-to-t from-brand-moss/95 via-brand-moss/25 to-transparent" aria-hidden="true" />
                  <span className="absolute left-3 top-3 grid h-10 w-10 place-items-center rounded-full bg-brand-cream/92 text-brand-moss shadow-md backdrop-blur sm:left-4 sm:top-4" aria-hidden="true">
                    <CategoryIcon slug={cat.slug} className="h-5 w-5" />
                  </span>
                  <span className="absolute right-3 top-3 rounded-full bg-brand-black/35 px-2.5 py-1 text-[11px] font-bold uppercase tracking-[0.08em] text-brand-cream backdrop-blur sm:right-4 sm:top-4">{count ? `${count} products` : 'Explore'}</span>
                  <span className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-4 sm:p-5">
                    <span className="min-w-0">
                      <span className="block font-serif text-[1.35rem] leading-[1.05] text-brand-cream sm:text-3xl">{cat.name}</span>
                      <span className="mt-1.5 hidden text-[13px] leading-snug text-brand-cream/80 sm:block">{cat.line}</span>
                    </span>
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-brand-cream text-brand-moss transition-all duration-300 group-hover:bg-brand-yellow" aria-hidden="true">
                      <ArrowUpRight size={17} />
                    </span>
                  </span>
                </Link>
              </motion.div>
            );
          })}
        </div>
        </div>
      </section>

      {/* ---------- INTERACTIVE 3D MORTAR ---------- */}
      <section className="mx-auto max-w-7xl px-5 pb-14 sm:px-8 lg:pb-20">
        <div className="grain relative overflow-hidden rounded-[2rem] bg-brand-moss text-brand-cream shadow-[0_40px_80px_-40px_rgba(23,56,43,0.7)]">
          <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-brand-yellow/15 blur-3xl" />
          <div className="relative grid items-center lg:grid-cols-2">
            <motion.div {...fadeUp} className="p-8 pb-2 sm:p-12 lg:pb-12">
              <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.22em] text-brand-yellow">The apothecary, in your hands</p>
              <h2 className="font-serif text-3xl leading-[1.08] sm:text-5xl">Ground the way<br /><em className="font-light italic text-brand-yellow">it always was.</em></h2>
              <p className="mt-5 max-w-md text-sm leading-relaxed text-brand-cream/75 sm:text-base">
                Before powders came in packets, they came from a stone mortar — one herb at a time, ground slow so the oils stay. Turn ours over. Then shop the 76 products it inspired.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link to="/category/health-wellness" className="inline-flex min-h-11 items-center gap-2 rounded-full bg-brand-yellow px-6 py-3 text-sm font-bold text-brand-black transition-colors hover:bg-brand-cream">
                  Shop the tonics <ArrowRight size={16} />
                </Link>
                <Link to="/products" className="inline-flex min-h-11 items-center rounded-full border border-brand-cream/35 px-6 py-3 text-sm font-semibold text-brand-cream transition-colors hover:bg-brand-cream hover:text-brand-moss">
                  All 76 products
                </Link>
              </div>
            </motion.div>
            <div className="relative min-h-80 lg:min-h-[30rem]">
              <React.Suspense fallback={<div className="grid min-h-80 place-items-center"><p className="animate-pulse font-serif text-xl italic text-brand-cream/60">Grinding the herbs…</p></div>}>
                <HerbScene3D />
              </React.Suspense>
            </div>
          </div>
        </div>
      </section>

      {/* ---------- CURATED ---------- */}
      <section className="bg-brand-sand/55 py-12 sm:py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <SectionHead kicker="Start here" title={<>The eight every<br />home should know.</>} />
            <Link to="/products" className="mb-6 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-brand-terracotta hover:text-brand-moss sm:mb-8">View everything <ArrowRight size={16} /></Link>
          </div>
          {loading && <p className="py-10 text-center font-serif text-2xl italic text-brand-moss/60">Waking the store… the first load after a quiet spell takes a moment.</p>}
          {!loading && curated.length === 0 && <p className="py-10 text-center text-brand-earth/70">The catalog is resting. Please refresh in a minute.</p>}
          <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
            {curated.map((p, i) => (
              <motion.div key={p.id} {...fadeUp} transition={{ ...fadeUp.transition, delay: (i % 4) * 0.08 }} className="h-full">
                <ProductCard product={{ ...p, category: p.categoryName }} priority={i < 4} showLike />
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- RITUAL RAILS ---------- */}
      {RAILS.map((rail, idx) => {
        const items = (byCategory[rail.name] || []).slice(0, 10);
        if (!loading && items.length === 0) return null;
        return (
          <section key={rail.slug} className={`py-12 sm:py-16 lg:py-20 ${idx % 2 ? 'bg-brand-sand/55' : ''}`}>
            <div className="mx-auto max-w-7xl px-5 sm:px-8">
              <div className="flex flex-wrap items-end justify-between gap-6">
                <SectionHead kicker={rail.kicker} title={rail.title} copy={rail.copy} />
                <div className="mb-6 flex items-center gap-2 sm:mb-8">
                  <button type="button" onClick={() => scrollRail(rail.slug, -1)} aria-label={`Scroll ${rail.name} products back`}
                    className="grid h-11 w-11 place-items-center rounded-full border border-brand-moss/30 text-brand-moss transition-all hover:bg-brand-moss hover:text-brand-cream active:scale-95"><ArrowLeft size={17} /></button>
                  <button type="button" onClick={() => scrollRail(rail.slug, 1)} aria-label={`Scroll ${rail.name} products forward`}
                    className="grid h-11 w-11 place-items-center rounded-full border border-brand-moss/30 text-brand-moss transition-all hover:bg-brand-moss hover:text-brand-cream active:scale-95"><ArrowRight size={17} /></button>
                  <Link to={`/category/${rail.slug}`} className="ml-1 inline-flex min-h-11 items-center gap-2 text-sm font-bold text-brand-terracotta hover:text-brand-moss">All {rail.name} <ArrowRight size={16} /></Link>
                </div>
              </div>
            </div>
            <div ref={(el) => { railRefs.current[rail.slug] = el; }} className="scrollbar-hide flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-smooth px-5 pb-2 sm:gap-4 sm:px-8 lg:px-[max(2rem,calc((100vw-80rem)/2+2rem))]" aria-label={`${rail.name} products, scrollable`}>
              {items.map((p) => (
                <div key={p.id} className="w-[46vw] max-w-52 shrink-0 snap-start sm:w-60 sm:max-w-none">
                  <ProductCard product={{ ...p, category: p.categoryName }} showLike />
                </div>
              ))}
              {loading && [...Array(4)].map((_, i) => <div key={i} className="h-80 w-[46vw] max-w-52 shrink-0 animate-pulse rounded-[18px] bg-brand-sand sm:w-60 sm:max-w-none" />)}
            </div>
          </section>
        );
      })}

      {/* ---------- MANIFESTO ---------- */}
      <section className="relative overflow-hidden bg-brand-moss grain py-14 sm:py-20 text-brand-cream lg:py-24">
        <div className="pointer-events-none absolute -left-32 top-0 h-96 w-96 rounded-full bg-brand-sage/20 blur-3xl" />
        <div className="relative mx-auto max-w-5xl px-5 text-center sm:px-8">
          <motion.div {...fadeUp}>
            <TurmericIcon className="mx-auto mb-6 h-8 w-8 text-brand-yellow" />
            <p className="font-serif text-[clamp(1.65rem,5vw,3.2rem)] font-light leading-[1.18]">
              “A powder should be <em className="italic text-brand-yellow">one herb</em>, honestly weighed, honestly priced — the way Ayurveda was practised in our homes long before it was a label.”
            </p>
            <p className="mt-8 text-[11px] font-semibold uppercase tracking-[0.22em] text-brand-cream/60">The Anjaneya Herbals promise</p>
          </motion.div>
          <div className="mx-auto mt-12 grid max-w-3xl gap-4 text-left sm:grid-cols-3 sm:gap-6">
            {[
              [LeafIcon, 'Single-herb purity', 'What the packet says is what is inside. Net weight and MRP printed on every label.'],
              [MortarIcon, 'Licensed & labelled', 'Manufactured under Mfg. Lic. No. A-1511/Ayur, best before 24 months.'],
              [AlmondIcon, 'Priced for daily use', 'Most powders ₹50–₹160, so the ritual survives the month, not just the week.'],
            ].map(([Icon, h, t]) => (
              <motion.div key={h} {...fadeUp} className="rounded-2xl border border-brand-cream/15 bg-brand-cream/5 p-5">
                <Icon className="h-7 w-7 text-brand-yellow" />
                <h3 className="mt-4 font-serif text-xl">{h}</h3>
                <p className="mt-2 text-sm leading-relaxed text-brand-cream/70">{t}</p>
              </motion.div>
            ))}
          </div>
          <Link to="/products" className="mt-10 inline-flex min-h-11 items-center gap-2 rounded-full bg-brand-yellow px-7 py-3 text-sm font-semibold text-brand-black transition-colors hover:bg-brand-cream">
            Begin your ritual <ArrowRight size={16} />
          </Link>
        </div>
      </section>

{/* ---------- HERITAGE ---------- */}
      <section className="mx-auto max-w-7xl px-5 py-14 sm:px-8 sm:py-16">
        <motion.div {...fadeUp} className="letter-paper relative overflow-hidden rounded-[2rem] px-6 py-10 text-center sm:px-12 sm:py-14">
          <SpiceScatter opacity="opacity-[0.06]" />
          <LeafSprig className="mx-auto h-12 w-12 text-brand-moss" />
          <p className="eyebrow mt-5">Since 2003 · Vijayawada, delivered across India</p>
          <h2 className="mx-auto mt-3 max-w-2xl font-serif text-3xl leading-tight text-brand-moss sm:text-4xl">
            Wholesale roots. Retail warmth.<br />
            <em className="font-light italic text-brand-terracotta">For every age in the family.</em>
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-[15px] leading-relaxed text-brand-earth/75 sm:text-base">
            For over two decades our family has supplied raw herbs, powders and oils from our own factory in Vijayawada — wholesalers and retailers, and the source behind wellness brands that formulate with our raw materials. Now delivered across India, from a child's first spoon to a grandparent's daily ritual.
          </p>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <span className="stamp stamp-moss">Factory-made powders</span>
            <span className="stamp stamp-terracotta">Mfg. Lic. A-1511/Ayur</span>
            <span className="stamp stamp-moss">Delivered across India</span>
          </div>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <a href="/anjaneya-herbals-catalogue.pdf" target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-2 rounded-full bg-brand-moss px-6 py-3 text-sm font-bold text-brand-cream transition-colors hover:bg-brand-terracotta">
              Download full catalogue (PDF)
            </a>
            <Link to="/contact" className="inline-flex min-h-11 items-center rounded-full border border-brand-moss/35 px-6 py-3 text-sm font-semibold text-brand-moss transition-colors hover:bg-brand-moss hover:text-brand-cream">
              Wholesale enquiry
            </Link>
          </div>
          <p className="mt-4 text-xs text-brand-earth/60">Our complete Telugu price list — hundreds of raw herbs, powders, oils, spices and dry fruits. Catalogue is being updated; prices on this website are final for online orders.</p>
        </motion.div>
      </section>

      <StoreLocator />
      <Footer />
    </div>
  );
}
