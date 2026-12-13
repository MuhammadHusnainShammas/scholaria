import { ArrowLeftFromLine } from "lucide-react";
import type { UserRole } from "../../types/auth";
import Logo from "./Logo";
import { navigation } from "../../config/navigation";
import { NavLink } from "react-router-dom";
import { useState } from "react";

interface SidebarProps {
  role: UserRole;
}

export default function Sidebar({ role }: SidebarProps) {
  const navItems = navigation[role || "STUDENT"]; // remove "|| "STUDENT"". its for development

  const [isCollapsed, setIsCollapsed] = useState<boolean>(false);

  const handleCollapse = () => {
    setIsCollapsed(!isCollapsed);
  };

  return (
    <aside
      className={`border-border min-h-screen border-r-2 ${isCollapsed ? "w-max" : "min-w-60"}`}
    >
      <div
        className={`border-border flex h-16.5 w-full items-center border-b-2 px-4 py-4 ${isCollapsed ? "gap-2" : "justify-between"}`}
      >
        <Logo onlyLogo={isCollapsed} />
        <button onClick={handleCollapse} className="cursor-pointer">
          <ArrowLeftFromLine
            className={`text-text hover:text-heading transition-colors duration-300 ease-out ${isCollapsed ? "rotate-180" : ""}`}
            size={16}
          />
        </button>
      </div>

      <nav className="flex flex-col px-4 py-4">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center rounded-lg px-4 py-4 duration-300 ${isCollapsed ? "justify-center" : "gap-2"} ${
                  isActive ? "bg-main text-white" : "text-text hover:bg-border"
                }`
              }
            >
              <Icon size={24} />

              {!isCollapsed && (
                <span className="text-base font-semibold">{item.label}</span>
              )}
            </NavLink>
          );
        })}
      </nav>
    </aside>
  );
}
