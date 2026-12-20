import { Search } from "lucide-react";

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
}

export default function SearchBar({
  value,
  onChange,
  placeholder = "Search...",
  className = "max-w-sm",
}: SearchBarProps) {
  return (
    <div className={`relative flex w-full items-center ${className}`.trim()}>
      <Search
        size={24}
        className="text-text pointer-events-none absolute left-3 size-4 transition-colors"
      />
      <input
        type="text"
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="peer w-full pl-9!"
      />
    </div>
  );
}
