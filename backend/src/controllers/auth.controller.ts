import { Request, Response, NextFunction } from 'express';
import { authService } from '../services/auth.service';
import { LoginRequest } from '../types';

export class AuthController {
  async login(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const result = await authService.login(req.body as LoginRequest);
      res.json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }
}

export const authController = new AuthController();
