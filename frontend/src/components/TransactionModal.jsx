import React, { useEffect } from 'react';
import { X, User, ShoppingBag, CreditCard, Truck, MapPin, Calendar, Tag, TrendingUp } from 'lucide-react';

export default function TransactionModal({ transaction, onClose }) {
    useEffect(() => {
        document.body.style.overflow = 'hidden';
        return () => {
            document.body.style.overflow = '';
        };
    }, []);

    useEffect(() => {
        const handleEscape = (e) => {
            if (e.key === 'Escape') onClose();
        };
        document.addEventListener('keydown', handleEscape);
        return () => document.removeEventListener('keydown', handleEscape);
    }, [onClose]);

    if (!transaction) return null;

    const formatDate = (date) => {
        return new Date(date).toLocaleDateString('en-IN', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    };

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
        }).format(amount);
    };

    const statusColors = {
        'Completed': 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30',
        'Pending': 'bg-amber-500/10 text-amber-400 border-amber-500/30',
        'Cancelled': 'bg-red-500/10 text-red-400 border-red-500/30',
        'Returned': 'bg-blue-500/10 text-blue-400 border-blue-500/30',
    };

    return (
        <div
            className="fixed inset-0 z-[90] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in"
            onClick={onClose}
        >
            <div
                className="bg-slate-900 border border-white/10 rounded-2xl shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-hidden animate-scale-up"
                onClick={(e) => e.stopPropagation()}
            >
                {/* Header */}
                <div className="relative overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-r from-indigo-500/20 to-purple-500/20"></div>
                    <div className="relative flex items-center justify-between p-6 border-b border-white/10">
                        <div>
                            <h2 className="text-2xl font-bold text-slate-100 mb-1">
                                Transaction #{transaction.transactionID}
                            </h2>
                            <p className="text-sm text-slate-400 flex items-center gap-2">
                                <Calendar className="w-4 h-4" />
                                {formatDate(transaction.date)}
                            </p>
                        </div>
                        <button
                            onClick={onClose}
                            className="p-2 rounded-lg hover:bg-white/10 text-slate-400 hover:text-slate-200 transition-colors"
                        >
                            <X className="w-5 h-5" />
                        </button>
                    </div>
                </div>

                {/* Content */}
                <div className="p-6 overflow-y-auto max-h-[calc(90vh-180px)] space-y-6">
                    {/* Status & Amount Header */}
                    <div className="flex items-center justify-between p-4 rounded-xl bg-gradient-to-r from-slate-800/50 to-slate-800/30 border border-white/5">
                        <span className={`px-4 py-2 rounded-lg text-sm font-semibold border ${statusColors[transaction.status] || 'bg-slate-700 text-slate-300'}`}>
                            {transaction.status}
                        </span>
                        <div className="text-right">
                            <div className="text-xs text-slate-400 mb-1">Final Amount</div>
                            <div className="text-3xl font-bold bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">
                                {formatCurrency(transaction.finalAmount)}
                            </div>
                        </div>
                    </div>

                    {/* Customer Section */}
                    <div className="space-y-3">
                        <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-400 uppercase tracking-wider">
                            <User className="w-4 h-4 text-indigo-400" /> Customer Details
                        </h3>
                        <div className="grid grid-cols-2 gap-4 p-4 rounded-xl bg-slate-800/30 border border-white/5">
                            <InfoRow label="Name" value={transaction.customerName} />
                            <InfoRow label="Customer ID" value={transaction.customerID} />
                            <InfoRow label="Phone" value={transaction.phone} />
                            <InfoRow label="Gender" value={transaction.gender} />
                            <InfoRow label="Age" value={transaction.age} />
                            <InfoRow label="Region" value={transaction.region} />
                            <InfoRow label="Type" value={transaction.customerType} />
                        </div>
                    </div>

                    {/* Product Section */}
                    <div className="space-y-3">
                        <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-400 uppercase tracking-wider">
                            <ShoppingBag className="w-4 h-4 text-indigo-400" /> Product Details
                        </h3>
                        <div className="grid grid-cols-2 gap-4 p-4 rounded-xl bg-slate-800/30 border border-white/5">
                            <InfoRow label="Product Name" value={transaction.productName} />
                            <InfoRow label="Product ID" value={transaction.productID} />
                            <InfoRow label="Brand" value={transaction.brand} />
                            <InfoRow label="Category" value={transaction.productCategory} />
                            <InfoRow label="Quantity" value={transaction.quantity} />
                            <InfoRow label="Price/Unit" value={formatCurrency(transaction.pricePerUnit)} />
                        </div>
                        {transaction.tags && transaction.tags.length > 0 && (
                            <div className="flex flex-wrap gap-2 mt-2">
                                {transaction.tags.map((tag, idx) => (
                                    <span key={idx} className="inline-flex items-center px-3 py-1.5 text-xs font-medium rounded-lg bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                                        <Tag className="w-3 h-3 mr-1" />
                                        {tag}
                                    </span>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Payment Section */}
                    <div className="space-y-3">
                        <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-400 uppercase tracking-wider">
                            <CreditCard className="w-4 h-4 text-indigo-400" /> Payment Details
                        </h3>
                        <div className="grid grid-cols-2 gap-4 p-4 rounded-xl bg-slate-800/30 border border-white/5">
                            <InfoRow label="Total Amount" value={formatCurrency(transaction.amount)} />
                            <InfoRow label="Discount" value={`${transaction.discountPercentage}%`} />
                            <InfoRow label="Final Amount" value={formatCurrency(transaction.finalAmount)} />
                            <InfoRow label="Payment Method" value={transaction.paymentMethod} />
                        </div>
                    </div>

                    {/* Delivery Section */}
                    <div className="space-y-3">
                        <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-400 uppercase tracking-wider">
                            <Truck className="w-4 h-4 text-indigo-400" /> Delivery Details
                        </h3>
                        <div className="grid grid-cols-2 gap-4 p-4 rounded-xl bg-slate-800/30 border border-white/5">
                            <InfoRow label="Delivery Type" value={transaction.deliveryType} />
                            <InfoRow label="Store Location" value={transaction.storeLocation} />
                            <InfoRow label="Store ID" value={transaction.storeID} />
                            <InfoRow label="Employee" value={transaction.employeeName} />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

function InfoRow({ label, value }) {
    return (
        <div>
            <div className="text-xs text-slate-500 mb-1">{label}</div>
            <div className="text-sm text-slate-200 font-medium">{value || '—'}</div>
        </div>
    );
}
