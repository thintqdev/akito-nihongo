import { ArrowRight, ChevronRight, Lock } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import type { Station } from "@/lib/stations";
import type { LessonMeta } from "@/lib/types";
import { Neko } from "./mascot";
import { Art } from "./ride";

const Stub = ({ no }: { no: number }) => <span className="ticket-stub"><span className="text-xs font-bold">Bài</span><span className="text-2xl leading-none font-extrabold">{no}</span></span>;
function Name({ l, children }: { l: LessonMeta; children?: ReactNode }) {
  return (
    <>
      <span className="block text-lg leading-snug font-extrabold">{l.title}{l.part && <span className="opacity-70"> {l.part}</span>}</span>
      <span className="block text-sm opacity-85">{children ?? l.counts.map((c) => `${c.n} ${c.label}`).join(", ")}</span>
    </>
  );
}

export function Ticket({ lesson: l, station, k, n, isNext, locked, hint, acc, skipped, part }: {
  lesson: LessonMeta; station: Station; /** Thứ tự của bài trong ga, và tổng số bài của ga. */ k: number; n: number;
  isNext: boolean; locked: boolean; hint?: string; acc?: number; /** Bỏ qua vì đã biết. */ skipped?: boolean; part: number;
}) {
  if (locked) return (
    <div className="ticket-wrap ticket-locked">
      <span className="ticket">
        <Stub no={l.no} />
        <span className="min-w-0 self-center px-4 py-3 text-muted"><Name l={l}>{hint}</Name></span>
        <span className="grid w-16 place-items-center self-center text-muted"><Lock className="size-5" role="img" aria-label="Chưa mở" /></span>
      </span>
    </div>
  );
  if (isNext) return (
    <Link href={`/lesson/${l.id}`} className="ticket-wrap ticket-next">
      <span className="ticket">
        <Stub no={l.no} />
        <span className="relative min-w-0 self-center py-4 pr-2 pl-4">
          <span className="flex items-center gap-2 text-sm font-bold"><span lang="ja">{l.ja || "乗車券"}</span></span>
          <Name l={l} />
          {part > 0 && <span className="mt-2 flex max-w-52 gap-1" role="img" aria-label={`Đã xong ${part}/${l.sections} phần`}>{Array.from({ length: l.sections }, (_, i) => <span key={i} className={`h-2 flex-1 rounded-full bg-current ${i < part ? "" : "opacity-30"}`} />)}</span>}
          <span className="tk-go">{part ? "Học tiếp" : "Lên tàu"}<ArrowRight className="size-4" strokeWidth={3} /></span>
        </span>
        <span className="relative w-28 sm:w-40"><Neko mood="hi" className="absolute right-1 -bottom-5 w-28 sm:right-4 sm:w-36" /></span>
      </span>
    </Link>
  );
  if (acc === undefined) return (
    <Link href={`/lesson/${l.id}`} className="ticket-wrap">
      <span className="ticket">
        <Stub no={l.no} />
        <span className="min-w-0 self-center px-4 py-3"><Name l={l}>{skipped ? "Đã bỏ qua, chạm để học lại" : undefined}</Name></span>
        <span className="grid w-16 place-items-center self-center"><ChevronRight className="text-muted" /></span>
      </span>
    </Link>
  );
  return (
    <Link href={`/lesson/${l.id}`} className={`ticket-wrap ticket-done ${acc === 100 ? "ticket-gold" : ""}`}>
      <span className="ticket">
        <Art id={l.id} level={l.level} t={n > 1 ? k / (n - 1) : 0} station={station} className="tk-art" />
        <Stub no={l.no} />
        <span className="relative min-w-0 self-center px-4 py-3">
          <span lang="ja" className="block text-sm font-bold text-line">{l.ja}</span>
          <Name l={l} />
        </span>
        <span className="relative grid w-20 place-items-center self-center sm:w-32">
          <span className="tk-seal" style={{ animationDelay: `${k * 70}ms` }}><span lang="ja" className="text-2xl leading-none font-extrabold">{acc === 100 ? "満点" : "済"}</span><span className="text-sm leading-none font-extrabold">{acc}%</span></span>
        </span>
      </span>
    </Link>
  );
}
