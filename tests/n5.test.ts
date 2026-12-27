import assert from "node:assert/strict";
import { test } from "node:test";
import { readFileSync } from "node:fs";
import { getLesson, levelStages } from "../lib/data";
import { clean, EMPTY, merge } from "../lib/progress";
import { lineOf } from "../lib/stations";
import { judge, type Pt, resample } from "../lib/strokes";
import type * as N5 from "../japanese-data/n5/types";

const read = <T,>(f: string) => JSON.parse(readFileSync(`japanese-data/n5/${f}.json`, "utf8")) as T;
const words = read<N5.Vocabulary[]>("vocabulary"), topics = read<N5.Topic[]>("topics"), conj = read<N5.Conjugation[]>("conjugations");
const sentences = read<N5.Sentence[]>("sentences"), kanji = read<N5.Kanji[]>("kanji"), grammar = read<N5.Grammar[]>("grammar");
const phrases = read<N5.PhraseCategory[]>("phrases"), dialogues = read<N5.Dialogue[]>("dialogues"), counters = read<N5.Counter[]>("counters");
const quizzes = read<N5.Quiz[]>("quizzes"), lessons = read<N5.Lesson[]>("lessons"), kf = read<N5.KanaFile>("kana"), strokes = read<N5.Strokes>("strokes");
const KANJI = /[\u4e00-\u9fff々]/;

test("N5: id không trùng nhau và không đụng N3–N1", () => {
  const ids = [words, topics, sentences, kanji, grammar, phrases, dialogues, counters, quizzes, lessons, kf.kana, kf.groups, kf.rules].flat().map((x) => x.id);
  assert.equal(new Set(ids).size, ids.length);
  assert.ok(ids.every((i) => i.startsWith("n5")));
  const words2 = words.map((w) => `${w.word}|${w.reading}`);
  assert.equal(new Set(words2).size, words2.length);
});

test("N5: furigana ghép lại đúng chữ và đúng cách đọc", () => {
  for (const x of [...words.map((w) => ({ text: w.word, ...w })), ...sentences.map((s) => ({ text: s.japanese, ...s }))]) {
    assert.equal(x.furigana.map((f) => f.text).join(""), x.text);
    assert.equal(x.furigana.map((f) => f.furigana ?? f.text).join(""), x.reading);
    assert.ok(!KANJI.test(x.reading), x.text);
    assert.ok(x.meaningVi.trim(), x.text);
  }
});

test("N5: hai bảng chữ cái đủ 46 âm cơ bản, có nét viết và trỏ đúng", () => {
  const byId = new Map(kf.kana.map((k) => [k.id, k]));
  for (const script of ["hiragana", "katakana"] as const) {
    const of = (kind: N5.Kana["kind"]) => kf.kana.filter((k) => k.script === script && k.kind === kind).length;
    assert.deepEqual([of("base"), of("dakuten"), of("handakuten"), of("yoon")], [46, 20, 5, 33]);
  }
  const block = { hiragana: /^[\u3041-\u3096]+$/, katakana: /^[\u30a1-\u30fa]+$/ };
  for (const k of kf.kana) {
    assert.match(k.char, block[k.script]);
    assert.equal(byId.get(k.pairId)?.romaji, k.romaji, k.char);
    assert.equal(byId.get(k.pairId)?.pairId, k.id);
    assert.ok(k.similarIds.every((s) => byId.get(s)?.script === k.script), k.char);
    for (const c of k.char) assert.ok(strokes[c]?.length, c);
    if (k.example) assert.ok(k.example.word.includes(k.char), `${k.char} ${k.example.word}`);
  }
  for (const k of kanji) assert.equal(strokes[k.kanji].length, k.strokeCount, k.kanji);
});

test("N5: câu hỏi có 4 phương án khác nhau và đáp án đúng", () => {
  const w = new Map(words.map((x) => [x.id, x])), k = new Map(kf.kana.map((x) => [x.id, x]));
  for (const q of quizzes) {
    assert.equal(q.options.length, 4, q.id);
    assert.equal(new Set(q.options).size, 4, q.id);
    assert.ok(q.options.every(Boolean), q.id);
    const right = q.options[q.answerIndex], v = w.get(q.refId), c = k.get(q.refId);
    if (q.type === "word_to_meaning") assert.equal(right, v!.meaningVi);
    if (q.type === "meaning_to_word") assert.equal(right, v!.word);
    if (q.type === "kanji_reading") {
      assert.equal(right, v!.reading);
      const valid = words.filter((x) => x.word === q.prompt).map((x) => x.reading);
      assert.equal(q.options.filter((o) => valid.includes(o)).length, 1, q.id);
    }
    if (q.type === "kana_to_romaji") assert.equal(right, c!.romaji);
    if (q.type === "romaji_to_kana") assert.deepEqual(q.options.filter((o) => k.get(`n5k-${o}`)!.romaji === q.prompt), [right]);
  }
});

test("N5: mọi nội dung nằm trong đúng một bài học", () => {
  const all = (f: (c: N5.Lesson["content"]) => string[] | undefined) => lessons.flatMap((l) => f(l.content) ?? []).sort();
  const ids = (x: { id: string }[]) => x.map((y) => y.id).sort();
  assert.deepEqual(all((c) => c.wordIds), ids(words));
  assert.deepEqual(all((c) => c.kanjiIds), ids(kanji));
  assert.deepEqual(all((c) => c.grammarIds), ids(grammar));
  assert.deepEqual(all((c) => c.counterIds), ids(counters));
  assert.deepEqual(all((c) => c.phraseCategoryIds), ids(phrases));
  assert.deepEqual(all((c) => c.dialogueIds), ids(dialogues));
  assert.deepEqual(all((c) => c.kanaRuleIds), ids(kf.rules));
  assert.deepEqual([...new Set(all((c) => c.kanaIds))], ids(kf.kana));
  assert.ok(lessons.every((l, i) => l.order === i + 1 && Object.values(l.content).some((x) => x.length)));
  assert.ok(lessons.findIndex((l) => l.type !== "kana") === 24, "học chữ cái trước");
});

test("N5: chia thể các từ bất quy tắc", () => {
  const f = (w: string) => conj.find((c) => c.word === w)!;
  assert.equal(f("行く").forms.te, "行って");
  assert.equal(f("来る").formReadings!.nai, "こない");
  assert.equal(f("ある").forms.nai, "ない");
  assert.equal(f("いい").forms.negative, "よくない");
  assert.equal(f("帰る").forms.nai, "帰らない");
  assert.equal(f("会う").forms.nai, "会わない");
  assert.equal(f("同じ").forms.attributive, "同じ");
  assert.equal(f("くれる").forms.imperative, "くれ");
  assert.equal(f("話す").forms.causativePassive, "話させられる");
  assert.equal(f("できる").forms.potential, undefined);
});

test("N5: bốn ga đầu là bảng chữ cái, từ ga thứ năm mới có từ vựng", () => {
  const st = levelStages("n5"), k = lineOf("n5").kanaStations!;
  assert.deepEqual(st.map((s) => s.lessons.every((l) => l.kind === "kana")), st.map((_, i) => i < k));
  assert.ok(st.every((s) => s.lessons.length >= 6));
});

test("N5: chỉ hỏi đọc từ khi mọi chữ trong từ đã học", () => {
  const known = new Set<string>();
  for (const l of levelStages("n5").flatMap((s) => s.lessons).filter((x) => x.kind === "kana")) {
    const secs = getLesson(l.id).sectionList;
    for (const s of secs) for (const it of s.items) if (it.t === "kana") for (const c of it.char) known.add(c);
    if (secs[0].items[0].t === "kana") for (const s of secs) for (const q of s.questions) if (q.ask === "Từ này đọc thế nào?") assert.ok([...q.prompt].every((c) => known.has(c)), q.prompt);
  }
});

test("chấm nét viết: đúng, ngược chiều, quá ngắn, lệch chỗ", () => {
  const model: Pt[] = [[20, 50], [90, 50]];
  assert.equal(judge([[23, 54], [60, 47], [88, 52]], model, 17), "ok");
  assert.equal(judge([[88, 52], [23, 54]], model, 17), "reverse");
  assert.equal(judge([[20, 50], [35, 50]], model, 17), "short");
  assert.equal(judge([[20, 95], [90, 95]], model, 17), "off");
  assert.equal(judge([[20, 50]], model, 17), "short");
  const r = resample([[0, 0], [10, 0], [10, 10]], 5);
  assert.deepEqual(r.map((p) => p.map(Math.round)), [[0, 0], [5, 0], [10, 0], [10, 5], [10, 10]]);
});

test("bài bỏ qua giữ được khi đồng bộ, học thật thì thay thế", () => {
  const skip = clean({ ...EMPTY, level: "n5", done: { n5l01: { at: "2026-12-27", acc: 100, t: 5, skip: true } } })!;
  assert.equal(skip.level, "n5");
  assert.equal(skip.done.n5l01.skip, true);
  const real = clean({ ...EMPTY, done: { n5l01: { at: "2026-12-28", acc: 90, t: 9 } } })!;
  assert.deepEqual(merge(skip, real).done.n5l01, { at: "2026-12-28", acc: 90, t: 9 });
});
