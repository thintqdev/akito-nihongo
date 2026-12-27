import assert from "node:assert/strict";
import { test } from "node:test";
import { readFileSync } from "node:fs";
import { dictFile, getLesson, levelStages } from "../lib/data";
import { clean, EMPTY } from "../lib/progress";
import type * as N4 from "../japanese-data/n4/types";

const at = <T,>(dir: string, f: string) => JSON.parse(readFileSync(`japanese-data/${dir}/${f}.json`, "utf8")) as T;
const read = <T,>(f: string) => at<T>("n4", f);
const words = read<N4.Vocabulary[]>("vocabulary"), topics = read<N4.Topic[]>("topics"), conj = read<N4.Conjugation[]>("conjugations");
const sentences = read<N4.Sentence[]>("sentences"), kanji = read<N4.Kanji[]>("kanji"), grammar = read<N4.Grammar[]>("grammar");
const phrases = read<N4.PhraseCategory[]>("phrases"), dialogues = read<N4.Dialogue[]>("dialogues"), counters = read<N4.Counter[]>("counters");
const quizzes = read<N4.Quiz[]>("quizzes"), lessons = read<N4.Lesson[]>("lessons"), strokes = read<N4.Strokes>("strokes");
const n5Words = at<{ id: string; word: string; reading: string }[]>("n5", "vocabulary"), n5Kanji = at<{ kanji: string }[]>("n5", "kanji");
const KANJI = /[\u4e00-\u9fff々]/;

test("N4: id không trùng, từ và kanji không lặp lại N5", () => {
  const all = [words, topics, sentences, kanji, grammar, phrases, dialogues, quizzes, lessons].flat();
  const ids = [...all, ...counters].map((x) => x.id);
  assert.equal(new Set(ids).size, ids.length);
  assert.ok(ids.every((i) => i.startsWith("n4")));
  for (const x of [words, sentences, kanji, grammar, phrases, dialogues, quizzes, lessons].flat()) assert.equal(x.level, 4);
  const key = (w: { word: string; reading: string }) => `${w.word}|${w.reading}`;
  assert.equal(new Set([...words, ...n5Words].map(key)).size, words.length + n5Words.length);
  assert.equal(new Set([...kanji, ...n5Kanji].map((k) => k.kanji)).size, kanji.length + n5Kanji.length);
});

test("N4: furigana ghép lại đúng chữ và đúng cách đọc", () => {
  for (const x of [...words.map((w) => ({ text: w.word, ...w })), ...sentences.map((s) => ({ text: s.japanese, ...s }))]) {
    assert.equal(x.furigana.map((f) => f.text).join(""), x.text);
    assert.equal(x.furigana.map((f) => f.furigana ?? f.text).join(""), x.reading);
    assert.ok(!KANJI.test(x.reading), x.text);
    assert.ok(x.meaningVi.trim(), x.text);
  }
});

test("N4: kanji đủ nét viết và trỏ tới từ có thật", () => {
  const w = new Map([...words, ...n5Words].map((x) => [x.id, x.word]));
  for (const k of kanji) {
    assert.equal(strokes[k.kanji].length, k.strokeCount, k.kanji);
    assert.ok(k.hanViet && k.meaningVi && k.onyomi.length, k.kanji);
    assert.ok(k.wordIds.every((id) => w.get(id)?.includes(k.kanji)), k.kanji);
  }
});

test("N4: câu hỏi có 4 phương án khác nhau và đáp án đúng", () => {
  const w = new Map(words.map((x) => [x.id, x])), g = new Map(grammar.map((x) => [x.id, x])), s = new Map(sentences.map((x) => [x.id, x]));
  for (const q of quizzes) {
    assert.equal(q.options.length, 4, q.id);
    assert.equal(new Set(q.options).size, 4, q.id);
    assert.ok(q.options.every(Boolean), q.id);
    const right = q.options[q.answerIndex], v = w.get(q.refId);
    if (q.type === "word_to_meaning") assert.equal(right, v!.meaningVi);
    if (q.type === "meaning_to_word") assert.equal(right, v!.word);
    if (q.type === "grammar_meaning") assert.equal(right, g.get(q.refId)!.meaningVi);
    if (q.type === "sentence_translation") assert.equal(right, s.get(q.refId)!.meaningVi);
    if (q.type === "kanji_reading") {
      assert.equal(right, v!.reading);
      const valid = words.filter((x) => x.word === q.prompt).map((x) => x.reading);
      assert.equal(q.options.filter((o) => valid.includes(o)).length, 1, q.id);
    }
  }
});

test("N4: mọi nội dung nằm trong đúng một bài học", () => {
  const all = (f: (c: N4.Lesson["content"]) => string[] | undefined) => lessons.flatMap((l) => f(l.content) ?? []).sort();
  const ids = (x: { id: string }[]) => x.map((y) => y.id).sort();
  assert.deepEqual(all((c) => c.wordIds), ids(words));
  assert.deepEqual(all((c) => c.kanjiIds), ids(kanji));
  assert.deepEqual(all((c) => c.grammarIds), ids(grammar));
  assert.deepEqual(all((c) => c.counterIds), ids(counters));
  assert.deepEqual(all((c) => c.phraseCategoryIds), ids(phrases));
  assert.deepEqual(all((c) => c.dialogueIds), ids(dialogues));
  assert.ok(lessons.every((l, i) => l.order === i + 1 && Object.values(l.content).some((x) => x.length)));
});

test("N4: chia thể các từ bất quy tắc và kính ngữ", () => {
  const f = (w: string) => conj.find((c) => c.word === w)!.forms;
  assert.equal(f("いらっしゃる").masu, "いらっしゃいます");
  assert.equal(f("いらっしゃる").te, "いらっしゃって");
  assert.equal(f("くださる").imperative, "ください");
  assert.equal(f("いただく").te, "いただいて");
  assert.equal(f("急ぐ").te, "急いで");
  assert.equal(f("行う").te, "行って");
  assert.equal(f("滑る").nai, "滑らない");
  assert.equal(f("変える").nai, "変えない");
  assert.equal(f("落とす").causativePassive, "落とさせられる");
  assert.equal(f("見える").potential, undefined);
  assert.equal(f("参る").imperative, undefined);
});

test("N4 trong app: 9 ga, kanji có nét viết, tiến độ N4 đồng bộ được", () => {
  const st = levelStages("n4");
  assert.equal(st.length, 9);
  assert.ok(st.every((s) => s.lessons.length >= 6 && s.lessons.every((l) => l.id.startsWith("n4"))));
  const d = dictFile("n4");
  assert.equal(d.kanji.length, 166);
  assert.ok(d.kanji.every((k) => k.paths?.[0].length === k.strokes));
  assert.equal(d.counters.length, 6);
  assert.equal(clean({ ...EMPTY, level: "n4" })!.level, "n4");
});

test("N4 trong app: phương án sai không lẫn từ cấp khác", () => {
  const ja = new Set([...sentences.map((s) => s.japanese)]);
  for (const s of levelStages("n4")) for (const l of s.lessons.filter((x) => x.kind === "conversation")) for (const sec of getLesson(l.id).sectionList) for (const q of sec.questions) assert.ok(q.options.every((o) => ja.has(o)), q.id);
});
