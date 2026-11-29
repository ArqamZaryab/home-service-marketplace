import { Router } from 'express';
import { authenticate } from '../../middleware/authenticate';
import { requireRole } from '../../middleware/requireRole';
import { validate } from '../../middleware/validate';
import { providersController } from './providers.controller';
import {
  providerSearchQuerySchema,
  upsertProviderProfileSchema,
} from './providers.schema';

const providersRouter = Router();

providersRouter.get(
  '/',
  validate(providerSearchQuerySchema, 'query'),
  providersController.search
);

// /me routes must be registered before /:id so "me" is not matched as a provider ID.
providersRouter.get('/me', authenticate, requireRole('PROVIDER'), providersController.getMe);
providersRouter.put(
  '/me',
  authenticate,
  requireRole('PROVIDER'),
  validate(upsertProviderProfileSchema),
  providersController.upsertMe
);

providersRouter.get('/:id', providersController.getById);

export { providersRouter };
