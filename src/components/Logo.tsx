export default function Logo() {
  return (
    <div className="flex items-center gap-3">
      <svg
        width="40"
        height="40"
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="flex-shrink-0"
      >
        <rect width="40" height="40" rx="9" fill="#1d4ed8" />
        <rect x="8" y="8" width="9" height="9" rx="2.5" fill="white" />
        <rect x="23" y="8" width="9" height="9" rx="2.5" fill="rgba(255,255,255,0.25)" />
        <rect x="8" y="23" width="9" height="9" rx="2.5" fill="rgba(255,255,255,0.25)" />
        <rect x="23" y="23" width="9" height="9" rx="2.5" fill="white" />
        <line x1="17" y1="12.5" x2="23" y2="12.5" stroke="rgba(255,255,255,0.35)" strokeWidth="1.5" strokeLinecap="round" />
        <line x1="12.5" y1="17" x2="12.5" y2="23" stroke="rgba(255,255,255,0.35)" strokeWidth="1.5" strokeLinecap="round" />
        <line x1="17" y1="27.5" x2="23" y2="27.5" stroke="rgba(255,255,255,0.35)" strokeWidth="1.5" strokeLinecap="round" />
        <line x1="27.5" y1="17" x2="27.5" y2="23" stroke="rgba(255,255,255,0.35)" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
      <span className="text-xl font-bold tracking-tight text-white">
        2<span className="text-blue-400">-bit</span>
      </span>
    </div>
  );
}
