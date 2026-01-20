import { Request, Response, NextFunction } from 'express';
import AppError from '../utils/AppError';

/**
 * Interface for error objects with additional properties
 */
interface CustomError extends Error {
    statusCode?: number;
    status?: string;
    isOperational?: boolean;
    code?: number;
    path?: string;
    value?: string;
    errors?: any;
    errmsg?: string;
}

/**
 * Handle CastError from MongoDB (Invalid ObjectId)
 */
const handleCastErrorDB = (err: CustomError): AppError => {
    const message = `Invalid ${err.path}: ${err.value}`;
    return new AppError(message, 400);
};

/**
 * Handle Duplicate Field Error from MongoDB
 */
const handleDuplicateFieldsDB = (err: CustomError): AppError => {
    const value = err.errmsg?.match(/(["'])(\\?.)*?\1/)?.[0];
    const message = `Duplicate field value: ${value}. Please use another value!`;
    return new AppError(message, 400);
};

/**
 * Handle Validation Error from Mongoose
 */
const handleValidationErrorDB = (err: CustomError): AppError => {
    const errors = Object.values(err.errors || {}).map((el: any) => el.message);
    const message = `Invalid input data. ${errors.join('. ')}`;
    return new AppError(message, 400);
};

/**
 * Handle JWT Invalid Token Error
 */
const handleJWTError = (): AppError => {
    return new AppError('Invalid token. Please log in again!', 401);
};

/**
 * Handle JWT Expired Token Error
 */
const handleJWTExpiredError = (): AppError => {
    return new AppError('Your token has expired! Please log in again.', 401);
};

/**
 * Send error response in development mode (with stack trace)
 */
const sendErrorDev = (err: CustomError, res: Response): void => {
    res.status(err.statusCode || 500).json({
        status: err.status,
        error: err,
        message: err.message,
        stack: err.stack,
    });
};

/**
 * Send error response in production mode (without stack trace)
 */
const sendErrorProd = (err: CustomError, res: Response): void => {
    // Operational, trusted error: send message to client
    if (err.isOperational) {
        res.status(err.statusCode || 500).json({
            status: err.status,
            message: err.message,
        });
    }
    // Programming or other unknown error: don't leak error details
    else {
        // Log error for debugging
        console.error('ERROR 💥:', err);

        // Send generic message
        res.status(500).json({
            status: 'error',
            message: 'Something went wrong!',
        });
    }
};

/**
 * Global Error Handler Middleware
 * Centralizes error handling for the entire application
 */
const globalErrorHandler = (
    err: CustomError,
    _req: Request,
    res: Response,
    _next: NextFunction
): void => {
    err.statusCode = err.statusCode || 500;
    err.status = err.status || 'error';

    if (process.env.NODE_ENV === 'development') {
        sendErrorDev(err, res);
    } else if (process.env.NODE_ENV === 'production') {
        let error = { ...err, message: err.message };

        // Handle specific error types
        if (err.name === 'CastError') error = handleCastErrorDB(error);
        if (err.code === 11000) error = handleDuplicateFieldsDB(error);
        if (err.name === 'ValidationError') error = handleValidationErrorDB(error);
        if (err.name === 'JsonWebTokenError') error = handleJWTError();
        if (err.name === 'TokenExpiredError') error = handleJWTExpiredError();

        sendErrorProd(error, res);
    }
};

export default globalErrorHandler;
