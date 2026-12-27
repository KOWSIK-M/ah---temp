import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { productsApi, categoriesApi } from '../services/api';
import ProductCard from '../components/ProductCard';
import Footer from '../components/Footer';
import { 
  Search, Filter, ChevronDown, ChevronLeft, ChevronRight, 
  Package, X, Star, TrendingUp, Sparkles, DollarSign,
  SlidersHorizontal, Grid3x3, List
} from 'lucide-react';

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

    return (
        <div className="min-h-screen bg-brand-cream grain pb-16 pt-[76px] sm:pt-24">
            <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                {/* Editorial header */}
                <header className="relative mb-8 pt-8 sm:mb-12 sm:pt-12">
                    <p className="eyebrow mb-3">The apothecary shelf</p>
                    <h1 className="max-w-3xl font-serif text-4xl font-medium leading-[1.02] text-brand-moss sm:text-6xl">
                        {selectedCategory !== 'ALL'
                            ? categories.find(c => c.id === selectedCategory)?.name || 'Products'
                            : <>Every herb, <em className="font-light italic text-brand-terracotta">honestly</em> priced.</>}
                    </h1>
                    <p className="mt-4 max-w-2xl text-sm leading-relaxed text-brand-earth/70 sm:text-base">
                        Single-herb Ayurvedic powders, spices and dry fruits from Vijayawada — most packs ₹50–₹160, weight and MRP printed on every label.
                    </p>
                </header>

                {/* Mobile category chip rail */}
                <div className="scrollbar-hide -mx-4 mb-5 flex snap-x gap-2 overflow-x-auto px-4 pb-1 lg:hidden" role="tablist" aria-label="Product categories">
                    <button type="button" role="tab" aria-selected={selectedCategory === 'ALL'} onClick={() => selectCategory(null)}
                        className={`chip ${selectedCategory === 'ALL' ? 'chip-active' : ''}`}>All</button>
                    {categories.map(cat => (
                        <button key={cat.id} type="button" role="tab" aria-selected={selectedCategory === cat.id} onClick={() => selectCategory(cat)}
                            className={`chip ${selectedCategory === cat.id ? 'chip-active' : ''}`}>{cat.name}</button>
                    ))}
                </div>

                {/* Main Content Layout */}
                <div className="flex flex-col lg:flex-row gap-8">
                    {/* Desktop Sidebar Filters */}
                    <aside className="hidden lg:block w-64 flex-shrink-0">
                        <div className="surface-card rounded-[1.6rem] p-6 sticky top-28">
                            <div className="flex items-center justify-between mb-6">
                                <h2 className="text-xl font-bold text-brand-moss flex items-center gap-2">
                                    <SlidersHorizontal size={20} />
                                    Filters
                                </h2>
                                {activeFilterCount > 0 && (
                                    <button
                                        onClick={clearAllFilters}
                                        className="text-sm text-brand-terracotta hover:text-brand-moss font-medium"
                                    >
                                        Clear all
                                    </button>
                                )}
                            </div>

                            {/* Category Filter */}
                            <div className="mb-8">
                                <h3 className="text-sm font-semibold text-brand-earth mb-3 uppercase tracking-wider">Categories</h3>
                                <div className="space-y-2">
                                    <button
                                        onClick={() => selectCategory(null)}
                                        className={`w-full text-left px-3 py-2 rounded-lg transition-all ${selectedCategory === 'ALL' ? 'bg-brand-sand text-brand-moss font-medium' : 'text-brand-earth/75 hover:bg-brand-sand/50'}`}
                                    >
                                        All Products
                                    </button>
                                    {categories.map(cat => (
                                        <button
                                            key={cat.id}
                                            onClick={() => selectCategory(cat)}
                                            className={`w-full text-left px-3 py-2 rounded-lg transition-all flex items-center justify-between ${selectedCategory === cat.id ? 'bg-brand-sand text-brand-moss font-medium' : 'text-brand-earth/75 hover:bg-brand-sand/50'}`}
                                        >
                                            <span>{cat.name}</span>
                                            {selectedCategory === cat.id && (
                                                <div className="w-2 h-2 bg-brand-moss rounded-full"></div>
                                            )}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Price Range Filter */}
                            <div className="mb-8">
                                <div className="flex justify-between items-center mb-3">
                                    <h3 className="text-sm font-semibold text-brand-earth uppercase tracking-wider">Price Range</h3>
                                    <span className="text-sm text-brand-earth/60">₹{priceRange[0].toLocaleString('en-IN')} – ₹{priceRange[1].toLocaleString('en-IN')}</span>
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
                                <h3 className="text-sm font-semibold text-brand-earth mb-3 uppercase tracking-wider">Minimum Rating</h3>
                                <div className="flex gap-2">
                                    {[0, 3, 4, 4.5].map(rating => (
                                        <button
                                            key={rating}
                                            onClick={() => setMinRating(rating)}
                                            className={`flex-1 py-2 rounded-lg border transition-all ${minRating === rating ? 'bg-brand-yellow/15 border-brand-yellow text-brand-earth' : 'border-brand-sage/30 text-brand-earth/75 hover:border-brand-sage/40'}`}
                                        >
                                            <div className="flex items-center justify-center gap-1">
                                                {rating > 0 ? (
                                                    <>
                                                        <Star size={14} className="fill-current" />
                                                        <span className="text-sm">{rating}+</span>
                                                    </>
                                                ) : (
                                                    <span className="text-sm">Any</span>
                                                )}
                                            </div>
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Additional Filters */}
                            <div className="space-y-4">
                                <label className="flex items-center gap-3 cursor-pointer group">
                                    <div className="relative">
                                        <input
                                            type="checkbox"
                                            checked={inStockOnly}
                                            onChange={(e) => setInStockOnly(e.target.checked)}
                                            className="sr-only"
                                        />
                                        <div className={`w-5 h-5 rounded border transition-all ${inStockOnly ? 'bg-brand-moss border-brand-moss' : 'border-brand-sage/40 group-hover:border-brand-sage'}`}>
                                            {inStockOnly && (
                                                <svg className="w-4 h-4 text-white mx-auto mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                                                </svg>
                                            )}
                                        </div>
                                    </div>
                                    <span className="text-brand-earth group-hover:text-brand-moss">In Stock Only</span>
                                </label>

                                <label className="flex items-center gap-3 cursor-pointer group">
                                    <div className="relative">
                                        <input
                                            type="checkbox"
                                            checked={onSaleOnly}
                                            onChange={(e) => setOnSaleOnly(e.target.checked)}
                                            className="sr-only"
                                        />
                                        <div className={`w-5 h-5 rounded border transition-all ${onSaleOnly ? 'bg-red-500 border-red-500' : 'border-brand-sage/40 group-hover:border-red-400'}`}>
                                            {onSaleOnly && (
                                                <svg className="w-4 h-4 text-white mx-auto mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                                                </svg>
                                            )}
                                        </div>
                                    </div>
                                    <span className="text-brand-earth group-hover:text-brand-moss">On Sale</span>
                                    {onSaleOnly && (
                                        <span className="ml-auto px-2 py-0.5 text-xs bg-red-100 text-red-700 rounded-full">Hot</span>
                                    )}
                                </label>
                            </div>
                        </div>
                    </aside>

                    {/* Main Content Area */}
                    <main className="flex-1">
                        {/* Top Control Bar */}
                        <div className="surface-card rounded-[1.6rem] p-3 sm:p-4 md:p-5 mb-6 sticky top-[72px] z-30">
                            <div className="flex flex-col md:flex-row gap-4 justify-between items-center">
                                {/* Search Bar */}
                                <div className="relative w-full md:w-96">
                                    <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-brand-earth/45" size={20} />
                                    <input
                                        type="text"
                                        placeholder="Search ashwagandha, shikakai, triphala…" aria-label="Search products"
                                        value={searchTerm}
                                        onChange={(e) => setSearchTerm(e.target.value)}
                                        className="w-full pl-12 pr-4 py-3 bg-brand-sand/50 rounded-xl border-none focus:ring-2 focus:ring-brand-sage/50 focus:bg-white transition-all placeholder-gray-400"
                                    />
                                    {searchTerm && (
                                        <button
                                            onClick={() => setSearchTerm('')}
                                            className="absolute right-3 top-1/2 transform -translate-y-1/2 text-brand-earth/45 hover:text-brand-earth/75"
                                        >
                                            <X size={18} />
                                        </button>
                                    )}
                                </div>

                                {/* Desktop Controls */}
                                <div className="hidden md:flex items-center gap-4">
                                    {/* View Toggle */}
                                    <div className="flex items-center gap-1 bg-brand-sand/50 p-1 rounded-lg">
                                        <button
                                            onClick={() => setViewMode('grid')}
                                            aria-label="Grid view" aria-pressed={viewMode === 'grid'} className={`grid h-11 w-11 place-items-center rounded-md transition-all ${viewMode === 'grid' ? 'bg-white shadow-sm text-brand-moss' : 'text-brand-earth/60 hover:text-brand-earth'}`}
                                        >
                                            <Grid3x3 size={18} />
                                        </button>
                                        <button
                                            onClick={() => setViewMode('list')}
                                            aria-label="List view" aria-pressed={viewMode === 'list'} className={`grid h-11 w-11 place-items-center rounded-md transition-all ${viewMode === 'list' ? 'bg-white shadow-sm text-brand-moss' : 'text-brand-earth/60 hover:text-brand-earth'}`}
                                        >
                                            <List size={18} />
                                        </button>
                                    </div>

                                    {/* Sort Dropdown */}
                                    <div className="relative">
                                        <select
                                            value={sortBy}
                                            onChange={(e) => setSortBy(e.target.value)}
                                            className="pl-4 pr-10 py-3 bg-brand-sand/50 border-none rounded-xl focus:ring-2 focus:ring-brand-sage/50 text-brand-earth font-medium cursor-pointer appearance-none"
                                        >
                                            <option value="newest">
                                                <span className="flex items-center gap-2">
                                                    <Sparkles size={16} />
                                                    Newest
                                                </span>
                                            </option>
                                            <option value="rating">Highest Rated</option>
                                            <option value="price_asc">Price: Low to High</option>
                                            <option value="price_desc">Price: High to Low</option>
                                        </select>
                                        <ChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 text-brand-earth/45 pointer-events-none" size={18} />
                                    </div>

                                    {/* Mobile Filters Toggle */}
                                    <button
                                        onClick={() => setShowMobileFilters(!showMobileFilters)}
                                        className="lg:hidden flex items-center gap-2 px-4 py-3 bg-brand-sand/50 text-brand-earth rounded-xl font-medium hover:bg-brand-sand/70 transition-colors relative"
                                    >
                                        <Filter size={18} />
                                        Filters
                                        {activeFilterCount > 0 && (
                                            <span className="absolute -top-1 -right-1 w-5 h-5 bg-brand-moss text-white text-xs rounded-full flex items-center justify-center">
                                                {activeFilterCount}
                                            </span>
                                        )}
                                    </button>
                                </div>

                                {/* Mobile Only Controls */}
                                <div className="flex md:hidden items-center gap-2 w-full">
                                    <button
                                        onClick={() => setShowMobileFilters(!showMobileFilters)}
                                        className="flex items-center gap-2 px-4 py-3 bg-brand-sand/50 text-brand-earth rounded-xl font-medium flex-1 justify-center relative"
                                    >
                                        <Filter size={18} />
                                        Filters
                                        {activeFilterCount > 0 && (
                                            <span className="absolute -top-1 -right-1 w-5 h-5 bg-brand-moss text-white text-xs rounded-full flex items-center justify-center">
                                                {activeFilterCount}
                                            </span>
                                        )}
                                    </button>
                                    <label className="sr-only" htmlFor="mobile-sort">Sort products</label>
                                    <select id="mobile-sort" value={sortBy} onChange={(e) => setSortBy(e.target.value)}
                                        className="min-h-11 max-w-[9.5rem] rounded-full border border-brand-sage/40 bg-white/80 px-3 text-[13px] font-bold text-brand-moss">
                                        <option value="newest">Newest</option>
                                        <option value="rating">Top rated</option>
                                        <option value="price_asc">Price ↑</option>
                                        <option value="price_desc">Price ↓</option>
                                    </select>
                                    <div className="hidden items-center gap-1 bg-brand-sand/50 p-1 rounded-lg min-[420px]:flex">
                                        <button
                                            onClick={() => setViewMode('grid')}
                                            aria-label="Grid view" aria-pressed={viewMode === 'grid'}
                                            className={`grid h-11 w-11 place-items-center rounded-md ${viewMode === 'grid' ? 'bg-white shadow-sm' : ''}`}
                                        >
                                            <Grid3x3 size={18} />
                                        </button>
                                        <button
                                            onClick={() => setViewMode('list')}
                                            aria-label="List view" aria-pressed={viewMode === 'list'}
                                            className={`grid h-11 w-11 place-items-center rounded-md ${viewMode === 'list' ? 'bg-white shadow-sm' : ''}`}
                                        >
                                            <List size={18} />
                                        </button>
                                    </div>
                                </div>
                            </div>

                            {/* Active Filters Bar */}
                            {activeFilterCount > 0 && (
                                <div className="mt-4 pt-4 border-t border-brand-sage/20">
                                    <div className="flex items-center gap-2 flex-wrap">
                                        <span className="text-sm text-brand-earth/60">Active filters:</span>
                                        {selectedCategory !== 'ALL' && (
                                            <span className="inline-flex items-center gap-1 px-3 py-1.5 bg-brand-sand text-brand-moss rounded-full text-sm">
                                                {categories.find(c => c.id === selectedCategory)?.name}
                                                <button onClick={() => selectCategory(null)}>
                                                    <X size={14} />
                                                </button>
                                            </span>
                                        )}
                                        {(priceRange[0] > 0 || priceRange[1] < 3000) && (
                                            <span className="inline-flex items-center gap-1 px-3 py-1.5 bg-brand-sand text-brand-moss rounded-full text-sm">
                                                ₹{priceRange[0].toLocaleString('en-IN')} – ₹{priceRange[1].toLocaleString('en-IN')}
                                                <button onClick={() => setPriceRange([0, 3000])}>
                                                    <X size={14} />
                                                </button>
                                            </span>
                                        )}
                                        {minRating > 0 && (
                                            <span className="inline-flex items-center gap-1 px-3 py-1.5 bg-brand-yellow/15 text-brand-earth rounded-full text-sm">
                                                {minRating}+ Stars
                                                <button onClick={() => setMinRating(0)}>
                                                    <X size={14} />
                                                </button>
                                            </span>
                                        )}
                                        {inStockOnly && (
                                            <span className="inline-flex items-center gap-1 px-3 py-1.5 bg-brand-sand text-brand-moss rounded-full text-sm">
                                                In Stock
                                                <button onClick={() => setInStockOnly(false)}>
                                                    <X size={14} />
                                                </button>
                                            </span>
                                        )}
                                        {onSaleOnly && (
                                            <span className="inline-flex items-center gap-1 px-3 py-1.5 bg-red-50 text-red-700 rounded-full text-sm">
                                                On Sale
                                                <button onClick={() => setOnSaleOnly(false)}>
                                                    <X size={14} />
                                                </button>
                                            </span>
                                        )}
                                        <button
                                            onClick={clearAllFilters}
                                            className="ml-auto text-sm text-brand-earth/60 hover:text-brand-earth"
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
                                <div className="absolute right-0 top-0 h-full w-full max-w-sm bg-brand-cream shadow-2xl overflow-y-auto animate-slideInRight">
                                    <div className="sticky top-0 bg-brand-cream/95 backdrop-blur border-b border-brand-sage/30 p-5">
                                        <div className="flex items-center justify-between">
                                            <h2 className="text-xl font-bold text-brand-moss">Filters</h2>
                                            <button
                                                onClick={() => setShowMobileFilters(false)}
                                                className="p-2 hover:bg-brand-sand/70 rounded-lg"
                                            >
                                                <X size={24} />
                                            </button>
                                        </div>
                                        <div className="mt-2 text-sm text-brand-earth/60">
                                            {activeFilterCount} active filters
                                        </div>
                                    </div>

                                    <div className="p-6 space-y-8">
                                        {/* Category Filter */}
                                        <div>
                                            <h3 className="text-sm font-semibold text-brand-earth mb-3 uppercase tracking-wider">Categories</h3>
                                            <div className="space-y-2">
                                                {categories.map(cat => (
                                                    <button
                                                        key={cat.id}
                                                        onClick={() => selectCategory(cat)}
                                                        className={`w-full text-left px-4 py-3 rounded-xl transition-all ${selectedCategory === cat.id ? 'bg-brand-sand text-brand-moss font-medium border border-brand-sage/50' : 'text-brand-earth/75 hover:bg-brand-sand/50 border border-transparent'}`}
                                                    >
                                                        {cat.name}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>

                                        {/* Price Range */}
                                        <div>
                                            <div className="flex justify-between items-center mb-4">
                                                <h3 className="text-sm font-semibold text-brand-earth uppercase tracking-wider">Price Range</h3>
                                                <span className="text-lg font-bold text-brand-moss">₹{priceRange[0].toLocaleString('en-IN')} – ₹{priceRange[1].toLocaleString('en-IN')}</span>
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
                                            <h3 className="text-sm font-semibold text-brand-earth mb-4 uppercase tracking-wider">Minimum Rating</h3>
                                            <div className="grid grid-cols-4 gap-2">
                                                {[0, 3, 4, 4.5].map(rating => (
                                                    <button
                                                        key={rating}
                                                        onClick={() => setMinRating(rating)}
                                                        className={`py-3 rounded-xl border-2 transition-all ${minRating === rating ? 'bg-brand-yellow/15 border-brand-yellow text-brand-earth' : 'border-brand-sage/30 text-brand-earth/75 hover:border-brand-sage/40'}`}
                                                    >
                                                        <div className="flex flex-col items-center">
                                                            {rating > 0 ? (
                                                                <>
                                                                    <div className="flex items-center gap-0.5">
                                                                        <Star size={14} className="fill-current" />
                                                                        <span className="font-bold">{rating}</span>
                                                                    </div>
                                                                    <span className="text-xs mt-1">Stars</span>
                                                                </>
                                                            ) : (
                                                                <span className="font-medium">Any</span>
                                                            )}
                                                        </div>
                                                    </button>
                                                ))}
                                            </div>
                                        </div>

                                        {/* Checkbox Filters */}
                                        <div className="space-y-4">
                                            <label className="flex items-center justify-between p-4 rounded-xl border border-brand-sage/30 hover:border-brand-sage/40 cursor-pointer">
                                                <div className="flex items-center gap-3">
                                                    <div className={`w-6 h-6 rounded border-2 flex items-center justify-center ${inStockOnly ? 'bg-brand-moss border-brand-moss' : 'border-brand-sage/40'}`}>
                                                        {inStockOnly && (
                                                            <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                                                            </svg>
                                                        )}
                                                    </div>
                                                    <span className="font-medium text-brand-earth">In Stock Only</span>
                                                </div>
                                                <input
                                                    type="checkbox"
                                                    checked={inStockOnly}
                                                    onChange={(e) => setInStockOnly(e.target.checked)}
                                                    className="sr-only"
                                                />
                                            </label>

                                            <label className="flex items-center justify-between p-4 rounded-xl border border-brand-sage/30 hover:border-brand-sage/40 cursor-pointer">
                                                <div className="flex items-center gap-3">
                                                    <div className={`w-6 h-6 rounded border-2 flex items-center justify-center ${onSaleOnly ? 'bg-red-500 border-red-500' : 'border-brand-sage/40'}`}>
                                                        {onSaleOnly && (
                                                            <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                                                            </svg>
                                                        )}
                                                    </div>
                                                    <span className="font-medium text-brand-earth">On Sale Items</span>
                                                </div>
                                                <input
                                                    type="checkbox"
                                                    checked={onSaleOnly}
                                                    onChange={(e) => setOnSaleOnly(e.target.checked)}
                                                    className="sr-only"
                                                />
                                                {onSaleOnly && (
                                                    <span className="px-3 py-1 bg-red-100 text-red-700 rounded-full text-sm font-medium">Hot</span>
                                                )}
                                            </label>
                                        </div>
                                    </div>

                                    {/* Action Buttons */}
                                    <div className="sticky bottom-0 bg-brand-cream/95 backdrop-blur border-t border-brand-sage/30 p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
                                        <div className="flex gap-3">
                                            <button
                                                onClick={clearAllFilters}
                                                className="flex-1 py-3 px-6 border-2 border-brand-sage/40 text-brand-earth rounded-xl font-medium hover:bg-brand-sand/50 transition-colors"
                                            >
                                                Reset All
                                            </button>
                                            <button
                                                onClick={() => setShowMobileFilters(false)}
                                                className="btn-primary flex-1"
                                            >
                                                Apply Filters
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Results Header */}
                        <div className="flex items-center justify-between mb-6">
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
                                    />
                                ))}
                            </div>
                        ) : (
                            <div className="text-center py-20 bg-gradient-to-br from-white to-gray-50 rounded-3xl border-2 border-dashed border-brand-sage/40">
                                <div className="w-24 h-24 mx-auto mb-6 rounded-full bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center">
                                    <Package size={48} className="text-brand-sand" />
                                </div>
                                <h3 className="text-2xl font-bold text-brand-moss mb-3">This shelf is empty — for now</h3>
                                <p className="text-brand-earth/60 max-w-md mx-auto mb-8">
                                    Nothing matches that combination. Loosen a filter or try the herb's other name — triphala also answers to 'three fruits'.
                                </p>
                                <div className="flex flex-col sm:flex-row gap-3 justify-center">
                                    <button 
                                        onClick={clearAllFilters}
                                        className="btn-primary"
                                    >
                                        Clear All Filters
                                    </button>
                                    <button 
                                        onClick={() => navigate('/')}
                                        className="px-8 py-3 bg-white border-2 border-brand-sage/40 text-brand-earth rounded-xl font-medium hover:bg-brand-sand/50 transition-colors"
                                    >
                                        Continue Shopping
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
                                        className="p-3 bg-white border border-brand-sage/30 rounded-xl hover:bg-brand-sand/50 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-sm"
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
                                        className="p-3 bg-white border border-brand-sage/30 rounded-xl hover:bg-brand-sand/50 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-sm"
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
