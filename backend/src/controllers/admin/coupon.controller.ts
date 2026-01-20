import { Request, Response, NextFunction } from 'express';
import Coupon from '../../models/Coupon';
import AppError from '../../utils/AppError';
import catchAsync from '../../utils/catchAsync';

export const getAllCoupons = catchAsync(async (_req: Request, res: Response) => {
    const coupons = await Coupon.find().sort('-createdAt');
    res.status(200).json({ status: 'success', results: coupons.length, data: { coupons } });
});

export const createCoupon = catchAsync(async (req: Request, res: Response) => {
    const coupon = await Coupon.create(req.body);
    res.status(201).json({ status: 'success', data: { coupon } });
});

export const updateCoupon = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    const coupon = await Coupon.findByIdAndUpdate(req.params.id, req.body, {
        new: true,
        runValidators: true,
    });
    if (!coupon) return next(new AppError('No coupon found with that ID', 404));
    res.status(200).json({ status: 'success', data: { coupon } });
});

export const deleteCoupon = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    const coupon = await Coupon.findByIdAndDelete(req.params.id);
    if (!coupon) return next(new AppError('No coupon found with that ID', 404));
    res.status(204).json({ status: 'success', data: null });
});
