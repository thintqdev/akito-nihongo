import type { Card } from "./srs";
import type { LevelSlug } from "./types";

type Part = Record<string, [number, number]>;
/** `t`: lúc hoàn thành (ms), để khi gộp hai máy biết bản nào mới hơn. */
export type Done = { at: string; acc: number; t?: number; /** Bỏ qua vì đã biết, không phải học xong. */ skip?: true };
export type Progress = {
  v: 1;
  level: LevelSlug | null;
  goal: number;
  furigana: boolean;
  /** Lần cuối đổi cấp độ, mục tiêu hoặc furigana (ms). */
  set?: number;
  /** Bài đã hoàn thành: ngày và tỉ lệ đúng (0–100) của lần gần nhất. */
  done: Record<string, Done>;
  /** Bài đang học dở: phần nào đã xong, kèm số câu đúng và tổng số câu. */
  part: Record<string, Part>;
  srs: Record<string, Card>;
  days: Record<string, number>;
};
export const EMPTY: Progress = { v: 1, level: null, goal: 30, furigana: true, done: {}, part: {}, srs: {}, days: {} };

const LEVELS = ["n5", "n4", "n3", "n2", "n1"];
const num = (x: unknown): x is number => typeof x === "number" && Number.isFinite(x);
const day = (x: unknown) => typeof x === "string" && /^\d{4}-\d\d-\d\d$/.test(x);
const isObj = (o: unknown): o is Record<string, unknown> => !!o && typeof o === "object" && !Array.isArray(o);
/** Giữ lại các mục hợp lệ: dữ liệu có thể đến từ tệp sao lưu hoặc từ mạng. */
const keep = (o: unknown, ok: (v: unknown, k: string) => boolean) => (isObj(o) ? Object.fromEntries(Object.entries(o).filter(([k, v]) => ok(v, k))) : {});
const isPair = (v: unknown) => Array.isArray(v) && v.length === 2 && v.every(num);
const stampOk = (t: unknown) => t === undefined || num(t);

export function clean(x: unknown): Progress | null {
  if (!isObj(x) || x.v !== 1) return null;
  return {
    v: 1,
    level: LEVELS.includes(x.level as string) ? (x.level as LevelSlug) : null,
    goal: Number(x.goal) || EMPTY.goal,
    furigana: x.furigana !== false,
    ...(num(x.set) && { set: x.set }),
    done: keep(x.done, (v) => isObj(v) && day(v.at) && num(v.acc) && stampOk(v.t)),
    part: keep(x.part, (v) => isObj(v) && Object.values(v).every(isPair)),
    srs: keep(x.srs, (v) => isObj(v) && num(v.b) && v.b >= 0 && v.b <= 6 && day(v.due) && LEVELS.includes(v.l as string) && stampOk(v.t)),
    days: keep(x.days, (v, k) => day(k) && num(v)),
  } as Progress;
}
export function parse(raw: string | null): Progress | null {
  if (!raw) return null;
  try { return clean(JSON.parse(raw)); } catch { return null; }
}

/** So sánh lần lượt từng tiêu chí; > 0 nếu a đứng trên b. */
function cmp(...pairs: [string | number, string | number][]) {
  for (const [a, b] of pairs) if (a !== b) return a > b ? 1 : -1;
  return 0;
}
function join<T>(a: Record<string, T>, b: Record<string, T>, pick: (x: T, y: T) => T): Record<string, T> {
  const out = { ...a };
  for (const k of Object.keys(b)) out[k] = Object.hasOwn(a, k) ? pick(a[k], b[k]) : b[k];
  return out;
}
const byCard = (x: Card, y: Card) => cmp([x.t ?? 0, y.t ?? 0], [x.due, y.due], [x.b, y.b], [x.l, y.l]);
const byDone = (x: Done, y: Done) => cmp([x.t ?? 0, y.t ?? 0], [x.at, y.at], [x.acc, y.acc]);
const bySettings = (x: Progress, y: Progress) => cmp([x.set ?? 0, y.set ?? 0], [x.level ?? "", y.level ?? ""], [x.goal, y.goal], [Number(x.furigana), Number(y.furigana)]);

/**
 * Gộp tiến độ của hai máy. Gộp theo thứ tự nào, bao nhiêu lần cũng ra cùng kết quả,
 * nên hai máy đồng bộ cùng lúc hay mất mạng giữa chừng đều không mất bài.
 */
export function merge(a: Progress, b: Progress): Progress {
  const part: Progress["part"] = {};
  for (const id of new Set([...Object.keys(a.part), ...Object.keys(b.part)])) {
    const x = a.done[id], y = b.done[id];
    // Máy nào hoàn thành bài sau thì phần học dở của máy kia đã cũ.
    const c = x && y ? byDone(x, y) : x ? 1 : y ? -1 : 0;
    const p = c > 0 ? a.part[id] : c < 0 ? b.part[id] : join(a.part[id] ?? {}, b.part[id] ?? {}, (m, n) => (cmp([m[1], n[1]], [m[0], n[0]]) >= 0 ? m : n));
    if (p) part[id] = p;
  }
  const { level, goal, furigana, set } = bySettings(a, b) >= 0 ? a : b;
  return {
    v: 1, level, goal, furigana, ...(set !== undefined && { set }),
    done: join(a.done, b.done, (x, y) => (byDone(x, y) >= 0 ? x : y)),
    part,
    srs: join(a.srs, b.srs, (x, y) => (byCard(x, y) >= 0 ? x : y)),
    days: join(a.days, b.days, Math.max),
  };
}
