import { forwardRef } from 'react';
import { motion } from 'framer-motion';
import { Loader2 } from 'lucide-react';
import { cn } from '@/utils/helpers/helpers';

const variantStyles = {
  primary:
    'bg-[#0d7c5f] text-white hover:bg-[#0a5c46] focus-visible:ring-[#0d7c5f]/40 shadow-sm',
  secondary:
    'border border-[#0d7c5f] text-[#0d7c5f] bg-white hover:bg-[#e8f5f0] focus-visible:ring-[#0d7c5f]/30',
  ghost:
    'text-[#5a6b7d] hover:bg-[#f8fafb] hover:text-[#1a2b3d] focus-visible:ring-[#0d7c5f]/20',
  danger:
    'bg-red-600 text-white hover:bg-red-700 focus-visible:ring-red-500/40 shadow-sm',
};

const sizeStyles = {
  sm: 'h-8 px-3 text-xs gap-1.5 rounded-md',
  md: 'h-10 px-4 text-sm gap-2 rounded-lg',
  lg: 'h-12 px-6 text-base gap-2.5 rounded-lg',
};

const iconSizeMap = {
  sm: 14,
  md: 16,
  lg: 18,
};

const Button = forwardRef(
  (
    {
      children,
      variant = 'primary',
      size = 'md',
      loading = false,
      disabled = false,
      icon: Icon,
      iconRight: IconRight,
      className,
      type = 'button',
      ...props
    },
    ref
  ) => {
    const isDisabled = disabled || loading;
    const iconSize = iconSizeMap[size];

    return (
      <motion.button
        ref={ref}
        type={type}
        disabled={isDisabled}
        className={cn(
          'inline-flex items-center justify-center font-medium transition-all duration-150',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2',
          'disabled:opacity-50 disabled:pointer-events-none cursor-pointer',
          variantStyles[variant],
          sizeStyles[size],
          className
        )}
        {...props}
      >
        {loading ? (
          <Loader2 size={iconSize} className="animate-spin shrink-0" />
        ) : Icon ? (
          <Icon size={iconSize} className="shrink-0" />
        ) : null}

        {children && <span>{children}</span>}

        {IconRight && !loading && (
          <IconRight size={iconSize} className="shrink-0" />
        )}
      </motion.button>
    );
  }
);

Button.displayName = 'Button';

export default Button;
