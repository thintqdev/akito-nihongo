"use client";
import { Lock } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { LINES, lineOf, type Station } from "@/lib/stations";
import { skipLessons, useProgress, useReady } from "@/lib/store";
import { countDone, lessonOpen, needLessons, stationOpen } from "@/lib/unlock";
import type { LessonMeta, LevelSlug, StageMeta } from "@/lib/types";
import { Neko, NekoHead, Daruma } from "./mascot";
import { Stamp } from "./stamp";
import { Ticket } from "./ticket";
import { Bar } from "./ui";

export function Route({ slug, stages }: { slug: LevelSlug; stages: StageMeta[] }) {
  const p = useProgress();
  const ready = useReady();
  const router = useRouter();
  const line = lineOf(slug);
  const all = stages.flatMap((s) => s.lessons);
  const next = all.find((l) => !p.done[l.id]);
  const here = next ? stages.findIndex((s) => s.lessons.includes(next)) : stages.length - 1;
  const asked = Number(useSearchParams().get("ga"));
  const at = asked >= 1 && asked <= stages.length ? asked - 1 : here;
  const stage = stages[at];
  const station = line.stations[at];
  const idsOf = (i: number) => stages[i]?.lessons.map((l) => l.id) ?? [];
  const isOpen = (i: number) => stationOpen(p, idsOf(i), idsOf(i - 1));
  const open = isOpen(at);
  const lessonIsOpen = (l: LessonMeta, k: number) => open && lessonOpen(p, l.id, stage.lessons[k - 1]);
  const firstLocked = open ? stage.lessons.findIndex((l, k) => !lessonIsOpen(l, k)) : -1;
  const doneIn = (s: StageMeta) => s.lessons.filter((l) => p.done[l.id]).length;
  const done = all.filter((l) => p.done[l.id]).length;
  const started = done > 0 || all.some((l) => p.part[l.id]);
  const abc = line.kanaStations ?? 0;
  const kana = stages.slice(0, abc).flatMap((s) => s.lessons);
  const go = (i: number) => router.replace(`/${slug}?ga=${i + 1}`, { scroll: false });

  // Đưa ga đang xem vào giữa sơ đồ tuyến trên màn hình hẹp.
  const map = useRef<HTMLOListElement>(null);
  useEffect(() => {
    const el = map.current?.children[at] as HTMLElement | undefined;
    if (el && map.current) map.current.scrollTo({ left: el.offsetLeft - map.current.clientWidth / 2 + el.clientWidth / 2, behavior: "smooth" });
  }, [at, ready]);

  return (
    <div data-line={slug} className="grid gap-6">
      <div className="flex gap-2" role="group" aria-label="Chọn cấp độ">
        {LINES.map((l) => <Link key={l.slug} href={`/${l.slug}`} data-line={l.slug} aria-current={l.slug === slug ? "true" : undefined} className="chip px-5 text-lg max-[429px]:flex-1 max-[429px]:justify-center max-[429px]:px-0 font-extrabold">{l.name}</Link>)}
      </div>
      <header className="flex items-center gap-5">
        <div className="min-w-0 flex-1">
          <h1 className="text-3xl">Tuyến {line.name} <span lang="ja" className="text-line">{line.ja}</span></h1>
          <p className="mb-3 text-muted">{line.route}. {line.blurb}.</p>
          <div className="flex items-center gap-3"><Bar value={done} max={all.length} label={`Tiến độ ${line.name}`} /><span className="font-bold whitespace-nowrap">{done}/{all.length} bài</span></div>
        </div>
        <Daruma eyes={done === all.length ? 2 : started ? 1 : 0} className="w-24 shrink-0 sm:w-28" />
      </header>

      {/* Sơ đồ tuyến (路線図) */}
      <ol ref={map} className="panel relative flex overflow-x-auto px-2 pt-10 pb-3">
        {line.stations.map((s, i) => {
          const full = doneIn(stages[i]) === stages[i].lessons.length;
          return (
            <li key={s.ja} className="relative min-w-[4.75rem] flex-1">
              <span aria-hidden="true" className={`absolute top-[18px] h-2 -translate-y-1/2 bg-line ${i === 0 ? "left-1/2" : "left-0"} ${i === stages.length - 1 ? "right-1/2" : "right-0"}`} />
              {ready && i === here && <NekoHead className="absolute -top-9 left-1/2 w-11 -translate-x-1/2" />}
              <button type="button" onClick={() => go(i)} aria-current={i === at ? "true" : undefined} className="relative flex w-full flex-col items-center rounded-xl pb-1">
                <span className="grid h-9 place-items-center"><span className={`grid place-items-center rounded-full border-4 ${isOpen(i) ? "border-line" : "border-muted text-muted"} ${full ? "bg-line" : "bg-card"} ${i === at ? "size-8" : isOpen(i) ? "size-5" : "size-6"}`}>{!isOpen(i) && <Lock className="size-3" strokeWidth={3.5} role="img" aria-label="Chưa mở" />}</span></span>
                <span lang="ja" className={`font-extrabold ${i === at ? "text-line" : ""}`}>{s.ja}</span>
                <span className="text-xs text-muted">{doneIn(stages[i])}/{stages[i].lessons.length}</span>
              </button>
            </li>
          );
        })}
      </ol>

      <div className="grid gap-6 lg:grid-cols-[20rem_1fr] lg:items-start">
        <div className="grid gap-5 lg:sticky lg:top-24">
          <StationSign station={station} prev={line.stations[at - 1]} next={line.stations[at + 1]} onPrev={() => go(at - 1)} onNext={() => go(at + 1)} earned={ready && doneIn(stage) === stage.lessons.length} no={`${line.name}-${String(at + 1).padStart(2, "0")}`} />
          <div className="flex items-center gap-4">
            <Neko mood={doneIn(stage) === stage.lessons.length ? "happy" : "hi"} className="w-24 shrink-0" />
            <p className="flex-1">{station.note}</p>
          </div>
        </div>
        <div className="grid gap-3">
        {ready && at < abc && kana.some((l) => !p.done[l.id]) && <SkipKana n={kana.filter((l) => !p.done[l.id]).length} stations={abc} onSkip={() => { skipLessons(kana.map((l) => l.id), slug); go(abc); }} />}
        {ready && !open && (
          <section className="panel grid gap-3 p-5">
            <h2 className="flex items-center gap-2 text-xl"><Lock className="size-5" aria-hidden="true" />Ga {station.vi} chưa mở</h2>
            <p>Học xong {needLessons(idsOf(at - 1).length)} bài ở ga {line.stations[at - 1].vi} thì tàu chạy tiếp đến đây.</p>
            <div className="flex items-center gap-3"><Bar value={countDone(p, idsOf(at - 1))} max={needLessons(idsOf(at - 1).length)} label={`Tiến độ mở ga ${station.vi}`} /><span className="font-bold whitespace-nowrap">{countDone(p, idsOf(at - 1))}/{needLessons(idsOf(at - 1).length)} bài</span></div>
            <button type="button" className="btn justify-self-start" onClick={() => go(here)}>Về ga đang học</button>
          </section>
        )}
        <ol className="grid gap-3">
          {stage.lessons.map((l, k) => <li key={l.id}><Ticket lesson={l} station={station} k={k} n={stage.lessons.length} isNext={ready && lessonIsOpen(l, k) && l.id === next?.id} locked={!lessonIsOpen(l, k)} hint={ready && k === firstLocked ? `Xong 75% bài ${l.no - 1} để mở` : undefined} acc={p.done[l.id]?.skip ? undefined : p.done[l.id]?.acc} skipped={p.done[l.id]?.skip} part={Object.keys(p.part[l.id] ?? {}).length} /></li>)}
        </ol>
        </div>
      </div>
    </div>
  );
}

/** Người đã biết chữ cái đi thẳng tới bài từ vựng đầu tiên. */
function SkipKana({ n, stations, onSkip }: { n: number; stations: number; onSkip: () => void }) {
  const [asking, setAsking] = useState(false);
  return (
    <section className="panel flex flex-wrap items-center gap-x-4 gap-y-3 px-5 py-4">
      <span lang="ja" aria-hidden="true" className="font-kana text-3xl text-line">あア</span>
      {asking ? (
        <>
          <p className="flex-1 basis-60"><b className="block font-extrabold">Bỏ qua {n} bài chữ cái?</b>{stations} ga đầu được đóng dấu luôn. Bạn vẫn vào học lại được bất cứ lúc nào.</p>
          <div className="flex flex-wrap gap-2"><button type="button" className="btn btn-quiet" autoFocus onClick={() => setAsking(false)}>Học tiếp</button><button type="button" className="btn" onClick={onSkip}>Bỏ qua</button></div>
        </>
      ) : <><p className="flex-1 basis-40"><b className="block font-extrabold">Đã thuộc Hiragana và Katakana?</b>Đi thẳng tới bài từ vựng đầu tiên.</p><button type="button" className="btn btn-quiet" onClick={() => setAsking(true)}>Bỏ qua chữ cái</button></>}
    </section>
  );
}

/** Biển tên ga kiểu Nhật (駅名標). */
function StationSign({ station, prev, next, onPrev, onNext, no, earned }: { station: Station; prev?: Station; next?: Station; onPrev: () => void; onNext: () => void; no: string; earned: boolean }) {
  return (
    <div className="panel relative overflow-hidden text-center">
      <Stamp station={station} earned={earned} className="absolute! top-3 right-3 w-14 text-xs" />
      <div className="px-4 pt-4 pb-3">
        <span className="rounded-lg border-2 border-line px-2 text-sm font-extrabold text-line">{no}</span>
        <h2 className="mt-1"><span lang="ja" className="block text-3xl tracking-wide">{station.kana}</span><span lang="ja" className="text-xl">{station.ja}</span> <span className="text-lg text-muted">{station.vi}</span></h2>
      </div>
      <div className="relative h-4 bg-line"><span className="absolute top-1/2 left-1/2 size-7 -translate-1/2 border-4 border-line bg-card" /></div>
      <div className="flex justify-between px-2 py-1 font-bold">
        {prev ? <button type="button" onClick={onPrev} className="min-h-11 px-2 hover:text-line" aria-label={`Ga trước: ${prev.vi}`}>← <span lang="ja">{prev.ja}</span></button> : <span />}
        {next ? <button type="button" onClick={onNext} className="min-h-11 px-2 hover:text-line" aria-label={`Ga sau: ${next.vi}`}><span lang="ja">{next.ja}</span> →</button> : <span />}
      </div>
    </div>
  );
}
