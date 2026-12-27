import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { productsApi, categoriesApi } from '../services/api';
import ProductCard from '../components/ProductCard';
import Footer from '../components/Footer';
import { LeafSprig, LeafMark, SpiceScatter } from '../components/Apothecary';
import { CategoryIcon, LeafIcon } from '../components/HerbIcons';
import {
  Search, Filter, ChevronDown, ChevronLeft, ChevronRight,
  X, Star, SlidersHorizontal, Grid3x3, List
} from 'lucide-react';

// Hand-written shelf notes, one per category — daily-life Ayurveda for
// every age, no medical claims. Real facts only (est. 2003, Vijayawada).
const RITUAL_NOTES = {
    all: 'From children to grandparents — the same shelf our family has kept since 2003.',
    'health-wellness': 'Daily-life Ayurveda for every age, from our own factory floor to your kitchen shelf.',
    'hair-care': 'Wash-day powders the way grandmothers taught us — simple, single-herb, honestly labelled.',
    'face-care': 'Gentle evening rituals — plain powders, with nothing hidden on the label.',
    'body-care': 'For bath time and after, at every age — weighed, sealed and packed by hand.',
    spices: 'Raw spices from our Vijayawada factory shelves to kitchens across India.',
    'dry-fruits': 'For lunchboxes and evening snack jars alike — weighed out by hand in Vijayawada.',
};

const AllProductsPage = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const { categoryId: categoryParam } = useParams();
    
    // State
    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [page, setPage] = useState(0);
    const [totalPages, setTotalPages] = useState(0);
    const [totalProducts, setTotalProducts] = useState(0);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedCategory, setSelectedCategory] = useState(location.state?.category || 'ALL');
    const [showMobileFilters, setShowMobileFilters] = useState(false);
    const [sortBy, setSortBy] = useState('newest');
    const [priceRange, setPriceRange] = useState([0, 3000]);
    const [minRating, setMinRating] = useState(0);
    const [inStockOnly, setInStockOnly] = useState(false);
    const [onSaleOnly, setOnSaleOnly] = useState(false);
    const [viewMode, setViewMode] = useState('grid'); // 'grid' or 'list'

    // Fetch Initial Data
    useEffect(() => {
        fetchCategories();
    }, []);

    // Category URLs use readable slugs, while the products API expects a numeric ID.
    // Resolve the route after categories load and keep it in sync during client-side navigation.
    useEffect(() => {
        if (categories.length === 0) return;

        const requestedCategory = categoryParam || location.state?.category;
        if (!requestedCategory) {
            setSelectedCategory('ALL');
            return;
        }

        const normalized = decodeURIComponent(String(requestedCategory)).toLowerCase();
        const match = categories.find((category) =>
            String(category.id) === normalized || category.slug.toLowerCase() === normalized
        );
        setSelectedCategory(match?.id ?? 'ALL');
        setPage(0);
    }, [categories, categoryParam, location.state?.category]);

    // Fetch Products with debounce
    const requestSeq = useRef(0);
    const fetchProducts = useCallback(async () => {
        // On a category URL, wait until the slug has resolved to an ID so a
        // slow unfiltered response can never overwrite the filtered one.
        if (categoryParam && selectedCategory === 'ALL' && categories.length === 0) return;
        const seq = ++requestSeq.current;
        try {
            setLoading(true);
            const params = {
                page,
                size: viewMode === 'grid' ? 12 : 8,
                category: selectedCategory !== 'ALL' ? selectedCategory : undefined,
                search: searchTerm || undefined,
                sort: sortBy === 'price_asc' ? 'price,asc' : 
                      sortBy === 'price_desc' ? 'price,desc' : 
                      sortBy === 'rating' ? 'rating,desc' : 'createdAt,desc',
                minPrice: priceRange[0],
                maxPrice: priceRange[1],
                minRating: minRating > 0 ? minRating : undefined,
                inStockOnly,
                onSaleOnly
            };
            
            const data = await productsApi.getAll(params);
            if (seq !== requestSeq.current) return; // stale response
            setProducts(data.content || []);
            setTotalPages(data.page?.totalPages || 0);
            setTotalProducts(data.page?.totalElements || 0);
        } catch (err) {
            console.error('Failed to fetch products:', err);
        } finally {
            if (seq === requestSeq.current) setLoading(false);
        }
    }, [page, selectedCategory, sortBy, searchTerm, priceRange, minRating, inStockOnly, onSaleOnly, viewMode, categoryParam, categories.length]);

    // Debounced fetch
    useEffect(() => {
        const timer = setTimeout(() => {
            fetchProducts();
        }, 300);
        
        return () => clearTimeout(timer);
    }, [fetchProducts]);

    const fetchCategories = async () => {
        try {
            const data = await categoriesApi.getAll();
            // Use categories from reference code structure
            const formattedCategories = data.map(cat => ({
                id: cat.id,
                name: cat.name,
                slug: cat.slug || cat.name.toLowerCase().replace(/\s+/g, '-')
            }));
            setCategories(formattedCategories);
        } catch (err) {
            console.error('Failed to fetch categories:', err);
            // Fallback to reference categories
            setCategories([
                { id: 1, name: "Spices", slug: "spices" },
                { id: 2, name: "Dry Fruits", slug: "dry-fruits" },
                { id: 3, name: "Hair Care", slug: "hair-care" },
                { id: 4, name: "Body Care", slug: "body-care" },
                { id: 5, name: "Face Care", slug: "face-care" },
                { id: 6, name: "Health & Wellness", slug: "health-wellness" }
            ]);
        }
    };

    // Helper to map API product to ProductCard format
    const mapProductToCard = (p) => ({
        id: p.id,
        name: p.name,
        price: p.price,
        oldPrice: p.oldPrice,
        image: p.imageUrl,
        rating: p.rating || 0,
        reviews: p.reviewCount || 0,
        sale: p.onSale,
        featured: p.featured,
        category: p.categoryName,
        stock: p.stock,
        slug: p.slug,
        shortDescription: p.shortDescription,
        weight: p.weight,
        unit: p.unit
    });

    // Clear all filters
    const clearAllFilters = () => {
        setSelectedCategory('ALL');
        setPriceRange([0, 3000]);
        setMinRating(0);
        setInStockOnly(false);
        setOnSaleOnly(false);
        setSortBy('newest');
        setSearchTerm('');
        setPage(0);
        if (categoryParam) navigate('/products', { replace: true });
    };

    const selectCategory = (category) => {
        setSelectedCategory(category?.id ?? 'ALL');
        setPage(0);
        setShowMobileFilters(false);
        navigate(category ? `/category/${category.slug}` : '/products');
    };

    // Calculate active filter count
    const activeFilterCount = [
        selectedCategory !== 'ALL',
        priceRange[0] > 0 || priceRange[1] < 3000,
        minRating > 0,
        inStockOnly,
        onSaleOnly
    ].filter(Boolean).length;

    const selectedCategoryObj = categories.find(c => c.id === selectedCategory);
    const ritualNote = (selectedCategoryObj && RITUAL_NOTES[selectedCategoryObj.slug]) || RITUAL_NOTES.all;

    // One option language everywhere: moss-filled + leaf when chosen.
    const shelfRowClass = (active) => `shelf-row flex min-h-11 w-full items-center gap-2.5 border px-3.5 py-2.5 text-left text-[15px] transition-all duration-200 motion-safe:hover:translate-x-0.5 active:scale-[0.99] ${active
        ? 'border-brand-moss bg-brand-moss font-bold text-brand-cream shadow-[0_12px_24px_-14px_rgb(23_56_43/0.7)]'
        : 'border-brand-sage/35 bg-white/70 font-semibold text-brand-earth/80 hover:border-brand-moss/60 hover:text-brand-moss'}`;
    const ratingClass = (active) => `flex min-h-11 flex-1 items-center justify-center gap-1 rounded-full border px-2 text-sm transition-all duration-200 active:scale-[0.97] ${active
        ? 'border-brand-moss bg-brand-moss font-bold text-brand-cream'
        : 'border-brand-sage/40 bg-white/70 font-semibold text-brand-earth/75 hover:border-brand-moss/60 hover:text-brand-moss'}`;
    const toggleClass = (active) => `option-bar cursor-pointer focus-within:ring-2 focus-within:ring-brand-sage/60 ${active ? 'option-bar-active' : ''}`;

    return (
        <div className="min-h-screen bg-brand-cream grain pb-16 pt-[76px] sm:pt-24">
            <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                {/* Editorial header */}
                <header className="relative mb-8 overflow-hidden pt-8 sm:mb-12 sm:pt-12">
                    <SpiceScatter opacity="opacity-[0.11]" />
                    <p className="eyebrow mb-3">The apothecary shelf</p>
                    <h1 className="max-w-3xl font-serif text-4xl font-medium leading-[1.02] text-brand-moss sm:text-6xl">
                        {selectedCategory !== 'ALL'
                            ? categories.find(c => c.id === selectedCategory)?.name || 'Products'
                            : <>Every herb, <em className="font-light italic text-brand-terracotta">honestly</em> priced.</>}
                    </h1>
                    <p className="mt-4 max-w-2xl text-[15px] leading-relaxed text-brand-earth/70 sm:text-base">
                        Single-herb raw powders, spices, oils and dry fruits from our Vijayawada factory — most packs ₹50–₹160, weight and MRP printed on every label.
                    </p>
                    <p className="hand-note mt-3 flex max-w-2xl items-start gap-2 text-[17px] leading-snug sm:text-lg">
                        <LeafMark className="mt-1 h-4 w-4 shrink-0 text-brand-terracotta" />
                        <span>{ritualNote}</span>
                    </p>
                </header>

                {/* Mobile category chip rail */}
                <div className="mb-5 lg:hidden">
                    <p className="label-caption mb-2 flex items-center gap-2 text-[11px]">
                        The shelf
                        <span className="h-px flex-1 border-t border-dashed border-brand-sage/50" aria-hidden="true" />
                        <span className="normal-case tracking-normal">six categories, since 2003</span>
                    </p>
                    <div className="scrollbar-hide -mx-4 flex snap-x gap-2 overflow-x-auto px-4 pb-1" role="tablist" aria-label="Product categories">
                        <button type="button" role="tab" aria-selected={selectedCategory === 'ALL'} onClick={() => selectCategory(null)}
                            className={`chip chip-leaf text-sm ${selectedCategory === 'ALL' ? 'chip-active' : ''}`}>
                            <LeafIcon className="h-4 w-4 shrink-0" />All
                        </button>
                        {categories.map(cat => (
                            <button key={cat.id} type="button" role="tab" aria-selected={selectedCategory === cat.id} onClick={() => selectCategory(cat)}
                                className={`chip chip-leaf text-sm ${selectedCategory === cat.id ? 'chip-active' : ''}`}>
                                <CategoryIcon slug={cat.slug} name={cat.name} className="h-4 w-4 shrink-0" />{cat.name}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Main Content Layout */}
                <div className="flex flex-col lg:flex-row gap-8">
                    {/* Desktop Sidebar Filters */}
                    <aside className="hidden lg:block w-64 flex-shrink-0">
                        <div className="surface-card rounded-[1.6rem] p-6 sticky top-28">
                            <div className="mb-6 flex items-start justify-between gap-3 border-b border-dashed border-brand-sage/40 pb-4">
                                <div>
                                    <p className="label-caption mb-1.5 flex items-center gap-1.5 text-[11px]">
                                        <LeafSprig className="h-4 w-4 shrink-0 text-brand-sage" /> <span className="whitespace-nowrap">From the apothecary</span>
                                    </p>
                                    <h2 className="flex items-center gap-2 font-serif text-2xl font-semibold text-brand-moss">
                                        <SlidersHorizontal size={19} className="text-brand-terracotta" />
                                        Refine the shelf
                                    </h2>
                                </div>
                                {activeFilterCount > 0 && (
                                    <button
                                        onClick={clearAllFilters}
                                        className="min-h-11 shrink-0 px-1 text-sm font-bold text-brand-terracotta underline decoration-dashed underline-offset-4 transition-colors hover:text-brand-moss"
                                    >
                                        Clear all
                                    </button>
                                )}
                            </div>

                            {/* Category Filter */}
                            <div className="mb-8">
                                <h3 className="label-caption mb-3 text-[11px]">The shelf</h3>
                                <div className="space-y-2" role="group" aria-label="Product categories">
                                    <button
                                        onClick={() => selectCategory(null)}
                                        aria-pressed={selectedCategory === 'ALL'}
                                        className={shelfRowClass(selectedCategory === 'ALL')}
                                    >
                                        <LeafIcon className={`h-5 w-5 shrink-0 ${selectedCategory === 'ALL' ? 'text-brand-yellow' : 'text-brand-terracotta'}`} />
                                        All Products
                                    </button>
                                    {categories.map(cat => (
                                        <button
                                            key={cat.id}
                                            onClick={() => selectCategory(cat)}
                                            aria-pressed={selectedCategory === cat.id}
                                            className={shelfRowClass(selectedCategory === cat.id)}
                                        >
                                            <CategoryIcon slug={cat.slug} name={cat.name} className={`h-5 w-5 shrink-0 ${selectedCategory === cat.id ? 'text-brand-yellow' : 'text-brand-terracotta'}`} />
                                            <span>{cat.name}</span>
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Price Range Filter */}
                            <div className="mb-8">
                                <div className="mb-3 flex items-baseline justify-between gap-2">
                                    <h3 className="label-caption text-[11px]">Price on the label</h3>
                                    <span className="font-serif text-[15px] font-semibold text-brand-moss">₹{priceRange[0].toLocaleString('en-IN')} – ₹{priceRange[1].toLocaleString('en-IN')}</span>
                                </div>
                                <input
                                    type="range"
                                    min="0"
                                    max="3000"
                                    value={priceRange[0]}
                                    onChange={(e) => setPriceRange([Number(e.target.value), priceRange[1]])}
                                    className="range-brand" aria-label="Minimum price"
                                />
                                <input
                                    type="range"
                                    min="0"
                                    max="3000"
                                    value={priceRange[1]}
                                    onChange={(e) => setPriceRange([priceRange[0], Number(e.target.value)])}
                                    className="range-brand mt-4" aria-label="Maximum price"
                                />
                            </div>

                            {/* Rating Filter */}
                            <div className="mb-8">
                                <h3 className="label-caption mb-3 text-[11px]">Minimum rating</h3>
                                <div className="flex gap-2" role="group" aria-label="Minimum rating">
                                    {[0, 3, 4, 4.5].map(rating => (
                                        <button
                                            key={rating}
                                            onClick={() => setMinRating(rating)}
                                            aria-pressed={minRating === rating}
                                            className={ratingClass(minRating === rating)}
                                        >
                                            {rating > 0 ? (
                                                <>
                                                    <Star size={14} className="fill-current" />
                                                    <span>{rating}+</span>
                                                </>
                                            ) : (
                                                <span>Any</span>
                                            )}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Additional Filters */}
                            <div>
                                <h3 className="label-caption mb-3 text-[11px]">Only show</h3>
                                <div className="space-y-2.5">
                                    <label className={toggleClass(inStockOnly)}>
                                        <input
                                            type="checkbox"
                                            checked={inStockOnly}
                                            onChange={(e) => setInStockOnly(e.target.checked)}
                                            className="sr-only"
                                        />
                                        <span className="option-radio" aria-hidden="true">
                                            {inStockOnly && <LeafMark className="h-3.5 w-3.5" />}
                                        </span>
                                        <span className="text-[15px] font-bold text-brand-moss">In stock only</span>
                                    </label>

                                    <label className={toggleClass(onSaleOnly)}>
                                        <input
                                            type="checkbox"
                                            checked={onSaleOnly}
                                            onChange={(e) => setOnSaleOnly(e.target.checked)}
                                            className="sr-only"
                                        />
                                        <span className="option-radio" aria-hidden="true">
                                            {onSaleOnly && <LeafMark className="h-3.5 w-3.5" />}
                                        </span>
                                        <span className="text-[15px] font-bold text-brand-moss">On sale</span>
                                        {onSaleOnly && (
                                            <span className="stamp stamp-terracotta ml-auto">On sale</span>
                                        )}
                                    </label>
                                </div>
                            </div>
                        </div>
                    </aside>

                    {/* Main Content Area */}
                    <main className="flex-1">
                        {/* Top Control Bar */}
                        <div className="surface-card relative mb-6 rounded-[1.6rem] p-3 pt-4 backdrop-blur sm:p-4 sm:pt-5 md:p-5 md:pt-6 sticky top-[72px] z-30 before:pointer-events-none before:absolute before:inset-x-5 before:top-2 before:border-t-2 before:border-dashed before:border-brand-sage/50 before:content-['']">
                            <div className="flex flex-col md:flex-row gap-4 justify-between items-center">
                                {/* Search Bar */}
                                <div className="relative w-full md:w-96">
                                    <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-brand-earth/45" size={20} />
                                    <input
                                        type="text"
                                        placeholder="Search ashwagandha, shikakai, triphala…" aria-label="Search products"
                                        value={searchTerm}
                                        onChange={(e) => setSearchTerm(e.target.value)}
                                        className="input-field rounded-full bg-brand-sand/40 pl-12 pr-11 text-[15px]"
                                    />
                                    {searchTerm && (
                                        <button
                                            onClick={() => setSearchTerm('')}
                                            aria-label="Clear search"
                                            className="absolute right-1 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full text-brand-earth/45 transition-colors hover:bg-brand-sand hover:text-brand-earth"
                                        >
                                            <X size={18} />
                                        </button>
                                    )}
                                </div>

                                {/* Desktop Controls */}
                                <div className="hidden md:flex items-center gap-4">
                                    {/* View Toggle */}
                                    <div className="flex items-center gap-1 rounded-full border border-brand-sage/35 bg-brand-sand/40 p-1" role="group" aria-label="View mode">
                                        <button
                                            onClick={() => setViewMode('grid')}
                                            aria-label="Grid view" aria-pressed={viewMode === 'grid'} className={`grid h-11 w-11 place-items-center rounded-full transition-all duration-200 active:scale-95 ${viewMode === 'grid' ? 'bg-brand-moss text-brand-cream shadow-[0_10px_20px_-10px_rgb(23_56_43/0.7)]' : 'text-brand-earth/60 hover:bg-white/80 hover:text-brand-moss'}`}
                                        >
                                            <Grid3x3 size={18} />
                                        </button>
                                        <button
                                            onClick={() => setViewMode('list')}
                                            aria-label="List view" aria-pressed={viewMode === 'list'} className={`grid h-11 w-11 place-items-center rounded-full transition-all duration-200 active:scale-95 ${viewMode === 'list' ? 'bg-brand-moss text-brand-cream shadow-[0_10px_20px_-10px_rgb(23_56_43/0.7)]' : 'text-brand-earth/60 hover:bg-white/80 hover:text-brand-moss'}`}
                                        >
                                            <List size={18} />
                                        </button>
                                    </div>

                                    {/* Sort Dropdown */}
                                    <div className="flex items-center gap-2.5">
                                        <label htmlFor="desktop-sort" className="label-caption hidden text-[11px] xl:block">Sort the shelf</label>
                                        <div className="relative">
                                            <select
                                                id="desktop-sort"
                                                value={sortBy}
                                                onChange={(e) => setSortBy(e.target.value)}
                                                className="min-h-11 cursor-pointer appearance-none rounded-full border border-brand-moss/25 bg-white/80 py-2.5 pl-4 pr-10 text-[15px] font-bold text-brand-moss transition-all hover:border-brand-moss focus:border-brand-moss focus:outline-none focus:ring-2 focus:ring-brand-sage/50"
                                            >
                                                <option value="newest">Newest first</option>
                                                <option value="rating">Highest rated</option>
                                                <option value="price_asc">Price: low to high</option>
                                                <option value="price_desc">Price: high to low</option>
                                            </select>
                                            <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-brand-terracotta" size={18} />
                                        </div>
                                    </div>

                                    {/* Mobile Filters Toggle */}
                                    <button
                                        onClick={() => setShowMobileFilters(!showMobileFilters)}
                                        className="relative flex min-h-11 items-center gap-2 rounded-full border border-brand-moss/25 bg-white/80 px-4 py-2.5 text-[15px] font-bold text-brand-moss transition-all hover:border-brand-moss active:scale-[0.97] lg:hidden"
                                    >
                                        <Filter size={18} />
                                        Filters
                                        {activeFilterCount > 0 && (
                                            <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-brand-terracotta px-1 text-[11px] font-extrabold text-white ring-2 ring-brand-cream">
                                                {activeFilterCount}
                                            </span>
                                        )}
                                    </button>
                                </div>

                                {/* Mobile Only Controls */}
                                <div className="flex md:hidden items-center gap-2 w-full">
                                    <button
                                        onClick={() => setShowMobileFilters(!showMobileFilters)}
                                        className="relative flex min-h-11 flex-1 items-center justify-center gap-2 rounded-full border border-brand-moss/25 bg-white/80 px-4 py-2.5 text-[15px] font-bold text-brand-moss transition-all hover:border-brand-moss active:scale-[0.97]"
                                    >
                                        <Filter size={18} />
                                        Filters
                                        {activeFilterCount > 0 && (
                                            <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-brand-terracotta px-1 text-[11px] font-extrabold text-white ring-2 ring-brand-cream">
                                                {activeFilterCount}
                                            </span>
                                        )}
                                    </button>
                                    <label className="sr-only" htmlFor="mobile-sort">Sort the shelf</label>
                                    <select id="mobile-sort" value={sortBy} onChange={(e) => setSortBy(e.target.value)}
                                        className="min-h-11 max-w-[9.5rem] cursor-pointer rounded-full border border-brand-moss/25 bg-white/80 px-3 text-sm font-bold text-brand-moss transition-all hover:border-brand-moss focus:border-brand-moss focus:outline-none focus:ring-2 focus:ring-brand-sage/50">
                                        <option value="newest">Newest</option>
                                        <option value="rating">Top rated</option>
                                        <option value="price_asc">Price ↑</option>
                                        <option value="price_desc">Price ↓</option>
                                    </select>
                                    <div className="hidden items-center gap-1 rounded-full border border-brand-sage/35 bg-brand-sand/40 p-1 min-[420px]:flex" role="group" aria-label="View mode">
                                        <button
                                            onClick={() => setViewMode('grid')}
                                            aria-label="Grid view" aria-pressed={viewMode === 'grid'}
                                            className={`grid h-11 w-11 place-items-center rounded-full transition-all duration-200 active:scale-95 ${viewMode === 'grid' ? 'bg-brand-moss text-brand-cream' : 'text-brand-earth/60 hover:text-brand-moss'}`}
                                        >
                                            <Grid3x3 size={18} />
                                        </button>
                                        <button
                                            onClick={() => setViewMode('list')}
                                            aria-label="List view" aria-pressed={viewMode === 'list'}
                                            className={`grid h-11 w-11 place-items-center rounded-full transition-all duration-200 active:scale-95 ${viewMode === 'list' ? 'bg-brand-moss text-brand-cream' : 'text-brand-earth/60 hover:text-brand-moss'}`}
                                        >
                                            <List size={18} />
                                        </button>
                                    </div>
                                </div>
                            </div>

                            {/* Active Filters Bar */}
                            {activeFilterCount > 0 && (
                                <div className="mt-4 border-t border-dashed border-brand-sage/40 pt-3">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <span className="label-caption text-[11px]">Pinned to the label</span>
                                        {selectedCategory !== 'ALL' && (
                                            <span className="chip chip-active min-h-9 py-1 pl-3 pr-1.5 text-[13px]">
                                                <LeafMark className="h-3 w-3 shrink-0" />
                                                {categories.find(c => c.id === selectedCategory)?.name}
                                                <button onClick={() => selectCategory(null)} aria-label="Remove category filter"
                                                    className="grid h-7 w-7 place-items-center rounded-full transition-colors hover:bg-white/20">
                                                    <X size={14} />
                                                </button>
                                            </span>
                                        )}
                                        {(priceRange[0] > 0 || priceRange[1] < 3000) && (
                                            <span className="chip chip-active min-h-9 py-1 pl-3 pr-1.5 text-[13px]">
                                                ₹{priceRange[0].toLocaleString('en-IN')} – ₹{priceRange[1].toLocaleString('en-IN')}
                                                <button onClick={() => setPriceRange([0, 3000])} aria-label="Remove price filter"
                                                    className="grid h-7 w-7 place-items-center rounded-full transition-colors hover:bg-white/20">
                                                    <X size={14} />
                                                </button>
                                            </span>
                                        )}
                                        {minRating > 0 && (
                                            <span className="chip chip-active min-h-9 py-1 pl-3 pr-1.5 text-[13px]">
                                                <Star size={13} className="fill-current" /> {minRating}+ stars
                                                <button onClick={() => setMinRating(0)} aria-label="Remove rating filter"
                                                    className="grid h-7 w-7 place-items-center rounded-full transition-colors hover:bg-white/20">
                                                    <X size={14} />
                                                </button>
                                            </span>
                                        )}
                                        {inStockOnly && (
                                            <span className="chip chip-active min-h-9 py-1 pl-3 pr-1.5 text-[13px]">
                                                In stock
                                                <button onClick={() => setInStockOnly(false)} aria-label="Remove in-stock filter"
                                                    className="grid h-7 w-7 place-items-center rounded-full transition-colors hover:bg-white/20">
                                                    <X size={14} />
                                                </button>
                                            </span>
                                        )}
                                        {onSaleOnly && (
                                            <span className="chip min-h-9 border-brand-terracotta bg-brand-terracotta py-1 pl-3 pr-1.5 text-[13px] text-white">
                                                On sale
                                                <button onClick={() => setOnSaleOnly(false)} aria-label="Remove on-sale filter"
                                                    className="grid h-7 w-7 place-items-center rounded-full transition-colors hover:bg-white/20">
                                                    <X size={14} />
                                                </button>
                                            </span>
                                        )}
                                        <button
                                            onClick={clearAllFilters}
                                            className="ml-auto min-h-11 px-2 text-sm font-bold text-brand-terracotta underline decoration-dashed underline-offset-4 transition-colors hover:text-brand-moss"
                                        >
                                            Clear all
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Mobile Filters Modal */}
                        {showMobileFilters && (
                            <div className="lg:hidden fixed inset-0 z-50">
                                {/* Overlay */}
                                <div 
                                    className="absolute inset-0 bg-black/50"
                                    onClick={() => setShowMobileFilters(false)}
                                />
                                
                                {/* Filters Panel */}
                                <div className="animate-slideInRight absolute right-0 top-0 h-full w-full max-w-sm overflow-y-auto bg-brand-cream grain shadow-2xl motion-reduce:animate-none">
                                    <div className="sticky top-0 z-10 border-b-2 border-dashed border-brand-sage/50 bg-brand-cream/95 p-5 pb-4 backdrop-blur">
                                        <div className="flex items-start justify-between gap-3">
                                            <div>
                                                <p className="label-caption mb-1.5 flex items-center gap-1.5 text-[11px]">
                                                    <LeafSprig className="h-5 w-5 text-brand-sage" /> A letter from the apothecary
                                                </p>
                                                <h2 className="font-serif text-[26px] font-semibold leading-tight text-brand-moss">Refine the shelf</h2>
                                                <p className="hand-note mt-1 text-[15px]">
                                                    {activeFilterCount === 0
                                                        ? 'Nothing pinned yet — choose as you like.'
                                                        : `${activeFilterCount} filter${activeFilterCount === 1 ? '' : 's'} pinned to the label.`}
                                                </p>
                                            </div>
                                            <button
                                                onClick={() => setShowMobileFilters(false)}
                                                aria-label="Close filters"
                                                className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-brand-sage/40 text-brand-moss transition-all hover:border-brand-moss hover:bg-brand-sand active:scale-95"
                                            >
                                                <X size={22} />
                                            </button>
                                        </div>
                                    </div>

                                    <div className="p-6 space-y-8">
                                        {/* Category Filter */}
                                        <div>
                                            <h3 className="label-caption mb-3 text-[11px]">The shelf</h3>
                                            <div className="space-y-2" role="group" aria-label="Product categories">
                                                <button
                                                    onClick={() => selectCategory(null)}
                                                    aria-pressed={selectedCategory === 'ALL'}
                                                    className={shelfRowClass(selectedCategory === 'ALL')}
                                                >
                                                    <LeafIcon className={`h-5 w-5 shrink-0 ${selectedCategory === 'ALL' ? 'text-brand-yellow' : 'text-brand-terracotta'}`} />
                                                    All Products
                                                </button>
                                                {categories.map(cat => (
                                                    <button
                                                        key={cat.id}
                                                        onClick={() => selectCategory(cat)}
                                                        aria-pressed={selectedCategory === cat.id}
                                                        className={shelfRowClass(selectedCategory === cat.id)}
                                                    >
                                                        <CategoryIcon slug={cat.slug} name={cat.name} className={`h-5 w-5 shrink-0 ${selectedCategory === cat.id ? 'text-brand-yellow' : 'text-brand-terracotta'}`} />
                                                        {cat.name}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>

                                        {/* Price Range */}
                                        <div>
                                            <div className="mb-4 flex items-baseline justify-between gap-2">
                                                <h3 className="label-caption text-[11px]">Price on the label</h3>
                                                <span className="font-serif text-lg font-semibold text-brand-moss">₹{priceRange[0].toLocaleString('en-IN')} – ₹{priceRange[1].toLocaleString('en-IN')}</span>
                                            </div>
                                            <div className="px-2">
                                                <input
                                                    type="range"
                                                    min="0"
                                                    max="3000"
                                                    step="10"
                                                    value={priceRange[0]}
                                                    onChange={(e) => setPriceRange([Number(e.target.value), priceRange[1]])}
                                                    className="range-brand" aria-label="Minimum price"
                                                />
                                                <input
                                                    type="range"
                                                    min="0"
                                                    max="3000"
                                                    step="10"
                                                    value={priceRange[1]}
                                                    onChange={(e) => setPriceRange([priceRange[0], Number(e.target.value)])}
                                                    className="range-brand mt-4" aria-label="Maximum price"
                                                />
                                            </div>
                                        </div>

                                        {/* Rating Filter */}
                                        <div>
                                            <h3 className="label-caption mb-3 text-[11px]">Minimum rating</h3>
                                            <div className="flex gap-2" role="group" aria-label="Minimum rating">
                                                {[0, 3, 4, 4.5].map(rating => (
                                                    <button
                                                        key={rating}
                                                        onClick={() => setMinRating(rating)}
                                                        aria-pressed={minRating === rating}
                                                        className={ratingClass(minRating === rating)}
                                                    >
                                                        {rating > 0 ? (
                                                            <>
                                                                <Star size={14} className="fill-current" />
                                                                <span>{rating}+</span>
                                                            </>
                                                        ) : (
                                                            <span>Any</span>
                                                        )}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>

                                        {/* Checkbox Filters */}
                                        <div>
                                            <h3 className="label-caption mb-3 text-[11px]">Only show</h3>
                                            <div className="space-y-2.5">
                                                <label className={toggleClass(inStockOnly)}>
                                                    <input
                                                        type="checkbox"
                                                        checked={inStockOnly}
                                                        onChange={(e) => setInStockOnly(e.target.checked)}
                                                        className="sr-only"
                                                    />
                                                    <span className="option-radio" aria-hidden="true">
                                                        {inStockOnly && <LeafMark className="h-3.5 w-3.5" />}
                                                    </span>
                                                    <span className="text-[15px] font-bold text-brand-moss">In stock only</span>
                                                </label>

                                                <label className={toggleClass(onSaleOnly)}>
                                                    <input
                                                        type="checkbox"
                                                        checked={onSaleOnly}
                                                        onChange={(e) => setOnSaleOnly(e.target.checked)}
                                                        className="sr-only"
                                                    />
                                                    <span className="option-radio" aria-hidden="true">
                                                        {onSaleOnly && <LeafMark className="h-3.5 w-3.5" />}
                                                    </span>
                                                    <span className="text-[15px] font-bold text-brand-moss">On sale items</span>
                                                    {onSaleOnly && (
                                                        <span className="stamp stamp-terracotta ml-auto">On sale</span>
                                                    )}
                                                </label>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Action Buttons */}
                                    <div className="sticky bottom-0 border-t-2 border-dashed border-brand-sage/50 bg-brand-cream/95 p-4 pb-[max(1rem,env(safe-area-inset-bottom))] backdrop-blur">
                                        <div className="flex gap-3">
                                            <button
                                                onClick={clearAllFilters}
                                                className="btn-outline flex-1"
                                            >
                                                Reset all
                                            </button>
                                            <button
                                                onClick={() => setShowMobileFilters(false)}
                                                className="btn-primary flex-1"
                                            >
                                                <LeafMark className="h-3.5 w-3.5" /> Show the shelf
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Results Header */}
                        <div className="mb-6 flex items-end justify-between gap-4 border-b border-dashed border-brand-sage/40 pb-4">
                            <div>
                                <h2 className="font-serif text-2xl font-semibold text-brand-moss sm:text-3xl">
                                    {selectedCategory !== 'ALL' 
                                        ? categories.find(c => c.id === selectedCategory)?.name
                                        : 'All Products'}
                                </h2>
                                <p className="text-brand-earth/60 mt-1">
                                    {loading ? 'Waking the shelf…' : `${totalProducts} product${totalProducts === 1 ? '' : 's'} on this shelf`}
                                </p>
                            </div>
                            <div className="text-sm text-brand-earth/60">
                                Page {page + 1} of {totalPages}
                            </div>
                        </div>

                        {/* Product Grid/List */}
                        {loading ? (
                            <div className={viewMode === 'grid' 
                                ? "grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 xl:grid-cols-4"
                                : "space-y-4"
                            }>
                                {[...Array(viewMode === 'grid' ? 6 : 4)].map((_, i) => (
                                    <div key={i} className={
                                        viewMode === 'grid'
                                            ? "bg-white rounded-2xl shadow-sm p-4 animate-pulse"
                                            : "bg-white rounded-2xl shadow-sm p-6 animate-pulse"
                                    }>
                                        <div className={
                                            viewMode === 'grid'
                                                ? "aspect-square bg-brand-sand rounded-xl mb-4"
                                                : "flex gap-6"
                                        }>
                                            {viewMode === 'list' && (
                                                <div className="w-40 h-40 bg-brand-sand rounded-xl flex-shrink-0"></div>
                                            )}
                                            <div className={viewMode === 'list' ? "flex-1" : ""}>
                                                <div className="h-4 bg-brand-sand rounded w-3/4 mb-3"></div>
                                                <div className="h-4 bg-brand-sand rounded w-1/2 mb-4"></div>
                                                <div className="h-6 bg-brand-sand rounded w-1/4"></div>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : products.length > 0 ? (
                            <div className={
                                viewMode === 'grid'
                                    ? "grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 xl:grid-cols-4"
                                    : "space-y-4"
                            }>
                                {products.map(product => (
                                    <ProductCard 
                                        key={product.id} 
                                        product={mapProductToCard(product)}
                                        viewMode={viewMode}
                                        showLike
                                    />
                                ))}
                            </div>
                        ) : (
                            <div className="letter-paper rounded-[1.6rem] px-5 py-14 text-center sm:py-16">
                                <div className="mx-auto mb-5 grid h-20 w-20 place-items-center rounded-full border border-dashed border-brand-sage/60 bg-brand-cream/80">
                                    <LeafSprig className="h-11 w-11 text-brand-sage" />
                                </div>
                                <p className="label-caption mb-2 text-[11px]">A note from the shelf</p>
                                <h3 className="font-serif text-3xl font-semibold text-brand-moss">This shelf is empty — for now</h3>
                                <p className="mx-auto mt-3 max-w-md text-[15px] leading-relaxed text-brand-earth/70">
                                    Nothing matches that combination. Loosen a filter, or try the herb's other name — triphala also answers to 'three fruits'.
                                </p>
                                <p className="hand-note mt-3 text-[17px]">The full shelf is only a tap away.</p>
                                <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
                                    <button
                                        onClick={clearAllFilters}
                                        className="btn-primary"
                                    >
                                        <LeafMark className="h-3.5 w-3.5" /> Clear all filters
                                    </button>
                                    <button
                                        onClick={() => navigate('/')}
                                        className="btn-outline"
                                    >
                                        Back to the shopfront
                                    </button>
                                </div>
                            </div>
                        )}

                        {/* Pagination */}
                        {totalPages > 1 && (
                            <div className="mt-12 flex flex-col sm:flex-row items-center justify-between gap-6">
                                <div className="text-brand-earth/60">
                                    Showing {products.length} of {totalProducts} products
                                </div>
                                <div className="flex items-center gap-2">
                                    <button
                                        onClick={() => setPage(p => Math.max(0, p - 1))}
                                        disabled={page === 0}
                                        className="grid h-11 w-11 place-items-center rounded-full border border-brand-sage/40 bg-white/85 text-brand-moss shadow-sm transition-all hover:border-brand-moss active:scale-95 disabled:cursor-not-allowed disabled:opacity-40"
                                    >
                                        <ChevronLeft size={20} />
                                    </button>
                                    
                                    <div className="flex items-center gap-1">
                                        {Array.from({ length: Math.min(5, totalPages) }).map((_, i) => {
                                            let pageNum;
                                            if (totalPages <= 5) {
                                                pageNum = i;
                                            } else if (page < 3) {
                                                pageNum = i;
                                            } else if (page > totalPages - 4) {
                                                pageNum = totalPages - 5 + i;
                                            } else {
                                                pageNum = page - 2 + i;
                                            }
                                            
                                            return (
                                                <button
                                                    key={pageNum}
                                                    onClick={() => setPage(pageNum)}
                                                    aria-label={`Page ${pageNum + 1}`} aria-current={page === pageNum ? 'page' : undefined} className={`h-11 w-11 rounded-full font-bold transition-all ${page === pageNum ? 'bg-brand-moss text-brand-cream shadow-lg' : 'text-brand-earth/75 hover:bg-brand-sand'}`}
                                                >
                                                    {pageNum + 1}
                                                </button>
                                            );
                                        })}
                                    </div>

                                    <button
                                        onClick={() => setPage(p => Math.min(totalPages - 1, p + 1))}
                                        disabled={page >= totalPages - 1}
                                        className="grid h-11 w-11 place-items-center rounded-full border border-brand-sage/40 bg-white/85 text-brand-moss shadow-sm transition-all hover:border-brand-moss active:scale-95 disabled:cursor-not-allowed disabled:opacity-40"
                                    >
                                        <ChevronRight size={20} />
                                    </button>
                                </div>
                            </div>
                        )}
                    </main>
                </div>
            </div>
            <Footer />
        </div>
    );
};

export default AllProductsPage;
