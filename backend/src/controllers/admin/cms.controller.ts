import { Request, Response, NextFunction } from 'express';
import Page from '../../models/Page';
import Banner from '../../models/Banner';
import Review from '../../models/Review';
import AppError from '../../utils/AppError';
import catchAsync from '../../utils/catchAsync';

// --- Page Management ---
export const updatePageContent = catchAsync(async (req: Request, res: Response) => {
    const { slug } = req.params;
    const { title, content } = req.body;

    const page = await Page.findOneAndUpdate(
        { slug },
        { title, content, updatedBy: (req as any).user._id },
        { upsert: true, new: true }
    );

    res.status(200).json({ status: 'success', data: { page } });
});

// --- Banner Management ---
export const getAllBanners = catchAsync(async (_req: Request, res: Response) => {
    const banners = await Banner.find().sort('order');
    res.status(200).json({ status: 'success', data: { banners } });
});

export const createBanner = catchAsync(async (req: Request, res: Response) => {
    const banner = await Banner.create(req.body);
    res.status(201).json({ status: 'success', data: { banner } });
});

export const updateBanner = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    const banner = await Banner.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!banner) return next(new AppError('Banner not found', 404));
    res.status(200).json({ status: 'success', data: { banner } });
});

export const deleteBanner = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    const banner = await Banner.findByIdAndDelete(req.params.id);
    if (!banner) return next(new AppError('Banner not found', 404));
    res.status(204).json({ status: 'success', data: null });
});

// --- Review Management (Admin Oversight) ---
export const getAllReviewsAdmin = catchAsync(async (_req: Request, res: Response) => {
    const reviews = await Review.find().populate('user', 'name email').populate('course', 'title');
    res.status(200).json({ status: 'success', results: reviews.length, data: { reviews } });
});

export const updateReviewStatus = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    const review = await Review.findByIdAndUpdate(req.params.id, { status: req.body.status }, { new: true, runValidators: true });
    if (!review) return next(new AppError('Review not found', 404));
    res.status(200).json({ status: 'success', data: { review } });
});

// --- System Settings ---
import Setting from '../../models/Setting';

export const getSettings = catchAsync(async (_req: Request, res: Response) => {
    const settings = await Setting.find();
    res.status(200).json({ status: 'success', data: { settings } });
});

export const updateSettings = catchAsync(async (req: Request, res: Response) => {
    const { settings } = req.body; // Expecting { key: value } pairs

    const updatePromises = Object.entries(settings).map(([key, value]) => {
        return Setting.findOneAndUpdate({ key }, { value }, { upsert: true, new: true });
    });

    const updatedSettings = await Promise.all(updatePromises);

    res.status(200).json({ status: 'success', data: { updatedSettings } });
});
