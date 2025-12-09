import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { ArrowLeft, TrendingUp, MapPin, ShoppingBag, CreditCard, LayoutDashboard, BarChart3 } from 'lucide-react';
import { useTransactionStats } from '../hooks/useTransactions';

const COLORS = ['#6366f1', '#14b8a6', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#06b6d4', '#a855f7'];

export default function Analytics() {
    const { data: statsData, isLoading } = useTransactionStats({});
    const stats = statsData?.data || {};

    if (isLoading) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 flex items-center justify-center">
                <div className="text-slate-400">Loading analytics...</div>
            </div>
        );
    }

    // Prepare chart data
    const statusData = stats.statusBreakdown?.map((s, i) => ({
        name: s.status,
        value: s.count,
        fill: COLORS[i % COLORS.length]
    })) || [];

    const regionData = stats.regionBreakdown?.map((r, i) => ({
        name: r.region,
        revenue: r.revenue,
        count: r.count,
        fill: COLORS[i % COLORS.length]
    })) || [];

    const categoryData = stats.categoryBreakdown?.map((c, i) => ({
        name: c.category,
        revenue: c.revenue,
        count: c.count,
        fill: COLORS[i % COLORS.length]
    })) || [];

    const formatCurrency = (value) => {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            notation: 'compact',
            maximumFractionDigits: 1
        }).format(value);
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
            {/* Header */}
            <header className="sticky top-0 z-40 border-b border-white/5 bg-slate-900/80 backdrop-blur-xl">
                <div className="px-4 sm:px-6 lg:px-8">
                    <div className="flex h-16 items-center justify-between">
                        <div className="flex items-center gap-4">
                            <Link
                                to="/"
                                className="flex items-center gap-2 px-3 py-2 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-white/5 transition-colors"
                            >
                                <ArrowLeft className="w-5 h-5" />
                                <span className="hidden sm:inline font-medium">Back to Dashboard</span>
                                <span className="sm:hidden">Back</span>
                            </Link>
                            <div className="h-6 w-px bg-white/5 hidden sm:block" />
                            <div className="flex items-center gap-3">
                                <div className="relative">
                                    <div className="absolute inset-0 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl blur opacity-50"></div>
                                    <div className="relative bg-gradient-to-br from-indigo-600 to-purple-600 p-2 rounded-xl">
                                        <BarChart3 className="w-6 h-6 text-white" />
                                    </div>
                                </div>
                                <h1 className="text-lg font-bold bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">
                                    Analytics Dashboard
                                </h1>
                            </div>
                        </div>
                    </div>
                </div>
            </header>

            {/* Stats Summary */}
            <div className="p-4 sm:p-6 lg:p-8">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6 mb-6 sm:mb-8">
                    <StatCard
                        icon={TrendingUp}
                        label="Total Transactions"
                        value={stats.totalTransactions?.toLocaleString() || '0'}
                        color="blue"
                    />
                    <StatCard
                        icon={CreditCard}
                        label="Total Revenue"
                        value={formatCurrency(stats.totalRevenue || 0)}
                        color="green"
                    />
                    <StatCard
                        icon={ShoppingBag}
                        label="Categories"
                        value={categoryData.length}
                        color="purple"
                    />
                </div>

                {/* Charts Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Order Status Pie Chart */}
                    <div className="rounded-2xl border border-white/5 bg-slate-800/30 backdrop-blur-sm p-6">
                        <h3 className="text-lg font-semibold text-slate-200 mb-6 flex items-center gap-2">
                            <ShoppingBag className="w-5 h-5 text-indigo-400" />
                            Orders by Status
                        </h3>
                        <ResponsiveContainer width="100%" height={300}>
                            <PieChart>
                                <Pie
                                    data={statusData}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={60}
                                    outerRadius={100}
                                    paddingAngle={2}
                                    dataKey="value"
                                    label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`}
                                    labelLine={false}
                                >
                                    {statusData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={entry.fill} />
                                    ))}
                                </Pie>
                                <Tooltip
                                    formatter={(value) => value.toLocaleString()}
                                    contentStyle={{
                                        backgroundColor: '#1e293b',
                                        border: '1px solid rgba(255, 255, 255, 0.1)',
                                        borderRadius: '12px',
                                        color: '#f1f5f9'
                                    }}
                                    labelStyle={{ color: '#94a3b8' }}
                                    itemStyle={{ color: '#f1f5f9' }}
                                />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>

                    {/* Revenue by Region Pie Chart */}
                    <div className="rounded-2xl border border-white/5 bg-slate-800/30 backdrop-blur-sm p-6">
                        <h3 className="text-lg font-semibold text-slate-200 mb-6 flex items-center gap-2">
                            <MapPin className="w-5 h-5 text-indigo-400" />
                            Revenue by Region
                        </h3>
                        <ResponsiveContainer width="100%" height={300}>
                            <PieChart>
                                <Pie
                                    data={regionData}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={60}
                                    outerRadius={100}
                                    paddingAngle={2}
                                    dataKey="revenue"
                                    label={({ name }) => name}
                                    labelLine={false}
                                >
                                    {regionData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={entry.fill} />
                                    ))}
                                </Pie>
                                <Tooltip
                                    formatter={(value) => formatCurrency(value)}
                                    contentStyle={{
                                        backgroundColor: '#1e293b',
                                        border: '1px solid rgba(255, 255, 255, 0.1)',
                                        borderRadius: '12px',
                                        color: '#f1f5f9'
                                    }}
                                    labelStyle={{ color: '#94a3b8' }}
                                    itemStyle={{ color: '#f1f5f9' }}
                                />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>

                    {/* Top Categories Bar Chart */}
                    <div className="rounded-2xl border border-white/5 bg-slate-800/30 backdrop-blur-sm p-6 lg:col-span-2">
                        <h3 className="text-lg font-semibold text-slate-200 mb-6 flex items-center gap-2">
                            <TrendingUp className="w-5 h-5 text-indigo-400" />
                            Top Categories by Revenue
                        </h3>
                        <ResponsiveContainer width="100%" height={400}>
                            <BarChart data={categoryData} layout="vertical" margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                                <XAxis 
                                    type="number" 
                                    tickFormatter={formatCurrency} 
                                    stroke="#64748b"
                                    tick={{ fill: '#94a3b8' }}
                                />
                                <YAxis 
                                    type="category" 
                                    dataKey="name" 
                                    width={120} 
                                    stroke="#64748b"
                                    tick={{ fill: '#94a3b8', fontSize: 12 }} 
                                />
                                <Tooltip
                                    formatter={(value) => formatCurrency(value)}
                                    contentStyle={{
                                        backgroundColor: '#1e293b',
                                        border: '1px solid rgba(255, 255, 255, 0.1)',
                                        borderRadius: '12px',
                                        color: '#f1f5f9'
                                    }}
                                    labelStyle={{ color: '#94a3b8' }}
                                    itemStyle={{ color: '#f1f5f9' }}
                                />
                                <Bar dataKey="revenue" radius={[0, 8, 8, 0]}>
                                    {categoryData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                    ))}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>
        </div>
    );
}

function StatCard({ icon: Icon, label, value, color }) {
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
                </div>
                <div className="text-sm font-medium opacity-80 mb-1">{label}</div>
                <div className="text-3xl font-bold">{value}</div>
            </div>
            <div className={`absolute -right-8 -top-8 w-24 h-24 rounded-full bg-gradient-to-br ${colorMap[color].split(' ')[0]} opacity-20 blur-2xl`}></div>
        </div>
    );
}
