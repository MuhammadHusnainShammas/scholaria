import type {
  FypKanbanColumn,
  FypKanbanTask,
  FypProjectRole,
  FypSubmissionTask,
} from "../types/fypProject";

export const KANBAN_COLUMNS: { id: FypKanbanColumn; label: string }[] = [
  { id: "todo", label: "To Do" },
  { id: "in_progress", label: "In Progress" },
  { id: "under_review", label: "Under Review" },
  { id: "completed", label: "Completed" },
];

export function canManageSubmissionTemplate(role: FypProjectRole): boolean {
  return role === "LEADER";
}

export function canEditKanbanTask(
  _role: FypProjectRole,
  _task: FypKanbanTask,
): boolean {
  return true;
}

export function canDeleteKanbanTask(
  role: FypProjectRole,
  _task: FypKanbanTask,
): boolean {
  return role === "LEADER";
}

export function isDateOverdue(dateStr?: string): boolean {
  if (!dateStr) return false;
  const parsed = new Date(dateStr);
  if (Number.isNaN(parsed.getTime())) return false;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  parsed.setHours(0, 0, 0, 0);
  return parsed < today;
}

export function formatFypDate(dateStr?: string): string {
  if (!dateStr) return "No due date";
  const parsed = new Date(dateStr);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return parsed.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function generateInitialFypTasks(
  projectId: string,
): FypSubmissionTask[] {
  return [
    {
      id: `${projectId}-tpl-1`,
      title: "Submit Project Proposal",
      description:
        "Submit the finalized initial FYP proposal document with problem statement and objectives.",
      deadline: "2026-11-15",
      status: "completed",
      linkedMilestoneId: "ms-2",
      isCustom: false,
    },
    {
      id: `${projectId}-tpl-2`,
      title: "Get Supervisor Approval",
      description:
        "Obtain formal supervisor sign-off and confirm team assignment on the portal.",
      deadline: "2026-11-28",
      status: "completed",
      linkedMilestoneId: "ms-3",
      isCustom: false,
    },
    {
      id: `${projectId}-tpl-3`,
      title: "Submit SRS Document",
      description:
        "Deliver the Software Requirements Specification with functional & non-functional requirements.",
      deadline: "2026-12-18",
      status: "pending",
      linkedMilestoneId: "ms-4",
      isCustom: false,
    },
    {
      id: `${projectId}-tpl-4`,
      title: "Submit Design Documentation",
      description:
        "Upload system architecture, ER diagram, sequence diagrams, and UI wireframes.",
      deadline: "2027-01-12",
      status: "pending",
      linkedMilestoneId: "ms-4",
      isCustom: false,
    },
    {
      id: `${projectId}-tpl-5`,
      title: "Mid Evaluation Preparation",
      description:
        "Prepare working prototype demo and mid-evaluation progress presentation.",
      deadline: "2027-02-20",
      status: "pending",
      linkedMilestoneId: "ms-5",
      isCustom: false,
    },
    {
      id: `${projectId}-tpl-6`,
      title: "Submit Final Report",
      description:
        "Compile and submit the complete FYP thesis/report formatted per university guidelines.",
      deadline: "2027-05-10",
      status: "pending",
      linkedMilestoneId: "ms-8",
      isCustom: false,
    },
    {
      id: `${projectId}-tpl-7`,
      title: "Prepare Final Presentation",
      description:
        "Finalize defense slides, live system demo script, and Q&A backup slides.",
      deadline: "2027-05-25",
      status: "pending",
      linkedMilestoneId: "ms-7",
      isCustom: false,
    },
  ];
}
