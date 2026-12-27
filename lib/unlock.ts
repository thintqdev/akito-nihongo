import type { Progress } from "./store";

/** Tỉ lệ cần hoàn tất ở bài trước hoặc ga trước để mở phần tiếp theo. */
export const PASS = 0.75;
/** Số phần cần xong trong một bài (làm tròn lên). */
export const needParts = (total: number) => Math.ceil(total * PASS);
/** Số bài cần xong trong một ga (làm tròn xuống: ga 10 bài cần 7). */
export const needLessons = (total: number) => Math.floor(total * PASS);

type P = Pick<Progress, "done" | "part">;
type Lesson = { id: string; sections: number };

const touched = (p: P, id: string) => !!p.done[id] || Object.keys(p.part[id] ?? {}).length > 0;
export const countDone = (p: P, ids: string[]) => ids.filter((id) => p.done[id]).length;

/** Trong cùng một ga, bài mở khi bài trước đã xong ít nhất 75% số phần. Bài đã học từ trước thì luôn mở. */
export const lessonOpen = (p: P, id: string, prev: Lesson | null | undefined) =>
  !prev || touched(p, id) || !!p.done[prev.id] || Object.keys(p.part[prev.id] ?? {}).length >= needParts(prev.sections);

/** Ga mở khi ga trước đã xong đủ số bài. Ga đầu tuyến và ga đã học dở từ trước thì luôn mở. */
export const stationOpen = (p: P, ids: string[], prevIds: string[]) =>
  countDone(p, prevIds) >= needLessons(prevIds.length) || ids.some((id) => touched(p, id));
