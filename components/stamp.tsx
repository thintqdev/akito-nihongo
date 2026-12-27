import type { ReactNode } from "react";
import type { Motif, Station } from "@/lib/stations";

/** Hình vẽ trong con dấu, khung 48×48, nét theo currentColor. */
const ART: Record<Motif, ReactNode> = {
  panda: <path d="M12 14a6 6 0 1 1 7-7q5-2 10 0a6 6 0 1 1 7 7q4 6 4 13q-2 15-16 15T8 27q0-7 4-13zM14 26q0-5 5-5q1 5-3 7zM34 26q0-5-5-5q-1 5 3 7zM21 31q3-2 6 0q-1 3-3 3t-3-3zM24 34v2M19 38q5 3 10 0" />,
  game: <path d="M14 15h20q9 0 10 13q0 9-6 9q-4 0-7-6H17q-3 6-7 6q-6 0-6-9q1-13 10-13zM15 19v8M11 23h8M31 21h1M36 25h1M24 15V9q0-3 4-3" />,
  loco: <path d="M6 14h13v18H6zM19 20h18q4 0 4 5v7H19M31 20v-9h6v9M29 11h10M9 18h7v6H9zM41 32l4 5h-9M4 32h38M22 13q1-4 5-4M13 38a4 4 0 1 0 .1 0M24 38a4 4 0 1 0 .1 0M34 38a4 4 0 1 0 .1 0" transform="translate(0 -3)" />,
  bullet: <path d="M3 15h18q14 1 24 15q0 4-5 4H3M3 27h39M28 17q6 2 10 7h-9q-3 0-3-3zM7 19h4v4H7zM16 19h4v4h-4zM3 39h42M9 34v5M21 34v5M33 34v5" />,
  tai: <path d="M5 26q9-13 22-12q6 1 10 7l8-7q-3 9 0 19l-8-6q-6 9-15 9T5 26zM15 25h0M18 17q4 8 0 17M20 14q4-6 11-5l-2 6M24 36l5 4l1-6M26 22q2 2 0 5M31 23q2 2 0 4" />,
  crepe: <path d="M10 20l14 25l14-25q-14 6-28 0zM10 20q-3-7 4-9q2-7 9-5q6-4 10 2q8 1 5 12M17 13q3 3 6 0M26 11q3 3 6 1M17 32l12-9M21 39l11-13" />,
  city: <path d="M4 43h40M7 43V22h10v21M17 43V8h12v35M29 43V17h11v26M23 8V3M10 27h4M10 33h4M21 14h4M21 20h4M21 26h4M21 32h4M33 23h3M33 29h3M33 35h3" />,
  owl: <path d="M10 8q5 4 14 4t14-4q3 8 1 18q-2 16-15 16T9 26q-2-10 1-18zM18 14a6 6 0 1 0 .1 0M30 14a6 6 0 1 0 .1 0M18 20h0M30 20h0M24 23l-2 4h4zM18 32l3 2l3-2l3 2l3-2M19 42v3M29 42v3" />,
  mochi: <path d="M5 34q0-10 10-10t10 10q-10 4-20 0zM23 34q0-10 10-10t10 10q-10 4-20 0zM14 24q0-11 10-11t10 11M3 38h42l-4 5H7zM22 18q2-2 4 0" />,
  cat: <path d="M10 22L9 6l10 7q5-1 10 0l10-7l-1 16q3 7-2 13t-12 6t-12-6t-2-13zM18 24h0M30 24h0M22 29h4l-2 2zM24 31q-2 4-5 2M24 31q2 4 5 2M12 28l-8-1M12 32l-7 2M36 28l8-1M36 32l7 2" />,
  monkey: <path d="M10 26V22q0-15 14-15t14 15v4M10 18q-6 0-6 5t6 5M38 18q6 0 6 5t-6 5M24 17q-3-5-8-2q-4 3-1 9q-1 11 9 11t9-11q3-6-1-9q-5-3-8 2zM19 22h0M29 22h0M23 27h2M20 31q4 2 8 0M3 38q5-4 10 0t11 0t10 0t11 0M8 44q4-3 8 0t8 0t8 0t8 0" />,
  jade: <path d="M29 6q13 3 13 17q0 15-16 20q-7 2-9-2q-1-4 5-6q7-3 6-9q-9 2-13-5q-3-8 4-13q5-3 10-2zM24 13a3.500 3.500 0 1 0 .1 0M35 16q3 8-3 16M6 10l3 3M5 20h4M10 5l1 4" />,
  trolley: <path d="M3 14h27v18H3zM3 10h29M8 14v9M15 14v9M22 14v9M3 23h27M30 19h9q5 0 5 6v7H30M36 19v-6h4v6M10 35a3 3 0 1 0 .1 0M23 35a3 3 0 1 0 .1 0M38 35a3 3 0 1 0 .1 0M3 44h42" />,
  squid: <path d="M24 3q-9 8-9 17q0 6 4 8h10q4-2 4-8q0-9-9-17zM17 11L8 17l7 3M31 11l9 6l-7 3M20 23h0M28 23h0M18 28q-6 6-3 12M21 28q-3 8-1 15M27 28q3 8 1 15M30 28q6 6 3 12M24 28v11M6 28v4M4 30h4M42 28v4M40 30h4" />,
  kotoji: <path d="M24 3v4M14 14q8-1 10-7q2 6 10 7zM18 14v7h12v-7M15 21h18l-2 4H17zM19 25q-4 8-7 17M29 25q6 5 6 10M24 14v7M4 42q5-3 10 0t10 0t10 0t10 0M31 35h8" />,
  kabuki: <path d="M11 20Q8 5 24 5t13 15q1 21-13 23T11 20zM11 17q6-6 13-5q7-1 13 5M15 21q4-4 7 0M26 21q3-4 7 0M18 24h1M29 24h1M24 22v7l-2 1h4M19 35q5-3 10 0q-5 3-10 0M13 27l5 2M35 27l-5 2M14 33l4-1M34 33l-4-1M6 12l-3-4M42 12l3-4" />,
  dino: <path d="M4 34q8 2 11-7q3-8 11-9V9q0-4 5-4h8q5 0 5 5t-5 5h-6v11q0 7-6 9v8h-5v-6h-6v6h-5v-8q-4 1-7-1zM33 9h0M33 21h5v3M37 15l-1 2M41 14v2M20 19l-3-4M15 25l-4-3" />,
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
