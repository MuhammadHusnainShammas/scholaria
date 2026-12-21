import { NextFunction, Request, Response } from 'express';
import mongoose from 'mongoose';
import Department from '../models/Department';
import StudentProfile, { IStudentProfile } from '../models/StudentProfile';
import TeacherProfile, { ITeacherProfile } from '../models/TeacherProfile';
import User, {
    IUser,
    StudentDisplayPreference,
    UserRole,
} from '../models/User';
import { generateToken } from '../utils/generateToken';
import { LoginInput, RegisterInput } from '../validators/authValidator';

interface SerializedUser {
    _id: string;
    id: string;
    name: string;
    firstName: string;
    lastName: string;
    email: string;
    role: UserRole;
    isActive: boolean;
    profilePicture?: string;
    displayPreference: StudentDisplayPreference;
    createdAt: Date;
    updatedAt: Date;
}

const serializeUser = (user: IUser): SerializedUser => {
    const parts = user.name.trim().split(/\s+/);
    const firstName = parts[0] || '';
    const lastName = parts.slice(1).join(' ');

    return {
        _id: user._id.toString(),
        id: user._id.toString(),
        name: user.name,
        firstName,
        lastName,
        email: user.email,
        role: user.role,
        isActive: user.isActive,
        profilePicture: user.profilePicture,
        displayPreference: user.displayPreference ?? 'both',
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
    };
};

const fetchUserProfile = async (
    userId: mongoose.Types.ObjectId | string,
    role: UserRole
): Promise<IStudentProfile | ITeacherProfile | null> => {
    if (role === 'STUDENT') {
        return StudentProfile.findOne({ user: userId }).populate(
            'department',
            'name code'
        );
    }

    if (role === 'TEACHER') {
        return TeacherProfile.findOne({ user: userId }).populate(
            'department',
            'name code'
        );
    }

    return null;
};

// @desc    Register a new user (and optional role profile)
// @route   POST /api/auth/register
// @access  Public
export const register = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const {
            name,
            firstName,
            lastName,
            email,
            password,
            role,
            universityId,
            rollNumber,
            employeeId,
            department,
            batch,
            currentSemester,
            designation,
            specialization,
        } = req.body as RegisterInput;

        const existingUser = await User.findOne({ email });
        if (existingUser) {
            res.status(409).json({
                success: false,
                message: 'An account with this email already exists',
            });
            return;
        }

        const fullName = (name ?? `${firstName ?? ''} ${lastName ?? ''}`).trim();

        const studentRoll = (rollNumber ?? universityId)?.toUpperCase();
        const teacherEmpId = (employeeId ?? universityId)?.toUpperCase();

        const shouldCreateStudentProfile =
            role === 'STUDENT' && Boolean(department && studentRoll && batch);
        const shouldCreateTeacherProfile =
            role === 'TEACHER' &&
            Boolean(department && teacherEmpId && designation);

        if (shouldCreateStudentProfile || shouldCreateTeacherProfile) {
            const deptExists = await Department.exists({ _id: department });
            if (!deptExists) {
                res.status(400).json({
                    success: false,
                    message: 'Specified department does not exist',
                });
                return;
            }
        }

        if (shouldCreateStudentProfile && studentRoll) {
            const rollExists = await StudentProfile.exists({
                rollNumber: studentRoll,
            });
            if (rollExists) {
                res.status(409).json({
                    success: false,
                    message: 'A student with this roll number already exists',
                });
                return;
            }
        }

        if (shouldCreateTeacherProfile && teacherEmpId) {
            const empExists = await TeacherProfile.exists({
                employeeId: teacherEmpId,
            });
            if (empExists) {
                res.status(409).json({
                    success: false,
                    message: 'A teacher with this employee ID already exists',
                });
                return;
            }
        }

        const user = await User.create({
            name: fullName,
            email,
            password,
            role,
        });

        let profile: IStudentProfile | ITeacherProfile | null = null;

        try {
            if (shouldCreateStudentProfile && department && studentRoll && batch) {
                const created = await StudentProfile.create({
                    user: user._id,
                    rollNumber: studentRoll,
                    department,
                    batch,
                    ...(currentSemester !== undefined ? { currentSemester } : {}),
                });
                profile = await created.populate('department', 'name code');
            } else if (
                shouldCreateTeacherProfile &&
                department &&
                teacherEmpId &&
                designation
            ) {
                const created = await TeacherProfile.create({
                    user: user._id,
                    employeeId: teacherEmpId,
                    department,
                    designation,
                    ...(specialization !== undefined ? { specialization } : {}),
                });
                profile = await created.populate('department', 'name code');
            }
        } catch (profileError) {
            await User.findByIdAndDelete(user._id);
            throw profileError;
        }

        const token = generateToken({
            userId: user._id.toString(),
            role: user.role,
        });

        res.status(201).json({
            success: true,
            message: 'User registered successfully',
            token,
            user: serializeUser(user),
            profile,
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Authenticate user and return JWT
// @route   POST /api/auth/login
// @access  Public
export const login = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const { email, password } = req.body as LoginInput;

        const user = await User.findOne({ email }).select('+password');
        if (!user) {
            res.status(401).json({
                success: false,
                message: 'Invalid email or password',
            });
            return;
        }

        const isPasswordValid = await user.comparePassword(password);
        if (!isPasswordValid) {
            res.status(401).json({
                success: false,
                message: 'Invalid email or password',
            });
            return;
        }

        if (!user.isActive) {
            res.status(403).json({
                success: false,
                message: 'Account is deactivated. Please contact an administrator.',
            });
            return;
        }

        const profile = await fetchUserProfile(user._id, user.role);
        const token = generateToken({
            userId: user._id.toString(),
            role: user.role,
        });

        res.status(200).json({
            success: true,
            message: 'Login successful',
            token,
            user: serializeUser(user),
            profile,
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Get current logged-in user and role-specific profile
// @route   GET /api/auth/me
// @access  Protected
export const getMe = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        if (!req.user) {
            res.status(401).json({
                success: false,
                message: 'Not authorized',
            });
            return;
        }

        const user = await User.findById(req.user.userId);
        if (!user) {
            res.status(404).json({
                success: false,
                message: 'User not found',
            });
            return;
        }

        const profile = await fetchUserProfile(user._id, user.role);

        res.status(200).json({
            success: true,
            user: serializeUser(user),
            profile,
        });
    } catch (error) {
        next(error);
    }
};
