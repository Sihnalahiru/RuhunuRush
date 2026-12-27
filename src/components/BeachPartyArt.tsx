export function BeachPartyArt({ className = 'w-full h-full' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 400 300"
      className={className}
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="partySky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1D2B44" />
          <stop offset="48%" stopColor="#8E3B46" />
          <stop offset="82%" stopColor="#E85D26" />
          <stop offset="100%" stopColor="#F2A900" />
        </linearGradient>
        <linearGradient id="partySea" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0E3B43" />
          <stop offset="100%" stopColor="#159895" />
        </linearGradient>
      </defs>
      {/* Sunset sky */}
      <rect width="400" height="300" fill="url(#partySky)" />
      {/* Glowing sun */}
      <circle cx="200" cy="182" r="56" fill="#FDE68A" opacity="0.92" />
      <circle cx="200" cy="182" r="78" fill="#F2A900" opacity="0.22" />
      {/* Horizon ocean */}
      <rect x="0" y="185" width="400" height="45" fill="url(#partySea)" />
      {/* Sun shimmer path */}
      <g fill="#FDE68A" opacity="0.72">
        <rect x="170" y="192" width="60" height="4" rx="2" />
        <rect x="160" y="201" width="80" height="4" rx="2" />
        <rect x="178" y="210" width="44" height="3" rx="1.5" />
        <rect x="168" y="218" width="64" height="3" rx="1.5" />
      </g>
      {/* Golden sand foreground */}
      <path d="M0 226 Q120 214 240 228 T400 222 L400 300 L0 300 Z" fill="#2A1D1B" />
      {/* Left palm silhouette */}
      <path d="M36 300 Q54 190 76 105" stroke="#0C1C22" strokeWidth="14" strokeLinecap="round" fill="none" />
      <g fill="#0C1C22">
        <path d="M74 108 Q30 78 6 112 Q44 96 74 108 Z" />
        <path d="M74 108 Q36 52 16 64 Q48 74 74 108 Z" />
        <path d="M76 106 Q118 68 148 92 Q108 86 76 106 Z" />
        <path d="M76 106 Q112 108 134 138 Q104 118 76 106 Z" />
      </g>
      {/* Right palm silhouette */}
      <path d="M368 300 Q348 190 326 96" stroke="#0C1C22" strokeWidth="14" strokeLinecap="round" fill="none" />
      <g fill="#0C1C22">
        <path d="M326 98 Q282 70 258 98 Q294 84 326 98 Z" />
        <path d="M326 98 Q364 56 392 84 Q362 76 326 98 Z" />
        <path d="M326 98 Q372 104 396 132 Q364 114 326 98 Z" />
        <path d="M326 98 Q292 110 272 138 Q300 118 326 98 Z" />
      </g>
      {/* String fairy lights across palms */}
      <path d="M76 110 Q200 162 326 100" stroke="#F6F2E9" strokeWidth="2" opacity="0.6" fill="none" />
      {[
        [108, 121, '#FDE047'],
        [136, 130, '#FB923C'],
        [168, 136, '#FDE68A'],
        [200, 137, '#FEF08A'],
        [232, 134, '#FB923C'],
        [264, 127, '#FDE047'],
        [296, 114, '#FEF08A'],
      ].map(([cx, cy, fill], i) => (
        <g key={i}>
          <circle cx={cx as number} cy={cy as number} r="10" fill={fill as string} opacity="0.28" />
          <circle cx={cx as number} cy={cy as number} r="4.5" fill={fill as string} />
        </g>
      ))}
      {/* Traditional drum silhouettes */}
      <g transform="translate(152, 224)">
        <ellipse cx="48" cy="36" rx="34" ry="15" fill="#E85D26" />
        <ellipse cx="48" cy="24" rx="28" ry="11" fill="#F6F2E9" />
        <path d="M18 28 L34 62 M78 28 L62 62 M48 35 L48 64" stroke="#F2A900" strokeWidth="3" strokeLinecap="round" />
      </g>
      {/* Bonfire glow */}
      <path d="M294 268 Q302 232 312 248 Q320 222 326 248 Q336 238 332 268 Z" fill="#F2A900" />
      <path d="M304 268 Q312 244 322 268 Z" fill="#FEF08A" />
    </svg>
  );
}
