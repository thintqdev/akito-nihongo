"use client";
import { ArrowLeft, ArrowRight, Check, Eye, EyeOff, Sparkles, X } from "lucide-react";
import Link from "next/link";
import { type CSSProperties, useEffect, useRef, useState } from "react";
import { lineOf } from "@/lib/stations";
import { finishSection, useProgress, useReady } from "@/lib/store";
import { countDone, lessonOpen, needLessons, needParts, stationOpen } from "@/lib/unlock";
import type { LessonFull, Section } from "@/lib/types";
import { Finale } from "./finale";
import { ItemCard } from "./item-card";
import { Neko, NekoHead } from "./mascot";
import { Quiz, type QuizResult } from "./quiz";
import { Art, Hanamaru, RailBar, Stops, Window } from "./ride";
import { Ruby, Speak } from "./ui";

type Phase = { at: "intro" } | { at: "study" | "quiz"; s: number } | { at: "checkpoint"; s: number; r: QuizResult } | { at: "end"; stage: boolean; level: boolean; opened: boolean };

export function LessonPlayer({ lesson }: { lesson: LessonFull }) {
  const p = useProgress();
  const ready = useReady();
  const [phase, setPhase] = useState<Phase>({ at: "intro" });
  const [prog, setProg] = useState<[number, number]>([0, 1]);
  const part = p.part[lesson.id] ?? {};
  const list = lesson.sectionList;
  const nextOpen = list.findIndex((_, i) => !part[i]);
  const home = `/${lesson.level}?ga=${lesson.stage + 1}`;
  const go = (x: Phase) => { setPhase(x); setProg([0, 1]); window.scrollTo(0, 0); };

  const finish = (s: number, r: QuizResult) => {
    const others = (ids: string[]) => ids.every((id) => id === lesson.id || p.done[id]);
    const first = !p.done[lesson.id];
    const opened = first && countDone(p, lesson.stageLessonIds) + 1 === needLessons(lesson.stageLessonIds.length);
    const over = finishSection({
      lesson: lesson.id, level: lesson.level, section: s, total: list.length, refs: list[s].items.map((x) => x.id),
      missed: new Set(r.missed.map((q) => q.ref)), right: r.right, asked: r.asked,
    });
    go(over ? { at: "end", stage: first && others(lesson.stageLessonIds), level: first && others(lesson.levelLessonIds), opened } : { at: "checkpoint", s, r });
  };

  const stationOk = stationOpen(p, lesson.stageLessonIds, lesson.prevStageIds);
  if (ready && phase.at === "intro" && !(stationOk && lessonOpen(p, lesson.id, lesson.prev))) return <Locked lesson={lesson} stationOk={stationOk} home={home} />;

  if (phase.at === "end") return <Finale lesson={lesson} home={home} acc={p.done[lesson.id]?.acc ?? 100} stage={phase.stage} level={phase.level} opened={phase.opened} />;

  const s = "s" in phase ? phase.s : -1;
  const station = lineOf(lesson.level).stations[lesson.stage];
  /** Giờ trong ngày của bài, trùng với tranh trên vé ở trang lộ trình. */
  const sky = lesson.stageLessonIds.indexOf(lesson.id) / Math.max(1, lesson.stageLessonIds.length - 1);
  return (
    <div data-line={lesson.level} className="relative isolate mx-auto flex min-h-dvh max-w-2xl flex-col px-4 pb-10 sm:px-6">
      <Window level={lesson.level} t={sky} at={s < 0 ? 0 : (s + (phase.at === "checkpoint" ? 1 : prog[0] / prog[1])) / list.length} />
      <header className="flex h-16 items-center gap-4">
        {phase.at === "study" || phase.at === "quiz" ? (
          <button type="button" onClick={() => go({ at: "intro" })} aria-label="Thoát về trang bài học" className="grid size-11 place-items-center rounded-full bg-card hover:text-line"><X /></button>
        ) : (
          <Link href={home} aria-label="Về lộ trình" className="grid size-11 place-items-center rounded-full bg-card hover:text-line"><ArrowLeft /></Link>
        )}
        {s >= 0 ? <><RailBar value={phase.at === "checkpoint" ? 1 : prog[0]} max={phase.at === "checkpoint" ? 1 : prog[1]} label={`Tiến độ ${list[s].title}`} /><span className="rounded-full bg-card px-3 py-1 text-sm font-bold whitespace-nowrap">{s + 1}/{list.length}</span></> : <span className="font-extrabold">Tuyến {lesson.level.toUpperCase()}</span>}
      </header>

      {phase.at === "intro" && (
        <div className="a-rise grid gap-6 pt-1">
          <section className="big-ticket">
            <div className="relative h-56 overflow-hidden">
              <Art id="hero" level={lesson.level} t={sky} station={station} className="absolute inset-0" />
              <p className="absolute top-4 left-4 max-w-[62%] rounded-2xl rounded-bl-sm bg-card/95 px-4 py-2 leading-snug sm:max-w-sm">{ready && p.done[lesson.id] ? `Lần trước bạn đúng ${p.done[lesson.id].acc}%. Học lại phần nào cũng được!` : "Xong từng phần là được lưu ngay, nghỉ giữa chừng cũng không sao!"}</p>
              <Neko className="absolute right-3 -bottom-1 w-32 sm:right-8 sm:w-40" />
            </div>
            <div className="guil border-t-2 border-dashed border-line/50 px-5 pt-5 pb-6 sm:px-8">
              <p className="flex flex-wrap items-baseline justify-between gap-x-4 font-bold text-line"><span lang="ja">{lesson.ja}</span><span className="text-sm">Ga {station.vi}, bài {lesson.no}</span></p>
              <h1 className="mt-1 text-3xl sm:text-4xl">{lesson.title}{lesson.part && <span className="text-muted"> {lesson.part}</span>}</h1>
              <ul className="mt-3 flex flex-wrap gap-2">{lesson.counts.map((c) => <li key={c.label} className="rounded-lg bg-line-soft px-3 py-1 text-line"><b className="text-lg font-extrabold">{c.n}</b> {c.label}</li>)}</ul>
              {ready && p.done[lesson.id] && <button type="button" className="btn btn-quiet mt-4" onClick={() => go({ at: "end", stage: false, level: false, opened: false })}><Sparkles className="size-5" />Xem lại pháo hoa</button>}
            </div>
          </section>
          {/* Mỗi phần là một bến trên đường ray */}
          <ol className="relative grid gap-3">
            <span aria-hidden="true" className="absolute top-8 bottom-8 left-[1.15rem] w-2 bg-line" />
            {list.map((x, i) => {
              const over = ready && !!part[i];
              const now = ready && i === Math.max(0, nextOpen);
              return (
                <li key={x.title}>
                  <button type="button" onClick={() => go({ at: "study", s: i })} className="group flex w-full items-center gap-3 text-left">
                    <span className={`relative grid size-11 shrink-0 place-items-center rounded-full border-4 border-line font-extrabold ${over ? "bg-line text-on-line" : "bg-card text-line"}`}>{over ? <Check className="size-5" strokeWidth={3.5} aria-label="Đã xong" /> : i + 1}</span>
                    <span className={`flex min-h-16 flex-1 items-center gap-3 rounded-2xl border-2 bg-card px-4 py-2 group-hover:border-line ${now ? "border-line shadow-[0_4px_0_var(--line)]" : "border-edge"}`}>
                      <span className="flex-1"><span className="block text-lg leading-tight font-extrabold">{x.title}</span><span className="text-sm text-muted">{x.dialogue ? `${x.dialogue.lines.length} câu thoại` : `${x.items.length} mục`}, {x.questions.length} câu hỏi</span></span>
                      {now && <NekoHead className="w-12" />}
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
          <button type="button" className="btn sticky bottom-4 z-10 min-h-14 text-lg" onClick={() => go({ at: "study", s: Math.max(0, nextOpen) })}>{ready && nextOpen > 0 ? `Học tiếp: ${list[nextOpen].title}` : "Lên tàu, bắt đầu học"}<ArrowRight className="size-5" /></button>
        </div>
      )}
      {phase.at === "study" && <Study key={`s${s}`} section={list[s]} onProgress={(a, b) => setProg([a, b])} onDone={() => go({ at: "quiz", s })} />}
      {phase.at === "quiz" && <div className="my-auto py-6"><Quiz key={`q${s}`} questions={list[s].questions} retry onProgress={(a, b) => setProg([a, b])} onDone={(r) => finish(s, r)} /></div>}
      {phase.at === "checkpoint" && (
        <div className="a-rise panel my-auto grid justify-items-center gap-4 px-4 py-7 text-center sm:px-8">
          <div className="relative">
            <Neko mood="happy" className="w-40" />
            {phase.r.right === phase.r.asked && <Hanamaru className="absolute -top-3 -right-20 w-24 rotate-12" />}
          </div>
          <h1 className="text-3xl">Xong phần {list[s].title}!</h1>
          {phase.r.asked <= 12 && <p aria-hidden="true" className="flex flex-wrap justify-center gap-2">{Array.from({ length: phase.r.asked }, (_, i) => <span key={i} className={`a-stamp size-7 rounded-full border-4 ${i < phase.r.right ? "border-[#e8402c]" : "border-edge"}`} style={{ animationDelay: `${i * 80}ms` }} />)}</p>}
          <p className="text-lg">Đúng ngay lần đầu <b className="font-extrabold">{phase.r.right}/{phase.r.asked}</b> câu.{list[s].items.length > 0 && " Neko‑chan sẽ nhắc bạn ôn lại vào ngày mai."}</p>
          <Stops names={list.map((x) => x.title)} done={list.map((_, i) => !!part[i] || !!p.done[lesson.id])} from={s} to={nextOpen < 0 ? s : nextOpen} />
          {lesson.stageLessonIds.at(-1) !== lesson.id && !p.done[lesson.id] && Object.keys(part).length === needParts(list.length) && <p className="a-stamp rounded-full bg-gold px-5 py-1 text-lg font-extrabold text-[#33241f]">Đã mở bài tiếp theo!</p>}
          <div className="flex flex-wrap justify-center gap-3">
            <Link href={home} className="btn btn-quiet">Nghỉ một chút</Link>
            <button type="button" autoFocus className="btn" onClick={() => go({ at: "study", s: nextOpen < 0 ? 0 : nextOpen })}>{nextOpen < 0 ? "Tiếp tục" : `Tiếp: ${list[nextOpen].title}`}<ArrowRight className="size-5" /></button>
          </div>
        </div>
      )}
    </div>
  );
}

function Study({ section, onProgress, onDone }: { section: Section; onProgress: (a: number, b: number) => void; onDone: () => void }) {
  const [i, setI] = useState(0);
  const [dir, setDir] = useState(1);
  const btn = useRef<HTMLButtonElement>(null);
  const n = section.items.length;
  useEffect(() => { btn.current?.focus({ preventScroll: true }); }, [i]);
  if (section.dialogue) return <DialogueView d={section.dialogue} onDone={onDone} />;
  const move = (k: number) => { setDir(k < i ? -1 : 1); setI(k); onProgress(k, n); window.scrollTo(0, 0); };
  return (
    <div className="flex flex-1 flex-col gap-5 pt-4">
      <div className="flash" data-left={Math.min(2, n - 1 - i)}>
        <svg viewBox="0 0 28 44" className="flash-ring" fill="none" aria-hidden="true"><ellipse cx="14" cy="34" rx="6" ry="6" fill="var(--sunk)" stroke="var(--edge)" strokeWidth="2" /><path d="M14 36C2 34 2 4 14 3s12 24 4 30" stroke="#8b96ad" strokeWidth="4" strokeLinecap="round" /><path d="M7 12q2-6 6-7" stroke="#e8edf6" strokeWidth="2" strokeLinecap="round" /></svg>
        <div key={i} className="flash-card" style={{ "--dir": dir } as CSSProperties}>
          <h1 className="guil flex items-center justify-between border-b-2 border-dashed border-edge py-2.5 pr-5 pl-16 text-base text-line"><span>{section.title}</span><span>Thẻ {i + 1}/{n}</span></h1>
          <div className="p-5 sm:px-8 sm:py-7"><ItemCard item={section.items[i]} /></div>
        </div>
      </div>
      <div className="sticky bottom-4 z-10 mt-auto flex gap-3">
        <button type="button" className="btn btn-quiet disabled:text-edge disabled:opacity-100" disabled={i === 0} onClick={() => move(i - 1)} aria-label="Thẻ trước"><ArrowLeft className="size-5" /></button>
        <button ref={btn} type="button" className="btn flex-1" onClick={() => (i + 1 < n ? move(i + 1) : onDone())}>{i + 1 < n ? "Thẻ tiếp" : "Kiểm tra nhanh"}<ArrowRight className="size-5" /></button>
      </div>
    </div>
  );
}

function DialogueView({ d, onDone }: { d: NonNullable<Section["dialogue"]>; onDone: () => void }) {
  const [vi, setVi] = useState(true);
  const [role, setRole] = useState<string | null>(null);
  const [open, setOpen] = useState<Set<number>>(new Set());
  const speakers = [...new Set(d.lines.map((l) => l.who))];
  const setR = (r: string | null) => { setRole(r); setOpen(new Set()); };
  return (
    <div className="grid gap-5 pt-4">
      <div className="panel guil px-5 py-4"><p lang="ja" className="font-bold text-line">{d.titleJa}</p><h1 className="text-2xl">{d.titleVi}</h1></div>
      <div className="flex flex-wrap gap-2">
        <button type="button" className="chip" aria-pressed={role === null} onClick={() => setR(null)}>Đọc cả bài</button>
        {speakers.map((w) => <button key={w} type="button" className="chip" aria-pressed={role === w} onClick={() => setR(w)}>Đóng vai {w}</button>)}
        <button type="button" className="chip" onClick={() => setVi(!vi)}>{vi ? <EyeOff className="size-4" /> : <Eye className="size-4" />}{vi ? "Ẩn" : "Hiện"} tiếng Việt</button>
      </div>
      <ol className="grid gap-3">
        {d.lines.map((l, i) => {
          const mine = l.who !== speakers[0];
          const hidden = role === l.who && !open.has(i);
          return (
            <li key={i} className={`flex max-w-[92%] items-start gap-2 ${mine ? "flex-row-reverse justify-self-end" : ""}`}>
              <span className={`mt-2 grid size-9 shrink-0 place-items-center rounded-full font-extrabold ${mine ? "bg-line text-on-line" : "bg-gold text-[#33241f]"}`}>{l.who}</span>
              <div className={`rounded-2xl border-2 px-4 py-2 ${mine ? "border-line bg-line-soft" : "border-edge bg-card"}`}>
                {hidden ? (
                  <button type="button" className="min-h-11 text-left" onClick={() => setOpen(new Set(open).add(i))}><span className="block">{l.vi}</span><span className="font-bold text-line">Tự nói rồi chạm để xem câu tiếng Nhật</span></button>
                ) : (
                  <div className="flex items-center gap-3"><div><p className="font-kana text-lg leading-loose"><Ruby s={l.ruby} /></p>{vi && <p className="text-muted">{l.vi}</p>}</div><Speak text={l.ja} /></div>
                )}
              </div>
            </li>
          );
        })}
      </ol>
      <button type="button" className="btn sticky bottom-4 z-10" onClick={onDone}>Kiểm tra nhanh<ArrowRight className="size-5" /></button>
    </div>
  );
}

function Locked({ lesson, stationOk, home }: { lesson: LessonFull; stationOk: boolean; home: string }) {
  const p = useProgress();
  const st = lineOf(lesson.level).stations;
  const { prev, prevStageIds: ids } = lesson;
  const resume = ids.find((id) => !p.done[id]);
  return (
    <div data-line={lesson.level} className="relative isolate mx-auto grid min-h-dvh max-w-lg place-content-center p-4 text-center">
      <Window level={lesson.level} t={lesson.stageLessonIds.indexOf(lesson.id) / Math.max(1, lesson.stageLessonIds.length - 1)} at={0} />
      <div className="panel grid justify-items-center gap-4 px-5 py-8 sm:px-8">
      <Neko mood="think" className="w-40" />
      <h1 className="text-2xl">{stationOk ? `Bài ${lesson.no} chưa mở` : `Ga ${st[lesson.stage].vi} chưa mở`}</h1>
      <p>{stationOk && prev
        ? `Hoàn tất ít nhất ${needParts(prev.sections)}/${prev.sections} phần của bài ${prev.no} để qua cổng. Bạn đã xong ${Object.keys(p.part[prev.id] ?? {}).length} phần.`
        : `Học xong ít nhất ${needLessons(ids.length)}/${ids.length} bài ở ga ${st[lesson.stage - 1]?.vi} để tàu chạy tiếp. Bạn đã xong ${countDone(p, ids)} bài.`}</p>
      <div className="flex flex-wrap justify-center gap-3">
        <Link href={home} className="btn btn-quiet">Xem lộ trình</Link>
        {stationOk && prev ? <Link href={`/lesson/${prev.id}`} className="btn">Đến bài {prev.no}</Link> : resume && <Link href={`/${lesson.level}?ga=${lesson.stage}`} className="btn">Về ga {st[lesson.stage - 1].vi}</Link>}
      </div>
      </div>
    </div>
  );
}
