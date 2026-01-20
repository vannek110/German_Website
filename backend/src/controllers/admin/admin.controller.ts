import { Request, Response, NextFunction } from 'express';
import User from '../../models/User';
import Order from '../../models/Order';
import Course from '../../models/Course';
import Enrollment from '../../models/Enrollment';
import AppError from '../../utils/AppError';
import catchAsync from '../../utils/catchAsync';

// --- User Management ---

export const getAllUsers = catchAsync(async (_req: Request, res: Response) => {
    const users = await User.find().sort('-createdAt');
    res.status(200).json({ status: 'success', results: users.length, data: { users } });
});

export const getUser = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    const user = await User.findById(req.params.id);
    if (!user) return next(new AppError('User not found', 404));
    res.status(200).json({ status: 'success', data: { user } });
});

export const updateUserStatus = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    const user = await User.findByIdAndUpdate(req.params.id, { isVerified: req.body.isVerified }, { new: true });
    if (!user) return next(new AppError('User not found', 404));
    res.status(200).json({ status: 'success', data: { user } });
});

// --- Order Management ---

export const getAllOrders = catchAsync(async (_req: Request, res: Response) => {
    const orders = await Order.find().populate('userId', 'name email').sort('-createdAt');
    res.status(200).json({ status: 'success', results: orders.length, data: { orders } });
});

export const updateOrderStatus = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    const order = await Order.findByIdAndUpdate(req.params.id, { status: req.body.status }, { new: true });
    if (!order) return next(new AppError('Order not found', 404));
    res.status(200).json({ status: 'success', data: { order } });
});

/**
 * Manual password reset by Admin
 */
export const resetUserPassword = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    const { newPassword } = req.body;
    const user = await User.findById(req.params.id);

    if (!user) return next(new AppError('User not found', 404));

    // Hash is handled by pre-save or we can manually set it if pre-save is bypassed.
    // Our User model has a pre-save hook for 'passwordHash'
    user.passwordHash = newPassword;
    await user.save();

    res.status(200).json({ status: 'success', message: 'Password reset successful' });
});

// --- Dashboard Stats ---

export const getStatsOverview = catchAsync(async (_req: Request, res: Response) => {
    const totalRevenue: { _id: null, total: number }[] = await Order.aggregate([
        { $match: { status: 'success' } },
        { $group: { _id: null, total: { $sum: '$totalAmount' } } }
    ]);

    const totalUsers = await User.countDocuments();
    const totalCourses = await Course.countDocuments();
    const totalEnrollments = await Enrollment.countDocuments();

    res.status(200).json({
        status: 'success',
        data: {
            revenue: totalRevenue[0]?.total || 0,
            users: totalUsers,
            courses: totalCourses,
            enrollments: totalEnrollments
        }
    });
});

/**
 * Get revenue stats over time
 */
export const getRevenueStats = catchAsync(async (req: Request, res: Response) => {
    const days = parseInt(req.query.days as string) || 30;
    const dateLimit = new Date();
    dateLimit.setDate(dateLimit.getDate() - days);

    const stats = await Order.aggregate([
        { $match: { status: 'success', createdAt: { $gte: dateLimit } } },
        {
            $group: {
                _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
                revenue: { $sum: '$totalAmount' },
                count: { $sum: 1 }
            }
        },
        { $sort: { _id: 1 } }
    ]);

    res.status(200).json({ status: 'success', data: { stats } });
});

/**
 * Get top selling courses
 */
export const getTopCourses = catchAsync(async (_req: Request, res: Response) => {
    const topCourses = await Course.find()
        .sort('-totalStudents')
        .limit(5)
        .select('title totalStudents ratingAverage price');

    res.status(200).json({ status: 'success', data: { topCourses } });
});
