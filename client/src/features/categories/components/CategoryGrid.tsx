import { motion, useReducedMotion } from 'framer-motion';
import { editorialContainerVariants, editorialItemVariants } from '../../../lib/motion';
import type { ServiceCategory } from '../../../types/category.types';
import { CategoryCard } from './CategoryCard';

export interface CategoryGridProps {
  categories: ServiceCategory[];
}

export function CategoryGrid({ categories }: CategoryGridProps) {
  const prefersReducedMotion = useReducedMotion();

  if (categories.length === 0) {
    return null;
  }

  return (
    <motion.div
      variants={prefersReducedMotion ? undefined : editorialContainerVariants}
      initial={prefersReducedMotion ? false : 'hidden'}
      animate="visible"
      className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-6"
    >
      {categories.map((category) => (
        <motion.div
          key={category.id}
          variants={prefersReducedMotion ? undefined : editorialItemVariants}
          className="h-full"
        >
          <CategoryCard category={category} />
        </motion.div>
      ))}
    </motion.div>
  );
}
