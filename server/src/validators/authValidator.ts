import { z } from 'zod';

const objectIdRegex = /^[a-fA-F0-9]{24}$/;

export const registerSchema = z
    .object({
        name: z
            .string()
            .trim()
            .min(2, 'Name must be at least 2 characters')
            .max(60, 'Name cannot exceed 60 characters')
            .optional(),

        firstName: z
            .string()
            .trim()
            .min(3, 'First name must be at least 3 characters')
            .max(15, 'First name cannot exceed 15 characters')
            .optional(),

        lastName: z
            .string()
            .trim()
            .min(3, 'Last name must be at least 3 characters')
            .max(15, 'Last name cannot exceed 15 characters')
            .optional(),

        email: z
            .string()
            .trim()
            .email('Invalid email address')
            .transform((val) => val.toLowerCase()),

        password: z
            .string()
            .min(8, 'Password must be at least 8 characters')
            .max(128, 'Password cannot exceed 128 characters'),

        confirmPassword: z.string().optional(),

        role: z.enum(['STUDENT', 'TEACHER', 'ADMIN']).default('STUDENT'),

        // Sent by client SignUpForm (5-digit university ID, e.g. "27194")
        universityId: z
            .string()
            .trim()
            .length(5, 'University ID must be exactly 5 digits')
            .regex(
                /^[1-9]\d{4}$/,
                'University ID must contain only digits and cannot start with 0'
            )
            .optional(),

        // Optional profile fields for creating StudentProfile / TeacherProfile on register
        rollNumber: z.string().trim().min(1).max(30).optional(),
        employeeId: z.string().trim().min(1).max(30).optional(),
        department: z
            .string()
            .trim()
            .regex(objectIdRegex, 'Department must be a valid MongoDB ObjectId')
            .optional(),
        batch: z.string().trim().min(1).max(30).optional(),
        currentSemester: z.number().int().min(1).max(8).optional(),
        designation: z.string().trim().min(1).max(60).optional(),
        specialization: z.array(z.string().trim().min(1)).optional(),
    })
    .refine(
        (data) => Boolean(data.name || (data.firstName && data.lastName)),
        {
            message: 'Either name or both firstName and lastName are required',
            path: ['firstName'],
        }
    )
    .refine(
        (data) =>
            data.confirmPassword === undefined ||
            data.password === data.confirmPassword,
        {
            message: 'Passwords do not match',
            path: ['confirmPassword'],
        }
    );

export const loginSchema = z.object({
    email: z
        .string()
        .trim()
        .email('Invalid email address')
        .transform((val) => val.toLowerCase()),

    password: z.string().min(1, 'Password is required'),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
