import {
  Bot,
  FolderKanban,
  Form,
  GraduationCap,
  LayoutDashboard,
  ScrollText,
  Settings,
  User,
  type LucideIcon,
} from "lucide-react";
import type { UserRole } from "../types/auth";

export interface NavItem {
  label: string;
  path: string;
  icon: LucideIcon;
}

export const navigation: Record<UserRole, NavItem[]> = {
  STUDENT: [
    {
      label: "Dashboard",
      path: "/student/dashboard",
      icon: LayoutDashboard,
    },
    {
      label: "Teachers",
      path: "/student/teachers",
      icon: GraduationCap,
    },
    {
      label: "Proposals",
      path: "/student/proposals",
      icon: ScrollText,
    },
    {
      label: "Projects",
      path: "/student/projects",
      icon: FolderKanban,
    },
    {
      label: "CGPA Tracking",
      path: "/student/cgpa-tracking",
      icon: ScrollText,
    },
    {
      label: "Forum",
      path: "/student/forum",
      icon: Form,
    },
    {
      label: "Chatbot",
      path: "/student/cgpa-tracking",
      icon: Bot,
    },
    {
      label: "Settings",
      path: "/student/cgpa-tracking",
      icon: Settings,
    },
  ],
  TEACHER: [
    {
      label: "Dashboard",
      path: "/student/dashboard",
      icon: LayoutDashboard,
    },
    {
      label: "Proposals",
      path: "/student/proposals",
      icon: ScrollText,
    },
    {
      label: "Projects",
      path: "/student/projects",
      icon: FolderKanban,
    },
    {
      label: "Forum",
      path: "/student/forum",
      icon: Form,
    },
    {
      label: "Chatbot",
      path: "/student/cgpa-tracking",
      icon: Bot,
    },
    {
      label: "Settings",
      path: "/student/cgpa-tracking",
      icon: Settings,
    },
  ],
  ADMIN: [
    // update not final
    {
      label: "Dashboard",
      path: "/student/dashboard",
      icon: LayoutDashboard,
    },
    {
      label: "User approvals", // change to more appropriate name in future
      path: "/student/user-approvals",
      icon: User,
    },
    {
      label: "Proposals",
      path: "/student/proposals",
      icon: ScrollText,
    },
    {
      label: "Projects",
      path: "/student/projects",
      icon: FolderKanban,
    },
    {
      label: "Forum",
      path: "/student/forum",
      icon: Form,
    },
    {
      label: "Chatbot",
      path: "/student/cgpa-tracking",
      icon: Bot,
    },
    {
      label: "Settings",
      path: "/student/cgpa-tracking",
      icon: Settings,
    },
  ],
};
