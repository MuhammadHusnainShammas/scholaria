import { BookOpen } from "lucide-react";
import { NavLink } from "react-router-dom";

export default function Logo() {
  return (
    <NavLink to="/" className="flex items-center gap-2">
      <span className="bg-main rounded-lg p-1.5">
        <BookOpen height={20} className="text-white" />
      </span>
      <h3 className="text-base">Scholaria</h3>
    </NavLink>
  );
}
