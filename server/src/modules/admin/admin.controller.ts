import type { NextFunction, Request, Response } from 'express';
import { sendSuccess } from '../../utils/response';
import type {
  AdminCategoriesQuery,
  AdminProvidersQuery,
  CreateCategoryInput,
  UpdateCategoryInput,
  UpdateProviderStatusInput,
} from './admin.schema';
import { adminService } from './admin.service';

export const adminController = {
  async listCategories(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const result = await adminService.listCategories(
        req.query as unknown as AdminCategoriesQuery
      );
      sendSuccess(res, result, 'Admin categories retrieved successfully.');
    } catch (error) {
      next(error);
    }
  },

  async createCategory(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const category = await adminService.createCategory(req.body as CreateCategoryInput);
      sendSuccess(res, { category }, 'Service category created successfully.', 201);
    } catch (error) {
      next(error);
    }
  },

  async updateCategory(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const category = await adminService.updateCategory(
        req.params.id,
        req.body as UpdateCategoryInput
      );
      sendSuccess(res, { category }, 'Service category updated successfully.');
    } catch (error) {
      next(error);
    }
  },

  async listProviders(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const result = await adminService.listProviders(
        req.query as unknown as AdminProvidersQuery
      );
      sendSuccess(res, result, 'Provider listings retrieved successfully.');
    } catch (error) {
      next(error);
    }
  },

  async updateProviderStatus(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { activeStatus } = req.body as UpdateProviderStatusInput;
      const provider = await adminService.updateProviderStatus(req.params.id, activeStatus);
      sendSuccess(
        res,
        { provider },
        activeStatus
          ? 'Provider listing reactivated successfully.'
          : 'Provider listing deactivated successfully.'
      );
    } catch (error) {
      next(error);
    }
  },
};
