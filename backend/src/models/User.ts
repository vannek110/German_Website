/**
 * User Model
 * 
 * Schema for User collection with:
 * - Authentication fields (email, password)
 * - Profile information
 * - Gamification (coins, streak)
 * - Role-based access control
 */

import mongoose, { Schema, Document } from 'mongoose';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';

export interface IUser extends Document {
    name: string;
    email: string;
    passwordHash: string;
    role: 'student' | 'admin' | 'instructor';

    // Profile
    avatar?: string;
    bio?: string;

    // Gamification
    coins: number;
    streak: number;
    lastStudyDate?: Date;

    isVerified: boolean;
    verificationToken?: string;
    verificationTokenExpires?: Date;
    refreshToken?: string; // To store current refresh token for session management
    passwordResetToken?: string;
    passwordResetExpires?: Date;
    passwordChangedAt?: Date;
    createdAt: Date;
    updatedAt: Date;
    correctPassword(candidatePassword: string): Promise<boolean>;
    changedPasswordAfter(JWTTimestamp: number): boolean;
}

const UserSchema: Schema = new Schema(
    {
        name: {
            type: String,
            required: [true, 'Name is required'],
            trim: true,
        },
        email: {
            type: String,
            required: [true, 'Email is required'],
            unique: true,
            lowercase: true,
            trim: true,
        },
        passwordHash: {
            type: String,
            required: [true, 'Password is required'],
            select: false, // Don't return password by default
        },
        role: {
            type: String,
            enum: ['student', 'admin', 'instructor'],
            default: 'student',
        },
        avatar: {
            type: String,
            default: '',
        },
        bio: {
            type: String,
            default: '',
        },
        coins: {
            type: Number,
            default: 0,
        },
        streak: {
            type: Number,
            default: 0,
        },
        lastStudyDate: Date,
        isVerified: {
            type: Boolean,
            default: false,
        },
        verificationToken: String,
        verificationTokenExpires: Date,
        refreshToken: {
            type: String,
            select: false,
        },
        passwordResetToken: String,
        passwordResetExpires: Date,
        passwordChangedAt: Date,
    },
    {
        timestamps: true,
    }
);

// Hash password before saving and set passwordChangedAt
UserSchema.pre('save', async function (this: any) {
    if (!this.isModified('passwordHash')) return;
    this.passwordHash = await bcrypt.hash(this.passwordHash, 12);

    if (!this.isNew) {
        this.passwordChangedAt = new Date(Date.now() - 1000); // Subtract 1s to ensure token creation > password change
    }
});

// Instance method to check password
UserSchema.methods.correctPassword = async function (candidatePassword: string): Promise<boolean> {
    return await bcrypt.compare(candidatePassword, this.passwordHash);
};

// Instance method to check if password was changed after token issue
UserSchema.methods.changedPasswordAfter = function (JWTTimestamp: number): boolean {
    if (this.passwordChangedAt) {
        const changedTimestamp = parseInt(`${this.passwordChangedAt.getTime() / 1000}`, 10);
        return JWTTimestamp < changedTimestamp;
    }
    return false;
};

// Create password reset token
UserSchema.methods.createPasswordResetToken = function (): string {
    const resetToken = crypto.randomBytes(32).toString('hex');
    this.passwordResetToken = crypto.createHash('sha256').update(resetToken).digest('hex');
    this.passwordResetExpires = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes
    return resetToken;
};

// Create email verification token
UserSchema.methods.createVerificationToken = function (): string {
    const verifyToken = crypto.randomBytes(32).toString('hex');
    this.verificationToken = crypto.createHash('sha256').update(verifyToken).digest('hex');
    this.verificationTokenExpires = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours
    return verifyToken;
};

// Indexes
UserSchema.index({ email: 1 });

export default mongoose.model<IUser>('User', UserSchema);
