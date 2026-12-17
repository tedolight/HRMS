import { useState, useMemo } from 'react';

export const useFilter = (items = [], filterFn = null) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState('all');

  const filteredItems = useMemo(() => {
    if (!items || !items.length) return [];
    return items.filter((item) => {
      // Search matching
      const matchesSearch = !searchQuery.trim()
        ? true
        : JSON.stringify(item).toLowerCase().includes(searchQuery.toLowerCase());

      // Filter function matching
      const matchesFilter = filterFn
        ? filterFn(item, activeFilter)
        : activeFilter === 'all' || item.status === activeFilter || item.department === activeFilter;

      return matchesSearch && matchesFilter;
    });
  }, [items, searchQuery, activeFilter, filterFn]);

  return {
    searchQuery,
    setSearchQuery,
    activeFilter,
    setActiveFilter,
    filteredItems,
    count: filteredItems.length,
  };
};

export default useFilter;
