import { Response, NextFunction } from 'express';
import { AuthRequest } from '../types';

export const timezoneMiddleware = (req: AuthRequest, res: Response, next: NextFunction) => {
  req.userTimezone = (req.headers['x-timezone'] as string) || 'UTC';
  next();
};