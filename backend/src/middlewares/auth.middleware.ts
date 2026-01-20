/**
 * Authentication Middleware
 * 
 * Protects routes by verifying JWT tokens
 */

import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import User from '../models/User';
import AppError from '../utils/AppError';
import catchAsync from '../utils/catchAsync';

// Extend Express Request type to include user
declare global {
    namespace Express {
        interface Request {
            user?: any;
        }
    }
}

/**
 * Protect middleware - Verify JWT token
 */
export const protect = catchAsync(async (req: Request, _res: Response, next: NextFunction) => {
    // 1) Get token from header or cookie
    let token;
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
        token = req.headers.authorization.split(' ')[1];
    } else if (req.cookies?.jwt) {
        token = req.cookies.jwt;
    }

    if (!token) {
        return next(new AppError('You are not logged in! Please log in to get access.', 401));
    }

    // 2) Verify token
    const decoded = jwt.verify(token, (process.env.JWT_ACCESS_SECRET as string) || 'dev-access-secret') as any;

    // 3) Check if user still exists
    const currentUser = await User.findById(decoded.id);
    if (!currentUser) {
        return next(new AppError('The user belonging to this token no longer exists.', 401));
    }

    // 4) Grant access to protected route
    req.user = currentUser;
    next();
});

/**
 * Optional Protect middleware - Populates req.user if token is present, but continues if not
 */
export const optionalProtect = catchAsync(async (req: Request, _res: Response, next: NextFunction) => {
    let token;
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
        token = req.headers.authorization.split(' ')[1];
    } else if (req.cookies?.jwt) {
        token = req.cookies.jwt;
    }

    if (!token) return next();

    try {
        const decoded = jwt.verify(token, (process.env.JWT_ACCESS_SECRET as string) || 'dev-access-secret') as any;
        const currentUser = await User.findById(decoded.id);
        if (currentUser) req.user = currentUser;
    } catch (err) {
        // Ignore invalid tokens for optional routes
    }
    next();
});

/**
 * Restrict to specific roles
 */
export const restrictTo = (...roles: string[]) => {
    return (req: Request, _res: Response, next: NextFunction) => {
        if (!roles.includes(req.user?.role)) {
            return next(new AppError('You do not have permission to perform this action', 403));
        }
        next();
    };
};
