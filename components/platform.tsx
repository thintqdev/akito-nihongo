import type { CSSProperties } from "react";
import type { Station } from "@/lib/stations";
import type { LevelSlug } from "@/lib/types";
import { HILLS, skyAt } from "./ride";

/** Giờ trong ngày (0–23) đổi thành vị trí trên dải trời: 5 giờ bình minh, 12 giờ trời xanh, 18 giờ hoàng hôn, sau 20 giờ là đêm. */
export function skyOfHour(h: number) {
  if (h < 4 || h >= 20) return 1;
  const marks: [number, number][] = [[4, 0], [7, 0.2], [12, 0.37], [15, 0.45], [17, 0.66], [18, 0.78], [20, 1]];
  const i = marks.findIndex(([m]) => m > h);
  const [[a, x], [b, y]] = [marks[i - 1], marks[i]];
  return x + ((h - a) / (b - a)) * (y - x);
}

const Tree = ({ x, y, s, leaf }: { x: number; y: number; s: number; leaf: string }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}><path d="M-3 2q2-20-1-34h8q-3 16 1 34z" fill="#5b3b35" /><g fill={leaf}><circle cx="-15" cy="-36" r="15" /><circle cx="15" cy="-36" r="16" /><circle cy="-52" r="19" /></g><path d="M-14-58q6-10 16-9" stroke="#fff" strokeWidth="4" strokeLinecap="round" fill="none" opacity=".35" /></g>
);
const House = ({ x, y, s = 1, lit }: { x: number; y: number; s?: number; lit: boolean }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}><path d="M4-22h42v22H4z" fill="#fff3df" /><path d="M-4-20Q6-24 12-38h26q6 14 16 18z" fill="#4b5a80" /><path d="M10-15h10v10H10zM29-15h10v10H29z" fill={lit ? "#ffcf6e" : "#8fb2cf"} /></g>
);

/** Cảnh sân ga chiếm hết bề ngang trang: trời theo giờ thật, núi Phú Sĩ, xóm nhỏ, tàu chạy trên cầu cạn, thềm ga phía trước. */
export function PlatformScene({ level, t, className }: { level: LevelSlug; t: number; className: string }) {
  const [top, low] = skyAt(t);
  const [far, near, leaf] = HILLS[level];
  const night = Math.max(0, (t - 0.72) / 0.28);
  const lit = night > 0.2;
  const sunY = 90 + Math.max(0, t - 0.45) * 420 + Math.max(0, 0.2 - t) * 500;
  return (
    <div className={`${className} overflow-hidden`} aria-hidden="true" style={{ background: `linear-gradient(${top}, ${low} 75%)` }}>
      <svg viewBox="0 0 1440 520" preserveAspectRatio="xMidYMax slice" className="absolute inset-0 size-full">
        {night > 0 && <g fill="#fff6d8" opacity={night}>{Array.from({ length: 46 }, (_, i) => <circle key={i} cx={(i * 397) % 1440} cy={(i * 83) % 230} r={1 + (i % 3) * 0.6} />)}</g>}
        {night > 0.6 ? <g><circle cx="940" cy="104" r="70" fill="#fff3c4" opacity=".16" /><circle cx="940" cy="104" r="46" fill="#fff0bd" /><path d="M922 84q8-6 14 1M944 118q12 4 16-6" stroke="#ead592" strokeWidth="5" strokeLinecap="round" fill="none" /></g>
          : <g><circle cx="940" cy={sunY} r="92" fill="#fff" opacity=".2" /><circle cx="940" cy={sunY} r="62" fill="#f0563f" /></g>}
        <g className="drift" fill="#fff" opacity={0.85 - night * 0.65}><path d="M1080 120h150a17 17 0 0 0 0-34h-28a30 30 0 0 0-56-8a24 24 0 0 0-40 10h-26a16 16 0 0 0 0 32z" /><path d="M560 92h110a12 12 0 0 0 0-24h-24a21 21 0 0 0-40-5a17 17 0 0 0-26 5h-20a12 12 0 0 0 0 24z" /><path d="M100 170h130a14 14 0 0 0 0-28h-26a25 25 0 0 0-46-6a19 19 0 0 0-30 6h-28a14 14 0 0 0 0 28z" /></g>
        <path d="M380 392Q660 310 742 152q36-14 72 0Q900 310 1190 392z" fill={far} /><path d="M742 152q36-14 72 0q20 38 42 70l-34-9l-20 22l-23-21l-24 24l-19-23l-35 8q22-36 41-71z" fill="#fff" /><path d="M814 152Q900 310 1190 392H930Q850 280 814 152z" fill="#22304f" opacity=".1" />
        <path d="M0 356q180-60 390-16t380-6t330 0t340-22v210H0z" fill={near} opacity=".7" /><path d="M0 392q220-40 480-8t480-8t480-10v160H0z" fill={near} />
        <House x={620} y={398} lit={lit} /><House x={676} y={404} s={0.8} lit={lit} /><House x={1010} y={398} s={0.9} lit={lit} /><House x={1320} y={398} lit={lit} />
        {/* Chùa năm tầng */}
        <g transform="translate(1120 398)" fill="#7b3b3b">{[0, 1, 2, 3, 4].map((i) => { const w = 44 - i * 5, y = -i * 25; return <g key={i}><path d={`M${-w + 12} ${y}h${2 * w - 24}v-16h${-2 * w + 24}z`} fill="#c65140" /><path d={`M${-w - 6} ${y - 11}q12-3 18-14h${2 * w - 24}q6 11 18 14z`} fill="#3d4767" /></g>; })}<path d="M-2-125h4v-34h-4z" fill="#d8a13a" /></g>
        <Tree x={560} y={410} s={0.9} leaf={leaf} /><Tree x={880} y={404} s={0.8} leaf={leaf} /><Tree x={932} y={412} s={1.05} leaf={leaf} /><Tree x={1225} y={412} s={1.2} leaf={leaf} /><Tree x={1410} y={414} s={1.3} leaf={leaf} /><Tree x={60} y={410} s={1.3} leaf={leaf} /><Tree x={130} y={412} s={0.9} leaf={leaf} /><Tree x={330} y={408} s={1} leaf={leaf} />
        <rect width="1440" height="520" fill="#10183f" opacity={night * 0.42} />
        {/* Cầu cạn và tàu */}
        <path d="M0 438h1440v14H0z" fill="#dfe3ea" /><path d="M0 452h1440v6H0z" fill="#a9b2c4" />{Array.from({ length: 13 }, (_, i) => <path key={i} d={`M${i * 120 + 10} 458h22v62h-22z`} fill="#b9c1d0" />)}
        <g className="express">
          {[0, 1, 2, 3].map((i) => <g key={i} transform={`translate(${i * 132} 0)`}><rect y="396" width="128" height="42" rx="5" fill="#fffaf0" /><path d="M0 420h128v7H0z" fill="var(--line)" />{[0, 1, 2, 3, 4, 5].map((w) => <rect key={w} x={9 + w * 19} y="404" width="13" height="11" rx="2.500" fill={lit ? "#ffcf6e" : "#35507f"} />)}</g>)}
          <path d="M528 396h62q48 4 84 36q2 6-6 6H528z" fill="#fffaf0" /><path d="M528 420h132l12 9H528z" fill="var(--line)" /><path d="M592 401q26 4 44 16h-44z" fill="#35507f" /><rect x="538" y="404" width="13" height="11" rx="2.500" fill={lit ? "#ffcf6e" : "#35507f"} /><rect x="558" y="404" width="13" height="11" rx="2.500" fill={lit ? "#ffcf6e" : "#35507f"} />
          {lit && <path d="M668 430l170-14v34z" fill="#ffe9a8" opacity=".35" />}
        </g>
      </svg>
      {Array.from({ length: 9 }, (_, i) => <i key={i} className="fall" style={{ left: `${(i * 37 + 6) % 100}%`, background: leaf, animationDelay: `${-i * 1.7}s`, animationDuration: `${11 + (i % 4) * 2}s` } as CSSProperties} />)}
      {/* Thềm ga với dải gạch vàng cho người khiếm thị */}
      <div className="deck absolute inset-x-0 bottom-0 h-16" />
    </div>
  );
}

/** Biển tên ga (駅名標) treo trên sân ga: ga đang tới ở giữa, ga trước và ga sau hai bên. */
export function EkiSign({ ja, kana, vi, prev, next }: Pick<Station, "ja" | "kana" | "vi"> & { prev: string; next: string }) {
  return (
    <div className="eki relative">
      <p lang="ja" className="pt-3 text-center text-4xl leading-tight font-extrabold sm:text-5xl">{ja}</p>
      <p lang="ja" className="text-center text-sm font-bold text-[#56637f]">{kana}</p>
      <div className="eki-band my-2" />
      <p className="grid grid-cols-[1fr_auto_1fr] items-baseline gap-2 px-4 pb-2.5 text-sm font-bold"><span>{prev}</span><b className="text-lg font-extrabold">{vi}</b><span className="text-right">{next}</span></p>
    </div>
  );
}

/** Máy bán nước tự động, thứ ga nào ở Nhật cũng có. */
export const Vending = ({ className }: { className: string }) => (
  <svg viewBox="0 0 90 160" className={className} aria-hidden="true"><rect x="3" y="3" width="84" height="150" rx="7" fill="#d8402f" /><path d="M10 153h12v5H10zM68 153h12v5H68z" fill="#33405f" /><rect x="11" y="12" width="68" height="78" rx="4" fill="#eaf6fb" />{[0, 1, 2].map((r) => <g key={r}>{["#3b8f5a", "#f3b23c", "#5a86c9", "#8b5a3c", "#e86f8f"].map((c, i) => <g key={c}><rect x={16 + i * 12.200} y={17 + r * 24} width="9" height="16" rx="3" fill={["#3b8f5a", "#f3b23c", "#5a86c9", "#8b5a3c", "#e86f8f"][(i + r * 2) % 5]} /><path d={`M${16 + i * 12.200} ${23 + r * 24}h9v4h-9z`} fill="#fff" opacity=".8" /></g>)}<path d={`M12 ${36 + r * 24}h66`} stroke="#b9c9d6" strokeWidth="2" /></g>)}<rect x="60" y="97" width="18" height="22" rx="3" fill="#33405f" /><path d="M64 103h10" stroke="#ffcf6e" strokeWidth="3" /><text x="32" y="113" textAnchor="middle" fontSize="8" fontWeight="800" fill="#fff">つめた〜い</text><rect x="14" y="126" width="62" height="18" rx="4" fill="#8f2419" /></svg>
);
