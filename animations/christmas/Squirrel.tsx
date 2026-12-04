export function Squirrel({
  className,
  hat = false,
  scarf = false,
}: {
  className?: string;
  hat?: boolean;
  scarf?: boolean;
}) {
  return (
    <svg viewBox="0 0 200 190" className={className} fill="none">
      <path
        d="M78 156 C14 160 -4 86 26 42 C48 10 96 18 86 52 C78 76 52 74 58 100 C64 124 92 124 98 146 Z"
        fill="#a4521f"
      />
      <path d="M40 60 C56 40 76 44 70 62" stroke="#d98a4e" strokeWidth="6" strokeLinecap="round" />
      <ellipse cx="112" cy="124" rx="38" ry="44" fill="#c46a2e" />
      <ellipse cx="124" cy="132" rx="20" ry="30" fill="#f3d9b8" />
      <path d="M124 42 L128 12 L142 40 Z" fill="#a4521f" />
      <circle cx="138" cy="68" r="30" fill="#c46a2e" />
      <ellipse cx="158" cy="78" rx="15" ry="11" fill="#f3d9b8" />
      <circle cx="171" cy="73" r="4.5" fill="#3a2416" />
      <circle cx="146" cy="60" r="5.5" fill="#1a1a1a" />
      <circle cx="148" cy="58" r="1.8" fill="#ffffff" />
      <ellipse cx="146" cy="112" rx="9" ry="7" fill="#a4521f" />
      <ellipse cx="102" cy="166" rx="14" ry="8" fill="#a4521f" />
      <ellipse cx="132" cy="168" rx="14" ry="8" fill="#a4521f" />
      {hat && (
        <>
          <path d="M114 52 Q120 10 168 20 L160 48 Z" fill="#c62a22" />
          <rect x="110" y="44" width="56" height="12" rx="6" fill="#fdf9f0" />
          <circle cx="170" cy="20" r="8" fill="#fdf9f0" />
        </>
      )}
      {scarf && (
        <>
          <path d="M112 92 Q138 104 162 92 L162 104 Q138 116 112 104 Z" fill="#1f6b45" />
          <path d="M120 100 L114 130 L126 130 L130 102 Z" fill="#1f6b45" />
          <path d="M114 124 L126 124" stroke="#ffe500" strokeWidth="3" />
        </>
      )}
    </svg>
  );
}
