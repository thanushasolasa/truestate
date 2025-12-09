import React, { useMemo, useCallback, useState } from 'react';
import { Routes, Route, Link, useSearchParams, useLocation } from 'react-router-dom';
import { QueryClient, QueryClientProvider, useQueryClient } from '@tanstack/react-query';
import { 
    LayoutDashboard, 
    BarChart3, 
    Search, 
    RefreshCw, 
    Download, 
    Sun, 
    Moon,
    Menu,
    X,
    Filter,
    TrendingUp,
    DollarSign,
    CheckCircle2,
    FileText
} from 'lucide-react';

import TransactionTable from './components/TransactionTable';
import TransactionModal from './components/TransactionModal';
import FilterPanel from './components/FilterPanel';
import SearchBar from './components/SearchBar';
import Pagination from './components/Pagination';
import Analytics from './pages/Analytics';
import { ThemeProvider, useTheme } from './contexts/ThemeContext';
import { ToastProvider, useToast } from './contexts/ToastContext';
import { useTransactions, useFilterOptions, useTransactionStats } from './hooks/useTransactions';
import { transactionApi } from './services/api';

const queryClient = new QueryClient({
    defaultOptions: {
        queries: {
            retry: 2,
            refetchOnWindowFocus: false,
        },
    },
});

function StatCard({ icon: Icon, label, value, trend, color }) {
    const colorMap = {
        blue: 'from-blue-500/20 to-blue-600/10 border-blue-500/30 text-blue-400',
        green: 'from-emerald-500/20 to-emerald-600/10 border-emerald-500/30 text-emerald-400',
        purple: 'from-purple-500/20 to-purple-600/10 border-purple-500/30 text-purple-400',
        orange: 'from-orange-500/20 to-orange-600/10 border-orange-500/30 text-orange-400',
    };

    return (
        <div className={`group relative overflow-hidden rounded-2xl border bg-gradient-to-br ${colorMap[color]} p-6 transition-all duration-300 hover:scale-[1.02] hover:shadow-xl`}>
            <div className="relative z-10">
                <div className="flex items-start justify-between mb-4">
                    <div className={`p-3 rounded-xl bg-gradient-to-br ${colorMap[color].split(' ')[0]} ${colorMap[color].split(' ')[1]} border ${colorMap[color].split(' ')[2]}`}>
                        <Icon className="w-6 h-6" />
                    </div>
                    {trend && (
                        <div className="flex items-center gap-1 text-xs font-medium opacity-70">
                            <TrendingUp className="w-3 h-3" />
                            <span>{trend}</span>
                        </div>
                    )}
                </div>
                <div className="text-sm font-medium opacity-80 mb-1">{label}</div>
                <div className="text-3xl font-bold">{value}</div>
            </div>
            <div className={`absolute -right-8 -top-8 w-24 h-24 rounded-full bg-gradient-to-br ${colorMap[color].split(' ')[0]} opacity-20 blur-2xl`}></div>
        </div>
    );
}

function Dashboard() {
    const [searchParams, setSearchParams] = useSearchParams();
    const location = useLocation();
    const qClient = useQueryClient();
    const { theme, toggleTheme } = useTheme();
    const toast = useToast();
    const [selectedTransaction, setSelectedTransaction] = useState(null);
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [filtersOpen, setFiltersOpen] = useState(false);

    // Parse URL params
    const queryParams = useMemo(() => ({
        page: parseInt(searchParams.get('page')) || 1,
        limit: parseInt(searchParams.get('limit')) || 10,
        keyword: searchParams.get('keyword') || '',
        region: searchParams.getAll('region'),
        gender: searchParams.getAll('gender'),
        status: searchParams.getAll('status'),
        paymentMethod: searchParams.getAll('paymentMethod'),
        productCategory: searchParams.getAll('productCategory'),
        tags: searchParams.getAll('tags'),
        deliveryType: searchParams.getAll('deliveryType'),
        minAge: searchParams.get('minAge') || undefined,
        maxAge: searchParams.get('maxAge') || undefined,
        minAmount: searchParams.get('minAmount') || undefined,
        maxAmount: searchParams.get('maxAmount') || undefined,
        startDate: searchParams.get('startDate') || undefined,
        endDate: searchParams.get('endDate') || undefined,
        sortBy: searchParams.get('sortBy') || 'date_desc',
    }), [searchParams]);

    // Fetch data
    const { data: transactionsData, isLoading, isError } = useTransactions(queryParams);
    const { data: filterOptionsData, isLoading: isLoadingFilters } = useFilterOptions();
    const { data: statsData } = useTransactionStats(queryParams);

    const transactions = transactionsData?.data || [];
    const pagination = transactionsData?.pagination || { page: 1, totalPages: 1, totalCount: 0 };
    const filterOptions = filterOptionsData?.data || {};
    const stats = statsData?.data || {};

    // Refresh all data
    const handleRefresh = useCallback(() => {
        qClient.invalidateQueries({ queryKey: ['transactions'] });
        qClient.invalidateQueries({ queryKey: ['transactionStats'] });
        qClient.invalidateQueries({ queryKey: ['filterOptions'] });
        toast.success('Data refreshed');
    }, [qClient, toast]);

    // Update URL params
    const updateParams = useCallback((updates) => {
        const newParams = new URLSearchParams(searchParams);

        Object.entries(updates).forEach(([key, value]) => {
            newParams.delete(key);
            if (value === null || value === undefined || value === '') return;

            if (Array.isArray(value)) {
                value.forEach(v => {
                    if (v !== null && v !== undefined && v !== '') {
                        newParams.append(key, v);
                    }
                });
            } else {
                newParams.set(key, value);
            }
        });

        if (!('page' in updates)) {
            newParams.set('page', '1');
        }

        setSearchParams(newParams);
    }, [searchParams, setSearchParams]);

    const handleSearch = (keyword) => {
        updateParams({ keyword });
    };

    const handleFilterChange = (newFilters) => {
        const filterUpdates = {
            region: newFilters.region || [],
            gender: newFilters.gender || [],
            status: newFilters.status || [],
            paymentMethod: newFilters.paymentMethod || [],
            productCategory: newFilters.productCategory || [],
            deliveryType: newFilters.deliveryType || [],
            tags: newFilters.tags || [],
            minAge: newFilters.minAge || null,
            maxAge: newFilters.maxAge || null,
            minAmount: newFilters.minAmount || null,
            maxAmount: newFilters.maxAmount || null,
            startDate: newFilters.startDate || null,
            endDate: newFilters.endDate || null,
        };
        updateParams(filterUpdates);
    };

    const handlePageChange = (page) => {
        updateParams({ page });
    };

    const handleSortChange = (sortBy) => {
        updateParams({ sortBy });
    };

    const handleExport = () => {
        try {
            transactionApi.exportCSV(queryParams);
            toast.success('Export started - check your downloads');
        } catch (err) {
            toast.error('Export failed');
        }
    };

    const handleRowClick = (transaction) => {
        setSelectedTransaction(transaction);
    };

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            maximumFractionDigits: 0,
            notation: 'compact',
        }).format(amount);
    };

    const activeFiltersCount = useMemo(() => {
        let count = 0;
        if (queryParams.keyword) count++;
        if (queryParams.region?.length) count += queryParams.region.length;
        if (queryParams.gender?.length) count += queryParams.gender.length;
        if (queryParams.status?.length) count += queryParams.status.length;
        if (queryParams.paymentMethod?.length) count += queryParams.paymentMethod.length;
        if (queryParams.productCategory?.length) count += queryParams.productCategory.length;
        if (queryParams.tags?.length) count += queryParams.tags.length;
        if (queryParams.deliveryType?.length) count += queryParams.deliveryType.length;
        if (queryParams.minAge || queryParams.maxAge) count++;
        if (queryParams.minAmount || queryParams.maxAmount) count++;
        if (queryParams.startDate || queryParams.endDate) count++;
        return count;
    }, [queryParams]);

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
            {/* Top Navigation Bar */}
            <header className="sticky top-0 z-40 border-b border-white/5 bg-slate-900/80 backdrop-blur-xl">
                <div className="px-4 sm:px-6 lg:px-8">
                    <div className="flex h-16 items-center justify-between">
                        {/* Left: Logo & Menu */}
                        <div className="flex items-center gap-4">
                            <button
                                onClick={() => setSidebarOpen(!sidebarOpen)}
                                className="lg:hidden p-2 rounded-lg hover:bg-white/5 text-slate-300"
                            >
                                <Menu className="w-5 h-5" />
                            </button>
                            <Link to="/" className="flex items-center gap-3">
                                <div className="relative">
                                    <div className="absolute inset-0 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl blur opacity-50"></div>
                                    <div className="relative bg-gradient-to-br from-indigo-600 to-purple-600 p-2 rounded-xl">
                                        <LayoutDashboard className="w-6 h-6 text-white" />
                                    </div>
                                </div>
                                <div>
                                    <h1 className="text-lg font-bold bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">
                                        TruEstate
                                    </h1>
                                    <p className="text-xs text-slate-400 hidden sm:block">Sales Management</p>
                                </div>
                            </Link>
                        </div>

                        {/* Center: Search */}
                        <div className="hidden md:flex flex-1 max-w-2xl mx-8">
                            <SearchBar
                                value={queryParams.keyword}
                                onChange={handleSearch}
                                placeholder="Search transactions, customers, products..."
                            />
                        </div>

                        {/* Right: Actions */}
                        <div className="flex items-center gap-2">
                            <button
                                onClick={() => setFiltersOpen(!filtersOpen)}
                                className="relative p-2 rounded-lg hover:bg-white/5 text-slate-300 transition-colors"
                                title="Filters"
                            >
                                <Filter className="w-5 h-5" />
                                {activeFiltersCount > 0 && (
                                    <span className="absolute -top-1 -right-1 w-5 h-5 bg-gradient-to-r from-pink-500 to-rose-500 rounded-full text-xs font-bold flex items-center justify-center text-white">
                                        {activeFiltersCount}
                                    </span>
                                )}
                            </button>
                            <Link
                                to="/analytics"
                                className={`p-2 rounded-lg transition-colors ${
                                    location.pathname === '/analytics'
                                        ? 'bg-indigo-500/20 text-indigo-400'
                                        : 'hover:bg-white/5 text-slate-300'
                                }`}
                                title="Analytics"
                            >
                                <BarChart3 className="w-5 h-5" />
                            </Link>
                            <button
                                onClick={handleRefresh}
                                className="p-2 rounded-lg hover:bg-white/5 text-slate-300 transition-colors"
                                title="Refresh"
                            >
                                <RefreshCw className="w-5 h-5" />
                            </button>
                            <button
                                onClick={handleExport}
                                className="p-2 rounded-lg hover:bg-white/5 text-slate-300 transition-colors"
                                title="Export"
                            >
                                <Download className="w-5 h-5" />
                            </button>
                            <button
                                onClick={toggleTheme}
                                className="p-2 rounded-lg hover:bg-white/5 text-slate-300 transition-colors"
                                title="Toggle theme"
                            >
                                {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
                            </button>
                        </div>
                    </div>

                    {/* Mobile Search */}
                    <div className="md:hidden pb-4">
                        <SearchBar
                            value={queryParams.keyword}
                            onChange={handleSearch}
                            placeholder="Search transactions..."
                        />
                    </div>
                </div>
            </header>

            <div className="flex">
                {/* Sidebar Navigation */}
                <aside className={`fixed lg:static inset-y-0 left-0 z-50 w-64 bg-slate-900/95 backdrop-blur-xl border-r border-white/5 transform transition-transform duration-300 ${
                    sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
                }`}>
                    <div className="flex h-full flex-col">
                        <div className="flex h-16 items-center justify-between px-6 border-b border-white/5">
                            <h2 className="text-sm font-semibold text-slate-300">Navigation</h2>
                            <button
                                onClick={() => setSidebarOpen(false)}
                                className="lg:hidden p-1 rounded hover:bg-white/5"
                            >
                                <X className="w-5 h-5 text-slate-400" />
                            </button>
                        </div>
                        <nav className="flex-1 p-4 space-y-2">
                            <Link
                                to="/"
                                className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                                    location.pathname === '/'
                                        ? 'bg-gradient-to-r from-indigo-500/20 to-purple-500/20 text-indigo-400 border border-indigo-500/30'
                                        : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'
                                }`}
                                onClick={() => setSidebarOpen(false)}
                            >
                                <LayoutDashboard className="w-5 h-5" />
                                <span className="font-medium">Dashboard</span>
                            </Link>
                            <Link
                                to="/analytics"
                                className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                                    location.pathname === '/analytics'
                                        ? 'bg-gradient-to-r from-indigo-500/20 to-purple-500/20 text-indigo-400 border border-indigo-500/30'
                                        : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'
                                }`}
                                onClick={() => setSidebarOpen(false)}
                            >
                                <BarChart3 className="w-5 h-5" />
                                <span className="font-medium">Analytics</span>
                            </Link>
                        </nav>
                    </div>
                </aside>

                {/* Overlay for mobile */}
                {sidebarOpen && (
                    <div
                        className="fixed inset-0 bg-black/50 z-40 lg:hidden"
                        onClick={() => setSidebarOpen(false)}
                    />
                )}

                {/* Main Content */}
                <main className="flex-1 min-w-0">
                    <div className="p-4 sm:p-6 lg:p-8 space-y-6">
                        {/* Stats Cards */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                            <StatCard
                                icon={FileText}
                                label="Total Transactions"
                                value={stats.totalTransactions?.toLocaleString() || '—'}
                                color="blue"
                            />
                            <StatCard
                                icon={DollarSign}
                                label="Total Revenue"
                                value={formatCurrency(stats.totalRevenue || 0)}
                                color="green"
                            />
                            <StatCard
                                icon={CheckCircle2}
                                label="Completed Orders"
                                value={stats.statusBreakdown?.find(s => s.status === 'Completed')?.count.toLocaleString() || '—'}
                                color="purple"
                            />
                            <StatCard
                                icon={Filter}
                                label="Filtered Results"
                                value={pagination.totalCount?.toLocaleString() || '—'}
                                color="orange"
                            />
                        </div>

                        {/* Filters Sidebar (Desktop) */}
                        {filtersOpen && (
                            <div className="lg:hidden fixed inset-0 z-50 bg-black/50" onClick={() => setFiltersOpen(false)}>
                                <div className="absolute right-0 top-0 h-full w-80 max-w-full bg-slate-900 border-l border-white/5 overflow-y-auto" onClick={(e) => e.stopPropagation()}>
                                    <div className="p-4 border-b border-white/5 flex items-center justify-between">
                                        <h2 className="text-lg font-semibold text-slate-200">Filters</h2>
                                        <button
                                            onClick={() => setFiltersOpen(false)}
                                            className="p-2 rounded-lg hover:bg-white/5"
                                        >
                                            <X className="w-5 h-5 text-slate-400" />
                                        </button>
                                    </div>
                                    <FilterPanel
                                        filterOptions={filterOptions}
                                        filters={{
                                            region: queryParams.region,
                                            gender: queryParams.gender,
                                            status: queryParams.status,
                                            paymentMethod: queryParams.paymentMethod,
                                            productCategory: queryParams.productCategory,
                                            tags: queryParams.tags,
                                            deliveryType: queryParams.deliveryType,
                                            minAge: queryParams.minAge,
                                            maxAge: queryParams.maxAge,
                                            minAmount: queryParams.minAmount,
                                            maxAmount: queryParams.maxAmount,
                                            startDate: queryParams.startDate,
                                            endDate: queryParams.endDate,
                                        }}
                                        onFilterChange={(filters) => {
                                            handleFilterChange(filters);
                                            setFiltersOpen(false);
                                        }}
                                        isLoading={isLoadingFilters}
                                    />
                                </div>
                            </div>
                        )}

                        {/* Content Area */}
                        <div className="flex gap-6">
                            {/* Filters Sidebar (Desktop) */}
                            <aside className="hidden lg:block w-80 flex-shrink-0">
                                <div className="sticky top-24">
                                    <FilterPanel
                                        filterOptions={filterOptions}
                                        filters={{
                                            region: queryParams.region,
                                            gender: queryParams.gender,
                                            status: queryParams.status,
                                            paymentMethod: queryParams.paymentMethod,
                                            productCategory: queryParams.productCategory,
                                            tags: queryParams.tags,
                                            deliveryType: queryParams.deliveryType,
                                            minAge: queryParams.minAge,
                                            maxAge: queryParams.maxAge,
                                            minAmount: queryParams.minAmount,
                                            maxAmount: queryParams.maxAmount,
                                            startDate: queryParams.startDate,
                                            endDate: queryParams.endDate,
                                        }}
                                        onFilterChange={handleFilterChange}
                                        isLoading={isLoadingFilters}
                                    />
                                </div>
                            </aside>

                            {/* Transactions Table */}
                            <div className="flex-1 min-w-0 space-y-4">
                                {isError && (
                                    <div className="rounded-2xl border border-red-500/20 bg-gradient-to-br from-red-500/10 to-red-600/5 p-8 text-center">
                                        <p className="text-lg font-semibold text-red-400 mb-2">Failed to load transactions</p>
                                        <p className="text-sm text-slate-400 mb-4">Please check if the backend server is running</p>
                                        <button
                                            onClick={handleRefresh}
                                            className="px-4 py-2 bg-red-500/20 hover:bg-red-500/30 border border-red-500/30 rounded-lg text-red-400 transition-colors"
                                        >
                                            Try Again
                                        </button>
                                    </div>
                                )}

                                <TransactionTable
                                    transactions={transactions}
                                    isLoading={isLoading}
                                    sortBy={queryParams.sortBy}
                                    onSortChange={handleSortChange}
                                    onRowClick={handleRowClick}
                                />

                                {!isLoading && transactions.length > 0 && (
                                    <Pagination
                                        page={pagination.page}
                                        totalPages={pagination.totalPages}
                                        totalCount={pagination.totalCount}
                                        limit={queryParams.limit}
                                        onPageChange={handlePageChange}
                                    />
                                )}
                            </div>
                        </div>
                    </div>
                </main>
            </div>

            {/* Transaction Detail Modal */}
            {selectedTransaction && (
                <TransactionModal
                    transaction={selectedTransaction}
                    onClose={() => setSelectedTransaction(null)}
                />
            )}
        </div>
    );
}

export default function App() {
    return (
        <QueryClientProvider client={queryClient}>
            <ThemeProvider>
                <ToastProvider>
                    <Routes>
                        <Route path="/" element={<Dashboard />} />
                        <Route path="/analytics" element={<Analytics />} />
                    </Routes>
                </ToastProvider>
            </ThemeProvider>
        </QueryClientProvider>
    );
}
