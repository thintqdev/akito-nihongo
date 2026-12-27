import type { ReactNode } from "react";
import type { Motif, Station } from "@/lib/stations";

/** Hình vẽ trong con dấu, khung 48×48, nét theo currentColor. */
const ART: Record<Motif, ReactNode> = {
  tower: <path d="M24 4v7M20 42l3-31h2l3 31M12 43q9-12 10-26M36 43q-9-12-10-26M19 22h10M16 32h16" />,
  ship: <path d="M6 32h36l-5 10H11zM12 32v-9h22v9M18 23v-8h9v8M22 15V8h5v7M4 45q5-4 10 0t10 0t10 0t10 0M17 28h2M24 28h2M31 28h0" />,
  buddha: <path d="M24 5a4 4 0 0 1 4 4q5 3 4 9q0 7-8 8q-8-1-8-8q-1-6 4-9a4 4 0 0 1 4-4zM16 25q-9 4-10 17h36q-1-13-10-17M14 42q0-7 10-7t10 7M21 17h1M26 17h1M22 21q2 1 4 0" />,
  castle: <path d="M8 43l3-10h26l3 10zM13 33v-7h22v7M8 26q6-1 8-6h16q2 5 8 6zM18 20v-5h12v5M13 15q6-2 11-9q5 7 11 9zM21 33v-4h6v4" />,
  hakone: <path d="M4 32L18 12h9l16 20M14 18l4 3l4-3l4 3l4-3M12 44V29M36 44V29M8 28q16 4 32 0M11 34h26M4 44q5-3 10 0t10 0t10 0t10 0" />,
  onsen: <path d="M10 27q-6 4-4 9q4 7 18 7t18-7q2-5-4-9M16 33q-5-6 0-11t0-12M24 34q-5-7 0-13t0-15M32 33q-5-6 0-11t0-12" />,
  tea: <path d="M10 22h24v10q0 10-12 10T10 32zM34 25h5q3 0 3 4t-8 6M16 16q-3-3 0-6M23 16q-3-3 0-6M30 16q-3-3 0-6M17 30q5-6 10 0q-5 6-10 0zM17 30h10" />,
  eel: <path d="M5 15q11-9 19 0t18-1M5 15q11 1 19 9t19 0M42 14l3-4M43 24l3 3M8 14h0M6 35h36M6 41h36M12 32v12M24 32v12M36 32v12" />,
  lake: <path d="M4 26L15 12l8 9l7-13l14 18zM4 32q5-4 10 0t10 0t10 0t10 0M8 38q4-3 8 0t8 0t8 0t8 0M14 44q5-3 10 0t10 0" />,
  pagoda: <path d="M24 3v7M10 17q9-1 14-7q5 6 14 7zM15 17v6M33 17v6M8 30q9-1 11-7h10q2 6 11 7zM14 30v5M34 30v5M6 42q8-1 11-7h14q3 6 11 7zM21 42v-4h6v4" />,
  deer: <path d="M18 18q-2 12 6 18q8-6 6-18q-6-4-12 0zM18 18q-8-1-9 4q5 3 9 0M30 18q8-1 9 4q-5 3-9 0M20 16Q12 14 12 5M13 11L7 8M28 16q8-2 8-11M35 11l6-3M21 25h0M27 25h0M22 32h4M20 36v7M28 36v7" />,
  takoyaki: <path d="M4 32h40l-5 9H9zM6 32a7 7 0 0 1 12-5a7 7 0 0 1 12 0a7 7 0 0 1 12 5M14 25a7 7 0 0 1 10-6a7 7 0 0 1 10 6M30 18L40 5M20 23l2-1M12 29l2-1M27 23l2 1" />,
  port: <path d="M24 12v31M24 12a4 4 0 1 1 0-8a4 4 0 0 1 0 8zM15 19h18M7 29q2 14 17 14t17-14M7 29l-3 6M7 29l6 3M41 29l3 6M41 29l-6 3" />,
  peach: <path d="M24 41q-16-7-16-19q0-10 9-11q5 0 7 4q2-4 7-4q9 1 9 11q0 12-16 19zM24 15q-5 12 0 26M24 13q1-7 9-9q0 8-9 9M12 36q-6 0-7 5q9 3 19 0M36 36q6 0 7 5q-9 3-19 0" />,
  momiji: <path d="M24 4l4 9l6-4l-1 9l10-1l-6 7l5 5l-10 2l1 6l-9-5l-9 5l1-6l-10-2l5-5l-6-7l10 1l-1-9l6 4zM24 18v27" />,
  torii: <path d="M4 10q20 5 40 0M7 17h34M13 13v26M35 13v26M24 12v5M4 40q5-4 10 0t10 0t10 0t10 0M10 45q4-3 8 0t8 0t8 0" />,
  ramen: <path d="M5 23h38q-1 14-12 19H17Q6 37 5 23zM12 23q3-6 8-3q4-5 9 0q5-2 7 3M27 18L41 4M32 19L45 8M16 30q8 5 16 0" />,
  shrine: <path d="M4 18q12-1 20-12q8 11 20 12M9 18h30M12 18v22M36 18v22M6 42h36M19 40V27h10v13M16 5l4 5M32 5l-4 5M12 24h24" />,
  akabeko: <path d="M14 18q-2-9 7-9h6q9 0 7 9q2 11-10 12q-12-1-10-12zM15 11q-5-1-5-6M33 11q5-1 5-6M20 17h0M28 17h0M20 24q4 3 8 0M12 30q-5 4-4 13h7v-5h18v5h7q1-9-4-13M22 10l2 4l2-4" />,
  star: <path d="M24 5l5.500 12.500L43 19L33 28l3 14l-12-7l-12 7l3-14L5 19l13.500-1.500zM24 16l3 6l6 1l-4.500 4l1 6l-5.500-3l-5.500 3l1-6L15 23l6-1z" />,
  pine: <path d="M25 40q-4-12 1-26M12 18q0-6 7-6q3-6 9-3q8-1 8 6q-2 5-12 4q-10 2-12-1zM25 28q8 1 12-3M31 25q2-5 8-3q4 4-2 5M14 40q9-5 20 0M4 44q5-4 10 0t10 0t10 0t10 0" />,
  lotus: <path d="M24 10q9 10 0 26q-9-16 0-26zM24 36q-14-2-14-18q8 1 12 9M24 36q14-2 14-18q-8 1-12 9M24 36Q8 40 4 28q6-2 10 1M24 36q16 4 20-8q-6-2-10 1M12 43h24" />,
  bell: <path d="M24 4v6M11 30q1-20 13-20t13 20q-13 4-26 0zM24 32v5M20 37h8v8h-8zM17 21q3-6 7-6" />,
  akita: <path d="M11 24Q7 7 12 6q6 1 11 7h2q5-6 11-7q5 1 1 18q2 17-13 18T11 24zM18 24h0M30 24h0M21 31q3-2 6 0q-1 3-3 3t-3-3zM24 34q-2 4-5 2M24 34q2 4 5 2M13 30q5-1 7 1M35 30q-5-1-7 1" />,
  apple: <path d="M24 15q-4-4-9-3q-8 2-7 13q2 16 11 17q3 0 5-2q2 2 5 2q9-1 11-17q1-11-7-13q-5-1-9 3zM24 15q-1-6 1-10M26 9q4-6 10-4q-2 6-10 4M14 20q-2 4 0 8" />,
  lantern: <path d="M17 12h14l4 18H13zM15 12l9-7l9 7M12 30h24M24 30v15M18 45h12M24 16q5 5 0 10q-5-5 0-10M4 38h12M32 38h12" />,
  snow: <path d="M24 4v40M6.700 14l34.600 20M41.300 14L6.700 34M19 7l5 5l5-5M19 41l5-5l5 5M7 20l6-2l-2-6M41 28l-6 2l2 6M41 20l-6-2l2-6M7 28l6 2l-2 6" />,
  bear: <path d="M10 15a5 5 0 1 1 8-5q6-2 12 0a5 5 0 1 1 8 5q3 5 2 11q-2 14-16 14T8 26q-1-6 2-11zM17 22h0M31 22h0M17 31q0-6 7-6t7 6t-7 6t-7-6zM22 28h4M24 29v4" />,
  fuji: <path d="M3 40L19 12h10l16 28zM13 23l5 3l4-4l4 4l4-4l5 2" />,
};

export function MotifArt({ motif, className = "" }: { motif: Motif; className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} fill="none" stroke="currentColor" strokeWidth="2.200" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {ART[motif]}
    </svg>
  );
}

/** Con dấu ga (駅スタンプ). Chưa đạt thì chỉ hiện vòng nét đứt. */
export function Stamp({ station, earned, animate, className = "" }: { station: Station; earned: boolean; animate?: boolean; className?: string }) {
  return (
    <div
      role="img"
      aria-label={earned ? `Dấu ga ${station.vi}` : `Chưa có dấu ga ${station.vi}`}
      className={`relative grid aspect-square place-items-center rounded-full border-[3px] ${earned ? "-rotate-[7deg] border-shu text-shu" : "border-dashed border-edge text-muted"} ${animate ? "a-stamp" : ""} ${className}`}
    >
      {earned && <span className="absolute inset-[5%] rounded-full border border-shu" />}
      <span className="flex h-full w-full flex-col items-center justify-center gap-[2%]">
        <MotifArt motif={station.motif} className={`w-[46%] ${earned ? "" : "opacity-40"}`} />
        <span lang="ja" className="text-[length:max(0.75rem,1em)] leading-tight font-extrabold tracking-wider">{station.ja}</span>
      </span>
    </div>
  );
}
