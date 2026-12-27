import assert from "node:assert/strict";
import { test } from "node:test";
import { getLesson, LEVEL_SLUGS, levelStages } from "../lib/data";
import { lessonOpen, needLessons, needParts, stationOpen } from "../lib/unlock";

const d = { at: "2026-12-27", acc: 50 };
const ids = (n: number, k = "a") => Array.from({ length: n }, (_, i) => k + i);
const done = (xs: string[]) => Object.fromEntries(xs.map((x) => [x, d]));

test("bài mở khi bài trước xong 75% số phần", () => {
  const prev = { id: "a", sections: 6 };
  const part = (n: number) => ({ done: {}, part: { a: Object.fromEntries(ids(n).map((x) => [x, [1, 1] as [number, number]])) } });
  assert.equal(lessonOpen({ done: {}, part: {} }, "b", null), true);
  assert.equal(lessonOpen({ done: {}, part: {} }, "b", prev), false);
  assert.equal(lessonOpen(part(4), "b", prev), false);
  assert.equal(lessonOpen(part(5), "b", prev), true);
  assert.equal(lessonOpen({ done: done(["a"]), part: {} }, "b", prev), true);
  assert.equal(lessonOpen({ done: done(["b"]), part: {} }, "b", prev), true);
});

test("ga mở khi ga trước xong 7/10 bài", () => {
  assert.deepEqual([9, 10, 11].map(needLessons), [6, 7, 8]);
  assert.equal(needParts(6), 5);
  const open = (n: number) => stationOpen({ done: done(ids(n)), part: {} }, ["b0"], ids(10));
  assert.equal(open(6), false);
  assert.equal(open(7), true);
  assert.equal(stationOpen({ done: {}, part: {} }, ["a0"], []), true);
  assert.equal(stationOpen({ done: done(["b0"]), part: {} }, ["b0"], ids(10)), true);
});

test("bài đầu mỗi ga chỉ phụ thuộc ga trước, đầu mỗi tuyến luôn mở", () => {
  for (const slug of LEVEL_SLUGS) levelStages(slug).forEach((st, i, all) => {
    const l = getLesson(st.lessons[0].id);
    assert.equal(l.prev, null);
    assert.deepEqual(l.prevStageIds, i ? all[i - 1].lessons.map((x) => x.id) : []);
    assert.equal(getLesson(st.lessons[1].id).prev!.id, l.id);
  });
});
