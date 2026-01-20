import { Request, Response, NextFunction, RequestHandler } from 'express';

/**
 * Wrapper function to catch errors in async route handlers
 * Eliminates the need for try-catch blocks in every async controller
 * 
 * @param fn - Async function to wrap
 * @returns Express middleware function
 */
const catchAsync = (fn: RequestHandler): RequestHandler => {
    return (req: Request, res: Response, next: NextFunction) => {
        Promise.resolve(fn(req, res, next)).catch(next);
    };
};

export default catchAsync;
