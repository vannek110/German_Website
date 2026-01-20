import { Request, Response, NextFunction } from 'express';
import Course from '../../models/Course';
import AppError from '../../utils/AppError';
import catchAsync from '../../utils/catchAsync';
import { slugify } from '../../utils/slugify';

/**
 * Get all courses (Admin)
 */
export const getAllCourses = catchAsync(async (_req: Request, res: Response) => {
    const courses = await Course.find().sort('-createdAt');
    res.status(200).json({
        status: 'success',
        results: courses.length,
        data: { courses },
    });
});

/**
 * Create a new course
 */
export const createCourse = catchAsync(async (req: Request, res: Response) => {
    if (!req.body.slug && req.body.title) {
        req.body.slug = slugify(req.body.title);
    }

    // Set instructor from current user
    req.body.instructor = (req as any).user._id;

    const newCourse = await Course.create(req.body);

    res.status(201).json({
        status: 'success',
        data: { course: newCourse },
    });
});

/**
 * Get course detail
 */
export const getCourse = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    const course = await Course.findById(req.params.id);

    if (!course) {
        return next(new AppError('No course found with that ID', 404));
    }

    res.status(200).json({
        status: 'success',
        data: { course },
    });
});

/**
 * Update course
 */
export const updateCourse = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    if (req.body.title) {
        req.body.slug = slugify(req.body.title);
    }

    const course = await Course.findByIdAndUpdate(req.params.id, req.body, {
        new: true,
        runValidators: true,
    });

    if (!course) {
        return next(new AppError('No course found with that ID', 404));
    }

    res.status(200).json({
        status: 'success',
        data: { course },
    });
});

/**
 * Delete course
 */
export const deleteCourse = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    const course = await Course.findByIdAndDelete(req.params.id);

    if (!course) {
        return next(new AppError('No course found with that ID', 404));
    }

    res.status(204).json({
        status: 'success',
        data: null,
    });
});

/**
 * Add Section to Course
 */
export const addSection = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    const course = await Course.findById(req.params.courseId);

    if (!course) {
        return next(new AppError('No course found with that ID', 404));
    }

    course.sections.push(req.body);
    await course.save();

    res.status(200).json({
        status: 'success',
        data: { course },
    });
});

/**
 * Update Section
 */
export const updateSection = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    const course = await Course.findOne({ 'sections._id': req.params.id });
    if (!course) return next(new AppError('Section not found', 404));

    const section = (course.sections as any).id(req.params.id);
    Object.assign(section, req.body);
    await course.save();

    res.status(200).json({ status: 'success', data: { course } });
});

/**
 * Delete Section
 */
export const deleteSection = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    const course = await Course.findOne({ 'sections._id': req.params.id });
    if (!course) return next(new AppError('Section not found', 404));

    (course.sections as any).id(req.params.id).remove();
    await course.save();

    res.status(204).json({ status: 'success', data: null });
});

/**
 * Update Lesson
 */
export const updateLesson = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    const course = await Course.findOne({ 'sections.lessons._id': req.params.id });
    if (!course) return next(new AppError('Lesson not found', 404));

    let lesson: any;
    course.sections.forEach(sec => {
        const found = (sec.lessons as any).id(req.params.id);
        if (found) lesson = found;
    });

    Object.assign(lesson, req.body);
    await course.save();

    res.status(200).json({ status: 'success', data: { course } });
});

/**
 * Delete Lesson
 */
export const deleteLesson = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    const course = await Course.findOne({ 'sections.lessons._id': req.params.id });
    if (!course) return next(new AppError('Lesson not found', 404));

    course.sections.forEach(sec => {
        const found = (sec.lessons as any).id(req.params.id);
        if (found) found.remove();
    });

    await course.save();

    res.status(204).json({ status: 'success', data: null });
});

/**
 * Add Lesson to Section
 */
export const addLesson = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    const course = await Course.findById(req.params.courseId);

    if (!course) {
        return next(new AppError('No course found with that ID', 404));
    }

    const section = (course.sections as any).id(req.params.sectionId);
    if (!section) {
        return next(new AppError('No section found with that ID', 404));
    }

    section.lessons.push(req.body);
    await course.save();

    res.status(200).json({
        status: 'success',
        data: { course },
    });
});
