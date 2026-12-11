import { z } from "zod";

export const signInSchema = z.object({
  email: z.string().trim().email("Invalid email address"),

  password: z.string().min(8, "Password must be at least 8 characters"),
});

export const signUpSchema = z
  .object({
    firstName: z
      .string()
      .trim()
      .min(3, "First name must be at least 3 characters")
      .max(15, "First name cannot exceed 15 characters"),

    lastName: z
      .string()
      .trim()
      .min(3, "Last name must be at least 3 characters")
      .max(15, "Last name cannot exceed 15 characters"),

    email: z.string().trim().email("Invalid email address"),

    password: z.string().min(8, "Password must be at least 8 characters"),

    confirmPassword: z
      .string()
      .min(1, "Confirm password must be at least 8 characters"),

    universityId: z
      .string()
      .trim()
      .length(5, "University ID must be exactly 5 digits")
      .regex(
        /^[1-9]\d{4}$/,
        "University ID must contain only digits and cannot start with 0",
      ), // like 27194
    role: z.enum(["STUDENT", "TEACHER"]),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export type SignInFormData = z.infer<typeof signInSchema>;
export type SignUpFormData = z.infer<typeof signUpSchema>;
