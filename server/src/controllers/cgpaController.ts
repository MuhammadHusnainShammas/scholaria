import { NextFunction, Request, Response } from 'express';
import mongoose from 'mongoose';
import SemesterRecord, { ICourseGrade, ISemesterRecord } from '../models/SemesterRecord';
import StudentProfile from '../models/StudentProfile';
import {
    BatchSubjectsInput,
    CreateSemesterInput,
    SubjectInput,
    UpdateSemesterInput,
} from '../validators/cgpaValidator';

export interface GradingScaleEntry {
    minMarks: number;
    maxMarks: number;
    grade: string;
    gradePoints: number;
}

export const DEFAULT_GRADING_SCALE: GradingScaleEntry[] = [
    { minMarks: 85, maxMarks: 100, grade: 'A', gradePoints: 4.0 },
    { minMarks: 80, maxMarks: 84, grade: 'A-', gradePoints: 3.67 },
    { minMarks: 75, maxMarks: 79, grade: 'B+', gradePoints: 3.33 },
    { minMarks: 71, maxMarks: 74, grade: 'B', gradePoints: 3.0 },
    { minMarks: 68, maxMarks: 70, grade: 'B-', gradePoints: 2.67 },
    { minMarks: 64, maxMarks: 67, grade: 'C+', gradePoints: 2.33 },
    { minMarks: 61, maxMarks: 63, grade: 'C', gradePoints: 2.0 },
    { minMarks: 58, maxMarks: 60, grade: 'C-', gradePoints: 1.67 },
    { minMarks: 54, maxMarks: 57, grade: 'D+', gradePoints: 1.33 },
    { minMarks: 50, maxMarks: 53, grade: 'D', gradePoints: 1.0 },
    { minMarks: 0, maxMarks: 49, grade: 'F', gradePoints: 0.0 },
];

const getGradeFromMarks = (marks: number): { grade: string; gradePoints: number } => {
    const rounded = Math.round(marks);
    const match = DEFAULT_GRADING_SCALE.find(
        (entry) => rounded >= entry.minMarks && rounded <= entry.maxMarks
    );
    return match
        ? { grade: match.grade, gradePoints: match.gradePoints }
        : { grade: 'F', gradePoints: 0.0 };
};

const computeSemesterTotals = (courses: ICourseGrade[]) => {
    const totalCredits = courses.reduce((sum, c) => sum + c.creditHours, 0);
    if (totalCredits === 0) {
        return { totalCredits: 0, sgpa: 0 };
    }
    const weightedPoints = courses.reduce(
        (sum, c) => sum + c.gradePoint * c.creditHours,
        0
    );
    const sgpa = Number((weightedPoints / totalCredits).toFixed(2));
    return { totalCredits, sgpa };
};

const serializeSemester = (record: ISemesterRecord) => ({
    id: record._id.toString(),
    number: record.semesterNumber,
    name: record.semesterLabel,
    sgpa: record.sgpa,
    totalCredits: record.totalCredits,
    subjects: record.courses.map((c) => ({
        id: c._id?.toString() ?? '',
        name: c.courseTitle,
        courseCode: c.courseCode ?? '',
        creditHours: c.creditHours,
        marks: c.marks,
        grade: c.letterGrade,
        gradePoints: c.gradePoint,
    })),
});

const recalculateStudentCgpa = async (studentId: string) => {
    const records = await SemesterRecord.find({ student: studentId }).sort({
        semesterNumber: 1,
    });

    let totalCreditHours = 0;
    let totalWeightedPoints = 0;
    let totalSubjects = 0;
    let completedSemesters = 0;
    let latestSgpa: number | null = null;

    for (const rec of records) {
        totalSubjects += rec.courses.length;
        if (rec.courses.length > 0 && rec.totalCredits > 0) {
            completedSemesters += 1;
            latestSgpa = rec.sgpa;
            for (const c of rec.courses) {
                totalCreditHours += c.creditHours;
                totalWeightedPoints += c.gradePoint * c.creditHours;
            }
        }
    }

    const cgpa =
        totalCreditHours > 0
            ? Number((totalWeightedPoints / totalCreditHours).toFixed(2))
            : 0;

    await StudentProfile.findOneAndUpdate({ user: studentId }, { cgpa });

    return {
        records,
        stats: {
            cgpa,
            totalCreditHours,
            completedSemesters,
            totalSubjects,
            latestSgpa,
        },
    };
};

// @desc    Get all semesters & cumulative CGPA stats for logged-in student
// @route   GET /api/cgpa/semesters
// @access  Protected (STUDENT)
export const getSemesters = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const studentId = req.user!.userId;
        const { records, stats } = await recalculateStudentCgpa(studentId);

        res.status(200).json({
            success: true,
            semesters: records.map(serializeSemester),
            stats,
            gradingScale: DEFAULT_GRADING_SCALE,
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Create a new semester
// @route   POST /api/cgpa/semesters
// @access  Protected (STUDENT)
export const createSemester = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const studentId = req.user!.userId;
        const { number, name } = req.body as CreateSemesterInput;

        const existing = await SemesterRecord.findOne({
            student: studentId,
            semesterNumber: number,
        });
        if (existing) {
            res.status(409).json({
                success: false,
                message: 'A semester with this number already exists.',
            });
            return;
        }

        const record = await SemesterRecord.create({
            student: studentId,
            semesterNumber: number,
            semesterLabel: name,
            courses: [],
            totalCredits: 0,
            sgpa: 0,
        });

        const { stats } = await recalculateStudentCgpa(studentId);

        res.status(201).json({
            success: true,
            message: 'Semester created successfully',
            semester: serializeSemester(record),
            stats,
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Update semester number or name
// @route   PATCH /api/cgpa/semesters/:semesterId
// @access  Protected (STUDENT)
export const updateSemester = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const studentId = req.user!.userId;
        const semesterId = String(req.params.semesterId);
        const { number, name } = req.body as UpdateSemesterInput;

        if (!mongoose.Types.ObjectId.isValid(semesterId)) {
            res.status(400).json({ success: false, message: 'Invalid semester ID' });
            return;
        }

        const record = await SemesterRecord.findOne({
            _id: semesterId,
            student: studentId,
        });
        if (!record) {
            res.status(404).json({ success: false, message: 'Semester not found' });
            return;
        }

        if (number !== undefined && number !== record.semesterNumber) {
            const duplicate = await SemesterRecord.exists({
                student: studentId,
                semesterNumber: number,
                _id: { $ne: record._id },
            });
            if (duplicate) {
                res.status(409).json({
                    success: false,
                    message: 'A semester with this number already exists.',
                });
                return;
            }
            record.semesterNumber = number;
        }

        if (name !== undefined) {
            record.semesterLabel = name;
        }

        await record.save();
        const { stats } = await recalculateStudentCgpa(studentId);

        res.status(200).json({
            success: true,
            message: 'Semester updated successfully',
            semester: serializeSemester(record),
            stats,
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Delete a semester and recalculate CGPA
// @route   DELETE /api/cgpa/semesters/:semesterId
// @access  Protected (STUDENT)
export const deleteSemester = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const studentId = req.user!.userId;
        const semesterId = String(req.params.semesterId);

        if (!mongoose.Types.ObjectId.isValid(semesterId)) {
            res.status(400).json({ success: false, message: 'Invalid semester ID' });
            return;
        }

        const deleted = await SemesterRecord.findOneAndDelete({
            _id: semesterId,
            student: studentId,
        });

        if (!deleted) {
            res.status(404).json({ success: false, message: 'Semester not found' });
            return;
        }

        const { stats } = await recalculateStudentCgpa(studentId);

        res.status(200).json({
            success: true,
            message: 'Semester deleted successfully',
            stats,
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Add a single subject to a semester
// @route   POST /api/cgpa/semesters/:semesterId/subjects
// @access  Protected (STUDENT)
export const addSubject = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const studentId = req.user!.userId;
        const semesterId = String(req.params.semesterId);
        const { name, courseCode, creditHours, marks } = req.body as SubjectInput;

        if (!mongoose.Types.ObjectId.isValid(semesterId)) {
            res.status(400).json({ success: false, message: 'Invalid semester ID' });
            return;
        }

        const record = await SemesterRecord.findOne({
            _id: semesterId,
            student: studentId,
        });
        if (!record) {
            res.status(404).json({ success: false, message: 'Semester not found' });
            return;
        }

        const { grade, gradePoints } = getGradeFromMarks(marks);
        record.courses.push({
            courseTitle: name,
            courseCode: courseCode ?? '',
            creditHours,
            marks,
            letterGrade: grade,
            gradePoint: gradePoints,
        });

        const totals = computeSemesterTotals(record.courses);
        record.totalCredits = totals.totalCredits;
        record.sgpa = totals.sgpa;
        await record.save();

        const { stats } = await recalculateStudentCgpa(studentId);

        res.status(201).json({
            success: true,
            message: 'Subject added successfully',
            semester: serializeSemester(record),
            stats,
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Batch update/replace all subjects in a semester
// @route   PUT /api/cgpa/semesters/:semesterId/subjects
// @access  Protected (STUDENT)
export const batchUpdateSubjects = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const studentId = req.user!.userId;
        const semesterId = String(req.params.semesterId);
        const { subjects } = req.body as BatchSubjectsInput;

        if (!mongoose.Types.ObjectId.isValid(semesterId)) {
            res.status(400).json({ success: false, message: 'Invalid semester ID' });
            return;
        }

        const record = await SemesterRecord.findOne({
            _id: semesterId,
            student: studentId,
        });
        if (!record) {
            res.status(404).json({ success: false, message: 'Semester not found' });
            return;
        }

        record.courses = subjects.map((s) => {
            const { grade, gradePoints } = getGradeFromMarks(s.marks);
            return {
                courseTitle: s.name,
                courseCode: s.courseCode ?? '',
                creditHours: s.creditHours,
                marks: s.marks,
                letterGrade: grade,
                gradePoint: gradePoints,
            };
        });

        const totals = computeSemesterTotals(record.courses);
        record.totalCredits = totals.totalCredits;
        record.sgpa = totals.sgpa;
        await record.save();

        const { stats } = await recalculateStudentCgpa(studentId);

        res.status(200).json({
            success: true,
            message: 'Subjects updated successfully',
            semester: serializeSemester(record),
            stats,
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Delete a subject from a semester
// @route   DELETE /api/cgpa/semesters/:semesterId/subjects/:subjectId
// @access  Protected (STUDENT)
export const deleteSubject = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const studentId = req.user!.userId;
        const semesterId = String(req.params.semesterId);
        const subjectId = String(req.params.subjectId);

        if (
            !mongoose.Types.ObjectId.isValid(semesterId) ||
            !mongoose.Types.ObjectId.isValid(subjectId)
        ) {
            res.status(400).json({ success: false, message: 'Invalid ID' });
            return;
        }

        const record = await SemesterRecord.findOne({
            _id: semesterId,
            student: studentId,
        });
        if (!record) {
            res.status(404).json({ success: false, message: 'Semester not found' });
            return;
        }

        const beforeCount = record.courses.length;
        record.courses = record.courses.filter(
            (c) => c._id?.toString() !== subjectId
        );

        if (record.courses.length === beforeCount) {
            res.status(404).json({ success: false, message: 'Subject not found' });
            return;
        }

        const totals = computeSemesterTotals(record.courses);
        record.totalCredits = totals.totalCredits;
        record.sgpa = totals.sgpa;
        await record.save();

        const { stats } = await recalculateStudentCgpa(studentId);

        res.status(200).json({
            success: true,
            message: 'Subject deleted successfully',
            semester: serializeSemester(record),
            stats,
        });
    } catch (error) {
        next(error);
    }
};
