import mongoose, { Schema, Document } from 'mongoose';

export interface IDeck extends Document {
    title: string;
    description?: string;
    thumbnail?: string;
    author: mongoose.Types.ObjectId;
    courseId?: mongoose.Types.ObjectId;
    level: 'A1' | 'A2' | 'B1' | 'B2';
    totalCards: number;
    isPublic: boolean;
    createdAt: Date;
    updatedAt: Date;
}

const DeckSchema: Schema = new Schema(
    {
        title: { type: String, required: true, trim: true },
        description: { type: String },
        thumbnail: { type: String },
        author: { type: Schema.Types.ObjectId, ref: 'User', required: true },
        courseId: { type: Schema.Types.ObjectId, ref: 'Course' },
        level: { type: String, enum: ['A1', 'A2', 'B1', 'B2'], default: 'A1' },
        totalCards: { type: Number, default: 0 },
        isPublic: { type: Boolean, default: true },
    },
    {
        timestamps: true,
    }
);

export default mongoose.model<IDeck>('Deck', DeckSchema);
