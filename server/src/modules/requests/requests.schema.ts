import { z } from 'zod';
import { createPaginationQuerySchema } from '../../utils/pagination';

export const requestsListQuerySchema = createPaginationQuerySchema(10);

export const createRequestSchema = z
  .object({
    providerId: z
      .string({ required_error: 'Provider is required.' })
      .trim()
      .min(1, 'Provider is required.'),
    serviceDescription: z
      .string({ required_error: 'Service description is required.' })
      .trim()
      .min(10, 'Service description must be at least 10 characters.')
      .max(1000, 'Service description must be 1000 characters or fewer.'),
    preferredTime: z
      .string({ required_error: 'Preferred time is required.' })
      .trim()
      .min(3, 'Preferred time must be at least 3 characters.')
      .max(150, 'Preferred time must be 150 characters or fewer.'),
    contactPhone: z
      .string({ required_error: 'Contact phone is required.' })
      .trim()
      .min(7, 'Contact phone must be at least 7 characters.')
      .max(30, 'Contact phone must be 30 characters or fewer.'),
    serviceAddress: z
      .string({ required_error: 'Service address is required.' })
      .trim()
      .min(5, 'Service address must be at least 5 characters.')
      .max(300, 'Service address must be 300 characters or fewer.'),
  })
  .strict();

export const updateRequestStatusSchema = z.object({
  status: z.enum(['ACCEPTED', 'DECLINED', 'COMPLETED', 'CANCELLED'], {
    errorMap: () => ({
      message: 'Status must be ACCEPTED, DECLINED, COMPLETED, or CANCELLED.',
    }),
  }),
});

export type CreateRequestInput = z.infer<typeof createRequestSchema>;
export type UpdateRequestStatusInput = z.infer<typeof updateRequestStatusSchema>;
export type RequestsListQuery = z.infer<typeof requestsListQuerySchema>;
