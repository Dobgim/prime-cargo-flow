const BULB_COLORS = ['#d7263d', '#f5c451', '#1f9d5c', '#38bdf8', '#ff6a13'];

/** A string of twinkling fairy lights, hung under the navigation bar. */
export function StringLights({ className = '' }: { className?: string }) {
  const bulbs = 28;
  return (
    <svg aria-hidden className={`pointer-events-none h-6 w-full ${className}`} viewBox="0 0 1000 24" preserveAspectRatio="none">
      <path d="M0 4 Q 17.9 14 35.7 4 T 71.4 4 T 107 4 T 143 4 T 178.6 4 T 214 4 T 250 4 T 286 4 T 321 4 T 357 4 T 393 4 T 428.6 4 T 464 4 T 500 4 T 536 4 T 571 4 T 607 4 T 643 4 T 678.6 4 T 714 4 T 750 4 T 786 4 T 821 4 T 857 4 T 893 4 T 928.6 4 T 964 4 T 1000 4" fill="none" stroke="#0d4a2c" strokeWidth="1.5" opacity="0.9" />
      {Array.from({ length: bulbs }, (_, i) => {
        const x = (i + 0.5) * (1000 / bulbs);
        return (
          <g key={i}>
            <rect x={x - 1.6} y={8} width={3.2} height={3} fill="#0d4a2c" />
            <ellipse
              cx={x}
              cy={15}
              rx={3.2}
              ry={5}
              fill={BULB_COLORS[i % BULB_COLORS.length]}
              className="animate-twinkle"
              style={{ animationDelay: `${(i % 5) * 0.32}s` }}
            />
          </g>
        );
      })}
    </svg>
  );
}

/** Santa hat, placed over the corner of the logo. */
export function SantaHat({ className = '' }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 64 48" className={`pointer-events-none ${className}`}>
      <path d="M8 38 C 14 14, 34 2, 52 10 C 58 13, 58 22, 54 26 C 50 18, 42 16, 38 22 C 34 28, 30 34, 30 38 Z" fill="#d7263d" />
      <path d="M38 22 C 42 16, 50 18, 54 26" fill="none" stroke="#a91c30" strokeWidth="2" />
      <rect x="4" y="34" width="32" height="10" rx="5" fill="#ffffff" />
      <circle cx="55" cy="29" r="6" fill="#ffffff" />
    </svg>
  );
}
