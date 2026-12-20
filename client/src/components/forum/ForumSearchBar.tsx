import type { FormEvent } from "react";
import SearchBar from "../shared/SearchBar";

interface ForumSearchBarProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit?: (value: string) => void;
  placeholder?: string;
  className?: string;
}

export default function ForumSearchBar({
  value,
  onChange,
  onSubmit,
  placeholder = "Search discussions by title, keyword, or author...",
  className = "max-w-none flex-1",
}: ForumSearchBarProps) {
  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSubmit?.(value);
  };

  if (!onSubmit) {
    return (
      <SearchBar
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className={className}
      />
    );
  }

  return (
    <form onSubmit={handleSubmit} className={`flex w-full ${className}`.trim()}>
      <SearchBar
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className="max-w-none flex-1"
      />
    </form>
  );
}
