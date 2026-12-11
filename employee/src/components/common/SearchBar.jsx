import React from 'react';
import { Search } from 'lucide-react';

export default function SearchBar({ value, onChange, placeholder = 'Search...' }) {
  return (
    <div className="relative flex items-center">
      <Search className="w-4 h-4 text-[#879eab] absolute left-3 pointer-events-none" />
      <input
        type="text"
        value={value}
        onChange={(e) => onChange?.(e.target.value)}
        placeholder={placeholder}
        className="w-full pl-9 pr-4 py-2 text-xs bg-[#f8fbfc] border border-[#dbebe3] rounded-lg text-[#0a4738] placeholder-[#879eab] focus:outline-none focus:border-[#0d6b52] focus:bg-white"
      />
    </div>
  );
}

