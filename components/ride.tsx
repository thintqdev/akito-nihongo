import type { CSSProperties } from "react";
import type { Station } from "@/lib/stations";
import type { LevelSlug } from "@/lib/types";
import { MotifArt } from "./stamp";

type Rgb = [number, number, number];
/** Trời trong ngày, từ bình minh đến đêm. Mỗi mốc là màu trên và màu dưới; có mốc tím nhạt và vàng nắng ở giữa để hồng pha xanh không bị xám. */
const DAY: [Rgb, Rgb][] = [
  [[250, 150, 158], [255, 226, 180]], [[196, 172, 240], [255, 220, 214]], [[116, 196, 240], [222, 244, 240]], [[66, 160, 224], [178, 228, 244]], [[104, 164, 236], [255, 232, 164]],
  [[238, 134, 120], [255, 214, 120]], [[206, 70, 116], [255, 164, 100]], [[104, 58, 140], [240, 120, 130]], [[22, 32, 82], [92, 84, 160]],
];
export const HILLS: Record<LevelSlug, [string, string, string]> = { n5: ["#8a9ccb", "#86b04e", "#f8b4c8"], n4: ["#7d97c6", "#b4cbe0", "#ffffff"], n3: ["#7f97c9", "#5aa87a", "#f7a8bf"], n2: ["#6f9fc4", "#2f86ad", "#59b57c"], n1: ["#8d86b8", "#c08a3e", "#ee7a3c"] };

const mix = (a: Rgb, b: Rgb, t: number) => `rgb(${a.map((x, i) => Math.round(x + (b[i] - x) * t)).join(" ")})`;
export function skyAt(t: number): [string, string] {
  const x = t * (DAY.length - 1), i = Math.min(DAY.length - 2, Math.floor(x));
  return [mix(DAY[i][0], DAY[i + 1][0], x - i), mix(DAY[i][1], DAY[i + 1][1], x - i)];
}

/** Tranh in trên vé đã đi: cùng một phong cảnh, trời đổi từ bình minh đến đêm theo thứ tự bài trong ga. */
export function Art({ id, level, t, station, className }: { id: string; level: LevelSlug; t: number; station: Station; className: string }) {
  const [top, low] = skyAt(t);
  const [far, near, leaf] = HILLS[level];
  const night = Math.max(0, (t - 0.72) / 0.28);
  return (
    <span className={className} aria-hidden="true">
      <svg viewBox="0 0 360 110" preserveAspectRatio="xMaxYMax slice" className="absolute inset-0 size-full">
        <defs><linearGradient id={`sky-${id}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={top} /><stop offset=".85" stopColor={low} /></linearGradient></defs>
        <rect width="360" height="110" fill={`url(#sky-${id})`} />
        {night > 0 && <g fill="#fff6d8" opacity={night}>{[[130, 18], [168, 34], [196, 12], [232, 26], [338, 16], [346, 44], [214, 46]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="1.3" />)}</g>}
        <path d="M96 96Q176 74 202 34q8-4 16 0Q246 74 330 96z" fill={far} /><path d="M202 34q8-4 16 0l11 17l-8-2l-6 6l-6-6l-6 6l-6-5l-6 1z" fill="#fff" opacity=".92" />
        <path d="M0 88q90-16 190-4t170-6v32H0z" fill={near} />
        {level === "n2" && <path d="M150 97h26M196 102h38M262 96h30M120 104h18" stroke="#d9effa" strokeWidth="2" strokeLinecap="round" opacity=".8" />}
        {[[146, 90, 0.5], [336, 88, 0.62], [168, 93, 0.36]].map(([x, y, s]) => (
          <g key={x} transform={`translate(${x} ${y}) scale(${s})`}><path d="M-3 2q2-16-1-30h8q-3 14 1 30z" fill="#5b3b35" /><g fill={leaf}><circle cx="-14" cy="-32" r="14" /><circle cx="14" cy="-32" r="15" /><circle cy="-46" r="18" /></g></g>
        ))}
        <rect width="360" height="110" fill="#10183f" opacity={night * 0.38} />
        <path d="M0 105h360" stroke="#26304f" strokeWidth="1.5" opacity=".55" />
        <g className="tk-train" style={{ "--tx": `${Math.round(t * 70 - 10)}px` } as CSSProperties}><path d="M120 92h34q15 1 19 11q0 2-3 2h-50q-3 0-3-3v-7q0-3 3-3z" fill="#fffaf0" /><path d="M117 100h55l1 3q0 2-3 2h-50q-3 0-3-3z" fill="var(--line)" /><path d="M122 95h5v4h-5zM131 95h5v4h-5zM140 95h5v4h-5zM149 95h5v4h-5z" fill={night ? "#ffcf6e" : "#35507f"} /></g>
      </svg>
      <MotifArt motif={station.motif} className="absolute top-2 left-[34%] w-9 text-white opacity-90 drop-shadow-[0_1px_2px_#10183f88] max-sm:hidden" />
    </span>
  );
}

/** Cảnh ngoài cửa sổ tàu trong lúc học. `at` (0–1) là quãng đường đã đi trong bài: sang thẻ mới thì cảnh trôi thêm. */
export function Window({ level, t, at }: { level: LevelSlug; t: number; at: number }) {
  const [top, low] = skyAt(t);
  const [far, near, leaf] = HILLS[level];
  const move = (depth: number) => ({ transform: `translateX(${-at * depth}%)` });
  return (
    <div aria-hidden="true" className="ride-sky pointer-events-none fixed inset-0 -z-10 overflow-hidden" style={{ "--top": top, "--low": low } as CSSProperties}>
      <div className="land absolute inset-x-0 bottom-0 h-32 sm:h-48">
        <svg viewBox="0 0 1600 190" preserveAspectRatio="none" className="ride-layer w-[150%]" style={move(12)}>
          <path d="M0 130Q200 100 330 50q14-6 28 0Q480 100 700 124T1100 96t500 20v80H0z" fill={far} opacity=".55" /><path d="M330 50q14-6 28 0l22 17l-16-2l-12 8l-12-8l-12 8l-18-6z" fill="#fff" opacity=".9" />
        </svg>
        <svg viewBox="0 0 2400 190" preserveAspectRatio="xMinYMax slice" className="ride-layer w-[260%]" style={move(45)}>
          <path d="M0 140q300-40 600-8t600-10t600 12t600-14v80H0z" fill={near} />
          {[90, 170, 420, 640, 700, 980, 1240, 1310, 1600, 1840, 1900, 2200].map((x, i) => {
            const s = 0.7 + (i % 3) * 0.22;
            return <g key={x} transform={`translate(${x} ${150 + (i % 2) * 8}) scale(${s})`}><path d="M-3 2q2-20-1-34h8q-3 16 1 34z" fill="#5b3b35" /><g fill={leaf}><circle cx="-15" cy="-36" r="15" /><circle cx="15" cy="-36" r="16" /><circle cy="-52" r="19" /></g></g>;
          })}
          <path d="M0 182h2400" stroke="#26304f" strokeWidth="3" opacity=".5" /><path d="M0 187h2400" stroke="#26304f" strokeWidth="5" strokeDasharray="6 14" opacity=".4" />
        </svg>
      </div>
    </div>
  );
}

export const Train = ({ className = "" }: { className?: string }) => (
  <svg viewBox="0 0 60 26" className={className} aria-hidden="true"><path d="M2 3h36q16 1 20 16q0 4-4 4H6q-4 0-4-4V7q0-4 0-4z" fill="#fffaf0" stroke="var(--line)" strokeWidth="2" /><path d="M2 15h55l1 4q0 4-4 4H6q-4 0-4-4z" fill="var(--line)" /><g fill="#35507f"><rect x="7" y="7" width="7" height="6" rx="1.5" /><rect x="17" y="7" width="7" height="6" rx="1.5" /><rect x="27" y="7" width="7" height="6" rx="1.5" /><path d="M39 7q8 1 12 6H39z" /></g></svg>
);

/** Thanh tiến độ hình đường ray có đoàn tàu. */
export function RailBar({ value, max, label }: { value: number; max: number; label: string }) {
  const pct = max ? Math.min(100, (value / max) * 100) : 0;
  return (
    <div role="progressbar" aria-label={label} aria-valuenow={value} aria-valuemin={0} aria-valuemax={max} className="relative h-7 flex-1">
      <div className="absolute inset-x-0 bottom-0 h-1.5 overflow-hidden rounded-full bg-card"><div className="h-full bg-line transition-[width] duration-500" style={{ width: `${pct}%` }} /></div>
      <div className="absolute inset-y-0 right-12 left-0"><div className="absolute bottom-1 w-12 transition-[left] duration-500" style={{ left: `${pct}%` }}><Train /></div></div>
    </div>
  );
}

/** Các phần của bài là những bến nối nhau, tàu chạy từ bến vừa xong tới bến kế. */
export function Stops({ names, done, from, to }: { names: string[]; done: boolean[]; from: number; to: number }) {
  const x = (i: number) => `${((i + 0.5) / names.length) * 100}%`;
  return (
    <div className="w-full">
      <div className="relative h-14" aria-hidden="true">
        <span className="absolute inset-x-[6%] bottom-2.5 h-1.5 rounded-full bg-line" />
        {names.map((n, i) => <span key={n} className={`absolute bottom-1 size-[1.1rem] -translate-x-1/2 rounded-full border-4 border-line ${done[i] ? "bg-line" : "bg-card"}`} style={{ left: x(i) }} />)}
        <span className="ride-hop absolute bottom-6 w-14 -translate-x-1/2" style={{ left: x(to), "--from": x(from) } as CSSProperties}><Train /></span>
      </div>
      <ol className="flex text-center text-xs font-bold sm:text-sm">{names.map((n, i) => <li key={n} className={`flex-1 px-1 ${i === to ? "text-line" : "text-muted"} ${names.length > 5 ? "max-sm:sr-only" : ""}`}>{n}</li>)}</ol>
    </div>
  );
}

/** Hoa 花丸: dấu thầy cô Nhật khoanh cho bài làm tốt. */
export function Hanamaru({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 100 100" className={`hanamaru ${className}`} fill="none" stroke="#e8402c" strokeWidth="5" strokeLinecap="round" aria-hidden="true">
      <path pathLength="1" d="M50 50q6-6 9 1q1 11-10 11q-14-1-13-14q3-15 17-14q18 2 17 19q-3 18-22 17q-21-3-19-23q4-21 25-20" />
      <path pathLength="1" d="M54 21q8-13 17-3q3 6-1 11q14-3 15 8q0 8-9 11q12 5 7 15q-5 7-14 3q3 13-8 15q-8 1-12-8q-7 11-16 5q-7-6-2-14q-13 1-14-9q0-8 9-11q-11-7-5-15q6-7 14-2q-2-13 8-15q8 0 11 9" />
    </svg>
  );
}
