import { Request, Response, NextFunction } from 'express';
import Cart from '../../models/Cart';
import Course from '../../models/Course';
import AppError from '../../utils/AppError';
import catchAsync from '../../utils/catchAsync';

/**
 * Get current user cart
 */
export const getCart = catchAsync(async (req: Request, res: Response) => {
    const userId = (req as any).user._id;
    let cart = await Cart.findOne({ userId }).populate({
        path: 'items.courseId',
        select: 'title thumbnail price originalPrice slug'
    });

    if (!cart) {
        cart = await Cart.create({ userId, items: [] });
    }

    res.status(200).json({
        status: 'success',
        data: { cart }
    });
});

/**
 * Add item to cart
 */
export const addToCart = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    const userId = (req as any).user._id;
    const { courseId } = req.body;

    if (!courseId) return next(new AppError('Course ID is required', 400));

    const course = await Course.findById(courseId);
    if (!course) return next(new AppError('Course not found', 404));

    let cart = await Cart.findOne({ userId });
    if (!cart) {
        cart = new Cart({ userId, items: [] });
    }

    // Check if already in cart
    const exists = cart.items.some(item => item.courseId.toString() === courseId);
    if (exists) {
        return res.status(200).json({ status: 'success', message: 'Item already in cart' });
    }

    cart.items.push({ courseId });
    await cart.save();

    res.status(200).json({
        status: 'success',
        data: { cart }
    });
});

/**
 * Remove item from cart
 */
export const removeFromCart = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    const userId = (req as any).user._id;
    const { courseId } = req.params;

    const cart = await Cart.findOne({ userId });
    if (!cart) return next(new AppError('Cart not found', 404));

    cart.items = cart.items.filter(item => item.courseId.toString() !== courseId);
    await cart.save();

    res.status(200).json({
        status: 'success',
        data: { cart }
    });
});

/**
 * Clear cart
 */
export const clearCart = catchAsync(async (req: Request, res: Response) => {
    const userId = (req as any).user._id;
    await Cart.findOneAndUpdate({ userId }, { items: [] });
    res.status(204).json({ status: 'success', data: null });
});
