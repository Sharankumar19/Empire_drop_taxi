import type { SVGProps } from "react";

export type CarCategory = "hatchback" | "sedan" | "suv" | "muv" | "premium" | "traveller";

type Spec = {
  body: string;
  panes: string[];
  wheels: [number, number];
  r: number;
  color: string;
  glass: string;
  roof: [number, number]; // roof sign position
  head: [number, number];
  tail: [number, number];
  trim?: string;
};

const MUV_BODY =
  "M14 84 V48 Q14 40 24 38 L36 36 V26 Q36 20 44 20 H150 Q158 20 164 26 L184 46 L216 52 Q226 54 226 66 V84 Z";
const MUV_PANES = ["M42 40 V27 H72 V40 Z", "M78 40 V27 H110 V40 Z", "M116 40 V27 H152 L174 40 Z"];

const SPECS: Record<CarCategory, Spec> = {
  hatchback: {
    body: "M22 82 V60 Q22 54 30 52 L52 48 L66 30 H136 Q142 30 147 35 L176 54 L210 60 Q220 62 220 72 V82 Z",
    panes: ["M70 48 L76 35 H104 V48 Z", "M110 48 V35 H133 L158 48 Z"],
    wheels: [56, 184],
    r: 14,
    color: "#ff6b6b",
    glass: "#bfe4ff",
    roof: [100, 30],
    head: [216, 64],
    tail: [22, 62],
  },
  sedan: {
    body: "M14 82 V64 Q14 58 22 57 L56 52 L76 32 Q80 28 86 28 H132 Q140 28 146 33 L170 54 L214 60 Q226 62 226 72 V82 Z",
    panes: ["M80 51 L88 33 H108 V51 Z", "M114 51 V33 H134 L156 51 Z"],
    wheels: [54, 186],
    r: 14,
    color: "#f4f5f7",
    glass: "#bfe4ff",
    roof: [110, 28],
    head: [222, 64],
    tail: [14, 64],
  },
  suv: {
    body: "M16 84 V52 Q16 46 24 44 H40 V30 Q40 24 48 24 H140 Q148 24 154 30 L176 48 L214 54 Q224 56 224 66 V84 Z",
    panes: ["M48 44 V31 H80 V44 Z", "M86 44 V31 H116 V44 Z", "M122 44 V31 H140 L162 44 Z"],
    wheels: [58, 182],
    r: 15,
    color: "#3a86ff",
    glass: "#d6ecff",
    roof: [94, 24],
    head: [220, 60],
    tail: [16, 56],
  },
  muv: {
    body: MUV_BODY,
    panes: MUV_PANES,
    wheels: [56, 184],
    r: 15,
    color: "#dfe3e8",
    glass: "#bfe4ff",
    roof: [96, 20],
    head: [222, 60],
    tail: [14, 52],
  },
  premium: {
    body: MUV_BODY,
    panes: MUV_PANES,
    wheels: [56, 184],
    r: 15,
    color: "#222834",
    glass: "#7e8ba3",
    roof: [96, 20],
    head: [222, 60],
    tail: [14, 52],
    trim: "#d4af37",
  },
  traveller: {
    body: "M10 84 V32 Q10 24 18 24 H176 Q188 24 196 34 L224 58 Q232 64 232 74 V84 Z",
    panes: [
      "M18 46 V32 H48 V46 Z",
      "M54 46 V32 H84 V46 Z",
      "M90 46 V32 H120 V46 Z",
      "M126 46 V32 H156 V46 Z",
      "M162 46 V32 H177 L198 46 Z",
    ],
    wheels: [50, 190],
    r: 15,
    color: "#f8f9fa",
    glass: "#bfe4ff",
    roof: [92, 24],
    head: [228, 66],
    tail: [10, 56],
  },
};

export function CarArt({
  category,
  label,
  ...props
}: { category: CarCategory; label?: string } & SVGProps<SVGSVGElement>) {
  const s = SPECS[category];
  return (
    <svg viewBox="0 0 240 110" role="img" aria-label={label ?? `${category} taxi`} {...props}>
      <ellipse cx="120" cy="100" rx="98" ry="6" fill="#000" opacity=".18" />

      {/* taxi roof sign */}
      <rect x={s.roof[0] - 12} y={s.roof[1] - 8} width="24" height="8" rx="2" fill="#0E0E10" />
      <rect x={s.roof[0] - 9} y={s.roof[1] - 6} width="18" height="3.5" rx="1" fill="#FFB703" />

      {/* body */}
      <path d={s.body} fill={s.color} />
      <path d={s.body} fill="none" stroke="#000" strokeOpacity=".18" strokeWidth="1.5" />
      {s.panes.map((d) => (
        <path key={d} d={d} fill={s.glass} />
      ))}
      {s.trim && <path d="M16 64H222" stroke={s.trim} strokeWidth="2" strokeLinecap="round" />}

      {/* lights */}
      <ellipse cx={s.head[0] + 6} cy={s.head[1]} rx="14" ry="6" fill="#fff3b0" opacity=".35" />
      <rect x={s.head[0] - 5} y={s.head[1] - 3.5} width="8" height="7" rx="3" fill="#fff3b0" />
      <rect x={s.tail[0] - 2} y={s.tail[1] - 4} width="5" height="8" rx="2" fill="#ff5a5f" />

      {/* wheels (spin on card hover) */}
      {s.wheels.map((x) => (
        <g key={x}>
          <circle cx={x} cy="84" r={s.r + 4} fill="#16161c" />
          <g
            className="group-hover:animate-spin [animation-duration:0.7s]"
            style={{ transformBox: "fill-box", transformOrigin: "center" }}
          >
            <circle cx={x} cy="84" r={s.r} fill="#0E0E10" />
            <circle cx={x} cy="84" r={s.r * 0.58} fill="#cfd3d8" />
            {[0, 72, 144, 216, 288].map((a) => (
              <line
                key={a}
                x1={x}
                y1="84"
                x2={x + s.r * 0.55 * Math.cos((a * Math.PI) / 180)}
                y2={84 + s.r * 0.55 * Math.sin((a * Math.PI) / 180)}
                stroke="#6b7280"
                strokeWidth="1.8"
              />
            ))}
            <circle cx={x} cy="84" r="2.5" fill="#6b7280" />
          </g>
        </g>
      ))}
    </svg>
  );
}