"use client";
import { Volume2 } from "lucide-react";
import type { ReactNode } from "react";
import { speak, useJaVoice } from "@/lib/client";
import { useProgress } from "@/lib/store";
import type { RubySegment } from "@/lib/types";
import { Neko, type Mood } from "./mascot";

/** Chữ Nhật kèm furigana. `always`: bỏ qua lựa chọn ẩn furigana trong cài đặt. */
export function Ruby({ s, always }: { s: RubySegment[]; always?: boolean }) {
  const show = useProgress().furigana || always;
  return (
    <span lang="ja">
      {s.map((x, i) => (x.furigana && show ? <ruby key={i}>{x.text}<rt>{x.furigana}</rt></ruby> : x.text))}
    </span>
  );
}

export function Speak({ text, label = "Nghe", big }: { text: string; label?: string; big?: boolean }) {
  if (!useJaVoice()) return null;
  return (
    <button type="button" onClick={(e) => { e.stopPropagation(); speak(text); }} aria-label={`${label}: ${text}`} className={`grid shrink-0 place-items-center rounded-full bg-line-soft text-line ${big ? "size-14" : "size-11"}`}>
      <Volume2 className={big ? "size-7" : "size-5"} />
    </button>
  );
}

export function Bar({ value, max, label }: { value: number; max: number; label: string }) {
  const pct = max ? Math.min(100, (value / max) * 100) : 0;
  return (
    <div role="progressbar" aria-label={label} aria-valuenow={value} aria-valuemin={0} aria-valuemax={max} className="h-3 w-full overflow-hidden rounded-full bg-edge">
      <div className="h-full rounded-full bg-line transition-[width] duration-300" style={{ width: `${pct}%` }} />
    </div>
  );
}

export function Empty({ mood, title, children }: { mood: Mood; title: string; children?: ReactNode }) {
  return (
    <div className="grid justify-items-center gap-3 px-4 py-12 text-center">
      <Neko mood={mood} className="w-36" />
      <h2 className="text-xl">{title}</h2>
      {children}
    </div>
  );
}
