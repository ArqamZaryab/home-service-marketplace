import { FolderPlus, Layers, Power } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Pagination } from '../../../components/Pagination';
import {
  Alert,
  Button,
  CategoryIcon,
  ConfirmModal,
  EmptyState,
  Input,
  StatusBadge,
} from '../../../components/ui';
import { getTradeMedia, handleImageError } from '../../../config/tradeMedia';
import { InteractiveRow } from '../../../lib/motion';
import type { AdminCategory, CreateAdminCategoryPayload } from '../../../services/admin.api';
import type { PaginationMeta } from '../../../types/pagination.types';

export interface CategoryManagerProps {
  categories: AdminCategory[];
  pagination?: PaginationMeta;
  onPageChange?: (page: number) => void;
  isLoading?: boolean;
  onCreateCategory: (payload: CreateAdminCategoryPayload) => Promise<void>;
  onToggleCategoryStatus: (category: AdminCategory) => Promise<void>;
}

export function CategoryManager({
  categories,
  pagination,
  onPageChange,
  isLoading = false,
  onCreateCategory,
  onToggleCategoryStatus,
}: CategoryManagerProps) {
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [description, setDescription] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState(false);

  const [pendingDeactivate, setPendingDeactivate] = useState<AdminCategory | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);

    const trimmedName = name.trim();
    const trimmedSlug = slug.trim().toLowerCase();
    const trimmedDesc = description.trim();

    if (trimmedName.length < 2) {
      setFormError('Category name must be at least 2 characters.');
      return;
    }
    if (trimmedDesc.length < 5) {
      setFormError('Category description must be at least 5 characters.');
      return;
    }

    setIsCreating(true);
    try {
      await onCreateCategory({
        name: trimmedName,
        ...(trimmedSlug ? { slug: trimmedSlug } : {}),
        description: trimmedDesc,
      });
      setName('');
      setSlug('');
      setDescription('');
    } catch (error: unknown) {
      setFormError(
        error instanceof Error ? error.message : 'Unable to create service category.'
      );
    } finally {
      setIsCreating(false);
    }
  };

  const handleToggleClick = async (category: AdminCategory) => {
    if (category.activeStatus) {
      setPendingDeactivate(category);
      return;
    }

    setUpdatingId(category.id);
    try {
      await onToggleCategoryStatus(category);
    } finally {
      setUpdatingId(null);
    }
  };

  const handleConfirmDeactivate = async () => {
    if (!pendingDeactivate) {
      return;
    }
    const target = pendingDeactivate;
    setUpdatingId(target.id);
    try {
      await onToggleCategoryStatus(target);
      setPendingDeactivate(null);
    } finally {
      setUpdatingId(null);
    }
  };

  const totalCount = pagination?.total ?? categories.length;

  return (
    <section aria-labelledby="admin-categories-heading" className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-white/10 pb-4">
        <div className="flex items-center gap-3.5">
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-[8px] border border-[#E8EE26]/35 bg-[#181B1A] text-[#E8EE26]">
            <Layers className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h2
              id="admin-categories-heading"
              className="font-display text-2xl font-medium tracking-[-0.04em] text-[#F4EFE6]"
            >
              Service Categories
            </h2>
            <p className="text-sm text-[#A8A39A]">
              Add new marketplace categories or deactivate unused ones without affecting past
              bookings.
            </p>
          </div>
        </div>
        <span className="rounded-full border border-white/15 bg-[#181B1A] px-3.5 py-1 font-mono text-[11px] uppercase tracking-[0.02em] tabular-nums text-[#D6D2CA]">
          {totalCount} total
        </span>
      </div>

      <form
        onSubmit={handleSubmit}
        className="rounded-[10px] border border-white/10 bg-[#181B1A] p-5 sm:p-6"
        noValidate
      >
        <div className="mb-4 flex items-center gap-2 font-mono text-xs font-medium uppercase tracking-[0.04em] text-[#E8EE26]">
          <FolderPlus className="h-4 w-4" aria-hidden="true" />
          <span>Add New Category</span>
        </div>

        {formError && (
          <Alert variant="error" className="mb-4">
            {formError}
          </Alert>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            label="Category Name"
            tone="obsidian"
            placeholder="e.g. HVAC & Cooling"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
          <Input
            label="URL Slug (Optional)"
            tone="obsidian"
            placeholder="e.g. hvac-cooling"
            helperText="Auto-generated from name if left blank."
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
          />
        </div>

        <div className="mt-4">
          <Input
            label="Description"
            tone="obsidian"
            placeholder="Brief description of services included in this category."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            required
          />
        </div>

        <div className="mt-5 flex justify-end">
          <Button type="submit" variant="volt" isLoading={isCreating}>
            Create Category
          </Button>
        </div>
      </form>

      {categories.length === 0 ? (
        <EmptyState
          icon={<Layers className="h-6 w-6" />}
          title="No service categories found"
          description="Use the form above to add your first marketplace service category."
        />
      ) : (
        <div>
          {categories.map((category, idx) => {
            const trade = getTradeMedia({ slug: category.slug, name: category.name });
            return (
              <InteractiveRow
                key={category.id}
                showTopDivider={idx === 0}
                className="rounded-[8px] transition-colors duration-300 ease-[cubic-bezier(0.19,1,0.22,1)] hover:bg-[#181B1A]"
              >
                <div className="flex flex-col justify-between gap-3 px-3 py-4 sm:flex-row sm:items-center sm:px-4">
                  <div className="flex min-w-0 items-start gap-3">
                    <div className="relative hidden h-12 w-16 shrink-0 overflow-hidden rounded-[6px] border border-white/15 bg-[#121413] sm:block">
                      <img
                        src={trade.cover}
                        alt={trade.coverAlt}
                        loading="lazy"
                        decoding="async"
                        onError={handleImageError}
                        className="h-full w-full object-cover object-[50%_20%]"
                      />
                    </div>
                    <CategoryIcon
                      category={category.slug || category.name}
                      size="md"
                      className="sm:hidden"
                    />
                    <div className="min-w-0 space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="break-words font-display text-base font-medium tracking-[-0.03em] text-[#F4EFE6]">
                          {category.name}
                        </h3>
                        <span className="rounded-full border border-[#E8EE26]/35 bg-[#121413] px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.04em] text-[#E8EE26]">
                          {trade.code}
                        </span>
                        <span className="rounded-full border border-white/10 bg-[#121413] px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[-0.02em] text-[#A8A39A]">
                          {category.slug}
                        </span>
                        <StatusBadge status={category.activeStatus ? 'Active' : 'Inactive'} />
                      </div>
                      <p className="break-words text-sm text-[#D6D2CA]">{category.description}</p>
                      <p className="font-mono text-[11px] uppercase tracking-[-0.02em] tabular-nums text-[#A8A39A]">
                        {category.providerCount}{' '}
                        {category.providerCount === 1 ? 'provider' : 'providers'} assigned
                      </p>
                    </div>
                  </div>

                  <div className="flex w-full shrink-0 items-center sm:w-auto">
                    <Button
                      type="button"
                      size="sm"
                      className="w-full sm:w-auto"
                      variant={category.activeStatus ? 'danger' : 'secondary'}
                      isLoading={updatingId === category.id}
                      onClick={() => void handleToggleClick(category)}
                    >
                      <Power className="h-3.5 w-3.5" aria-hidden="true" />
                      {category.activeStatus ? 'Deactivate' : 'Reactivate'}
                    </Button>
                  </div>
                </div>
              </InteractiveRow>
            );
          })}
        </div>
      )}

      {pagination && onPageChange && (
        <Pagination
          pagination={pagination}
          onPageChange={onPageChange}
          isLoading={isLoading}
        />
      )}

      <ConfirmModal
        isOpen={Boolean(pendingDeactivate)}
        title="Deactivate Service Category"
        description={`Deactivate "${pendingDeactivate?.name ?? ''}"? Customers will no longer see it in public category filters, while existing provider profiles and historical records remain intact.`}
        confirmLabel="Deactivate Category"
        confirmVariant="danger"
        isConfirming={Boolean(pendingDeactivate && updatingId === pendingDeactivate.id)}
        onConfirm={() => void handleConfirmDeactivate()}
        onCancel={() => setPendingDeactivate(null)}
      />
    </section>
  );
}
