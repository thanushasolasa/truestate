import React, { useState, useCallback } from 'react';
import { Search, X } from 'lucide-react';

export default function SearchBar({ value = '', onChange, placeholder = 'Search...' }) {
    const [localValue, setLocalValue] = useState(value);

    const debounce = useCallback((fn, delay) => {
        let timeoutId;
        return (...args) => {
            clearTimeout(timeoutId);
            timeoutId = setTimeout(() => fn(...args), delay);
        };
    }, []);

    const debouncedOnChange = useCallback(
        debounce((val) => {
            onChange(val);
        }, 300),
        [onChange]
    );

    const handleChange = (e) => {
        const val = e.target.value;
        setLocalValue(val);
        debouncedOnChange(val);
    };

    const handleClear = () => {
        setLocalValue('');
        onChange('');
    };

    return (
        <div className="relative group">
            <div className="absolute inset-0 bg-gradient-to-r from-indigo-500/20 to-purple-500/20 rounded-xl blur opacity-0 group-hover:opacity-100 transition-opacity"></div>
            <div className="relative flex items-center">
                <div className="absolute left-4 z-10">
                    <Search className="w-5 h-5 text-slate-400 group-focus-within:text-indigo-400 transition-colors" />
                </div>
                <input
                    type="text"
                    value={localValue}
                    onChange={handleChange}
                    placeholder={placeholder}
                    className="w-full pl-12 pr-12 py-3 bg-slate-800/50 backdrop-blur-sm border border-white/10 rounded-xl text-slate-100 placeholder-slate-500 text-sm transition-all duration-200 focus:outline-none focus:border-indigo-500/50 focus:ring-2 focus:ring-indigo-500/20 hover:border-white/20"
                />
                {localValue && (
                    <button
                        onClick={handleClear}
                        className="absolute right-4 z-10 p-1 rounded-lg hover:bg-white/10 text-slate-400 hover:text-slate-200 transition-colors"
                    >
                        <X className="w-4 h-4" />
                    </button>
                )}
            </div>
        </div>
    );
}
