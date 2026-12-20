interface PfpProps {
  name: string;
  src?: string;
  className?: string;
}

export default function Pfp({ name, src, className = "" }: PfpProps) {
  const initials = name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => word[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  const defaultSize = /\b(size-|w-|h-)/.test(className) ? "" : "size-14";
  const defaultTextSize = /\btext-(xs|sm|base|lg|\d*xl|\[)/.test(className)
    ? ""
    : "text-sm";

  if (src) {
    return (
      <img
        src={src}
        alt={name}
        className={`${defaultSize} max-w-full shrink-0 rounded-full object-cover ${className}`.trim()}
      />
    );
  }

  return (
    <div
      className={`bg-main flex ${defaultSize} shrink-0 items-center justify-center rounded-full ${defaultTextSize} font-semibold text-white ${className}`.trim()}
    >
      {initials}
    </div>
  );
}
