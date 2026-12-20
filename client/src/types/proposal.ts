import type { GroupMember, ProposalGroup } from "./student";

export type ProposalStatus =
  | "DRAFT"
  | "UNDER_REVIEW"
  | "REVISION_REQUIRED"
  | "APPROVED"
  | "REJECTED"
  | "WITHDRAWN";

export type ProposalFilterStatus = "ALL" | ProposalStatus;

export type ProjectType =
  | "Research-based"
  | "Development-based"
  | "Web Application"
  | "Mobile Application"
  | "Desktop Software"
  | "IoT System"
  | "AI / ML System";

export type ProposalSortOption =
  | "LAST_UPDATED"
  | "NEWEST"
  | "OLDEST"
  | "TITLE_ASC";

export interface ProposalTechnologies {
  languages: string[];
  frameworks: string[];
  databases: string[];
  devTools: string[];
  aiMl: string[];
}

export interface ProposalDetails {
  summary: string;
  introduction: string;
  problemStatement: string;
  proposedSolution: string;
  objectives: string[];
  scopeIncluded: string;
  scopeExcluded: string;
  technologies: ProposalTechnologies;
  methodology: string;
  expectedOutcomes: string;
  additionalInfo?: string;
}

export interface Proposal {
  _id: string;
  proposalId: string;
  title: string;
  category: string;
  projectType: ProjectType;
  preferredSupervisor: string;
  supervisorId?: string;
  status: ProposalStatus;
  createdAt: string;
  submittedAt?: string;
  updatedAt: string;
  fypCycle: string;
  isProjectAssignmentConfirmed?: boolean;
  details?: ProposalDetails;
}

export interface ProposalDraft {
  // Step 1: Basic Information
  title: string;
  category: string;
  projectType: ProjectType | "";
  summary: string;
  // Step 2: Project Description
  introduction: string;
  problemStatement: string;
  proposedSolution: string;
  objectives: string[];
  scopeIncluded: string;
  scopeExcluded: string;
  // Step 3: Technical Details
  technologies: ProposalTechnologies;
  methodology: string;
  expectedOutcomes: string;
  additionalInfo: string;
  // Step 4: Supervisor
  supervisorId: string | null;
  // Step 5: Team / Group
  invitedMembers: GroupMember[];
  // Wizard metadata
  currentStep: number;
  updatedAt: string;
}

export interface ProposalSubmission {
  _id: string;
  proposal: Proposal;
  group: ProposalGroup;
  supervisorId: string;
  submittedAt: string;
}
