export type ProposalStatus =
  | "DRAFT"
  | "UNDER_REVIEW"
  | "REVISION_REQUIRED"
  | "APPROVED"
  | "REJECTED"
  | "WITHDRAWN";

export type ProposalFilterStatus = "ALL" | ProposalStatus;

export type ProjectType = "Research-based" | "Development-based";

export type ProposalSortOption =
  | "LAST_UPDATED"
  | "NEWEST"
  | "OLDEST"
  | "TITLE_ASC";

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
}
