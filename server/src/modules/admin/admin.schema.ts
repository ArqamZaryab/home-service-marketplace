import { z } from 'zod';
import { createPaginationQuerySchema } from '../../utils/pagination';

const slugRegex = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

const optionalQueryParam = z
  .string()
  .trim()
  .optional()
  .transform((value) => (value && value.length > 0 ? value : undefined));

export const adminCategoriesQuerySchema = createPaginationQuerySchema(20);

export const adminProvidersQuerySchema = createPaginationQuerySchema(20).extend({
  q: optionalQueryParam,
  status: z.enum(['ALL', 'ACTIVE', 'INACTIVE']).default('ALL'),
});

export const categoryIdParamsSchema = z.object({
  id: z.string().trim().min(1, 'Category ID is required.'),
});

export const providerIdParamsSchema = z.object({
  id: z.string().trim().min(1, 'Provider ID is required.'),
});

export const createCategorySchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Category name must be at least 2 characters.')
    .max(80, 'Category name must not exceed 80 characters.'),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .regex(slugRegex, 'Slug must contain only lowercase letters, numbers, and hyphens.')
    .max(90, 'Slug must not exceed 90 characters.')
    .optional(),
  description: z
    .string()
    .trim()
    .min(5, 'Description must be at least 5 characters.')
    .max(300, 'Description must not exceed 300 characters.'),
  activeStatus: z.boolean().optional(),
});

export const updateCategorySchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, 'Category name must be at least 2 characters.')
      .max(80, 'Category name must not exceed 80 characters.')
      .optional(),
    slug: z
      .string()
      .trim()
      .toLowerCase()
      .regex(slugRegex, 'Slug must contain only lowercase letters, numbers, and hyphens.')
      .max(90, 'Slug must not exceed 90 characters.')
      .optional(),
    description: z
      .string()
      .trim()
      .min(5, 'Description must be at least 5 characters.')
      .max(300, 'Description must not exceed 300 characters.')
      .optional(),
    activeStatus: z.boolean().optional(),
  })
  .refine(
    (data) =>
      data.name !== undefined ||
      data.slug !== undefined ||
      data.description !== undefined ||
      data.activeStatus !== undefined,
    { message: 'At least one field must be provided to update the category.' }
  );

export const updateProviderStatusSchema = z.object({
  activeStatus: z.boolean(),
});

export type AdminCategoriesQuery = z.infer<typeof adminCategoriesQuerySchema>;
export type AdminProvidersQuery = z.infer<typeof adminProvidersQuerySchema>;
export type CreateCategoryInput = z.infer<typeof createCategorySchema>;
export type UpdateCategoryInput = z.infer<typeof updateCategorySchema>;
export type UpdateProviderStatusInput = z.infer<typeof updateProviderStatusSchema>;
