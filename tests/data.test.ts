import assert from "node:assert/strict";
import { test } from "node:test";
import { readFileSync } from "node:fs";
import { allLessonIds, conjFile, dictFile, extraFile, getLesson, LEVEL_SLUGS, levelLessons, levelStages, quizFile } from "../lib/data";
import { lineOf } from "../lib/stations";
import { addDays, dayKey, daysBetween, grade, newCard, nextJlpt, streak } from "../lib/srs";

const lessons = allLessonIds().map(getLesson);

test("507 bài đều có phần học, mỗi phần có câu hỏi hợp lệ", () => {
  assert.equal(lessons.length, 318 + 44 + 87 + 58);
  for (const l of lessons) {
    assert.equal(l.sectionList.length, l.sections);
    assert.ok(l.sections > 0, l.id);
    for (const s of l.sectionList) {
      assert.ok(s.items.length || s.dialogue, `${l.id} ${s.title}`);
      assert.ok(s.questions.length, `${l.id} ${s.title} không có câu hỏi`);
      for (const q of s.questions) {
        assert.ok(q.options.length >= 2 && q.answer >= 0 && q.answer < q.options.length, q.id);
        assert.equal(new Set(q.options).size, q.options.length, `${q.id} trùng phương án: ${q.options}`);
        assert.ok(q.options.every(Boolean), q.id);
      }
    }
  }
});

test("mọi mục trong bài đều có câu hỏi và nằm trong tệp tra cứu của cấp", () => {
  const dict = new Map(LEVEL_SLUGS.map((s) => [s, new Set(Object.values(dictFile(s)).flat().map((x) => x.id))]));
  for (const l of lessons) for (const s of l.sectionList) {
    const asked = new Set(s.questions.map((q) => q.ref));
    for (const it of s.items) {
      if (it.t !== "grammar") assert.ok(asked.has(it.id), `${l.id} ${it.id}`);
      assert.ok(dict.get(l.level)!.has(it.id), it.id);
    }
  }
});

test("đáp án đúng khớp với dữ liệu gốc", () => {
  for (const l of lessons) for (const s of l.sectionList) for (const q of s.questions) {
    const it = s.items.find((x) => x.id === q.ref);
    const a = q.options[q.answer];
    if (it?.t === "word") assert.ok([it.vi, it.word, it.reading].includes(a), `${q.id} ${a}`);
    if (it?.t === "kana") assert.ok([it.char, it.romaji, it.ex?.romaji].includes(a), `${q.id} ${a}`);
    if (it?.t === "counter") assert.equal(a, it.rows.find((r) => r.w === q.prompt)!.r);
    if (it?.t === "rule") assert.equal(a, it.examples.find((e) => e.word === q.prompt)!.romaji);
    if (it?.t === "idiom") assert.equal(a, it.vi);
    if (it?.t === "phrase") assert.equal(a, it.ja);
    if (it?.t === "keigo") {
      const want = q.id.endsWith("respectful") ? it.respectful : it.humble;
      assert.equal(q.options.filter((o) => want.includes(o)).length, 1, q.id);
      assert.ok(want.includes(a));
    }
  }
});

test("mỗi ga có bài, tổng số bài khớp, tên bài không còn hậu tố cấp độ", () => {
  for (const slug of LEVEL_SLUGS) {
    const stages = levelStages(slug);
    assert.equal(stages.length, lineOf(slug).stations.length);
    assert.equal(stages.flatMap((s) => s.lessons).length, levelLessons(slug).length);
    for (const l of levelLessons(slug)) if (l.kind === "lesson") assert.doesNotMatch(l.title, /N[1-5]|\(/);
    assert.equal(new Set(levelLessons(slug).map((l) => l.title + l.part)).size, levelLessons(slug).length);
  }
});

test("câu luyện đề trỏ về mục có trong tệp tra cứu để ôn lại được", () => {
  for (const slug of LEVEL_SLUGS) {
    const ids = new Set(Object.values(dictFile(slug)).flat().map((x) => x.id));
    for (const k of ["vocab", "reading", "kanji", "grammar", ...(slug === "n5" ? ["kana" as const] : [])] as const) for (const q of quizFile(slug, k)) assert.ok(ids.has(q.ref), `${slug} ${q.id} ${q.ref}`);
    assert.ok(Object.keys(conjFile(slug)).length > 0);
  }
});

test("lịch ôn, chuỗi ngày và ngày thi", () => {
  const t = "2026-12-27";
  const c = newCard("n3", t);
  assert.equal(c.due, "2026-12-28");
  const g = grade(c, "good", t);
  assert.deepEqual([g.b, g.due], [1, "2026-12-30"]);
  assert.deepEqual(grade(g, "again", t), { b: 0, due: "2026-12-28", l: "n3" });
  assert.equal(grade(c, "hard", t).due, "2026-12-28");
  assert.equal(addDays("2026-12-31", 1), "2027-01-01");
  assert.equal(daysBetween("2026-12-27", "2027-07-04"), 189);
  assert.equal(streak({ "2026-12-26": 3, "2026-12-25": 1 }, t), 2);
  assert.equal(streak({ "2026-12-25": 1 }, t), 0);
  assert.equal(nextJlpt(t), "2027-07-04");
  assert.equal(nextJlpt("2027-07-04"), "2027-12-05");
  assert.match(dayKey(), /^\d{4}-\d\d-\d\d$/);
});

test("phần bổ sung N2: đủ 986 từ, không dạy trùng, ga cũ giữ nguyên", () => {
  const all = dictFile("n2").words;
  const added = all.filter((w) => w.draft);
  const variants = extraFile("n2");
  assert.equal(added.length + variants.length, 986);
  assert.ok(variants.every((v) => v.vi && v.sameAs));
  const old = new Set(LEVEL_SLUGS.filter((s) => s !== "n5" && s !== "n4").flatMap((s) => dictFile(s).words).filter((w) => !w.draft).map((w) => w.word));
  assert.deepEqual(added.filter((w) => old.has(w.word)).map((w) => w.word), []);
  assert.equal(new Set(added.map((w) => w.word)).size, added.length);
  for (const w of added) {
    assert.equal(w.ruby.map((r) => r.text).join(""), w.word);
    assert.equal(w.ruby.map((r) => r.furigana ?? r.text).join(""), w.reading);
  }
  const stages = levelStages("n2").map((s) => s.lessons);
  assert.deepEqual(stages.slice(0, 8).map((s) => s.length), [10, 10, 10, 10, 10, 9, 9, 9]);
  assert.equal(stages[7].at(-1)!.id, "l197");
  assert.ok(stages.slice(8).flat().every((l) => l.id.startsWith("m")));
});

test("câu ví dụ viết thêm: furigana khớp câu, mọi từ N2 đều có câu", () => {
  const list = JSON.parse(readFileSync("japanese-data/supplement/examples.json", "utf8")) as {
    id: string; wordId: string; japanese: string; reading: string; furigana: { text: string; furigana?: string }[]; meaningVi: string;
  }[];
  const n2 = new Map(dictFile("n2").words.map((w) => [w.id, w]));
  assert.equal(new Set(list.map((e) => e.wordId)).size, list.length);
  for (const e of list) {
    assert.equal(e.furigana.map((r) => r.text).join(""), e.japanese, e.id);
    assert.equal(e.furigana.map((r) => r.furigana ?? r.text).join(""), e.reading, e.id);
    for (const r of e.furigana) if (/[一-龯々]/.test(r.text)) assert.ok(r.furigana, `${e.id} ${r.text} thiếu furigana`);
    assert.ok(e.meaningVi, e.id);
    // Từ phải có mặt trong câu với đúng cách đọc; động từ và tính từ đuôi い được chia nên chỉ so phần gốc.
    const w = n2.get(e.wordId)!;
    const cut = w.word.endsWith("する") ? 2 : w.pos === "verb" || w.pos === "adj-i" || w.word === "気を付ける" ? 1 : 0;
    const stem = (s: string) => s.replace("〜", "").slice(0, cut ? -cut : undefined);
    assert.ok(e.japanese.includes(stem(w.word)) && e.reading.includes(stem(w.reading)), `${e.id} không dùng ${w.word}`);
    assert.equal(w.ex?.ja, e.japanese);
  }
  assert.deepEqual([...n2.values()].filter((w) => !w.ex).map((w) => w.word), []);
});

test("đính chính 不定 (ふてい) và 真逆 (まぎゃく), cả trên thẻ lẫn trong câu hỏi", () => {
  for (const [id, reading] of [["v2542", "ふてい"], ["v2924", "まぎゃく"]]) {
    assert.equal(dictFile("n2").words.find((w) => w.id === id)!.reading, reading);
    const q = quizFile("n2", "reading").find((x) => x.ref === id)!;
    assert.equal(q.options[q.answer], reading);
  }
});
