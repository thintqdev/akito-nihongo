"use client";
import { Eye, EyeOff, PencilLine, Play, RotateCcw, X } from "lucide-react";
import { type CSSProperties, type PointerEvent, useEffect, useMemo, useRef, useState } from "react";
import { judge, type Pt, type Verdict } from "@/lib/strokes";
import { NekoHead } from "./mascot";
import { Hanamaru } from "./ride";

const BOX = 109;
/** Chữ thứ hai của âm ghép là chữ nhỏ, kéo sát lại cho giống lúc viết thật. */
const GAP = 88;
const SAY: Record<Exclude<Verdict, "ok">, string> = {
  short: "Nét hơi ngắn, kéo dài thêm nhé.", reverse: "Đúng nét rồi nhưng ngược chiều. Bắt đầu từ chấm đỏ nhé.", off: "Lệch một chút rồi, thử lại từ chấm đỏ nhé.",
};

/** Lấy các điểm trên đường mẫu; chỉ chạy được trong trình duyệt. */
function sample(d: string, dx: number): Pt[] {
  const el = document.createElementNS("http://www.w3.org/2000/svg", "path");
  el.setAttribute("d", d);
  const len = el.getTotalLength();
  return Array.from({ length: 40 }, (_, i) => { const p = el.getPointAtLength((len * i) / 39); return [p.x + dx, p.y]; });
}

/** Nút mở bảng tập viết. */
export function WriteButton({ text, paths }: { text: string; paths: string[][] }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className="face-write" onClick={() => setOpen(true)}><PencilLine className="size-5" aria-hidden="true" />Viết</button>
      {open && <WritePad text={text} paths={paths} onClose={() => setOpen(false)} />}
    </>
  );
}

function WritePad({ text, paths, onClose }: { text: string; paths: string[][]; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const strokes = useMemo(() => paths.flatMap((c, i) => c.map((d) => ({ d, dx: i * GAP }))), [paths]);
  const width = BOX + (paths.length - 1) * GAP;
  const [at, setAt] = useState(0);
  const [guide, setGuide] = useState(true);
  const [demo, setDemo] = useState(0);
  const [pts, setPts] = useState<Pt[]>([]);
  const [miss, setMiss] = useState<Verdict | null>(null);
  const [fails, setFails] = useState(0);
  useEffect(() => { const d = dialog.current; if (d && !d.open) d.showModal(); }, []);
  useEffect(() => {
    if (!demo) return;
    const t = setTimeout(() => setDemo(0), strokes.length * 700 + 500);
    return () => clearTimeout(t);
  }, [demo, strokes]);

  const over = at >= strokes.length;
  const goal = strokes[at];
  const start = useMemo(() => /M\s*(-?[\d.]+)[\s,]*(-?[\d.]+)/i.exec(goal?.d ?? ""), [goal]);
  const reset = () => { setAt(0); setMiss(null); setFails(0); setPts([]); setDemo(0); };
  const point = (e: PointerEvent): Pt => {
    const r = svg.current!.getBoundingClientRect();
    return [((e.clientX - r.left) / r.width) * width, ((e.clientY - r.top) / r.height) * BOX];
  };
  const down = (e: PointerEvent<SVGSVGElement>) => {
    if (over || demo || !e.isPrimary) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    setPts([point(e)]);
  };
  const move = (e: PointerEvent) => { if (pts.length && e.isPrimary) setPts([...pts, point(e)]); };
  const up = () => {
    if (!pts.length) return;
    const v = judge(pts, sample(goal.d, goal.dx), guide ? 17 : 23);
    setPts([]);
    if (v === "ok") { setAt(at + 1); setMiss(null); setFails(0); } else { setMiss(v); setFails(fails + 1); }
  };
  // Đang nhớ lại mà sai hai lần thì gợi ý nét kế tiếp.
  const hint = !over && (guide || fails >= 2);
  const line = (p: Pt[]) => p.map((x) => x.map((n) => n.toFixed(1)).join(" ")).join("L");
  return (
    <dialog
      ref={dialog} onClose={onClose} onClick={(e) => { if (e.target === e.currentTarget) e.currentTarget.close(); }} aria-label={`Tập viết ${text}`}
      onTouchStart={(e) => e.stopPropagation()} onTouchMove={(e) => e.stopPropagation()} onTouchEnd={(e) => e.stopPropagation()}
      className="washi write m-auto max-h-[96dvh] w-[min(27rem,calc(100vw-1.5rem))] overflow-y-auto rounded-3xl text-ink backdrop:bg-[#10183f]/60"
    >
      <div className="grid gap-3 p-4 sm:p-5">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-xl whitespace-nowrap max-[359px]:text-lg">Tập viết <span lang="ja" className="font-kana text-2xl text-line">{text}</span></h2>
          <span className="ml-auto rounded-full bg-line-soft px-3 whitespace-nowrap text-sm font-extrabold text-line">{Math.min(at + (over ? 0 : 1), strokes.length)}/{strokes.length} nét</span>
          <button type="button" onClick={() => dialog.current?.close()} aria-label="Đóng" className="grid size-11 place-items-center rounded-full text-muted hover:text-ink"><X /></button>
        </div>
        <div className="relative">
          <svg
            ref={svg} viewBox={`0 0 ${width} ${BOX}`} className={`write-box ${paths.length > 1 ? "" : "mx-auto max-w-[19rem]"}`} role="img" aria-label={`Ô viết chữ ${text}`}
            onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={() => setPts([])}
          >
            {paths.map((_, i) => <path key={i} d={`M${i * GAP + BOX / 2} 3V${BOX - 3}`} className="write-grid" />)}<path d={`M3 ${BOX / 2}H${width - 3}`} className="write-grid" />
            {strokes.map((s, i) => (
              <g key={i} transform={`translate(${s.dx} 0)`}>
                {guide && i >= at && <path d={s.d} className="write-ghost" />}
                {i < at && !demo && <path d={s.d} className="write-ink" />}
                {demo > 0 && <path key={demo} d={s.d} pathLength={1} className="write-ink write-demo" style={{ "--i": i } as CSSProperties} />}
              </g>
            ))}
            {hint && !demo && (
              <g transform={`translate(${goal.dx} 0)`} key={at}>
                <path d={goal.d} pathLength={1} className="write-next" />
                {start && <circle cx={start[1]} cy={start[2]} r="4" fill="#e8402c" />}
              </g>
            )}
            {pts.length > 1 && <path d={`M${line(pts)}`} className="write-ink" />}
          </svg>
          {over && !demo && <Hanamaru className="pointer-events-none absolute -right-1 -bottom-3 w-28 rotate-12" />}
        </div>
        <div className="flex min-h-16 items-center gap-3" role="status">
          <NekoHead mood={over ? "happy" : miss ? "think" : "hi"} className="w-14 shrink-0" />
          <p className="leading-snug font-bold">{over ? (guide ? "Đẹp lắm! Giờ thử giấu chữ mẫu rồi viết lại xem." : "Nhớ được cả chữ rồi, giỏi quá!") : demo ? "Nhìn thứ tự từng nét nhé." : miss && miss !== "ok" ? (hint ? SAY[miss] : "Chưa đúng, nhớ lại thử nhé.") : guide ? "Đặt tay ở chấm đỏ rồi kéo theo nét mờ." : "Tự nhớ và viết từng nét."}</p>
        </div>
        <div className="grid grid-cols-3 gap-2">
          <button type="button" className="btn btn-quiet gap-1 px-1 text-sm whitespace-nowrap" onClick={() => { reset(); setDemo(Date.now()); }}><Play className="size-4" />Xem mẫu</button>
          <button type="button" className="btn btn-quiet gap-1 px-1 text-sm whitespace-nowrap" onClick={() => { reset(); setGuide(!guide); }}>{guide ? <EyeOff className="size-4" /> : <Eye className="size-4" />}{guide ? "Giấu chữ" : "Hiện chữ"}</button>
          <button type="button" className="btn gap-1 px-1 text-sm whitespace-nowrap" onClick={reset}><RotateCcw className="size-4" />Viết lại</button>
        </div>
      </div>
    </dialog>
  );
}
