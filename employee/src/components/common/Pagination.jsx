import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export default function Pagination({ currentPage = 1, totalPages = 1, onPageChange }) {
  return (
    <div className="flex items-center justify-between p-4 border-t border-[#dbebe3] text-xs text-[#7c988e]">
      <span>Page {currentPage} of {totalPages}</span>
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          disabled={currentPage <= 1}
          onClick={() => onPageChange?.(currentPage - 1)}
          className="p-1.5 border border-[#dbebe3] rounded-lg disabled:opacity-40 hover:bg-[#f8fbfc]"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
        <button
          type="button"
          disabled={currentPage >= totalPages}
          onClick={() => onPageChange?.(currentPage + 1)}
          className="p-1.5 border border-[#dbebe3] rounded-lg disabled:opacity-40 hover:bg-[#f8fbfc]"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}

