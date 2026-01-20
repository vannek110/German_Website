import { Request, Response, NextFunction } from 'express';
import Course from '../../models/Course';
import Enrollment from '../../models/Enrollment';
import Category from '../../models/Category';
import AppError from '../../utils/AppError';
import catchAsync from '../../utils/catchAsync';

/**
 * Get all published courses with filters
 */
export const getAllCourses = catchAsync(async (req: Request, res: Response) => {
    const { category, level, q } = req.query;
    const filter: any = { isPublished: true };

    if (category) filter.category = category;
    if (level) filter.level = level;
    if (q) {
        filter.$or = [
            { title: { $regex: q, $options: 'i' } },
            { description: { $regex: q, $options: 'i' } },
            { tags: { $in: [new RegExp(q as string, 'i')] } }
        ];
    }

    const courses = await Course.find(filter)
        .select('title slug description thumbnail price originalPrice level ratingAverage totalStudents')
        .sort('-createdAt');

    res.status(200).json({
        status: 'success',
        results: courses.length,
        data: { courses },
    });
});

/**
 * Get single course detail by slug
 * NOTE: Stricter version - Hides videoUrls always. Use /lessons/:id to get video.
 */
export const getCourseBySlug = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    const course = await Course.findOne({ slug: req.params.slug, isPublished: true });

    if (!course) {
        return next(new AppError('Course not found', 404));
    }

    // Check enrollment if user is logged in
    let isEnrolled = false;
    const user = (req as any).user;
    if (user) {
        const enrollment = await Enrollment.findOne({ userId: user._id, courseId: course._id });
        if (enrollment) isEnrolled = true;
    }

    // Sanitize course data: ALWAYS hide video URLs and content here as per spec
    const sanitizedCourse = course.toObject();

    sanitizedCourse.sections.forEach((section: any) => {
        section.lessons.forEach((lesson: any) => {
            delete lesson.videoUrl;
            if (!isEnrolled && !lesson.isPreview) {
                delete lesson.content;
            }
        });
    });

    res.status(200).json({
        status: 'success',
        data: {
            course: sanitizedCourse,
            isEnrolled
        },
    });
});

/**
 * Get current user's enrolled courses
 */
export const getMyCourses = catchAsync(async (req: Request, res: Response) => {
    const userId = (req as any).user._id;
    const enrollments = await Enrollment.find({ userId }).populate({
        path: 'courseId',
        select: 'title slug thumbnail level totalStudents ratingAverage'
    });

    res.status(200).json({
        status: 'success',
        results: enrollments.length,
        data: { enrollments }
    });
});

/**
 * Get lesson detail (With enrollment check)
 */
export const getLesson = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    const { id: lessonId } = req.params;
    const userId = (req as any).user._id;

    // Find course that contains this lesson
    const course = await Course.findOne({ 'sections.lessons._id': lessonId });
    if (!course) {
        return next(new AppError('Lesson not found', 404));
    }

    // Extract lesson
    let lesson: any = null;
    course.sections.forEach(sec => {
        const found = (sec.lessons as any).id(lessonId);
        if (found) lesson = found.toObject();
    });

    if (!lesson) return next(new AppError('Lesson not found', 404));

    // Check availability
    if (!lesson.isPreview) {
        const enrollment = await Enrollment.findOne({ userId, courseId: course._id });
        if (!enrollment) {
            return next(new AppError('You must be enrolled to view this lesson', 403));
        }
    }

    res.status(200).json({
        status: 'success',
        data: {
            lesson,
            courseId: course._id
        }
    });
});

/**
 * Update lesson progress
 */
export const updateLessonProgress = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    const { id: lessonId } = req.params;
    const { isCompleted } = req.body;
    const userId = (req as any).user._id;

    const course = await Course.findOne({ 'sections.lessons._id': lessonId });
    if (!course) return next(new AppError('Lesson not found', 404));

    const enrollment = await Enrollment.findOne({ userId, courseId: course._id });
    if (!enrollment) return next(new AppError('Enrollment not found', 403));

    if (isCompleted) {
        // Add to completed if not already
        const alreadyCompleted = enrollment.completedLessons.some(id => id.toString() === lessonId);
        if (!alreadyCompleted) {
            enrollment.completedLessons.push(lessonId as any);

            // Recalculate progress
            let totalLessons = 0;
            course.sections.forEach(sec => totalLessons += sec.lessons.length);
            enrollment.progressPercent = Math.round((enrollment.completedLessons.length / totalLessons) * 100);

            if (enrollment.progressPercent === 100) enrollment.isCompleted = true;
        }
    }

    enrollment.lastAccessLessonId = lessonId as any;
    await enrollment.save();

    res.status(200).json({
        status: 'success',
        data: { enrollment }
    });
});

/**
 * Get all categories
 */
export const getCategories = catchAsync(async (_req: Request, res: Response) => {
    const categories = await Category.find().sort('order');
    res.status(200).json({
        status: 'success',
        results: categories.length,
        data: { categories }
    });
});

/**
 * Get certificate (Mock)
 */
export const getCertificate = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    const { courseId } = req.params;
    const userId = (req as any).user._id;

    const enrollment = await Enrollment.findOne({ userId, courseId });
    if (!enrollment || enrollment.progressPercent < 100) {
        return next(new AppError('You must complete the course to download the certificate', 403));
    }

    res.status(200).json({
        status: 'success',
        message: 'Certificate generated',
        certificateUrl: `http://cdn.lms.com/certificates/${userId}-${courseId}.pdf`
    });
});
