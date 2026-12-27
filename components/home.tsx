"use client";
import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { addDays, dayKey, daysBetween, nextJlpt, streak } from "@/lib/srs";
import { LINES, lineOf } from "@/lib/stations";
import { dueIds, setLevel, useProgress, useReady } from "@/lib/store";
import type { LessonMeta, LevelSlug } from "@/lib/types";
import { Daruma, Neko } from "./mascot";
import { EkiSign, PlatformScene, skyOfHour, Vending } from "./platform";
import { Poster } from "./poster";
import { Bar } from "./ui";

type L = Pick<LessonMeta, "id" | "no" | "title" | "part" | "counts" | "sections">;
const WEEK = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"];
const fmt = (n: number) => n.toLocaleString("vi-VN");

export function Home({ levels, stages }: { levels: Record<LevelSlug, L[]>; stages: Record<LevelSlug, string[][]> }) {
  const p = useProgress();
  const ready = useReady();
  const level = p.level;
  const line = lineOf(level ?? "n3");
  const next = level ? levels[level].find((l) => !p.done[l.id]) : undefined;
  const doneToday = ready && (p.days[dayKey()] ?? 0) >= p.goal;

  // Ga đang tới: ga chứa bài kế tiếp, hết tuyến thì là ga cuối.
  const at = !level ? 0 : next ? stages[level].findIndex((ids) => ids.includes(next.id)) : line.stations.length - 1;
  const st = line.stations[at];
  // Giờ chỉ biết được ở trình duyệt; bản dựng sẵn dùng trời buổi trưa.
  const hour = ready ? new Date().getHours() : 11;
  const hello = hour >= 4 && hour < 11 ? "おはよう！" : hour >= 11 && hour < 18 ? "こんにちは！" : "こんばんは！";
  const n = p.days[dayKey()] ?? 0;
  const say = !level ? "Mình là Neko-chan, trưởng ga ở đây. Đi cùng mình nhé!" : doneToday ? "Hôm nay bạn đủ mục tiêu rồi, giỏi quá!" : n ? `Còn ${p.goal - n} câu nữa là đủ mục tiêu hôm nay.` : "Tàu sắp chạy rồi, mình lên thôi!";

  return (
    <div data-line={line.slug} className="grid gap-10">
      <section className="hero -mt-4 md:-mt-6">
        {/* Tính theo bề ngang trang, không theo cột nội dung */}
        <PlatformScene level={line.slug} t={skyOfHour(hour)} className="hero-scene" />
        <div className="hero-in relative">
        <div className={`relative grid w-full max-w-md gap-4 ${ready ? "a-rise" : "invisible"}`}>
          {level
            ? <EkiSign {...st} prev={at > 0 ? `← ${line.stations[at - 1].vi}` : "Ga đầu"} next={line.stations[at + 1] ? `${line.stations[at + 1].vi} →` : "Ga cuối"} />
            : <EkiSign ja="日本語" kana="にほんご" vi="Tiếng Nhật" prev="N5, N4" next="N3, N2, N1 →" />}
          <div className="pass">
            <div className="pass-in">
              <p className="grid place-content-center justify-items-center gap-1 bg-line text-on-line"><b className="text-2xl leading-none font-extrabold">{level ? line.name : "JLPT"}</b>{next && <span className="text-center text-xs font-bold">Bài {next.no}</span>}</p>
              <div className="guil min-w-0 p-4 pl-6 sm:p-5 sm:pl-7">
                {!level ? (
                  <>
                    <h1 className="text-2xl leading-snug">Lên tàu học tiếng Nhật cùng Neko‑chan</h1>
                    <p className="mt-1">Mỗi cấp là một tuyến tàu, mỗi bài là một tấm vé.</p>
                    <a href="#tuyen" className="btn mt-3">Chọn tuyến của bạn</a>
                  </>
                ) : next ? (
                  <>
                    <h1 className="text-2xl leading-snug">{next.title} {next.part && <span className="text-muted">{next.part}</span>}</h1>
                    <p className="text-muted">{next.counts.map((c) => `${c.n} ${c.label}`).join(", ")}</p>
                    <Link href={`/lesson/${next.id}`} className="btn mt-3 max-sm:px-4 min-[360px]:whitespace-nowrap">{p.part[next.id] ? `Học tiếp (${Object.keys(p.part[next.id]).length}/${next.sections} phần)` : "Lên tàu"}<ArrowRight className="size-5" /></Link>
                  </>
                ) : (
                  <><h1 className="text-2xl">Bạn đã đi hết tuyến {line.name}!</h1><p className="mt-1">Ôn lại mỗi ngày để không quên, hoặc đi tiếp tuyến khác.</p><Link href="/stamps" className="btn mt-3">Xem sổ dấu</Link></>
                )}
              </div>
            </div>
          </div>
        </div>
        <Vending className="absolute right-0 bottom-5 w-24 max-lg:hidden" />
        <div className="absolute right-0 bottom-3 flex items-end gap-1 max-sm:inset-x-0 max-sm:justify-center sm:flex-col sm:items-center lg:right-28">
          <p className={`bubble max-w-52 rounded-2xl bg-card px-4 py-2 text-sm leading-snug max-sm:order-2 max-sm:mb-16 ${ready ? "" : "invisible"}`}><b lang="ja" className="block text-base font-extrabold text-line">{hello}</b>{say}</p>
          <Neko mood={doneToday ? "happy" : "hi"} className="w-32 shrink-0 sm:w-56" />
        </div>
        </div>
      </section>

      {ready && level && <Today levelLeft={levels[level].filter((l) => !p.done[l.id]).length} name={line.name} />}

      <section id="tuyen" className="scroll-mt-20">
        <h2 className="mb-4 text-2xl">{level ? "Các tuyến" : "Chọn tuyến của bạn"}</h2>
        <div className="grid gap-5 sm:grid-cols-2">
          {LINES.map((x, i) => {
            const ls = levels[x.slug];
            const done = ls.filter((l) => p.done[l.id]).length;
            const sum = (label: string) => ls.reduce((a, l) => a + (l.counts.find((c) => c.label === label)?.n ?? 0), 0);
            return (
              <Link key={x.slug} href={`/${x.slug}`} onClick={() => { if (!level) setLevel(x.slug); }} data-line={x.slug} className={`poster group flex flex-col sm:last:col-span-2 sm:last:flex-row ${level === x.slug ? "border-line" : "border-edge"}`}>
                <Poster level={x.slug} ja={x.ja} className={`h-48 sm:h-64 md:h-60 lg:h-72 ${i === LINES.length - 1 ? "sm:w-1/2 sm:shrink-0" : ""}`} />
                <div className="flex flex-1 flex-col p-5">
                  <h3 className="flex items-center gap-3"><span className="rounded-xl bg-line px-3 py-1 text-2xl leading-tight font-extrabold text-on-line">{x.name}</span><span className="text-base leading-tight">{x.route}</span></h3>
                  <p className="mt-3">{x.blurb}</p>
                  <p className="mt-1 mb-4 text-sm text-muted">{fmt(sum("từ"))} từ, {fmt(sum("kanji"))} kanji, {sum("ngữ pháp")} mẫu ngữ pháp</p>
                  {/* Sơ đồ ga thu nhỏ */}
                  <div className="relative mt-auto flex justify-between" aria-hidden="true">
                    <span className="absolute inset-x-1 top-1/2 h-1 -translate-y-1/2 rounded-full bg-line" />
                    {x.stations.map((s, i) => <span key={s.ja} className={`relative size-3.5 rounded-full border-[3px] border-line ${stages[x.slug][i].every((id) => p.done[id]) ? "bg-line" : "bg-card"}`} />)}
                  </div>
                  <p className="mt-3 flex items-center justify-between font-extrabold text-line"><span>{done ? `Đã xong ${done}/${ls.length} bài` : `${ls.length} bài, ${x.stations.length} ga`}</span><ArrowRight className="size-5 transition-transform group-hover:translate-x-1" /></p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}

function Today({ levelLeft, name }: { levelLeft: number; name: string }) {
  const p = useProgress();
  const today = dayKey();
  const n = p.days[today] ?? 0;
  const due = dueIds(p, today).length;
  const run = streak(p.days, today);
  const exam = nextJlpt(today);
  const left = daysBetween(today, exam);
  const pace = levelLeft / Math.max(1, left);
  return (
    <section aria-label="Hôm nay" className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
      {/* Thẻ điểm danh, mỗi ngày đủ mục tiêu được đóng một dấu */}
      <div className="panel guil flex flex-col p-5 md:max-lg:col-span-2">
        <h2 className="flex items-baseline justify-between text-lg">Hôm nay{run > 0 && <span className="text-sm font-bold text-shu">Chuỗi {run} ngày</span>}</h2>
        <p className="mb-2"><b className="text-4xl font-extrabold">{n}</b>/{p.goal} câu</p>
        <Bar value={n} max={p.goal} label="Mục tiêu hôm nay" />
        <ul className="mt-auto flex justify-between pt-4 text-center text-xs font-bold text-muted">
          {Array.from({ length: 7 }, (_, i) => addDays(today, i - 6)).map((d, i) => {
            const [y, m, dd] = d.split("-").map(Number);
            const did = p.days[d] ?? 0;
            return <li key={d} title={`${dd}/${m}: ${did} câu`}><span className={`mb-1 grid size-9 place-items-center rounded-full border-2 bg-card ${did >= p.goal ? "border-shu bg-shu text-base text-card" : did ? "border-shu text-shu" : "border-dashed border-edge"}`} style={{ rotate: `${((i * 7) % 5) * 5 - 10}deg` }}>{did >= p.goal ? <span lang="ja" className="font-extrabold">済</span> : did ? "•" : ""}</span>{WEEK[new Date(y, m - 1, dd).getDay()]}</li>;
          })}
        </ul>
      </div>
      <div className="flash" data-left={Math.min(2, Math.max(0, due - 1))} style={{ marginTop: 0 }}>
        <div className="flash-card flex h-full flex-col p-5">
          <h2 className="text-lg">Ôn tập</h2>
          {due ? <p className="mb-4"><b className="text-4xl font-extrabold">{due}</b> thẻ đến hạn</p> : (
            <div className="flex flex-1 items-center gap-3"><Neko mood="sleep" className="w-24 shrink-0" /><p>{Object.keys(p.srs).length ? "Không có thẻ nào đến hạn. Học bài mới nhé!" : "Học xong bài đầu tiên, mình sẽ xếp lịch ôn cho bạn."}</p></div>
          )}
          {due > 0 && <Link href="/review" className="btn mt-auto">Ôn ngay</Link>}
        </div>
      </div>
      <div className="board flex flex-col !pb-4 !text-left">
        <h2 className="flex justify-between gap-2 border-b border-[#ffffff22] pb-2 text-base font-bold text-[#c9d3f2]"><span>Kỳ thi JLPT tới</span><span>{exam.split("-").reverse().map(Number).join("/")}</span></h2>
        <div className="flex flex-1 items-center justify-between gap-3 py-2"><p className="board-text"><b className="text-5xl leading-none font-extrabold">{left}</b> ngày nữa</p><Daruma eyes={levelLeft ? 1 : 2} className="w-20 shrink-0" /></div>
        <p className="text-sm text-[#c9d3f2]">Ngày thi là dự kiến. {levelLeft === 0 ? `Bạn đã học hết bài ${name}.` : `Còn ${levelLeft} bài ${name}, ${pace <= 1 ? `học ${Math.ceil(levelLeft / Math.max(1, left / 7))} bài mỗi tuần là kịp.` : `cần khoảng ${Math.ceil(pace)} bài mỗi ngày để kịp.`}`}</p>
      </div>
    </section>
  );
}
