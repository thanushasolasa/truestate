import React from 'react';
import {
    Calendar,
    User,
    Tag,
    CreditCard,
    MapPin,
    ChevronUp,
    ChevronDown,
    ArrowUpDown,
    TrendingUp,
    TrendingDown
} from 'lucide-react';

const statusStyles = {
    'Completed': { 
        bg: 'bg-emerald-500/10', 
        text: 'text-emerald-400', 
        border: 'border-emerald-500/30',
        dot: 'bg-emerald-400'
    },
    'Pending': { 
        bg: 'bg-amber-500/10', 
        text: 'text-amber-400', 
        border: 'border-amber-500/30',
        dot: 'bg-amber-400'
    },
    'Cancelled': { 
        bg: 'bg-red-500/10', 
        text: 'text-red-400', 
        border: 'border-red-500/30',
        dot: 'bg-red-400'
    },
    'Returned': { 
        bg: 'bg-blue-500/10', 
        text: 'text-blue-400', 
        border: 'border-blue-500/30',
        dot: 'bg-blue-400'
    },
};

function formatCurrency(amount) {
    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        maximumFractionDigits: 0,
    }).format(amount);
}

function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
    });
}

function SortIcon({ field, currentSort }) {
    if (!currentSort || !currentSort.startsWith(field)) {
        return <ArrowUpDown className="w-4 h-4 text-slate-500" />;
    }
    return currentSort.endsWith('_desc')
        ? <ChevronDown className="w-4 h-4 text-indigo-400" />
        : <ChevronUp className="w-4 h-4 text-indigo-400" />;
}

function TableSkeleton() {
    return (
        <div className="space-y-3">
            {[...Array(10)].map((_, i) => (
                <div key={i} className="animate-pulse">
                    <div className="h-16 bg-slate-800/50 rounded-xl border border-white/5"></div>
                </div>
            ))}
        </div>
    );
}

export default function TransactionTable({
    transactions = [],
    isLoading = false,
    sortBy = 'date_desc',
    onSortChange,
    onRowClick
}) {
    const handleSort = (field) => {
        if (!onSortChange) return;

        const currentField = sortBy?.split('_')[0];
        const currentDir = sortBy?.split('_')[1];

        if (currentField === field) {
            onSortChange(`${field}_${currentDir === 'desc' ? 'asc' : 'desc'}`);
        } else {
            onSortChange(`${field}_desc`);
        }
    };

    if (isLoading) {
        return (
            <div className="rounded-2xl border border-white/5 bg-slate-800/30 backdrop-blur-sm p-6">
                <TableSkeleton />
            </div>
        );
    }

    if (!transactions || transactions.length === 0) {
        return (
            <div className="rounded-2xl border border-white/5 bg-slate-800/30 backdrop-blur-sm p-12 text-center">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-slate-700/50 mb-4">
                    <Tag className="w-8 h-8 text-slate-500" />
                </div>
                <div className="text-lg font-semibold text-slate-300 mb-2">No transactions found</div>
                <p className="text-sm text-slate-500">Try adjusting your filters or search query</p>
            </div>
        );
    }

    return (
        <div className="rounded-2xl border border-white/5 bg-slate-800/30 backdrop-blur-sm overflow-hidden">
            <div className="overflow-x-auto">
                <table className="w-full">
                    <thead>
                        <tr className="border-b border-white/5 bg-slate-800/50">
                            <th className="px-6 py-4 text-left">
                                <button
                                    onClick={() => handleSort('id')}
                                    className="flex items-center gap-2 text-xs font-semibold text-slate-400 uppercase tracking-wider hover:text-slate-200 transition-colors"
                                >
                                    ID
                                    <SortIcon field="id" currentSort={sortBy} />
                                </button>
                            </th>
                            <th className="px-6 py-4 text-left">
                                <button
                                    onClick={() => handleSort('date')}
                                    className="flex items-center gap-2 text-xs font-semibold text-slate-400 uppercase tracking-wider hover:text-slate-200 transition-colors"
                                >
                                    <Calendar className="w-3.5 h-3.5" />
                                    Date
                                    <SortIcon field="date" currentSort={sortBy} />
                                </button>
                            </th>
                            <th className="px-6 py-4 text-left">
                                <button
                                    onClick={() => handleSort('customer')}
                                    className="flex items-center gap-2 text-xs font-semibold text-slate-400 uppercase tracking-wider hover:text-slate-200 transition-colors"
                                >
                                    <User className="w-3.5 h-3.5" />
                                    Customer
                                    <SortIcon field="customer" currentSort={sortBy} />
                                </button>
                            </th>
                            <th className="px-6 py-4 text-left">
                                <span className="flex items-center gap-2 text-xs font-semibold text-slate-400 uppercase tracking-wider">
                                    <Tag className="w-3.5 h-3.5" />
                                    Category
                                </span>
                            </th>
                            <th className="px-6 py-4 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">Tags</th>
                            <th className="px-6 py-4 text-center">
                                <button
                                    onClick={() => handleSort('quantity')}
                                    className="flex items-center gap-2 mx-auto text-xs font-semibold text-slate-400 uppercase tracking-wider hover:text-slate-200 transition-colors"
                                >
                                    Qty
                                    <SortIcon field="quantity" currentSort={sortBy} />
                                </button>
                            </th>
                            <th className="px-6 py-4 text-right">
                                <button
                                    onClick={() => handleSort('amount')}
                                    className="flex items-center gap-2 ml-auto text-xs font-semibold text-slate-400 uppercase tracking-wider hover:text-slate-200 transition-colors"
                                >
                                    Amount
                                    <SortIcon field="amount" currentSort={sortBy} />
                                </button>
                            </th>
                            <th className="px-6 py-4 text-left">
                                <span className="flex items-center gap-2 text-xs font-semibold text-slate-400 uppercase tracking-wider">
                                    <CreditCard className="w-3.5 h-3.5" />
                                    Payment
                                </span>
                            </th>
                            <th className="px-6 py-4 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">Status</th>
                            <th className="px-6 py-4 text-left">
                                <span className="flex items-center gap-2 text-xs font-semibold text-slate-400 uppercase tracking-wider">
                                    <MapPin className="w-3.5 h-3.5" />
                                    Region
                                </span>
                            </th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                        {transactions.map((transaction, idx) => (
                            <tr
                                key={transaction._id || transaction.transactionID}
                                className="group hover:bg-slate-700/30 transition-all duration-200 cursor-pointer"
                                onClick={() => onRowClick && onRowClick(transaction)}
                            >
                                <td className="px-6 py-4">
                                    <span className="font-mono text-sm font-semibold bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">
                                        #{transaction.transactionID}
                                    </span>
                                </td>
                                <td className="px-6 py-4 text-sm text-slate-400">
                                    {formatDate(transaction.date)}
                                </td>
                                <td className="px-6 py-4">
                                    <div>
                                        <div className="font-medium text-slate-200 group-hover:text-white transition-colors">
                                            {transaction.customerName}
                                        </div>
                                        <div className="text-xs text-slate-500 mt-0.5">
                                            {transaction.phone}
                                        </div>
                                    </div>
                                </td>
                                <td className="px-6 py-4">
                                    <span className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-medium bg-slate-700/50 text-slate-300 border border-white/5">
                                        {transaction.productCategory}
                                    </span>
                                </td>
                                <td className="px-6 py-4">
                                    <div className="flex flex-wrap gap-1.5 max-w-[200px]">
                                        {transaction.tags?.slice(0, 2).map((tag, i) => (
                                            <span key={i} className="inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                                                {tag}
                                            </span>
                                        ))}
                                        {transaction.tags?.length > 2 && (
                                            <span className="inline-flex items-center px-2 py-0.5 rounded-md text-xs text-slate-500">
                                                +{transaction.tags.length - 2}
                                            </span>
                                        )}
                                    </div>
                                </td>
                                <td className="px-6 py-4 text-center">
                                    <span className="font-mono text-sm font-medium text-slate-300">
                                        {transaction.quantity}
                                    </span>
                                </td>
                                <td className="px-6 py-4 text-right">
                                    <span className="font-mono text-sm font-bold text-slate-100">
                                        {formatCurrency(transaction.finalAmount || transaction.amount)}
                                    </span>
                                </td>
                                <td className="px-6 py-4 text-sm text-slate-400">
                                    {transaction.paymentMethod}
                                </td>
                                <td className="px-6 py-4">
                                    <div className="flex items-center gap-2">
                                        <span className={`w-2 h-2 rounded-full ${statusStyles[transaction.status]?.dot || 'bg-slate-500'}`}></span>
                                        <span className={`text-xs font-medium px-2 py-1 rounded-lg border ${statusStyles[transaction.status]?.bg || ''} ${statusStyles[transaction.status]?.text || 'text-slate-400'} ${statusStyles[transaction.status]?.border || 'border-slate-500/30'}`}>
                                            {transaction.status}
                                        </span>
                                    </div>
                                </td>
                                <td className="px-6 py-4 text-sm text-slate-400">
                                    {transaction.region}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
