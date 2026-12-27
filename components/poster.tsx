import type { ReactNode } from "react";
import type { LevelSlug } from "@/lib/types";

const Leafy = ({ x, y, s, a, b }: { x: number; y: number; s: number; a: string; b: string }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}><path d="M-4 0q3-18-1-34h9q-3 16 1 34z" fill="#5b3b35" /><g fill={b}><circle cx="-17" cy="-42" r="17" /><circle cx="17" cy="-42" r="18" /></g><g fill={a}><circle cy="-56" r="21" /><circle cx="-8" cy="-40" r="14" /></g></g>
);
const Bullet = ({ y, c }: { y: number; c: string }) => (
  <g className="poster-train"><g transform={`translate(0 ${y})`}><path d="M0 0h150q34 3 52 24q1 4-4 4H0z" fill="#fffaf0" /><path d="M0 16h193l8 7H0z" fill={c} />{[8, 26, 44, 62, 80, 98, 116].map((x) => <rect key={x} x={x} y="5" width="11" height="8" rx="2" fill="#35507f" />)}<path d="M150 3q18 3 30 11h-30z" fill="#35507f" /></g></g>
);

const SCENES: Record<LevelSlug, { sky: [string, string]; art: ReactNode }> = {
  // Xuân trên tuyến Tokaido: Phú Sĩ, hoa anh đào, đồi chè
  n3: { sky: ["#8fd0ee", "#fff0d2"], art: <>
    <circle cx="282" cy="78" r="44" fill="#ee4f3a" />
    <path d="M20 206Q130 160 178 70q18-8 36 0Q264 160 380 206z" fill="#4d74b8" /><path d="M178 70q18-8 36 0q12 24 26 42l-20-5l-12 14l-14-14l-13 15l-12-14l-19 5q16-20 28-43z" fill="#fff" />
    <path d="M0 192q90-22 190-6t170-4v98H0z" fill="#7cc48c" /><path d="M0 226q110-30 210-12t150-8v74H0z" fill="#4f9f68" /><g fill="none" stroke="#2f7f4e" strokeWidth="5" strokeLinecap="round" opacity=".5"><path d="M210 240q70-26 150-18M190 256q80-28 170-18M230 226q60-18 130-14" /></g>
    <Leafy x={60} y={226} s={1} a="#fbc3d2" b="#f28fae" /><Leafy x={112} y={234} s={0.7} a="#fbc3d2" b="#f28fae" /><Leafy x={330} y={216} s={0.75} a="#fbc3d2" b="#f28fae" />
    <Bullet y={240} c="#2b784c" /><path d="M0 268h360v12H0z" fill="#33405f" />
    <path d="M360 6q-60 4-96 34M322 12q-6 20-22 28" stroke="#5b3b35" strokeWidth="5" strokeLinecap="round" fill="none" /><g fill="#fbb3c8">{[[262, 42], [280, 26], [298, 42], [304, 16], [326, 26], [344, 12], [350, 30]].map(([x, y]) => <g key={x} transform={`translate(${x} ${y})`}>{[0, 72, 144, 216, 288].map((r) => <ellipse key={r} rx="5" ry="7" cy="-7" transform={`rotate(${r})`} />)}<circle r="2.500" fill="#d2446a" /></g>)}</g>
  </> },
  // Hè trên biển nội địa Seto: cổng torii Miyajima, sóng seigaiha
  n2: { sky: ["#3f9fdb", "#fdf3cf"], art: <>
    <defs><pattern id="po-sea" width="36" height="18" patternUnits="userSpaceOnUse"><rect width="36" height="18" fill="#2476ae" />{[[0, 0], [36, 0], [18, 9], [0, 18], [36, 18], [18, 27]].map(([x, y]) => <g key={`${x}${y}`} fill="#2476ae" stroke="#bfe3f5" strokeWidth="1.500"><circle cx={x} cy={y + 9} r="17" /><circle cx={x} cy={y + 9} r="11" /><circle cx={x} cy={y + 9} r="5" /></g>)}</pattern></defs>
    <circle cx="222" cy="120" r="62" fill="#fff" opacity=".35" /><circle cx="222" cy="120" r="48" fill="#ffb13d" />
    <path d="M58 72h90a11 11 0 0 0 0-22h-16a18 18 0 0 0-34-5a14 14 0 0 0-22 5H58a11 11 0 0 0 0 22zM286 60h60a9 9 0 0 0 0-18h-12a14 14 0 0 0-26 0h-22a9 9 0 0 0 0 18z" fill="#fff" opacity=".9" />
    <path d="M-20 194q60-56 130-14q40-30 90 14zM262 194q40-44 120-26v26z" fill="#4c9c86" /><path d="M0 188h360v92H0z" fill="url(#po-sea)" />
    <g fill="#e2412c"><path d="M128 100q94 20 188 0l5 15q-99 18-198 0z" /><path d="M146 134h152v12H146zM162 116h17l5 116h-24zM265 116h17l2 116h-24zM214 116h16v20h-16z" /></g><path d="M126 98q96 19 192 0l-3-7q-93 17-186 0z" fill="#33405f" /><path d="M156 226h32v8h-32zM258 226h30v8h-30z" fill="#33405f" />
    <Bullet y={240} c="#1d5fae" /><path d="M0 268h360v12H0z" fill="#33405f" />
    <g fill="none" stroke="#33405f" strokeWidth="3" strokeLinecap="round"><path d="M80 112q8-8 14 0q6-8 14 0M52 134q6-6 10 0q5-6 10 0" /></g>
  </> },
  // Thu sang đông ở miền bắc: núi tuyết, lá đỏ, đèn đá, trăng
  n1: { sky: ["#35265f", "#f59a63"], art: <>
    <g fill="#fff6d8">{[[96, 30], [130, 62], [170, 24], [196, 52], [330, 22], [342, 70], [110, 92]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="1.800" />)}</g>
    <circle cx="272" cy="68" r="46" fill="#fff3c4" opacity=".2" /><circle cx="272" cy="68" r="34" fill="#fff0bd" />
    <path d="M-10 206L96 108l40 34l62-66l58 60l40-28l90 98z" fill="#6a5a9e" /><path d="M198 76l-44 47l24-4l18 14l20-15l34 8zM96 108l-34 32l22-3l14 9l18-14l12 3zM296 108l-22 16l16 0l12 8l18-4z" fill="#fff" />
    <path d="M0 200q90-26 190-8t170-6v94H0z" fill="#d98a35" /><path d="M0 228q120-26 220-10t140-6v68H0z" fill="#a9552b" />
    <Leafy x={70} y={226} s={0.95} a="#f4853f" b="#d2432c" /><Leafy x={126} y={232} s={0.65} a="#f7b03f" b="#e2752f" /><Leafy x={336} y={226} s={0.95} a="#e2502f" b="#b8322b" />
    <g transform="translate(270 238)" fill="#c9ccd8"><path d="M-14 0h28v-6h-28zM-5-6h10v-24H-5zM-14-30h28v-5h-28zM-20-52Q0-58 0-68Q0-58 20-52z" /><rect x="-10" y="-52" width="20" height="17" /><rect x="-5" y="-49" width="10" height="11" fill="#ffcf6e" /></g>
    <Bullet y={240} c="#a52f5b" /><path d="M0 268h360v12H0z" fill="#33405f" />
  </> },
};

/** Tranh áp phích du lịch của từng tuyến, tên tuyến viết dọc trên tấm 短冊 như tranh khắc gỗ. */
export function Poster({ level, ja, className = "" }: { level: LevelSlug; ja: string; className?: string }) {
  const { sky, art } = SCENES[level];
  return (
    <div className={`relative overflow-hidden ${className}`}>
      <svg viewBox="0 0 360 280" preserveAspectRatio="xMidYMax slice" className="absolute inset-0 size-full" aria-hidden="true">
        <defs><linearGradient id={`po-${level}`} x1="0" y1="0" x2="0" y2="1"><stop stopColor={sky[0]} /><stop offset=".8" stopColor={sky[1]} /></linearGradient></defs>
        <rect width="360" height="280" fill={`url(#po-${level})`} />{art}
      </svg>
      <span lang="ja" className="tanzaku absolute top-0 left-4 text-2xl font-extrabold sm:text-3xl">{ja}</span>
    </div>
  );
}
