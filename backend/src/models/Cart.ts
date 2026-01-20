import mongoose, { Schema, Document } from 'mongoose';

export interface ICartItem {
    courseId: mongoose.Types.ObjectId;
}

export interface ICart extends Document {
    userId: mongoose.Types.ObjectId;
    items: ICartItem[];
}

const CartSchema: Schema = new Schema(
    {
        userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
        items: [
            {
                courseId: { type: Schema.Types.ObjectId, ref: 'Course', required: true },
            },
        ],
    },
    {
        timestamps: true,
    }
);

export default mongoose.model<ICart>('Cart', CartSchema);
