interface BrandLogoProps {
  dark?: boolean;
}

export function BrandLogo({ dark = false }: BrandLogoProps) {
  return (
    <div className="flex items-center gap-3 px-2 pt-1">
      <div
        className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
          dark
            ? 'bg-dark-surface-elevated text-dark-on-surface border border-dark-outline-strong'
            : 'bg-light-primary text-light-on-primary'
        }`}
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M2 12C4.8 7.2 8.2 5 12 5C15.8 5 19.2 7.2 22 12C19.2 16.8 15.8 19 12 19C8.2 19 4.8 16.8 2 12Z"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="1.8" />
          <circle cx="12" cy="12" r="1" fill="currentColor" />
        </svg>
      </div>
      <div className="flex flex-col min-w-0">
        <span
          className={`text-[16px] font-semibold leading-tight tracking-[-0.1px] whitespace-nowrap truncate ${
            dark ? 'text-dark-on-surface' : 'text-light-on-surface'
          }`}
        >
          Moko GymVision
        </span>
        <span
          className={`text-[11px] font-semibold leading-[14px] tracking-[0.2px] whitespace-nowrap truncate ${
            dark ? 'text-dark-on-surface-muted' : 'text-light-on-surface-muted'
          }`}
        >
          AI Access Control
        </span>
      </div>
    </div>
  );
}
