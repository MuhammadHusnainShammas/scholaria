import { BookOpen } from "lucide-react";

export default function Logo() {
  return (
    <div className="flex items-center gap-2">
      <span className="bg-main rounded-lg p-1.5">
        <BookOpen height={20} className="text-white" />
      </span>
      <h3>Scholaria</h3>
    </div>
  );
}
