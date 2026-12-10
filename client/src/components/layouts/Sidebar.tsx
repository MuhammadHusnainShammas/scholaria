import { navigation } from "../../config/navigation";
import type { UserRole } from "../../types/auth"

interface SidebarProps {
    role: UserRole;
}

function Sidebar({role}: SidebarProps) {

    const navItems = navigation[role];

  return (
    <aside></aside>
  )
}

export default Sidebar