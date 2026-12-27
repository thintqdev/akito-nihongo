import type { CSSProperties } from "react";
import type { Station } from "@/lib/stations";
import { MotifArt } from "./stamp";

const polar = (n: number, r: (a: number) => number) => `M${Array.from({ length: n }, (_, i) => { const a = (i / n) * 2 * Math.PI - Math.PI / 2; return `${(60 + r(a) * Math.cos(a)).toFixed(1)} ${(60 + r(a) * Math.sin(a)).toFixed(1)}`; }).join("L")}z`;
/** Các kiểu viền dấu hay gặp ở nhà ga: tròn, răng cưa, bát giác, hoa mơ, vuông bo góc, lục giác. */
const EDGE = [
  "M60 4a56 56 0 1 1 0 112a56 56 0 1 1 0-112z",
  polar(160, (a) => 54 + 2.6 * Math.cos(20 * a)),
  polar(8, () => 58),
  polar(160, (a) => 49 + 8 * Math.abs(Math.cos(2.5 * (a + Math.PI / 2)))),
  "M22 8h76q14 0 14 14v76q0 14-14 14H22q-14 0-14-14V22q0-14 14-14z",
  polar(6, () => 59),
];
const INK = ["#c93a27", "#27508f", "#2b784c", "#7a3f8f", "#a8501c"];
const TILT = [-7, 5, -4, 8, -9, 3, 6];

/** Dấu kỷ niệm ở ga (駅スタンプ). `at` là ngày đóng dấu; chưa có thì in viền mờ chờ đóng. */
export function EkiStamp({ station: s, k, at, className = "", style }: { station: Station; k: number; at?: string; className?: string; style?: CSSProperties }) {
  const edge = EDGE[k % EDGE.length];
  const id = `ek-${s.motif}-${k}`;
  return (
    <svg viewBox="0 0 120 120" role="img" aria-label={at ? `Dấu ga ${s.vi}` : `Chưa có dấu ga ${s.vi}`} className={`block ${className}`} style={{ ...style, color: at ? INK[k % INK.length] : "#c3b492", rotate: at ? `${TILT[k % TILT.length]}deg` : undefined }}>
      {at ? (
        <>
          <defs>
            <clipPath id={id}><path d={edge} /></clipPath>
            {/* Mực thấm không đều trên giấy */}
            <filter id={`${id}-f`} x="0" y="0" width="1" height="1"><feTurbulence type="fractalNoise" baseFrequency=".55" numOctaves="2" seed={k + 2} /><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -6 5" /><feComposite in="SourceGraphic" operator="in" /></filter>
          </defs>
          <g filter={`url(#${id}-f)`}>
            <path d={edge} fill="currentColor" fillOpacity=".1" stroke="currentColor" strokeWidth="4" strokeLinejoin="round" />
            <path d={edge} fill="none" stroke="currentColor" strokeWidth="1.500" transform="translate(6 6) scale(.9)" />
            <svg x="35" y="14" width="50" height="50" viewBox="0 0 48 48"><MotifArt motif={s.motif} /></svg>
            <path d="M0 67h120v17H0z" fill="currentColor" clipPath={`url(#${id})`} />
            <text x="60" y="80" textAnchor="middle" fontSize="12.500" fontWeight="800" letterSpacing=".8" fill="#fbf4e2">{at.replaceAll("-", ".")}</text>
            <text x="60" y="101" textAnchor="middle" fontSize="15" fontWeight="800" letterSpacing="1" fill="currentColor" lang="ja">{s.ja}</text>
          </g>
        </>
      ) : (
        <>
          <path d={edge} fill="none" stroke="currentColor" strokeWidth="2.500" strokeDasharray="6 5" strokeLinejoin="round" />
          <svg x="35" y="20" width="50" height="50" viewBox="0 0 48 48"><MotifArt motif={s.motif} /></svg>
          <text x="60" y="94" textAnchor="middle" fontSize="16" fontWeight="800" letterSpacing="1" fill="#75694c" lang="ja">{s.ja}</text>
        </>
      )}
    </svg>
  );
}
