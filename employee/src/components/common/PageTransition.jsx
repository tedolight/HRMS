import { motion } from 'framer-motion';

export const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.07,
      delayChildren: 0.05,
    },
  },
};

export const itemVariants = {
  hidden: { opacity: 0, y: 14 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.35, ease: [0.25, 0.1, 0.25, 1] },
  },
};

export const cardHover = {
  whileHover: { y: -3, transition: { duration: 0.2 } },
};

/** Wraps a page root with a staggered entrance animation. */
export function PageContainer({ children, className = '' }) {
  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className={className}
    >
      {children}
    </motion.div>
  );
}

/** Wraps a card / section with a staggered item entrance + hover lift. */
export function PageItem({ children, className = '', hover = false }) {
  return (
    <motion.div
      variants={itemVariants}
      whileHover={hover ? { y: -3, transition: { duration: 0.2 } } : undefined}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export default PageContainer;
