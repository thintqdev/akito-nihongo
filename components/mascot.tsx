import { useId } from "react";

export type Mood = "hi" | "happy" | "think" | "sad" | "sleep";

const WHITE = "#fffaf1", LINE = "#5b4038", ORANGE = "#f0a04b", BLACK = "#4a3d42", PINK = "#f7a3a0";
const NAVY = "#2c3f73", NAVY2 = "#1f2d57", DARK = "#33241f", GOLD = "#f3b23c", RED = "#d8432f";
const HEAD = "M100 44c43 0 68 23 68 55c0 31-29 49-68 49s-68-18-68-49c0-32 25-55 68-55z";

function Face({ mood }: { mood: Mood }) {
  const line = { fill: "none", stroke: DARK, strokeWidth: 4.5, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  const look = mood === "think" ? 2 : 0;
  return (
    <>
      {mood === "happy" && <><path d="M58 101q10-13 20 0" {...line} /><path d="M122 101q10-13 20 0" {...line} /></>}
      {mood === "sleep" && <><path d="M58 98q10 9 20 0" {...line} /><path d="M122 98q10 9 20 0" {...line} /></>}
      {(mood === "hi" || mood === "think" || mood === "sad") && (
        <g className="a-blink">
          {[68, 132].map((x) => (
            <g key={x}>
              <ellipse cx={x} cy="99" rx="9.5" ry="11.5" fill={DARK} />
              <circle cx={x + 3 + look} cy={94.5 - look} r="3.8" fill="#fff" /><circle cx={x - 3} cy="104" r="1.8" fill="#fff" />
            </g>
          ))}
        </g>
      )}
      {mood === "sad" && <><path d="M56 83l17-5" {...line} strokeWidth="3.5" /><path d="M144 83l-17-5" {...line} strokeWidth="3.5" /></>}
      <ellipse cx="51" cy="117" rx="9" ry="5.5" fill={PINK} opacity=".75" /><ellipse cx="149" cy="117" rx="9" ry="5.5" fill={PINK} opacity=".75" />
      {/* Ria mép */}
      <path d="M40 106l-19-4M40 114l-20 2M160 106l19-4M160 114l20 2" fill="none" stroke={LINE} strokeWidth="2.6" strokeLinecap="round" />
      <path d="M94 109q6-3 12 0q0 5-6 7q-6-2-6-7z" fill="#e8736f" />
      {mood === "happy" ? (
        <path d="M86 118q7 5 14-1q7 6 14 1q-2 16-14 16t-14-16z" fill="#a8322b" stroke={DARK} strokeWidth="3.5" strokeLinejoin="round" />
      ) : mood === "sad" ? (
        <path d="M91 129q9-8 18 0" {...line} strokeWidth="4" />
      ) : (
        <path d="M86 119q7 8 14-1q7 9 14 1" {...line} strokeWidth="4" />
      )}
      {mood === "sad" && <path d="M144 111q8 11 0 15q-8-4 0-15z" fill="#79c3ea" />}
    </>
  );
}

function Head({ mood }: { mood: Mood }) {
  const clip = useId();
  return (
    <>
      <path d="M36 86L38 30q1-7 8-3l36 25z" fill={ORANGE} stroke={LINE} strokeWidth="3.5" strokeLinejoin="round" />
      <path d="M164 86L162 30q-1-7-8-3l-36 25z" fill={BLACK} stroke={LINE} strokeWidth="3.5" strokeLinejoin="round" />
      <path d="M46 66l1-25l20 14z" fill={PINK} /><path d="M154 66l-1-25l-20 14z" fill={PINK} />
      <clipPath id={clip}><path d={HEAD} /></clipPath>
      <path d={HEAD} fill={WHITE} />
      {/* Bộ lông tam thể: mảng cam và mảng đen trên nền trắng */}
      <g clipPath={`url(#${clip})`}><path d="M20 30h68q0 30-14 44q-18 18-54 18z" fill={ORANGE} /><path d="M180 30h-62q-2 26 14 38q18 14 48 14z" fill={BLACK} /></g>
      <path d={HEAD} fill="none" stroke={LINE} strokeWidth="3.5" />
      <Face mood={mood} />
      {/* Mũ trưởng ga, huy hiệu dấu chân */}
      <path d="M62 47Q56 18 100 16q44 2 38 31q-38-13-76 0z" fill={NAVY} stroke={NAVY2} strokeWidth="3" strokeLinejoin="round" />
      <path d="M62 46q38-14 76 0l-1 11q-37-13-74 0z" fill={RED} /><path d="M63 56q37-14 74 0q-6 11-37 10q-31 1-37-10z" fill={NAVY2} />
      <circle cx="100" cy="36" r="9" fill={GOLD} /><circle cx="100" cy="38" r="3.4" fill={NAVY2} />
      <circle cx="95.5" cy="33" r="1.6" fill={NAVY2} /><circle cx="100" cy="31" r="1.6" fill={NAVY2} /><circle cx="104.5" cy="33" r="1.6" fill={NAVY2} />
    </>
  );
}

/** Tay mèo: nét viền ngoài, lông trắng bên trong. */
function Arm({ d }: { d: string }) {
  return <><path d={d} fill="none" stroke={LINE} strokeWidth="25" strokeLinecap="round" /><path d={d} fill="none" stroke={WHITE} strokeWidth="18" strokeLinecap="round" /></>;
}
/** Bàn chân giơ lên, thấy đệm thịt hồng. */
function Paw({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse rx="15" ry="14" fill={WHITE} stroke={LINE} strokeWidth="3.5" />
      <ellipse cy="4" rx="5.5" ry="4.5" fill={PINK} /><circle cx="-7" cy="-3" r="2.5" fill={PINK} /><circle cy="-6.5" r="2.5" fill={PINK} /><circle cx="7" cy="-3" r="2.5" fill={PINK} />
    </g>
  );
}

/** Neko-chan, mèo tam thể maneki-neko làm trưởng ga. */
export function Neko({ mood = "hi", className = "" }: { mood?: Mood; className?: string }) {
  const tail = "M58 200C22 206 6 184 14 164";
  return (
    <svg viewBox="-9 0 218 224" className={className} aria-hidden="true">
      <g className={mood === "happy" || mood === "hi" ? "a-wag" : ""}>
        <path d={tail} fill="none" stroke={LINE} strokeWidth="22" strokeLinecap="round" /><path d={tail} fill="none" stroke={WHITE} strokeWidth="15" strokeLinecap="round" />
        <path d="M12 176Q11 170 14 164" fill="none" stroke={BLACK} strokeWidth="15" strokeLinecap="round" /><path d="M36 199q-9-3-14-9" fill="none" stroke={ORANGE} strokeWidth="15" />
      </g>
      <path d="M52 210q-8-70 48-74q56 4 48 74q-48 12-96 0z" fill={WHITE} stroke={LINE} strokeWidth="3.5" strokeLinejoin="round" />
      <path d="M147 177q-22-1-22 15q2 14 22 20q3-18 0-35z" fill={ORANGE} />
      <ellipse cx="74" cy="212" rx="19" ry="9.5" fill={WHITE} stroke={LINE} strokeWidth="3.5" /><ellipse cx="126" cy="212" rx="19" ry="9.5" fill={WHITE} stroke={LINE} strokeWidth="3.5" />
      {/* Đồng koban vàng ghi 合格 (thi đỗ) */}
      <ellipse cx="98" cy="183" rx="17" ry="25" fill={GOLD} stroke="#b97a16" strokeWidth="3" />
      <g fill="#7a4a08" fontSize="17" fontWeight="800" textAnchor="middle" lang="ja"><text x="98" y="182">合</text><text x="98" y="199">格</text></g>
      {mood === "happy" ? <><Arm d="M60 172Q28 164 24 138" /><Paw x={22} y={130} /></> : <><Arm d="M60 166Q58 184 76 186" /><ellipse cx="78" cy="186" rx="10" ry="9" fill={WHITE} stroke={LINE} strokeWidth="3" /></>}
      {/* Vòng cổ đỏ và chuông */}
      <path d="M62 147q38 18 76 0" fill="none" stroke={RED} strokeWidth="9" strokeLinecap="round" />
      <Head mood={mood} />
      <circle cx="100" cy="156" r="8.5" fill={GOLD} stroke="#b97a16" strokeWidth="2.5" /><path d="M93 155h14M100 157v5" stroke="#7a4a08" strokeWidth="2.2" strokeLinecap="round" />
      {(mood === "hi" || mood === "happy") && <g className="a-wave"><Arm d="M140 174Q180 168 180 132" /><Paw x={181} y={122} /></g>}
      {mood === "think" && <><Arm d="M142 178Q134 166 126 158" /><Paw x={122} y={149} /></>}
      {(mood === "sad" || mood === "sleep") && <><Arm d="M140 166Q142 184 122 188" /><ellipse cx="119" cy="188" rx="10" ry="9" fill={WHITE} stroke={LINE} strokeWidth="3" /></>}
      {mood === "sleep" && <g fill="var(--muted)" fontWeight="800"><text x="172" y="48" fontSize="22">Z</text><text x="188" y="28" fontSize="16">z</text></g>}
    </svg>
  );
}
export function NekoHead({ mood = "hi", className = "" }: { mood?: Mood; className?: string }) {
  return <svg viewBox="16 10 168 142" className={className} aria-hidden="true"><Head mood={mood} /></svg>;
}


/** Daruma: vẽ mắt thứ nhất khi đặt mục tiêu, mắt thứ hai khi đạt được. */
export function Daruma({ eyes, className = "" }: { eyes: 0 | 1 | 2; className?: string }) {
  return (
    <svg viewBox="0 0 120 124" className={className} role="img" aria-label={`Daruma đã vẽ ${eyes} mắt`}>
      <path d="M60 6c34 0 52 26 52 60c0 32-18 52-52 52S8 98 8 66C8 32 26 6 60 6z" fill={RED} stroke="#a52c1d" strokeWidth="3" />
      <path d="M60 28c25 0 38 10 38 27c0 18-15 28-38 28S22 73 22 55c0-17 13-27 38-27z" fill="#fff1da" stroke={GOLD} strokeWidth="3" />
      <path d="M27 45q12-14 27-6M93 45q-12-14-27-6" fill="none" stroke={DARK} strokeWidth="6" strokeLinecap="round" />
      <circle cx="43" cy="57" r="10" fill="#fff" stroke={DARK} strokeWidth="2.500" /><circle cx="77" cy="57" r="10" fill="#fff" stroke={DARK} strokeWidth="2.500" />
      {eyes > 1 && <circle cx="43" cy="57" r="5.500" fill={DARK} />}{eyes > 0 && <circle cx="77" cy="57" r="5.500" fill={DARK} />}
      <path d="M52 73q8 5 16 0" fill="none" stroke={DARK} strokeWidth="3" strokeLinecap="round" /><path d="M34 72q-5 5-1 10M86 72q5 5 1 10" fill="none" stroke={DARK} strokeWidth="3" strokeLinecap="round" />
      <path d="M22 90q10 16 26 19M98 90q-10 16-26 19" fill="none" stroke={GOLD} strokeWidth="4" strokeLinecap="round" />
      <text x="60" y="110" textAnchor="middle" fontSize="20" fontWeight="800" fill={GOLD} lang="ja">福</text>
    </svg>
  );
}
