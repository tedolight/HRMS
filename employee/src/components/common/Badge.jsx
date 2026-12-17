import React from 'react';

export default function Badge({ children, variant = 'default', className = '' }) {
  const styles = {
    default: 'bg-[#eaf2f7] text-[#4b8397]',
    success: 'bg-[#e6f7f1] text-[#0d6b52]',
    warning: 'bg-[#fff5dd] text-[#a36b0d]',
    danger: 'bg-[#fee2e2] text-[#b91c1c]',
  };

  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10.5px] font-bold ${styles[variant] || styles.default} ${className}`}>
      {children}
    </span>
  );
}

