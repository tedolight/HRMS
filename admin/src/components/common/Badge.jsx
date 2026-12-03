import React from 'react';
import { cn } from '../../utils/helpers/helpers';

export const Badge = ({
  children,
  variant = 'default',
  className,
  dot = true,
}) => {
  const styles = {
    default: 'bg-[#edf3f6] text-[#466b82] border-[#e2edf1]',
    primary: 'bg-[#e3f5f0] text-[#0b8972] border-[#cceee5]',
    success: 'bg-[#dcfce7] text-[#15803d] border-[#bbf7d0]',
    warning: 'bg-[#fff5dd] text-[#a36b0d] border-[#fed7aa]',
    danger: 'bg-[#ffe4e6] text-[#be123c] border-[#fecdd3]',
    info: 'bg-[#eaf2f7] text-[#4b8397] border-[#d4e4ee]',
    purple: 'bg-[#f0edfb] text-[#7566ba] border-[#e2dcfa]',
  };

  const dotStyles = {
    default: 'bg-[#466b82]',
    primary: 'bg-[#0b8972]',
    success: 'bg-[#15803d]',
    warning: 'bg-[#a36b0d]',
    danger: 'bg-[#be123c]',
    info: 'bg-[#4b8397]',
    purple: 'bg-[#7566ba]',
  };

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border transition-colors',
        styles[variant] || styles.default,
        className
      )}
    >
      {dot && (
        <span
          className={cn('w-1.5 h-1.5 rounded-full', dotStyles[variant] || dotStyles.default)}
        />
      )}
      <span>{children}</span>
    </span>
  );
};

export default Badge;
