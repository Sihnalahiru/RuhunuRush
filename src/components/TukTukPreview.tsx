import type { TukLivery } from '../data/gameData';

interface Props {
  livery: TukLivery;
  className?: string;
}

export function TukTukPreview({ livery, className = 'w-full h-28' }: Props) {
  return (
    <svg
      viewBox="0 0 280 140"
      className={className}
      role="img"
      aria-label={livery.nameEn}
    >
      {/* Shadow */}
      <ellipse cx="140" cy="118" rx="88" ry="10" fill="#0E3B43" opacity="0.14" />
      {/* Rear wheel */}
      <circle cx="88" cy="108" r="19" fill="#142429" />
      <circle cx="88" cy="108" r="9" fill="#F6F2E9" />
      {/* Front wheel */}
      <circle cx="196" cy="108" r="19" fill="#142429" />
      <circle cx="196" cy="108" r="9" fill="#F6F2E9" />
      {/* Roof canopy */}
      <path
        d="M58 64 C58 34, 78 24, 134 24 C180 24, 206 38, 212 66 Z"
        fill={livery.roof}
      />
      {/* Canopy pillars */}
      <rect x="64" y="56" width="12" height="36" rx="4" fill={livery.roof} />
      <rect x="132" y="54" width="9" height="34" rx="4" fill={livery.roof} />
      {/* Windshield glass */}
      <path
        d="M180 34 L199 36 C206 44, 209 56, 210 66 L180 66 Z"
        fill="#E0F2FE"
        opacity="0.92"
      />
      {/* Main body */}
      <path
        d="M52 72 C52 64, 58 60, 68 60 L206 60 C218 60, 226 70, 228 84 L230 104 L52 104 Z"
        fill={livery.body}
      />
      {/* Passenger opening */}
      <rect x="80" y="60" width="48" height="28" rx="6" fill="#0E3B43" opacity="0.22" />
      {/* Stripe accent */}
      <rect x="52" y="84" width="177" height="10" rx="4" fill={livery.stripe} />
      {/* Headlight */}
      <rect x="218" y="70" width="14" height="13" rx="5" fill="#FEF08A" stroke="#142429" strokeWidth="1.5" />
      {/* Front mudguard */}
      <path d="M174 96 C178 82, 212 82, 218 96 Z" fill={livery.stripe} />
      {/* Tiny Sri Lankan garland */}
      <circle cx="195" cy="36" r="3" fill="#F2A900" />
      <circle cx="201" cy="39" r="3" fill="#E85D26" />
      <circle cx="189" cy="35" r="3" fill="#FFFFFF" />
    </svg>
  );
}
