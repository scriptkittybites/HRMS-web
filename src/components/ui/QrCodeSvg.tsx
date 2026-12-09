function hashSeed(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function isFinderCell(row: number, col: number, size: number): boolean | null {
  const corners: [number, number][] = [
    [0, 0],
    [0, size - 7],
    [size - 7, 0],
  ];

  for (const [r0, c0] of corners) {
    const dr = row - r0;
    const dc = col - c0;
    if (dr >= -1 && dr <= 7 && dc >= -1 && dc <= 7) {
      if (dr < 0 || dr > 6 || dc < 0 || dc > 6) return false; // Quiet separator
      if (dr === 0 || dr === 6 || dc === 0 || dc === 6) return true;
      if (dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4) return true;
      return false;
    }
  }
  return null;
}

export function QrCodeSvg({
  value,
  size = 64,
  className = "",
}: {
  value: string;
  size?: number;
  className?: string;
}) {
  const modules = 25;
  const seed = hashSeed(value);
  const cells: { x: number; y: number }[] = [];

  for (let r = 0; r < modules; r++) {
    for (let c = 0; c < modules; c++) {
      const finder = isFinderCell(r, c, modules);
      let dark = false;
      if (finder !== null) {
        dark = finder;
      } else if (r === 6 || c === 6) {
        dark = (r + c) % 2 === 0;
      } else {
        const bit =
          (seed ^ Math.imul(r + 13, 2654435761) ^ Math.imul(c + 29, 2246822519)) >>>
          0;
        dark = (bit % 11) < 5;
      }
      if (dark) {
        cells.push({ x: c + 2, y: r + 2 });
      }
    }
  }

  const viewSize = modules + 4;

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${viewSize} ${viewSize}`}
      role="img"
      aria-label={`Verification QR code for ${value}`}
      className={className}
    >
      <rect
        x="0"
        y="0"
        width={viewSize}
        height={viewSize}
        rx="2"
        fill="#faf6ee"
      />
      {cells.map((cell) => (
        <rect
          key={`${cell.x}-${cell.y}`}
          x={cell.x}
          y={cell.y}
          width="1"
          height="1"
          fill="#14100d"
        />
      ))}
    </svg>
  );
}
