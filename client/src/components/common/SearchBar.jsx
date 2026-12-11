import { useState, useEffect, useRef, useCallback } from 'react';
import { Search, X } from 'lucide-react';
import { cn } from '@/utils/helpers/helpers';

function SearchBar({
  value: controlledValue,
  onChange,
  placeholder = 'Search...',
  debounceMs = 300,
  className,
  inputClassName,
  autoFocus = false,
  ...props
}) {
  const [internalValue, setInternalValue] = useState(controlledValue ?? '');
  const debounceRef = useRef(null);
  const inputRef = useRef(null);

  // Sync with controlled value
  useEffect(() => {
    if (controlledValue !== undefined) {
      setInternalValue(controlledValue);
    }
  }, [controlledValue]);

  const debouncedOnChange = useCallback(
    (val) => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
      }
      debounceRef.current = setTimeout(() => {
        onChange?.(val);
      }, debounceMs);
    },
    [onChange, debounceMs]
  );

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
      }
    };
  }, []);

  const handleChange = (e) => {
    const val = e.target.value;
    setInternalValue(val);
    debouncedOnChange(val);
  };

  const handleClear = () => {
    setInternalValue('');
    onChange?.('');
    inputRef.current?.focus();
  };

  return (
    <div className={cn('relative', className)} {...props}>
      <Search
        size={18}
        className="absolute left-3 top-1/2 -translate-y-1/2 text-[#5a6b7d] pointer-events-none"
      />

      <input
        ref={inputRef}
        type="text"
        value={internalValue}
        onChange={handleChange}
        placeholder={placeholder}
        autoFocus={autoFocus}
        className={cn(
          'w-full h-10 pl-10 pr-9 text-sm rounded-lg',
          'bg-white border border-[#e2e8f0] text-[#1a2b3d] placeholder:text-[#5a6b7d]/60',
          'transition-colors duration-150',
          'hover:border-[#0d7c5f]/30',
          'focus:outline-none focus:ring-2 focus:ring-[#0d7c5f]/20 focus:border-[#0d7c5f]',
          inputClassName
        )}
      />

      {internalValue && (
        <button
          type="button"
          onClick={handleClear}
          className={cn(
            'absolute right-2 top-1/2 -translate-y-1/2 p-1 rounded-md',
            'text-[#5a6b7d] hover:text-[#1a2b3d] hover:bg-gray-100',
            'transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0d7c5f]/40'
          )}
        >
          <X size={14} />
        </button>
      )}
    </div>
  );
}

export default SearchBar;
