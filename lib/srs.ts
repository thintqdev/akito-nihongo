import type { LevelSlug } from "./types";

/** Lịch ôn kiểu hộp Leitner. `b` (hộp) tăng khi nhớ, về 0 khi quên. `t`: lần chấm cuối (ms). */
export type Card = { b: number; due: string; l: LevelSlug; t?: number };
export type Grade = "again" | "hard" | "good";
export const INTERVALS = [1, 3, 7, 14, 30, 60, 120];

export function dayKey(d = new Date()): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
export function addDays(key: string, n: number): string {
  const [y, m, d] = key.split("-").map(Number);
  return dayKey(new Date(y, m - 1, d + n));
}
export function daysBetween(a: string, b: string): number {
  const at = (k: string) => { const [y, m, d] = k.split("-").map(Number); return Date.UTC(y, m - 1, d); };
  return Math.round((at(b) - at(a)) / 86400000);
}

export const newCard = (l: LevelSlug, today: string): Card => ({ b: 0, l, due: addDays(today, INTERVALS[0]) });
export function grade(c: Card, g: Grade, today: string): Card {
  if (g === "again") return { ...c, b: 0, due: addDays(today, 1) };
  const b = g === "good" ? Math.min(c.b + 1, INTERVALS.length - 1) : c.b;
  return { ...c, b, due: addDays(today, g === "good" ? INTERVALS[b] : Math.max(1, Math.round(INTERVALS[b] / 2))) };
}

/** Số ngày học liên tiếp. Hôm nay chưa học thì chuỗi vẫn còn đến hết ngày. */
export function streak(days: Record<string, number>, today: string): number {
  let at = days[today] ? today : addDays(today, -1);
  let n = 0;
  while (days[at]) { n++; at = addDays(at, -1); }
  return n;
}

/** JLPT thường thi vào chủ nhật đầu tiên của tháng 7 và tháng 12. */
export function nextJlpt(today: string): string {
  const y = Number(today.slice(0, 4));
  const firstSunday = (year: number, month: number) => {
    const d = new Date(year, month, 1);
    d.setDate(1 + ((7 - d.getDay()) % 7));
    return dayKey(d);
  };
  return [firstSunday(y, 6), firstSunday(y, 11), firstSunday(y + 1, 6)].find((d) => d > today)!;
}
