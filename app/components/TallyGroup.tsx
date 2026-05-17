const STROKE = { strokeWidth: 6, strokeLinecap: "round" as const };

interface Props {
  count: 1 | 2 | 3 | 4 | 5;
  color: "yellow" | "pink" | "white" | "black";
  faded?: boolean;
}

const STROKE_COLOR: Record<Props["color"], string> = {
  yellow: "#FFE500",
  pink:   "#FF2D78",
  white:  "#FFFFFF",
  black:  "#000000",
};

export default function TallyGroup({ count, color, faded = false }: Props) {
  const stroke = STROKE_COLOR[color];
  return (
    <svg
      data-testid="tally-group"
      width="52" height="68"
      viewBox="0 0 52 68"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      style={{ opacity: faded ? 0.35 : 1 }}
    >
      {count >= 1 && <line x1="6"  y1="4" x2="6"  y2="64" stroke={stroke} {...STROKE} />}
      {count >= 2 && <line x1="18" y1="4" x2="18" y2="64" stroke={stroke} {...STROKE} />}
      {count >= 3 && <line x1="30" y1="4" x2="30" y2="64" stroke={stroke} {...STROKE} />}
      {count >= 4 && <line x1="42" y1="4" x2="42" y2="64" stroke={stroke} {...STROKE} />}
      {count >= 5 && <line x1="0"  y1="64" x2="52" y2="4" stroke={stroke} {...STROKE} />}
    </svg>
  );
}
