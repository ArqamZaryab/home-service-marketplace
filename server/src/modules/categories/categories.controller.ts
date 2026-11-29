import type { NextFunction, Request, Response } from 'express';
import { sendSuccess } from '../../utils/response';
import { categoriesService } from './categories.service';

export const categoriesController = {
  async list(_req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const categories = await categoriesService.listActiveCategories();
      sendSuccess(res, { categories }, 'Service categories retrieved successfully.');
    } catch (error) {
      next(error);
    }
  },
};
