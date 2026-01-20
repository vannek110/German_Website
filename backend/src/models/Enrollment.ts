import mongoose, { Schema, Document } from 'mongoose';

export interface IEnrollment extends Document {
    userId: mongoose.Types.ObjectId;
    courseId: mongoose.Types.ObjectId;
    completedLessons: mongoose.Types.ObjectId[];
    lastAccessLessonId?: mongoose.Types.ObjectId;
    progressPercent: number;
    isCompleted: boolean;
    enrolledAt: Date;
}

const EnrollmentSchema: Schema = new Schema(
    {
        userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
        courseId: { type: Schema.Types.ObjectId, ref: 'Course', required: true },
        completedLessons: [{ type: Schema.Types.ObjectId }],
        lastAccessLessonId: { type: Schema.Types.ObjectId },
        progressPercent: { type: Number, default: 0 },
        isCompleted: { type: Boolean, default: false },
        enrolledAt: { type: Date, default: Date.now },
    },
    {
        timestamps: true,
    }
);

// Compound index to ensure a user can only enroll in a course once
EnrollmentSchema.index({ userId: 1, courseId: 1 }, { unique: true });

export default mongoose.model<IEnrollment>('Enrollment', EnrollmentSchema);
