"use client";
import { useSyncExternalStore } from "react";
import { EMPTY, merge, parse, type Progress } from "./progress";
import { type Card, dayKey, type Grade, grade, newCard } from "./srs";
import type { LevelSlug } from "./types";

export type { Progress } from "./progress";

const KEY = "akito:v1";

let state: Progress = EMPTY;
let loaded = false;
const subs = new Set<() => void>();
let onEdit = () => {};
/** Gọi khi người học đổi tiến độ ở máy này (không gọi khi nhận dữ liệu từ mạng). */
export const watchEdits = (f: () => void) => { onEdit = f; };

export function read(): Progress {
  if (!loaded) {
    loaded = true;
    try { state = parse(localStorage.getItem(KEY)) ?? EMPTY; } catch { /* trình duyệt chặn localStorage */ }
  }
  return state;
}
function emit() { subs.forEach((f) => f()); }
function write(next: Progress) {
  state = next;
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* hết chỗ hoặc bị chặn: vẫn chạy trong phiên này */ }
  emit();
}
export function update(fn: (s: Progress) => Progress) { write(fn(read())); onEdit(); }
/** Gộp bản từ mạng vào máy này. `adopt`: cài đặt lấy theo bản trên mạng. */
export function absorb(remote: Progress, adopt = false) {
  const next = merge(adopt ? { ...read(), set: undefined } : read(), remote);
  if (JSON.stringify(next) !== JSON.stringify(state)) write(next);
}
/** Đóng dấu giờ sửa, để lúc gộp hai máy biết bản nào mới hơn. */
const stamp = (c: Card): Card => ({ ...c, t: Date.now() });
function subscribe(f: () => void) {
  subs.add(f);
  const onStorage = (e: StorageEvent) => { if (e.key === KEY) { state = parse(e.newValue) ?? EMPTY; f(); } };
  window.addEventListener("storage", onStorage);
  return () => { subs.delete(f); window.removeEventListener("storage", onStorage); };
}

export const useProgress = () => useSyncExternalStore(subscribe, read, () => EMPTY);
const never = () => () => {};
/** false khi render ở server và lúc hydrate, để không nháy dữ liệu trống. */
export const useReady = () => useSyncExternalStore(never, () => true, () => false);

export const setLevel = (level: LevelSlug) => update((s) => ({ ...s, level, set: Date.now() }));
export const setGoal = (goal: number) => update((s) => ({ ...s, goal, set: Date.now() }));
export const setFurigana = (furigana: boolean) => update((s) => ({ ...s, furigana, set: Date.now() }));
export const resetAll = () => update(() => EMPTY);
export const exportText = () => JSON.stringify(read());
export function importText(text: string): boolean {
  const x = parse(text);
  if (x) update(() => x);
  return !!x;
}

/** Cộng một lượt trả lời hoặc ôn thẻ vào mục tiêu ngày. */
export function countAnswer() {
  const t = dayKey();
  update((s) => ({ ...s, days: { ...s.days, [t]: (s.days[t] ?? 0) + 1 } }));
}

/** Kết thúc một phần của bài. Trả về true nếu bài vừa hoàn thành. */
export function finishSection(o: {
  lesson: string; level: LevelSlug; section: number; total: number; refs: string[]; missed: Set<string>; right: number; asked: number;
}): boolean {
  let finished = false;
  update((s) => {
    const today = dayKey();
    const srs = { ...s.srs };
    for (const id of o.refs) {
      const old = srs[id];
      if (!old) srs[id] = stamp(newCard(o.level, today));
      else if (o.missed.has(id)) srs[id] = stamp(grade(old, "again", today));
    }
    const part: Record<string, [number, number]> = { ...s.part[o.lesson], [o.section]: [o.right, o.asked] };
    const parts = { ...s.part, [o.lesson]: part };
    const done = { ...s.done };
    if (Object.keys(part).length >= o.total) {
      finished = true;
      let right = 0, asked = 0;
      for (const [r, n] of Object.values(part)) { right += r; asked += n; }
      done[o.lesson] = { at: today, acc: asked ? Math.round((right / asked) * 100) : 100, t: Date.now() };
      delete parts[o.lesson];
    }
    return { ...s, level: o.level, ...(s.level !== o.level && { set: Date.now() }), srs, part: parts, done };
  });
  return finished;
}
/** Đánh dấu các bài đã biết để đi tiếp. Bài đã học thật thì giữ nguyên kết quả. */
export const skipLessons = (ids: string[], level: LevelSlug) =>
  update((s) => ({
    ...s, level, set: Date.now(),
    done: { ...Object.fromEntries(ids.map((id) => [id, { at: dayKey(), acc: 100, t: Date.now(), skip: true as const }])), ...s.done },
    part: Object.fromEntries(Object.entries(s.part).filter(([id]) => !ids.includes(id))),
  }));
export const gradeCard = (id: string, g: Grade) =>
  update((s) => (s.srs[id] ? { ...s, srs: { ...s.srs, [id]: stamp(grade(s.srs[id], g, dayKey())) } } : s));
/** Câu sai khi luyện đề: thêm vào lịch ôn, hoặc kéo về hộp đầu. */
export const missInPractice = (ids: string[], l: LevelSlug) =>
  update((s) => {
    const srs = { ...s.srs };
    for (const id of ids) srs[id] = stamp(srs[id] ? grade(srs[id], "again", dayKey()) : newCard(l, dayKey()));
    return { ...s, srs };
  });
export const dueIds = (s: Progress, today = dayKey()) =>
  Object.keys(s.srs).filter((id) => s.srs[id].due <= today).sort((a, b) => s.srs[a].due.localeCompare(s.srs[b].due));
