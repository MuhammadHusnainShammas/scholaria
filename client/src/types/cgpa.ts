export interface GradingScaleEntry {
  minMarks: number;
  maxMarks: number;
  grade: string;
  gradePoints: number;
}

export interface Subject {
  id: string;
  name: string;
  creditHours: number;
  marks: number;
  grade: string;
  gradePoints: number;
}

export interface Semester {
  id: string;
  number: number;
  name: string;
  subjects: Subject[];
}

export interface SemesterStats {
  sgpa: number;
  creditHours: number;
  subjectCount: number;
}

export interface CumulativeStats {
  cgpa: number;
  totalCreditHours: number;
  completedSemesters: number;
  totalSubjects: number;
  latestSgpa: number | null;
}
