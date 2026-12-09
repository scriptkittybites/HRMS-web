export function DaffodilCrest({ className = "w-7 h-7" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
    >
      {/* Outer Octagonal Architectural Seal */}
      <polygon
        points="20,4 44,4 60,20 60,44 44,60 20,60 4,44 4,20"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeOpacity="0.65"
      />
      <polygon
        points="22,8 42,8 56,22 56,42 42,56 22,56 8,42 8,22"
        stroke="currentColor"
        strokeWidth="0.9"
        strokeOpacity="0.35"
      />
      {/* 6-Petal Geometric Daffodil Star Corona */}
      <path
        d="M32 11 L36.5 25 L50 22 L39 32 L50 42 L36.5 39 L32 53 L27.5 39 L14 42 L25 32 L14 22 L27.5 25 Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
        fill="currentColor"
        fillOpacity="0.14"
      />
      {/* Inner Corona Ring */}
      <circle
        cx="32"
        cy="32"
        r="5.5"
        stroke="currentColor"
        strokeWidth="1.5"
        fill="currentColor"
        fillOpacity="0.25"
      />
      <circle cx="32" cy="32" r="2" fill="currentColor" />
    </svg>
  );
}
