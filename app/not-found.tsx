import type { Metadata } from "next";
import Link from "next/link";
import { Neko } from "@/components/mascot";
import { EkiSign, Vending } from "@/components/platform";
import { Train } from "@/components/ride";

export const metadata: Metadata = { title: "Không tìm thấy trang" };

const STARS = [[6, 12], [14, 34], [21, 8], [29, 22], [37, 5], [63, 9], [70, 30], [79, 44], [88, 7], [94, 27], [10, 52], [90, 55], [46, 14], [55, 28]];

/** Đốm lửa ma 人魂, loại dễ thương. */
const Hitodama = ({ className }: { className: string }) => (
  <svg viewBox="0 0 60 80" className={`hitodama ${className}`}><path d="M30 76C10 76 4 62 6 50 9 34 26 30 22 6c18 8 34 26 32 46-1 14-9 24-24 24z" fill="#8fe0ff" /><path d="M30 71c-12 0-17-8-16-17 2-10 13-13 14-26 11 9 19 16 18 27-1 10-6 16-16 16z" fill="#effbff" /><g fill="#22304f"><circle cx="23" cy="54" r="2.8" /><circle cx="38" cy="54" r="2.8" /></g><path d="M27 60q3.5 4 7 0" fill="none" stroke="#22304f" strokeWidth="2.2" strokeLinecap="round" /><g fill="#ffb3c4"><circle cx="18" cy="60" r="3" /><circle cx="43" cy="60" r="3" /></g></svg>
);

/** Trang 404 là ga Kisaragi, nhà ga không có thật trong truyền thuyết đô thị Nhật. */
export default function NotFound() {
  return (
    <main data-line="n3" className="lost">
      <div aria-hidden="true" className="absolute inset-0 overflow-hidden">
        {STARS.map(([x, y], i) => <span key={x} className="lost-star" style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${-i * 0.7}s` }} />)}
      </div>
      <div className="relative mx-auto grid w-full max-w-xl flex-1 content-start justify-items-center px-4 pb-6 text-center">
        <div className="lost-sign"><EkiSign ja="きさらぎ" kana="如月" vi="Kisaragi" prev="← Đâu đó" next="Chưa rõ →" /></div>
        <p className="lost-led"><b>404</b><span lang="ja">行き先不明</span></p>
        <h1 className="mt-4 text-2xl text-balance text-[#fffaf0] sm:text-4xl">Ga này không có trên bản đồ</h1>
        <p className="mt-2 max-w-md text-pretty">Bạn lạc tới Kisaragi, nhà ga không có thật trong truyền thuyết Nhật. Đường dẫn có thể đã đổi hoặc bị gõ nhầm.</p>
        <Link href="/" className="btn mt-5">Lên tàu về trang chủ</Link>
      </div>
      <div aria-hidden="true" className="lost-scene">
        <span className="lost-moon" />
        <svg viewBox="0 0 1440 300" preserveAspectRatio="xMidYMax slice" className="absolute inset-0 size-full">
          <path d="M0 170Q180 60 380 150T760 120T1130 140T1440 90V300H0z" fill="#26356b" /><path d="M0 220Q240 130 500 200T1000 190T1440 180V300H0z" fill="#1b2752" />
          <g fill="#101938">{[[60, 1.3], [150, 1], [250, 1.5], [360, 1.1], [455, 1.35], [985, 1.2], [1080, 1.5], [1190, 1], [1290, 1.4], [1390, 1.1]].map(([x, s]) => <path key={x} transform={`translate(${x} 252) scale(${s})`} d="M-5 0v-14h-27l18-26h-10l16-24h-8L0-92l16 28H8l16 24H14l18 26H5V0z" />)}</g>
          {/* Nhà ga gỗ */}
          <path d="M556 168h152v90H556z" fill="#6b4630" /><path d="M556 184h152M556 200h152M556 216h152M556 232h152" stroke="#573725" strokeWidth="2" /><path d="M532 174q22-12 34-48h132q12 36 34 48z" fill="#33405f" /><path d="M566 126h132v-8H566z" fill="#46557c" />
          <path d="M572 192h44v36h-44z" fill="#ffd477" /><path d="M594 192v36M572 210h44" stroke="#4a2f20" strokeWidth="4" /><path d="M642 190h46v68h-46z" fill="#ffe3a0" /><path d="M665 190v68M642 212h46" stroke="#4a2f20" strokeWidth="4" />
          <path d="M600 146h64v20h-64z" fill="#f6e3b8" /><text x="632" y="161" textAnchor="middle" fontSize="14" fontWeight="800" fill="#3a2417">無人駅</text>
        </svg>
        <span className="lost-train"><Train /></span>
        <span className="lost-platform" />
        <span className="lost-lamp"><i /></span>
        <Hitodama className="hito-a" /><Hitodama className="hito-b" />
        <Neko mood="think" className="lost-neko" />
        <Vending className="lost-vending" />
      </div>
    </main>
  );
}
