import { ArrowLeftFromLine } from "lucide-react";
import type { UserRole } from "../../types/auth";
import Logo from "./Logo";
import { navigation } from "../../config/navigation";
import { NavLink } from "react-router-dom";

interface SidebarProps {
  role: UserRole;
}

export default function Sidebar({ role }: SidebarProps) {
  const navItems = navigation[role || "STUDENT"]; // remove "|| "STUDENT"". its for development

  return (
    <aside className="border-border min-h-screen min-w-60 border-r-2">
      <div className="border-border flex min-h-16.5 items-center justify-between border-b-2 px-8 py-4">
        <Logo />
        <ArrowLeftFromLine size={16} />
      </div>

      <nav className="flex flex-col px-4 py-4">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center gap-2 rounded-lg px-4 py-4 duration-300 ${
                  isActive ? "bg-main text-white" : "text-text hover:bg-border"
                }`
              }
            >
              <Icon size={24} />
              <span className="text-base font-semibold">{item.label}</span>
            </NavLink>
          );
        })}
      </nav>
    </aside>
  );
}
