import React from 'react';
import SearchBar from './SearchBar';
import { cn } from '../../utils/helpers/helpers';

export const FilterBar = ({
  searchQuery,
  onSearchChange,
  searchPlaceholder,
  filters = [],
  activeFilter,
  onFilterChange,
  actions,
  className,
}) => {
  return (
    <div className={cn('flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3.5 mb-6', className)}>
      <div className="flex flex-1 flex-col sm:flex-row items-center gap-3">
        <SearchBar
          value={searchQuery}
          onChange={onSearchChange}
          placeholder={searchPlaceholder}
          className="max-w-md"
        />

        {filters.length > 0 && (
          <div className="flex items-center gap-1.5 w-full sm:w-auto overflow-x-auto custom-scrollbar">
            {filters.map((filter) => (
              <button
                key={filter.id}
                onClick={() => onFilterChange(filter.id)}
                className={cn(
                  'px-3 py-1.5 text-xs font-semibold rounded-lg border transition-all whitespace-nowrap',
                  activeFilter === filter.id
                    ? 'bg-[#087f6d] text-white border-[#087f6d] shadow-2xs'
                    : 'bg-white text-[#466b82] border-[#e3eef2] hover:bg-[#f2f6fa] hover:text-[#092a32]'
                )}
              >
                {filter.label}
                {filter.count !== undefined && (
                  <span className="ml-1.5 opacity-80 font-normal">({filter.count})</span>
                )}
              </button>
            ))}
          </div>
        )}
      </div>

      {actions && <div className="flex items-center gap-2.5 self-end lg:self-auto">{actions}</div>}
    </div>
  );
};

export default FilterBar;
