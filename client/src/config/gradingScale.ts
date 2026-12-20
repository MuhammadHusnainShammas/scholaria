import type { GradingScaleEntry } from "../types/cgpa";

export const MAX_GPA = 4.0;

export const DEFAULT_GRADING_SCALE: GradingScaleEntry[] = [
  { minMarks: 85, maxMarks: 100, grade: "A", gradePoints: 4.0 },
  { minMarks: 80, maxMarks: 84, grade: "A-", gradePoints: 3.67 },
  { minMarks: 75, maxMarks: 79, grade: "B+", gradePoints: 3.33 },
  { minMarks: 71, maxMarks: 74, grade: "B", gradePoints: 3.0 },
  { minMarks: 68, maxMarks: 70, grade: "B-", gradePoints: 2.67 },
  { minMarks: 64, maxMarks: 67, grade: "C+", gradePoints: 2.33 },
  { minMarks: 61, maxMarks: 63, grade: "C", gradePoints: 2.0 },
  { minMarks: 58, maxMarks: 60, grade: "C-", gradePoints: 1.67 },
  { minMarks: 54, maxMarks: 57, grade: "D+", gradePoints: 1.33 },
  { minMarks: 50, maxMarks: 53, grade: "D", gradePoints: 1.0 },
  { minMarks: 0, maxMarks: 49, grade: "F", gradePoints: 0.0 },
];
