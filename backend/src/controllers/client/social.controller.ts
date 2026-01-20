import { Request, Response, NextFunction } from 'express';
import Review from '../../models/Review';
import Comment from '../../models/Comment';
import Enrollment from '../../models/Enrollment';
import AppError from '../../utils/AppError';
import catchAsync from '../../utils/catchAsync';

// --- Review Controllers ---

export const getCourseReviews = catchAsync(async (req: Request, res: Response) => {
    const reviews = await Review.find({ course: req.params.courseId }).populate('user', 'name avatar').sort('-createdAt');
    res.status(200).json({ status: 'success', results: reviews.length, data: { reviews } });
});

export const addCourseReview = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    const userId = (req as any).user._id;
    const { courseId } = req.params;
    const { rating, content } = req.body;

    // 1. Check if user is enrolled
    const enrollment = await Enrollment.findOne({ userId, courseId });
    if (!enrollment) {
        return next(new AppError('You can only review courses you are enrolled in', 403));
    }

    // 2. Create review
    const review = await Review.create({
        user: userId,
        course: courseId,
        rating,
        content
    });

    res.status(201).json({ status: 'success', data: { review } });
});

// --- Comment Controllers ---

export const getLessonComments = catchAsync(async (req: Request, res: Response) => {
    const { lessonId } = req.params;
    const comments = await Comment.find({ lessonId }).populate('user', 'name avatar').sort('-createdAt');
    res.status(200).json({ status: 'success', results: comments.length, data: { comments } });
});

export const addLessonComment = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    const userId = (req as any).user._id;
    const { lessonId } = req.params;
    const { content, courseId, parentId } = req.body;

    if (!courseId) return next(new AppError('Course ID is required', 400));

    const comment = await Comment.create({
        user: userId as any,
        lessonId: lessonId as string,
        courseId: courseId as any,
        content: content as string,
        parentId: parentId ? (parentId as any) : undefined
    });

    res.status(201).json({ status: 'success', data: { comment } });
});
