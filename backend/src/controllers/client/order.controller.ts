import { Request, Response, NextFunction } from 'express';
import Order from '../../models/Order';
import Course from '../../models/Course';
import Enrollment from '../../models/Enrollment';
import Cart from '../../models/Cart';
import AppError from '../../utils/AppError';
import catchAsync from '../../utils/catchAsync';

/**
 * Create a new order from cart
 */
export const createOrder = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    const userId = (req as any).user._id;
    const cart = await Cart.findOne({ userId }).populate('items.courseId');

    if (!cart || cart.items.length === 0) {
        return next(new AppError('Your cart is empty', 400));
    }

    // Calculate total and prepare order items
    const orderItems: any[] = [];
    let totalAmount = 0;

    for (const item of cart.items) {
        const course = item.courseId as any;
        orderItems.push({
            courseId: course._id,
            price: course.price
        });
        totalAmount += course.price;
    }

    const order = await Order.create({
        userId,
        items: orderItems,
        totalAmount,
        status: 'pending'
    });

    // Optional: Clear cart after order creation
    // cart.items = [];
    // await cart.save();

    res.status(201).json({
        status: 'success',
        data: { order }
    });
});

/**
 * Get order history
 */
export const getMyOrders = catchAsync(async (req: Request, res: Response) => {
    const userId = (req as any).user._id;
    const orders = await Order.find({ userId }).sort('-createdAt');

    res.status(200).json({
        status: 'success',
        results: orders.length,
        data: { orders }
    });
});

/**
 * Create payment URL (VNPay/Momo Placeholder)
 */
export const createPaymentUrl = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    const { orderId, method } = req.body;
    const order = await Order.findById(orderId);

    if (!order) return next(new AppError('Order not found', 404));

    // In real implementation, this would call VNPay/Momo APIs
    const paymentUrl = `http://payment-gateway.com/pay?amount=${order.totalAmount}&orderId=${order._id}&method=${method}`;

    res.status(200).json({
        status: 'success',
        data: { paymentUrl }
    });
});

/**
 * Handle Payment Return/Webhook (Mock Success)
 * In real life, this would be an IPN/Webhook from gateway
 */
export const handlePaymentWebhook = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    const { orderId, paymentId, status } = req.body; // Status from gateway

    const order = await Order.findById(orderId);
    if (!order) return next(new AppError('Order not found', 404));

    if (status === 'success') {
        order.status = 'success';
        order.paymentId = paymentId;
        await order.save();

        // Create enrollments for all courses in order
        for (const item of order.items) {
            await Enrollment.findOneAndUpdate(
                { userId: order.userId, courseId: item.courseId },
                { userId: order.userId, courseId: item.courseId, enrolledAt: new Date() },
                { upsert: true, new: true }
            );

            // Update student count in course
            await Course.findByIdAndUpdate(item.courseId, { $inc: { totalStudents: 1 } });
        }
    } else {
        order.status = 'failed';
        await order.save();
    }

    res.status(200).json({
        status: 'success',
        message: 'Payment processed'
    });
});

/**
 * Check order status (Verification after payment redirect)
 */
export const checkOrderStatus = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    const { orderId } = req.body;
    const order = await Order.findById(orderId);

    if (!order) return next(new AppError('Order not found', 404));

    res.status(200).json({
        status: 'success',
        data: { status: order.status }
    });
});
