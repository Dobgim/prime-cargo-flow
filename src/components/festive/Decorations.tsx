import { motion } from 'framer-motion';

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

/** Small wrapped gift, used around the tree. */
export function Gift({ color, ribbon, className = '' }: { color: string; ribbon: string; className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 40 40" className={className}>
      <rect x="4" y="14" width="32" height="24" rx="2" fill={color} />
      <rect x="2" y="9" width="36" height="8" rx="2" fill={color} />
      <rect x="17" y="9" width="6" height="29" fill={ribbon} />
      <path d="M20 9 C 12 0, 6 6, 14 9 Z M20 9 C 28 0, 34 6, 26 9 Z" fill={ribbon} />
    </svg>
  );
}

/** Animated Christmas tree: tiers grow in, lights twinkle, the star glows. */
export function ChristmasTree({ className = '' }: { className?: string }) {
  const tiers = [
    { d: 'M150 70 L 95 150 L 205 150 Z', delay: 0.6 },
    { d: 'M150 115 L 75 215 L 225 215 Z', delay: 0.4 },
    { d: 'M150 165 L 50 290 L 250 290 Z', delay: 0.2 },
  ];
  const lights = [
    [128, 132, '#d7263d'], [168, 140, '#f5c451'], [150, 110, '#38bdf8'],
    [110, 190, '#f5c451'], [150, 200, '#d7263d'], [192, 184, '#1f9d5c'], [130, 165, '#ff6a13'], [175, 205, '#38bdf8'],
    [90, 270, '#d7263d'], [130, 255, '#38bdf8'], [170, 262, '#f5c451'], [212, 272, '#ff6a13'], [150, 235, '#f5c451'], [110, 238, '#1f9d5c'], [195, 240, '#d7263d'],
  ] as const;
  const garlands = ['M108 140 Q 150 160 190 136', 'M92 200 Q 150 228 208 196', 'M70 270 Q 150 305 232 266'];

  return (
    <svg viewBox="0 0 300 360" className={className} role="img" aria-label="Decorated Christmas tree">
      <defs>
        <linearGradient id="treeGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#3fb877" />
          <stop offset="100%" stopColor="#0d4a2c" />
        </linearGradient>
        <radialGradient id="treeGlow">
          <stop offset="0%" stopColor="#ffe08a" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#ffe08a" stopOpacity="0" />
        </radialGradient>
      </defs>

      <ellipse cx="150" cy="200" rx="150" ry="170" fill="url(#treeGlow)" />
      <rect x="135" y="288" width="30" height="38" rx="3" fill="#6b3f1d" />

      {tiers.map((t) => (
        <motion.path
          key={t.d}
          d={t.d}
          fill="url(#treeGrad)"
          stroke="#0d4a2c"
          strokeWidth="2"
          strokeLinejoin="round"
          initial={{ scale: 0, opacity: 0 }}
          whileInView={{ scale: 1, opacity: 1 }}
          viewport={{ once: true }}
          transition={{ delay: t.delay, type: 'spring', stiffness: 120, damping: 12 }}
          style={{ transformOrigin: '150px 290px' }}
        />
      ))}

      {garlands.map((d, i) => (
        <motion.path
          key={d}
          d={d}
          fill="none"
          stroke="#f5c451"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeDasharray="1 6"
          initial={{ pathLength: 0 }}
          whileInView={{ pathLength: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 1 + i * 0.2, duration: 0.8 }}
        />
      ))}

      {lights.map(([x, y, c], i) => (
        <motion.circle
          key={i}
          cx={x}
          cy={y}
          r="5"
          fill={c}
          initial={{ scale: 0 }}
          whileInView={{ scale: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 1.2 + i * 0.05 }}
        >
          <animate attributeName="opacity" values="1;0.35;1" dur={`${1.2 + (i % 4) * 0.4}s`} repeatCount="indefinite" />
        </motion.circle>
      ))}

      <motion.g
        initial={{ scale: 0, rotate: -90 }}
        whileInView={{ scale: 1, rotate: 0 }}
        viewport={{ once: true }}
        transition={{ delay: 1.4, type: 'spring' }}
        style={{ transformOrigin: '150px 62px' }}
      >
        <path
          className="animate-glow"
          style={{ transformOrigin: '150px 62px' }}
          d="M150 38 L 157 55 L 175 56 L 161 67 L 166 85 L 150 75 L 134 85 L 139 67 L 125 56 L 143 55 Z"
          fill="#ffe08a"
          stroke="#f5c451"
          strokeWidth="2"
        />
      </motion.g>
    </svg>
  );
}
