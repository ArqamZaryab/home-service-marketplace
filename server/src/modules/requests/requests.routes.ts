import { Router } from 'express';
import { authenticate } from '../../middleware/authenticate';
import { requireRole } from '../../middleware/requireRole';
import { validate } from '../../middleware/validate';
import { requestsController } from './requests.controller';
import {
  createRequestSchema,
  requestsListQuerySchema,
  updateRequestStatusSchema,
} from './requests.schema';

const requestsRouter = Router();

requestsRouter.use(authenticate);

requestsRouter.post(
  '/',
  requireRole('CUSTOMER'),
  validate(createRequestSchema),
  requestsController.create
);

// /mine must be registered before /:id so "mine" is not treated as a request ID.
requestsRouter.get(
  '/mine',
  requireRole('CUSTOMER', 'PROVIDER'),
  validate(requestsListQuerySchema, 'query'),
  requestsController.listMine
);

requestsRouter.get(
  '/:id',
  requireRole('CUSTOMER', 'PROVIDER'),
  requestsController.getById
);

requestsRouter.patch(
  '/:id/status',
  requireRole('CUSTOMER', 'PROVIDER'),
  validate(updateRequestStatusSchema),
  requestsController.updateStatus
);

export { requestsRouter };
