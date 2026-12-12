import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Card, CategoryIcon } from '../../../components/ui';
import type { ServiceCategory } from '../../../types/category.types';

export interface CategoryCardProps {
  category: ServiceCategory;
}

export function CategoryCard({ category }: CategoryCardProps) {
  return (
    <Link
      to={`/providers?category=${encodeURIComponent(category.slug)}`}
      className="group block h-full min-h-[44px] focus-visible:outline-none"
    >
      <Card
        interactive
        className="flex h-full flex-col items-start justify-between gap-4 p-4 group-focus-visible:ring-2 group-focus-visible:ring-white group-focus-visible:ring-offset-2 group-focus-visible:ring-offset-[#0C0C0C]"
      >
        <div className="flex w-full items-center justify-between gap-2">
          <CategoryIcon
            category={category.slug || category.name}
            size="md"
            className="transition-all duration-300 ease-[cubic-bezier(0.19,1,0.22,1)] group-hover:scale-105 group-hover:bg-[#FFFFFF] group-hover:text-[#000000] group-hover:ring-white motion-reduce:transform-none"
          />
          <ArrowRight
            className="h-4 w-4 text-[#9A9A9A] transition-transform duration-300 ease-[cubic-bezier(0.19,1,0.22,1)] group-hover:translate-x-1 group-hover:text-[#FFFFFF] motion-reduce:transform-none"
            aria-hidden="true"
          />
        </div>
        <div className="w-full min-w-0 space-y-1.5">
          <div aria-hidden="true" className="editorial-divider-line mb-2.5" />
          <h3 className="font-display text-base font-medium tracking-[-0.03em] text-[#FFFFFF]">
            {category.name}
          </h3>
          <p className="line-clamp-2 text-xs leading-relaxed text-[#9A9A9A] group-hover:text-[#D8D8D8]">
            {category.description}
          </p>
        </div>
      </Card>
    </Link>
  );
}
