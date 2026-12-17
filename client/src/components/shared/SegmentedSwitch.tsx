import { NavLink } from "react-router-dom";

export interface SegmentedSwitchOption<T extends string = string> {
  value: T;
  label: string;
  to?: string;
}

interface SegmentedSwitchProps<T extends string = string> {
  options: SegmentedSwitchOption<T>[];
  activeValue?: T;
  onChange?: (value: T) => void;
  className?: string;
}

export default function SegmentedSwitch<T extends string = string>({
  options,
  activeValue,
  onChange,
  className = "",
}: SegmentedSwitchProps<T>) {
  const baseItemClasses =
    "text-heading w-full rounded-full px-4 py-2 text-center text-sm font-semibold transition-colors duration-300 ease-out";

  return (
    <div
      className={`bg-bg flex w-full gap-2 rounded-full p-1 ${className}`.trim()}
    >
      {options.map((option) => {
        if (option.to) {
          return (
            <NavLink
              key={option.value}
              to={option.to}
              className={({ isActive }) =>
                `${baseItemClasses} ${
                  isActive
                    ? "bg-card cursor-default"
                    : "cursor-pointer hover:bg-white"
                }`
              }
            >
              {option.label}
            </NavLink>
          );
        }

        const isActive = activeValue === option.value;

        return (
          <button
            key={option.value}
            type="button"
            onClick={() => onChange?.(option.value)}
            className={`${baseItemClasses} ${
              isActive
                ? "bg-card cursor-default"
                : "cursor-pointer hover:bg-white"
            }`}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
