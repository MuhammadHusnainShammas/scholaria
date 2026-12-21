import { NextFunction, Request, Response } from 'express';
import mongoose from 'mongoose';
import Department from '../models/Department';
import StudentProfile from '../models/StudentProfile';
import TeacherProfile from '../models/TeacherProfile';
import User, { StudentDisplayPreference } from '../models/User';

interface PopulatedUser {
    _id: mongoose.Types.ObjectId;
    name: string;
    email: string;
    profilePicture?: string;
    isActive: boolean;
}

interface PopulatedDepartment {
    _id: mongoose.Types.ObjectId;
    name: string;
    code: string;
}

const formatTeacherSummary = (
    profile: typeof TeacherProfile.prototype,
    includeExtended = false
) => {
    const user = profile.user as unknown as PopulatedUser | null;
    const dept = profile.department as unknown as PopulatedDepartment | null;

    const base = {
        _id: user?._id?.toString() ?? profile.user.toString(),
        profileId: profile._id.toString(),
        name: user?.name ?? 'Unknown Teacher',
        department: dept?.name ?? 'General',
        departmentCode: dept?.code,
        specialization: profile.specialization ?? [],
        maxFypSlots: profile.maxFypSlots,
        usedFypSlots: profile.usedFypSlots,
        profilePicture: user?.profilePicture,
        designation: profile.designation,
        email: user?.email,
    };

    if (!includeExtended) return base;

    return {
        ...base,
        bio: profile.bio,
        office: profile.office,
        officeHours: profile.officeHours,
        researchInterests: profile.researchInterests ?? [],
        publications: (profile.publications ?? []).map((p: Record<string, unknown>) => ({
            _id: String(p._id ?? ''),
            title: p.title,
            venue: p.venue,
            year: p.year,
            summary: p.summary,
            coAuthors: p.coAuthors,
            url: p.url,
        })),
        featuredProjects: (profile.featuredProjects ?? []).map(
            (p: Record<string, unknown>) => ({
                _id: String(p._id ?? ''),
                title: p.title,
                description: p.description,
                tags: p.tags ?? [],
                year: p.year,
                status: p.status,
            })
        ),
        links: profile.links ?? {},
    };
};

// @desc    Get all teachers (filterable by department, specialization, search, availableOnly)
// @route   GET /api/teachers
// @access  Protected
export const getTeachers = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const { department, specialization, search, availableOnly } = req.query;

        const profiles = await TeacherProfile.find()
            .populate('user', 'name email profilePicture isActive')
            .populate('department', 'name code');

        let teachers = profiles
            .filter((p) => {
                const u = p.user as unknown as PopulatedUser | null;
                return Boolean(u && u.isActive);
            })
            .map((p) => formatTeacherSummary(p, false));

        if (typeof department === 'string' && department.trim()) {
            const deptQuery = department.trim().toLowerCase();
            teachers = teachers.filter(
                (t) =>
                    t.department.toLowerCase() === deptQuery ||
                    t.departmentCode?.toLowerCase() === deptQuery
            );
        }

        if (typeof specialization === 'string' && specialization.trim()) {
            const specQuery = specialization.trim().toLowerCase();
            teachers = teachers.filter((t) =>
                t.specialization.some((s: string) => s.toLowerCase() === specQuery)
            );
        }

        if (typeof search === 'string' && search.trim()) {
            const q = search.trim().toLowerCase();
            teachers = teachers.filter(
                (t) =>
                    t.name.toLowerCase().includes(q) ||
                    t.department.toLowerCase().includes(q) ||
                    t.specialization.some((s: string) => s.toLowerCase().includes(q))
            );
        }

        if (availableOnly === 'true') {
            teachers = teachers.filter((t) => t.usedFypSlots < t.maxFypSlots);
        }

        res.status(200).json({
            success: true,
            count: teachers.length,
            teachers,
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Get single teacher profile by User ID or TeacherProfile ID
// @route   GET /api/teachers/:teacherId
// @access  Protected
export const getTeacherById = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const teacherId = String(req.params.teacherId);
        if (!mongoose.Types.ObjectId.isValid(teacherId)) {
            res.status(400).json({
                success: false,
                message: 'Invalid teacher ID',
            });
            return;
        }

        const profile = await TeacherProfile.findOne({
            $or: [{ user: teacherId }, { _id: teacherId }],
        })
            .populate('user', 'name email profilePicture isActive')
            .populate('department', 'name code');

        if (!profile) {
            res.status(404).json({
                success: false,
                message: 'Teacher not found',
            });
            return;
        }

        res.status(200).json({
            success: true,
            teacher: formatTeacherSummary(profile, true),
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Get all departments
// @route   GET /api/departments
// @access  Protected
export const getDepartments = async (
    _req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const departments = await Department.find().sort({ name: 1 });
        res.status(200).json({
            success: true,
            count: departments.length,
            departments,
            names: departments.map((d) => d.name),
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Get all unique teacher specializations
// @route   GET /api/specializations
// @access  Protected
export const getSpecializations = async (
    _req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const specializations = await TeacherProfile.distinct('specialization');
        const sorted = specializations
            .filter((s): s is string => typeof s === 'string' && s.trim().length > 0)
            .sort((a, b) => a.localeCompare(b));

        res.status(200).json({
            success: true,
            count: sorted.length,
            specializations: sorted,
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Get students (eligible classmates for FYP team formation)
// @route   GET /api/students
// @access  Protected
export const getStudents = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const { semester, section, program, search, includeSelf } = req.query;

        const filter: Record<string, unknown> = {};
        if (typeof semester === 'string' && !Number.isNaN(Number(semester))) {
            filter.currentSemester = Number(semester);
        }
        if (typeof section === 'string' && section.trim()) {
            filter.section = section.trim().toUpperCase();
        }
        if (typeof program === 'string' && program.trim()) {
            filter.program = new RegExp(`^${program.trim()}$`, 'i');
        }

        const profiles = await StudentProfile.find(filter)
            .populate('user', 'name email profilePicture isActive')
            .populate('department', 'name code');

        let students = profiles
            .filter((p) => {
                const u = p.user as unknown as PopulatedUser | null;
                if (!u || !u.isActive) return false;
                if (includeSelf !== 'true' && req.user?.userId === u._id.toString()) {
                    return false;
                }
                return true;
            })
            .map((p) => {
                const u = p.user as unknown as PopulatedUser;
                const dept = p.department as unknown as PopulatedDepartment | null;
                return {
                    _id: u._id.toString(),
                    name: u.name,
                    rollNumber: p.rollNumber,
                    program: p.program ?? dept?.code ?? 'BSCS',
                    semester: p.currentSemester,
                    section: p.section ?? 'A',
                    profilePicture: u.profilePicture,
                    isFypEligible: p.isFypEligible,
                    hasExistingGroup: p.hasExistingGroup,
                    hasAcceptedFyp: p.hasAcceptedFyp,
                };
            });

        if (typeof search === 'string' && search.trim()) {
            const q = search.trim().toLowerCase();
            students = students.filter(
                (s) =>
                    s.name.toLowerCase().includes(q) ||
                    s.rollNumber.toLowerCase().includes(q)
            );
        }

        res.status(200).json({
            success: true,
            count: students.length,
            students,
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Update current user's preferences (e.g. forum displayPreference)
// @route   PATCH /api/users/me/preferences
// @access  Protected
export const updateMyPreferences = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        if (!req.user) {
            res.status(401).json({ success: false, message: 'Not authorized' });
            return;
        }

        const { displayPreference } = req.body as {
            displayPreference?: StudentDisplayPreference;
        };

        if (
            !displayPreference ||
            !['name', 'rollNumber', 'both'].includes(displayPreference)
        ) {
            res.status(400).json({
                success: false,
                message: 'displayPreference must be one of: name, rollNumber, both',
            });
            return;
        }

        const user = await User.findByIdAndUpdate(
            req.user.userId,
            { displayPreference },
            { new: true }
        );

        if (!user) {
            res.status(404).json({ success: false, message: 'User not found' });
            return;
        }

        res.status(200).json({
            success: true,
            message: 'Preferences updated successfully',
            displayPreference: user.displayPreference,
        });
    } catch (error) {
        next(error);
    }
};
