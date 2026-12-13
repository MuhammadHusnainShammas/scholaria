import { BookOpen } from "lucide-react";
import { NavLink } from "react-router-dom";

interface LogoProps {
  onlyLogo?: boolean;
}

export default function Logo({ onlyLogo }: LogoProps) {
  return (
    <NavLink to="/" className="flex items-center gap-2">
      <span className="bg-main rounded-lg p-1.5">
        <BookOpen height={24} className="text-white" />
      </span>
      {!onlyLogo && <h3 className="text-base">Scholaria</h3>}
    </NavLink>
  );
}
