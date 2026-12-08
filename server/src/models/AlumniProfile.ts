import mongoose, { Document, Schema } from 'mongoose';

// 1. TypeScript Interface for AlumniProfile
export interface IAlumniProfile extends Document {
    fullName: string;
    graduationYear: number;
    department: mongoose.Types.ObjectId;
    currentCompany: string;
    jobTitle: string;
    linkedinUrl?: string;
    isVerified: boolean;
    createdAt: Date;
    updatedAt: Date;
}

// 2. Mongoose Schema
const alumniProfileSchema = new Schema<IAlumniProfile>(
    {
        fullName: {
            type: String,
            required: [true, 'Full name is required'],
            trim: true,
        },
        graduationYear: {
            type: Number,
            required: [true, 'Graduation year is required'],
            min: 1950,
            max: 2100,
        },
        department: {
            type: Schema.Types.ObjectId,
            ref: 'Department',
            required: [true, 'Department reference is required'],
        },
        currentCompany: {
            type: String,
            required: [true, 'Current company is required'],
            trim: true,
        },
        jobTitle: {
            type: String,
            required: [true, 'Job title is required'],
            trim: true,
        },
        linkedinUrl: {
            type: String,
            trim: true,
        },
        isVerified: {
            type: Boolean,
            default: true,
        },
    },
    {
        timestamps: true,
    }
);

const AlumniProfile = mongoose.model<IAlumniProfile>(
    'AlumniProfile',
    alumniProfileSchema
);
export default AlumniProfile;