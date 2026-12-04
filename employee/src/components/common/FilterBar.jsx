import React from 'react';
import { Filter } from 'lucide-react';

export default function FilterBar({ children, title = 'Filter' }) {
  return (
    <div className="flex flex-wrap items-center gap-3 p-3 bg-white border border-[#dbebe3] rounded-xl text-xs text-[#7c988e]">
      <span className="flex items-center gap-1.5 font-semibold text-[#0a4738]">
        <Filter className="w-3.5 h-3.5 text-[#0d6b52]" /> {title}:
      </span>
      {children}
    </div>
  );
}

