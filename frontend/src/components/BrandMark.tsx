interface BrandMarkProps {
  size?: "sm" | "md" | "lg";
  subtitle?: string;
  subtitleClassName?: string;
}

export function BrandMark({ size = "md", subtitle, subtitleClassName }: BrandMarkProps) {
  const iconBox =
    size === "lg"
      ? "w-11 h-11 rounded-2xl"
      : size === "sm"
      ? "w-8 h-8 rounded-xl"
      : "w-9 h-9 rounded-xl";

  const wordmarkClass =
    size === "lg"
      ? "text-2xl font-extrabold tracking-tight"
      : size === "sm"
      ? "text-base font-bold tracking-tight"
      : "text-lg font-extrabold tracking-tight";

  return (
    <div className="flex items-center gap-2.5 select-none">
      <div
        className={`${iconBox} bg-[#1C1917] text-white flex items-center justify-center shadow-sm shrink-0`}
        aria-hidden="true"
      >
        <svg viewBox="0 0 24 24" fill="none" className="w-5 h-5" stroke="currentColor" strokeWidth="2.1">
          <path
            d="M12 2.5L4.5 5.8v5.6c0 5.1 3.2 9.4 7.5 10.6 4.3-1.2 7.5-5.5 7.5-10.6V5.8L12 2.5z"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M9 12.2l2 2 4.2-4.2"
            stroke="#34D399"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
      <div className="min-w-0">
        <div className={`font-display text-[#1C1917] leading-none flex items-center ${wordmarkClass}`}>
          <span>
            Cravora<span className="text-[#0F766E]">.</span>
          </span>
        </div>
        {subtitle && (
          <p
            className={
              subtitleClassName ??
              "text-xs text-[#57534E] font-medium italic mt-0.5 truncate"
            }
          >
            {subtitle}
          </p>
        )}
      </div>
    </div>
  );
}
