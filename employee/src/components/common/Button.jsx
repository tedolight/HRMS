import React from 'react';

export default function Button({ children, variant = 'primary', className = '', ...props }) {
  const styles = {
    primary: 'bg-[#0d6b52] hover:bg-[#0a5742] text-white shadow-sm hover:shadow-md hover:shadow-[#0d6b52]/20 border border-transparent',
    secondary: 'border border-[#dbebe3] bg-white hover:bg-[#e6f7f1] text-[#0d6b52] hover:border-[#0d6b52]/30 shadow-xs',
    danger: 'bg-red-600 hover:bg-red-700 text-white shadow-xs',
  };

  return (
    <button
      className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all duration-150 flex items-center justify-center gap-2 cursor-pointer active:scale-95 disabled:opacity-50 disabled:pointer-events-none select-none ${styles[variant] || styles.primary} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
