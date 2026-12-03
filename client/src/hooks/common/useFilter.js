import { useState, useMemo, useCallback } from 'react';

export function useFilter(defaultCategory = 'All') {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState(defaultCategory);

  const resetFilters = useCallback(() => {
    setQuery('');
    setCategory(defaultCategory);
  }, [defaultCategory]);

  const filteredItems = useCallback(
    (items, filterFn) => {
      if (!items || !Array.isArray(items)) return [];
      return items.filter((item) => filterFn(item, { query, category }));
    },
    [query, category]
  );

  return {
    query,
    category,
    setQuery,
    setCategory,
    resetFilters,
    filteredItems,
  };
}
