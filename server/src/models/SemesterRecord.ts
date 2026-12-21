import mongoose, { Document, Schema } from 'mongoose';

// 1. Sub-document Interface for each Subject / Course Grade inside a Semester
export interface ICourseGrade {
    _id?: mongoose.Types.ObjectId;
    courseCode?: string;
    courseTitle: string;
    creditHours: number;
    marks: number;
    letterGrade: string;
    gradePoint: number;
}

// 2. Main TypeScript Interface for SemesterRecord
export interface ISemesterRecord extends Document {
    student: mongoose.Types.ObjectId;
    semesterNumber: number;
    semesterLabel: string;
    courses: ICourseGrade[];
    totalCredits: number;
    sgpa: number;
    createdAt: Date;
    updatedAt: Date;
}

// 3. Sub-schema for Course Grades
const courseGradeSchema = new Schema<ICourseGrade>(
    {
        courseCode: {
            type: String,
            uppercase: true,
            trim: true,
            default: '',
        },
        courseTitle: {
            type: String,
            required: [true, 'Subject/course title is required'],
            trim: true,
        },
        creditHours: {
            type: Number,
            required: [true, 'Credit hours are required'],
            min: 0.5,
            max: 12,
        },
        marks: {
            type: Number,
            required: [true, 'Marks are required'],
            min: 0,
            max: 100,
        },
        letterGrade: {
            type: String,
            required: [true, 'Letter grade is required'],
            uppercase: true,
            trim: true,
        },
        gradePoint: {
            type: Number,
            required: [true, 'Grade point is required'],
            min: 0.0,
            max: 4.0,
        },
    },
    { _id: true }
);

// 4. Main Mongoose Schema
const semesterRecordSchema = new Schema<ISemesterRecord>(
    {
        student: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: [true, 'Student reference is required'],
        },
        semesterNumber: {
            type: Number,
            required: [true, 'Semester number is required'],
            min: 1,
            max: 16,
        },
        semesterLabel: {
            type: String,
            required: [true, 'Semester label is required (e.g., Fall 2024)'],
            trim: true,
        },
        courses: {
            type: [courseGradeSchema],
            default: [],
        },
        totalCredits: {
            type: Number,
            required: true,
            default: 0,
            min: 0,
        },
        sgpa: {
            type: Number,
            required: true,
            default: 0.0,
            min: 0.0,
            max: 4.0,
        },
    },
    {
        timestamps: true,
    }
);

// Ensure one unique record per semester number for each student
semesterRecordSchema.index({ student: 1, semesterNumber: 1 }, { unique: true });

const SemesterRecord = mongoose.model<ISemesterRecord>(
    'SemesterRecord',
    semesterRecordSchema
);
export default SemesterRecord;
