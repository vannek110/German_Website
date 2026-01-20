import { Request, Response, NextFunction } from 'express';
import Deck from '../../models/Deck';
import Card from '../../models/Card';
import catchAsync from '../../utils/catchAsync';
import AppError from '../../utils/AppError';

// --- Deck Admin ---

export const createDeck = catchAsync(async (req: Request, res: Response) => {
    req.body.author = (req as any).user._id;
    const deck = await Deck.create(req.body);
    res.status(201).json({ status: 'success', data: { deck } });
});

export const updateDeck = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    const deck = await Deck.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!deck) return next(new AppError('Deck not found', 404));
    res.status(200).json({ status: 'success', data: { deck } });
});

export const deleteDeck = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    const deck = await Deck.findByIdAndDelete(req.params.id);
    if (!deck) return next(new AppError('Deck not found', 404));
    // Optional: delete all cards in deck
    await Card.deleteMany({ deckId: req.params.id });
    res.status(204).json({ status: 'success', data: null });
});

// --- Card Admin ---

export const createCard = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    const deck = await Deck.findById(req.params.deckId);
    if (!deck) return next(new AppError('Deck not found', 404));

    const card = await Card.create({
        ...req.body,
        deckId: req.params.deckId
    });

    // Increment totalCards in Deck
    deck.totalCards += 1;
    await deck.save();

    res.status(201).json({ status: 'success', data: { card } });
});

export const updateCard = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    const card = await Card.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!card) return next(new AppError('Card not found', 404));
    res.status(200).json({ status: 'success', data: { card } });
});

export const deleteCard = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    const card = await Card.findByIdAndDelete(req.params.id);
    if (!card) return next(new AppError('Card not found', 404));

    // Decrement totalCards in Deck
    await Deck.findByIdAndUpdate(card.deckId, { $inc: { totalCards: -1 } });

    res.status(204).json({ status: 'success', data: null });
});

export const getAllDecks = catchAsync(async (_req: Request, res: Response) => {
    const decks = await Deck.find().populate('author', 'nameemail').sort('-createdAt');
    res.status(200).json({ status: 'success', results: decks.length, data: { decks } });
});

export const getCardsByDeck = catchAsync(async (req: Request, res: Response) => {
    const cards = await Card.find({ deckId: req.params.deckId }).sort('createdAt');
    res.status(200).json({ status: 'success', results: cards.length, data: { cards } });
});

/**
 * Import cards from Excel/CSV (Mock)
 */
export const importCards = catchAsync(async (_req: Request, res: Response) => {
    // Real implementation would use 'xlsx' or 'csv-parser'
    res.status(200).json({ status: 'success', message: 'Import started in background' });
});
