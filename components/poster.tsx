import type { ReactNode } from "react";
import type { LevelSlug } from "@/lib/types";

const Leafy = ({ x, y, s, a, b }: { x: number; y: number; s: number; a: string; b: string }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}><path d="M-4 0q3-18-1-34h9q-3 16 1 34z" fill="#5b3b35" /><g fill={b}><circle cx="-17" cy="-42" r="17" /><circle cx="17" cy="-42" r="18" /></g><g fill={a}><circle cy="-56" r="21" /><circle cx="-8" cy="-40" r="14" /></g></g>
);
const Bullet = ({ y, c }: { y: number; c: string }) => (
  <g className="poster-train"><g transform={`translate(0 ${y})`}><path d="M0 0h150q34 3 52 24q1 4-4 4H0z" fill="#fffaf0" /><path d="M0 16h193l8 7H0z" fill={c} />{[8, 26, 44, 62, 80, 98, 116].map((x) => <rect key={x} x={x} y="5" width="11" height="8" rx="2" fill="#35507f" />)}<path d="M150 3q18 3 30 11h-30z" fill="#35507f" /></g></g>
);

const SCENES: Record<LevelSlug, { sky: [string, string]; art: ReactNode }> = {
  // Sáng sớm ở Tokyo: nhà cao tầng, tháp, tàu vòng Yamanote
  n5: { sky: ["#ffc2b4", "#fff3d6"], art: <>
    <circle cx="252" cy="92" r="42" fill="#ee5a3f" />
    <path d="M40 76h70a9 9 0 0 0 0-18h-12a15 15 0 0 0-28-4a11 11 0 0 0-17 4H40a9 9 0 0 0 0 18zM296 50h48a7 7 0 0 0 0-14h-9a11 11 0 0 0-21 0h-18a7 7 0 0 0 0 14z" fill="#fff" />
    <path d="M0 230v-62h34v-26h40v40h26v-58h44v70h30v-34h34v50h46v-74h38v50h26v-30h42v74z" fill="#aab8df" />
    <g fill="#6f83bd"><path d="M0 240v-44h28v-34h36v46h22v-28h40v60zM214 240v-78h36v24h30v-42h38v52h42v44z" /></g><g fill="#fff3c4">{[[34, 172], [48, 172], [34, 188], [48, 188], [94, 190], [108, 190], [94, 206], [222, 172], [236, 172], [222, 188], [236, 204], [288, 154], [302, 154], [288, 170], [302, 186], [330, 206], [344, 206]].map(([x, y]) => <path key={`${x}${y}`} d={`M${x} ${y}h8v8h-8z`} />)}</g>
    <g stroke="#e2412c" strokeWidth="5" fill="none" strokeLinejoin="round"><path d="M142 236q26-60 28-142q2 82 28 142M170 94V66M160 158h20M154 186h32M147 212h46" /></g><path d="M156 142h28v8h-28zM163 112h14v6h-14z" fill="#e2412c" />
    <path d="M0 232q90-16 190-6t170-4v58H0z" fill="#8dbb57" /><Leafy x={36} y={238} s={0.8} a="#fbc3d2" b="#f28fae" /><Leafy x={326} y={236} s={0.9} a="#fbc3d2" b="#f28fae" />
    <g className="poster-train"><g transform="translate(0 238)"><path d="M0 0h196q8 0 9 8l1 18q0 4-4 4H0z" fill="#e9edf3" /><path d="M0 0h196q6 0 8 4H0zM0 22h205l1 5H0z" fill="#93c01f" /><g fill="#35507f">{[8, 36, 64, 92, 120, 148].map((x) => <path key={x} d={`M${x} 7h18v11h-18z`} />)}<path d="M176 7h26l1 12h-27z" /></g></g></g><path d="M0 268h360v12H0z" fill="#33405f" />
  </> },
  // Đông ở Hokuriku: dãy Tateyama phủ tuyết, vườn Kenrokuen với thông buộc dây 雪吊り và đèn đá Kotoji
  n4: { sky: ["#7fa9e0", "#ffe3c7"], art: <>
    <circle cx="292" cy="70" r="34" fill="#ee5a3f" /><path d="M150 58h76a9 9 0 0 0 0-18h-14a15 15 0 0 0-28-4a11 11 0 0 0-17 4h-17a9 9 0 0 0 0 18z" fill="#fff" opacity=".9" />
    <path d="M-20 200L52 108l30 26l52-62l44 50l34-28l48 44l38-26l102 88z" fill="#6f8cc2" /><path d="M52 108l-28 36l18-5l12 11l14-13l14-3zM134 72l-38 46l22-6l16 15l18-15l26 10zM212 94l-26 22l18 0l12 11l14-9l14 6zM298 112l-24 17l20 1l12 9l16-7z" fill="#fff" />
    <path d="M0 196q90-22 190-8t170-6v98H0z" fill="#e6eef7" /><path d="M150 214q70-14 210-6v40H120q0-22 30-34z" fill="#5f97bd" /><path d="M210 224h40M280 218h46M250 234h54" stroke="#d9effa" strokeWidth="2.500" strokeLinecap="round" />
    <g stroke="#c08a3e" strokeWidth="1.500" fill="none"><path d="M88 92L30 212M88 92L48 218M88 92L68 222M88 92v130M88 92l20 130M88 92l40 126M88 92l58 120" /></g><path d="M85 88h6v146h-6z" fill="#5b3b35" /><path d="M85 88h6l-3-10z" fill="#c08a3e" />
    <g fill="#2f7a5a"><ellipse cx="88" cy="164" rx="26" ry="9" /><ellipse cx="88" cy="186" rx="42" ry="10" /><ellipse cx="88" cy="210" rx="56" ry="12" /></g><g fill="#fff"><path d="M64 161q24-15 48 0q-24-6-48 0zM48 182q40-17 80 0q-40-7-80 0zM34 205q54-20 108 0q-54-8-108 0z" /></g>
    <g transform="translate(232 232)" fill="#59607a"><path d="M-22-46q18-3 22-16q4 13 22 16zM-15-46h30v16h-30zM-21-30h42l-5 7h-32zM-13-23h7q-5 18-12 36h-7q8-18 12-36zM7-23h7q12 10 13 26h-7q-2-16-13-26z" /><path d="M-7-43h14v10H-7z" fill="#ffcf6e" /><path d="M-23-46Q0-57 23-46Q18-58 0-63Q-18-58-23-46z" fill="#fff" /></g>
    <path d="M0 238q100-14 200-4t160-4v50H0z" fill="#f4f8fc" /><Bullet y={240} c="#9a4a0c" /><path d="M0 268h360v12H0z" fill="#33405f" />
    <g fill="#fff">{[[20, 40], [120, 24], [246, 26], [330, 120], [180, 150], [340, 34], [24, 150], [262, 110], [204, 66], [312, 176], [150, 112]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="2.600" />)}</g>
  </> },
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
