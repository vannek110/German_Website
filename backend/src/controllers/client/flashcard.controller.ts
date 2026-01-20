import { Request, Response, NextFunction } from 'express';
import Card from '../../models/Card';
import CardProgress from '../../models/CardProgress';
import flashcardService from '../../services/flashcard.service';
import catchAsync from '../../utils/catchAsync';
import AppError from '../../utils/AppError';

/**
 * Get cards due for review in a specific deck
 * Includes new cards (no progress yet) and due cards (nextReviewDate <= now)
 */
export const getReviewCards = catchAsync(async (req: Request, res: Response) => {
    const { id: deckId } = req.params;
    const userId = (req as any).user._id;

    // 1. Get IDs of cards already in progress
    const progressList = await CardProgress.find({ userId, deckId }).select('cardId nextReviewDate');
    const inProgressIds = progressList.map(p => p.cardId.toString());
    const dueCardIds = progressList
        .filter(p => p.nextReviewDate <= new Date())
        .map(p => p.cardId.toString());

    // 2. Get new cards (not in progress)
    const newCards = await Card.find({
        deckId,
        _id: { $nin: inProgressIds }
    }).limit(10); // Limit new cards per session

    // 3. Get due cards data
    const dueCards = await Card.find({
        _id: { $in: dueCardIds }
    });

    res.status(200).json({
        status: 'success',
        data: {
            newCards,
            dueCards,
            total: newCards.length + dueCards.length
        }
    });
});

/**
 * Submit review result for a card
 * Updates or creates CardProgress using SM-2
 */
export const submitReviewResult = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    const { id: cardId } = req.params;
    const { quality } = req.body; // 0-5
    const userId = (req as any).user._id;

    if (quality === undefined || quality < 0 || quality > 5) {
        return next(new AppError('Please provide a quality rating between 0 and 5', 400));
    }

    // 1. Check if card exists
    const card = await Card.findById(cardId);
    if (!card) {
        return next(new AppError('Card not found', 404));
    }

    // 2. Get or create progress
    let progress = await CardProgress.findOne({ userId, cardId });

    if (!progress) {
        progress = new CardProgress({
            userId,
            cardId,
            deckId: card.deckId,
            easeFactor: 2.5,
            interval: 0,
            repetitions: 0
        });
    }

    // 3. Calculate new stats using SM-2
    const sm2 = flashcardService.calculateSM2(
        quality,
        progress.repetitions,
        progress.easeFactor,
        progress.interval
    );

    // 4. Update progress
    progress.repetitions = sm2.repetitions;
    progress.easeFactor = sm2.easeFactor;
    progress.interval = sm2.interval;
    progress.nextReviewDate = flashcardService.getNextReviewDate(sm2.interval);
    progress.lastReviewedAt = new Date();

    await progress.save();

    res.status(200).json({
        status: 'success',
        data: {
            progress
        }
    });
});
