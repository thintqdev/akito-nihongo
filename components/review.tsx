"use client";
import { ArrowRight, X } from "lucide-react";
import Link from "next/link";
import { type CSSProperties, useEffect, useRef, useState } from "react";
import { fetchData } from "@/lib/client";
import { addDays, dayKey, daysBetween, type Grade, grade } from "@/lib/srs";
import { LINES } from "@/lib/stations";
import { countAnswer, dueIds, gradeCard, useProgress, useReady } from "@/lib/store";
import type { DictFile, Item } from "@/lib/types";
import { front, ItemCard } from "./item-card";
import { Bonsai, Kotatsu, Room } from "./kotatsu";
import { skyOfHour } from "./platform";
import { RailBar } from "./ride";

const BATCH = 30;
const WEEK = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"];
const KIND: Record<Item["t"], string> = { word: "Từ vựng", kanji: "Kanji", grammar: "Ngữ pháp", idiom: "Thành ngữ", keigo: "Kính ngữ", pair: "Tự và tha động từ", phrase: "Mẫu câu" };
type Sum = Record<Grade, number>;
const ZERO: Sum = { again: 0, hard: 0, good: 0 };
/** Ký hiệu chấm bài quen thuộc ở trường Nhật: ×, △, ◎. */
const MARKS: { g: Grade; mark: string; label: string; cls: string }[] = [
  { g: "again", mark: "×", label: "Quên", cls: "text-shu" }, { g: "hard", mark: "△", label: "Hơi khó", cls: "text-[#b9770e] dark:text-gold" }, { g: "good", mark: "◎", label: "Nhớ rồi", cls: "text-ok" },
];

export function Review() {
  const p = useProgress();
  const ready = useReady();
  const [items, setItems] = useState<Item[] | null>(null);
  const [state, setState] = useState<"idle" | "loading" | "error" | "done">("idle");
  const [sum, setSum] = useState<Sum>(ZERO);
  const due = dueIds(p);

  const start = async () => {
    setState("loading");
    const ids = due.slice(0, BATCH);
    try {
      const files = await Promise.all([...new Set(ids.map((id) => p.srs[id].l))].map((l) => fetchData<DictFile>(`${l}/dict`)));
      const all = new Map(files.flatMap((f) => Object.values(f).flat() as Item[]).map((x) => [x.id, x]));
      const found = ids.map((id) => all.get(id)).filter((x): x is Item => !!x);
      // Tệp sao lưu hỏng có thể chứa mã thẻ không có trong dữ liệu.
      if (!found.length) throw new Error("Không tìm thấy thẻ");
      setItems(found);
      setState("idle");
      window.scrollTo(0, 0);
    } catch {
      setState("error");
    }
  };

  if (items) return <Session items={items} onQuit={() => { setItems(null); setState("idle"); }} onDone={(r) => { setSum(r); setItems(null); setState("done"); }} />;

  const today = dayKey();
  const cards = Object.values(p.srs);
  const level = p.level ?? "n3";
  const finished = state === "done";
  const hour = ready ? new Date().getHours() : 11;
  const later = cards.map((c) => c.due).filter((d) => d > today).sort()[0];
  const boxes = [["Mới học", "vừa nảy mầm", 0, 0], ["Đang nhớ", "đang bén rễ", 1, 3], ["Nhớ lâu", "đã nở hoa", 4, 9]] as const;
  // Thẻ quá hạn dồn vào hôm nay.
  const week = Array.from({ length: 7 }, (_, i) => { const d = addDays(today, i); return { d, n: i ? cards.filter((c) => c.due === d).length : due.length }; });
  const peak = Math.max(1, ...week.map((w) => w.n));
  const go = <button type="button" className="btn" disabled={state === "loading"} onClick={start}>{state === "loading" ? "Đang lấy thẻ" : finished ? "Ôn tiếp" : `Bắt đầu ôn${due.length > BATCH ? ` ${BATCH} thẻ` : ""}`}<ArrowRight className="size-5" /></button>;
  return (
    <div data-line={level} className="grid gap-10">
      <section className="hero room-hero -mt-4 md:-mt-6">
        <Room className="hero-scene" />
        <div className="hero-in relative">
          <div className={`flash w-full max-w-md ${ready ? "" : "invisible"}`} data-left={Math.min(2, Math.max(0, due.length - 1))}>
            <Ring />
            <div key={state === "done" ? "xong" : "cho"} className="flash-card">
              <p className="guil border-b-2 border-dashed border-edge py-2.5 pr-5 pl-16 font-extrabold text-line"><span lang="ja">復習</span> Ôn tập</p>
              <div className="p-5 sm:p-6">
                {finished ? (
                  <>
                    <h1 className="text-3xl">Ôn xong {sum.good + sum.hard + sum.again} thẻ!</h1>
                    <ul className="my-4 grid grid-cols-3 gap-2 text-center">{MARKS.map((m) => <li key={m.g} className="rounded-2xl bg-sunk py-2"><span aria-hidden="true" className={`block text-xl leading-tight font-extrabold ${m.cls}`}>{m.mark}</span><b className="block text-2xl leading-tight font-extrabold">{sum[m.g]}</b><span className="text-sm text-muted">{m.label}</span></li>)}</ul>
                    <p className="mb-4">{due.length ? `Còn ${due.length} thẻ đến hạn.` : "Hết thẻ cho hôm nay rồi, giỏi lắm!"}</p>
                    {due.length ? go : <Link href="/" className="btn">Về trang chủ</Link>}
                  </>
                ) : due.length ? (
                  <>
                    <h1 className="text-xl"><b className="mr-2 text-6xl leading-none font-extrabold text-line">{due.length}</b>thẻ đến hạn</h1>
                    <ul className="my-3 flex flex-wrap gap-2">{LINES.map((l) => [l, due.filter((id) => p.srs[id].l === l.slug).length] as const).filter(([, n]) => n).map(([l, n]) => <li key={l.slug} data-line={l.slug} className="rounded-lg bg-line-soft px-3 py-0.5 font-bold text-line">{l.name}: {n}</li>)}</ul>
                    <p className="mb-4">Thẻ nhớ tốt sẽ lâu mới gặp lại, thẻ quên thì mai quay lại ngay.</p>
                    {go}
                  </>
                ) : (
                  <>
                    <h1 className="text-2xl">{cards.length ? "Chưa có thẻ nào đến hạn" : "Chưa có gì để ôn"}</h1>
                    <p className="mt-2 mb-4">{later ? `Lượt tới vào ${daysBetween(today, later) === 1 ? "ngày mai" : `${daysBetween(today, later)} ngày nữa`}. Neko‑chan chợp mắt một chút, bạn học bài mới nhé!` : "Học xong một phần bài học, các từ sẽ tự vào đây."}</p>
                    <Link href={p.level ? `/${p.level}` : "/"} className="btn">Đến lộ trình<ArrowRight className="size-5" /></Link>
                  </>
                )}
                {state === "error" && <p role="alert" className="mt-3 font-bold text-shu">Không tải được thẻ. Kiểm tra mạng rồi bấm lại nhé.</p>}
              </div>
            </div>
          </div>
          <Kotatsu level={level} t={skyOfHour(hour)} mood={finished ? "happy" : ready && !due.length ? "sleep" : "hi"} cards={due.length} className="kotatsu" />
        </div>
      </section>

      {ready && cards.length > 0 && (
        <div className="grid gap-5 lg:grid-cols-[3fr_2fr]">
          <section className="panel p-5 sm:p-6">
            <h2 className="text-xl">Vườn trí nhớ</h2>
            <dl className="mt-4 grid grid-cols-3 gap-2 text-center sm:gap-4">
              {boxes.map(([name, sub, a, b], i) => (
                <div key={name} className="flex flex-col-reverse"><dt className="pt-3"><b className="block font-extrabold">{name}</b><span className="text-sm text-muted">{sub}</span></dt><dd className="shelf"><Bonsai stage={i as 0 | 1 | 2} /><span className="absolute top-0 right-0 min-w-9 rounded-full bg-line px-2 text-lg font-extrabold text-on-line">{cards.filter((c) => c.b >= a && c.b <= b).length}</span></dd></div>
              ))}
            </dl>
          </section>
          <section className="panel flex flex-col p-5 sm:p-6">
            <h2 className="text-xl">Lịch ôn 7 ngày tới</h2>
            <ol className="mt-4 grid min-h-40 flex-1 grid-cols-7 gap-2 text-center">
              {week.map(({ d, n }, i) => { const [y, m, dd] = d.split("-").map(Number); return (
                <li key={d} className="flex flex-col justify-end" aria-label={`${dd}/${m}: ${n} thẻ`}>
                  <span className={`text-sm font-extrabold ${n ? "" : "text-muted"}`}>{n}</span>
                  <span className="deckbar" style={{ height: `${n ? Math.max(8, (n / peak) * 96) : 3}px`, background: i ? undefined : "var(--line)" }} />
                  <span className={`mt-1 text-xs font-bold ${i ? "text-muted" : "text-line"}`}>{i ? WEEK[new Date(y, m - 1, dd).getDay()] : "Nay"}</span>
                </li>); })}
            </ol>
          </section>
        </div>
      )}
    </div>
  );
}

const Ring = () => <svg viewBox="0 0 28 44" className="flash-ring" fill="none" aria-hidden="true"><ellipse cx="14" cy="34" rx="6" ry="6" fill="var(--sunk)" stroke="var(--edge)" strokeWidth="2" /><path d="M14 36C2 34 2 4 14 3s12 24 4 30" stroke="#8b96ad" strokeWidth="4" strokeLinecap="round" /><path d="M7 12q2-6 6-7" stroke="#e8edf6" strokeWidth="2" strokeLinecap="round" /></svg>;

function Session({ items, onDone, onQuit }: { items: Item[]; onDone: (r: Sum) => void; onQuit: () => void }) {
  const p = useProgress();
  const [queue, setQueue] = useState(items);
  const [i, setI] = useState(0);
  const [open, setOpen] = useState(false);
  const [again, setAgain] = useState<Set<string>>(new Set());
  const [sum, setSum] = useState<Sum>(ZERO);
  const reveal = useRef<HTMLButtonElement>(null);
  useEffect(() => { if (!open) reveal.current?.focus({ preventScroll: true }); }, [i, open]);
  const x = queue[i];
  const f = front(x);
  const card = p.srs[x.id];
  const extra = again.has(x.id);
  const answer = (g: Grade) => {
    countAnswer();
    // Thẻ đã quên trong lượt này giữ nguyên lịch "ngày mai", gặp lại chỉ để luyện thêm.
    const r = extra ? sum : { ...sum, [g]: sum[g] + 1 };
    if (!extra) gradeCard(x.id, g);
    setSum(r);
    if (g === "again") { setAgain(new Set(again).add(x.id)); setQueue([...queue, x]); }
    else if (i + 1 >= queue.length) return onDone(r);
    setI(i + 1);
    setOpen(false);
    window.scrollTo(0, 0);
  };
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!open || e.metaKey || e.ctrlKey || e.altKey || e.repeat) return;
      const m = MARKS[Number(e.key) - 1];
      if (m) answer(m.g);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });
  const when = (g: Grade) => {
    if (extra || !card) return g === "again" ? "gặp lại" : "luyện thêm";
    const n = daysBetween(dayKey(), grade(card, g, dayKey()).due);
    return n === 1 ? "mai gặp lại" : `${n} ngày nữa`;
  };
  return (
    <div data-line={card?.l} className="mx-auto grid max-w-2xl gap-5">
      <div aria-hidden="true" className="tatami fixed inset-0 -z-10" />
      <div className="flex items-center gap-3">
        <button type="button" onClick={onQuit} aria-label="Dừng lượt ôn" className="grid size-11 shrink-0 place-items-center rounded-full bg-card hover:text-line"><X /></button>
        <RailBar value={i} max={queue.length} label="Tiến độ lượt ôn" />
        <span className="rounded-full bg-card px-3 py-1 text-sm font-bold whitespace-nowrap">{i + 1}/{queue.length}</span>
      </div>
      <div className="flash" data-left={Math.min(2, queue.length - 1 - i)}>
        <Ring />
        <div key={`${i}${open}`} className={`flash-card ${open ? "flip" : ""}`} style={{ "--dir": 1 } as CSSProperties}>
          <p className="guil flex items-center justify-between border-b-2 border-dashed border-edge py-2.5 pr-5 pl-16 font-extrabold text-line"><span>{KIND[x.t]}</span><span>{extra ? "Luyện thêm" : card?.l.toUpperCase()}</span></p>
          <div className="grid min-h-80 content-center p-5 sm:px-8 sm:py-7">
            {open ? <ItemCard item={x} /> : (
              <div className="text-center">
                <h1 className="text-lg text-muted">{f.ask}</h1>
                <p lang={f.ja ? "ja" : undefined} className={`mt-3 grid min-h-48 place-items-center ${f.ja ? "font-kana" : "font-extrabold"} ${f.text.length > 9 ? "text-3xl leading-relaxed" : `word-sun ${x.t === "kanji" ? "text-8xl" : f.text.length > 5 ? "text-4xl sm:text-5xl" : "text-5xl sm:text-7xl"}`}`}>{f.text}</p>
              </div>
            )}
          </div>
        </div>
      </div>
      <div className="sticky bottom-20 z-10 md:bottom-4">
        {open ? (
          <div className="grid grid-cols-3 gap-2 sm:gap-3">
            {MARKS.map((m) => (
              <button key={m.g} type="button" autoFocus={m.g === "good"} onClick={() => answer(m.g)} className={`btn ${m.g === "good" ? "" : "btn-quiet"} min-h-16 flex-col !gap-0 px-1 leading-tight`}>
                <span><span aria-hidden="true" className={`mr-1.5 ${m.g === "good" ? "" : m.cls}`}>{m.mark}</span>{m.label}</span><span className="text-xs font-bold opacity-80">{when(m.g)}</span>
              </button>
            ))}
          </div>
        ) : <button ref={reveal} type="button" className="btn min-h-14 w-full text-lg" onClick={() => setOpen(true)}>Lật thẻ</button>}
      </div>
    </div>
  );
}
