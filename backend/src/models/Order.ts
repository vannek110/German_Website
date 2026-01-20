import mongoose, { Schema, Document } from 'mongoose';

export interface IOrderItem {
    courseId: mongoose.Types.ObjectId;
    price: number;
}

export interface IOrder extends Document {
    userId: mongoose.Types.ObjectId;
    items: IOrderItem[];
    totalAmount: number;
    status: 'pending' | 'success' | 'failed' | 'cancelled';
    paymentMethod: 'vnpay' | 'momo' | 'bank_transfer';
    paymentId?: string;
    createdAt: Date;
    updatedAt: Date;
}

const OrderSchema: Schema = new Schema(
    {
        userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
        items: [
            {
                courseId: { type: Schema.Types.ObjectId, ref: 'Course', required: true },
                price: { type: Number, required: true },
            },
        ],
        totalAmount: { type: Number, required: true },
        status: {
            type: String,
            enum: ['pending', 'success', 'failed', 'cancelled'],
            default: 'pending',
        },
        paymentMethod: {
            type: String,
            enum: ['vnpay', 'momo', 'bank_transfer'],
            default: 'vnpay',
        },
        paymentId: { type: String },
    },
    {
        timestamps: true,
    }
);

export default mongoose.model<IOrder>('Order', OrderSchema);
