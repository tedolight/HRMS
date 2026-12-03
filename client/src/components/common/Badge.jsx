import { cn } from '@/utils/helpers/helpers';

const variantStyles = {
  success:
    'bg-[#e8f5f0] text-[#0a5c46] ring-[#0d7c5f]/20',
  warning:
    'bg-amber-50 text-amber-700 ring-[#d4a843]/20',
  info:
    'bg-blue-50 text-blue-700 ring-blue-500/20',
  danger:
    'bg-red-50 text-red-700 ring-red-500/20',
  default:
    'bg-gray-100 text-[#5a6b7d] ring-gray-300/30',
};

const sizeStyles = {
  sm: 'text-[10px] px-1.5 py-0.5',
  md: 'text-xs px-2.5 py-1',
  lg: 'text-sm px-3 py-1.5',
};

function Badge({
  children,
  variant = 'default',
  size = 'md',
  dot = false,
  className,
  ...props
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center font-medium rounded-full ring-1 ring-inset whitespace-nowrap',
        variantStyles[variant],
        sizeStyles[size],
        className
      )}
      {...props}
    >
      {dot && (
        <span
          className={cn(
            'w-1.5 h-1.5 rounded-full mr-1.5 shrink-0',
            variant === 'success' && 'bg-[#0d7c5f]',
            variant === 'warning' && 'bg-[#d4a843]',
            variant === 'info' && 'bg-blue-500',
            variant === 'danger' && 'bg-red-500',
            variant === 'default' && 'bg-gray-400'
          )}
        />
      )}
      {children}
    </span>
  );
}

export default Badge;
