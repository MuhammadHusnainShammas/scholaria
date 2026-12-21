import { NextFunction, Request, Response } from 'express';
import mongoose from 'mongoose';
import FypProposal, { IFypProposal } from '../models/FypProposal';
import StudentProfile from '../models/StudentProfile';
import TeacherProfile from '../models/TeacherProfile';
import User from '../models/User';
import { SaveDraftInput, UpdateDraftInput } from '../validators/proposalValidator';

const MAX_DRAFTS_PER_STUDENT = 10;

const generateProposalId = async (): Promise<string> => {
    const year = new Date().getFullYear();
    const randomSuffix = Math.floor(100 + Math.random() * 900);
    const count = await FypProposal.countDocuments();
    const seq = String(count + 1).padStart(3, '0');
    const candidate = `PROP-${year}-${seq}`;

    const exists = await FypProposal.exists({ proposalId: candidate });
    return exists ? `PROP-${year}-${seq}-${randomSuffix}` : candidate;
};

const serializeProposal = (doc: IFypProposal) => ({
    _id: doc._id.toString(),
    proposalId: doc.proposalId,
    title: doc.title,
    category: doc.category,
    projectType: doc.projectType,
    preferredSupervisor: doc.preferredSupervisor,
    supervisorId: doc.supervisor ? doc.supervisor.toString() : undefined,
    status: doc.status,
    createdAt: doc.createdAt.toISOString(),
    submittedAt: doc.submittedAt ? doc.submittedAt.toISOString() : undefined,
    updatedAt: doc.updatedAt.toISOString(),
    fypCycle: doc.fypCycle,
    isProjectAssignmentConfirmed: doc.isProjectAssignmentConfirmed,
    currentStep: doc.currentStep,
    teacherFeedback: doc.teacherFeedback,
    details: doc.details,
    invitedMembers: doc.invitedMembers.map((m) => ({
        studentId: m.student.toString(),
        role: m.role,
        invitationStatus: m.invitationStatus,
    })),
});

const resolveSupervisorName = async (
    supervisorId?: string | null
): Promise<{ supervisorObjectId: mongoose.Types.ObjectId | null; name: string }> => {
    if (!supervisorId) {
        return { supervisorObjectId: null, name: 'Unassigned' };
    }
    const teacherUser = await User.findOne({
        _id: supervisorId,
        role: 'TEACHER',
    }).select('_id name');

    if (!teacherUser) {
        return { supervisorObjectId: null, name: 'Unassigned' };
    }

    return {
        supervisorObjectId: teacherUser._id as mongoose.Types.ObjectId,
        name: teacherUser.name,
    };
};

const extractDetailsUpdate = (body: SaveDraftInput | UpdateDraftInput) => {
    const d = body.details ?? {};
    const mergedTech = d.technologies ?? body.technologies;
    return {
        summary: d.summary ?? body.summary,
        introduction: d.introduction ?? body.introduction,
        problemStatement: d.problemStatement ?? body.problemStatement,
        proposedSolution: d.proposedSolution ?? body.proposedSolution,
        objectives: d.objectives ?? body.objectives,
        scopeIncluded: d.scopeIncluded ?? body.scopeIncluded,
        scopeExcluded: d.scopeExcluded ?? body.scopeExcluded,
        technologies: mergedTech,
        methodology: d.methodology ?? body.methodology,
        expectedOutcomes: d.expectedOutcomes ?? body.expectedOutcomes,
        additionalInfo: d.additionalInfo ?? body.additionalInfo,
    };
};

// @desc    Get proposals for the logged-in student (or supervisor)
// @route   GET /api/proposals
// @access  Protected
export const getProposals = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const { userId, role } = req.user!;
        const filter: Record<string, unknown> =
            role === 'TEACHER'
                ? { supervisor: userId, status: { $ne: 'DRAFT' } }
                : role === 'ADMIN'
                  ? {}
                  : {
                        $or: [
                            { student: userId },
                            { 'invitedMembers.student': userId },
                        ],
                    };

        const docs = await FypProposal.find(filter).sort({ updatedAt: -1 });
        const draftCount =
            role === 'STUDENT'
                ? docs.filter(
                      (p) => p.student.toString() === userId && p.status === 'DRAFT'
                  ).length
                : 0;

        res.status(200).json({
            success: true,
            count: docs.length,
            draftCount,
            maxDrafts: MAX_DRAFTS_PER_STUDENT,
            proposals: docs.map(serializeProposal),
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Get single proposal by _id or proposalId
// @route   GET /api/proposals/:id
// @access  Protected
export const getProposalById = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const id = String(req.params.id);
        const query = mongoose.Types.ObjectId.isValid(id)
            ? { $or: [{ _id: id }, { proposalId: id }] }
            : { proposalId: id };

        const doc = await FypProposal.findOne(query);
        if (!doc) {
            res.status(404).json({ success: false, message: 'Proposal not found' });
            return;
        }

        const { userId, role } = req.user!;
        const isOwnerOrMember =
            doc.student.toString() === userId ||
            doc.invitedMembers.some((m) => m.student.toString() === userId);
        const isSupervisor = doc.supervisor?.toString() === userId;

        if (role !== 'ADMIN' && !isOwnerOrMember && !isSupervisor) {
            res.status(403).json({
                success: false,
                message: 'Forbidden: you do not have access to this proposal',
            });
            return;
        }

        res.status(200).json({
            success: true,
            proposal: serializeProposal(doc),
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Create a new draft proposal (max 10 drafts per student)
// @route   POST /api/proposals/draft
// @access  Protected (STUDENT)
export const createDraftProposal = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const studentId = req.user!.userId;
        const body = req.body as SaveDraftInput;

        const currentDrafts = await FypProposal.countDocuments({
            student: studentId,
            status: 'DRAFT',
        });

        if (currentDrafts >= MAX_DRAFTS_PER_STUDENT) {
            res.status(400).json({
                success: false,
                message: `Maximum draft limit (${MAX_DRAFTS_PER_STUDENT}) reached. Delete an existing draft first.`,
            });
            return;
        }

        const { supervisorObjectId, name: preferredSupervisor } =
            await resolveSupervisorName(body.supervisorId);

        const detailsPatch = extractDetailsUpdate(body);
        const proposalId = await generateProposalId();

        const created = await FypProposal.create({
            proposalId,
            student: studentId,
            supervisor: supervisorObjectId,
            preferredSupervisor,
            title: body.title,
            category: body.category ?? '',
            projectType: body.projectType ?? '',
            fypCycle: body.fypCycle ?? `Spring ${new Date().getFullYear()}`,
            status: 'DRAFT',
            currentStep: body.currentStep ?? 1,
            details: {
                summary: detailsPatch.summary ?? '',
                introduction: detailsPatch.introduction ?? '',
                problemStatement: detailsPatch.problemStatement ?? '',
                proposedSolution: detailsPatch.proposedSolution ?? '',
                objectives: detailsPatch.objectives ?? [],
                scopeIncluded: detailsPatch.scopeIncluded ?? '',
                scopeExcluded: detailsPatch.scopeExcluded ?? '',
                technologies: {
                    languages: detailsPatch.technologies?.languages ?? [],
                    frameworks: detailsPatch.technologies?.frameworks ?? [],
                    databases: detailsPatch.technologies?.databases ?? [],
                    devTools: detailsPatch.technologies?.devTools ?? [],
                    aiMl: detailsPatch.technologies?.aiMl ?? [],
                },
                methodology: detailsPatch.methodology ?? '',
                expectedOutcomes: detailsPatch.expectedOutcomes ?? '',
                additionalInfo: detailsPatch.additionalInfo ?? '',
            },
            invitedMembers: (body.invitedMembers ?? []).map((m) => ({
                student: new mongoose.Types.ObjectId(m.studentId),
                role: m.role,
                invitationStatus: m.invitationStatus,
            })),
        });

        res.status(201).json({
            success: true,
            message: 'Draft proposal created successfully',
            proposal: serializeProposal(created),
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Update an existing draft or revision-required proposal
// @route   PATCH /api/proposals/:id
// @access  Protected (STUDENT)
export const updateProposal = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const studentId = req.user!.userId;
        const id = String(req.params.id);
        const body = req.body as UpdateDraftInput;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            res.status(400).json({ success: false, message: 'Invalid proposal ID' });
            return;
        }

        const doc = await FypProposal.findOne({ _id: id, student: studentId });
        if (!doc) {
            res.status(404).json({ success: false, message: 'Proposal not found' });
            return;
        }

        if (!['DRAFT', 'REVISION_REQUIRED'].includes(doc.status)) {
            res.status(400).json({
                success: false,
                message: `Cannot edit proposal while status is '${doc.status}'`,
            });
            return;
        }

        if (body.title !== undefined) doc.title = body.title;
        if (body.category !== undefined) doc.category = body.category;
        if (body.projectType !== undefined) doc.projectType = body.projectType;
        if (body.fypCycle !== undefined) doc.fypCycle = body.fypCycle;
        if (body.currentStep !== undefined) doc.currentStep = body.currentStep;

        if (body.supervisorId !== undefined) {
            const { supervisorObjectId, name } = await resolveSupervisorName(
                body.supervisorId
            );
            doc.supervisor = supervisorObjectId;
            doc.preferredSupervisor = name;
        }

        const patch = extractDetailsUpdate(body);
        if (patch.summary !== undefined) doc.details.summary = patch.summary;
        if (patch.introduction !== undefined)
            doc.details.introduction = patch.introduction;
        if (patch.problemStatement !== undefined)
            doc.details.problemStatement = patch.problemStatement;
        if (patch.proposedSolution !== undefined)
            doc.details.proposedSolution = patch.proposedSolution;
        if (patch.objectives !== undefined) doc.details.objectives = patch.objectives;
        if (patch.scopeIncluded !== undefined)
            doc.details.scopeIncluded = patch.scopeIncluded;
        if (patch.scopeExcluded !== undefined)
            doc.details.scopeExcluded = patch.scopeExcluded;
        if (patch.methodology !== undefined)
            doc.details.methodology = patch.methodology;
        if (patch.expectedOutcomes !== undefined)
            doc.details.expectedOutcomes = patch.expectedOutcomes;
        if (patch.additionalInfo !== undefined)
            doc.details.additionalInfo = patch.additionalInfo;

        if (patch.technologies) {
            doc.details.technologies = {
                languages:
                    patch.technologies.languages ?? doc.details.technologies.languages,
                frameworks:
                    patch.technologies.frameworks ?? doc.details.technologies.frameworks,
                databases:
                    patch.technologies.databases ?? doc.details.technologies.databases,
                devTools:
                    patch.technologies.devTools ?? doc.details.technologies.devTools,
                aiMl: patch.technologies.aiMl ?? doc.details.technologies.aiMl,
            };
        }

        if (body.invitedMembers !== undefined) {
            doc.invitedMembers = body.invitedMembers.map((m) => ({
                student: new mongoose.Types.ObjectId(m.studentId),
                role: m.role,
                invitationStatus: m.invitationStatus,
            }));
        }

        await doc.save();

        res.status(200).json({
            success: true,
            message: 'Proposal updated successfully',
            proposal: serializeProposal(doc),
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Submit a draft proposal for supervisor review
// @route   POST /api/proposals/:id/submit
// @access  Protected (STUDENT)
export const submitProposal = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const studentId = req.user!.userId;
        const id = String(req.params.id);

        if (!mongoose.Types.ObjectId.isValid(id)) {
            res.status(400).json({ success: false, message: 'Invalid proposal ID' });
            return;
        }

        const doc = await FypProposal.findOne({ _id: id, student: studentId });
        if (!doc) {
            res.status(404).json({ success: false, message: 'Proposal not found' });
            return;
        }

        if (doc.status !== 'DRAFT') {
            res.status(400).json({
                success: false,
                message: `Only DRAFT proposals can be submitted (current status: ${doc.status})`,
            });
            return;
        }

        if (!doc.supervisor) {
            res.status(400).json({
                success: false,
                message: 'Please select a supervisor before submitting',
            });
            return;
        }

        const teacherProfile = await TeacherProfile.findOne({
            user: doc.supervisor,
        });
        if (
            teacherProfile &&
            teacherProfile.usedFypSlots >= teacherProfile.maxFypSlots
        ) {
            res.status(400).json({
                success: false,
                message: 'Selected supervisor has no remaining FYP slots',
            });
            return;
        }

        const unaccepted = doc.invitedMembers.some(
            (m) => m.invitationStatus !== 'ACCEPTED'
        );
        if (unaccepted) {
            res.status(400).json({
                success: false,
                message:
                    'All invited group members must accept their invitations before submitting',
            });
            return;
        }

        doc.status = 'UNDER_REVIEW';
        doc.submittedAt = new Date();
        await doc.save();

        await StudentProfile.findOneAndUpdate(
            { user: studentId },
            { hasExistingGroup: doc.invitedMembers.length > 0 }
        );

        res.status(200).json({
            success: true,
            message: 'Proposal submitted successfully',
            proposal: serializeProposal(doc),
            submittedAt: doc.submittedAt.toISOString(),
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Duplicate an existing proposal into a new DRAFT (max 10 drafts)
// @route   POST /api/proposals/:id/duplicate
// @access  Protected (STUDENT)
export const duplicateProposal = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const studentId = req.user!.userId;
        const id = String(req.params.id);

        if (!mongoose.Types.ObjectId.isValid(id)) {
            res.status(400).json({ success: false, message: 'Invalid proposal ID' });
            return;
        }

        const currentDrafts = await FypProposal.countDocuments({
            student: studentId,
            status: 'DRAFT',
        });
        if (currentDrafts >= MAX_DRAFTS_PER_STUDENT) {
            res.status(400).json({
                success: false,
                message: `Maximum draft limit (${MAX_DRAFTS_PER_STUDENT}) reached.`,
            });
            return;
        }

        const source = await FypProposal.findOne({ _id: id, student: studentId });
        if (!source) {
            res.status(404).json({ success: false, message: 'Proposal not found' });
            return;
        }

        const proposalId = await generateProposalId();
        const duplicate = await FypProposal.create({
            proposalId,
            student: studentId,
            supervisor: source.supervisor,
            preferredSupervisor: source.preferredSupervisor,
            title: `${source.title} (Copy)`,
            category: source.category,
            projectType: source.projectType,
            fypCycle: source.fypCycle,
            status: 'DRAFT',
            details: source.details,
            invitedMembers: [],
            currentStep: 1,
        });

        res.status(201).json({
            success: true,
            message: 'Proposal duplicated as a new draft',
            proposal: serializeProposal(duplicate),
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Withdraw an UNDER_REVIEW proposal
// @route   PATCH /api/proposals/:id/withdraw
// @access  Protected (STUDENT)
export const withdrawProposal = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const studentId = req.user!.userId;
        const id = String(req.params.id);

        if (!mongoose.Types.ObjectId.isValid(id)) {
            res.status(400).json({ success: false, message: 'Invalid proposal ID' });
            return;
        }

        const doc = await FypProposal.findOne({ _id: id, student: studentId });
        if (!doc) {
            res.status(404).json({ success: false, message: 'Proposal not found' });
            return;
        }

        if (doc.status !== 'UNDER_REVIEW') {
            res.status(400).json({
                success: false,
                message: 'Only UNDER_REVIEW proposals can be withdrawn',
            });
            return;
        }

        doc.status = 'WITHDRAWN';
        await doc.save();

        res.status(200).json({
            success: true,
            message: 'Proposal withdrawn successfully',
            proposal: serializeProposal(doc),
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Resubmit a REVISION_REQUIRED proposal
// @route   PATCH /api/proposals/:id/resubmit
// @access  Protected (STUDENT)
export const resubmitProposal = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const studentId = req.user!.userId;
        const id = String(req.params.id);

        if (!mongoose.Types.ObjectId.isValid(id)) {
            res.status(400).json({ success: false, message: 'Invalid proposal ID' });
            return;
        }

        const doc = await FypProposal.findOne({ _id: id, student: studentId });
        if (!doc) {
            res.status(404).json({ success: false, message: 'Proposal not found' });
            return;
        }

        if (doc.status !== 'REVISION_REQUIRED') {
            res.status(400).json({
                success: false,
                message: 'Only REVISION_REQUIRED proposals can be resubmitted',
            });
            return;
        }

        doc.status = 'UNDER_REVIEW';
        doc.submittedAt = new Date();
        await doc.save();

        res.status(200).json({
            success: true,
            message: 'Proposal resubmitted for review',
            proposal: serializeProposal(doc),
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Delete a proposal (not allowed once APPROVED)
// @route   DELETE /api/proposals/:id
// @access  Protected (STUDENT)
export const deleteProposal = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const studentId = req.user!.userId;
        const id = String(req.params.id);

        if (!mongoose.Types.ObjectId.isValid(id)) {
            res.status(400).json({ success: false, message: 'Invalid proposal ID' });
            return;
        }

        const doc = await FypProposal.findOne({ _id: id, student: studentId });
        if (!doc) {
            res.status(404).json({ success: false, message: 'Proposal not found' });
            return;
        }

        if (doc.status === 'APPROVED') {
            res.status(400).json({
                success: false,
                message: 'Approved proposals cannot be deleted',
            });
            return;
        }

        await doc.deleteOne();

        res.status(200).json({
            success: true,
            message: 'Proposal deleted successfully',
        });
    } catch (error) {
        next(error);
    }
};
