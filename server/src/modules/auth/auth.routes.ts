import { Router } from 'express';
import { authenticate } from '../../middleware/authenticate';
import {
  moderateAuthRateLimiter,
  strictAuthRateLimiter,
} from '../../middleware/rateLimit';
import { validate } from '../../middleware/validate';
import { authController } from './auth.controller';
import {
  forgotPasswordSchema,
  loginSchema,
  registerSchema,
  resetPasswordSchema,
} from './auth.schema';

const authRouter = Router();

authRouter.post(
  '/register',
  moderateAuthRateLimiter,
  validate(registerSchema),
  authController.register
);
authRouter.post(
  '/login',
  strictAuthRateLimiter,
  validate(loginSchema),
  authController.login
);
authRouter.post('/logout', authenticate, authController.logout);
authRouter.get('/me', authenticate, authController.me);
authRouter.post(
  '/forgot-password',
  strictAuthRateLimiter,
  validate(forgotPasswordSchema),
  authController.forgotPassword
);
authRouter.post(
  '/reset-password',
  moderateAuthRateLimiter,
  validate(resetPasswordSchema),
  authController.resetPassword
);

export { authRouter };
