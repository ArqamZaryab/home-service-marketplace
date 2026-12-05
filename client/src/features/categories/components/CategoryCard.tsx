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
        className="flex h-full flex-col items-start justify-between gap-3 p-4 group-focus-visible:ring-2 group-focus-visible:ring-[#1B365D] group-focus-visible:ring-offset-2"
      >
        <div className="flex w-full items-center justify-between gap-2">
          <CategoryIcon
            category={category.slug || category.name}
            size="md"
            className="transition-colors duration-200 group-hover:bg-[#1B365D] group-hover:text-white group-hover:ring-[#1B365D]"
          />
          <ArrowRight
            className="h-4 w-4 text-[#475569] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-[#1B365D]"
            aria-hidden="true"
          />
        </div>
        <div className="min-w-0">
          <h3 className="text-sm font-bold text-[#0F172A]">{category.name}</h3>
          <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#475569]">
            {category.description}
          </p>
        </div>
      </Card>
    </Link>
  );
}
