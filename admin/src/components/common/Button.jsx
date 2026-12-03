import React from 'react';
import { motion } from 'framer-motion';

export function Button({
  as: Tag = 'button',
  variant = 'primary',
  size = 'default',
  className = '',
  children,
  ...props
}) {
  const base = 'inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition-all duration-150 cursor-pointer disabled:opacity-50 disabled:pointer-events-none active:scale-[0.98] select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0d6b52]/40';
  
  const sizes = {
    default: 'min-h-[42px] px-4 py-2 text-[13px]',
    sm: 'min-h-[34px] px-3 py-1.5 text-xs',
    payslip: 'min-h-[33px] px-2.5 py-1.5 text-[11px]',
    lg: 'min-h-[48px] px-5 py-2.5 text-sm',
  };

  const variants = {
    primary: 'bg-[#0d6b52] hover:bg-[#0a5742] text-white shadow-sm hover:shadow-md hover:shadow-[#0d6b52]/20 border border-transparent',
    secondary: 'bg-white hover:bg-[#e6f7f1] text-[#0d6b52] border border-[#dbebe3] hover:border-[#0d6b52]/30 shadow-xs',
    danger: 'bg-red-600 hover:bg-red-700 text-white border border-transparent shadow-xs',
    'danger-outline': 'bg-white hover:bg-red-50 text-red-600 border border-red-200',
    outline: 'bg-white hover:bg-[#e6f7f1] text-[#0d6b52] border border-[#0d6b52]',
    ghost: 'bg-transparent hover:bg-[#e6f7f1] text-[#516d63] hover:text-[#0a4738]',
  };

  return (
    <Tag
      className={`${base} ${sizes[size] || sizes.default} ${variants[variant] || variants.primary} ${className}`}
      {...props}
    >
      {children}
    </Tag>
  );
}

export function IconButton({
  variant = 'default',
  className = '',
  children,
  ...props
}) {
  const variants = {
    default: 'text-[#516d63] hover:text-[#0d6b52] hover:bg-[#e6f7f1]',
    edit: 'text-[#516d63] hover:text-[#0d6b52] hover:bg-[#e6f7f1] border border-[#dbebe3]',
    delete: 'text-[#516d63] hover:text-red-600 hover:bg-red-50',
    menu: 'text-[#516d63] hover:text-[#0a4738] hover:bg-[#f4faf7]',
  };

  return (
    <button
      type="button"
      className={`inline-flex items-center justify-center p-2 rounded-xl transition-all duration-150 cursor-pointer active:scale-95 ${variants[variant] || variants.default} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

export function TextButton({
  className = '',
  children,
  ...props
}) {
  return (
    <button
      type="button"
      className={`inline-flex items-center gap-1.5 text-xs font-bold text-[#0d6b52] hover:text-[#0a5742] hover:underline bg-transparent border-0 cursor-pointer p-0 transition-all duration-150 active:scale-95 ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

export default Button;
