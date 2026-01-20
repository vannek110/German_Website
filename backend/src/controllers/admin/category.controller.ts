import { Request, Response, NextFunction } from 'express';
import Category from '../../models/Category';
import { slugify } from '../../utils/slugify';
import AppError from '../../utils/AppError';
import catchAsync from '../../utils/catchAsync';

/**
 * Get all categories (Admin)
 */
export const getAllCategories = catchAsync(async (_req: Request, res: Response) => {
    const categories = await Category.find().sort('order');
    res.status(200).json({
        status: 'success',
        results: categories.length,
        data: { categories },
    });
});

/**
 * Create Category
 */
export const createCategory = catchAsync(async (req: Request, res: Response) => {
    if (!req.body.slug && req.body.title) {
        req.body.slug = slugify(req.body.title);
    }

    const category = await Category.create(req.body);
    res.status(201).json({
        status: 'success',
        data: { category },
    });
});

/**
 * Update Category
 */
export const updateCategory = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    if (req.body.title) {
        req.body.slug = slugify(req.body.title);
    }

    const category = await Category.findByIdAndUpdate(req.params.id, req.body, {
        new: true,
        runValidators: true,
    });

    if (!category) return next(new AppError('Category not found', 404));

    res.status(200).json({
        status: 'success',
        data: { category },
    });
});

/**
 * Delete Category
 */
export const deleteCategory = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    const category = await Category.findByIdAndDelete(req.params.id);
    if (!category) return next(new AppError('Category not found', 404));

    res.status(204).json({
        status: 'success',
        data: null,
    });
});
