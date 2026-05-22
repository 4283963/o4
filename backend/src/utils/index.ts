import winston from 'winston';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';

export const logger = winston.createLogger({
  level: 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    winston.format.json()
  ),
  transports: [
    new winston.transports.File({ filename: 'error.log', level: 'error' }),
    new winston.transports.File({ filename: 'combined.log' }),
  ],
});

if (process.env.NODE_ENV !== 'production') {
  logger.add(new winston.transports.Console({
    format: winston.format.combine(
      winston.format.colorize(),
      winston.format.simple()
    ),
  }));
}

export function generateToken(userId: number, role: string): string {
  const secret = process.env.JWT_SECRET || 'transfer-tracking-secret';
  return jwt.sign({ userId, role }, secret, { expiresIn: '7d' });
}

export function verifyToken(token: string): { userId: number; role: string } | null {
  try {
    const secret = process.env.JWT_SECRET || 'transfer-tracking-secret';
    return jwt.verify(token, secret) as { userId: number; role: string };
  } catch {
    return null;
  }
}

export function hashPassword(password: string): string {
  return bcrypt.hashSync(password, 10);
}

export function comparePassword(password: string, hash: string): boolean {
  return bcrypt.compareSync(password, hash);
}

export function generateOrderNo(): string {
  const timestamp = Date.now().toString(36);
  const random = crypto.randomBytes(4).toString('hex').toUpperCase();
  return `TF${timestamp}${random}`;
}

export function calculateProgress(totalSteps: number, completedSteps: number): number {
  if (totalSteps === 0) return 0;
  return Math.floor((completedSteps / totalSteps) * 100);
}

export class AppError extends Error {
  public statusCode: number;
  public isOperational: boolean;

  constructor(message: string, statusCode: number) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true;
    Error.captureStackTrace(this, this.constructor);
  }
}
