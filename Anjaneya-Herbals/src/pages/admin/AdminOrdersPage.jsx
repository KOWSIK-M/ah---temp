import React, { useState, useEffect, useMemo, useCallback } from 'react';
import AdminLayout from '../../components/admin/AdminLayout';
import { LedgerHead, LedgerEmpty } from '../../components/admin/AdminUI';
import { JourneyThread } from '../../components/Apothecary';
import { adminApi } from '../../services/api';
import {
  Search,
  Eye,
  Download,
  Printer,
  Mail,
  Phone,
  MapPin,
  Package,
  Truck,
  CheckCircle,
  XCircle,
  Clock,
  AlertCircle,
  ChevronRight,
  ChevronLeft,
  RefreshCw,
  Calendar,
  User,
  ExternalLink,
  ShoppingBag,
  Filter as FilterIcon,
  X,
  FileSpreadsheet,
  FileText,
  BarChart3,
  TrendingUp,
  TrendingDown,
  DollarSign
} from 'lucide-react';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';
import { downloadInvoicePdf } from '../../utils/invoice';

const ORDER_STATUSES = [
  { value: 'PENDING', label: 'Pending', color: 'status-gold', icon: <Clock size={14} /> },
  { value: 'CONFIRMED', label: 'Confirmed', color: 'status-clay', icon: <CheckCircle size={14} /> },
  { value: 'PROCESSING', label: 'Processing', color: 'status-clay', icon: <Package size={14} /> },
  { value: 'SHIPPED', label: 'Shipped', color: 'status-clay', icon: <Truck size={14} /> },
  { value: 'DELIVERED', label: 'Delivered', color: 'status-moss', icon: <CheckCircle size={14} /> },
  { value: 'CANCELLED', label: 'Cancelled', color: 'status-red', icon: <XCircle size={14} /> },
  { value: 'REFUNDED', label: 'Refunded', color: 'status-neutral', icon: <AlertCircle size={14} /> }
];

const AdminOrdersPage = () => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [page, setPage] = useState(0);
    const [totalPages, setTotalPages] = useState(0);
    const [totalOrders, setTotalOrders] = useState(0);
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('ALL');
    const [dateFilter, setDateFilter] = useState('ALL');
    const [showFilters, setShowFilters] = useState(false);
    const [selectedOrder, setSelectedOrder] = useState(null);
    const [showOrderDetails, setShowOrderDetails] = useState(false);
    const [showExportMenu, setShowExportMenu] = useState(false);
    const [exportLoading, setExportLoading] = useState(false);

    // Stats
    const [stats, setStats] = useState({
        totalRevenue: 0,
        avgOrderValue: 0,
        pendingOrders: 0,
        deliveredOrders: 0
    });

    // Debounced search term - waits 500ms after user stops typing
    const [debouncedSearchTerm, setDebouncedSearchTerm] = useState('');
    
    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedSearchTerm(searchTerm);
        }, 500);
        return () => clearTimeout(timer);
    }, [searchTerm]);

    const fetchOrders = useCallback(async () => {
        try {
            setLoading(true);
            const params = {
                page,
                size: 10,
                status: statusFilter !== 'ALL' ? statusFilter : undefined,
                dateRange: dateFilter !== 'ALL' ? dateFilter : undefined,
                search: debouncedSearchTerm || undefined
            };
            
            const data = await adminApi.getOrders(params);
            setOrders(data.content || []);
            setTotalPages(data.totalPages || 0);
            setTotalOrders(data.totalElements || 0);
        } catch (err) {
            console.error('Failed to fetch orders:', err);
        } finally {
            setLoading(false);
        }
    }, [page, statusFilter, dateFilter, debouncedSearchTerm]);

    const fetchOrderStats = useCallback(async () => {
        try {
            const data = await adminApi.getOrderStats({
                status: statusFilter !== 'ALL' ? statusFilter : undefined,
                dateRange: dateFilter !== 'ALL' ? dateFilter : undefined
            });
            setStats(data);
        } catch (err) {
            console.error('Failed to fetch stats:', err);
        }
    }, [statusFilter, dateFilter]);

    useEffect(() => {
        fetchOrders();
        fetchOrderStats();
    }, [fetchOrders, fetchOrderStats]);

    const handleStatusChange = async (orderId, newStatus) => {
        try {
            await adminApi.updateOrderStatus(orderId, newStatus);
            fetchOrders();
            fetchOrderStats();
            if (showOrderDetails) {
                setShowOrderDetails(false);
            }
        } catch {
            alert('Failed to update order status');
        }
    };

    const getStatusInfo = (status) => {
        return ORDER_STATUSES.find(s => s.value === status) || ORDER_STATUSES[0];
    };

    const formatDate = (dateString) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-IN', {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            minimumFractionDigits: 0
        }).format(amount);
    };

    const filteredOrders = useMemo(() => {
        return orders.filter(order => {
            if (searchTerm) {
                const searchLower = searchTerm.toLowerCase();
                return (
                    (order.id && String(order.id).toLowerCase().includes(searchLower)) ||
                    (order.customerName?.toLowerCase().includes(searchLower)) ||
                    (order.customerEmail?.toLowerCase().includes(searchLower)) ||
                    (order.customerPhone?.toLowerCase().includes(searchLower))
                );
            }
            return true;
        });
    }, [orders, searchTerm]);

    const dateRanges = [
        { value: 'ALL', label: 'All Time' },
        { value: 'TODAY', label: 'Today' },
        { value: 'YESTERDAY', label: 'Yesterday' },
        { value: 'LAST_7_DAYS', label: 'Last 7 Days' },
        { value: 'LAST_30_DAYS', label: 'Last 30 Days' },
        { value: 'THIS_MONTH', label: 'This Month' }
    ];

    // Export Functions
    const exportToExcel = async () => {
        try {
            setExportLoading(true);
            setShowExportMenu(false);
            
            // Get all orders for export
            const response = await adminApi.getAllOrders({
                status: statusFilter !== 'ALL' ? statusFilter : undefined,
                dateRange: dateFilter !== 'ALL' ? dateFilter : undefined,
                search: searchTerm || undefined
            });
            const allOrders = response.content || [];

            const exportData = allOrders.map(order => ({
                'Order ID': order.id,
                'Date': formatDate(order.createdAt),
                'Customer Name': order.customerName,
                'Customer Email': order.customerEmail,
                'Customer Phone': order.customerPhone,
                'Status': getStatusInfo(order.status).label,
                'Items': order.items?.map(i => `${i.productName || i.name || ''} (x${i.quantity})`).join(', ') || '',
                'Discount': order.discountAmount || 0,
                'Shipping': order.shippingCharges || 0,
                'Tax': order.taxAmount,
                'Total Amount': order.totalAmount,
                'Shipping Address': `${order.shippingAddress?.street}, ${order.shippingAddress?.city}, ${order.shippingAddress?.state} - ${order.shippingAddress?.pincode}`,
                'Payment Method': order.paymentMethod,
                'Payment Status': order.paymentStatus
            }));

            const worksheet = XLSX.utils.json_to_sheet(exportData);
            const workbook = XLSX.utils.book_new();
            XLSX.utils.book_append_sheet(workbook, worksheet, 'Orders');
            
            // Auto-size columns
            const maxWidth = exportData.reduce((w, r) => Math.max(w, r['Customer Name']?.length || 0), 10);
            worksheet['!cols'] = [{ wch: maxWidth + 2 }];
            
            const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
            const blob = new Blob([excelBuffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
            
            const filename = `orders_export_${new Date().toISOString().split('T')[0]}.xlsx`;
            saveAs(blob, filename);
            
        } catch (err) {
            console.error('Export failed:', err);
            alert('Failed to export orders. Please try again.');
        } finally {
            setExportLoading(false);
        }
    };

    const exportToCSV = async () => {
    try {
        setExportLoading(true);
        setShowExportMenu(false);
        
        const response = await adminApi.getAllOrders({
            status: statusFilter !== 'ALL' ? statusFilter : undefined,
            dateRange: dateFilter !== 'ALL' ? dateFilter : undefined,
            search: searchTerm || undefined
        });
        const allOrders = response.content || [];

        const exportData = allOrders.map(order => ({
            'Order ID': order.id,
            'Date': formatDate(order.createdAt),
            'Customer Name': order.customerName,
            'Customer Email': order.customerEmail,
            'Customer Phone': order.customerPhone,
            'Status': getStatusInfo(order.status).label,
            'Total Amount': order.totalAmount,
            'Payment Status': order.paymentStatus
        }));

        const worksheet = XLSX.utils.json_to_sheet(exportData);
        const csv = XLSX.utils.sheet_to_csv(worksheet);
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const filename = `orders_${new Date().toISOString().split('T')[0]}.csv`;
        saveAs(blob, filename);

    } catch (err) {
        console.error('CSV export failed:', err);
        alert('Failed to export CSV.');
    } finally {
        setExportLoading(false);
    }
};


    const printOrders = () => {
        const printWindow = window.open('', '_blank');
        printWindow.document.write(`
            <html>
                <head>
                    <title>Orders Report</title>
                    <style>
                        body { font-family: Arial, sans-serif; padding: 20px; }
                        h1 { color: #333; }
                        table { width: 100%; border-collapse: collapse; margin-top: 20px; }
                        th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
                        th { background-color: #f5f5f5; }
                        .header { display: flex; justify-content: space-between; margin-bottom: 30px; }
                        .stats { margin-bottom: 20px; }
                        .total { font-weight: bold; margin-top: 20px; }
                    </style>
                </head>
                <body>
                    <div class="header">
                        <h1>Orders Report</h1>
                        <p>Generated: ${new Date().toLocaleDateString()}</p>
                    </div>
                    <div class="stats">
                        <p>Total Orders: ${totalOrders}</p>
                        <p>Total Revenue: ${formatCurrency(stats.totalRevenue)}</p>
                    </div>
                    <table>
                        <thead>
                            <tr>
                                <th>Order ID</th>
                                <th>Date</th>
                                <th>Customer</th>
                                <th>Amount</th>
                                <th>Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${filteredOrders.map(order => `
                                <tr>
                                    <td>#${order.id.toString().padStart(6, '0')}</td>
                                    <td>${formatDate(order.createdAt)}</td>
                                    <td>${order.customerName}</td>
                                    <td>${formatCurrency(order.totalAmount)}</td>
                                    <td>${getStatusInfo(order.status).label}</td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                    <div class="total">
                        Total: ${filteredOrders.length} orders
                    </div>
                </body>
            </html>
        `);
        printWindow.document.close();
        printWindow.print();
    };

    const downloadSelectedInvoice = async () => {
        if (!selectedOrder) return;
        try {
            await downloadInvoicePdf(selectedOrder);
        } catch {
            alert('Failed to generate invoice PDF.');
        }
    };

    const viewOrderDetails = (order) => {
        setSelectedOrder(order);
        setShowOrderDetails(true);
    };

    const OrderDetailsModal = () => (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-brand-black/55 p-0 backdrop-blur-[2px] sm:items-center sm:p-4" role="dialog" aria-modal="true" aria-label="Order details">
            <div className="ledger-modal max-h-[92dvh] max-w-2xl rounded-b-none sm:rounded-b-[1.4rem]">
                <div className="ledger-modal-head flex items-center justify-between gap-3">
                    <div>
                        <p className="label-caption">Packet-label receipt</p><h3 className="font-serif text-2xl font-semibold text-brand-moss">Order details</h3>
                        <p className="text-sm text-brand-earth/65">#{selectedOrder?.id} • {formatDate(selectedOrder?.createdAt)}</p>
                    </div>
                    <div className="flex items-center gap-2">
                        <button
                            onClick={downloadSelectedInvoice}
                            className="admin-icon-btn"
                            title="Download PDF invoice"
                        >
                            <Download size={20} />
                        </button>
                        <button
                            onClick={() => setShowOrderDetails(false)}
                            className="admin-icon-btn" aria-label="Close order details"
                        >
                            <X size={20} />
                        </button>
                    </div>
                </div>
                
                <div className="max-h-[68dvh] overflow-y-auto p-5 sm:p-6">
                    {selectedOrder?.returnRequestedAt && <div className="bg-brand-yellow/10 border border-brand-yellow/50 p-4 rounded-xl mb-6"><strong>Return requested</strong><p>{selectedOrder.returnReason}</p><p>{formatDate(selectedOrder.returnRequestedAt)}</p></div>}
                    {(() => { const s=(selectedOrder?.status||'').toUpperCase();
                        const step = s==='DELIVERED'?4 : s==='SHIPPED'?3 : (s==='CONFIRMED'||s==='PROCESSING')?2 : 1;
                        return <div className="mb-8 rounded-2xl border border-dashed border-brand-sage/50 bg-brand-cream/70 px-3 py-4">
                            <JourneyThread current={step} steps={[
                                {label:'Ground & packed', sub:'at our factory'},
                                {label:'Confirmed', sub:'in the ledger'},
                                {label:'On its way', sub:'across India'},
                                {label:'Your door', sub:'delivered'},
                            ]} />
                        </div>; })()}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                        <div className="ledger-card ledger-lines p-4">
                            <h4 className="mb-3 flex items-center gap-2 font-serif text-lg font-semibold text-brand-moss">
                                <User size={16} className="text-brand-moss" />
                                Customer Details
                            </h4>
                            <div className="space-y-3">
                                <div className="flex items-center gap-3">
                                    <div className="w-8 h-8 bg-brand-sage/15 rounded-full flex items-center justify-center">
                                        <User size={14} className="text-brand-moss" />
                                    </div>
                                    <div>
                                        <p className="font-medium text-brand-moss">{selectedOrder?.customerName}</p>
                                        <p className="text-sm text-brand-earth/65">Customer</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3">
                                    <div className="w-8 h-8 bg-brand-clay/20 rounded-full flex items-center justify-center">
                                        <Mail size={14} className="text-brand-terracotta" />
                                    </div>
                                    <div>
                                        <p className="font-medium text-brand-moss">{selectedOrder?.customerEmail}</p>
                                        <p className="text-sm text-brand-earth/65">Email</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3">
                                    <div className="w-8 h-8 bg-brand-clay/20 rounded-full flex items-center justify-center">
                                        <Phone size={14} className="text-brand-terracotta" />
                                    </div>
                                    <div>
                                        <p className="font-medium text-brand-moss">{selectedOrder?.customerPhone}</p>
                                        <p className="text-sm text-brand-earth/65">Phone</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                        
                        <div className="ledger-card ledger-lines p-4">
                            <h4 className="mb-3 flex items-center gap-2 font-serif text-lg font-semibold text-brand-moss">
                                <MapPin size={16} className="text-red-800" />
                                Shipping Address
                            </h4>
                            <div className="flex items-start gap-3">
                                <div className="w-8 h-8 bg-red-100 rounded-full flex items-center justify-center mt-1 shrink-0">
                                    <MapPin size={14} className="text-red-800" />
                                </div>
                                <div className="space-y-1 text-sm">
                                    {selectedOrder?.shippingAddressSnapshot ? (
                                        <p className="text-brand-earth whitespace-pre-line">{selectedOrder.shippingAddressSnapshot}</p>
                                    ) : selectedOrder?.shippingAddress ? (
                                        <>
                                            <p className="font-medium text-brand-moss">
                                                {selectedOrder.shippingAddress.firstName} {selectedOrder.shippingAddress.lastName}
                                            </p>
                                            <p className="text-brand-earth/65">{selectedOrder.shippingAddress.addressLine1}</p>
                                            {selectedOrder.shippingAddress.addressLine2 && (
                                                <p className="text-brand-earth/65">{selectedOrder.shippingAddress.addressLine2}</p>
                                            )}
                                            <p className="text-brand-earth/65">
                                                {selectedOrder.shippingAddress.city}, {selectedOrder.shippingAddress.state} — {selectedOrder.shippingAddress.pincode}
                                            </p>
                                            {selectedOrder.shippingAddress.phone && (
                                                <p className="text-brand-earth/65">📞 {selectedOrder.shippingAddress.phone}</p>
                                            )}
                                        </>
                                    ) : (
                                        <p className="text-brand-earth/45 italic">Address not available</p>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                    
                    <div className="mb-8">
                        <h4 className="mb-4 flex items-center gap-2 font-serif text-lg font-semibold text-brand-moss">
                            <Package size={16} className="text-brand-terracotta" />
                            Order Items
                        </h4>
                        <div className="space-y-3">
                            {selectedOrder?.items?.map((item, index) => {
                                const name  = item.productName  || item.name  || 'Product';
                                const price = item.priceAtPurchase ?? item.price ?? 0;
                                const qty   = item.quantity || 1;
                                return (
                                    <div key={index} className="flex min-h-11 items-center justify-between gap-3 rounded-xl border border-dashed border-brand-sage/40 bg-white/70 p-3 transition-colors hover:bg-brand-sand/60">
                                        <div className="flex items-center gap-3">
                                            {item.productImageUrl ? (
                                                <img src={item.productImageUrl} alt={name}
                                                    className="packet-stage h-14 w-14 rounded-xl object-contain p-1" />
                                            ) : (
                                                <div className="packet-stage grid h-14 w-14 place-items-center rounded-xl">
                                                    <Package size={18} className="text-brand-terracotta" />
                                                </div>
                                            )}
                                            <div>
                                                <p className="font-medium text-brand-moss">{name}</p>
                                                <div className="flex items-center gap-4 mt-1">
                                                    <span className="text-sm text-brand-earth/65">Qty: {qty}</span>
                                                    <span className="text-sm text-brand-earth/65">₹{Number(price).toLocaleString('en-IN')}</span>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="ledger-num text-lg">
                                            ₹{Number(qty * price).toLocaleString('en-IN')}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                    
                    <div className="label-receipt mt-2 px-5 pb-5 pt-7">
                        <div className="space-y-3">
                            {selectedOrder?.shippingCharges != null && (
                                <div className="flex justify-between items-center text-sm">
                                    <span className="text-brand-earth/65">Shipping</span>
                                    <span className="font-medium text-brand-moss">
                                        {Number(selectedOrder.shippingCharges) === 0 ? 'Free' : formatCurrency(selectedOrder.shippingCharges)}
                                    </span>
                                </div>
                            )}
                            {selectedOrder?.taxAmount != null && Number(selectedOrder.taxAmount) > 0 && (
                                <div className="flex justify-between items-center text-sm">
                                    <span className="text-brand-earth/65">Tax (GST)</span>
                                    <span className="font-medium text-brand-moss">{formatCurrency(selectedOrder.taxAmount)}</span>
                                </div>
                            )}
                            {selectedOrder?.discountAmount != null && Number(selectedOrder.discountAmount) > 0 && (
                                <div className="flex justify-between items-center text-sm">
                                    <span className="text-brand-moss">
                                        Discount {selectedOrder.couponCode ? `(${selectedOrder.couponCode})` : ''}
                                    </span>
                                    <span className="font-medium text-brand-moss">
                                        -{formatCurrency(selectedOrder.discountAmount)}
                                    </span>
                                </div>
                            )}
                            <div className="label-rule flex items-center justify-between pt-3 font-serif text-xl font-semibold text-brand-moss">
                                <span>Total</span>
                                <span className="text-brand-moss">{formatCurrency(selectedOrder?.totalAmount)}</span>
                            </div>
                        </div>
                    </div>
                </div>
                
                <div className="border-t-2 border-brand-earth/40 bg-brand-sand/60 p-5 sm:p-6">
                    <div className="flex flex-col sm:flex-row gap-3">
                        <div className="flex-1">
                            <label htmlFor="order-status-select" className="ledger-label">Update order status</label>
                            <select
                                id="order-status-select"
                                value={selectedOrder?.status}
                                onChange={(e) => handleStatusChange(selectedOrder.id, e.target.value)}
                                className="input-field"
                            >
                                {ORDER_STATUSES.map(status => (
                                    <option key={status.value} value={status.value}>
                                        {status.label}
                                    </option>
                                ))}
                            </select>
                        </div>
                        <button 
                            onClick={downloadSelectedInvoice}
                            className="btn-primary self-end"
                        >
                            <Download size={18} />
                            Download PDF Invoice
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );

    return (
        <AdminLayout>
            <LedgerHead
                title="Orders in the register"
                sub={`${totalOrders.toLocaleString()} total orders — packed by hand, sent with care.`}
            >
                        {/* Export Menu */}
                        <div className="relative">
                            <button
                                onClick={() => setShowExportMenu(!showExportMenu)}
                                disabled={exportLoading}
                                className="btn-primary px-5"
                            >
                                {exportLoading ? (
                                    <>
                                        <RefreshCw size={16} className="animate-spin" />
                                        Exporting...
                                    </>
                                ) : (
                                    <>
                                        <Download size={16} />
                                        Export
                                    </>
                                )}
                            </button>
                            
                            {showExportMenu && (
                                <div className="ledger-card absolute left-0 top-full z-30 mt-2 w-60 overflow-hidden">
                                    <div className="p-2">
                                        <button
                                            onClick={exportToExcel}
                                            className="flex min-h-11 w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-[15px] text-brand-earth transition-colors hover:bg-brand-sand/80 hover:text-brand-moss"
                                        >
                                            <FileSpreadsheet size={16} />
                                            <div>
                                                <div className="font-bold">Export to Excel</div>
                                                <div className="text-xs text-brand-earth/65">.xlsx format</div>
                                            </div>
                                        </button>
                                        <button
                                            onClick={exportToCSV}
                                            className="flex min-h-11 w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-[15px] text-brand-earth transition-colors hover:bg-brand-sand/80 hover:text-brand-moss"
                                        >
                                            <FileText size={16} />
                                            <div>
                                                <div className="font-bold">Export to CSV</div>
                                                <div className="text-xs text-brand-earth/65">.csv format</div>
                                            </div>
                                        </button>
                                        <button
                                            onClick={printOrders}
                                            className="flex min-h-11 w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-[15px] text-brand-earth transition-colors hover:bg-brand-sand/80 hover:text-brand-moss"
                                        >
                                            <Printer size={16} />
                                            <div>
                                                <div className="font-bold">Print Report</div>
                                                <div className="text-xs text-brand-earth/65">Printer friendly</div>
                                            </div>
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                        
                        <button
                            onClick={fetchOrders}
                            disabled={loading}
                            className="btn-outline px-5"
                        >
                            <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
                            Refresh
                        </button>

            </LedgerHead>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6 lg:mb-8">
                <div className="ledger-card ledger-lines p-4 sm:p-5">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="label-caption">Total Revenue</p>
                            <p className="ledger-num mt-1.5 text-3xl">{formatCurrency(stats.totalRevenue)}</p>
                            
                        </div>
                        <div className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-brand-sage/15">
                            <DollarSign size={24} className="text-brand-moss" />
                        </div>
                    </div>
                </div>
                
                <div className="ledger-card ledger-lines p-4 sm:p-5">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="label-caption">Avg Order Value</p>
                            <p className="ledger-num mt-1.5 text-3xl">{formatCurrency(stats.avgOrderValue)}</p>
                        </div>
                        <div className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-brand-clay/20">
                            <BarChart3 size={24} className="text-brand-terracotta" />
                        </div>
                    </div>
                </div>
                
                <div className="ledger-card ledger-lines p-4 sm:p-5">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="label-caption">Pending Orders</p>
                            <p className="ledger-num mt-1.5 text-3xl">{stats.pendingOrders}</p>
                            <div className="flex items-center gap-1 mt-2">
                                <AlertCircle size={14} className="text-[#8A6D0B]" />
                                <span className="text-xs text-[#8A6D0B]">Requires attention</span>
                            </div>
                        </div>
                        <div className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-brand-yellow/20">
                            <Clock size={24} className="text-[#8A6D0B]" />
                        </div>
                    </div>
                </div>
                
                <div className="ledger-card ledger-lines p-4 sm:p-5">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="label-caption">Delivered</p>
                            <p className="ledger-num mt-1.5 text-3xl">{stats.deliveredOrders}</p>
                            <div className="flex items-center gap-1 mt-2">
                                <TrendingUp size={14} className="text-brand-terracotta" />
                                <span className="text-xs text-brand-terracotta">Successfully delivered</span>
                            </div>
                        </div>
                        <div className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-brand-clay/20">
                            <CheckCircle size={24} className="text-brand-terracotta" />
                        </div>
                    </div>
                </div>
            </div>

            {/* Filters & Search */}
            <div className="admin-toolbar mb-6">
                <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
                    <div className="flex-1 relative">
                        <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-brand-earth/45" size={20} />
                        <input
                            type="search"
                            placeholder="Search orders by ID, customer, email..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="input-field pl-12"
                        />
                    </div>
                    
                    <button
                        onClick={() => setShowFilters(!showFilters)}
                        className="btn-outline lg:hidden"
                    >
                        <FilterIcon size={20} />
                        Filters
                        {showFilters && <X size={16} />}
                    </button>
                    
                    <div className="hidden lg:flex items-center gap-3">
                        <select
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                            className="input-field w-auto min-h-11 py-2.5 text-[15px] font-semibold"
                        >
                            <option value="ALL">All Status</option>
                            {ORDER_STATUSES.map(status => (
                                <option key={status.value} value={status.value}>{status.label}</option>
                            ))}
                        </select>
                        
                        <select
                            value={dateFilter}
                            onChange={(e) => setDateFilter(e.target.value)}
                            className="input-field w-auto min-h-11 py-2.5 text-[15px] font-semibold"
                        >
                            {dateRanges.map(range => (
                                <option key={range.value} value={range.value}>{range.label}</option>
                            ))}
                        </select>
                    </div>
                </div>
                
                {showFilters && (
                    <div className="ledger-card mt-4 p-5 lg:hidden">
                        <div className="space-y-6">
                            <div>
                                <label className="block text-sm font-medium text-brand-earth mb-3">Status Filter</label>
                                <div className="flex flex-wrap gap-2">
                                    <button
                                        onClick={() => setStatusFilter('ALL')}
                                        className={`min-h-11 rounded-full px-4 py-2 font-bold transition-all ${statusFilter === 'ALL' ? 'bg-brand-moss text-brand-cream' : 'bg-brand-sand/70 text-brand-earth hover:bg-brand-sand'}`}
                                    >
                                        All
                                    </button>
                                    {ORDER_STATUSES.map(status => (
                                        <button
                                            key={status.value}
                                            onClick={() => setStatusFilter(status.value)}
                                            className={`flex min-h-11 items-center gap-2 rounded-full px-4 py-2 font-bold transition-all ${statusFilter === status.value ? 'bg-brand-moss text-brand-cream' : 'bg-brand-sand/70 text-brand-earth hover:bg-brand-sand'}`}
                                        >
                                            {status.icon}
                                            {status.label}
                                        </button>
                                    ))}
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-brand-earth mb-3">Date Range</label>
                                <div className="grid grid-cols-2 gap-2">
                                    {dateRanges.map(range => (
                                        <button
                                            key={range.value}
                                            onClick={() => setDateFilter(range.value)}
                                            className={`min-h-11 rounded-full border p-3 font-bold transition-all ${dateFilter === range.value ? 'border-brand-moss bg-brand-moss text-brand-cream' : 'border-brand-sage/30 text-brand-earth hover:border-brand-sage/45'}`}
                                        >
                                            {range.label}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {/* Orders List */}
            {loading ? (
                <div className="ledger-card overflow-hidden">
                    <div className="animate-pulse p-6 space-y-4">
                        {[1, 2, 3, 4, 5].map(i => (
                            <div key={i} className="h-20 bg-brand-sand rounded-xl" />
                        ))}
                    </div>
                </div>
            ) : (
                <>
                    <div className="ledger-card hidden overflow-hidden lg:block">
                        <div className="admin-table-wrap">
                        <table className="admin-table min-w-[860px]">
                            <thead>
                                <tr>
                                    <th>Order</th>
                                    <th>Customer</th>
                                    <th>Date</th>
                                    <th>Amount</th>
                                    <th>Status</th>
                                    <th className="whitespace-nowrap text-right">Update Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredOrders.map((order) => {
                                    const statusInfo = getStatusInfo(order.status);
                                    return (
                                        <tr key={order.id} className="hover:bg-brand-sand/50 transition-colors">
                                            <td>
                                                <div>
                                                    <div className="font-serif text-lg font-semibold text-brand-terracotta">#{order.id.toString().padStart(6, '0')}</div>
                                                    <div className="text-sm text-brand-earth/65 mt-1">{order.items?.length || 0} items</div>
                                                </div>
                                            </td>
                                            <td>
                                                <div>
                                                    <div className="font-serif text-[17px] font-semibold text-brand-moss">{order.customerName}</div>
                                                    <div className="text-sm text-brand-earth/65 mt-1">{order.customerEmail}</div>
                                                </div>
                                            </td>
                                            <td className="whitespace-nowrap text-brand-earth/65">
                                                {formatDate(order.createdAt)}
                                            </td>
                                            <td>
                                                <div className="ledger-num text-xl">{formatCurrency(order.totalAmount)}</div>
                                            </td>
                                            <td>
                                                <div className="flex items-center gap-2">
                                                    <span className={`status-pill ${statusInfo.color}`}>
                                                        {statusInfo.icon}
                                                        {statusInfo.label}
                                                    </span>
                                                </div>
                                            </td>
                                            <td className="whitespace-nowrap text-right">
                                                <div className="flex items-center justify-end gap-3">
                                                    <button
                                                        onClick={() => viewOrderDetails(order)}
                                                        className="admin-icon-btn" aria-label="View order details"
                                                        title="View Details"
                                                    >
                                                        <Eye size={18} />
                                                    </button>
                                                    <select
                                                        value={order.status}
                                                        onChange={(e) => handleStatusChange(order.id, e.target.value)}
                                                        className="input-field min-h-11 w-40 py-2 text-[15px] font-semibold" aria-label="Update order status"
                                                    >
                                                        {ORDER_STATUSES.map(status => (
                                                            <option key={status.value} value={status.value}>
                                                                {status.label}
                                                            </option>
                                                        ))}
                                                    </select>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                        </div>{/* end overflow-x-auto */}

                        {filteredOrders.length === 0 && (
                            <div className="p-4 sm:p-6"><LedgerEmpty title="No orders on this page" sub="Nothing matches those filters. Clear them and the whole register opens again.">
                                <button onClick={() => { setStatusFilter('ALL'); setDateFilter('ALL'); setSearchTerm(''); }} className="btn-primary">Clear all filters</button>
                            </LedgerEmpty></div>
                        )}
                    </div>

                    {/* Mobile Card View */}
                    <div className="lg:hidden space-y-4">
                        {filteredOrders.map((order) => {
                            const statusInfo = getStatusInfo(order.status);
                            return (
                                <div key={order.id} className="ledger-card ledger-lines p-5">
                                    <div className="flex items-start justify-between mb-4">
                                        <div>
                                            <div className="flex items-center gap-2 mb-2">
                                                <h3 className="font-serif text-xl font-semibold text-brand-terracotta">#{order.id.toString().padStart(6, '0')}</h3>
                                                <span className={`status-pill ${statusInfo.color}`}>
                                                    {statusInfo.icon}
                                                    {statusInfo.label}
                                                </span>
                                            </div>
                                            <p className="text-sm text-brand-earth/65">{formatDate(order.createdAt)}</p>
                                        </div>
                                        <div className="text-right">
                                            <div className="ledger-num text-2xl">{formatCurrency(order.totalAmount)}</div>
                                            <p className="text-xs text-brand-earth/65 mt-1">{order.items?.length || 0} items</p>
                                        </div>
                                    </div>
                                    
                                    <div className="mb-4 rounded-xl border border-dashed border-brand-sage/40 bg-white/70 p-4">
                                        <div className="flex items-center gap-3">
                                            <div className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-brand-sand">
                                                <User size={18} className="text-brand-terracotta" />
                                            </div>
                                            <div>
                                                <p className="font-semibold text-brand-moss">{order.customerName}</p>
                                                <p className="text-sm text-brand-earth/65 mt-1">{order.customerEmail}</p>
                                            </div>
                                        </div>
                                    </div>
                                    
                                    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-dashed border-brand-sage/40 pt-4">
                                        <button
                                            onClick={() => viewOrderDetails(order)}
                                            className="btn-outline px-4 py-2"
                                        >
                                            <Eye size={18} />
                                            View Details
                                        </button>
                                        <select
                                            value={order.status}
                                            onChange={(e) => handleStatusChange(order.id, e.target.value)}
                                            className="input-field min-h-11 w-auto py-2 text-[15px] font-semibold" aria-label="Update order status"
                                        >
                                            {ORDER_STATUSES.map(status => (
                                                <option key={status.value} value={status.value}>
                                                    {status.label}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                </div>
                            );
                        })}
                        
                        {filteredOrders.length === 0 && (
                            <div className="p-4 sm:p-6"><LedgerEmpty title="No orders on this page" sub="Nothing matches those filters. Clear them and the whole register opens again.">
                                <button onClick={() => { setStatusFilter('ALL'); setDateFilter('ALL'); setSearchTerm(''); }} className="btn-primary">Reset filters</button>
                            </LedgerEmpty></div>
                        )}
                    </div>

                    {/* Pagination */}
                    {totalPages > 1 && (
                        <div className="ledger-card mt-8 p-5">
                            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                                <div className="text-sm text-brand-earth/65">
                                    Showing {orders.length} of {totalOrders} orders • Page {page + 1} of {totalPages}
                                </div>
                                <div className="flex items-center gap-2">
                                    <button
                                        onClick={() => setPage(p => Math.max(0, p - 1))}
                                        disabled={page === 0 || loading}
                                        className="btn-outline px-4 py-2"
                                    >
                                        <ChevronLeft size={18} />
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
                                                    className={`h-11 w-11 rounded-full text-[15px] font-bold transition-all ${
                                                        page === pageNum
                                                            ? 'bg-brand-moss text-brand-cream'
                                                            : 'text-brand-earth hover:bg-brand-sand/70'
                                                    }`}
                                                >
                                                    {pageNum + 1}
                                                </button>
                                            );
                                        })}
                                    </div>
                                    
                                    <button
                                        onClick={() => setPage(p => Math.min(totalPages - 1, p + 1))}
                                        disabled={page >= totalPages - 1 || loading}
                                        className="btn-outline px-4 py-2"
                                    >
                                        Next
                                        <ChevronRight size={18} />
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}
                </>
            )}

            {/* Order Details Modal */}
            {showOrderDetails && selectedOrder && <OrderDetailsModal />}
        </AdminLayout>
    );
};

export default AdminOrdersPage;
