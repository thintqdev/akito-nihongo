"use client";
import { ArrowRight, X } from "lucide-react";
import Link from "next/link";
import { type CSSProperties, useEffect, useRef, useState } from "react";
import { LINES, type Line, type Station } from "@/lib/stations";
import { useProgress, useReady } from "@/lib/store";
import type { LevelSlug } from "@/lib/types";
import { EkiStamp } from "./eki-stamp";
import { Daruma, Neko, NekoHead } from "./mascot";

type Spot = { s: Station; k: number; n: number; total: number; earned: boolean; now: boolean; at?: string };

const PRINT: Record<LevelSlug, { base: string; w: number; h: number; d: string }> = {
  // Lá gai 麻の葉, sóng 青海波, lông tên 矢絣: ba hoa văn vải Nhật quen thuộc
  // Vòng tròn đan nhau 七宝
  n5: { base: "#5f7d0e", w: 24, h: 24, d: "M12 0a12 12 0 0 1 0 24a12 12 0 0 1 0-24M0-12a12 12 0 0 1 0 24M24-12a12 12 0 0 0 0 24M0 12a12 12 0 0 1 0 24M24 12a12 12 0 0 0 0 24" },
  // Mai rùa 亀甲
  n4: { base: "#9a4a0c", w: 24, h: 42, d: "M12 0v14L0 21v14l12 7M12 14l12 7v14l-12 7M12 19l7.500 4.500v9L12 37l-7.500-4.500v-9z" },
  n3: { base: "#2b784c", w: 28, h: 48, d: "M14 0v48M0 8l28 32M28 8L0 40M0 8v32M28 8v32M0 8L14 0l14 8M0 40l14 8l14-8M0 24h28M0 8l14 8l14-8M0 40l14-8l14 8" },
  n2: { base: "#1d5fae", w: 32, h: 16, d: "M0 16a16 16 0 0 1 32 0M6 16a10 10 0 0 1 20 0M12 16a4 4 0 0 1 8 0M-16 8a16 16 0 0 1 32 0M16 8a16 16 0 0 1 32 0M-10 8a10 10 0 0 1 20 0M22 8a10 10 0 0 1 20 0" },
  n1: { base: "#a52f5b", w: 24, h: 40, d: "M0 0l12 10L24 0M0 7l12 10L24 7M0 14l12 10l12-10M0 21l12 10l12-10M12 10v30" },
};

function Cover({ line, got, on, onPick }: { line: Line; got: number; on: boolean; onPick: () => void }) {
  const c = PRINT[line.slug];
  return (
    <button type="button" onClick={onPick} aria-pressed={on} aria-label={`Sổ tuyến ${line.name}, ${got}/${line.stations.length} dấu`} className="cover" style={{ background: c.base }}>
      <svg className="absolute inset-0 size-full" aria-hidden="true"><defs><pattern id={`cv-${line.slug}`} width={c.w} height={c.h} patternUnits="userSpaceOnUse"><path d={c.d} fill="none" stroke="#fff" strokeOpacity=".3" strokeWidth="1.500" /></pattern></defs><rect width="100%" height="100%" fill={`url(#cv-${line.slug})`} /></svg>
      <span lang="ja" className="slip">{line.ja}<small>駅印帳</small></span>
      <span className="absolute right-2 bottom-2 rounded-lg bg-[#fffaf0] px-2 text-right max-sm:inset-x-1.5 max-sm:right-1 max-sm:bottom-1 max-sm:left-2.5 max-sm:px-0.5 max-sm:text-center leading-tight font-extrabold text-[#22304f]"><span className="block text-lg">{line.name}</span><span className="block pb-0.5 text-xs">{got}/{line.stations.length}</span></span>
    </button>
  );
}

export function StampBook({ stages }: { stages: string[][][] }) {
  const p = useProgress();
  const ready = useReady();
  const [pick, setPick] = useState<LevelSlug | null>(null);
  const [open, setOpen] = useState<number | null>(null);
  const books = LINES.map((_, i) => stages[i].filter((ids) => ids.every((id) => p.done[id])).length);
  const slug = pick ?? (ready && p.level) ?? "n3";
  const i = Math.max(0, LINES.findIndex((l) => l.slug === slug));
  const line = LINES[i];
  const all = stages[i].flat();
  const done = all.filter((id) => p.done[id]).length;
  const started = done > 0 || all.some((id) => p.part[id]);
  const first = stages[i].findIndex((ids) => !ids.every((id) => p.done[id]));
  const spots: Spot[] = line.stations.map((s, k) => {
    const ids = stages[i][k];
    const n = ids.filter((id) => p.done[id]).length;
    const earned = n === ids.length;
    return { s, k, n, total: ids.length, earned, now: k === first, at: earned ? ids.map((id) => p.done[id].at).sort().at(-1) : undefined };
  });
  const goal = spots[first];
  const eyes = done === all.length ? 2 : started ? 1 : 0;
  const total = books.reduce((a, b) => a + b, 0);
  const cell = (x: Spot) => (
    <li key={x.s.ja}>
      <button type="button" onClick={() => setOpen(x.k)} className="spot">
        <span className="relative block">
          <EkiStamp station={x.s} k={x.k} at={x.at} className={`w-full ${x.earned ? "thunk" : ""}`} style={{ "--d": `${x.k * 55}ms` } as CSSProperties} />
          {x.now && <NekoHead className="absolute -right-1 -bottom-1 w-[42%]" />}
        </span>
        <span className="mt-1 block font-extrabold max-sm:text-sm max-[359px]:text-xs">{x.s.vi}</span>
        {x.earned ? <span className="block text-xs font-bold text-shu">Đã có dấu</span> : (
          <span className="block text-xs text-muted">{x.n}/{x.total} bài{x.n > 0 && <span aria-hidden="true" className="mx-auto mt-1 block h-1.5 w-3/4 overflow-hidden rounded-full bg-edge"><span className="block h-full bg-line" style={{ width: `${(x.n / x.total) * 100}%` }} /></span>}</span>
        )}
      </button>
    </li>
  );

  return (
    <div data-line={line.slug}>
      <div aria-hidden="true" className="tatami fixed inset-0 -z-10" />
      <div className="mb-7 grid items-end gap-6 lg:grid-cols-[1fr_auto]">
        <div>
          <h1 className="text-4xl">Sổ dấu ga</h1>
          <p className="mt-1 max-w-md">Học hết bài của một ga thì được đóng dấu ga đó vào sổ. Bạn có <b className="font-extrabold">{total}/{LINES.reduce((a, l) => a + l.stations.length, 0)}</b> dấu.</p>
          <div className={`mt-4 flex items-end gap-3 ${ready ? "" : "invisible"}`}>
            <Neko mood={eyes === 2 ? "happy" : "hi"} className="w-24 shrink-0 sm:w-28" />
            <p className="mb-5 max-w-64 rounded-2xl rounded-bl-sm bg-card px-4 py-2 leading-snug">{goal ? (started ? <>Còn <b className="font-extrabold">{goal.total - goal.n} bài</b> nữa là có dấu {goal.s.vi}!</> : `Con dấu đầu tiên đang chờ bạn ở ${goal.s.vi}!`) : `Sổ tuyến ${line.name} kín dấu rồi, tuyệt quá!`}</p>
          </div>
        </div>
        <div role="group" aria-label="Chọn sổ" className="grid grid-cols-5 gap-1.5 sm:gap-4">{LINES.map((l, n) => <Cover key={l.slug} line={l} got={books[n]} on={l.slug === line.slug} onPick={() => setPick(l.slug)} />)}</div>
      </div>

      <section key={line.slug} aria-label={`Trang sổ tuyến ${line.name}`} className={`book ${ready ? "" : "invisible"}`} style={{ "--cloth": PRINT[line.slug].base } as CSSProperties}>
        <div className="leaf leaf-l">
          <header className="mb-5 flex items-center justify-between gap-3 border-b-2 border-[#22304f] pb-3">
            <div><h2 className="text-xl leading-tight sm:text-2xl">Tuyến {line.name}</h2><p className="text-sm font-bold text-muted">{line.route}</p></div>
            <p lang="ja" className="text-3xl leading-tight font-extrabold text-line sm:text-4xl">{line.ja}</p>
          </header>
          <ul className="grid grid-cols-3 gap-x-3 gap-y-5 sm:gap-x-5">{spots.slice(0, 6).map(cell)}</ul>
        </div>
        <div className="leaf leaf-r">
          <ul className="grid grid-cols-3 gap-x-3 gap-y-5 sm:gap-x-5">
            {spots.slice(6).map(cell)}
            {/* Daruma lấp phần giấy còn lại của trang cuối */}
            <li className={`relative flex items-center gap-3 rounded-2xl border-2 border-dashed border-edge p-3 ${spots.length % 3 ? "col-span-2" : "col-span-3 sm:gap-5 sm:px-5"}`}>
              <Daruma eyes={eyes} className="w-20 shrink-0 sm:w-24" />
              <p className="text-sm leading-snug"><b className="block text-base font-extrabold">{eyes === 2 ? "Đã toại nguyện!" : "Daruma cầu may"}</b>{eyes === 2 ? `Bạn đã đi hết tuyến ${line.name}, Daruma có đủ hai mắt.` : eyes ? "Đi hết tuyến, Daruma sẽ có mắt thứ hai." : "Học bài đầu tiên để vẽ mắt thứ nhất."}</p>
              {eyes === 2 && <span lang="ja" className="kanso thunk" style={{ "--d": "900ms" } as CSSProperties}>完走</span>}
            </li>
          </ul>
        </div>
      </section>
      {open !== null && <Detail key={open} x={spots[open]} line={line} onClose={() => setOpen(null)} />}
    </div>
  );
}

/** Bấm vào con dấu: xem dấu lớn và đôi dòng về ga. */
function Detail({ x, line, onClose }: { x: Spot; line: Line; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => { const d = ref.current; if (d && !d.open) d.showModal(); }, []);
  return (
    <dialog ref={ref} onClose={onClose} onClick={(e) => { if (e.target === e.currentTarget) e.currentTarget.close(); }} aria-label={`Ga ${x.s.vi}`} className="washi m-auto w-[min(25rem,calc(100vw-1.500rem))] rounded-3xl backdrop:bg-[#10183f]/60">
      <div className="relative grid justify-items-center gap-3 p-6 text-center">
        <button type="button" onClick={() => ref.current?.close()} aria-label="Đóng" className="absolute top-3 right-3 grid size-11 place-items-center rounded-full text-muted hover:text-ink"><X /></button>
        <EkiStamp station={x.s} k={x.k} at={x.at} className={`w-52 ${x.earned ? "thunk" : ""}`} style={{ "--d": "150ms" } as CSSProperties} />
        <div><p lang="ja" className="font-bold text-muted">{x.s.kana}</p><h2 className="text-2xl leading-tight"><span lang="ja">{x.s.ja}</span> {x.s.vi}</h2></div>
        <p>{x.s.note}</p>
        <p className="font-bold text-line">{x.earned ? "Bạn đã học hết bài của ga này." : `Đã học ${x.n}/${x.total} bài, còn ${x.total - x.n} bài nữa là có dấu.`}</p>
        <Link href={`/${line.slug}?ga=${x.k + 1}`} className="btn">Đến ga {x.s.vi}<ArrowRight className="size-5" /></Link>
      </div>
    </dialog>
  );
}
