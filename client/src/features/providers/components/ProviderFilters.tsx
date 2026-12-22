import { MapPin, Search } from 'lucide-react';
import type { FormEvent } from 'react';
import { Button, Card, Input, Select } from '../../../components/ui';
import type { ServiceCategory } from '../../../types/category.types';
import type { ProviderSearchFilters } from '../../../types/provider.types';

export interface ProviderFiltersProps {
  categories: ServiceCategory[];
  filters: ProviderSearchFilters;
  onChange: (next: ProviderSearchFilters) => void;
  onSubmit: () => void;
  onReset: () => void;
  isLoading?: boolean;
}

export function ProviderFilters({
  categories,
  filters,
  onChange,
  onSubmit,
  onReset,
  isLoading = false,
}: ProviderFiltersProps) {
  const handleFormSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onSubmit();
  };

  return (
    <Card className="p-5 sm:p-6">
      <form
        onSubmit={handleFormSubmit}
        className="grid grid-cols-1 gap-4 md:grid-cols-12"
      >
        <div className="md:col-span-3">
          <Select
            label="Category"
            name="category"
            tone="tonal"
            placeholder="All categories"
            value={filters.category ?? ''}
            onChange={(e) => onChange({ ...filters, category: e.target.value })}
            options={categories.map((cat) => ({
              value: cat.slug,
              label: cat.name,
            }))}
          />
        </div>

        <div className="md:col-span-3">
          <Input
            label="Service Area"
            name="area"
            tone="obsidian"
            placeholder="e.g., DHA, Gulberg, Clifton"
            helperText="Partial area names supported."
            leftIcon={<MapPin className="h-4 w-4" />}
            value={filters.area ?? ''}
            onChange={(e) => onChange({ ...filters, area: e.target.value })}
          />
        </div>

        <div className="md:col-span-3">
          <Input
            label="Keyword"
            name="q"
            tone="obsidian"
            placeholder="e.g., pipe repair, wiring"
            leftIcon={<Search className="h-4 w-4" />}
            value={filters.q ?? ''}
            onChange={(e) => onChange({ ...filters, q: e.target.value })}
          />
        </div>

        <div className="flex items-start gap-2 md:col-span-3 md:pt-[22px]">
          <Button type="submit" variant="volt" className="flex-1" isLoading={isLoading}>
            <Search className="h-4 w-4" aria-hidden="true" />
            Search
          </Button>
          <Button
            type="button"
            variant="secondary"
            onClick={onReset}
            disabled={isLoading}
          >
            Reset
          </Button>
        </div>
      </form>
    </Card>
  );
}
