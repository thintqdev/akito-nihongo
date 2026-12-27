import type { ReactNode } from "react";
import type { LevelSlug } from "@/lib/types";
import { Neko, type Mood } from "./mascot";
import { HILLS, skyAt } from "./ride";

/** Neko-chan ngồi bàn sưởi (こたつ) bên cửa sổ tròn. Chồng thẻ trên bàn cao dần theo số thẻ đến hạn. */
export function Kotatsu({ level, t, mood, cards, className = "" }: { level: LevelSlug; t: number; mood: Mood; cards: number; className?: string }) {
  const [top, low] = skyAt(t);
  const [far, near, leaf] = HILLS[level];
  const night = Math.max(0, (t - 0.72) / 0.28);
  const pile = Math.min(14, Math.ceil(cards / 2));
  return (
    <svg viewBox="0 0 560 480" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="kt-sky" x1="0" y1="0" x2="0" y2="1"><stop stopColor={top} /><stop offset=".8" stopColor={low} /></linearGradient>
        <clipPath id="kt-win"><circle cx="280" cy="172" r="150" /></clipPath>
        <pattern id="kt-quilt" width="44" height="44" patternUnits="userSpaceOnUse"><rect width="44" height="44" fill="#c8402f" /><g fill="#f7d9b0">{[[11, 11], [33, 33]].map(([x, y]) => <g key={x} transform={`translate(${x} ${y})`}>{[0, 72, 144, 216, 288].map((r) => <ellipse key={r} rx="3" ry="4.500" cy="-5" transform={`rotate(${r})`} />)}<circle r="2" fill="#f3b23c" /></g>)}</g><path d="M22 0L44 22L22 44L0 22z" fill="none" stroke="#a52f22" strokeWidth="2" /></pattern>
      </defs>
      {/* Cửa sổ tròn 丸窓 */}
      <circle cx="280" cy="172" r="164" fill="#7a4f33" /><circle cx="280" cy="172" r="155" fill="#a87448" />
      <g clipPath="url(#kt-win)">
        <path d="M120 10h320v330H120z" fill="url(#kt-sky)" />
        {night > 0 && <g fill="#fff6d8" opacity={night}>{Array.from({ length: 22 }, (_, i) => <circle key={i} cx={140 + (i * 71) % 290} cy={30 + (i * 37) % 130} r={1.2 + (i % 3) * 0.5} />)}</g>}
        {night > 0.6 ? <circle cx="205" cy="92" r="26" fill="#fff0bd" /> : <circle cx="205" cy={92 + Math.max(0, t - 0.45) * 250} r="30" fill="#f0563f" />}
        <path d="M120 262Q260 200 318 108q18-8 36 0Q400 190 460 240v60H120z" fill={far} /><path d="M318 108q18-8 36 0q9 19 20 34l-17-4l-11 11l-11-11l-12 12l-10-11l-15 3q11-17 20-34z" fill="#fff" />
        <path d="M110 262q90-34 180-10t170-12v100H110z" fill={near} />
        <path d="M440 60q-60 2-104 34M392 68q-10 20-30 26" stroke="#5b3b35" strokeWidth="7" strokeLinecap="round" fill="none" /><g fill={leaf}>{[[340, 92], [356, 80], [372, 94], [362, 100], [388, 72], [404, 84], [416, 58], [426, 74], [398, 56]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="11" />)}</g>
        <path d="M280 10v330M120 172h320" stroke="#7a4f33" strokeWidth="6" opacity=".85" /><path d="M130 60q60-44 150-44v20q-90 2-140 60z" fill="#fff" opacity=".12" />
      </g>
      {/* Đệm ngồi, Neko và bàn */}
      <svg x="168" y="128" width="224" height="230"><Neko mood={mood} /></svg>
      <path d="M78 350h404q14 60 66 112q8 14-14 14H26q-22 0-14-14q52-52 66-112z" fill="url(#kt-quilt)" /><path d="M78 350h404l8 24H70z" fill="#10183f" opacity=".18" /><path d="M12 462q-6 14 14 14h508q20 0 14-14q-30 8-60 0t-60 0t-60 0t-60 0t-60 0t-60 0t-60 0t-60 0t-56 0z" fill="#fff3df" />
      <rect x="52" y="330" width="456" height="24" rx="10" fill="#a9703f" /><rect x="52" y="330" width="456" height="9" rx="4.500" fill="#c68d58" />
      {/* Chồng thẻ từ */}
      {pile > 0 && <g transform="translate(84 330)">{Array.from({ length: pile }, (_, i) => <rect key={i} x={(i * 7) % 5} y={-7 * (i + 1)} width="66" height="6" rx="2" fill="#fffdf6" stroke="#c8bda3" strokeWidth="1.200" />)}<path d={`M8 ${-7 * pile - 3}q-7-13 3-14t4 18`} fill="none" stroke="#8b96ad" strokeWidth="3" strokeLinecap="round" /></g>}
      {/* Trà và quýt */}
      <g className="steam" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" opacity=".75"><path d="M392 286q-7-9 0-17t0-17" /><path d="M406 290q-7-9 0-17t0-17" /></g>
      <path d="M380 300h38l-4 26q-1 5-6 5h-18q-5 0-6-5z" fill="#4c7f94" /><path d="M382 306h34" stroke="#cfe6ee" strokeWidth="3" />
      <g fill="#f28c28"><circle cx="446" cy="312" r="15" /><circle cx="474" cy="312" r="15" /><circle cx="460" cy="292" r="15" /></g><g fill="#3b8f5a"><path d="M458 279q6-9 13-5q-4 8-13 5z" /><circle cx="446" cy="299" r="2" /></g><path d="M426 314h68q-3 17-16 17h-36q-13 0-16-17z" fill="#e8dcc4" /><path d="M426 314h68" stroke="#b99a6b" strokeWidth="3" />
    </svg>
  );
}

/** Căn phòng Nhật trải hết bề ngang trang: tường vữa, cửa giấy shoji hai bên, sàn tatami. */
export const Room = ({ className }: { className: string }) => (
  <div aria-hidden="true" className={`room overflow-hidden ${className}`}><div className="shoji left-0" /><div className="shoji right-0" /><div className="room-floor" /></div>
);

const Pot = ({ children }: { children: ReactNode }) => <svg viewBox="0 0 120 120" className="mx-auto w-full max-w-32" aria-hidden="true">{children}<path d="M34 94h52l-6 20q-1 4-6 4H46q-5 0-6-4z" fill="#4a6fa5" /><rect x="29" y="88" width="62" height="10" rx="4" fill="#5f86bd" /><path d="M42 105q6-5 12 0t12 0t12 0" fill="none" stroke="#dbe8f7" strokeWidth="2.500" strokeLinecap="round" /></svg>;
/** Trí nhớ lớn dần như bonsai: mầm, cây non, cây nở hoa. */
export function Bonsai({ stage }: { stage: 0 | 1 | 2 }) {
  if (stage === 0) return <Pot><path d="M60 88V66" stroke="#4f9f68" strokeWidth="5" strokeLinecap="round" /><path d="M60 68q-20 0-22-17q20-1 22 17zM60 68q18-2 20-20q-19 1-20 20z" fill="#6fbf7f" /></Pot>;
  const trunk = <path d="M55 89q8-16-4-27q-8-9 4-21M56 62q16-1 24-13M50 60q-12-1-17-8" fill="none" stroke="#6b4636" strokeWidth={stage === 1 ? 6 : 8} strokeLinecap="round" />;
  const puffs = stage === 1 ? [[57, 38, 13], [82, 48, 9], [33, 51, 9]] : [[57, 28, 21], [36, 38, 14], [80, 34, 16], [90, 50, 12], [26, 52, 12], [58, 42, 13]];
  return <Pot>{trunk}{puffs.map(([x, y, r]) => <circle key={x} cx={x} cy={y} r={r} fill={stage === 1 ? "#4f9f68" : "#f7a8bf"} />)}{stage === 2 && <g fill="#fff" opacity=".9">{[[48, 24], [64, 18], [70, 34], [36, 38], [84, 32], [92, 50], [26, 50], [56, 42]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="2.600" />)}</g>}{stage === 2 && <g fill="#f28fae">{[[22, 84], [98, 82], [80, 86]].map(([x, y]) => <ellipse key={x} cx={x} cy={y} rx="4" ry="2.500" />)}</g>}</Pot>;
}
