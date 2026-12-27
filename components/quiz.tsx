"use client";
import { ArrowRight, Check, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { shuffle } from "@/lib/client";
import { countAnswer } from "@/lib/store";
import type { Question } from "@/lib/types";
import { NekoHead } from "./mascot";
import { Hanamaru } from "./ride";
import { Speak } from "./ui";

/** Xáo phương án để không nhớ theo vị trí. Câu hai lựa chọn giữ nguyên thứ tự. */
function prepare(q: Question): Question {
  if (q.options.length <= 2) return q;
  const right = q.options[q.answer];
  const options = shuffle(q.options);
  return { ...q, options, answer: options.indexOf(right) };
}

export type QuizResult = { right: number; asked: number; missed: Question[] };

/** `retry`: câu sai quay lại cuối lượt cho đến khi trả lời đúng (chỉ tính điểm lần đầu). */
export function Quiz({ questions, retry, onProgress, onDone }: {
  questions: Question[]; retry?: boolean; onProgress?: (done: number, total: number) => void; onDone: (r: QuizResult) => void;
}) {
  const [queue, setQueue] = useState(() => shuffle(questions).map(prepare));
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [missed, setMissed] = useState<Question[]>([]);
  const nextRef = useRef<HTMLButtonElement>(null);
  const q = queue[i];
  const correct = picked === q.answer;

  const pick = useCallback((k: number) => {
    if (picked !== null || k >= q.options.length) return;
    setPicked(k);
    countAnswer();
    if (k !== q.answer) {
      setMissed((m) => (m.some((x) => x.id === q.id) ? m : [...m, q]));
      if (retry) setQueue((x) => [...x, prepare(q)]);
    }
  }, [picked, q, retry]);

  const next = () => {
    if (i + 1 >= queue.length) {
      onDone({ right: questions.length - missed.length, asked: questions.length, missed });
      return;
    }
    onProgress?.(i + 1, queue.length);
    setI(i + 1);
    setPicked(null);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const k = Number(e.key);
      if (k >= 1 && k <= 4) pick(k - 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [pick]);
  useEffect(() => {
    if (picked === null) return;
    nextRef.current?.focus({ preventScroll: true });
    // Màn hình nhỏ: kéo lời giải và nút "Tiếp tục" vào tầm nhìn.
    nextRef.current?.scrollIntoView({ block: "nearest", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }, [picked]);

  const long = q.prompt.length > 12;
  return (
    <div key={i} className="a-rise grid gap-5">
      <div className="board">
        <h2 className="border-b border-[#ffffff22] pb-2 text-base font-bold text-[#c9d3f2]">{q.ask}</h2>
        <p lang={q.promptJa ? "ja" : undefined} className={`board-text mt-3 grid min-h-20 place-items-center leading-relaxed font-extrabold ${long ? "text-2xl" : q.promptJa ? "text-5xl" : "text-3xl"}`}>{q.prompt}</p>
        {correct && <Hanamaru className="absolute -right-2 -bottom-5 w-24 -rotate-12 sm:right-3 sm:w-28" />}
      </div>
      <div className={`grid gap-3 ${q.options.some((o) => o.length > 26) ? "" : "sm:grid-cols-2"}`}>
        {q.options.map((o, k) => {
          const isRight = picked !== null && k === q.answer;
          const isWrong = picked === k && !isRight;
          return (
            <button
              key={o} type="button" onClick={() => pick(k)} aria-disabled={picked !== null}
              className={`flex min-h-16 items-stretch overflow-hidden rounded-2xl border-2 text-left shadow-[0_3px_0_var(--edge)] ${isRight ? "opt-ok border-ok bg-ok-soft" : isWrong ? "opt-no border-shu bg-shu-soft" : `border-edge bg-card ${picked === null ? "hover:border-line" : "opacity-60"}`}`}
            >
              <span aria-hidden="true" className={`grid w-12 shrink-0 place-items-center border-r-2 border-dashed font-extrabold ${isRight ? "border-card bg-ok text-card" : isWrong ? "border-card bg-shu text-card" : "border-line/40 bg-line-soft text-line"}`}>
                {isRight ? <Check className="size-4" strokeWidth={4} /> : isWrong ? <X className="size-4" strokeWidth={4} /> : k + 1}
              </span>
              <span lang={q.optionsJa ? "ja" : undefined} className={`self-center px-4 py-3 ${q.optionsJa ? "font-kana text-xl" : "font-bold"}`}>{o}</span>
            </button>
          );
        })}
      </div>
      <div aria-live="polite" className="min-h-32">
        {picked !== null && (
          <div className={`a-rise flex flex-wrap items-center gap-4 rounded-2xl border-2 p-4 ${correct ? "border-ok bg-ok-soft" : "border-shu bg-shu-soft"}`}>
            <NekoHead mood={correct ? "happy" : "sad"} className="w-14 shrink-0" />
            <div className="min-w-0 flex-1 basis-36">
              <p className={`font-extrabold ${correct ? "text-ok" : "text-shu"}`}>{correct ? "Chính xác!" : `Đáp án: ${q.options[q.answer]}`}</p>
              <p>{q.explain}</p>
            </div>
            {q.say && <Speak text={q.say} />}
            <button ref={nextRef} type="button" onClick={next} className="btn scroll-mb-28 max-sm:w-full md:scroll-mb-6">Tiếp tục<ArrowRight className="size-5" /></button>
          </div>
        )}
      </div>
    </div>
  );
}
