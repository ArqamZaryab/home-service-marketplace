import { z } from 'zod';
import { createPaginationQuerySchema } from '../../utils/pagination';

const optionalQueryParam = z
  .string()
  .trim()
  .optional()
  .transform((value) => (value && value.length > 0 ? value : undefined));

export const providerSearchQuerySchema = createPaginationQuerySchema(12).extend({
  category: optionalQueryParam,
  area: optionalQueryParam,
  q: optionalQueryParam,
});

const optionalNoteSchema = z
  .string()
  .trim()
  .max(200, 'Availability note must be 200 characters or fewer.')
  .optional()
  .nullable()
  .transform((value) => (value && value.length > 0 ? value : null));

export const upsertProviderProfileSchema = z
  .object({
    categoryId: z
      .string({ required_error: 'Service category is required.' })
      .trim()
      .min(1, 'Service category is required.'),
    bioDescription: z
      .string({ required_error: 'Bio description is required.' })
      .trim()
      .min(10, 'Bio description must be at least 10 characters.')
      .max(1000, 'Bio description must be 1000 characters or fewer.'),
    servicesOffered: z
      .string({ required_error: 'Services offered is required.' })
      .trim()
      .min(3, 'Services offered must be at least 3 characters.')
      .max(500, 'Services offered must be 500 characters or fewer.'),
    serviceArea: z
      .string({ required_error: 'Service area is required.' })
      .trim()
      .min(2, 'Service area must be at least 2 characters.')
      .max(120, 'Service area must be 120 characters or fewer.'),
    contactPhone: z
      .string({ required_error: 'Contact phone is required.' })
      .trim()
      .min(7, 'Contact phone must be at least 7 characters.')
      .max(30, 'Contact phone must be 30 characters or fewer.'),
    availabilityStatus: z
      .enum(['AVAILABLE', 'BUSY', 'UNAVAILABLE'], {
        errorMap: () => ({
          message: 'Availability status must be AVAILABLE, BUSY, or UNAVAILABLE.',
        }),
      })
      .default('AVAILABLE'),
    availabilityNote: optionalNoteSchema,
  })
  .strict();

export type ProviderSearchQuery = z.infer<typeof providerSearchQuerySchema>;
export type UpsertProviderProfileInput = z.infer<typeof upsertProviderProfileSchema>;
