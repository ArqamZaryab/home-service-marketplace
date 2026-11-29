import type { NextFunction, Request, Response } from 'express';
import { UnauthorizedError } from '../../utils/errors';
import { sendSuccess } from '../../utils/response';
import type {
  ProviderSearchQuery,
  UpsertProviderProfileInput,
} from './providers.schema';
import { providersService } from './providers.service';

export const providersController = {
  async search(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const providers = await providersService.searchProviders(
        req.query as unknown as ProviderSearchQuery
      );
      sendSuccess(res, { providers }, 'Providers retrieved successfully.');
    } catch (error) {
      next(error);
    }
  },

  async getById(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const provider = await providersService.getPublicProviderById(req.params.id);
      sendSuccess(res, { provider }, 'Provider details retrieved successfully.');
    } catch (error) {
      next(error);
    }
  },

  async getMe(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) {
        throw new UnauthorizedError('Authentication is required.');
      }
      const provider = await providersService.getMyProfile(req.user.id);
      sendSuccess(res, { provider }, 'Provider profile retrieved successfully.');
    } catch (error) {
      next(error);
    }
  },

  async upsertMe(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) {
        throw new UnauthorizedError('Authentication is required.');
      }
      const provider = await providersService.upsertMyProfile(
        req.user.id,
        req.body as UpsertProviderProfileInput
      );
      sendSuccess(res, { provider }, 'Provider profile saved successfully.');
    } catch (error) {
      next(error);
    }
  },
};
