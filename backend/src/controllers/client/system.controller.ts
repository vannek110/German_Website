import { Request, Response, NextFunction } from 'express';
import Page from '../../models/Page';
import Banner from '../../models/Banner';
import Coupon from '../../models/Coupon';
import AppError from '../../utils/AppError';
import catchAsync from '../../utils/catchAsync';

/**
 * Get static page content
 */
export const getPage = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    const page = await Page.findOne({ slug: req.params.slug });
    if (!page) return next(new AppError('Page not found', 404));
    res.status(200).json({ status: 'success', data: { page } });
});

/**
 * Get active banners
 */
export const getBanners = catchAsync(async (_req: Request, res: Response) => {
    const banners = await Banner.find({ isActive: true }).sort('order');
    res.status(200).json({ status: 'success', data: { banners } });
});

/**
 * Apply coupon to cart
 */
export const applyCoupon = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    const { code } = req.body;

    const coupon = await Coupon.findOne({ code, isActive: true, expiryDate: { $gt: new Date() } });
    if (!coupon) return next(new AppError('Invalid or expired coupon', 400));

    // In a real app, we'd store the applied coupon in the Cart or Session
    // For now let's just return the discount info
    res.status(200).json({
        status: 'success',
        data: {
            coupon: {
                code: coupon.code,
                discountType: coupon.discountType,
                discountValue: coupon.discountValue
            }
        }
    });
});

/**
 * Submit contact form
 */
export const submitContact = catchAsync(async (req: Request, res: Response) => {
    // Real implementation would save to DB and send email notification
    console.log('Contact form submitted:', req.body);
    res.status(200).json({ status: 'success', message: 'Message received' });
});
