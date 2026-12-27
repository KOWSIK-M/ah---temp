import React, { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AdminLayout from '../../components/admin/AdminLayout';
import { LedgerHead, LedgerEmpty } from '../../components/admin/AdminUI';
import { adminApi, categoriesApi } from '../../services/api';
import {
  PlusCircle,
  Search,
  Filter,
  Edit,
  Trash2,
  Eye,
  Package,
  IndianRupee,
  Box,
  TrendingUp,
  TrendingDown,
  CheckCircle,
  XCircle,
  MoreVertical,
  ChevronRight,
  ChevronLeft,
  RefreshCw,
  BarChart3,
  Download,
  AlertCircle,
  Star,
  Layers,
  Tag,
  Hash,
  Grid,
  List
} from 'lucide-react';

const AdminProductsPage = () => {
    const navigate = useNavigate();
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [page, setPage] = useState(0);
    const [totalPages, setTotalPages] = useState(0);
    const [totalProducts, setTotalProducts] = useState(0);
    const [searchTerm, setSearchTerm] = useState('');
    const [categoryFilter, setCategoryFilter] = useState('ALL');
    const [stockFilter, setStockFilter] = useState('ALL');
    const [viewMode, setViewMode] = useState('grid'); // 'grid' or 'list'
    const [selectedProducts, setSelectedProducts] = useState([]);
    const [showFilters, setShowFilters] = useState(false);
    const [categories, setCategories] = useState([]);

    useEffect(() => {
        fetchProducts();
        fetchCategories();
    }, [page, categoryFilter, stockFilter]);

    const fetchProducts = async () => {
        try {
            setLoading(true);
            const params = {
                page,
                size: viewMode === 'grid' ? 12 : 10,
                category: categoryFilter !== 'ALL' ? categoryFilter : undefined,
                stock: stockFilter !== 'ALL' ? stockFilter : undefined,
                search: searchTerm || undefined
            };
            
            const data = await adminApi.getProducts(params);
            setProducts(data.content || []);
            setTotalPages(data.totalPages || 0);
            setTotalProducts(data.totalElements || 0);
        } catch (err) {
            console.error('Failed to fetch products:', err);
        } finally {
            setLoading(false);
        }
    };

    const fetchCategories = async () => {
        try {
            const data = await adminApi.getCategories();
            setCategories(data);
        } catch (err) {
            console.error('Failed to fetch categories:', err);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this product? This action cannot be undone.')) return;
        try {
            await adminApi.deleteProduct(id);
            fetchProducts();
        } catch (err) {
            alert('Failed to delete product');
        }
    };

    const handleBulkDelete = async () => {
        if (selectedProducts.length === 0) return;
        if (!window.confirm(`Are you sure you want to delete ${selectedProducts.length} selected products?`)) return;
        
        try {
            await Promise.all(selectedProducts.map(id => adminApi.deleteProduct(id)));
            setSelectedProducts([]);
            fetchProducts();
        } catch (err) {
            alert('Failed to delete selected products');
        }
    };

    const toggleProductSelection = (id) => {
        setSelectedProducts(prev => 
            prev.includes(id) 
                ? prev.filter(productId => productId !== id)
                : [...prev, id]
        );
    };

    const getStockStatus = (stock) => {
        if (stock === 0) return { label: 'Out of Stock', color: 'status-red', icon: <XCircle size={12} /> };
        if (stock < 10) return { label: 'Low Stock', color: 'status-gold', icon: <AlertCircle size={12} /> };
        return { label: 'In Stock', color: 'status-moss', icon: <CheckCircle size={12} /> };
    };

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            minimumFractionDigits: 0
        }).format(amount);
    };

    const filteredProducts = useMemo(() => {
        return products.filter(product => {
            if (searchTerm) {
                const searchLower = searchTerm.toLowerCase();
                return (
                    product.name.toLowerCase().includes(searchLower) ||
                    product.sku?.toLowerCase().includes(searchLower) ||
                    product.categoryName?.toLowerCase().includes(searchLower)
                );
            }
            return true;
        });
    }, [products, searchTerm]);

    const stockFilters = [
        { value: 'ALL', label: 'All Stock' },
        { value: 'IN_STOCK', label: 'In Stock' },
        { value: 'LOW_STOCK', label: 'Low Stock (<10)' },
        { value: 'OUT_OF_STOCK', label: 'Out of Stock' }
    ];

    const stats = {
        total: totalProducts,
        inStock: products.filter(p => p.stock > 10).length,
        lowStock: products.filter(p => p.stock > 0 && p.stock <= 10).length,
        outOfStock: products.filter(p => p.stock === 0).length
    };

    return (
        <AdminLayout>
            <LedgerHead
                title="The shelf"
                sub={`${totalProducts.toLocaleString()} products in the register — every packet, weighed and priced.`}
            >
                <Link to="/admin/products/new" className="btn-accent">
                    <PlusCircle size={19} /> Add product
                </Link>
            </LedgerHead>

            {/* Stats Overview */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6 lg:mb-8">
                <div className="ledger-card ledger-lines p-4 sm:p-5">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="label-caption">Total Products</p>
                            <p className="ledger-num mt-1.5 text-3xl">{stats.total}</p>
                        </div>
                        <div className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-brand-clay/20">
                            <Package size={24} className="text-brand-terracotta" />
                        </div>
                    </div>
                </div>
                <div className="ledger-card ledger-lines p-4 sm:p-5">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="label-caption">In Stock</p>
                            <p className="ledger-num mt-1.5 text-3xl">{stats.inStock}</p>
                        </div>
                        <div className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-brand-sage/15">
                            <CheckCircle size={24} className="text-brand-moss" />
                        </div>
                    </div>
                </div>
                <div className="ledger-card ledger-lines p-4 sm:p-5">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="label-caption">Low Stock</p>
                            <p className="ledger-num mt-1.5 text-3xl text-[#8A6D0B]">{stats.lowStock}</p>
                        </div>
                        <div className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-brand-yellow/20">
                            <AlertCircle size={24} className="text-[#8A6D0B]" />
                        </div>
                    </div>
                </div>
                <div className="ledger-card ledger-lines p-4 sm:p-5">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="label-caption">Out of Stock</p>
                            <p className="ledger-num mt-1.5 text-3xl text-red-800">{stats.outOfStock}</p>
                        </div>
                        <div className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-red-100">
                            <XCircle size={24} className="text-red-800" />
                        </div>
                    </div>
                </div>
            </div>

            {/* Search & Filters */}
            <div className="admin-toolbar mb-6">
                <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
                    {/* Search Bar */}
                    <div className="flex-1 relative">
                        <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-brand-earth/45" size={20} />
                        <input
                            type="search"
                            placeholder="Search products by name, SKU, category..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="input-field pl-12"
                        />
                    </div>
                    
                    {/* Mobile Filter Button */}
                    <button
                        onClick={() => setShowFilters(!showFilters)}
                        className="btn-outline lg:hidden"
                    >
                        <Filter size={20} />
                        Filters
                        {showFilters && <ChevronRight size={16} className="rotate-90" />}
                    </button>
                    
                    {/* Desktop Filters & Actions */}
                    <div className="hidden lg:flex items-center gap-3">
                        <div className="flex items-center gap-1 rounded-full border border-brand-sage/40 bg-white/80 p-1" role="group" aria-label="View mode">
                            <button
                                onClick={() => setViewMode('grid')}
                                className={`p-2 rounded-lg transition-colors ${
                                    viewMode === 'grid' ? 'status-moss' : 'text-brand-earth/65 hover:bg-brand-sand/70'
                                }`}
                            >
                                <Grid size={20} />
                            </button>
                            <button
                                onClick={() => setViewMode('list')}
                                className={`p-2 rounded-lg transition-colors ${
                                    viewMode === 'list' ? 'status-moss' : 'text-brand-earth/65 hover:bg-brand-sand/70'
                                }`}
                            >
                                <List size={20} />
                            </button>
                        </div>
                        
                        <select
                            value={categoryFilter}
                            onChange={(e) => setCategoryFilter(e.target.value)}
                            className="input-field w-auto min-h-11 py-2.5 text-[15px] font-semibold"
                        >
                            <option value="ALL">All Categories</option>
                            {categories.map(cat => (
                                <option key={cat.id} value={cat.id}>{cat.name}</option>
                            ))}
                        </select>
                        
                        <select
                            value={stockFilter}
                            onChange={(e) => setStockFilter(e.target.value)}
                            className="input-field w-auto min-h-11 py-2.5 text-[15px] font-semibold"
                        >
                            {stockFilters.map(filter => (
                                <option key={filter.value} value={filter.value}>{filter.label}</option>
                            ))}
                        </select>
                        
                        <button
                            onClick={fetchProducts}
                            disabled={loading}
                            aria-label="Refresh products"
                            className="admin-icon-btn"
                        >
                            <RefreshCw size={20} className={loading ? 'animate-spin' : ''} />
                        </button>
                    </div>
                </div>
                
                {/* Mobile Filters Dropdown */}
                {showFilters && (
                    <div className="ledger-card mt-4 p-4 lg:hidden">
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-brand-earth mb-2">Category</label>
                                <select
                                    value={categoryFilter}
                                    onChange={(e) => setCategoryFilter(e.target.value)}
                                    className="input-field py-2.5"
                                >
                                    <option value="ALL">All Categories</option>
                                    {categories.map(cat => (
                                        <option key={cat.id} value={cat.id}>{cat.name}</option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-brand-earth mb-2">Stock Status</label>
                                <select
                                    value={stockFilter}
                                    onChange={(e) => setStockFilter(e.target.value)}
                                    className="input-field py-2.5"
                                >
                                    {stockFilters.map(filter => (
                                        <option key={filter.value} value={filter.value}>{filter.label}</option>
                                    ))}
                                </select>
                            </div>
                            <div className="col-span-2">
                                <label className="block text-sm font-medium text-brand-earth mb-2">View Mode</label>
                                <div className="flex gap-2">
                                    <button
                                        onClick={() => setViewMode('grid')}
                                        className={`min-h-11 flex-1 rounded-full border font-bold ${
                                            viewMode === 'grid' 
                                                ? 'bg-brand-sage/15 border-brand-moss text-brand-moss' 
                                                : 'border-brand-sage/45 text-brand-earth/65'
                                        }`}
                                    >
                                        Grid
                                    </button>
                                    <button
                                        onClick={() => setViewMode('list')}
                                        className={`min-h-11 flex-1 rounded-full border font-bold ${
                                            viewMode === 'list' 
                                                ? 'bg-brand-sage/15 border-brand-moss text-brand-moss' 
                                                : 'border-brand-sage/45 text-brand-earth/65'
                                        }`}
                                    >
                                        List
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
                
                {/* Bulk Actions */}
                {selectedProducts.length > 0 && (
                    <div className="mt-4 rounded-2xl border border-brand-moss/40 bg-brand-sand/70 p-4">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                            <div className="flex items-center gap-3">
                                <div className="grid h-11 w-11 place-items-center rounded-full bg-brand-moss text-brand-yellow">
                                    <Package size={20} />
                                </div>
                                <div>
                                    <p className="font-serif text-lg font-semibold text-brand-moss">{selectedProducts.length} packets selected</p>
                                    <p className="text-sm text-brand-earth/65">Select actions to perform</p>
                                </div>
                            </div>
                            <div className="flex gap-2">
                                <button
                                    onClick={handleBulkDelete}
                                    className="inline-flex min-h-11 items-center rounded-full bg-red-700 px-5 text-sm font-bold text-white transition-colors hover:bg-red-800"
                                >
                                    Delete Selected
                                </button>
                                <button
                                    onClick={() => setSelectedProducts([])}
                                    className="btn-outline px-5 py-2"
                                >
                                    Clear Selection
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {/* Products Content */}
            {loading ? (
                <div className="ledger-card overflow-hidden">
                    <div className="animate-pulse p-4 lg:p-6 space-y-4">
                        {[1, 2, 3, 4, 5].map(i => (
                            <div key={i} className="h-20 bg-brand-sand rounded-xl" />
                        ))}
                    </div>
                </div>
            ) : (
                <>
                    {/* Grid View */}
                    {viewMode === 'grid' && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 lg:gap-6">
                            {filteredProducts.map((product) => {
                                const stockStatus = getStockStatus(product.stock);
                                return (
                                    <div key={product.id} className="ledger-card group overflow-hidden transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_24px_44px_-24px_rgb(51_36_26/0.55)]">
                                        {/* Product Image & Selection */}
                                        <div className="relative">
                                            <div className="packet-stage aspect-[4/3] overflow-hidden">
                                                <img
                                                    src={product.imageUrl || 'https://placehold.co/400x400?text=No+Image'}
                                                    alt={product.name}
                                                    className="h-full w-full object-contain p-3 transition-transform duration-300 group-hover:scale-[1.03]"
                                                />
                                            </div>
                                            <div className="absolute top-3 left-3">
                                                <input
                                                    type="checkbox"
                                                    checked={selectedProducts.includes(product.id)}
                                                    onChange={() => toggleProductSelection(product.id)}
                                                    className="h-6 w-6 rounded border-brand-sage/60 accent-[#17382B]" aria-label={`Select ${product.name}`}
                                                />
                                            </div>
                                            {product.featured && (
                                                <div className="absolute right-3 top-3 grid h-10 w-10 place-items-center rounded-full bg-brand-yellow shadow-lg" title="Featured">
                                                    <Star size={16} className="fill-brand-black text-brand-black" />
                                                </div>
                                            )}
                                        </div>

                                        {/* Product Info */}
                                        <div className="p-4">
                                            <div className="flex items-start justify-between mb-2">
                                                <div className="flex-1">
                                                    <h3 className="mb-1 line-clamp-1 font-serif text-lg font-semibold text-brand-moss">{product.name}</h3>
                                                    <div className="flex items-center gap-2">
                                                        <span className="text-xs text-brand-earth/65 flex items-center gap-1">
                                                            <Layers size={12} />
                                                            {product.categoryName || 'Uncategorized'}
                                                        </span>
                                                        <span className="text-xs text-brand-earth/65 flex items-center gap-1">
                                                            <Hash size={12} />
                                                            {product.sku || 'N/A'}
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Price & Stock */}
                                            <div className="flex items-center justify-between mt-4">
                                                <div>
                                                    <div className="flex items-center gap-2">
                                                        <span className="ledger-num text-xl">
                                                            {formatCurrency(product.price)}
                                                        </span>
                                                        {product.onSale && product.oldPrice && (
                                                            <span className="text-sm text-brand-earth/45 line-through">
                                                                {formatCurrency(product.oldPrice)}
                                                            </span>
                                                        )}
                                                    </div>
                                                    <div className="mt-2">
                                                        <span className={`status-pill ${stockStatus.color}`}>
                                                            {stockStatus.icon}
                                                            {stockStatus.label}
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Actions */}
                                            <div className="mt-4 flex items-center gap-2 border-t border-dashed border-brand-sage/40 pt-4">
                                                <Link
                                                    to={`/admin/products/${product.id}/edit`}
                                                    className="btn-outline flex-1 px-4 py-2"
                                                >
                                                    <Edit size={16} />
                                                    Edit
                                                </Link>
                                                <button
                                                    onClick={() => handleDelete(product.id)}
                                                    className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-full border border-red-700/40 px-4 py-2 text-sm font-bold text-red-800 transition-colors hover:bg-red-700 hover:text-white"
                                                >
                                                    <Trash2 size={16} />
                                                    Delete
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}

                    {/* List View */}
                    {viewMode === 'list' && (
                        <div className="ledger-card overflow-hidden">
                            <div className="admin-table-wrap">
                                <table className="admin-table min-w-[760px]">
                                    <thead>
                                        <tr>
                                            <th>
                                                <input
                                                    type="checkbox"
                                                    checked={selectedProducts.length === filteredProducts.length && filteredProducts.length > 0}
                                                    onChange={() => {
                                                        if (selectedProducts.length === filteredProducts.length) {
                                                            setSelectedProducts([]);
                                                        } else {
                                                            setSelectedProducts(filteredProducts.map(p => p.id));
                                                        }
                                                    }}
                                                    className="h-5 w-5 rounded accent-[#17382B]"
                                                />
                                            </th>
                                            <th>Product</th>
                                            <th>Category</th>
                                            <th>Price</th>
                                            <th>Stock</th>
                                            <th className="text-right">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {filteredProducts.map((product) => {
                                            const stockStatus = getStockStatus(product.stock);
                                            return (
                                                <tr key={product.id} className="hover:bg-brand-sand/50 transition-colors">
                                                    <td>
                                                        <input
                                                            type="checkbox"
                                                            checked={selectedProducts.includes(product.id)}
                                                            onChange={() => toggleProductSelection(product.id)}
                                                            className="h-5 w-5 rounded accent-[#17382B]"
                                                        />
                                                    </td>
                                                    <td>
                                                        <div className="flex items-center gap-3">
                                                            <div className="packet-stage h-14 w-14 shrink-0 overflow-hidden rounded-xl">
                                                                <img
                                                                    src={product.imageUrl || 'https://placehold.co/50x50?text=?'}
                                                                    alt={product.name}
                                                                    className="h-full w-full object-contain p-1"
                                                                />
                                                            </div>
                                                            <div>
                                                                <div className="font-serif text-[17px] font-semibold text-brand-moss">{product.name}</div>
                                                                <div className="text-sm text-brand-earth/65 mt-1">SKU: {product.sku || 'N/A'}</div>
                                                            </div>
                                                        </div>
                                                    </td>
                                                    <td>
                                                        <div className="flex items-center gap-2">
                                                            <span className="text-brand-earth">{product.categoryName || 'Uncategorized'}</span>
                                                            {product.featured && (
                                                                <Star size={14} className="text-brand-yellow" />
                                                            )}
                                                        </div>
                                                    </td>
                                                    <td>
                                                        <div>
                                                            <div className="ledger-num text-lg">{formatCurrency(product.price)}</div>
                                                            {product.onSale && product.oldPrice && (
                                                                <div className="text-sm text-brand-earth/45 line-through">
                                                                    {formatCurrency(product.oldPrice)}
                                                                </div>
                                                            )}
                                                        </div>
                                                    </td>
                                                    <td>
                                                        <span className={`status-pill ${stockStatus.color}`}>
                                                            {stockStatus.icon}
                                                            {stockStatus.label}
                                                        </span>
                                                    </td>
                                                    <td className="text-right">
                                                        <div className="flex items-center justify-end gap-2">
                                                            <Link
                                                                to={`/admin/products/${product.id}/edit`}
                                                                className="admin-icon-btn"
                                                            >
                                                                <Edit size={18} />
                                                            </Link>
                                                            <button
                                                                onClick={() => handleDelete(product.id)}
                                                                className="admin-icon-btn admin-icon-btn-danger"
                                                            >
                                                                <Trash2 size={18} />
                                                            </button>
                                                        </div>
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}

                    {filteredProducts.length === 0 && (
                        <LedgerEmpty
                            title="Nothing on this shelf"
                            sub="No packets match that search. Loosen the filters, or write a new product into the register."
                        >
                            <Link to="/admin/products/new" className="btn-accent">
                                <PlusCircle size={19} /> Add your first product
                            </Link>
                        </LedgerEmpty>
                    )}

                    {/* Pagination */}
                    {totalPages > 1 && filteredProducts.length > 0 && (
                        <div className="mt-6 lg:mt-8 flex flex-col sm:flex-row items-center justify-between gap-4">
                            <div className="text-sm text-brand-earth/65">
                                Showing {filteredProducts.length} of {totalProducts} products
                            </div>
                            <div className="flex items-center gap-2">
                                <button
                                    onClick={() => setPage(p => Math.max(0, p - 1))}
                                    disabled={page === 0 || loading}
                                    className="btn-outline min-h-11 px-4 py-2"
                                >
                                    <ChevronLeft size={16} />
                                    Previous
                                </button>
                                
                                <div className="flex items-center gap-1">
                                    {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                                        let pageNum;
                                        if (totalPages <= 5) {
                                            pageNum = i;
                                        } else if (page <= 2) {
                                            pageNum = i;
                                        } else if (page >= totalPages - 3) {
                                            pageNum = totalPages - 5 + i;
                                        } else {
                                            pageNum = page - 2 + i;
                                        }
                                        
                                        return (
                                            <button
                                                key={pageNum}
                                                onClick={() => setPage(pageNum)}
                                                className={`h-11 w-11 rounded-full text-[15px] font-bold transition-colors ${
                                                    page === pageNum
                                                        ? 'bg-brand-moss text-brand-cream'
                                                        : 'text-brand-earth hover:bg-brand-sand/70'
                                                }`}
                                            >
                                                {pageNum + 1}
                                            </button>
                                        );
                                    })}
                                    
                                    {totalPages > 5 && (
                                        <span className="px-2 text-brand-earth/65">...</span>
                                    )}
                                </div>
                                
                                <button
                                    onClick={() => setPage(p => Math.min(totalPages - 1, p + 1))}
                                    disabled={page >= totalPages - 1 || loading}
                                    className="btn-outline min-h-11 px-4 py-2"
                                >
                                    Next
                                    <ChevronRight size={16} />
                                </button>
                            </div>
                        </div>
                    )}
                </>
            )}
        </AdminLayout>
    );
};

export default AdminProductsPage;