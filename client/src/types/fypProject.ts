export type FypProjectRole = "LEADER" | "MEMBER";

export type FypMilestoneStatus =
  | "completed"
  | "current"
  | "upcoming"
  | "overdue";

export interface FypMilestone {
  id: string;
  title: string;
  description: string;
  status: FypMilestoneStatus;
  deadline: string;
  order: number;
}

export type FypSubmissionTaskStatus = "pending" | "completed";

export interface FypSubmissionTask {
  id: string;
  title: string;
  description: string;
  deadline: string;
  status: FypSubmissionTaskStatus;
  linkedMilestoneId?: string;
  isCustom?: boolean;
}

export type FypKanbanColumn =
  | "todo"
  | "in_progress"
  | "under_review"
  | "completed";

export type FypTaskPriority = "low" | "medium" | "high";

export interface FypKanbanTask {
  id: string;
  title: string;
  description: string;
  column: FypKanbanColumn;
  priority: FypTaskPriority;
  assigneeId: string | null;
  dueDate?: string;
  tags: string[];
  createdAt: string;
  updatedAt: string;
}

export interface FypMember {
  id: string;
  name: string;
  rollNumber: string;
  profilePicture?: string;
  role: FypProjectRole;
}

export interface FypProject {
  id: string;
  title: string;
  category: string;
  supervisorName: string;
  members: FypMember[];
}
