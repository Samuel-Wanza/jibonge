export const Logo = ({ size = 32, className = '' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 40 40"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
  >
    {/* Body */}
    <ellipse cx="14" cy="28" rx="5" ry="7" fill="#568756" opacity="0.9" />
    {/* Head */}
    <circle cx="14" cy="13" r="5" fill="#568756" opacity="0.9" />
    {/* Raised arm holding mic */}
    <path d="M18 22 Q26 16 28 11" stroke="#568756" strokeWidth="2.5" strokeLinecap="round" fill="none" opacity="0.9" />
    {/* Microphone body */}
    <rect x="26" y="7" width="5" height="8" rx="2.5" fill="#2d462d" />
    {/* Mic stand / handle */}
    <line x1="28.5" y1="15" x2="28.5" y2="19" stroke="#2d462d" strokeWidth="1.5" strokeLinecap="round" />
    <line x1="26" y1="19" x2="31" y2="19" stroke="#2d462d" strokeWidth="1.5" strokeLinecap="round" />
    {/* Sound waves */}
    <path d="M33 8 Q36 11 33 14" stroke="#7aa67a" strokeWidth="1.5" strokeLinecap="round" fill="none" />
    <path d="M35 6 Q39.5 11 35 16" stroke="#7aa67a" strokeWidth="1.2" strokeLinecap="round" fill="none" opacity="0.6" />
  </svg>
)
