import mongoose, { Schema, Document } from 'mongoose';

export interface ICoupon extends Document {
    code: string;
    discountType: 'percentage' | 'fixed';
    discountValue: number;
    minOrderAmount: number;
    expiryDate: Date;
    usageLimit?: number;
    usageCount: number;
    isActive: boolean;
}

const CouponSchema: Schema = new Schema(
    {
        code: { type: String, required: true, unique: true, uppercase: true, trim: true },
        discountType: { type: String, enum: ['percentage', 'fixed'], default: 'percentage' },
        discountValue: { type: Number, required: true },
        minOrderAmount: { type: Number, default: 0 },
        expiryDate: { type: Date, required: true },
        usageLimit: { type: Number },
        usageCount: { type: Number, default: 0 },
        isActive: { type: Boolean, default: true },
    },
    {
        timestamps: true,
    }
);

export default mongoose.model<ICoupon>('Coupon', CouponSchema);
