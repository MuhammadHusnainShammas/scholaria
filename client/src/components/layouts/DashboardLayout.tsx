import React from "react";
import Header from "../shared/Header";
import Sidebar from "../shared/Sidebar";
import type { UserRole } from "../../types/auth";

interface DashboardLayoutProps {
  children: React.ReactNode;
  role: UserRole;
}

export default function DashboardsLayout({
  children,
  role,
}: DashboardLayoutProps) {
  return (
    <div className="flex min-h-screen">
      <Sidebar role={role} />

      <div className="flex min-w-0 flex-1 flex-col">
        <Header />

        <main className="flex-1 p-8">{children}</main>
      </div>
    </div>
  );
}
