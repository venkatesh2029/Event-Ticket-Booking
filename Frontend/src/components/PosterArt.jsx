// Matte letterpress-style geometric category artwork with subtle hover choreography
export default function PosterArt({ category, className = 'w-full h-full' }) {
  const key = String(category || '').toLowerCase();

  if (key === 'concert') {
    return (
      <svg className={className} viewBox="0 0 360 150" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <rect width="360" height="150" fill="#3B1D2A" />
        <g className="origin-[290px_75px] transition-transform duration-700 ease-out group-hover:scale-110">
          <circle cx="290" cy="75" r="88" fill="none" stroke="#E07A5F" strokeWidth="1.2" opacity="0.35" />
          <circle cx="290" cy="75" r="66" fill="none" stroke="#E07A5F" strokeWidth="1.2" opacity="0.45" />
          <circle cx="290" cy="75" r="44" fill="none" stroke="#E07A5F" strokeWidth="1.5" opacity="0.6" />
          <circle cx="290" cy="75" r="18" fill="#E07A5F" opacity="0.85" />
          <circle cx="290" cy="75" r="5" fill="#3B1D2A" />
        </g>
        <g
          className="transition-transform duration-500 ease-out group-hover:-translate-y-1.5"
          opacity="0.22"
          stroke="#FAF8F5"
          strokeWidth="2"
        >
          <line x1="28" y1="118" x2="28" y2="96" />
          <line x1="42" y1="118" x2="42" y2="74" />
          <line x1="56" y1="118" x2="56" y2="88" />
          <line x1="70" y1="118" x2="70" y2="62" />
          <line x1="84" y1="118" x2="84" y2="82" />
          <line x1="98" y1="118" x2="98" y2="100" />
        </g>
      </svg>
    );
  }

  if (key === 'conference') {
    return (
      <svg className={className} viewBox="0 0 360 150" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <rect width="360" height="150" fill="#16383A" />
        <g opacity="0.16" stroke="#FAF8F5" strokeWidth="1">
          <line x1="180" y1="0" x2="180" y2="150" />
          <line x1="240" y1="0" x2="240" y2="150" />
          <line x1="300" y1="0" x2="300" y2="150" />
          <line x1="0" y1="50" x2="360" y2="50" />
          <line x1="0" y1="100" x2="360" y2="100" />
        </g>
        <rect
          x="240"
          y="50"
          width="60"
          height="50"
          fill="#D4A373"
          opacity="0.82"
          className="transition-transform duration-500 ease-out group-hover:-translate-x-2"
        />
        <rect
          x="300"
          y="0"
          width="60"
          height="50"
          fill="#FAF8F5"
          opacity="0.12"
          className="transition-transform duration-700 ease-out group-hover:translate-y-2"
        />
        <circle
          cx="240"
          cy="100"
          r="22"
          fill="#FAF8F5"
          opacity="0.14"
          className="origin-[240px_100px] transition-transform duration-500 ease-out group-hover:scale-115"
        />
      </svg>
    );
  }

  if (key === 'sports') {
    return (
      <svg className={className} viewBox="0 0 360 150" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <rect width="360" height="150" fill="#1B3A2D" />
        <g className="origin-[285px_75px] transition-transform duration-700 ease-out group-hover:scale-105 group-hover:-rotate-2">
          <ellipse cx="285" cy="75" rx="96" ry="62" fill="none" stroke="#FAF8F5" strokeWidth="1.2" opacity="0.22" />
          <ellipse cx="285" cy="75" rx="64" ry="40" fill="none" stroke="#FAF8F5" strokeWidth="1.2" opacity="0.22" />
          <rect x="262" y="64" width="46" height="22" rx="2" fill="#E9C46A" opacity="0.72" />
          <line x1="285" y1="64" x2="285" y2="86" stroke="#1B3A2D" strokeWidth="1.5" />
        </g>
        <line x1="0" y1="128" x2="360" y2="128" stroke="#E9C46A" strokeWidth="1" opacity="0.25" />
      </svg>
    );
  }

  if (key === 'theatre') {
    return (
      <svg className={className} viewBox="0 0 360 150" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <rect width="360" height="150" fill="#4A2B18" />
        <path
          d="M 195 150 L 195 68 A 70 60 0 0 1 335 68 L 335 150 Z"
          fill="none"
          stroke="#E8B87D"
          strokeWidth="1.4"
          opacity="0.45"
          className="origin-[265px_150px] transition-transform duration-700 ease-out group-hover:scale-105"
        />
        <path
          d="M 215 150 L 215 74 A 50 44 0 0 1 315 74 L 315 150 Z"
          fill="#E8B87D"
          opacity="0.2"
          className="origin-[265px_150px] transition-transform duration-500 ease-out group-hover:scale-105"
        />
        <circle
          cx="265"
          cy="78"
          r="14"
          fill="#E8B87D"
          opacity="0.75"
          className="transition-transform duration-500 ease-out group-hover:-translate-y-1.5"
        />
        <g opacity="0.14" stroke="#FAF8F5" strokeWidth="2">
          <line x1="24" y1="0" x2="24" y2="150" />
          <line x1="40" y1="0" x2="40" y2="150" />
          <line x1="56" y1="0" x2="56" y2="150" />
        </g>
      </svg>
    );
  }

  return (
    <svg className={className} viewBox="0 0 360 150" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <rect width="360" height="150" fill="#292524" />
      <line x1="0" y1="120" x2="360" y2="120" stroke="#D6CFC2" strokeWidth="1" opacity="0.3" />
      <circle
        cx="300"
        cy="60"
        r="32"
        fill="#C8331D"
        opacity="0.75"
        className="origin-[300px_60px] transition-transform duration-500 ease-out group-hover:scale-110"
      />
    </svg>
  );
}
