import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import AdminLayout from '../../components/admin/AdminLayout';
import { LedgerHead, StatusPill } from '../../components/admin/AdminUI';
import { SpiceScatter } from '../../components/Apothecary';
import { adminApi } from '../../services/api';
import {
  Package,
  ShoppingCart,
  Users,
  PlusCircle,
  AlertCircle,
  Clock,
  RefreshCw,
  DollarSign,
  ShoppingBag,
  ChevronRight,
  Tag,
} from 'lucide-react';

const AdminDashboardPage = () => {
    const [stats, setStats] = useState({
        totalProducts: 0,
        totalOrders: 0,
        totalRevenue: 0,
        totalCustomers: 0,
        pendingOrders: 0,
        lowStockProducts: 0
    });
    const [recentOrders, setRecentOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    const fetchDashboardData = async () => {
        setRefreshing(true);
        try {
            const statsData = await adminApi.getStats();
            setStats(statsData);
            setRecentOrders(statsData.recentOrders || []);
        } catch (err) {
            console.error('Failed to fetch dashboard data:', err);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useEffect(() => {
        fetchDashboardData();
    }, []);

    const formatDate = (dateString) => {
        if (!dateString) return 'N/A';
        const date = new Date(dateString);
        const now = new Date();
        const diffInMs = now - date;
        const diffInHours = diffInMs / (1000 * 60 * 60);

        if (diffInHours < 24 && date.getDate() === now.getDate()) {
            return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        } else if (diffInHours < 48) {
            return 'Yesterday';
        } else {
            return date.toLocaleDateString([], { day: 'numeric', month: 'short' });
        }
    };

    const statCards = [
        { 
            label: 'Total Products', 
            value: stats.totalProducts, 
            icon: <Package size={24} />, 
            tone: 'bg-brand-moss text-brand-yellow',
            link: '/admin/products',
        },
        { 
            label: 'Total Orders', 
            value: stats.totalOrders, 
            icon: <ShoppingCart size={24} />, 
            tone: 'bg-brand-terracotta text-brand-cream',
            link: '/admin/orders',
        },
        { 
            label: 'Total Revenue', 
            value: `₹${stats.totalRevenue.toLocaleString()}`, 
            icon: <DollarSign size={24} />, 
            tone: 'bg-brand-yellow text-brand-black',
            link: '/admin/orders',
        },
        { 
            label: 'Total Customers', 
            value: stats.totalCustomers, 
            icon: <Users size={24} />, 
            tone: 'bg-brand-olive text-brand-cream',
            link: '/admin/customers',
        },
        { 
            label: 'Pending Orders', 
            value: stats.pendingOrders, 
            icon: <Clock size={24} />, 
            tone: 'bg-brand-clay text-brand-black',
            link: '/admin/orders?status=pending',
        },
        { 
            label: 'Low Stock', 
            value: stats.lowStockProducts, 
            icon: <AlertCircle size={24} />, 
            tone: 'bg-red-700 text-white',
            link: '/admin/products?filter=low-stock',
        }
    ];

    const quickActions = [
        {
            label: 'Add New Product',
            description: 'Upload product with images & details',
            icon: <PlusCircle size={20} />,
            tone: 'bg-brand-moss text-brand-yellow',
            link: '/admin/products/new',
            bg: 'bg-brand-sand/60',
            border: 'border-brand-clay/50',
        },
        {
            label: 'Manage Orders',
            description: 'View and update order status',
            icon: <ShoppingCart size={20} />,
            tone: 'bg-brand-terracotta text-brand-cream',
            link: '/admin/orders',
            bg: 'bg-brand-sage/15',
            border: 'border-brand-sage/40',
        },
        {
            label: 'View Customers',
            description: 'Browse and manage customers',
            icon: <Users size={20} />,
            tone: 'bg-brand-olive text-brand-cream',
            link: '/admin/customers',
            bg: 'bg-brand-sand/60',
            border: 'border-brand-clay/50',
        },
        {
            label: 'Low Stock Items',
            description: 'Restock products running low',
            icon: <AlertCircle size={20} />,
            tone: 'bg-brand-clay text-brand-black',
            link: '/admin/products?filter=low-stock',
            bg: 'bg-brand-yellow/10',
            border: 'border-brand-yellow/50',
        },
        {
            label: 'Create Coupon',
            description: 'Add a new discount coupon code',
            icon: <Tag size={20} />,
            tone: 'bg-brand-yellow text-brand-black',
            link: '/admin/coupons',
            bg: 'bg-brand-sage/15',
            border: 'border-brand-sage/40',
        },
    ];



    return (
        <AdminLayout>
            <div className="relative">
                <SpiceScatter opacity="opacity-[0.10]" />
            <LedgerHead
                title="Today in the ledger"
                sub="Welcome back, keeper. Orders, stock and the family's raw herbs — at a glance."
            >
                <span className="label-caption hidden lg:block">Last updated {new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}</span>
                <button onClick={fetchDashboardData} disabled={refreshing} className="btn-outline px-5">
                    <RefreshCw size={16} className={`${refreshing ? 'animate-spin' : ''}`} /> Refresh
                </button>
            </LedgerHead>
            </div>

            {/* Stats Grid */}
            {loading ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4 lg:gap-6">
                    {[1, 2, 3, 4, 5, 6].map(i => (
                        <div key={i} className="h-32 bg-brand-sand rounded-2xl animate-pulse" />
                    ))}
                </div>
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4 lg:gap-6 mb-6 lg:mb-8">
                    {statCards.map((stat, index) => (
                        <Link
                            key={index}
                            to={stat.link}
                            className="group ledger-card ledger-lines relative overflow-hidden p-4 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_24px_44px_-24px_rgb(51_36_26/0.55)] lg:p-5"
                        >
                            <div className="flex items-start justify-between mb-4">
                                <div className={`grid h-11 w-11 place-items-center rounded-full ${stat.tone}`}>
                                    {stat.icon}
                                </div>
                                </div>
                            <div>
                                <p className="label-caption mb-1.5">{stat.label}</p>
                                <p className="ledger-num text-3xl lg:text-4xl">{stat.value}</p>
                            </div>
                            <div className="mt-4 border-t border-dashed border-brand-sage/40 pt-3">
                                <div className="flex items-center text-[13px] font-bold text-brand-earth/60 transition-colors group-hover:text-brand-terracotta">
                                    <span>View details</span>
                                    <ChevronRight size={12} className="ml-1" />
                                </div>
                            </div>
                        </Link>
                    ))}
                </div>
            )}

            {/* Main Content Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Left Column - Quick Actions & Recent Orders */}
                <div className="lg:col-span-2 space-y-6">
                    {/* Quick Actions */}
                    <div className="ledger-card p-4 sm:p-6">
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="font-serif text-2xl font-semibold text-brand-moss">Quick actions</h2>
                            <Link
                                to="/admin/coupons"
                                className="inline-flex min-h-11 items-center text-sm font-bold text-brand-terracotta hover:text-brand-moss"
                            >
                                Coupons →
                            </Link>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            {quickActions.map((action, index) => (
                                <Link
                                    key={index}
                                    to={action.link}
                                    className={`group flex min-h-[76px] items-center gap-4 rounded-2xl border p-4 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_18px_34px_-20px_rgb(51_36_26/0.5)] ${action.bg} ${action.border}`}
                                >
                                    <div className={`grid h-11 w-11 shrink-0 place-items-center rounded-full transition-transform group-hover:scale-105 ${action.tone}`}>
                                        {action.icon}
                                    </div>
                                    <div className="flex-1">
                                        <h3 className="font-serif text-lg font-semibold text-brand-moss">{action.label}</h3>
                                        <p className="text-sm text-brand-earth/65 mt-1">{action.description}</p>
                                    </div>
                                    <ChevronRight size={16} className="text-brand-earth/45 group-hover:text-brand-moss group-hover:translate-x-1 transition-all" />
                                </Link>
                            ))}
                        </div>
                    </div>

                    {/* Recent Orders */}
                    <div className="ledger-card p-4 sm:p-6">
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="font-serif text-2xl font-semibold text-brand-moss">Recent orders</h2>
                            <Link 
                                to="/admin/orders"
                                className="inline-flex min-h-11 items-center text-sm font-bold text-brand-terracotta hover:text-brand-moss"
                            >
                                View all →
                            </Link>
                        </div>
                        
                        {recentOrders.length === 0 ? (
                            <div className="py-10 text-center">
                                <ShoppingBag size={40} className="mx-auto mb-3 text-brand-sage" />
                                <p className="hand-note text-lg">No orders written in yet — the page is fresh.</p>
                            </div>
                        ) : (
                            <div className="overflow-hidden">
                                <div className="overflow-x-auto -mx-4 lg:mx-0">
                                    <table className="admin-table min-w-[640px]">
                                        <thead>
                                            <tr>
                                                <th>Order ID</th>
                                                <th>Customer</th>
                                                <th>Date</th>
                                                <th>Amount</th>
                                                <th>Status</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {recentOrders.map((order) => (
                                                <tr key={order.id} className="hover:bg-brand-sand/50 transition-colors">
                                                    <td>
                                                        <span className="font-serif font-semibold text-brand-terracotta">
                                                            #{String(order.id).padStart(6, '0')}
                                                        </span>
                                                    </td>
                                                    <td>
                                                        <div className="flex items-center gap-3">
                                                            <div className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-brand-sand font-serif font-semibold text-brand-moss">
                                                                {(order.customerName || order.userName || '?').charAt(0).toUpperCase()}
                                                            </div>
                                                            <div>
                                                                <p className="font-medium text-brand-moss">{order.customerName || order.userName || 'Customer'}</p>
                                                                <p className="text-xs text-brand-earth/65">{order.customerEmail || order.userEmail}</p>
                                                            </div>
                                                        </div>
                                                    </td>
                                                    <td className="whitespace-nowrap text-brand-earth/65">
                                                        {formatDate(order.createdAt)}
                                                    </td>
                                                    <td>
                                                        <span className="ledger-num text-lg">₹{Number(order.totalAmount || 0).toLocaleString()}</span>
                                                    </td>
                                                    <td>
                                                        <StatusPill status={order.status} />
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                {/* Right Column - Activity & Low Stock */}
                <div className="space-y-6">
                    {/* Activity Timeline */}
                    <div className="ledger-card p-4 sm:p-6">
                        <h2 className="mb-5 font-serif text-2xl font-semibold text-brand-moss">Recent activity</h2>
                        <div className="space-y-4">
                            {recentOrders.length === 0 ? (
                                <div className="text-center py-8">
                                    <p className="text-brand-earth/65">No recent activity</p>
                                </div>
                            ) : (
                                recentOrders.slice(0, 5).map((order, index) => {
                                    const activity = {
                                        time: formatDate(order.createdAt),
                                        action: `Order #${String(order.id || '').padStart(6, '0')} placed`,
                                        user: order.customerName || order.userName || 'Customer',
                                        type: 'order',
                                    };

                                    return (
                                        <div key={order.id || index} className="flex gap-3 border-b border-dashed border-brand-sage/35 pb-4 last:border-0 last:pb-0">
                                            <div className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-brand-sage/40 bg-brand-sage/15 text-brand-moss">
                                                <ShoppingCart size={16} />
                                            </div>
                                            <div className="flex-1">
                                                <p className="text-sm font-medium text-brand-moss">{activity.action}</p>
                                                <div className="flex items-center justify-between mt-1">
                                                    <span className="text-xs text-brand-earth/65">{activity.user}</span>
                                                    <span className="text-xs text-brand-earth/45">{activity.time}</span>
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })
                            )}
                        </div>
                    </div>

                    {/* Low Stock Alert */}
                    <div className="ledger-card relative overflow-hidden border-red-700/30 bg-[#FBEEE3] p-4 sm:p-6">
                        <div className="flex items-center gap-3 mb-4">
                            <div className="grid h-11 w-11 place-items-center rounded-full bg-red-700 text-white">
                                <AlertCircle size={20} />
                            </div>
                            <div>
                                <h3 className="font-serif text-xl font-semibold text-brand-moss">Low stock alert</h3>
                                <p className="text-sm text-brand-earth/65">{stats.lowStockProducts} products need attention</p>
                            </div>
                        </div>
                        
                        <div className="space-y-3">
                            {(stats.lowStockList || []).map((product, index) => (
                                <div key={product.id || index} className="flex min-h-11 items-center justify-between gap-3 rounded-xl border border-red-700/20 bg-white/70 p-3">
                                    <div>
                                        <p className="font-medium text-brand-moss text-sm">{product.name}</p>
                                        <p className="text-xs text-red-800">Only {product.stock} left</p>
                                    </div>
                                    <Link 
                                        to={`/admin/products/${product.id}/edit`}
                                        className="inline-flex min-h-11 items-center text-sm font-bold text-red-800 hover:text-brand-moss"
                                    >
                                        Restock
                                    </Link>
                                </div>
                            ))}
                        </div>
                        
                        <Link 
                            to="/admin/products?filter=low-stock"
                            className="mt-4 flex min-h-11 items-center justify-center rounded-full border border-red-700/35 bg-white/80 text-sm font-bold text-red-800 transition-colors hover:bg-red-700 hover:text-white"
                        >
                            View All Low Stock Items →
                        </Link>
                    </div>

                    {/* Ledger notes — real counts only */}
                    <div className="ledger-card ledger-lines p-4 sm:p-6">
                        <h3 className="font-serif text-xl font-semibold text-brand-moss">Ledger notes</h3>
                        <dl className="mt-4 space-y-1 text-[15px]">
                            {[
                                ['Orders to pack', stats.pendingOrders],
                                ['Packets running low', stats.lowStockProducts],
                                ['Products on the shelf', stats.totalProducts],
                                ['Families served', stats.totalCustomers],
                            ].map(([label, value]) => (
                                <div key={label} className="flex min-h-11 items-center justify-between gap-3 border-b border-dashed border-brand-sage/35 last:border-0">
                                    <dt className="text-brand-earth/70">{label}</dt>
                                    <dd className="ledger-num text-xl">{value}</dd>
                                </div>
                            ))}
                        </dl>
                        <p className="hand-note mt-4 text-[15px]">Ground at our factory, packed by hand — keep the shelf honest.</p>
                        <span className="stamp stamp-moss mt-4">Since 2003</span>
                    </div>
                </div>
            </div>

            {/* Mobile Floating Action Button */}
            <div className="fixed bottom-24 right-4 z-40 lg:hidden">
                <Link
                    to="/admin/products/new"
                    className="grid h-14 w-14 place-items-center rounded-full bg-brand-terracotta shadow-[0_18px_34px_-14px_rgb(180_74_33/0.7)] transition-transform active:scale-95" aria-label="Add new product"
                >
                    <PlusCircle size={24} className="text-white" />
                </Link>
            </div>
        </AdminLayout>
    );
};

export default AdminDashboardPage;