import mongoose, { Schema, Document } from 'mongoose';

export interface ICard extends Document {
    deckId: mongoose.Types.ObjectId;
    front: string; // The term/question
    back: string;  // The definition/answer
    example?: string;
    image?: string;
    audio?: string;
    createdAt: Date;
    updatedAt: Date;
}

const CardSchema: Schema = new Schema(
    {
        deckId: { type: Schema.Types.ObjectId, ref: 'Deck', required: true },
        front: { type: String, required: true, trim: true },
        back: { type: String, required: true, trim: true },
        example: { type: String },
        image: { type: String },
        audio: { type: String },
    },
    {
        timestamps: true,
    }
);

// Indexing for faster lookup by deck
CardSchema.index({ deckId: 1 });

export default mongoose.model<ICard>('Card', CardSchema);
