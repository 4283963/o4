import { Request, Response, NextFunction } from 'express';
import { AppError, logger } from '../utils';

export function errorMiddleware(
  err: Error | AppError,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  if (err instanceof AppError) {
    logger.warn(`操作错误: ${err.message}`, { statusCode: err.statusCode });
    res.status(err.statusCode).json({
      success: false,
      message: err.message,
    });
    return;
  }

  logger.error('服务器错误:', err);
  res.status(500).json({
    success: false,
    message: '服务器内部错误',
  });
}

export function notFoundMiddleware(_req: Request, _res: Response, next: NextFunction): void {
  next(new AppError('请求的资源不存在', 404));
}
