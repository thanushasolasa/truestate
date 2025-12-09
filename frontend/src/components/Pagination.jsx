import React from 'react';
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-react';

export default function Pagination({
    page = 1,
    totalPages = 1,
    totalCount = 0,
    limit = 20,
    onPageChange
}) {
    const startItem = (page - 1) * limit + 1;
    const endItem = Math.min(page * limit, totalCount);

    const getPageNumbers = () => {
        const pages = [];
        const maxVisible = 5;

        if (totalPages <= maxVisible) {
            for (let i = 1; i <= totalPages; i++) {
                pages.push(i);
            }
        } else {
            if (page <= 3) {
                pages.push(1, 2, 3, 4, '...', totalPages);
            } else if (page >= totalPages - 2) {
                pages.push(1, '...', totalPages - 3, totalPages - 2, totalPages - 1, totalPages);
            } else {
                pages.push(1, '...', page - 1, page, page + 1, '...', totalPages);
            }
        }

        return pages;
    };

    return (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 px-6 py-4 rounded-2xl border border-white/5 bg-slate-800/30 backdrop-blur-sm">
            {/* Info */}
            <div className="text-sm text-slate-400">
                Showing <span className="font-semibold text-slate-200">{startItem.toLocaleString()}</span> to{' '}
                <span className="font-semibold text-slate-200">{endItem.toLocaleString()}</span> of{' '}
                <span className="font-semibold text-slate-200">{totalCount.toLocaleString()}</span> results
            </div>

            {/* Navigation */}
            <div className="flex items-center gap-1">
                <button
                    onClick={() => onPageChange(Math.max(1, page - 5))}
                    disabled={page <= 1}
                    className="p-2 rounded-lg transition-all duration-200 disabled:opacity-30 disabled:cursor-not-allowed hover:bg-white/5 text-slate-300"
                    title="Back 5 pages"
                >
                    <ChevronsLeft className="w-4 h-4" />
                </button>

                <button
                    onClick={() => onPageChange(page - 1)}
                    disabled={page === 1}
                    className="p-2 rounded-lg transition-all duration-200 disabled:opacity-30 disabled:cursor-not-allowed hover:bg-white/5 text-slate-300"
                    title="Previous page"
                >
                    <ChevronLeft className="w-4 h-4" />
                </button>

                <div className="flex items-center gap-1 mx-2">
                    {getPageNumbers().map((pageNum, idx) =>
                        pageNum === '...' ? (
                            <span key={`ellipsis-${idx}`} className="px-2 text-slate-500">...</span>
                        ) : (
                            <button
                                key={pageNum}
                                onClick={() => onPageChange(pageNum)}
                                className={`
                                    min-w-[40px] h-9 rounded-lg text-sm font-medium transition-all duration-200
                                    ${
                                        page === pageNum
                                            ? 'bg-gradient-to-r from-indigo-500 to-purple-500 text-white shadow-lg shadow-indigo-500/25'
                                            : 'text-slate-300 hover:bg-white/5'
                                    }
                                `}
                            >
                                {pageNum}
                            </button>
                        )
                    )}
                </div>

                <button
                    onClick={() => onPageChange(page + 1)}
                    disabled={page === totalPages}
                    className="p-2 rounded-lg transition-all duration-200 disabled:opacity-30 disabled:cursor-not-allowed hover:bg-white/5 text-slate-300"
                    title="Next page"
                >
                    <ChevronRight className="w-4 h-4" />
                </button>

                <button
                    onClick={() => onPageChange(Math.min(totalPages, page + 5))}
                    disabled={page >= totalPages}
                    className="p-2 rounded-lg transition-all duration-200 disabled:opacity-30 disabled:cursor-not-allowed hover:bg-white/5 text-slate-300"
                    title="Forward 5 pages"
                >
                    <ChevronsRight className="w-4 h-4" />
                </button>
            </div>
        </div>
    );
}
