import { FolderPlus, Layers, Power } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Alert, Button, Card, ConfirmModal, Input } from '../../../components/ui';
import type { AdminCategory, CreateAdminCategoryPayload } from '../../../services/admin.api';

export interface CategoryManagerProps {
  categories: AdminCategory[];
  onCreateCategory: (payload: CreateAdminCategoryPayload) => Promise<void>;
  onToggleCategoryStatus: (category: AdminCategory) => Promise<void>;
}

export function CategoryManager({
  categories,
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

  return (
    <Card className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#D1FAE5] text-[#064E3B]">
            <Layers className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <h2 className="text-lg font-semibold text-[#0F172A]">Service Categories</h2>
            <p className="text-xs text-slate-600">
              Add new marketplace categories or deactivate unused ones without affecting past
              bookings.
            </p>
          </div>
        </div>
        <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
          {categories.length} total
        </span>
      </div>

      <form
        onSubmit={handleSubmit}
        className="rounded-xl border border-slate-200/80 bg-[#F8FAFC] p-4 sm:p-5"
        noValidate
      >
        <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-[#064E3B]">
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
            placeholder="e.g. HVAC & Cooling"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
          <Input
            label="URL Slug (Optional)"
            placeholder="e.g. hvac-cooling"
            helperText="Auto-generated from name if left blank."
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
          />
        </div>

        <div className="mt-4">
          <Input
            label="Description"
            placeholder="Brief description of services included in this category."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            required
          />
        </div>

        <div className="mt-4 flex justify-end">
          <Button type="submit" isLoading={isCreating}>
            Create Category
          </Button>
        </div>
      </form>

      {categories.length === 0 ? (
        <p className="text-sm text-slate-600">No service categories found.</p>
      ) : (
        <div className="divide-y divide-slate-100 overflow-hidden rounded-xl border border-slate-200/80 bg-white">
          {categories.map((category) => (
            <div
              key={category.id}
              className="flex flex-col justify-between gap-3 p-4 transition-colors hover:bg-slate-50/70 sm:flex-row sm:items-center"
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-sm font-semibold text-[#0F172A]">{category.name}</h3>
                  <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-xs text-slate-600">
                    {category.slug}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                      category.activeStatus
                        ? 'bg-[#D1FAE5] text-[#064E3B]'
                        : 'bg-slate-200 text-slate-700'
                    }`}
                  >
                    {category.activeStatus ? 'Active' : 'Inactive'}
                  </span>
                </div>
                <p className="text-sm text-slate-600">{category.description}</p>
                <p className="text-xs text-slate-500">
                  {category.providerCount}{' '}
                  {category.providerCount === 1 ? 'provider' : 'providers'} assigned
                </p>
              </div>

              <div className="flex shrink-0 items-center">
                <Button
                  type="button"
                  size="sm"
                  variant={category.activeStatus ? 'danger' : 'secondary'}
                  isLoading={updatingId === category.id}
                  onClick={() => void handleToggleClick(category)}
                >
                  <Power className="h-3.5 w-3.5" aria-hidden="true" />
                  {category.activeStatus ? 'Deactivate' : 'Reactivate'}
                </Button>
              </div>
            </div>
          ))}
        </div>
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
    </Card>
  );
}
