import assert from "node:assert/strict";
import { test } from "node:test";
import { DELETE, POST } from "../app/api/sync/route";
import { clean, EMPTY, merge, type Progress } from "../lib/progress";
import { makeCode, readCode, showCode } from "../lib/sync-code";

const mk = (x: Partial<Progress>): Progress => ({ ...EMPTY, ...x });
const phone = mk({ level: "n2", goal: 60, set: 50, done: { l1: { at: "2026-12-01", acc: 80, t: 10 } }, part: { l2: { 0: [3, 4] } }, srs: { a: { b: 2, due: "2026-12-20", l: "n3", t: 9 }, b: { b: 0, due: "2026-12-02", l: "n3" } }, days: { "2026-12-01": 5 } });
const laptop = mk({ level: "n3", set: 40, done: { l2: { at: "2026-12-02", acc: 90, t: 20 } }, part: { l1: { 0: [1, 4] }, l3: { 1: [2, 2] } }, srs: { a: { b: 0, due: "2026-12-03", l: "n3", t: 12 } }, days: { "2026-12-01": 8, "2026-12-02": 1 } });
const third = mk({ done: { l1: { at: "2026-12-05", acc: 70, t: 30 } }, part: { l1: { 1: [4, 4] }, l3: { 0: [1, 2] } }, srs: { b: { b: 1, due: "2026-12-09", l: "n3" } } });

test("gộp hai máy: giữ mọi bài, thẻ chấm sau thắng, bỏ phần học dở đã cũ", () => {
  const m = merge(phone, laptop);
  assert.deepEqual(Object.keys(m.done).sort(), ["l1", "l2"]);
  assert.deepEqual(m.part, { l3: { 1: [2, 2] } });
  assert.equal(m.srs.a.b, 0);
  assert.ok(m.srs.b);
  assert.deepEqual(m.days, { "2026-12-01": 8, "2026-12-02": 1 });
  assert.equal(m.level, "n2");
  assert.equal(m.goal, 60);
});
test("gộp theo thứ tự nào, bao nhiêu lần cũng ra cùng kết quả", () => {
  const all = merge(merge(phone, laptop), third);
  for (const [a, b, c] of [[phone, third, laptop], [laptop, phone, third], [third, laptop, phone]]) {
    assert.deepEqual(merge(merge(a, b), c), all);
    assert.deepEqual(merge(a, merge(b, c)), all);
  }
  assert.deepEqual(merge(all, all), all);
  assert.deepEqual(merge(all, phone), all);
  assert.deepEqual(merge(EMPTY, all), all);
});
test("lọc dữ liệu hỏng", () => {
  assert.equal(clean({ v: 2 }), null);
  const x = clean({ v: 1, srs: { a: null, b: { b: 99, due: "x", l: "n3" }, c: { b: 1, due: "2026-01-01", l: "n3" } }, done: { l: 5 }, part: [], days: { x: 1 } })!;
  assert.deepEqual([Object.keys(x.srs), x.done, x.part, x.days], [["c"], {}, {}, {}]);
});
test("mã đồng bộ: đọc được kiểu gõ tay và liên kết", () => {
  const c = makeCode();
  assert.equal(readCode(c), c);
  assert.equal(readCode(` ${showCode(c).toLowerCase()} `), c);
  assert.equal(readCode(`https://x.vercel.app/settings#sync=${c}`), c);
  assert.equal(readCode("OIL0-0000-0000-0000"), "0110000000000000");
  assert.equal(readCode("abc"), null);
});

const send = async (fn: typeof POST, body: unknown) => { const r = await fn(new Request("http://x/api/sync", { method: "POST", body: JSON.stringify(body) })); return { status: r.status, ...(await r.json()) }; };
test("API: tạo mã, máy hai nối vào, xóa thì mã hết dùng được", async () => {
  const made = await send(POST, { data: phone });
  assert.equal(made.status, 200);
  const two = await send(POST, { code: showCode(made.code), data: laptop });
  assert.deepEqual(two.data, merge(phone, laptop));
  assert.deepEqual((await send(POST, { code: made.code, data: phone })).data, two.data);
  assert.equal((await send(POST, { code: makeCode(), data: phone })).status, 404);
  assert.equal((await send(POST, { code: "sai", data: phone })).status, 400);
  assert.equal((await send(POST, { code: made.code, data: null })).status, 400);
  assert.equal((await send(DELETE, { code: made.code })).status, 200);
  assert.equal((await send(POST, { code: made.code, data: phone })).status, 404);
});
