import type { NextFunction, Request, Response } from 'express';
import { UnauthorizedError } from '../../utils/errors';
import { sendSuccess } from '../../utils/response';
import type {
  CreateRequestInput,
  RequestsListQuery,
  UpdateRequestStatusInput,
} from './requests.schema';
import { requestsService } from './requests.service';

export const requestsController = {
  async create(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) {
        throw new UnauthorizedError('Authentication is required.');
      }
      const created = await requestsService.createRequest(
        req.user.id,
        req.body as CreateRequestInput
      );
      sendSuccess(res, { request: created }, 'Service request submitted successfully.', 201);
    } catch (error) {
      next(error);
    }
  },

  async listMine(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) {
        throw new UnauthorizedError('Authentication is required.');
      }
      const result = await requestsService.listMyRequests(
        req.user.id,
        req.user.role,
        req.query as unknown as RequestsListQuery
      );
      sendSuccess(res, result, 'Service requests retrieved successfully.');
    } catch (error) {
      next(error);
    }
  },

  async getById(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) {
        throw new UnauthorizedError('Authentication is required.');
      }
      const serviceRequest = await requestsService.getRequestById(
        req.params.id,
        req.user.id,
        req.user.role
      );
      sendSuccess(
        res,
        { request: serviceRequest },
        'Service request retrieved successfully.'
      );
    } catch (error) {
      next(error);
    }
  },

  async updateStatus(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) {
        throw new UnauthorizedError('Authentication is required.');
      }
      const updated = await requestsService.updateRequestStatus(
        req.params.id,
        req.user.id,
        req.user.role,
        req.body as UpdateRequestStatusInput
      );
      sendSuccess(
        res,
        { request: updated },
        'Service request status updated successfully.'
      );
    } catch (error) {
      next(error);
    }
  },
};
