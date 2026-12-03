import { Disclosure, DisclosureButton, DisclosurePanel } from '@headlessui/react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import { cn } from '@/utils/helpers/helpers';

function Accordion({ children, className, ...props }) {
  return (
    <div
      className={cn('divide-y divide-[#e2e8f0] rounded-xl border border-[#e2e8f0] overflow-hidden bg-white', className)}
      {...props}
    >
      {children}
    </div>
  );
}

function AccordionItem({
  title,
  children,
  defaultOpen = false,
  icon: Icon,
  className,
}) {
  return (
    <Disclosure defaultOpen={defaultOpen}>
      {({ open }) => (
        <div className={cn('transition-colors', open && 'bg-[#e8f5f0]/30', className)}>
          <DisclosureButton
            className={cn(
              'flex w-full items-center justify-between gap-3 px-5 py-4 text-left',
              'transition-colors duration-150 cursor-pointer',
              'hover:bg-[#e8f5f0]/50',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#0d7c5f]/40'
            )}
          >
            <div className="flex items-center gap-3 flex-1 min-w-0">
              {Icon && (
                <Icon
                  size={18}
                  className={cn(
                    'shrink-0 transition-colors',
                    open ? 'text-[#0d7c5f]' : 'text-[#5a6b7d]'
                  )}
                />
              )}
              <span
                className={cn(
                  'text-sm font-medium transition-colors truncate',
                  open ? 'text-[#0d7c5f]' : 'text-[#1a2b3d]'
                )}
              >
                {title}
              </span>
            </div>

            <motion.span
              animate={{ rotate: open ? 180 : 0 }}
              transition={{ duration: 0.25, ease: 'easeInOut' }}
              className="shrink-0"
            >
              <ChevronDown
                size={16}
                className={cn(
                  'transition-colors',
                  open ? 'text-[#0d7c5f]' : 'text-[#5a6b7d]'
                )}
              />
            </motion.span>
          </DisclosureButton>

          <AnimatePresence initial={false}>
            {open && (
              <DisclosurePanel static>
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.25, ease: 'easeInOut' }}
                  className="overflow-hidden"
                >
                  <div className="px-5 pb-4 pt-1 text-sm text-[#5a6b7d] leading-relaxed">
                    {children}
                  </div>
                </motion.div>
              </DisclosurePanel>
            )}
          </AnimatePresence>
        </div>
      )}
    </Disclosure>
  );
}

Accordion.Item = AccordionItem;

export default Accordion;
