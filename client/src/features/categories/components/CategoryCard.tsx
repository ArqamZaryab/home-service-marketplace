import {
  ArrowRight,
  Droplets,
  Hammer,
  Paintbrush,
  Sparkles,
  Wrench,
  Zap,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import type { ServiceCategory } from '../../../types/category.types';

export interface CategoryCardProps {
  category: ServiceCategory;
}

const CATEGORY_ICONS: Record<string, typeof Wrench> = {
  plumbing: Droplets,
  'electrical-work': Zap,
  carpentry: Hammer,
  painting: Paintbrush,
  cleaning: Sparkles,
  repairs: Wrench,
};

export function CategoryCard({ category }: CategoryCardProps) {
  const Icon = CATEGORY_ICONS[category.slug] ?? Wrench;

  return (
    <Link
      to={`/providers?category=${encodeURIComponent(category.slug)}`}
      className="group flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-5 shadow-sm shadow-slate-900/[0.03] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#10B981] hover:shadow-md hover:shadow-emerald-950/[0.06]"
    >
      <div>
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#D1FAE5]/85 text-[#064E3B] transition-colors duration-200 group-hover:bg-[#047857] group-hover:text-white">
            <Icon className="h-5 w-5" aria-hidden="true" />
          </span>
          <ArrowRight
            className="h-4 w-4 text-slate-400 transition-all duration-200 group-hover:translate-x-0.5 group-hover:text-[#047857]"
            aria-hidden="true"
          />
        </div>
        <h3 className="mt-4 text-base font-bold text-[#0F172A]">{category.name}</h3>
        <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
          {category.description}
        </p>
      </div>
    </Link>
  );
}
