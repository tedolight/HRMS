import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Info, CheckCircle, AlertTriangle, XCircle, X } from 'lucide-react';
import { cn } from '@/utils/helpers/helpers';

const typeConfig = {
  info: {
    icon: Info,
    container: 'bg-blue-50 border-blue-200 text-blue-800',
    iconColor: 'text-blue-500',
  },
  success: {
    icon: CheckCircle,
    container: 'bg-[#e8f5f0] border-[#0d7c5f]/20 text-[#0a5c46]',
    iconColor: 'text-[#0d7c5f]',
  },
  warning: {
    icon: AlertTriangle,
    container: 'bg-amber-50 border-[#d4a843]/30 text-amber-800',
    iconColor: 'text-[#d4a843]',
  },
  error: {
    icon: XCircle,
    container: 'bg-red-50 border-red-200 text-red-800',
    iconColor: 'text-red-500',
  },
};

function Alert({
  type = 'info',
  title,
  children,
  dismissible = false,
  onDismiss,
  className,
  ...props
}) {
  const [visible, setVisible] = useState(true);
  const config = typeConfig[type];
  const IconComponent = config.icon;

  const handleDismiss = () => {
    setVisible(false);
    onDismiss?.();
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8, height: 0, marginBottom: 0 }}
          transition={{ duration: 0.2 }}
          role="alert"
          className={cn(
            'flex gap-3 rounded-lg border p-4',
            config.container,
            className
          )}
          {...props}
        >
          <IconComponent size={18} className={cn('shrink-0 mt-0.5', config.iconColor)} />

          <div className="flex-1 min-w-0">
            {title && (
              <p className="text-sm font-semibold mb-1">{title}</p>
            )}
            {children && (
              <div className="text-sm leading-relaxed opacity-90">
                {children}
              </div>
            )}
          </div>

          {dismissible && (
            <button
              type="button"
              onClick={handleDismiss}
              className={cn(
                'shrink-0 p-1 rounded-md transition-colors -mt-0.5 -mr-1',
                'hover:bg-black/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-current/20'
              )}
            >
              <X size={16} />
            </button>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default Alert;
