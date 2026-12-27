import type { CSSProperties, ReactNode } from "react";
import type { LevelSlug } from "@/lib/types";
import { HILLS, skyAt } from "./ride";

/** Nhìn từ buồng lái: đường ray chạy về phía núi, cột điện lướt qua hai bên. */
export function CabView({ level, t }: { level: LevelSlug; t: number }) {
  const [top, low] = skyAt(t);
  const [far, near, leaf] = HILLS[level];
  const night = Math.max(0, (t - 0.72) / 0.28);
  return (
    <svg viewBox="0 0 1440 340" preserveAspectRatio="xMidYMax slice" className="absolute inset-0 size-full" aria-hidden="true">
      <defs><linearGradient id="cab-sky" x1="0" y1="0" x2="0" y2="1"><stop stopColor={top} /><stop offset=".7" stopColor={low} /></linearGradient></defs>
      <path d="M0 0h1440v340H0z" fill="url(#cab-sky)" />
      {night > 0 && <g fill="#fff6d8" opacity={night}>{Array.from({ length: 40 }, (_, i) => <circle key={i} cx={(i * 397) % 1440} cy={(i * 59) % 150} r={1 + (i % 3) * 0.6} />)}</g>}
      {night > 0.6 ? <circle cx="900" cy="62" r="30" fill="#fff0bd" /> : <circle cx="900" cy={66 + Math.max(0, t - 0.45) * 260} r="38" fill="#f0563f" />}
      <path d="M330 206Q590 150 668 62q52-16 104 0Q850 150 1110 206z" fill={far} /><path d="M668 62q52-16 104 0q18 24 36 44l-32-6l-24 18l-32-18l-32 18l-24-18l-32 6q18-20 36-44z" fill="#fff" />
      <path d="M0 184q360-30 720 6t720-8v158H0z" fill={near} opacity=".75" /><path d="M0 204q360-20 720-6t720 4v138H0z" fill={near} />
      {[[60, 1.9], [210, 1.4], [350, 1], [470, 0.7], [560, 0.45], [880, 0.45], [975, 0.7], [1090, 1], [1235, 1.4], [1390, 1.9]].map(([x, s]) => <g key={x} transform={`translate(${x} ${200 + s * 38}) scale(${s})`}><path d="M-3 2q2-20-1-34h8q-3 16 1 34z" fill="#5b3b35" /><g fill={leaf}><circle cx="-15" cy="-36" r="15" /><circle cx="15" cy="-36" r="16" /><circle cy="-52" r="19" /></g></g>)}
      <path d="M708 200h24l300 140H408z" fill="#b9ab94" /><path d="M714 200h2L560 340h-26zM724 200h2l180 140h-26z" fill="#59627a" />
      {/* Tà vẹt chạy về phía mình */}
      <g className="sleepers">{[0, 1, 2, 3, 4, 5].map((i) => <path key={i} d="M480 330h480l20 12H460z" fill="#7a5a42" style={{ "--i": i } as CSSProperties} />)}</g>
      <path d="M714 200h3L556 340h-20zM723 200h3l178 140h-20z" fill="#e4e8f0" />
      <path d="M0 0h1440v340H0z" fill="#10183f" opacity={night * 0.42} />
    </svg>
  );
}

/** Ô thiết bị trên bàn điều khiển, bốn góc có ốc vít. */
export const Unit = ({ title, ja, className = "", children }: { title: string; ja: string; className?: string; children: ReactNode }) => (
  <section className={`unit ${className}`}>
    <i /><i /><i /><i />
    <h2 className="mb-4 flex items-baseline justify-between gap-3 text-xl">{title}<span lang="ja" aria-hidden="true" className="shrink-0 text-sm font-extrabold tracking-wider text-line">{ja}</span></h2>
    {children}
  </section>
);

/** Đồng hồ tốc độ: kim chỉ mức mục tiêu đang chọn. */
export function Speedometer({ marks, on, value }: { marks: number[]; on: number; value: number }) {
  const deg = (i: number) => -66 + i * (132 / (marks.length - 1));
  const at = (d: number, r: number) => { const a = ((d - 90) * Math.PI) / 180; return [(110 + r * Math.cos(a)).toFixed(1), (112 + r * Math.sin(a)).toFixed(1)]; };
  const arc = (a: number, b: number, r: number) => `M${at(a, r).join(" ")}A${r} ${r} 0 0 1 ${at(b, r).join(" ")}`;
  return (
    <svg viewBox="0 0 220 136" className="mx-auto w-full max-w-72" aria-hidden="true">
      <path d="M4 132V112a106 106 0 0 1 212 0v20q0 4-4 4H8q-4 0-4-4z" fill="#2a3350" /><path d="M12 128V112a98 98 0 0 1 196 0v16z" fill="#10162b" />
      <path d={arc(-80, 80, 84)} stroke="#33405f" strokeWidth="10" fill="none" /><path d={arc(-80, 28, 84)} stroke="#58c98a" strokeWidth="10" fill="none" opacity=".85" /><path d={arc(28, 56, 84)} stroke="#f3b23c" strokeWidth="10" fill="none" /><path d={arc(56, 80, 84)} stroke="#e8402c" strokeWidth="10" fill="none" />
      {Array.from({ length: 13 }, (_, i) => { const d = -66 + i * 11; const [x, y] = at(d, 78), [a, b] = at(d, i % 4 ? 72 : 67); return <path key={i} d={`M${x} ${y}L${a} ${b}`} stroke="#c9d3f2" strokeWidth={i % 4 ? 1.5 : 3} />; })}
      {marks.map((m, i) => { const [x, y] = at(deg(i), 55); return <text key={m} x={x} y={Number(y) + 5} textAnchor="middle" fontSize="14" fontWeight="800" fill={i === on ? "#ffc45c" : "#c9d3f2"}>{m}</text>; })}
      <g className="needle" style={{ transform: `rotate(${on < 0 ? -80 : deg(on)}deg)` }}><path d="M105.500 112L109 71h2l3.500 41z" fill="#ff6b52" /></g>
      <circle cx="110" cy="112" r="11" fill="#e4e8f0" /><circle cx="110" cy="112" r="5" fill="#59627a" />
      <text x="176" y="125" textAnchor="end" fontSize="10" fontWeight="800" fill="#c9d3f2">hôm nay</text><text x="198" y="126" textAnchor="end" fontSize="13" fontWeight="800" fill="#ffc45c">{value}</text>
    </svg>
  );
}

/** Loa phát thanh sân ga. */
export const Horn = () => (
  <svg viewBox="0 0 130 100" className="w-20 shrink-0 sm:w-32" aria-hidden="true"><path d="M12 38h20v26H12q-6 0-6-6V44q0-6 6-6z" fill="#59627a" /><path d="M30 40L78 14v74L30 62z" fill="#dfe4ee" stroke="#59627a" strokeWidth="4" strokeLinejoin="round" /><ellipse cx="78" cy="51" rx="11" ry="38" fill="#a8b2c8" stroke="#59627a" strokeWidth="4" /><path d="M20 64l6 26h14l-6-25" fill="#59627a" /><g className="steam" fill="none" stroke="var(--line)" strokeWidth="5" strokeLinecap="round"><path d="M98 36q9 15 0 30" /><path d="M111 26q15 25 0 50" /></g></svg>
);

/** Cánh tủ khoá xu (コインロッカー). */
export function Locker({ no, icon, title, sub, onClick }: { no: string; icon: ReactNode; title: string; sub: string; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className="locker">
      <span aria-hidden="true" className="vents" /><span aria-hidden="true" className="absolute top-3 right-3 rounded-md bg-[#fffaf0] px-2 text-sm font-extrabold text-[#22304f]">{no}</span>
      <span className="mt-7 flex gap-x-2 text-lg leading-tight font-extrabold max-sm:flex-col max-sm:gap-y-1 max-sm:text-base sm:items-center">{icon}{title}</span><span className="text-sm leading-snug">{sub}</span>
      <svg viewBox="0 0 24 40" className="key" aria-hidden="true"><circle cx="12" cy="10" r="8" fill="#e8402c" /><circle cx="12" cy="7" r="2.500" fill="#fffaf0" /><path d="M10 18h4v18h-4zM14 26h5v3h-5zM14 32h4v3h-4z" fill="#f3cf7a" /></svg>
    </button>
  );
}
