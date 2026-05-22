import { Request, Response, NextFunction } from 'express';
import { verifyToken, AppError } from '../utils';
import { UserRole } from '../types';

declare global {
  namespace Express {
    interface Request {
      user?: {
        userId: number;
        role: UserRole;
      };
    }
  }
}

export function authMiddleware(req: Request, _res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return next(new AppError('未提供认证令牌', 401));
  }

  const token = authHeader.split(' ')[1];
  const decoded = verifyToken(token);
  if (!decoded) {
    return next(new AppError('认证令牌无效或已过期', 401));
  }

  req.user = {
    userId: decoded.userId,
    role: decoded.role as UserRole,
  };
  next();
}

export function requireRoles(...roles: UserRole[]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      return next(new AppError('未认证', 401));
    }
    if (!roles.includes(req.user.role)) {
      return next(new AppError('权限不足', 403));
    }
    next();
  };
}
