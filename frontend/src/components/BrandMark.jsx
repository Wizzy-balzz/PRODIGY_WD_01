export function BrandMark({ className = 'h-8 w-8' }) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect
        x="2"
        y="2"
        width="36"
        height="36"
        rx="10"
        fill="url(#aurelian-bg)"
        stroke="url(#aurelian-stroke)"
        strokeWidth="1.25"
      />
      <path
        d="M20 8.5L29.5 29H25.2L23.2 24.4H16.8L14.8 29H10.5L20 8.5ZM21.7 20.8L20 16.6L18.3 20.8H21.7Z"
        fill="url(#aurelian-gold)"
      />
      <circle cx="20" cy="32.2" r="1.15" fill="#E8CC95" />
      <defs>
        <linearGradient id="aurelian-bg" x1="2" y1="2" x2="38" y2="38" gradientUnits="userSpaceOnUse">
          <stop stopColor="#1A1A20" />
          <stop offset="1" stopColor="#0C0C0F" />
        </linearGradient>
        <linearGradient id="aurelian-stroke" x1="2" y1="2" x2="38" y2="38" gradientUnits="userSpaceOnUse">
          <stop stopColor="#E8CC95" stopOpacity="0.65" />
          <stop offset="1" stopColor="#A68344" stopOpacity="0.22" />
        </linearGradient>
        <linearGradient id="aurelian-gold" x1="20" y1="8.5" x2="20" y2="29" gradientUnits="userSpaceOnUse">
          <stop stopColor="#F1DCB0" />
          <stop offset="1" stopColor="#B8914B" />
        </linearGradient>
      </defs>
    </svg>
  );
}
