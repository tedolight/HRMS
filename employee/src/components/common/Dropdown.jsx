import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown } from 'lucide-react';

export default function Dropdown({ label, options = [], onSelect, selectedValue }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const handleOutside = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  return (
    <div className="relative inline-block text-left text-xs" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="px-3 py-1.5 border border-[#dbebe3] bg-white rounded-lg flex items-center gap-1.5 font-semibold text-[#0a4738] hover:bg-[#f8fbfc]"
      >
        <span>{selectedValue || label}</span>
        <ChevronDown className="w-3.5 h-3.5 text-[#879eab]" />
      </button>

      {open && (
        <div className="absolute right-0 mt-1.5 w-44 bg-white border border-[#dbebe3] rounded-xl shadow-lg z-50 py-1 overflow-hidden">
          {options.map((opt, i) => (
            <button
              key={i}
              type="button"
              onClick={() => {
                onSelect?.(opt.value || opt);
                setOpen(false);
              }}
              className="w-full text-left px-3.5 py-2 hover:bg-[#f4faf7] text-[#0a4738] text-xs font-medium cursor-pointer"
            >
              {opt.label || opt}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

