import React from 'react';
import { Search, X } from 'lucide-react';
import { cn } from '../../utils/helpers/helpers';

export const SearchBar = ({
  value = '',
  onChange,
  placeholder = 'Search by name, ID, or keywords...',
  className,
  onClear,
}) => {
  const handleClear = () => {
    if (onClear) onClear();
    else if (onChange) onChange({ target: { value: '' } });
  };

  return (
    <div className={cn('relative flex items-center w-full min-w-[220px]', className)}>
      <Search className="absolute left-3.5 w-4 h-4 text-[#8ea4b2] pointer-events-none" />
      <input
        type="text"
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className="w-full pl-10 pr-9 py-2 text-[12.5px] bg-[#f2f6fa] border border-[#e3eef2] rounded-xl text-[#092a32] placeholder-[#8ea4b2] focus:outline-none focus:ring-2 focus:ring-[#087f6d]/20 focus:border-[#087f6d] transition-all shadow-2xs"
      />
      {value && (
        <button
          onClick={handleClear}
          type="button"
          className="absolute right-3 p-0.5 rounded-full text-[#8ea4b2] hover:text-[#092a32] transition-colors"
          aria-label="Clear search input"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      )}
    </div>
  );
};

export default SearchBar;
