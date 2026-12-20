import { DEFAULT_GRADING_SCALE } from "../config/gradingScale";
import type {
  CumulativeStats,
  GradingScaleEntry,
  Semester,
  SemesterStats,
  Subject,
} from "../types/cgpa";

export function getGradeFromMarks(
  marks: number,
  gradingScale: GradingScaleEntry[] = DEFAULT_GRADING_SCALE,
): { grade: string; gradePoints: number } {
  if (!Number.isFinite(marks)) {
    return { grade: "F", gradePoints: 0 };
  }

  const rounded = Math.round(Math.min(100, Math.max(0, marks)));
  const entry = gradingScale.find(
    (item) => rounded >= item.minMarks && rounded <= item.maxMarks,
  );

  if (!entry) {
    return { grade: "F", gradePoints: 0 };
  }

  return {
    grade: entry.grade,
    gradePoints: entry.gradePoints,
  };
}

export function buildSubjectRecord(
  id: string,
  name: string,
  creditHours: number,
  marks: number,
  gradingScale: GradingScaleEntry[] = DEFAULT_GRADING_SCALE,
): Subject {
  const { grade, gradePoints } = getGradeFromMarks(marks, gradingScale);
  return {
    id,
    name: name.trim(),
    creditHours,
    marks,
    grade,
    gradePoints,
  };
}

export function calculateSemesterStats(subjects: Subject[]): SemesterStats {
  if (subjects.length === 0) {
    return { sgpa: 0, creditHours: 0, subjectCount: 0 };
  }

  let totalCredits = 0;
  let totalQualityPoints = 0;

  for (const subject of subjects) {
    totalCredits += subject.creditHours;
    totalQualityPoints += subject.gradePoints * subject.creditHours;
  }

  return {
    sgpa: totalCredits > 0 ? totalQualityPoints / totalCredits : 0,
    creditHours: totalCredits,
    subjectCount: subjects.length,
  };
}

export function calculateCumulativeStats(
  semesters: Semester[],
): CumulativeStats {
  let totalCredits = 0;
  let totalQualityPoints = 0;
  let completedSemesters = 0;
  let totalSubjects = 0;

  const sorted = [...semesters].sort((a, b) => a.number - b.number);
  let latestSgpa: number | null = null;

  for (const semester of sorted) {
    const semStats = calculateSemesterStats(semester.subjects);
    totalSubjects += semStats.subjectCount;

    if (semStats.subjectCount > 0 && semStats.creditHours > 0) {
      completedSemesters += 1;
      latestSgpa = semStats.sgpa;
    }

    for (const subject of semester.subjects) {
      totalCredits += subject.creditHours;
      totalQualityPoints += subject.gradePoints * subject.creditHours;
    }
  }

  return {
    cgpa: totalCredits > 0 ? totalQualityPoints / totalCredits : 0,
    totalCreditHours: totalCredits,
    completedSemesters,
    totalSubjects,
    latestSgpa,
  };
}
