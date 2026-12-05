import type { NextFunction, Request, Response } from 'express';
import { clearAuthCookie, setAuthCookie } from '../../utils/authCookie';
import { UnauthorizedError } from '../../utils/errors';
import { sendSuccess } from '../../utils/response';
import type {
  ForgotPasswordInput,
  LoginInput,
  RegisterInput,
  ResetPasswordInput,
} from './auth.schema';
import { authService } from './auth.service';

export const authController = {
  async register(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { user, token } = await authService.register(req.body as RegisterInput);
      setAuthCookie(res, token);
      sendSuccess(res, { user }, 'Account registered successfully.', 201);
    } catch (error) {
      next(error);
    }
  },

  async login(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { user, token } = await authService.login(req.body as LoginInput);
      setAuthCookie(res, token);
      sendSuccess(res, { user }, 'Signed in successfully.', 200);
    } catch (error) {
      next(error);
    }
  },

  async logout(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) {
        throw new UnauthorizedError('Authentication is required.');
      }
      await authService.logout(req.user.id);
      clearAuthCookie(res);
      sendSuccess(res, null, 'Signed out successfully.', 200);
    } catch (error) {
      next(error);
    }
  },

  async me(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) {
        throw new UnauthorizedError('Authentication is required.');
      }
      const user = await authService.getCurrentUser(req.user.id);
      sendSuccess(res, { user }, 'Authenticated user retrieved.', 200);
    } catch (error) {
      next(error);
    }
  },

  async forgotPassword(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const result = await authService.requestPasswordReset(
        req.body as ForgotPasswordInput
      );
      sendSuccess(res, null, result.message, 200);
    } catch (error) {
      next(error);
    }
  },

  async resetPassword(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      await authService.resetPassword(req.body as ResetPasswordInput);
      clearAuthCookie(res);
      sendSuccess(
        res,
        null,
        'Your password has been reset successfully. You can now sign in.',
        200
      );
    } catch (error) {
      next(error);
    }
  },
};
