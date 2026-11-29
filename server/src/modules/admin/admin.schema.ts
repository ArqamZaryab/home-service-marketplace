import { z } from 'zod';

const slugRegex = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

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

export type CreateCategoryInput = z.infer<typeof createCategorySchema>;
export type UpdateCategoryInput = z.infer<typeof updateCategorySchema>;
export type UpdateProviderStatusInput = z.infer<typeof updateProviderStatusSchema>;
