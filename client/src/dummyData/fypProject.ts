import type {
  FypKanbanTask,
  FypMilestone,
  FypProject,
} from "../types/fypProject";

export const mockFypProject: FypProject = {
  id: "fyp-proj-1",
  title:
    "Adaptive Student Dropout Prediction & Early Intervention Engine",
  category: "Artificial Intelligence",
  supervisorName: "Dr. Ali Ahmed",
  members: [
    {
      id: "stu-leader-1",
      name: "Bilal Hassan",
      rollNumber: "2023-CS-101",
      role: "LEADER",
    },
    {
      id: "stu-2",
      name: "Zainab Tariq",
      rollNumber: "2023-CS-104",
      role: "MEMBER",
    },
    {
      id: "stu-3",
      name: "Hassan Raza",
      rollNumber: "2023-CS-109",
      role: "MEMBER",
    },
  ],
};

export const initialFypMilestones: FypMilestone[] = [
  {
    id: "ms-1",
    title: "Project Registration",
    description: "Team formation and initial FYP registration on the portal.",
    status: "completed",
    deadline: "2026-10-25",
    order: 1,
  },
  {
    id: "ms-2",
    title: "Proposal Submission",
    description: "Submit structured FYP proposal to preferred supervisor.",
    status: "completed",
    deadline: "2026-11-15",
    order: 2,
  },
  {
    id: "ms-3",
    title: "Proposal Approval",
    description: "Supervisor and FYP committee approval of project scope.",
    status: "completed",
    deadline: "2026-11-28",
    order: 3,
  },
  {
    id: "ms-4",
    title: "Requirements & Documentation",
    description: "Complete SRS, system architecture, and database ER design.",
    status: "current",
    deadline: "2027-01-15",
    order: 4,
  },
  {
    id: "ms-5",
    title: "Mid Evaluation",
    description: "Demonstrate core working prototype to evaluation panel.",
    status: "upcoming",
    deadline: "2027-02-25",
    order: 5,
  },
  {
    id: "ms-6",
    title: "Development",
    description: "Full feature implementation, model training, and integration.",
    status: "upcoming",
    deadline: "2027-04-20",
    order: 6,
  },
  {
    id: "ms-7",
    title: "Final Evaluation",
    description: "Final project defense and live system demonstration.",
    status: "upcoming",
    deadline: "2027-05-25",
    order: 7,
  },
  {
    id: "ms-8",
    title: "Final Documentation",
    description: "Submit bound thesis report and source code archive.",
    status: "upcoming",
    deadline: "2027-06-05",
    order: 8,
  },
  {
    id: "ms-9",
    title: "Project Completion",
    description: "Final clearance and grade publication.",
    status: "upcoming",
    deadline: "2027-06-15",
    order: 9,
  },
];

export const initialKanbanTasks: FypKanbanTask[] = [
  {
    id: "kb-1",
    title: "Draft SRS Functional Requirements",
    description:
      "Document all student, advisor, and admin use cases with acceptance criteria.",
    column: "completed",
    priority: "high",
    assigneeId: "stu-leader-1",
    dueDate: "2026-12-12",
    tags: ["Docs", "SRS"],
    createdAt: "2026-12-01T10:00:00.000Z",
    updatedAt: "2026-12-10T14:00:00.000Z",
  },
  {
    id: "kb-2",
    title: "Design MongoDB Telemetry Schema",
    description:
      "Define collections for LMS activity logs, attendance snapshots, and risk scores.",
    column: "under_review",
    priority: "high",
    assigneeId: "stu-2",
    dueDate: "2026-12-24",
    tags: ["Backend", "Database"],
    createdAt: "2026-12-05T09:00:00.000Z",
    updatedAt: "2026-12-18T11:30:00.000Z",
  },
  {
    id: "kb-3",
    title: "Build Student Risk Dashboard Wireframes",
    description:
      "Create responsive views for risk trends, alert triggers, and advisor notes.",
    column: "in_progress",
    priority: "medium",
    assigneeId: "stu-3",
    dueDate: "2026-12-28",
    tags: ["UI/UX", "Frontend"],
    createdAt: "2026-12-10T12:00:00.000Z",
    updatedAt: "2026-12-19T16:20:00.000Z",
  },
  {
    id: "kb-4",
    title: "Preprocess Historical LMS Dataset",
    description:
      "Clean missing attendance records and normalize mid-term grade features.",
    column: "in_progress",
    priority: "high",
    assigneeId: "stu-leader-1",
    dueDate: "2027-01-05",
    tags: ["ML", "Python"],
    createdAt: "2026-12-14T08:45:00.000Z",
    updatedAt: "2026-12-20T09:15:00.000Z",
  },
  {
    id: "kb-5",
    title: "Set Up FastAPI Inference Microservice",
    description:
      "Expose /predict endpoint with request validation and health check route.",
    column: "todo",
    priority: "medium",
    assigneeId: "stu-2",
    dueDate: "2027-01-12",
    tags: ["API", "Python"],
    createdAt: "2026-12-16T15:00:00.000Z",
    updatedAt: "2026-12-16T15:00:00.000Z",
  },
  {
    id: "kb-6",
    title: "Write Unit Tests for Feature Pipeline",
    description:
      "Add pytest coverage for edge cases in rolling GPA and absence ratios.",
    column: "todo",
    priority: "low",
    assigneeId: null,
    dueDate: "2027-01-18",
    tags: ["Testing"],
    createdAt: "2026-12-18T10:30:00.000Z",
    updatedAt: "2026-12-18T10:30:00.000Z",
  },
];
