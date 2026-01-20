import mongoose, { Schema, Document } from 'mongoose';

export interface IComment extends Document {
    user: mongoose.Types.ObjectId;
    lessonId: string; // ID of the lesson within the course document
    courseId: mongoose.Types.ObjectId;
    content: string;
    parentId?: mongoose.Types.ObjectId;
    createdAt: Date;
    updatedAt: Date;
}

const CommentSchema: Schema = new Schema(
    {
        user: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },
        lessonId: {
            type: String, // String because it's a subdocument _id
            required: true,
        },
        courseId: {
            type: Schema.Types.ObjectId,
            ref: 'Course',
            required: true,
        },
        content: {
            type: String,
            required: true,
            trim: true,
        },
        parentId: {
            type: Schema.Types.ObjectId,
            ref: 'Comment',
            default: null,
        },
    },
    {
        timestamps: true,
    }
);

export default mongoose.model<IComment>('Comment', CommentSchema);
