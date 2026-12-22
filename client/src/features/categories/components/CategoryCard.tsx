import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { EditorialMedia } from '../../../components/EditorialMedia';
import { Card, CategoryIcon } from '../../../components/ui';
import { getTradeMedia } from '../../../config/tradeMedia';
import type { ServiceCategory } from '../../../types/category.types';

export interface CategoryCardProps {
  category: ServiceCategory;
}

export function CategoryCard({ category }: CategoryCardProps) {
  const trade = getTradeMedia({ slug: category.slug, name: category.name });

  return (
    <Link
      to={`/providers?category=${encodeURIComponent(category.slug)}`}
      className="group block h-full min-h-[44px] focus-visible:outline-none"
    >
      <Card
        interactive
        className="flex h-full flex-col justify-between overflow-hidden p-0 group-focus-visible:ring-2 group-focus-visible:ring-[#E8EE26] group-focus-visible:ring-offset-2 group-focus-visible:ring-offset-[#121413]"
      >
        <EditorialMedia
          src={trade.cover}
          alt={trade.coverAlt}
          aspect="4/3"
          className="border-x-0 border-t-0"
          topOverlay={
            <span className="rounded-full border border-white/15 bg-[#121413]/85 px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.03em] text-[#E8EE26] backdrop-blur-sm">
              {trade.code}
            </span>
          }
          bottomOverlay={
            <div className="p-2.5">
              <CategoryIcon
                category={category.slug || category.name}
                size="sm"
                className="border border-white/15 bg-[#121413]/85 text-[#F4EFE6] transition-colors duration-300 group-hover:border-[#E8EE26] group-hover:bg-[#E8EE26] group-hover:text-[#121413]"
              />
            </div>
          }
        />

        <div className="flex flex-1 flex-col justify-between gap-2 p-3.5">
          <div className="min-w-0 space-y-1">
            <div className="flex items-center justify-between gap-1">
              <h3 className="truncate font-display text-base font-medium tracking-[-0.03em] text-[#F4EFE6]">
                {category.name}
              </h3>
              <ArrowRight
                className="h-3.5 w-3.5 shrink-0 text-[#A8A39A] transition-transform duration-300 ease-[cubic-bezier(0.19,1,0.22,1)] group-hover:translate-x-0.5 group-hover:text-[#E8EE26] motion-reduce:transform-none"
                aria-hidden="true"
              />
            </div>
            <p className="line-clamp-2 text-xs leading-relaxed text-[#A8A39A] group-hover:text-[#D6D2CA]">
              {category.description}
            </p>
          </div>
        </div>
      </Card>
    </Link>
  );
}
