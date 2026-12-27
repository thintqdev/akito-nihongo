"use client";
import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { type CSSProperties, useMemo, useRef, useState } from "react";
import { speak } from "@/lib/client";
import { dayKey } from "@/lib/srs";
import { LINES, lineOf } from "@/lib/stations";
import { useProgress } from "@/lib/store";
import type { Item, LessonFull, LevelSlug } from "@/lib/types";
import { countDone, needLessons } from "@/lib/unlock";
import { Gate } from "./gate";
import { Hanabi, type HanabiHandle } from "./hanabi";
import { Daruma, Neko } from "./mascot";
import { MotifArt, Stamp } from "./stamp";

type Word = { ja: string; read: string; vi: string };

/** Trời đổi giờ theo vị trí của bài trong ga: chiều tà, chạng vạng, đầu hôm, khuya. */
const SKIES = [["#2b2459", "#8f3f6c", "#f08a5d"], ["#1d2354", "#5f4489", "#d9808f"], ["#0f1a40", "#2d4784", "#7f8fc4"], ["#0a1030", "#1f2d63", "#4d5c9e"]];
const LANDS: Record<LevelSlug, { far: string; mid: string; near: string; leaf: string }> = {
  n5: { far: "#45508c", mid: "#2c3a6e", near: "#18244a", leaf: "#f3a3bd" },
  n4: { far: "#5a6ba3", mid: "#3a4a7c", near: "#1f2b52", leaf: "#dfe9f7" },
  n3: { far: "#4b4a85", mid: "#2f3a68", near: "#1b2547", leaf: "#f3a3bd" },
  n2: { far: "#3f5590", mid: "#27457a", near: "#14294f", leaf: "#7cc7a0" },
  n1: { far: "#5a4a7d", mid: "#4a3359", near: "#2b1f3f", leaf: "#f08a4b" },
};
const CITY = [[20, 60, 90], [90, 50, 140], [150, 70, 110], [320, 56, 150], [384, 74, 96], [466, 48, 128], [740, 60, 104], [810, 54, 160], [872, 66, 118], [1090, 70, 130]];
const CHEER: Word[] = [..."おめでとう"].map((ja) => ({ ja, read: "おめでとう", vi: "chúc mừng" }));

function wordOf(x: Item): Word | null {
  if (x.t === "kana") return { ja: x.char, read: x.romaji, vi: x.ex ? `(${x.ex.word}: ${x.ex.vi})` : "" };
  if (x.t === "word") return { ja: x.word.replace("〜", ""), read: x.reading.replace("〜", ""), vi: x.vi };
  if (x.t === "kanji") return { ja: x.kanji, read: x.hv ?? x.on[0] ?? x.kun[0] ?? "", vi: x.vi ?? x.en[0] ?? "" };
  if (x.t === "idiom") return { ja: x.ja, read: x.hv ?? "", vi: x.vi };
  if (x.t === "pair") return { ja: x.intr.w, read: x.intr.r, vi: x.intr.vi ?? "" };
  if (x.t === "keigo") return { ja: x.plain, read: x.reading, vi: x.vi };
  return null;
}
/** Chọn tối đa `n` chữ ngắn, rải đều cả bài, để treo lên đèn lồng. */
function pickWords(lesson: LessonFull, n: number): Word[] {
  const all = lesson.sectionList.flatMap((s) => s.items).map((x) => ({ x: wordOf(x), abc: x.t === "kana" })).filter(({ x, abc }) => x && [...x.ja].length <= 4 && (abc || /[一-龯]/.test(x.ja))).map(({ x }) => x!);
  if (all.length < 4) return CHEER;
  const k = Math.min(n, all.length);
  return Array.from({ length: k }, (_, i) => all[Math.floor((i * all.length) / k)]);
}

function Land({ level }: { level: LevelSlug }) {
  const c = LANDS[level];
  const tree = (x: number, y: number, s: number) => (
    <g key={x} transform={`translate(${x} ${y}) scale(${s})`}><path d="M-4 4q3-20-1-40h9q-3 20 1 40z" fill="#1a1330" /><g fill={c.leaf}><circle cx="-18" cy="-44" r="18" opacity=".7" /><circle cx="18" cy="-44" r="19" opacity=".75" /><circle cy="-60" r="23" /></g></g>
  );
  return (
    <svg viewBox="0 0 1200 460" preserveAspectRatio="xMidYMax slice" className="pointer-events-none absolute inset-x-0 bottom-0 h-[33rem] w-full" aria-hidden="true">
      <g transform="translate(110 -10)"><path d="M150 330Q480 230 570 84q30-12 60 0Q720 230 1050 330z" fill={c.far} />
      <path d="M570 84q30-12 60 0q16 28 38 58l-26-8l-20 20l-22-19l-22 19l-20-20l-26 8q22-30 38-58z" fill="#9a92c6" /></g>
      <path d="M0 290q180-60 380-6t400-14t420 18v172H0z" fill={c.mid} />
      {level === "n2" ? (
        <g><rect y="322" width="1200" height="140" fill="#1b3c6e" /><g stroke="#ffcf8a" strokeWidth="3" strokeLinecap="round" opacity=".55"><path d="M170 346h70M190 360h34M930 350h90M950 366h40M560 340h60" /></g>
          <g fill="#e0503a"><path d="M130 236q75 14 150 0l4 13q-79 14-158 0z" /><path d="M142 266h126v9H142zM154 246h13v96h-13zM243 246h13v96h-13z" /></g></g>
      ) : level === "n5" ? (
        <g>{/* Phố nhà cao tầng lên đèn quanh tuyến Yamanote */}
          <g fill="#241f48">{CITY.map(([x, w, h]) => <path key={x} d={`M${x} 340v${-h}h${w}v${h}z`} />)}<path d="M246 340l20-150h4V120h4v70h4l20 150z" /></g>
          <g fill="#ffcf6e">{CITY.flatMap(([x, w, h], k) => Array.from({ length: Math.floor(h / 26) }, (_, i) => (i * 7 + k * 5) % 3 ? <path key={`${x}-${i}`} d={`M${x + 8 + ((i + k) % 2) * (w - 30)} ${350 - h + i * 24}h14v9h-14z`} /> : null))}</g></g>
      ) : level === "n4" ? (
        <g>{/* Đêm tuyết ở Kanazawa: núi Tateyama, thông buộc dây 雪吊り, đèn đá hai chân */}
          <path d="M40 330L190 176l50 44l66-86l74 92l44-36l140 140z" fill="#33416f" /><path d="M190 176l-40 41l24-5l16 13l20-14l30 9zM306 134l-46 60l28-7l18 16l20-17l34 8zM424 190l-20 17l24 2l14 10l18-3z" fill="#eef3fb" />
          <g stroke="#c9a25a" strokeWidth="2" opacity=".85" fill="none"><path d="M800 152L724 316M800 152l-50 172M800 152l-24 178M800 152v180M800 152l24 178M800 152l50 172M800 152l76 164" /></g><path d="M797 146h6v196h-6z" fill="#1a1330" />
          <g fill="#20385a"><ellipse cx="800" cy="256" rx="38" ry="12" /><ellipse cx="800" cy="286" rx="58" ry="14" /><ellipse cx="800" cy="316" rx="74" ry="15" /></g><g fill="#eef3fb"><path d="M764 252q36-20 72 0q-36-7-72 0zM744 281q56-22 112 0q-56-9-112 0zM728 310q72-24 144 0q-72-10-144 0z" /></g>
          <g fill="#241c40"><path d="M560 262q22-3 28-20q6 17 28 20zM568 262h40v22h-40zM560 284h56l-6 9h-44zM570 293h8q-6 26-14 52h-9q9-26 15-52zM598 293h8q14 16 16 40h-9q-3-24-15-40z" /></g><path d="M578 266h20v14h-20z" fill="#ffcf6e" /><path d="M558 262q30-14 60 0q-6-16-30-22q-24 6-30 22z" fill="#eef3fb" /></g>
      ) : level === "n3" ? (
        <g fill="#241c40"><path d="M210 150v-22M150 196q40-4 60-34q20 30 60 34zM142 238q46-4 60-32h16q14 28 60 32zM134 284q50-4 64-36h24q14 32 64 36z" stroke="#241c40" strokeWidth="5" /><path d="M168 284h84v50h-84z" /><g fill="#ffcf6e"><path d="M182 298h14v18h-14zM224 298h14v18h-14zM194 220h10v9h-10zM216 220h10v9h-10z" /></g></g>
      ) : (
        <g><path d="M60 330L230 150l70 74l60-54l170 160z" fill="#3c2d55" /><path d="M230 150l-34 36l18-4l16 13l14-14l22 5z" fill="#e9e4f7" opacity=".85" /></g>
      )}
      {tree(950, 312, 1.15)}{tree(1030, 326, 1.5)}{tree(60, 330, 1.35)}
      <path d="M0 356q300-30 600-6t600-8v118H0z" fill={c.near} />
    </svg>
  );
}

/** Dây đèn lồng, mỗi chiếc một chữ vừa học. */
function Lanterns({ words, on, pick }: { words: Word[]; on: number; pick: (i: number) => void }) {
  return (
    <div className="relative mx-auto h-36 w-full max-w-4xl sm:h-44">
      <svg viewBox="0 0 100 40" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 size-full" aria-hidden="true"><path d="M0 2Q50 32 100 2" fill="none" stroke="#8d7488" strokeWidth="2.5" vectorEffect="non-scaling-stroke" /></svg>
      <ul className="absolute inset-0">
        {words.map((x, i) => {
          const u = (i + 0.5) / words.length;
          const n = [...x.ja].length;
          return (
            <li key={i} className={`absolute -translate-x-1/2 ${i >= 6 ? "max-sm:hidden" : ""}`} style={{ "--u": u, "--um": Math.min(1, (i + 0.5) / Math.min(6, words.length)) } as CSSProperties} data-lantern>
              <button type="button" aria-pressed={on === i} aria-label={`${x.ja}: ${x.vi}`} onClick={() => pick(i)} className="lantern" style={{ "--i": i } as CSSProperties}>
                <span lang="ja" className="lantern-body" style={{ fontSize: `${[1.5, 1.35, 1.05, 0.85][n - 1]}rem` }}>{x.ja}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/** Đường ray của ga: mỗi cột đèn là một bài, tàu chạy tới bài vừa xong. */
function Rail({ lesson, station }: { lesson: LessonFull; station: string }) {
  const p = useProgress();
  const ids = lesson.stageLessonIds;
  const at = ids.indexOf(lesson.id);
  const pos = (i: number) => `${((i + 0.5) / ids.length) * 100}%`;
  const done = countDone(p, ids);
  const left = needLessons(ids.length) - done;
  const after = lineOf(lesson.level).stations[lesson.stage + 1];
  return (
    <div className="w-full">
      <div className="relative mx-auto h-14 max-w-xl" aria-hidden="true">
        <div className="absolute inset-x-0 bottom-0 h-1 rounded bg-[#d6dcf5]" /><div className="absolute inset-x-0 -bottom-1.5 h-1.5 bg-[repeating-linear-gradient(90deg,#d6dcf5_0_4px,transparent_4px_14px)] opacity-60" />
        {ids.map((id, i) => (
          <span key={id} className="absolute bottom-1 h-8 w-0.5 -translate-x-1/2 bg-[#d6dcf5]/60" style={{ left: pos(i) }}>
            <span className={`absolute -top-2 left-1/2 size-2.5 -translate-x-1/2 rounded-full ${p.done[id] ? "bg-[#ffd27a] shadow-[0_0_10px_3px_#ffb84d99]" : "bg-[#6f7bad]"}`} />
          </span>
        ))}
        <svg viewBox="0 0 84 40" className="fin-train absolute bottom-0.5 w-20 -translate-x-1/2" style={{ left: pos(at), "--from": at ? pos(at - 1) : "-10%" } as CSSProperties}>
          <path d="M2 6h50q24 2 30 24q0 6-6 6H8q-6 0-6-6z" fill="#fff7e8" /><path d="M2 24h78l2 6q0 6-6 6H8q-6 0-6-6z" fill="var(--line)" />
          <g fill="#ffcf6e"><rect x="8" y="11" width="11" height="9" rx="2" /><rect x="23" y="11" width="11" height="9" rx="2" /><rect x="38" y="11" width="11" height="9" rx="2" /></g><path d="M54 11q12 2 18 10H54z" fill="#35507f" /><circle cx="18" cy="36" r="4" fill="#0d1430" /><circle cx="62" cy="36" r="4" fill="#0d1430" />
        </svg>
      </div>
      <p className="mt-3 text-center font-bold">Ga {station}: {done}/{ids.length} bài{after && left > 0 && `, còn ${left} bài tới ${after.vi}`}</p>
    </div>
  );
}

/** Màn hoàn tất bài: đêm hội pháo hoa. Vé qua cổng, đóng dấu 済 thì pháo hoa nổ thành chữ vừa học. */
export function Finale({ lesson, home, acc, stage, level, opened }: { lesson: LessonFull; home: string; acc: number; stage: boolean; level: boolean; opened: boolean }) {
  const line = lineOf(lesson.level);
  const st = line.stations[lesson.stage];
  const after = line.stations[lesson.stage + 1];
  const up = LINES[LINES.indexOf(line) + 1];
  const p = useProgress();
  const sky = useRef<HanabiHandle>(null);
  const [on, setOn] = useState(-1);
  const words = useMemo(() => pickWords(lesson, 9), [lesson]);
  const shots = useMemo(() => {
    const own = words === CHEER ? ["祝", "合格"] : words.map((x) => x.ja).filter((x) => [...x].length <= 3);
    return [...(level ? ["合格"] : stage ? [st.ja] : []), ...own];
  }, [words, level, stage, st]);
  const goOn = lesson.stageLessonIds.at(-1) !== lesson.id || countDone(p, lesson.stageLessonIds) >= needLessons(lesson.stageLessonIds.length);
  const at = lesson.stageLessonIds.indexOf(lesson.id);
  const [s1, s2, s3] = stage || level ? SKIES[3] : SKIES[at % 4];
  const name = `${lesson.title}${lesson.part ? ` ${lesson.part}` : ""}`;
  const word = words[on];
  const pick = (i: number) => {
    setOn(i);
    sky.current?.fire(words === CHEER ? "祝" : words[i].ja);
    speak(words === CHEER ? "おめでとう" : words[i].ja);
  };
  return (
    <div data-line={lesson.level} className="fin relative isolate flex min-h-dvh flex-col overflow-clip text-white" style={{ background: `linear-gradient(${s1}, ${s2} 48%, ${s3} 82%)` }}>
      {/* Trăng in hình biểu tượng của ga */}
      <div aria-hidden="true" className={`pointer-events-none absolute right-3 grid ${stage ? "top-40 size-24" : "top-44 size-16"} place-items-center rounded-full bg-[#ffedc2] text-[#c98a3c] shadow-[0_0_70px_22px_#ffe0a055] sm:top-32 sm:right-[8%] sm:size-40`}>{stage ? <Stamp station={st} earned animate className="w-[84%] sm:text-xl" /> : <MotifArt motif={st.motif} className="w-3/5 opacity-70" />}</div>
      <Land level={lesson.level} />
      <Hanabi ref={sky} words={shots} start={2.1} volleys={level ? 9 : stage ? 7 : 5} />

      <div className="pointer-events-none relative flex flex-1 flex-col items-center [&_a]:pointer-events-auto [&_button]:pointer-events-auto">
        <Lanterns words={words} on={on} pick={pick} />
        <p aria-live="polite" className="fin-text min-h-7 max-w-full px-4 text-center">
          {word ? <><b lang="ja" className="text-xl font-extrabold">{word.ja}</b>{word.read !== word.ja && <span className="ml-2" lang={/[ぁ-ヶ]/.test(word.read) ? "ja" : undefined}>{word.read}</span>}<span className="ml-2">{word.vi}</span></> : "Chạm vào đèn lồng để bắn chữ lên trời"}
        </p>
        <div data-sky className="min-h-36 flex-1" />

        <div className="flex w-full max-w-xl items-end gap-3 px-4 sm:gap-5">
          <Neko mood="happy" className="w-24 shrink-0 sm:w-36" />
          <div className="fin-text flex-1 pb-3">
            <h1 className="text-2xl sm:text-4xl">{level ? `Hoàn thành tuyến ${line.name}!` : stage ? `Đóng dấu ga ${st.vi}!` : "Hoàn thành bài học!"}</h1>
            {opened && after ? <p className="a-stamp mt-2 w-fit rounded-xl bg-[#ffd27a] px-3 py-1 leading-snug font-extrabold text-[#33241f] [text-shadow:none] sm:text-lg">Tàu đã chạy tiếp đến ga {after.vi}!</p> : <p className="mt-1 sm:text-lg">{level ? "Daruma đã được vẽ nốt mắt thứ hai." : stage ? st.note : `Mang về ${lesson.counts.map((c) => `${c.n} ${c.label}`).join(", ")}.`}</p>}
          </div>
          {level ? <Daruma eyes={2} className="a-stamp mb-2 w-20 shrink-0 sm:w-28" /> : null}
        </div>

        <div className="w-full bg-gradient-to-b from-transparent via-transparent via-45% to-[#0a1030e6] to-80% px-4 pb-3">
          <Gate no={lesson.no} level={line.name} title={name} station={st} acc={acc} date={dayKey()} />
          <div className="fin-rail -mt-14"><Rail lesson={lesson} station={st.vi} /></div>
          </div>
        <div className="sticky bottom-0 z-10 flex w-full flex-wrap justify-center gap-2 bg-gradient-to-t from-[#0a1030] from-70% to-transparent px-2 pt-3 pb-4 max-sm:[&_a]:px-3.5 sm:gap-3">
          <Link href={home} className={`btn btn-quiet ${stage && lesson.next ? "max-sm:hidden" : ""}`}>Về lộ trình</Link>
          {stage && <Link href="/stamps" className="btn btn-quiet">Xem sổ dấu</Link>}
          {lesson.next ? goOn && <Link href={`/lesson/${lesson.next}`} className="btn">Bài tiếp theo<ArrowRight className="size-5" /></Link> : up && <Link href={`/${up.slug}`} className="btn">Sang tuyến {up.name}<ArrowRight className="size-5" /></Link>}
        </div>
      </div>
    </div>
  );
}
