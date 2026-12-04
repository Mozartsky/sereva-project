interface SerevaLogoProps {
  className?: string;
  inverted?: boolean;
  showWordmark?: boolean;
}

/**
 * Custom organic botanical emblem for Sereva — dual balanced leaves symbolizing
 * cognitive focus paired with nervous-system recovery.
 */
export function SerevaLogo({
  className = "",
  inverted = false,
  showWordmark = true,
}: SerevaLogoProps) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <span
        aria-hidden="true"
        className={`inline-flex size-9 items-center justify-center rounded-xl border shadow-xs ${
          inverted
            ? "border-white/15 bg-white/10 text-[#b8d4c2]"
            : "border-linen bg-sage-tint text-sage-deep"
        }`}
      >
        <svg viewBox="0 0 28 28" fill="none" className="size-5">
          <path
            d="M14 23C14 14.5 18.8 8.2 24 6C23.5 13.4 19.6 19.2 14 23Z"
            fill="currentColor"
            fillOpacity="0.88"
          />
          <path
            d="M14 23C14 15.8 9.8 10.6 4.5 9C5.1 15.4 8.8 20.1 14 23Z"
            fill="currentColor"
            fillOpacity="0.45"
          />
          <path
            d="M14 23V12.5"
            stroke={inverted ? "#13201b" : "#fbf9f5"}
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </svg>
      </span>
      {showWordmark ? (
        <span className="flex flex-col leading-none">
          <span
            className={`font-serif text-lg font-semibold tracking-tight ${
              inverted ? "text-[#f5f2eb]" : "text-ink"
            }`}
          >
            Sereva
          </span>
          <span
            className={`mt-0.5 text-[10px] font-medium tracking-[0.14em] uppercase ${
              inverted ? "text-[#9cb6a7]" : "text-ink-muted"
            }`}
          >
            Calm Workspace
          </span>
        </span>
      ) : null}
    </span>
  );
}
