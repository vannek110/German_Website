import mongoose, { Schema, Document } from 'mongoose';

/**
 * Lesson Schema (Embedded in Section)
 */
interface ILesson {
    _id: mongoose.Types.ObjectId;
    title: string;
    type: 'video' | 'quiz' | 'text';
    videoUrl?: string;
    duration?: number;
    isPreview: boolean;
    content?: string;
}

const LessonSchema = new Schema({
    title: { type: String, required: true },
    type: { type: String, enum: ['video', 'quiz', 'text'], default: 'video' },
    videoUrl: String,
    duration: Number,
    isPreview: { type: Boolean, default: false },
    content: String,
});

/**
 * Section Schema (Embedded in Course)
 */
interface ISection {
    _id: mongoose.Types.ObjectId;
    title: string;
    lessons: ILesson[];
}

const SectionSchema = new Schema({
    title: { type: String, required: true },
    lessons: [LessonSchema],
});

/**
 * Course Schema
 */
export interface ICourse extends Document {
    title: string;
    slug: string;
    description: string;
    thumbnail: string;
    price: number;
    originalPrice: number;
    level: 'A1' | 'A2' | 'B1' | 'B2';
    tags: string[];
    category: mongoose.Types.ObjectId;
    sections: mongoose.Types.DocumentArray<ISection>;
    instructor: mongoose.Types.ObjectId;
    totalStudents: number;
    ratingAverage: number;
    isPublished: boolean;
    createdAt: Date;
    updatedAt: Date;
}

const CourseSchema: Schema = new Schema(
    {
        title: { type: String, required: [true, 'Course title is required'], trim: true },
        slug: { type: String, required: true, unique: true },
        description: { type: String, required: true },
        thumbnail: { type: String, required: true },
        price: { type: Number, default: 0 },
        originalPrice: { type: Number, default: 0 },
        level: { type: String, enum: ['A1', 'A2', 'B1', 'B2'], default: 'A1' },
        tags: [String],
        category: { type: Schema.Types.ObjectId, ref: 'Category' },
        sections: [SectionSchema],
        instructor: { type: Schema.Types.ObjectId, ref: 'User', required: true },
        totalStudents: { type: Number, default: 0 },
        ratingAverage: { type: Number, default: 0, min: 0, max: 5 },
        isPublished: { type: Boolean, default: false },
    },
    {
        timestamps: true,
    }
);

// Indexes
CourseSchema.index({ slug: 1 });
CourseSchema.index({ level: 1 });
CourseSchema.index({ isPublished: 1 });

export default mongoose.model<ICourse>('Course', CourseSchema);
