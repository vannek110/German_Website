import { Request, Response, NextFunction } from 'express';
import User from '../../models/User';
import AppError from '../../utils/AppError';
import catchAsync from '../../utils/catchAsync';

/**
 * Filter object by allowed fields
 */
const filterObj = (obj: any, ...allowedFields: string[]) => {
    const newObj: any = {};
    Object.keys(obj).forEach((el) => {
        if (allowedFields.includes(el)) newObj[el] = obj[el];
    });
    return newObj;
};

/**
 * Update current user profile
 */
export const updateMe = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    // 1) Create error if user POSTs password data
    if (req.body.password || req.body.passwordConfirm) {
        return next(
            new AppError('This route is not for password updates. Please use /me/password.', 400)
        );
    }

    // 2) Filter out unwanted fields that are not allowed to be updated
    const filteredBody = filterObj(req.body, 'name', 'bio', 'avatar');

    // 3) Update user document
    const updatedUser = await User.findByIdAndUpdate((req as any).user._id, filteredBody, {
        new: true,
        runValidators: true,
    });

    res.status(200).json({
        status: 'success',
        data: {
            user: updatedUser,
        },
    });
});

/**
 * Update current user password
 */
export const updatePassword = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    const { oldPassword, newPassword } = req.body;
    const user = await User.findById((req as any).user._id).select('+passwordHash');

    if (!user || !(await (user as any).correctPassword(oldPassword))) {
        return next(new AppError('Your current password is incorrect', 401));
    }

    user.passwordHash = newPassword;
    await user.save();

    res.status(200).json({
        status: 'success',
        message: 'Password updated successfully!',
    });
});

/**
 * List active login sessions (Mock)
 */
export const getDevices = catchAsync(async (_req: Request, res: Response) => {
    res.status(200).json({
        status: 'success',
        data: {
            devices: [
                { id: '1', name: 'Chrome on Windows', lastActive: new Date() },
                { id: '2', name: 'iPhone 13', lastActive: new Date(Date.now() - 3600000) }
            ]
        }
    });
});

/**
 * Deactivate/Delete current user account (GDPR)
 */
export const deleteMe = catchAsync(async (req: Request, res: Response, _next: NextFunction) => {
    await User.findByIdAndDelete((req as any).user._id);

    res.status(204).json({
        status: 'success',
        data: null,
    });
});
