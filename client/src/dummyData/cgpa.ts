import type { Semester } from "../types/cgpa";
import { buildSubjectRecord } from "../utils/cgpaCalculations";

export const initialSemesters: Semester[] = [
  {
    id: "sem-1",
    number: 1,
    name: "Semester 1 — Fall 2023",
    subjects: [
      buildSubjectRecord("sub-101", "Programming Fundamentals", 4, 82),
      buildSubjectRecord("sub-102", "Calculus & Analytical Geometry", 3, 74),
      buildSubjectRecord("sub-103", "Applied Physics", 3, 78),
      buildSubjectRecord("sub-104", "English Composition", 3, 86),
    ],
  },
  {
    id: "sem-2",
    number: 2,
    name: "Semester 2 — Spring 2024",
    subjects: [
      buildSubjectRecord("sub-201", "Object-Oriented Programming", 4, 88),
      buildSubjectRecord("sub-202", "Discrete Structures", 3, 76),
      buildSubjectRecord("sub-203", "Digital Logic Design", 3, 71),
      buildSubjectRecord("sub-204", "Communication Skills", 3, 81),
    ],
  },
  {
    id: "sem-3",
    number: 3,
    name: "Semester 3 — Fall 2024",
    subjects: [
      buildSubjectRecord("sub-301", "Data Structures & Algorithms", 4, 85),
      buildSubjectRecord("sub-302", "Computer Organization & Assembly", 3, 79),
      buildSubjectRecord("sub-303", "Linear Algebra", 3, 73),
      buildSubjectRecord("sub-304", "Software Engineering", 3, 84),
    ],
  },
  {
    id: "sem-4",
    number: 4,
    name: "Semester 4 — Spring 2025",
    subjects: [
      buildSubjectRecord("sub-401", "Database Systems", 4, 90),
      buildSubjectRecord("sub-402", "Operating Systems", 4, 83),
      buildSubjectRecord("sub-403", "Design & Analysis of Algorithms", 3, 86),
      buildSubjectRecord("sub-404", "Probability & Statistics", 3, 77),
    ],
  },
];
