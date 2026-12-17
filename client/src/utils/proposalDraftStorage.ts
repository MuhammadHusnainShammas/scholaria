import {
  CURRENT_FYP_CYCLE,
  proposals as initialProposals,
} from "../dummyData/proposals";
import { CURRENT_STUDENT } from "../dummyData/students";
import { teachers } from "../dummyData/teachers";
import type {
  Proposal,
  ProposalDraft,
  ProposalSubmission,
} from "../types/proposal";

export const MAX_DRAFTS = 10;

const PROPOSALS_STORAGE_KEY = "scholaria_fyp_proposals_v1";
const SUBMISSIONS_STORAGE_KEY = "scholaria_fyp_proposal_submissions_v1";

export function createEmptyDraft(): ProposalDraft {
  return {
    title: "",
    category: "",
    projectType: "",
    summary: "",
    introduction: "",
    problemStatement: "",
    proposedSolution: "",
    objectives: [""],
    scopeIncluded: "",
    scopeExcluded: "",
    technologies: {
      languages: [],
      frameworks: [],
      databases: [],
      devTools: [],
      aiMl: [],
    },
    methodology: "",
    expectedOutcomes: "",
    additionalInfo: "",
    supervisorId: null,
    invitedMembers: [],
    currentStep: 1,
    updatedAt: new Date().toISOString(),
  };
}

/**
 * TODO (Backend Integration): Replace localStorage calls in this module with backend API requests:
 * - getProposals()           -> GET /api/proposals (expects Proposal[])
 * - getProposalById(id)      -> GET /api/proposals/:id (expects full Proposal with details)
 * - saveDraftProposal(...)   -> POST /api/proposals/draft or PATCH /api/proposals/:id (enforces max 10 drafts)
 * - submitProposal(...)      -> POST /api/proposals/:id/submit (expects ProposalSubmission; requires all group invites ACCEPTED)
 * - duplicateDraftProposal() -> POST /api/proposals/:id/duplicate (enforces max 10 drafts)
 * - withdrawProposalById()   -> PATCH /api/proposals/:id/withdraw
 * - resubmitProposalById()   -> PATCH /api/proposals/:id/resubmit
 * - deleteProposalById()     -> DELETE /api/proposals/:id
 */
export function getProposals(): Proposal[] {
  try {
    const raw = localStorage.getItem(PROPOSALS_STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(
        PROPOSALS_STORAGE_KEY,
        JSON.stringify(initialProposals),
      );
      return initialProposals;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as Proposal[]) : initialProposals;
  } catch {
    return initialProposals;
  }
}

function persistProposals(proposals: Proposal[]): void {
  try {
    localStorage.setItem(PROPOSALS_STORAGE_KEY, JSON.stringify(proposals));
  } catch {
    // Ignore storage quota errors in mock mode
  }
}

export function getDraftCount(proposals: Proposal[] = getProposals()): number {
  return proposals.filter((p) => p.status === "DRAFT").length;
}

export function getProposalById(proposalId: string): Proposal | undefined {
  return getProposals().find((p) => p._id === proposalId);
}

export function proposalToDraft(proposal: Proposal): ProposalDraft {
  const empty = createEmptyDraft();
  return {
    ...empty,
    title: proposal.title,
    category: proposal.category,
    projectType: proposal.projectType,
    summary: proposal.details?.summary ?? "",
    introduction: proposal.details?.introduction ?? "",
    problemStatement: proposal.details?.problemStatement ?? "",
    proposedSolution: proposal.details?.proposedSolution ?? "",
    objectives:
      proposal.details?.objectives && proposal.details.objectives.length > 0
        ? proposal.details.objectives
        : [""],
    scopeIncluded: proposal.details?.scopeIncluded ?? "",
    scopeExcluded: proposal.details?.scopeExcluded ?? "",
    technologies: proposal.details?.technologies ?? empty.technologies,
    methodology: proposal.details?.methodology ?? "",
    expectedOutcomes: proposal.details?.expectedOutcomes ?? "",
    additionalInfo: proposal.details?.additionalInfo ?? "",
    supervisorId: proposal.supervisorId ?? null,
    updatedAt: proposal.updatedAt,
  };
}

function buildProposalFromDraft(
  draft: ProposalDraft,
  status: "DRAFT" | "UNDER_REVIEW",
  existing?: Proposal,
  allProposals: Proposal[] = [],
): Proposal {
  const now = new Date().toISOString();
  const supervisor = teachers.find((t) => t._id === draft.supervisorId);
  const nextNumber = allProposals.length + 1;

  return {
    _id: existing?._id ?? `prop-${Date.now()}`,
    proposalId:
      existing?.proposalId ??
      `PROP-2026-${String(nextNumber).padStart(3, "0")}`,
    title: draft.title.trim() || "Untitled FYP Proposal",
    category: draft.category || "Uncategorized",
    projectType: draft.projectType || "Development-based",
    preferredSupervisor: supervisor?.name ?? "",
    supervisorId: supervisor?._id,
    status,
    createdAt: existing?.createdAt ?? now,
    submittedAt: status === "UNDER_REVIEW" ? now : existing?.submittedAt,
    updatedAt: now,
    fypCycle: existing?.fypCycle ?? CURRENT_FYP_CYCLE,
    isProjectAssignmentConfirmed: existing?.isProjectAssignmentConfirmed,
    details: {
      summary: draft.summary.trim(),
      introduction: draft.introduction.trim(),
      problemStatement: draft.problemStatement.trim(),
      proposedSolution: draft.proposedSolution.trim(),
      objectives: draft.objectives.map((o) => o.trim()).filter(Boolean),
      scopeIncluded: draft.scopeIncluded.trim(),
      scopeExcluded: draft.scopeExcluded.trim(),
      technologies: draft.technologies,
      methodology: draft.methodology,
      expectedOutcomes: draft.expectedOutcomes.trim(),
      additionalInfo: draft.additionalInfo.trim() || undefined,
    },
  };
}

export function saveDraftProposal(
  draft: ProposalDraft,
  existingId?: string | null,
): { proposal?: Proposal; error?: string } {
  const all = getProposals();
  const existing = existingId
    ? all.find((p) => p._id === existingId)
    : undefined;

  if (!existing && getDraftCount(all) >= MAX_DRAFTS) {
    return {
      error: `Maximum limit of ${MAX_DRAFTS} drafts reached. Delete or submit an existing draft first.`,
    };
  }

  const saved = buildProposalFromDraft(draft, "DRAFT", existing, all);
  const next = existing
    ? all.map((p) => (p._id === existing._id ? saved : p))
    : [saved, ...all];

  persistProposals(next);
  return { proposal: saved };
}

export function submitProposal(
  draft: ProposalDraft,
  existingId?: string | null,
): ProposalSubmission {
  const all = getProposals();
  const existing = existingId
    ? all.find((p) => p._id === existingId)
    : undefined;

  const proposal = buildProposalFromDraft(draft, "UNDER_REVIEW", existing, all);
  const next = existing
    ? all.map((p) => (p._id === existing._id ? proposal : p))
    : [proposal, ...all];

  persistProposals(next);

  const submission: ProposalSubmission = {
    _id: `sub-${Date.now()}`,
    proposal,
    group: {
      leader: CURRENT_STUDENT,
      members: [
        {
          student: CURRENT_STUDENT,
          role: "LEADER",
          invitationStatus: "ACCEPTED",
        },
        ...draft.invitedMembers,
      ],
    },
    supervisorId: proposal.supervisorId ?? "",
    submittedAt: proposal.submittedAt ?? new Date().toISOString(),
  };

  try {
    const raw = localStorage.getItem(SUBMISSIONS_STORAGE_KEY);
    const prev = raw ? (JSON.parse(raw) as ProposalSubmission[]) : [];
    localStorage.setItem(
      SUBMISSIONS_STORAGE_KEY,
      JSON.stringify([submission, ...(Array.isArray(prev) ? prev : [])]),
    );
  } catch {
    // Ignore storage errors
  }

  return submission;
}

export function duplicateDraftProposal(proposalId: string): {
  proposals: Proposal[];
  error?: string;
} {
  const all = getProposals();
  if (getDraftCount(all) >= MAX_DRAFTS) {
    return {
      proposals: all,
      error: `Maximum limit of ${MAX_DRAFTS} drafts reached. Delete or submit an existing draft first.`,
    };
  }

  const source = all.find((item) => item._id === proposalId);
  if (!source) return { proposals: all };

  const now = new Date().toISOString();
  const nextNumber = all.length + 1;
  const duplicated: Proposal = {
    ...source,
    _id: `prop-${Date.now()}`,
    proposalId: `PROP-2026-${String(nextNumber).padStart(3, "0")}`,
    title: `${source.title} (Copy)`,
    status: "DRAFT",
    createdAt: now,
    submittedAt: undefined,
    updatedAt: now,
    fypCycle: CURRENT_FYP_CYCLE,
    isProjectAssignmentConfirmed: false,
  };

  const next = [duplicated, ...all];
  persistProposals(next);
  return { proposals: next };
}

export function withdrawProposalById(proposalId: string): Proposal[] {
  const now = new Date().toISOString();
  const next = getProposals().map((item) =>
    item._id === proposalId && item.status === "UNDER_REVIEW"
      ? { ...item, status: "WITHDRAWN" as const, updatedAt: now }
      : item,
  );
  persistProposals(next);
  return next;
}

export function resubmitProposalById(proposalId: string): Proposal[] {
  const now = new Date().toISOString();
  const next = getProposals().map((item) =>
    item._id === proposalId && item.status === "REVISION_REQUIRED"
      ? {
          ...item,
          status: "UNDER_REVIEW" as const,
          submittedAt: item.submittedAt ?? now,
          updatedAt: now,
        }
      : item,
  );
  persistProposals(next);
  return next;
}

export function deleteProposalById(proposalId: string): Proposal[] {
  const next = getProposals().filter((item) => item._id !== proposalId);
  persistProposals(next);
  return next;
}
