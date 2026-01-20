import mongoose, { Schema, Document } from 'mongoose';

export interface ICardProgress extends Document {
    userId: mongoose.Types.ObjectId;
    cardId: mongoose.Types.ObjectId;
    deckId: mongoose.Types.ObjectId; // Denormalized for easier filtering
    easeFactor: number; // EF
    interval: number;   // I (in days)
    repetitions: number; // N
    nextReviewDate: Date;
    lastReviewedAt: Date;
}

const CardProgressSchema: Schema = new Schema(
    {
        userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
        cardId: { type: Schema.Types.ObjectId, ref: 'Card', required: true },
        deckId: { type: Schema.Types.ObjectId, ref: 'Deck', required: true },
        easeFactor: { type: Number, default: 2.5 }, // Standard starting EF
        interval: { type: Number, default: 0 },    // 0 days initially
        repetitions: { type: Number, default: 0 }, // 0 repetitions initially
        nextReviewDate: { type: Date, default: Date.now },
        lastReviewedAt: { type: Date, default: Date.now },
    },
    {
        timestamps: true,
    }
);

// Compound index for unique user-card progress
CardProgressSchema.index({ userId: 1, cardId: 1 }, { unique: true });
// Index for finding cards due for review in a specific deck
CardProgressSchema.index({ userId: 1, deckId: 1, nextReviewDate: 1 });

export default mongoose.model<ICardProgress>('CardProgress', CardProgressSchema);
