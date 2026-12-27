import type { CSSProperties } from "react";
import { Neko, type Mood } from "./mascot";

/** Neko-chan đứng sau bục giảng (教卓), trên bục có chồng đề. */
export function Teacher({ mood = "hi", className = "" }: { mood?: Mood; className?: string }) {
  return (
    <svg viewBox="0 0 300 330" className={className} aria-hidden="true">
      <svg x="36" y="0" width="228" height="234"><Neko mood={mood} /></svg>
      <path d="M22 224h256v100H22z" fill="#b57b46" /><path d="M22 224h256v14H22z" fill="#8a5a30" opacity=".45" />
      {[250, 276, 302].map((y) => <path key={y} d={`M30 ${y}q60-5 120 0t120-2`} stroke="#9a6537" strokeWidth="2" fill="none" opacity=".6" />)}
      <rect x="8" y="208" width="284" height="20" rx="6" fill="#d29a62" /><rect x="8" y="208" width="284" height="7" rx="3.500" fill="#e6b781" />
      <g transform="translate(222 208)">{[0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x={(i * 5) % 7 - 2} y={-5 * (i + 1)} width="58" height="4.500" rx="1" fill="#fffdf6" stroke="#c8bda3" strokeWidth="1" />)}<path d="M-8-33l62-9" stroke="#e8402c" strokeWidth="5" strokeLinecap="round" /><path d="M54-42l8-1" stroke="#33405f" strokeWidth="5" strokeLinecap="round" /></g>
      <path d="M22 324h256v4H22z" fill="#6b4422" />
    </svg>
  );
}

/** Hình vẽ phấn ở góc bảng: núi Phú Sĩ, mặt trời và hoa anh đào. */
export const ChalkArt = ({ className = "" }: { className?: string }) => (
  <svg viewBox="0 0 220 120" className={className} fill="none" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <g stroke="#f4f1e6" opacity=".85"><path d="M10 106Q66 84 88 34q12-5 24 0q22 50 78 72" /><path d="M78 56l10-4l8 9l8-9l8 9l12-7" /><path d="M4 114q50-6 104-2t108-3" opacity=".6" /></g>
    <g stroke="#ff9d8a"><circle cx="166" cy="34" r="16" /><path d="M156 30l14-8M154 38l22-13M160 44l18-11" opacity=".7" /></g>
    {[[30, 40], [54, 18]].map(([x, y]) => <g key={x} transform={`translate(${x} ${y})`} stroke="#ffc2d1">{[0, 72, 144, 216, 288].map((r) => <path key={r} d="M0-2q-7-6-3-13l3 3l3-3q4 7-3 13" transform={`rotate(${r})`} />)}</g>)}
  </svg>
);

/** Dấu khen của thầy cô Nhật, viền hoa anh đào. */
export function PraiseStamp({ pct, className = "" }: { pct: number; className?: string }) {
  const [lines, vi] = pct === 100 ? [["満", "点"], "Điểm tuyệt đối"] as const
    : pct >= 80 ? [["たいへん", "よくできました"], "Làm rất tốt"] as const
    : pct >= 60 ? [["よく", "できました"], "Làm tốt lắm"] as const
    : [["もうすこし", "がんばろう"], "Cố thêm chút nữa nhé"] as const;
  const petal = "M60 64C30 50 14 16 49 0l11 15L71 0c35 16 19 50-11 64z";
  const petals = [0, 72, 144, 216, 288].map((r) => <path key={r} d={petal} transform={`rotate(${r} 60 64)`} />);
  const big = pct === 100;
  return (
    <figure className={`grid justify-items-center gap-1 text-[#d8351f] ${className}`}>
      <svg viewBox="-8 -8 136 136" className="thunk w-32 -rotate-[8deg] sm:w-36" style={{ "--d": "700ms" } as CSSProperties} aria-hidden="true">
        {/* Tô viền trước rồi phủ giấy lên, chỉ còn đường bao ngoài của bông hoa */}
        <g fill="none" stroke="currentColor" strokeWidth="8" strokeLinejoin="round">{petals}</g><g fill="#fffdf8">{petals}</g>
        <g fill="currentColor" fontWeight="800" textAnchor="middle" fontSize={big ? 32 : 11} lang="ja">{lines.map((l, i) => <text key={l} x="60" y={big ? 60 + i * 32 : 61 + i * 16}>{l}</text>)}</g>
      </svg>
      <figcaption className="text-sm font-bold">{vi}</figcaption>
    </figure>
  );
}
