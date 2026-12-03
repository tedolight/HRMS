import { Fragment } from 'react';
import { Dialog, DialogPanel, DialogTitle, Transition, TransitionChild } from '@headlessui/react';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';
import { cn } from '@/utils/helpers/helpers';

const sizeStyles = {
  sm: 'max-w-md',
  md: 'max-w-lg',
  lg: 'max-w-2xl',
  xl: 'max-w-4xl',
};

function Modal({
  open = false,
  onClose,
  children,
  size = 'md',
  className,
}) {
  return (
    <AnimatePresence>
      {open && (
        <Dialog
          static
          as={motion.div}
          open={open}
          onClose={onClose}
          className="relative z-50"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 bg-[#0f2b3c]/60 backdrop-blur-sm"
            aria-hidden="true"
          />

          {/* Panel container */}
          <div className="fixed inset-0 flex items-center justify-center p-4 overflow-y-auto">
            <DialogPanel
              as={motion.div}
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              transition={{ type: 'spring', stiffness: 350, damping: 25 }}
              className={cn(
                'w-full bg-white rounded-2xl shadow-2xl relative',
                sizeStyles[size],
                className
              )}
            >
              {children}
            </DialogPanel>
          </div>
        </Dialog>
      )}
    </AnimatePresence>
  );
}

function ModalHeader({ children, onClose, className, ...props }) {
  return (
    <div
      className={cn(
        'flex items-center justify-between px-6 pt-6 pb-4 border-b border-[#e2e8f0]',
        className
      )}
      {...props}
    >
      <div className="flex-1">{children}</div>
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          className={cn(
            'ml-4 p-1.5 rounded-lg text-[#5a6b7d] transition-colors',
            'hover:bg-gray-100 hover:text-[#1a2b3d]',
            'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0d7c5f]/40'
          )}
        >
          <X size={18} />
        </button>
      )}
    </div>
  );
}

function ModalTitle({ children, className, ...props }) {
  return (
    <DialogTitle
      className={cn('text-lg font-semibold text-[#1a2b3d]', className)}
      {...props}
    >
      {children}
    </DialogTitle>
  );
}

function ModalBody({ children, className, ...props }) {
  return (
    <div className={cn('px-6 py-5', className)} {...props}>
      {children}
    </div>
  );
}

function ModalFooter({ children, className, ...props }) {
  return (
    <div
      className={cn(
        'flex items-center justify-end gap-3 px-6 pb-6 pt-4 border-t border-[#e2e8f0]',
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

Modal.Header = ModalHeader;
Modal.Title = ModalTitle;
Modal.Body = ModalBody;
Modal.Footer = ModalFooter;

export default Modal;
