import { Router } from 'express';
import { authenticate } from '../../middleware/authenticate';
import { requireRole } from '../../middleware/requireRole';
import { validate } from '../../middleware/validate';
import { adminController } from './admin.controller';
import {
  adminCategoriesQuerySchema,
  adminProvidersQuerySchema,
  categoryIdParamsSchema,
  createCategorySchema,
  providerIdParamsSchema,
  updateCategorySchema,
  updateProviderStatusSchema,
} from './admin.schema';

const adminRouter = Router();

// All admin endpoints require an authenticated ADMIN user.
adminRouter.use(authenticate, requireRole('ADMIN'));

adminRouter.get(
  '/categories',
  validate(adminCategoriesQuerySchema, 'query'),
  adminController.listCategories
);
adminRouter.post(
  '/categories',
  validate(createCategorySchema),
  adminController.createCategory
);
adminRouter.patch(
  '/categories/:id',
  validate(categoryIdParamsSchema, 'params'),
  validate(updateCategorySchema),
  adminController.updateCategory
);

adminRouter.get(
  '/providers',
  validate(adminProvidersQuerySchema, 'query'),
  adminController.listProviders
);
adminRouter.patch(
  '/providers/:id/status',
  validate(providerIdParamsSchema, 'params'),
  validate(updateProviderStatusSchema),
  adminController.updateProviderStatus
);

export { adminRouter };
