interface BrandLogoProps {
  onClick?: () => void;
}

export function BrandLogo({ onClick }: BrandLogoProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="group inline-flex shrink-0 items-center gap-2.5 whitespace-nowrap rounded-xl py-1 pr-1 text-left focus-visible:outline-2 focus-visible:outline-indigo-600"
      aria-label="СеллерТекст — на главную"
    >
      <span
        className="relative flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px] shadow-sm transition-transform duration-200 group-hover:scale-[1.03] group-active:scale-[0.97]"
        style={{
          background: 'linear-gradient(135deg, #7C3AED 0%, #4F46E5 52%, #2563EB 100%)',
          boxShadow:
            'inset 0 1px 0 rgba(255,255,255,0.28), 0 4px 12px -4px rgba(79,70,229,0.5)',
        }}
        aria-hidden="true"
      >
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Minimalist product card frame */}
          <rect
            x="3.5"
            y="6"
            width="13.5"
            height="13.5"
            rx="3"
            fill="rgba(255,255,255,0.18)"
            stroke="#FFFFFF"
            strokeWidth="1.75"
          />
          {/* Clean text lines inside card */}
          <path
            d="M7 11H13.5M7 15H11"
            stroke="#FFFFFF"
            strokeWidth="1.75"
            strokeLinecap="round"
          />
          {/* Crisp AI 4-point star */}
          <path
            d="M18.2 2.5L19.05 5.15L21.7 6L19.05 6.85L18.2 9.5L17.35 6.85L14.7 6L17.35 5.15L18.2 2.5Z"
            fill="#FFFFFF"
          />
        </svg>
      </span>

      <span className="font-display text-[17px] font-extrabold leading-none tracking-[-0.035em] text-slate-900">
        СеллерТекст
      </span>
    </button>
  );
}
