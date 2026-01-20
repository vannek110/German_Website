import { Request, Response } from 'express';
import Deck from '../../models/Deck';
import catchAsync from '../../utils/catchAsync';
import AppError from '../../utils/AppError';

/**
 * Get all public decks
 */
export const getAllDecks = catchAsync(async (_req: Request, res: Response) => {
    const decks = await Deck.find({ isPublic: true }).sort('-createdAt');
    res.status(200).json({
        status: 'success',
        results: decks.length,
        data: { decks }
    });
});

/**
 * Get deck by ID
 */
export const getDeck = catchAsync(async (req: Request, res: Response, next) => {
    const deck = await Deck.findById(req.params.id);
    if (!deck) {
        return next(new AppError('Deck not found', 404));
    }
    res.status(200).json({
        status: 'success',
        data: { deck }
    });
});

/**
 * Get decks associated with a course
 */
export const getDecksByCourse = catchAsync(async (req: Request, res: Response) => {
    const decks = await Deck.find({ courseId: req.params.courseId, isPublic: true }).sort('-createdAt');
    res.status(200).json({
        status: 'success',
        results: decks.length,
        data: { decks }
    });
});
