"use client";
import { ArrowRight, X } from "lucide-react";
import { useState } from "react";
import { fetchData, shuffle } from "@/lib/client";
import { LINES } from "@/lib/stations";
import { missInPractice, useProgress, useReady } from "@/lib/store";
import type { LevelSlug, Question, QuizKind } from "@/lib/types";
import { ChalkArt, PraiseStamp, Teacher } from "./classroom";
import { NekoHead } from "./mascot";
import { Quiz, type QuizResult } from "./quiz";
import { Hanamaru, RailBar } from "./ride";

const KINDS: { id: QuizKind; label: string; ja: string; only?: LevelSlug }[] = [
  { id: "kana", label: "Chữ cái", ja: "あ", only: "n5" },
  { id: "vocab", label: "Từ vựng", ja: "語" }, { id: "reading", label: "Cách đọc", ja: "読" }, { id: "kanji", label: "Kanji", ja: "字" }, { id: "grammar", label: "Ngữ pháp", ja: "文" },
];

export function Practice() {
  const p = useProgress();
  const ready = useReady();
  const [chosen, setChosen] = useState<LevelSlug | null>(null);
  const level = chosen ?? p.level ?? "n3";
  const [picked, setKinds] = useState<QuizKind[]>(KINDS.map((k) => k.id));
  const shown = KINDS.filter((k) => !k.only || k.only === level);
  const kinds = picked.filter((k) => shown.some((x) => x.id === k));
  const [size, setSize] = useState(20);
  const [state, setState] = useState<"idle" | "loading" | "error">("idle");
  const [run, setRun] = useState<{ qs: Question[]; kind: Record<string, QuizKind>; key: number } | null>(null);
  const [prog, setProg] = useState(0);
  const [result, setResult] = useState<QuizResult | null>(null);

  const start = async () => {
    setState("loading");
    try {
      const pools = await Promise.all(kinds.map((k) => fetchData<Question[]>(`${level}/quiz-${k}`)));
      // Chia đều số câu cho từng dạng, phần dư dành cho dạng đầu.
      const sets = pools.map((pool, i) => shuffle(pool).slice(0, Math.floor(size / pools.length) + (i < size % pools.length ? 1 : 0)));
      setResult(null);
      setProg(0);
      setRun({ qs: sets.flat(), kind: Object.fromEntries(sets.flatMap((xs, i) => xs.map((q) => [q.id, kinds[i]]))), key: (run?.key ?? 0) + 1 });
      setState("idle");
      window.scrollTo(0, 0);
    } catch {
      setState("error");
    }
  };

  const desk = <div aria-hidden="true" className="desk fixed inset-0 -z-10" />;
  if (run && !result) return (
    <div data-line={level} className="kokuban mx-auto grid max-w-2xl gap-6">
      {desk}
      <div className="flex items-center gap-3">
        <button type="button" onClick={() => setRun(null)} aria-label="Dừng lượt luyện" className="grid size-11 shrink-0 place-items-center rounded-full bg-card hover:text-line"><X /></button>
        <RailBar value={prog} max={run.qs.length} label="Tiến độ" /><span className="rounded-full bg-card px-3 py-1 text-sm font-bold whitespace-nowrap">{prog + 1}/{run.qs.length}</span>
      </div>
      <Quiz key={run.key} questions={run.qs} onProgress={setProg} onDone={(r) => {
        missInPractice([...new Set(r.missed.map((q) => q.ref))], level);
        setResult(r);
        window.scrollTo(0, 0);
      }} />
    </div>
  );
  if (run && result) {
    const pct = Math.round((result.right / result.asked) * 100);
    const rows = KINDS.map((k) => {
      const all = run.qs.filter((q) => run.kind[q.id] === k.id).length;
      return { ...k, all, ok: all - result.missed.filter((q) => run.kind[q.id] === k.id).length };
    }).filter((k) => k.all);
    return (
      <div data-line={level} className="mx-auto max-w-2xl">
        {desk}
        {/* Bài thi đã chấm (答案用紙) */}
        <article className="exam a-rise">
          <header className="flex flex-wrap items-end justify-between gap-x-6 gap-y-1 border-b-2 border-ink pb-2">
            <p className="text-lg font-extrabold"><span lang="ja">日本語テスト</span> {level.toUpperCase()}</p>
            <p className="text-sm text-muted"><span lang="ja">先生</span> Neko‑chan chấm bài</p>
          </header>
          <div className="flex flex-wrap items-center justify-around gap-x-6 gap-y-4 py-6">
            <h1 className="relative grid min-h-36 min-w-52 place-content-center text-center">
              {pct >= 80 && <Hanamaru className="absolute top-1/2 left-1/2 w-60 -translate-1/2 opacity-30" />}
              <span className="score relative" aria-label={`${pct} điểm`}>{pct}<small lang="ja">点</small></span>
              <span className="relative mt-3 block text-lg">Đúng {result.right}/{result.asked} câu</span>
            </h1>
            <PraiseStamp pct={pct} />
          </div>
          <dl className="grid grid-cols-2 border-2 border-ink sm:flex">
            {rows.map((k) => <div key={k.id} className="flex flex-1 items-center justify-between gap-1 px-2 py-2 whitespace-nowrap sm:px-3 outline-1 outline-ink sm:flex-col sm:gap-0 sm:text-center"><dt className="text-sm">{k.label}</dt><dd className={`text-xl font-extrabold ${k.ok === k.all ? "text-shu" : ""}`}>{k.ok}/{k.all}</dd></div>)}
          </dl>
          <div className="mt-5 flex items-center gap-3">
            <NekoHead mood={pct >= 60 ? "happy" : "think"} className="w-16 shrink-0" />
            <p>{result.missed.length ? "Các mục trả lời sai đã được đưa vào lịch ôn ngày mai. Mình cùng xem lại bên dưới nhé." : "Không sai câu nào, tuyệt vời!"}</p>
          </div>
          {result.missed.length > 0 && (
            <section className="mt-6"><h2 className="text-xl">Xem lại câu sai</h2>
              <ol className="mt-2">{result.missed.map((q) => (
                <li key={q.id} className="ruled flex gap-3 py-3">
                  <svg viewBox="0 0 24 24" className="mt-1.5 size-6 shrink-0" fill="none" stroke="#d8351f" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 13q3 2 5 7Q13 9 21 4" /></svg>
                  <div className="min-w-0"><p lang={q.promptJa ? "ja" : undefined} className={q.promptJa ? "font-kana text-xl" : "text-lg font-bold"}>{q.prompt}</p><p className="font-bold text-shu" lang={q.optionsJa ? "ja" : undefined}>{q.options[q.answer]}</p><p className="text-muted">{q.explain}</p></div>
                </li>
              ))}</ol>
            </section>
          )}
        </article>
        <div className="sticky bottom-20 z-10 mt-5 flex justify-center gap-3 md:bottom-4"><button type="button" className="btn btn-quiet max-sm:px-3 max-sm:whitespace-nowrap max-[359px]:text-sm" onClick={() => { setRun(null); setResult(null); }}>Đổi lựa chọn</button><button type="button" className="btn max-sm:px-3 max-sm:whitespace-nowrap max-[359px]:text-sm" disabled={state === "loading"} onClick={start}>Làm lượt khác</button></div>
        {state === "error" && <p role="alert" className="mt-3 rounded-2xl bg-card px-4 py-2 text-center font-bold text-shu">Không tải được câu hỏi. Kiểm tra mạng rồi bấm lại nhé.</p>}
      </div>
    );
  }
  const toggle = (k: QuizKind) => setKinds(picked.includes(k) ? picked.filter((x) => x !== k) : [...picked, k]);
  const now = ready ? new Date() : null;
  return (
    <div data-line={level} className="relative">
      {desk}
      <div aria-hidden="true" className="school-wall" />
      <section className="blackboard">
        <div className="grid gap-6 lg:max-w-[38rem]">
          <div><h1 className="text-4xl"><span lang="ja" className="mr-3 text-[#ffe08a]">小テスト</span>Luyện đề</h1><p className="mt-1">Câu hỏi ngẫu nhiên từ toàn bộ cấp độ, kể cả phần bạn chưa học.</p></div>
          <fieldset><legend>Cấp độ</legend><div className="grid grid-cols-5 gap-2 sm:max-w-md sm:gap-3">{LINES.map((l) => <button key={l.slug} type="button" className="chalk text-2xl max-sm:px-0 max-sm:text-xl max-[359px]:text-base" aria-pressed={level === l.slug} onClick={() => setChosen(l.slug)}>{l.name}</button>)}</div></fieldset>
          <fieldset><legend>Dạng câu hỏi <span className="text-base font-bold text-[#f4f1e6]">(chọn được nhiều dạng)</span></legend><div className={`grid grid-cols-2 gap-3 ${shown.length > 4 ? "sm:grid-cols-5" : "sm:grid-cols-4"}`}>{shown.map((k) => <button key={k.id} type="button" className="chalk" aria-pressed={kinds.includes(k.id)} onClick={() => toggle(k.id)}><span lang="ja" aria-hidden="true" className="block font-kana text-4xl leading-tight">{k.ja}</span>{k.label}</button>)}</div></fieldset>
          <fieldset><legend>Số câu</legend><div className="grid grid-cols-3 gap-3 sm:max-w-sm">{[10, 20, 40].map((n) => <button key={n} type="button" className="chalk text-2xl" aria-pressed={size === n} onClick={() => setSize(n)}>{n}</button>)}</div></fieldset>
          <div className="max-sm:sticky max-sm:bottom-20 max-sm:z-10"><button type="button" className="btn min-h-14 px-8 text-lg max-sm:w-full" disabled={!kinds.length || state === "loading"} onClick={start}>{state === "loading" ? "Đang lấy đề" : "Bắt đầu làm bài"}<ArrowRight className="size-5" /></button>
            {!kinds.length && <p className="mt-2 text-[#ffe08a]">Chọn ít nhất một dạng câu hỏi.</p>}
            {state === "error" && <p role="alert" className="mt-2 font-bold text-[#ffb3a3]">Không tải được câu hỏi. Kiểm tra mạng rồi bấm lại nhé.</p>}</div>
        </div>
        {/* Góc bảng ghi ngày và người trực nhật như lớp học Nhật */}
        <p lang="ja" aria-hidden="true" className="nichoku max-lg:hidden">{now && <span>{now.getMonth() + 1}月{now.getDate()}日（{"日月火水木金土"[now.getDay()]}）</span>}<span>日直　ねこちゃん</span></p>
        <ChalkArt className="absolute top-8 right-32 w-52 max-lg:hidden" />
        <span aria-hidden="true" className="ledge"><i /><i /><i /><b /></span>
      </section>
      <div className="relative z-10 flex items-end justify-center gap-2 max-lg:mt-8 lg:absolute lg:right-8 lg:-bottom-28 lg:flex-col lg:items-center">
        <p className="max-w-56 rounded-2xl bg-card px-4 py-2 leading-snug max-lg:order-2 max-lg:mb-24">{kinds.length ? `${size} câu ${level.toUpperCase()}, bạn sẵn sàng chưa?` : "Bạn muốn làm dạng nào?"}</p>
        <Teacher mood={kinds.length ? "hi" : "think"} className="w-44 shrink-0 lg:w-72" />
      </div>
      <div className="h-24 max-lg:hidden" />
    </div>
  );
}
