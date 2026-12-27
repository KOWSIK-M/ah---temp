import React, { useState, useEffect, useCallback } from 'react';
import AdminLayout from '../../components/admin/AdminLayout';
import { LedgerHead, LedgerEmpty } from '../../components/admin/AdminUI';
import { adminApi } from '../../services/api';
import {
  Search,
  Mail,
  Phone,
  Calendar,
  User,
  Copy,
  Check,
  Filter,
  Download,
  UserPlus,
  Shield,
  TrendingUp,
  Activity,
  CreditCard,
  MapPin,
  Eye,
  MoreVertical,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  FileText,
  FileSpreadsheet,
  Printer,
  X,
  Star,
  ShoppingBag,
  Package,
  Clock,
  CheckCircle,
  AlertCircle,
  IndianRupee,
  BarChart3,
  Users as UsersIcon
} from 'lucide-react';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';

const AdminCustomersPage = () => {
    const [customers, setCustomers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [page, setPage] = useState(0);
    const [totalPages, setTotalPages] = useState(0);
    const [totalCustomers, setTotalCustomers] = useState(0);
    const [searchTerm, setSearchTerm] = useState('');
    const [copiedEmails, setCopiedEmails] = useState(false);
    const [showFilters, setShowFilters] = useState(false);
    const [selectedCustomer, setSelectedCustomer] = useState(null);
    const [showCustomerDetails, setShowCustomerDetails] = useState(false);
    const [showExportMenu, setShowExportMenu] = useState(false);
    const [exportLoading, setExportLoading] = useState(false);
    const [filterBy, setFilterBy] = useState('ALL');
    const [stats, setStats] = useState({
        totalCustomers: 0,
        activeCustomers: 0,
        newThisMonth: 0,
        avgOrdersPerCustomer: 0,
        totalRevenue: 0
    });

    const fetchCustomers = useCallback(async (pageNo) => {
        setLoading(true);
        try {
            const params = {
                page: pageNo,
                size: 10,
                search: searchTerm || undefined,
                filter: filterBy !== 'ALL' ? filterBy : undefined
            };
            
            const response = await adminApi.getCustomers(params);
            setCustomers(response.content);
            setTotalPages(response.totalPages);
            setTotalCustomers(response.totalElements);
            setPage(response.number);
        } catch (error) {
            console.error('Failed to fetch customers:', error);
        } finally {
            setLoading(false);
        }
    }, [searchTerm, filterBy]);

    const fetchCustomerStats = useCallback(async () => {
        try {
            const data = await adminApi.getCustomerStats({
                filter: filterBy !== 'ALL' ? filterBy : undefined
            });
            setStats(data);
        } catch (err) {
            console.error('Failed to fetch stats:', err);
        }
    }, [filterBy]);

    useEffect(() => {
        fetchCustomers(0);
        fetchCustomerStats();
    }, [fetchCustomers, fetchCustomerStats]);

    useEffect(() => {
        const timer = setTimeout(() => {
            if (page === 0) {
                fetchCustomers(0);
            } else {
                setPage(0);
            }
        }, 500);
        
        return () => clearTimeout(timer);
    }, [searchTerm, filterBy]);

    const copyAllEmails = () => {
        const emails = customers.map(c => c.email).join(', ');
        navigator.clipboard.writeText(emails);
        setCopiedEmails(true);
        setTimeout(() => setCopiedEmails(false), 2000);
    };

    const exportToExcel = async () => {
        try {
            setExportLoading(true);
            setShowExportMenu(false);
            
            const allCustomers = await adminApi.getAllCustomers({
                search: searchTerm || undefined,
                filter: filterBy !== 'ALL' ? filterBy : undefined
            });

            const exportData = allCustomers.map(customer => ({
                'Customer ID': customer.id,
                'First Name': customer.firstName,
                'Last Name': customer.lastName,
                'Email': customer.email,
                'Phone': customer.phone || 'N/A',
                'Join Date': new Date(customer.createdAt).toLocaleDateString(),
                'Status': customer.status || 'Active',
                'Total Orders': customer.totalOrders || 0,
                'Total Spent': customer.totalSpent || 0,
                'Last Order Date': customer.lastOrderDate ? new Date(customer.lastOrderDate).toLocaleDateString() : 'N/A'
            }));

            const worksheet = XLSX.utils.json_to_sheet(exportData);
            const workbook = XLSX.utils.book_new();
            XLSX.utils.book_append_sheet(workbook, worksheet, 'Customers');
            
            const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
            const blob = new Blob([excelBuffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
            
            const filename = `customers_export_${new Date().toISOString().split('T')[0]}.xlsx`;
            saveAs(blob, filename);
            
        } catch (err) {
            console.error('Export failed:', err);
            alert('Failed to export customers.');
        } finally {
            setExportLoading(false);
        }
    };

    const exportToCSV = async () => {
        try {
            setExportLoading(true);
            setShowExportMenu(false);
            
            const allCustomers = await adminApi.getAllCustomers({
                search: searchTerm || undefined,
                filter: filterBy !== 'ALL' ? filterBy : undefined
            });

            const exportData = allCustomers.map(customer => ({
                'Customer ID': customer.id,
                'Name': `${customer.firstName} ${customer.lastName}`,
                'Email': customer.email,
                'Phone': customer.phone || 'N/A',
                'Join Date': new Date(customer.createdAt).toLocaleDateString(),
                'Status': customer.status || 'Active'
            }));

            const worksheet = XLSX.utils.json_to_sheet(exportData);
            const csv = XLSX.utils.sheet_to_csv(worksheet);
            const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
            
            const filename = `customers_${new Date().toISOString().split('T')[0]}.csv`;
            saveAs(blob, filename);
            
        } catch (err) {
            console.error('CSV export failed:', err);
            alert('Failed to export CSV.');
        } finally {
            setExportLoading(false);
        }
    };

    const viewCustomerDetails = (customer) => {
        setSelectedCustomer(customer);
        setShowCustomerDetails(true);
    };

    const CustomerDetailsModal = () => (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-brand-black/55 backdrop-blur-[2px] sm:items-center sm:p-4" role="dialog" aria-modal="true" aria-label="Customer details">
            <div className="ledger-modal max-h-[92dvh] max-w-2xl rounded-b-none sm:rounded-b-[1.4rem]">
                <div className="ledger-modal-head flex items-center justify-between gap-3">
                    <div>
                        <p className="label-caption">Family register</p><h3 className="font-serif text-2xl font-semibold text-brand-moss">Customer details</h3>
                        <p className="text-xs lg:text-sm text-brand-earth/65">
                            {selectedCustomer?.firstName} {selectedCustomer?.lastName}
                        </p>
                    </div>
                    <button
                        onClick={() => setShowCustomerDetails(false)}
                        className="admin-icon-btn" aria-label="Close customer details"
                    >
                        <X size={18} className="lg:w-5 lg:h-5" />
                    </button>
                </div>
                
                <div className="max-h-[68dvh] overflow-y-auto p-5 sm:p-6">
                    <div className="flex flex-col md:flex-row items-start md:items-center gap-4 lg:gap-6 mb-6 lg:mb-8">
                        <div className="grid h-20 w-20 shrink-0 place-items-center rounded-full border-2 border-brand-yellow/70 bg-brand-moss lg:h-24 lg:w-24">
                            <div className="font-serif text-3xl font-semibold text-brand-yellow lg:text-4xl">
                                {selectedCustomer?.firstName?.charAt(0)}{selectedCustomer?.lastName?.charAt(0)}
                            </div>
                        </div>
                        <div className="flex-1">
                            <h4 className="mb-2 font-serif text-2xl font-semibold text-brand-moss lg:text-3xl">
                                {selectedCustomer?.firstName} {selectedCustomer?.lastName}
                            </h4>
                            <div className="flex flex-wrap gap-2 mb-3 lg:mb-4">
                                <span className="status-pill status-moss">
                                    <CheckCircle size={10} className="lg:w-3 lg:h-3" />
                                    Active Customer
                                </span>
                                {selectedCustomer?.totalOrders > 0 && (
                                    <span className="status-pill status-clay">
                                        <ShoppingBag size={10} className="lg:w-3 lg:h-3" />
                                        {selectedCustomer.totalOrders} Orders
                                    </span>
                                )}
                            </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 lg:gap-6 mb-6 lg:mb-8">
                        <div className="ledger-card ledger-lines p-4">
                            <h4 className="mb-3 flex items-center gap-2 font-serif text-lg font-semibold text-brand-moss">
                                <User size={14} className="text-brand-terracotta lg:w-4 lg:h-4" />
                                Contact Information
                            </h4>
                            <div className="space-y-2 lg:space-y-3">
                                <div className="flex items-center gap-2 lg:gap-3">
                                    <Mail size={14} className="text-brand-earth/45 lg:w-4 lg:h-4" />
                                    <span className="text-sm lg:text-base text-brand-earth">{selectedCustomer?.email}</span>
                                </div>
                                <div className="flex items-center gap-2 lg:gap-3">
                                    <Phone size={14} className="text-brand-earth/45 lg:w-4 lg:h-4" />
                                    <span className="text-sm lg:text-base text-brand-earth">{selectedCustomer?.phone || 'Not provided'}</span>
                                </div>
                                <div className="flex items-center gap-2 lg:gap-3">
                                    <Calendar size={14} className="text-brand-earth/45 lg:w-4 lg:h-4" />
                                    <span className="text-sm lg:text-base text-brand-earth">
                                        Joined {new Date(selectedCustomer?.createdAt).toLocaleDateString('en-IN', {
                                            day: 'numeric',
                                            month: 'long',
                                            year: 'numeric'
                                        })}
                                    </span>
                                </div>
                            </div>
                        </div>
                        
                        <div className="ledger-card ledger-lines p-4">
                            <h4 className="mb-3 flex items-center gap-2 font-serif text-lg font-semibold text-brand-moss">
                                <BarChart3 size={14} className="text-brand-moss lg:w-4 lg:h-4" />
                                Purchase Statistics
                            </h4>
                            <div className="space-y-2 lg:space-y-3">
                                <div className="flex justify-between items-center">
                                    <span className="text-xs lg:text-sm text-brand-earth/65">Total Orders</span>
                                    <span className="ledger-num text-lg">{selectedCustomer?.totalOrders || 0}</span>
                                </div>
                                <div className="flex justify-between items-center">
                                    <span className="text-xs lg:text-sm text-brand-earth/65">Total Spent</span>
                                    <span className="ledger-num text-lg">
                                        ₹{selectedCustomer?.totalSpent?.toLocaleString() || '0'}
                                    </span>
                                </div>
                                <div className="flex justify-between items-center">
                                    <span className="text-xs lg:text-sm text-brand-earth/65">Avg Order Value</span>
                                    <span className="ledger-num text-lg">
                                        ₹{selectedCustomer?.avgOrderValue?.toLocaleString() || '0'}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="ledger-card ledger-lines p-4">
                        <h4 className="mb-3 font-serif text-lg font-semibold text-brand-moss">Customer activity</h4>
                        <div className="space-y-2">
                            <div className="flex items-center justify-between">
                                <span className="text-xs lg:text-sm text-brand-earth/65">Last Order</span>
                                <span className="text-sm lg:text-base font-medium text-brand-moss">
                                    {selectedCustomer?.lastOrderDate 
                                        ? new Date(selectedCustomer.lastOrderDate).toLocaleDateString()
                                        : 'No orders yet'
                                    }
                                </span>
                            </div>
                            <div className="flex items-center justify-between">
                                <span className="text-xs lg:text-sm text-brand-earth/65">Account Status</span>
                                <span className="status-pill status-moss">
                                    <Activity size={10} className="lg:w-3 lg:h-3" />
                                    Active
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
                
                <div className="border-t-2 border-brand-earth/40 bg-brand-sand/60 p-5 sm:p-6">
                    <div className="flex flex-col sm:flex-row gap-2 lg:gap-3">
                        <button className="btn-outline flex-1">
                            Send Email
                        </button>
                        <button className="btn-primary flex-1">
                            View Orders
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );

    const filterOptions = [
        { value: 'ALL', label: 'All Customers' },
        { value: 'ACTIVE', label: 'Active', color: 'status-moss' },
        { value: 'NEW_THIS_MONTH', label: 'New This Month', color: 'status-clay' },
        { value: 'HIGH_VALUE', label: 'High Value', color: 'status-clay' },
        { value: 'INACTIVE', label: 'Inactive', color: 'status-neutral' }
    ];

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            minimumFractionDigits: 0
        }).format(amount);
    };

    return (
        <AdminLayout>
            <LedgerHead
                title="Families in the register"
                sub={`${Number(totalCustomers || 0).toLocaleString()} customers — children to grandparents, served since 2003.`}
            >
                        {/* Export Menu */}
                        <div className="relative">
                            <button
                                onClick={() => setShowExportMenu(!showExportMenu)}
                                disabled={exportLoading}
                                className="btn-primary hidden px-5 lg:inline-flex"
                            >
                                {exportLoading ? (
                                    <>
                                        <RefreshCw size={14} className="lg:w-4 lg:h-4 animate-spin" />
                                        Exporting...
                                    </>
                                ) : (
                                    <>
                                        <Download size={14} className="lg:w-4 lg:h-4" />
                                        Export
                                    </>
                                )}
                            </button>
                            
                            {showExportMenu && (
                                <div className="ledger-card absolute left-0 top-full z-30 mt-2 w-60 overflow-hidden">
                                    <div className="p-1 lg:p-2">
                                        <button
                                            onClick={exportToExcel}
                                            className="flex min-h-11 w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-[15px] text-brand-earth transition-colors hover:bg-brand-sand/80 hover:text-brand-moss"
                                        >
                                            <FileSpreadsheet size={14} className="lg:w-4 lg:h-4" />
                                            <div>
                                                <div className="font-bold">Export to Excel</div>
                                                <div className="text-xs text-brand-earth/65">.xlsx format</div>
                                            </div>
                                        </button>
                                        <button
                                            onClick={exportToCSV}
                                            className="flex min-h-11 w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-[15px] text-brand-earth transition-colors hover:bg-brand-sand/80 hover:text-brand-moss"
                                        >
                                            <FileText size={14} className="lg:w-4 lg:h-4" />
                                            <div>
                                                <div className="font-bold">Export to CSV</div>
                                                <div className="text-xs text-brand-earth/65">.csv format</div>
                                            </div>
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>

                        <button
                            onClick={copyAllEmails}
                            className="btn-accent px-4"
                        >
                            {copiedEmails ? <Check size={12} className="lg:w-4 lg:h-4" /> : <Copy size={12} className="lg:w-4 lg:h-4" />}
                            {copiedEmails ? 'Copied!' : 'Copy Emails'}
                        </button>

                        <button
                            onClick={() => fetchCustomers(page)}
                            disabled={loading}
                            className="btn-outline px-4"
                        >
                            <RefreshCw size={12} className={loading ? 'lg:w-4 lg:h-4 animate-spin' : 'lg:w-4 lg:h-4'} />
                            Refresh
                        </button>

            </LedgerHead>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 lg:gap-4 mb-4 lg:mb-8">
                <div className="ledger-card ledger-lines p-4 sm:p-5">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="label-caption">Total Customers</p>
                            <p className="ledger-num mt-1.5 text-3xl">{stats.totalCustomers}</p>
                            
                        </div>
                        <div className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-brand-clay/20">
                            <UsersIcon size={16} className="lg:w-6 lg:h-6 text-brand-terracotta" />
                        </div>
                    </div>
                </div>
                
                <div className="ledger-card ledger-lines p-4 sm:p-5">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="label-caption">Active Customers</p>
                            <p className="ledger-num mt-1.5 text-3xl">{stats.activeCustomers}</p>
                        </div>
                        <div className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-brand-sage/15">
                            <Activity size={16} className="lg:w-6 lg:h-6 text-brand-moss" />
                        </div>
                    </div>
                </div>
                
                <div className="ledger-card ledger-lines p-4 sm:p-5">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="label-caption">New This Month</p>
                            <p className="ledger-num mt-1.5 text-3xl">+{stats.newThisMonth}</p>
                        </div>
                        <div className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-brand-clay/20">
                            <UserPlus size={16} className="lg:w-6 lg:h-6 text-brand-terracotta" />
                        </div>
                    </div>
                </div>
                
                <div className="ledger-card ledger-lines p-4 sm:p-5">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="label-caption">Avg Customer Value</p>
                            <p className="ledger-num mt-1.5 text-3xl">{Number(stats.avgOrdersPerCustomer).toFixed(1)}</p>
                        </div>
                        <div className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-brand-yellow/20">
                            <IndianRupee size={16} className="lg:w-6 lg:h-6 text-[#8A6D0B]" />
                        </div>
                    </div>
                </div>
            </div>

            {/* Filters & Search */}
            <div className="admin-toolbar mb-6">
                <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
                    {/* Search Bar */}
                    <div className="flex-1 relative">
                        <Search className="absolute left-3 lg:left-4 top-1/2 transform -translate-y-1/2 text-brand-earth/45" size={18} />
                        <input
                            type="search"
                            placeholder="Search customers by name, email, phone..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="input-field pl-12 pr-12"
                        />
                        {searchTerm && (
                            <button
                                onClick={() => setSearchTerm('')}
                                aria-label="Clear search"
                                className="absolute right-1 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full text-brand-earth/50 hover:text-brand-terracotta"
                            >
                                <X size={16} className="lg:w-4 lg:h-4" />
                            </button>
                        )}
                    </div>
                    
                    {/* Filter Button (Mobile) */}
                    <button
                        onClick={() => setShowFilters(!showFilters)}
                        className="btn-outline lg:hidden"
                    >
                        <Filter size={16} />
                        Filters
                        {showFilters && <X size={14} />}
                    </button>
                    
                    {/* Desktop Filters */}
                    <div className="hidden lg:flex items-center gap-3">
                        <div className="flex gap-1 rounded-full border border-brand-sage/40 bg-white/80 p-1" role="group" aria-label="Filter customers">
                            {filterOptions.map(option => (
                                <button
                                    key={option.value}
                                    onClick={() => setFilterBy(option.value)}
                                    className={`min-h-11 rounded-full px-4 py-2 text-sm font-bold transition-all ${
                                        filterBy === option.value
                                            ? option.value === 'ALL' 
                                                ? 'bg-brand-moss text-brand-cream'
                                                : 'bg-brand-moss text-brand-cream'
                                            : 'text-brand-earth/65 hover:text-brand-moss'
                                    }`}
                                >
                                    {option.label}
                                </button>
                            ))}
                        </div>

                        <button
                            onClick={exportToExcel}
                            className="btn-primary lg:hidden"
                        >
                            <Download size={14} />
                            Export
                        </button>
                    </div>
                </div>
                
                {/* Mobile Filters Dropdown */}
                {showFilters && (
                    <div className="ledger-card mt-4 p-4 lg:hidden">
                        <div className="mb-3">
                            <h3 className="label-caption mb-3">Filter by status</h3>
                            <div className="grid grid-cols-2 gap-2">
                                {filterOptions.map(option => (
                                    <button
                                        key={option.value}
                                        onClick={() => {
                                            setFilterBy(option.value);
                                            setShowFilters(false);
                                        }}
                                        className={`min-h-11 rounded-full border p-2.5 text-sm font-bold transition-all ${
                                            filterBy === option.value
                                                ? option.value === 'ALL'
                                                    ? 'border-brand-moss bg-brand-moss text-brand-cream'
                                                    : 'border-brand-moss bg-brand-moss text-brand-cream'
                                                : 'border-brand-sage/30 text-brand-earth hover:border-brand-sage/45'
                                        }`}
                                    >
                                        {option.label}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {/* Customers List */}
            {loading ? (
                <div className="ledger-card overflow-hidden">
                    <div className="animate-pulse p-4 lg:p-6 space-y-3 lg:space-y-4">
                        {[...Array(5)].map((_, i) => (
                            <div key={i} className="h-16 lg:h-20 bg-brand-sand rounded-lg lg:rounded-xl" />
                        ))}
                    </div>
                </div>
            ) : (
                <>
                    {/* Desktop Table View */}
                    <div className="ledger-card hidden overflow-hidden lg:block">
                        <table className="admin-table min-w-[760px]">
                            <thead>
                                <tr>
                                    <th>Customer</th>
                                    <th>Contact</th>
                                    <th>Joined</th>
                                    <th>Orders</th>
                                    <th>Status</th>
                                    <th className="text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {customers.map((customer) => (
                                    <tr key={customer.id} className="hover:bg-brand-sand/50 transition-colors">
                                        <td>
                                            <div className="flex items-center gap-3">
                                                <div className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-brand-moss">
                                                    <span className="font-serif text-lg font-semibold text-brand-yellow">
                                                        {customer.firstName?.charAt(0)}{customer.lastName?.charAt(0)}
                                                    </span>
                                                </div>
                                                <div>
                                                    <div className="font-serif text-[17px] font-semibold text-brand-moss">
                                                        {customer.firstName} {customer.lastName}
                                                    </div>
                                                    <div className="text-sm text-brand-earth/65 mt-1">ID: {String(customer.id).slice(0, 8)}...</div>
                                                </div>
                                            </div>
                                        </td>
                                        <td>
                                            <div className="space-y-1">
                                                <div className="flex items-center gap-2 text-brand-earth/65">
                                                    <Mail size={14} />
                                                    <span className="text-sm">{customer.email}</span>
                                                </div>
                                                {customer.phone && (
                                                    <div className="flex items-center gap-2 text-brand-earth/65">
                                                        <Phone size={14} />
                                                        <span className="text-sm">{customer.phone}</span>
                                                    </div>
                                                )}
                                            </div>
                                        </td>
                                        <td className="whitespace-nowrap text-brand-earth/65">
                                            <div className="flex items-center gap-2">
                                                <Calendar size={14} className="text-brand-earth/45" />
                                                {new Date(customer.createdAt).toLocaleDateString('en-IN', {
                                                    day: 'numeric',
                                                    month: 'short',
                                                    year: 'numeric'
                                                })}
                                            </div>
                                        </td>
                                        <td>
                                            <div className="flex flex-col">
                                                <span className="ledger-num text-lg">{customer.totalOrders || 0} orders</span>
                                                <span className="text-sm text-brand-moss">
                                                    ₹{(customer.totalSpent || 0).toLocaleString()}
                                                </span>
                                            </div>
                                        </td>
                                        <td>
                                            <div className="flex items-center gap-2">
                                                <span className={`status-pill ${
                                                    customer.status === 'ACTIVE' 
                                                        ? 'status-moss'
                                                        : 'status-neutral'
                                                }`}>
                                                    {customer.status === 'ACTIVE' ? (
                                                        <>
                                                            <CheckCircle size={12} />
                                                            Active
                                                        </>
                                                    ) : (
                                                        <>
                                                            <Clock size={12} />
                                                            Inactive
                                                        </>
                                                    )}
                                                </span>
                                            </div>
                                        </td>
                                        <td className="text-right">
                                            <div className="flex items-center justify-end gap-2">
                                                <button
                                                    onClick={() => viewCustomerDetails(customer)}
                                                    className="admin-icon-btn" aria-label="View customer details"
                                                    title="View Details"
                                                >
                                                    <Eye size={18} />
                                                </button>
                                                <button className="admin-icon-btn" aria-label="Email customer">
                                                    <Mail size={18} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>

                        {customers.length === 0 && (
                            <div className="p-4 sm:p-6"><LedgerEmpty title="No families on this page" sub="Nobody matches that search. Clear the filters and the whole register opens again.">
                                <button onClick={() => { setFilterBy('ALL'); setSearchTerm(''); }} className="btn-primary">Clear all filters</button>
                            </LedgerEmpty></div>
                        )}
                    </div>

                    {/* Mobile Card View */}
                    <div className="lg:hidden space-y-3">
                        {customers.map((customer) => (
                            <div key={customer.id} className="ledger-card ledger-lines p-4">
                                <div className="flex items-start justify-between mb-3">
                                    <div className="flex items-center gap-2">
                                        <div className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-brand-moss">
                                            <span className="font-serif text-lg font-semibold text-brand-yellow">
                                                {customer.firstName?.charAt(0)}{customer.lastName?.charAt(0)}
                                            </span>
                                        </div>
                                        <div>
                                            <h3 className="font-serif text-lg font-semibold text-brand-moss">
                                                {customer.firstName} {customer.lastName}
                                            </h3>
                                            <p className="mt-0.5 break-all text-sm text-brand-earth/65">{customer.email}</p>
                                        </div>
                                    </div>
                                    <span className={`status-pill ${
                                        customer.status === 'ACTIVE' 
                                            ? 'status-moss'
                                            : 'status-neutral'
                                    }`}>
                                        {customer.status === 'ACTIVE' ? 'Active' : 'Inactive'}
                                    </span>
                                </div>
                                
                                <div className="mb-3 rounded-xl border border-dashed border-brand-sage/40 bg-white/70 p-3.5">
                                    <div className="grid grid-cols-2 gap-3">
                                        <div>
                                            <p className="label-caption">Total orders</p>
                                            <p className="ledger-num mt-1 text-2xl">{customer.totalOrders || 0}</p>
                                        </div>
                                        <div>
                                            <p className="label-caption">Total spent</p>
                                            <p className="ledger-num mt-1 text-2xl">₹{(customer.totalSpent || 0).toLocaleString()}</p>
                                        </div>
                                    </div>
                                </div>
                                
                                <div className="flex items-center justify-between gap-2 border-t border-dashed border-brand-sage/40 pt-3">
                                    <div className="flex items-center gap-1.5 text-sm text-brand-earth/65">
                                        <Calendar size={12} />
                                        {new Date(customer.createdAt).toLocaleDateString('en-IN', {
                                            day: 'numeric',
                                            month: 'short'
                                        })}
                                    </div>
                                    <div className="flex items-center gap-1">
                                        <button
                                            onClick={() => viewCustomerDetails(customer)}
                                            className="btn-outline px-4 py-2"
                                        >
                                            <Eye size={12} />
                                            View
                                        </button>
                                        <button className="admin-icon-btn" aria-label="Email customer">
                                            <Mail size={12} />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                        
                        {customers.length === 0 && (
                            <div className="p-4 sm:p-6"><LedgerEmpty title="No families on this page" sub="Nobody matches that search. Clear the filters and the whole register opens again.">
                                <button onClick={() => { setFilterBy('ALL'); setSearchTerm(''); }} className="btn-primary">Reset filters</button>
                            </LedgerEmpty></div>
                        )}
                    </div>

                    {/* Pagination */}
                    {totalPages > 1 && (
                        <div className="ledger-card mt-6 p-5">
                            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 lg:gap-4">
                                <div className="text-xs lg:text-sm text-brand-earth/65">
                                    Showing {customers.length} of {totalCustomers} customers • Page {page + 1} of {totalPages}
                                </div>
                                <div className="flex items-center gap-1 lg:gap-2">
                                    <button
                                        onClick={() => fetchCustomers(page - 1)}
                                        disabled={page === 0 || loading}
                                        className="btn-outline px-4 py-2"
                                    >
                                        <ChevronLeft size={14} className="lg:w-4 lg:h-4" />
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
                                                    onClick={() => fetchCustomers(pageNum)}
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
                                        onClick={() => fetchCustomers(page + 1)}
                                        disabled={page >= totalPages - 1 || loading}
                                        className="btn-outline px-4 py-2"
                                    >
                                        Next
                                        <ChevronRight size={14} className="lg:w-4 lg:h-4" />
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}
                </>
            )}

            {/* Customer Details Modal */}
            {showCustomerDetails && selectedCustomer && <CustomerDetailsModal />}
        </AdminLayout>
    );
};

export default AdminCustomersPage;