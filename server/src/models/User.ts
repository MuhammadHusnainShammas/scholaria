import mongoose, { Document, Schema } from 'mongoose';
import bcrypt from 'bcryptjs';

// 1. TypeScript Interface for User Document
export type UserRole = 'ADMIN' | 'TEACHER' | 'STUDENT';
export type StudentDisplayPreference = 'name' | 'rollNumber' | 'both';

export interface IUser extends Document {
    name: string;
    email: string;
    password: string;
    role: UserRole;
    isActive: boolean;
    profilePicture?: string;
    displayPreference: StudentDisplayPreference;
    createdAt: Date;
    updatedAt: Date;
    comparePassword(candidatePassword: string): Promise<boolean>;
}

// 2. Mongoose Schema
const userSchema = new Schema<IUser>(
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
        password: {
            type: String,
            required: [true, 'Password is required'],
            minlength: [6, 'Password must be at least 6 characters'],
            select: false, // Password will not be returned in queries by default
        },
        role: {
            type: String,
            enum: ['ADMIN', 'TEACHER', 'STUDENT'],
            required: [true, 'Role is required'],
            default: 'STUDENT',
        },
        isActive: {
            type: Boolean,
            default: true,
        },
        profilePicture: {
            type: String,
            trim: true,
        },
        displayPreference: {
            type: String,
            enum: ['name', 'rollNumber', 'both'],
            default: 'both',
        },
    },
    {
        timestamps: true,
    }
);

// 3. Hash password automatically before saving
userSchema.pre('save', async function () {
    if (!this.isModified('password')) return;
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
});

// 4. Instance method to verify password on login
userSchema.methods.comparePassword = async function (
    candidatePassword: string
): Promise<boolean> {
    return bcrypt.compare(candidatePassword, this.password);
};

const User = mongoose.model<IUser>('User', userSchema);
export default User;