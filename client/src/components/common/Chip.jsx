import { X } from 'lucide-react';
import { cn } from '@/utils/helpers/helpers';

function Chip({
  children,
  active = false,
  onClick,
  onRemove,
  icon: Icon,
  disabled = false,
  className,
  ...props
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-medium',
        'transition-all duration-150 cursor-pointer border',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0d7c5f]/40 focus-visible:ring-offset-1',
        'disabled:opacity-50 disabled:pointer-events-none',
        active
          ? 'bg-[#0d7c5f] text-white border-[#0d7c5f] shadow-sm'
          : 'bg-white text-[#5a6b7d] border-[#e2e8f0] hover:border-[#0d7c5f]/40 hover:text-[#0d7c5f] hover:bg-[#e8f5f0]',
        className
      )}
      {...props}
    >
      {Icon && <Icon size={14} className="shrink-0" />}
      <span>{children}</span>
      {onRemove && (
        <span
          role="button"
          tabIndex={-1}
          onClick={(e) => {
            e.stopPropagation();
            onRemove();
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.stopPropagation();
              onRemove();
            }
          }}
          className={cn(
            'ml-0.5 rounded-full p-0.5 transition-colors',
            active
              ? 'hover:bg-white/20'
              : 'hover:bg-gray-200'
          )}
        >
          <X size={12} />
        </span>
      )}
    </button>
  );
}

export default Chip;
