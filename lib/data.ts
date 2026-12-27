/** Đọc `japanese-data/` lúc build. Chỉ dùng ở server (Server Component, route handler, test). */
import { readFileSync } from "node:fs";
import path from "node:path";
import type * as N5 from "../japanese-data/n5/types";
import type * as Raw from "../japanese-data/types";
import { LINES, lineOf, stageSizes } from "./stations";
import type {
  ConjFile, CounterItem, DictFile, Example, ExtraWord, GrammarItem, IdiomItem, Item, KanaItem, KanjiItem, KeigoItem, LessonFull, LessonMeta,
  Level, LevelSlug, PairItem, PhraseItem, Question, QuizKind, RuleItem, Section, StageMeta, WordItem,
} from "./types";

const DIR = path.join(process.cwd(), "japanese-data");
const cache = new Map<string, unknown>();
/** Phần bổ sung N2, được nối vào sau dữ liệu gốc. */
const SUPPLEMENT: Record<string, string> = {
  "vocabulary.json": "supplement/vocabulary.json", "topics.json": "supplement/topics.json",
  "lessons.json": "supplement/lessons.json", "quizzes/n2.json": "supplement/quizzes.json",
};
/** N5 và N4 có cùng cấu trúc, nằm riêng trong `n5/`, `n4/` và cũng được nối vào sau. */
const BASIC = ["n5", "n4"];
const WITH_BASIC = new Set(["vocabulary", "topics", "conjugations", "sentences", "kanji", "grammar", "phrases", "dialogues", "lessons"].map((f) => `${f}.json`));
const readJson = (file: string) => JSON.parse(readFileSync(path.join(DIR, file), "utf8"));
/** Đính chính chỗ sai trong dữ liệu gốc: tệp → ID → các trường thay thế. */
const corrections = () => memo<Record<string, Record<string, object>>>("corrections", () => readJson("supplement/corrections.json"));
function load<T>(file: string): T {
  if (!cache.has(file)) {
    const all = [...readJson(file), ...(SUPPLEMENT[file] ? readJson(SUPPLEMENT[file]) : []), ...(WITH_BASIC.has(file) ? BASIC.flatMap((d) => readJson(`${d}/${file}`)) : [])];
    const fix = corrections()[file];
    cache.set(file, fix ? all.map((x: { id: string }) => (fix[x.id] ? { ...x, ...fix[x.id] } : x)) : all);
  }
  return cache.get(file) as T;
}
const isSupplement = (wordOrLessonId: string) => /^[xm]/.test(wordOrLessonId);
/** Phương án sai chỉ lấy trong cùng nhóm: N5, N4 và N3–N1 không lẫn nhau. */
const setOf = (id: string) => BASIC.find((d) => id.startsWith(d));
const sameSet = (a: string) => (b: string) => setOf(a) === setOf(b);
const indexes = new Map<string, unknown>();
function byId<T extends { id: string }>(file: string): Map<string, T> {
  if (!indexes.has(file)) indexes.set(file, new Map(load<T[]>(file).map((x) => [x.id, x])));
  return indexes.get(file) as Map<string, T>;
}
function memo<T>(key: string, make: () => T): T {
  if (!cache.has(key)) cache.set(key, make());
  return cache.get(key) as T;
}

const words = () => byId<Raw.Vocabulary>("vocabulary.json");
const kanji = () => byId<Raw.Kanji>("kanji.json");
const grammar = () => byId<Raw.Grammar>("grammar.json");
const sentences = () => byId<Raw.Sentence>("sentences.json");
type RawLesson = Omit<Raw.Lesson, "type" | "content"> & { type: Raw.Lesson["type"] | N5.Lesson["type"]; content: Raw.Lesson["content"] & N5.Lesson["content"] };
type RawQuiz = Omit<Raw.Quiz, "type"> & { type: N5.QuizType };
const lessons = () => load<RawLesson[]>("lessons.json");
const kanaFile = () => memo("kana", () => readJson("n5/kana.json") as N5.KanaFile);
const kana = () => memo("kana-id", () => new Map(kanaFile().kana.map((k) => [k.id, k])));
const strokes = () => memo("strokes", () => Object.assign({}, ...BASIC.map((d) => readJson(`${d}/strokes.json`))) as N5.Strokes);
const counters = () => memo("counters", () => new Map(BASIC.flatMap((d) => readJson(`${d}/counters.json`) as N5.Counter[]).map((c) => [c.id, c])));
const slugOf = (l: Level) => `n${l}` as LevelSlug;

// ---------- Thẻ học ----------

const example = (id: string): Example => {
  const s = sentences().get(id)!;
  return { ruby: s.furigana, ja: s.japanese, vi: s.meaningVi };
};
/** Câu ví dụ viết thêm cho từ chưa có câu trong dữ liệu gốc. */
const addedExamples = () => memo("addedExamples", () => new Map(
  load<{ wordId: string; japanese: string; furigana: Example["ruby"]; meaningVi: string }[]>("supplement/examples.json")
    .map((e) => [e.wordId, { ruby: e.furigana, ja: e.japanese, vi: e.meaningVi, draft: true } satisfies Example]),
));
export function wordItem(id: string): WordItem {
  const v = words().get(id)!;
  const ex = v.exampleIds[0] ? example(v.exampleIds[0]) : addedExamples().get(id);
  return {
    t: "word", id, word: v.word, reading: v.reading, ruby: v.furigana, vi: v.meaningVi, level: v.level, pos: v.partOfSpeech,
    trans: v.transitivity, suru: v.isSuruVerb, hv: v.hanViet, topic: v.topicId,
    ...(isSupplement(id) ? { draft: true } : {}),
    ...(ex ? { ex } : {}),
  };
}
export function kanjiItem(id: string): KanjiItem {
  const k = kanji().get(id)!;
  return {
    t: "kanji", id, kanji: k.kanji, hv: k.hanViet, vi: k.meaningVi, en: k.meaningsEn, on: k.onyomi, kun: k.kunyomi,
    strokes: k.strokeCount, level: k.level, ...(k.level >= 4 ? { paths: [strokes()[k.kanji]] } : {}),
    words: k.wordIds.slice(0, 4).map((w) => words().get(w)!).map((v) => ({ w: v.word, r: v.reading, vi: v.meaningVi })),
  };
}
export function grammarItem(id: string): GrammarItem {
  const g = grammar().get(id)!;
  return { t: "grammar", id, pattern: g.pattern, vi: g.meaningVi, form: g.formationVi, level: g.level, examples: g.exampleIds.map(example) };
}
function idiomItem(id: string): IdiomItem {
  const i = byId<Raw.Idiom>("idioms_proverbs.json").get(id)!;
  return { t: "idiom", id, kind: i.type, ja: i.japanese, ruby: i.furigana, vi: i.meaningVi, hv: i.hanViet };
}
function keigoItem(id: string): KeigoItem {
  const k = byId<Raw.Keigo>("keigo.json").get(id)!;
  return { t: "keigo", id, plain: k.plain, reading: k.plainReading, respectful: k.respectful, humble: k.humble, vi: k.meaningVi };
}
function pairItem(id: string): PairItem {
  const p = byId<Raw.VerbPair>("verb_pairs.json").get(id)!;
  const side = (r: Raw.VerbRef) => ({ w: r.word, r: r.reading, vi: r.wordId ? words().get(r.wordId)!.meaningVi : null });
  return { t: "pair", id, intr: side(p.intransitive), tran: side(p.transitive) };
}
const kanaExample = (e: N5.KanaExample) => ({ word: e.word, romaji: e.romaji, vi: e.meaningVi });
function kanaItem(id: string): KanaItem {
  const k = kana().get(id)!;
  return {
    t: "kana", id, char: k.char, romaji: k.romaji, script: k.script, kind: k.kind, hint: k.hintVi, ex: k.example && kanaExample(k.example),
    pair: kana().get(k.pairId)!.char, similar: k.similarIds.map((s) => kana().get(s)!).map((s) => ({ char: s.char, romaji: s.romaji })),
    paths: [...k.char].map((c) => strokes()[c]),
  };
}
function ruleItem(id: string): RuleItem {
  const r = kanaFile().rules.find((x) => x.id === id)!;
  return { t: "rule", id, mark: r.mark, title: r.titleVi, text: r.textVi, examples: r.examples.map(kanaExample) };
}
function counterItem(id: string): CounterItem {
  const c = counters().get(id)!;
  return { t: "counter", id, suffix: c.suffix, name: c.nameVi, usage: c.usageVi, rows: c.items.map((x) => ({ w: x.word, r: x.reading, odd: x.irregular })) };
}
const phraseItem = (id: string): PhraseItem => ({ t: "phrase", id, ...example(id) });

// ---------- Câu hỏi ----------

/** Số ngẫu nhiên có hạt giống, để mỗi lần build ra cùng một bộ câu hỏi. */
function rng(seed: string) {
  let h = 2166136261;
  for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return ((h ^= h >>> 16) >>> 0) / 4294967296;
  };
}
function choose(seed: string, right: string, pool: string[], n = 3) {
  const r = rng(seed);
  const rest = [...new Set(pool)].filter((x) => x !== right);
  const wrong: string[] = [];
  while (wrong.length < n && rest.length) wrong.push(rest.splice(Math.floor(r() * rest.length), 1)[0]);
  const answer = Math.floor(r() * (wrong.length + 1));
  wrong.splice(answer, 0, right);
  return { options: wrong, answer };
}

const ASK: Record<N5.QuizType, string> = {
  kana_to_romaji: "Chữ này đọc là gì?",
  romaji_to_kana: "Chọn chữ có cách đọc này",
  kana_word: "Từ này đọc thế nào?",
  counter_reading: "Đếm thế này đọc là gì?",
  word_to_meaning: "Từ này nghĩa là gì?",
  meaning_to_word: "Chọn từ tiếng Nhật đúng nghĩa",
  kanji_reading: "Từ này đọc thế nào?",
  kanji_meaning: "Âm Hán Việt và nghĩa của chữ này?",
  grammar_meaning: "Mẫu ngữ pháp này nghĩa là gì?",
  sentence_translation: "Câu này nghĩa là gì?",
};
const JA_OPTIONS: N5.QuizType[] = ["meaning_to_word", "kanji_reading", "romaji_to_kana", "counter_reading"];
function fromBank(q: RawQuiz): Question {
  const optionsJa = JA_OPTIONS.includes(q.type);
  const say = ["sentence_translation", "kana_to_romaji", "kana_word"].includes(q.type) ? q.prompt
    : ["romaji_to_kana", "counter_reading"].includes(q.type) ? q.options[q.answerIndex] : words().get(q.refId)?.word;
  return {
    id: q.id, ref: q.refId, ask: ASK[q.type], prompt: q.prompt, promptJa: q.type !== "meaning_to_word" && q.type !== "romaji_to_kana",
    options: q.options, optionsJa, answer: q.answerIndex, explain: q.explanationVi, ...(say ? { say } : {}),
  };
}
const bank = (l: Level) => load<RawQuiz[]>(l >= 4 ? `n${l}/quizzes.json` : `quizzes/n${l}.json`);
/** Câu hỏi theo mục được hỏi. Câu dịch được gom về mẫu ngữ pháp chứa câu đó. */
const bankByRef = () => memo("bankByRef", () => {
  const m = new Map<string, RawQuiz[]>();
  for (const l of [5, 4, 3, 2, 1] as Level[]) for (const q of bank(l)) {
    const ref = q.type === "sentence_translation" ? sentences().get(q.refId)!.refId : q.refId;
    if (!m.has(ref)) m.set(ref, []);
    m.get(ref)!.push(q);
  }
  return m;
});

function wordQuestions(ids: string[]): Question[] {
  const order: Raw.Quiz["type"][] = ["word_to_meaning", "kanji_reading", "meaning_to_word"];
  return ids.flatMap((id, i) => {
    const qs = bankByRef().get(id) ?? [];
    const pick = [0, 1, 2].map((k) => qs.find((q) => q.type === order[(i + k) % 3])).find(Boolean);
    return pick ? [fromBank(pick)] : [ownWordQuestion(id)];
  });
}
/** 19 từ không có câu hỏi trong ngân hàng (phần lớn là liên từ). */
function ownWordQuestion(id: string): Question {
  const v = words().get(id)!;
  const mine = new Set(v.meaningVi.split(/[,;]/).map((x) => x.trim()));
  const pool = [...words().values()]
    .filter((x) => sameSet(id)(x.id) && x.partOfSpeech === v.partOfSpeech && !x.meaningVi.split(/[,;]/).some((m) => mine.has(m.trim())))
    .map((x) => x.meaningVi);
  return {
    id: `own-${id}`, ref: id, ask: ASK.word_to_meaning, prompt: v.word, promptJa: true, optionsJa: false,
    ...choose(id, v.meaningVi, pool), explain: `${v.word}（${v.reading}）= ${v.meaningVi}`, say: v.word,
  };
}
const bankQuestions = (ids: string[]) => ids.flatMap((id) => (bankByRef().get(id) ?? []).map(fromBank));

/** Chữ cái: hỏi hai chiều, thêm một từ để đọc nếu mọi chữ trong từ đó đã học. */
function kanaQuestions(ids: string[], known: Set<string>): Question[] {
  return ids.flatMap((id) => (bankByRef().get(id) ?? []).filter((q) => q.type !== "kana_word" || [...q.prompt].every((c) => known.has(c))).map(fromBank));
}
function ruleQuestions(id: string): Question[] {
  const { mark, examples } = ruleItem(id);
  const say = (e: { word: string }) => (mark === "は" ? undefined : e.word);
  return examples.map((e, i) => {
    // Bẫy là các lỗi hay gặp: bỏ âm ngắt, bỏ trường âm, đọc っ thành "tsu", đọc trợ từ theo chữ viết.
    const short = e.romaji.replace(/([a-z])\1/g, "$1").replace(/ou/g, "o").replace(/ei/g, "e");
    const traps = [short, e.romaji.replace(/([kstpd])\1/, "tsu$1"), e.romaji.replace(/ wa$/, " ha").replace(/ e$/, " he")].filter((x) => x !== e.romaji);
    const picked = choose(id + i, e.romaji, examples.map((x) => x.romaji).filter((x) => !traps.includes(x)), 3 - Math.min(2, new Set(traps).size));
    picked.options.push(...[...new Set(traps)].slice(0, 2));
    return { id: `own-${id}-${i}`, ref: id, ask: ASK.kana_word, prompt: e.word, promptJa: true, optionsJa: false, ...picked, explain: `${e.word}（${e.romaji}）= ${e.vi}`, ...(say(e) ? { say: e.word } : {}) };
  });
}
/** Mỗi bảng đếm hỏi tối đa 8 câu, ưu tiên cách đọc đặc biệt. */
function counterQuestions(id: string): Question[] {
  const odd = new Set(counters().get(id)!.items.filter((x) => x.irregular).map((x) => x.word));
  const r = rng(id);
  return bankQuestions([id]).map((q) => ({ q, k: (odd.has(q.prompt) ? 0 : 1) + r() * 0.9 })).sort((a, b) => a.k - b.k).slice(0, 8).map((x) => x.q);
}

function pairQuestion(p: PairItem): Question {
  const intr = rng(p.id)() < 0.5;
  const side = intr ? p.intr : p.tran;
  return {
    id: `own-${p.id}`, ref: p.id, ask: "Tự động từ hay tha động từ?", prompt: side.w, promptJa: true, optionsJa: false,
    options: ["Tự động từ (〜が)", "Tha động từ (〜を)"], answer: intr ? 0 : 1, say: side.w,
    explain: `〜が ${p.intr.w}（${p.intr.r}） ／ 〜を ${p.tran.w}（${p.tran.r}）`,
  };
}
function keigoQuestions(k: KeigoItem): Question[] {
  const all = load<Raw.Keigo[]>("keigo.json");
  const make = (kind: "respectful" | "humble"): Question[] => {
    const right = k[kind][0];
    if (!right) return [];
    const other = kind === "respectful" ? "humble" : "respectful";
    // Dạng ngược lại của chính từ đó là phương án nhiễu tốt nhất.
    const trap = k[other].filter((x) => !k[kind].includes(x));
    const pool = all.filter((x) => x.id !== k.id).flatMap((x) => [...x.respectful, ...x.humble]).filter((x) => !k.respectful.includes(x) && !k.humble.includes(x));
    const picked = choose(k.id + kind, right, pool, trap.length ? 2 : 3);
    if (trap.length) picked.options.push(trap[0]);
    return [{
      id: `own-${k.id}-${kind}`, ref: k.id, prompt: k.plain, promptJa: true, optionsJa: true, ...picked, say: right,
      ask: kind === "respectful" ? "Chọn tôn kính ngữ (nói về hành động của người trên)" : "Chọn khiêm nhường ngữ (nói về hành động của mình)",
      explain: `${k.plain} (${k.vi}): tôn kính ${k.respectful.join("、")}${k.humble.length ? `; khiêm nhường ${k.humble.join("、")}` : ""}`,
    }];
  };
  return [...make("respectful"), ...make("humble")];
}
function idiomQuestion(i: IdiomItem): Question {
  const pool = load<Raw.Idiom[]>("idioms_proverbs.json").filter((x) => x.type === i.kind).map((x) => x.meaningVi);
  const reading = byId<Raw.Idiom>("idioms_proverbs.json").get(i.id)!.reading;
  return {
    id: `own-${i.id}`, ref: i.id, ask: "Thành ngữ này nghĩa là gì?", prompt: i.ja, promptJa: true, optionsJa: false,
    ...choose(i.id, i.vi, pool), explain: `${i.ja}（${reading}）= ${i.vi}`, say: i.ja,
  };
}
function phraseQuestion(p: PhraseItem): Question {
  const pool = load<Raw.PhraseCategory[]>("phrases.json").flatMap((c) => c.phraseIds).filter(sameSet(p.id)).map((id) => sentences().get(id)!.japanese);
  return {
    id: `own-${p.id}`, ref: p.id, ask: "Nói câu này bằng tiếng Nhật thế nào?", prompt: p.vi, promptJa: false, optionsJa: true,
    ...choose(p.id, p.ja, pool), explain: `${p.ja} = ${p.vi}`, say: p.ja,
  };
}

// ---------- Bài học ----------

function chunk<T>(xs: T[], size: number): T[][] {
  const n = Math.max(1, Math.round(xs.length / size));
  const out: T[][] = [];
  let at = 0;
  for (const k of stageSizes(xs.length, n)) { out.push(xs.slice(at, at + k)); at += k; }
  return out.filter((x) => x.length);
}

/** Những chữ cái đã học tính đến hết bài này. */
const knownKana = (l: RawLesson) => new Set(lessons().filter((x) => x.level === l.level && x.order <= l.order).flatMap((x) => x.content.kanaIds ?? []).flatMap((id) => [...kana().get(id)!.char]));

function buildSections(l: RawLesson): Section[] {
  const c = l.content;
  const out: Section[] = [];
  const add = (name: string, groups: string[][], items: (id: string) => Item, qs: (ids: string[]) => Question[]) =>
    groups.forEach((g, i) => out.push({ title: groups.length > 1 ? `${name} ${i + 1}` : name, items: g.map(items), questions: qs(g) }));

  if (c.kanaIds) {
    const known = knownKana(l);
    const groups = kanaFile().groups.filter((g) => g.kanaIds.every((id) => c.kanaIds!.includes(id)));
    // Bài "chữ dễ nhầm" gom chữ từ nhiều hàng nên không trùng trọn hàng nào.
    if (groups.length && groups.flatMap((g) => g.kanaIds).length === c.kanaIds.length) for (const g of groups) add(g.titleVi, chunk(g.kanaIds, 6), kanaItem, (ids) => kanaQuestions(ids, known));
    else add("Chữ dễ nhầm", chunk(c.kanaIds, 6), kanaItem, (ids) => kanaQuestions(ids, known));
  }
  if (c.kanaRuleIds) for (const id of c.kanaRuleIds) add(ruleItem(id).title, [[id]], ruleItem, () => ruleQuestions(id));
  if (c.counterIds) for (const id of c.counterIds) add(`Đếm: ${counterItem(id).name.toLowerCase()}`, [[id]], counterItem, () => counterQuestions(id));
  if (c.wordIds?.length) add("Từ vựng", chunk(c.wordIds, 5), wordItem, wordQuestions);
  if (c.kanjiIds?.length) add("Kanji", chunk(c.kanjiIds, 5), kanjiItem, (ids) => ids.flatMap((id) => {
    const qs = bankQuestions([id]);
    return qs.length ? qs : ownKanjiQuestion(id);
  }));
  if (c.grammarIds?.length) add("Ngữ pháp", [c.grammarIds], grammarItem, bankQuestions);
  if (c.phraseCategoryIds) for (const id of c.phraseCategoryIds) {
    const cat = byId<Raw.PhraseCategory>("phrases.json").get(id)!;
    add(cat.nameVi, chunk(cat.phraseIds, 5), phraseItem, (ids) => ids.map((x) => phraseQuestion(phraseItem(x))));
  }
  if (c.dialogueIds) for (const id of c.dialogueIds) {
    const all = load<Raw.Dialogue[]>("dialogues.json");
    const d = byId<Raw.Dialogue>("dialogues.json").get(id)!;
    const others = all.filter((x) => x.id !== id && sameSet(id)(x.id)).flatMap((x) => x.lines.map((y) => y.japanese));
    out.push({
      title: `Hội thoại: ${d.titleVi}`, items: [],
      dialogue: { titleVi: d.titleVi, titleJa: d.titleJa, lines: d.lines.map((x) => ({ who: x.speaker, ...example(x.sentenceId) })) },
      questions: [0, 2, 4].filter((i) => d.lines[i + 1]).map((i) => ({
        id: `own-${id}-${i}`, ref: d.lines[i + 1].sentenceId, ask: "Câu đáp lại nào hợp với hội thoại?", prompt: d.lines[i].japanese,
        promptJa: true, optionsJa: true, ...choose(id + i, d.lines[i + 1].japanese, others),
        explain: `${d.lines[i + 1].japanese} = ${d.lines[i + 1].meaningVi}`, say: d.lines[i + 1].japanese,
      })),
    });
  }
  if (c.pairIds) add("Cặp động từ", chunk(c.pairIds, 8), pairItem, (ids) => ids.map((x) => pairQuestion(pairItem(x))));
  if (c.keigoIds) add("Kính ngữ", chunk(c.keigoIds, 4), keigoItem, (ids) => ids.flatMap((x) => keigoQuestions(keigoItem(x))));
  if (c.idiomIds) {
    const NAME = { yojijukugo: "Thành ngữ bốn chữ", proverb: "Tục ngữ", idiom: "Quán dụng ngữ" };
    for (const kind of ["yojijukugo", "proverb", "idiom"] as const) {
      const ids = c.idiomIds.filter((x) => idiomItem(x).kind === kind);
      add(NAME[kind], chunk(ids, 7), idiomItem, (g) => g.map((x) => idiomQuestion(idiomItem(x))));
    }
  }
  return out;
}
/** Kanji hiếm chưa có nghĩa tiếng Việt nên không có câu hỏi sẵn: hỏi âm On hoặc âm Kun. */
function ownKanjiQuestion(id: string): Question[] {
  const k = kanji().get(id)!;
  const right = k.onyomi[0] ?? k.kunyomi[0];
  if (!right) return [];
  const mine = new Set([...k.onyomi, ...k.kunyomi]);
  const pool = [...kanji().values()].filter((x) => sameSet(id)(x.id)).map((x) => (k.onyomi[0] ? x.onyomi[0] : x.kunyomi[0])).filter((x) => x && !mine.has(x));
  return [{
    id: `own-${id}`, ref: id, ask: "Chọn một cách đọc của chữ này", prompt: k.kanji, promptJa: true, optionsJa: true,
    ...choose(id, right, pool), explain: `On: ${k.onyomi.join("、") || "không có"} / Kun: ${k.kunyomi.join("、") || "không có"}`,
  }];
}

/** Tên chủ đề gốc có hậu tố cấp độ ("Động từ N1 (2)"), bỏ đi vì bài đã nằm trong tuyến của cấp đó. */
const cleanTopic = (name: string) => name.replace(/\s*\((\d+|Hán tự)\)/g, "").replace(/\s+N[1-5]$/, "").trim();
const SPECIAL_JA: Partial<Record<RawLesson["type"], string>> = { kana: "かな", counters: "数え方", conversation: "会話", verb_pairs: "自動詞・他動詞", keigo: "敬語", idioms: "ことわざ・慣用句" };

export const levelLessons = (slug: LevelSlug): LessonMeta[] => memo(`meta-${slug}`, () => {
  const level = lineOf(slug).level;
  const list = lessons().filter((l) => l.level === level).sort((a, b) => a.order - b.order);
  const topicOf = (l: RawLesson) => {
    const v = l.content.wordIds?.[0];
    return v ? byId<Raw.Topic>("topics.json").get(words().get(v)!.topicId)! : null;
  };
  const names = list.map((l) => { const t = topicOf(l); return t ? cleanTopic(t.nameVi) : l.titleVi; });
  const total = new Map<string, number>();
  names.forEach((n) => total.set(n, (total.get(n) ?? 0) + 1));
  const seen = new Map<string, number>();
  return list.map((l, i) => {
    const title = names[i];
    seen.set(title, (seen.get(title) ?? 0) + 1);
    const c = l.content;
    const counts = ([
      ["chữ cái", c.kanaIds], ["quy tắc", c.kanaRuleIds], ["bảng đếm", c.counterIds],
      ["từ", c.wordIds], ["kanji", c.kanjiIds], ["ngữ pháp", c.grammarIds], ["nhóm mẫu câu", c.phraseCategoryIds],
      ["hội thoại", c.dialogueIds], ["cặp động từ", c.pairIds], ["kính ngữ", c.keigoIds], ["thành ngữ", c.idiomIds],
    ] as [string, string[] | undefined][]).filter(([, x]) => x?.length).map(([label, x]) => ({ label, n: x!.length }));
    return {
      id: l.id, no: i + 1, kind: l.type, level: slug, title, ja: topicOf(l)?.nameJa ?? SPECIAL_JA[l.type] ?? "",
      part: total.get(title)! > 1 ? `${seen.get(title)}/${total.get(title)}` : null, counts, sections: buildSections(l).length,
    };
  });
});

export function levelStages(slug: LevelSlug): StageMeta[] {
  const all = levelLessons(slug);
  const { stations, extraStations = 0, kanaStations = 0 } = lineOf(slug);
  // Bài bổ sung có ga riêng ở cuối tuyến, để cách chia ga của các bài gốc không đổi.
  const extra = all.filter((l) => isSupplement(l.id)).length;
  // Bảng chữ cái cũng có ga riêng ở đầu tuyến.
  const abc = kanaStations ? all.filter((l) => l.kind === "kana").length : 0;
  const sizes = [...(kanaStations ? stageSizes(abc, kanaStations) : []), ...stageSizes(all.length - extra - abc, stations.length - extraStations - kanaStations), ...(extraStations ? stageSizes(extra, extraStations) : [])];
  let at = 0;
  return sizes.map((k, index) => {
    const stage = { index, lessons: all.slice(at, at + k) };
    at += k;
    return stage;
  });
}

export const allLessonIds = () => lessons().map((l) => l.id);
export function getLesson(id: string): LessonFull {
  const raw = lessons().find((l) => l.id === id)!;
  const slug = slugOf(raw.level);
  const all = levelLessons(slug);
  const i = all.findIndex((l) => l.id === id);
  const stages = levelStages(slug);
  const stage = stages.find((s) => s.lessons.some((l) => l.id === id))!;
  const first = stage.lessons[0].id === id;
  return {
    ...all[i], sectionList: buildSections(raw), stage: stage.index, stageLessonIds: stage.lessons.map((l) => l.id),
    levelLessonIds: all.map((l) => l.id), next: all[i + 1]?.id ?? null,
    prev: !first ? { id: all[i - 1].id, no: all[i - 1].no, sections: all[i - 1].sections } : null, prevStageIds: stages[stage.index - 1]?.lessons.map((l) => l.id) ?? [],
  };
}

// ---------- Tệp JSON tĩnh cho phía trình duyệt ----------

/** Gom theo cấp của bài học, vì lịch ôn lưu cấp của bài đã học. */
export function dictFile(slug: LevelSlug): DictFile {
  const c = lessons().filter((l) => slugOf(l.level) === slug).map((l) => l.content);
  const pick = <K extends keyof RawLesson["content"]>(k: K) => c.flatMap((x) => (x[k] ?? []) as string[]);
  return {
    kana: [...new Set(pick("kanaIds"))].map(kanaItem), rules: pick("kanaRuleIds").map(ruleItem), counters: pick("counterIds").map(counterItem),
    words: pick("wordIds").map(wordItem), kanji: pick("kanjiIds").map(kanjiItem), grammar: pick("grammarIds").map(grammarItem),
    idioms: pick("idiomIds").map(idiomItem), keigo: pick("keigoIds").map(keigoItem), pairs: pick("pairIds").map(pairItem),
    phrases: pick("phraseCategoryIds").flatMap((id) => byId<Raw.PhraseCategory>("phrases.json").get(id)!.phraseIds).map(phraseItem),
  };
}
const QUIZ_TYPES: Record<QuizKind, N5.QuizType[]> = {
  kana: ["kana_to_romaji", "romaji_to_kana", "kana_word"],
  vocab: ["word_to_meaning", "meaning_to_word"], reading: ["kanji_reading", "counter_reading"], kanji: ["kanji_meaning"],
  grammar: ["grammar_meaning", "sentence_translation"],
};
export const quizFile = (slug: LevelSlug, kind: QuizKind): Question[] =>
  bank(lineOf(slug).level).filter((q) => QUIZ_TYPES[kind].includes(q.type)).map((q) => {
    const x = fromBank(q);
    // Câu dịch trỏ về mẫu ngữ pháp để câu sai được đưa vào lịch ôn.
    return q.type === "sentence_translation" ? { ...x, ref: sentences().get(q.refId)!.refId } : x;
  });
/** Từ mở rộng chưa có trong bài học. Từ trùng với từ đã dạy thì chỉ tới cách viết đó. */
export function extraFile(slug: LevelSlug): ExtraWord[] {
  const same = new Map(load<{ id: string; word: string; meaningVi: string }[]>("supplement/variants.json").map((v) => [v.id, v]));
  return load<Raw.ExtendedVocabulary[]>("vocabulary_extended.json").filter((x) => slugOf(x.level) === slug && !words().has(x.id)).map((x) => {
    const v = same.get(x.id);
    return { id: x.id, word: x.word, reading: x.reading, en: x.meaningEn, ...(v ? { vi: v.meaningVi, sameAs: v.word } : {}) };
  });
}
/** 来る đổi cả cách đọc chữ Hán theo thể, nên ghi kèm cách đọc. */
const withReading = (x: N5.Conjugation) => (x.formReadings ? Object.fromEntries(Object.entries(x.forms).map(([k, v]) => [k, `${v}（${x.formReadings![k]}）`])) : x.forms);
export const conjFile = (slug: LevelSlug): ConjFile =>
  Object.fromEntries(load<N5.Conjugation[]>("conjugations.json").filter((x) => slugOf(words().get(x.wordId)!.level) === slug).map((x) => [x.wordId, withReading(x)]));

const DATA_FILES = ["dict", "extra", "conj", "quiz-vocab", "quiz-reading", "quiz-kanji", "quiz-grammar"];
export const dataFiles = (slug: LevelSlug) => (slug === "n5" ? [...DATA_FILES, "quiz-kana"] : DATA_FILES);
export const LEVEL_SLUGS = LINES.map((l) => l.slug);
