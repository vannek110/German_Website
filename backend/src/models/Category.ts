import mongoose, { Schema, Document } from 'mongoose';

export interface ICategory extends Document {
    title: string;
    slug: string;
    description?: string;
    thumbnail?: string;
    order: number;
}

const CategorySchema: Schema = new Schema(
    {
        title: { type: String, required: true, trim: true },
        slug: { type: String, required: true, unique: true },
        description: { type: String },
        thumbnail: { type: String },
        order: { type: Number, default: 0 },
    },
    {
        timestamps: true,
    }
);

export default mongoose.model<ICategory>('Category', CategorySchema);
