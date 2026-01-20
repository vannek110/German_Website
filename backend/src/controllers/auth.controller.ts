/**
 * Authentication Controller
 * 
 * Handles user authentication:
 * - Register
 * - Login
 * - Logout
 * - Refresh Token
 * - Password Reset
 * - Email Verification
 */

import { Request, Response, NextFunction } from 'express';
import crypto from 'crypto';
import User from '../models/User';
import authService from '../services/auth.service';
import emailService from '../services/email.service';
import AppError from '../utils/AppError';
import catchAsync from '../utils/catchAsync';

/**
 * Send access token and user info in response
 */
const sendAuthResponse = (res: Response, statusCode: number, user: any, accessToken: string, refreshToken: string) => {
    // Hide sensitive data
    user.passwordHash = undefined;
    user.refreshToken = undefined;
    user.verificationToken = undefined;
    user.passwordResetToken = undefined;

    // Set refresh token in cookie
    const cookieOptions = {
        expires: new Date(
            Date.now() + parseInt(process.env.JWT_COOKIE_EXPIRES_IN || '7') * 24 * 60 * 60 * 1000
        ),
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
    };

    res.cookie('jwt', refreshToken, cookieOptions);

    res.status(statusCode).json({
        status: 'success',
        accessToken,
        refreshToken,
        data: { user },
    });
};

/**
 * Register a new user
 */
export const register = catchAsync(async (req: Request, res: Response, _next: NextFunction) => {
    const { name, email, password } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
        throw new AppError('Email already in use', 400);
    }

    const newUser = await User.create({
        name,
        email,
        passwordHash: password, // Hashed by pre-save middleware
    });

    // Generate verification token
    const verifyToken = (newUser as any).createVerificationToken();
    await newUser.save({ validateBeforeSave: false });

    // Send Welcome Email
    try {
        await emailService.sendWelcome(newUser.email, newUser.name, verifyToken);
    } catch (err) {
        console.error('Email sending failed:', err);
    }

    const accessToken = authService.generateAccessToken(newUser._id);
    const refreshToken = authService.generateRefreshToken(newUser._id);

    // Update refresh token in DB
    newUser.refreshToken = refreshToken;
    await newUser.save({ validateBeforeSave: false });

    sendAuthResponse(res, 201, newUser, accessToken, refreshToken);
});

/**
 * Login user
 */
export const login = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    const { email, password } = req.body;

    // 1) Check if email and password exist
    if (!email || !password) {
        return next(new AppError('Please provide email and password', 400));
    }

    // 2) Check if user exists && password is correct
    const user = await User.findOne({ email }).select('+passwordHash');
    if (!user || !(await user.correctPassword(password))) {
        return next(new AppError('Incorrect email or password', 401));
    }

    // 3) Generate tokens
    const accessToken = authService.generateAccessToken(user._id);
    const refreshToken = authService.generateRefreshToken(user._id);

    // Update refresh token in DB
    user.refreshToken = refreshToken;
    await user.save({ validateBeforeSave: false });

    sendAuthResponse(res, 200, user, accessToken, refreshToken);
});

/**
 * Refresh Access Token
 */
export const refreshToken = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    const token = req.body.refreshToken || req.cookies.jwt;

    if (!token) {
        return next(new AppError('No refresh token provided', 401));
    }

    try {
        const decoded = authService.verifyRefreshToken(token);
        const user = await User.findById(decoded.id).select('+refreshToken');

        if (!user || user.refreshToken !== token) {
            return next(new AppError('Invalid refresh token', 401));
        }

        const newAccessToken = authService.generateAccessToken(user._id);
        const newRefreshToken = authService.generateRefreshToken(user._id);

        // Update refresh token in DB
        user.refreshToken = newRefreshToken;
        await user.save({ validateBeforeSave: false });

        sendAuthResponse(res, 200, user, newAccessToken, newRefreshToken);
    } catch (err) {
        return next(new AppError('Invalid refresh token', 401));
    }
});

/**
 * Verify Email Token
 */
export const verifyEmail = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    const { token } = req.body;

    if (!token) {
        return next(new AppError('Token is required', 400));
    }

    const hashedToken = crypto.createHash('sha256').update(token).digest('hex');

    const user = await User.findOne({
        verificationToken: hashedToken,
        verificationTokenExpires: { $gt: new Date() },
    });

    if (!user) {
        return next(new AppError('Token is invalid or has expired', 400));
    }

    user.isVerified = true;
    user.verificationToken = undefined;
    user.verificationTokenExpires = undefined;
    await user.save({ validateBeforeSave: false });

    res.status(200).json({
        status: 'success',
        message: 'Email verified successfully!',
    });
});

/**
 * Forgot Password - Send Reset Link
 */
export const forgotPassword = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    const { email } = req.body;

    if (!email) {
        return next(new AppError('Please provide an email address', 400));
    }

    const user = await User.findOne({ email });
    if (!user) {
        return next(new AppError('There is no user with that email address.', 404));
    }

    const resetToken = (user as any).createPasswordResetToken();
    await user.save({ validateBeforeSave: false });

    try {
        await emailService.sendPasswordReset(user.email, resetToken);
        res.status(200).json({
            status: 'success',
            message: 'Token sent to email!',
        });
    } catch (err) {
        user.passwordResetToken = undefined;
        user.passwordResetExpires = undefined;
        await user.save({ validateBeforeSave: false });

        return next(new AppError('There was an error sending the email. Try again later!', 500));
    }
});

/**
 * Reset Password with Token
 */
export const resetPassword = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    const { token, newPassword } = req.body;

    if (!token || !newPassword) {
        return next(new AppError('Token and new password are required', 400));
    }

    const hashedToken = crypto.createHash('sha256').update(token).digest('hex');

    const user = await User.findOne({
        passwordResetToken: hashedToken,
        passwordResetExpires: { $gt: new Date() },
    });

    if (!user) {
        return next(new AppError('Token is invalid or has expired', 400));
    }

    user.passwordHash = newPassword;
    user.passwordResetToken = undefined;
    user.passwordResetExpires = undefined;
    await user.save();

    const accessToken = authService.generateAccessToken(user._id);
    const refreshToken = authService.generateRefreshToken(user._id);

    user.refreshToken = refreshToken;
    await user.save({ validateBeforeSave: false });

    sendAuthResponse(res, 200, user, accessToken, refreshToken);
});

/**
 * Logout user
 */
export const logout = catchAsync(async (req: Request, res: Response, _next: NextFunction) => {
    const token = req.cookies.jwt;

    if (token) {
        // Clear refresh token in DB
        await User.findOneAndUpdate({ refreshToken: token }, { $unset: { refreshToken: 1 } });
    }

    res.cookie('jwt', 'loggedout', {
        expires: new Date(Date.now() + 10 * 1000),
        httpOnly: true,
    });

    res.status(200).json({ status: 'success' });
});
