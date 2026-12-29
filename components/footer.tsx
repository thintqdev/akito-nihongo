import Link from "next/link";
import { LINES } from "@/lib/stations";
import { CoffeeButton } from "./coffee";
import { Neko } from "./mascot";
import { Train } from "./ride";

const AUTHOR = "thintqdev";
const PAGES = [["/review", "Ôn tập"], ["/practice", "Luyện đề"], ["/dictionary", "Tra cứu"], ["/stamps", "Sổ dấu"], ["/settings", "Cài đặt"]];

const House = ({ x, s = 1 }: { x: number; s?: number }) => <g transform={`translate(${x} 150) scale(${s})`}><path d="M4-24h46v26H4zM-6-22Q6-28 13-42h28q7 14 19 20z" /><path d="M12-17h11v11H12zM31-17h11v11H31z" fill="#ffcf6e" /></g>;

/** Chân trang: thị trấn lúc lên đèn, chuyến tàu cuối ngày chạy qua chắn tàu. */
export function Footer() {
  return (
    <footer className="footer">
      <div aria-hidden="true" className="relative h-28 overflow-hidden sm:h-40">
        <svg viewBox="0 0 1440 160" preserveAspectRatio="xMidYMax slice" className="absolute inset-0 size-full">
          <path d="M430 160Q610 120 676 34q44-14 88 0Q830 120 1010 160z" fill="#3a4a80" /><path d="M676 34q44-14 88 0q14 18 28 33l-26-5l-20 15l-26-15l-26 15l-20-15l-26 5q14-15 28-33z" fill="#dfe6fa" />
          <path d="M0 128q200-34 420-8t440-2t580-6v48H0z" fill="#26325e" />
          <g fill="#141b38">
            <House x={40} /><House x={112} s={0.8} /><House x={250} s={1.1} /><House x={520} s={0.9} /><House x={860} /><House x={930} s={0.75} /><House x={1240} s={1.1} /><House x={1330} s={0.85} />
            <g transform="translate(1110 152)">{[0, 1, 2, 3, 4].map((i) => { const w = 36 - i * 4, y = -i * 21; return <path key={i} d={`M${-w + 10} ${y}v-13h${2 * w - 20}v13zM${-w - 5} ${y - 9}q10-3 15-12h${2 * w - 20}q5 9 15 12z`} />; })}<path d="M-2-104h4v-28h-4z" /></g>
            <path d="M390 74q48 11 96 0l3 8q-51 11-102 0zM398 94h80v6h-80zM407 80h8v72h-8zM461 80h8v72h-8z" fill="#c2402f" />
            {[[200, 1], [345, 1.2], [600, 0.8], [800, 0.9], [1020, 1.1], [1200, 0.9], [1410, 1.2]].map(([x, s]) => <g key={x} transform={`translate(${x} 152) scale(${s})`}><path d="M-3 2v-30h6v30z" /><circle cy="-36" r="18" /><circle cx="-13" cy="-26" r="12" /><circle cx="13" cy="-26" r="12" /></g>)}
          </g>
          <path d="M0 148h1440v12H0z" fill="#141b38" />
        </svg>
        <span className="last-train"><Train /></span>
        {/* Chắn tàu 踏切 */}
        <svg viewBox="0 0 70 120" className="absolute bottom-0 left-[72%] h-24 sm:h-32"><path d="M32 20h6v100h-6z" fill="#f4c63d" /><path d="M32 34h6v12h-6zM32 58h6v12h-6zM32 82h6v12h-6z" fill="#141b38" /><g stroke="#f4c63d" strokeWidth="8" strokeLinecap="round"><path d="M16 6l38 22M54 6L16 28" /></g><path d="M12 42h46v14H12z" fill="#141b38" /><circle className="blink" cx="20" cy="49" r="6" fill="#ff4a36" /><circle className="blink blink-b" cx="50" cy="49" r="6" fill="#ff4a36" /></svg>
      </div>
      <div className="footer-body">
        <div className="mx-auto grid max-w-5xl gap-8 px-4 pt-8 pb-6 sm:px-6 md:grid-cols-[1fr_auto_auto] lg:gap-16">
          <div className="flex items-center gap-4">
            <Neko mood="sleep" className="w-24 shrink-0 sm:w-28" />
            <p><b className="block text-xl font-extrabold text-[#fffaf0]"><span lang="ja" className="md:max-lg:block">またね！</span> Hẹn gặp lại</b>Mỗi ngày một ga nhỏ, rồi cũng tới nơi.</p>
          </div>
          <nav aria-label="Các tuyến"><h2>Các tuyến</h2><ul className="grid gap-1">{LINES.map((l) => <li key={l.slug}><Link href={`/${l.slug}`} className="foot-link"><span className="foot-line" style={{ background: { n5: "#93b83a", n4: "#e39148", n3: "#4fae78", n2: "#5b9be6", n1: "#e0779c" }[l.slug] }}>{l.name}</span>{l.route}</Link></li>)}</ul></nav>
          <nav aria-label="Các trang khác" className="max-md:hidden"><h2>Các ga khác</h2><ul className="grid grid-cols-2 gap-x-4 gap-y-1">{PAGES.map(([href, label]) => <li key={href}><Link href={href} className="foot-link">{label}</Link></li>)}</ul></nav>
        </div>
        <div className="mx-auto max-w-5xl px-4 sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-t-2 border-dashed border-[#ffffff33] py-5">
            <p className="flex items-center gap-3"><span lang="ja" aria-hidden="true" className="maker">作</span><span>Thiết kế và phát triển bởi <b className="block text-lg leading-tight font-extrabold text-[#ffd98a] sm:inline">{AUTHOR}</b></span></p>
            <CoffeeButton />
            <p className="text-sm">© {new Date().getFullYear()} {AUTHOR}. <Link href="/licenses" className="underline underline-offset-4 hover:text-white">Giấy phép</Link></p>
          </div>
        </div>
      </div>
    </footer>
  );
}
