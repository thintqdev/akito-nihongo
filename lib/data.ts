/** Đọc `japanese-data/` lúc build. Chỉ dùng ở server (Server Component, route handler, test). */
import { readFileSync } from "node:fs";
import path from "node:path";
import type * as Raw from "../japanese-data/types";
import { LINES, lineOf, stageSizes } from "./stations";
import type {
  ConjFile, DictFile, Example, ExtraWord, GrammarItem, IdiomItem, Item, KanjiItem, KeigoItem, LessonFull, LessonMeta,
  Level, LevelSlug, PairItem, PhraseItem, Question, QuizKind, Section, StageMeta, WordItem,
} from "./types";

const DIR = path.join(process.cwd(), "japanese-data");
const cache = new Map<string, unknown>();
/** Phần bổ sung N2, được nối vào sau dữ liệu gốc. */
const SUPPLEMENT: Record<string, string> = {
  "vocabulary.json": "supplement/vocabulary.json", "topics.json": "supplement/topics.json",
  "lessons.json": "supplement/lessons.json", "quizzes/n2.json": "supplement/quizzes.json",
};
const readJson = (file: string) => JSON.parse(readFileSync(path.join(DIR, file), "utf8"));
/** Đính chính chỗ sai trong dữ liệu gốc: tệp → ID → các trường thay thế. */
const corrections = () => memo<Record<string, Record<string, object>>>("corrections", () => readJson("supplement/corrections.json"));
function load<T>(file: string): T {
  if (!cache.has(file)) {
    const all = SUPPLEMENT[file] ? [...readJson(file), ...readJson(SUPPLEMENT[file])] : readJson(file);
    const fix = corrections()[file];
    cache.set(file, fix ? all.map((x: { id: string }) => (fix[x.id] ? { ...x, ...fix[x.id] } : x)) : all);
  }
  return cache.get(file) as T;
}
const isSupplement = (wordOrLessonId: string) => /^[xm]/.test(wordOrLessonId);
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
const lessons = () => load<Raw.Lesson[]>("lessons.json");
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
    strokes: k.strokeCount, level: k.level,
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

const ASK: Record<Raw.Quiz["type"], string> = {
  word_to_meaning: "Từ này nghĩa là gì?",
  meaning_to_word: "Chọn từ tiếng Nhật đúng nghĩa",
  kanji_reading: "Từ này đọc thế nào?",
  kanji_meaning: "Âm Hán Việt và nghĩa của chữ này?",
  grammar_meaning: "Mẫu ngữ pháp này nghĩa là gì?",
  sentence_translation: "Câu này nghĩa là gì?",
};
function fromBank(q: Raw.Quiz): Question {
  const optionsJa = q.type === "meaning_to_word" || q.type === "kanji_reading";
  const say = q.type === "sentence_translation" ? q.prompt : words().get(q.refId)?.word;
  return {
    id: q.id, ref: q.refId, ask: ASK[q.type], prompt: q.prompt, promptJa: q.type !== "meaning_to_word",
    options: q.options, optionsJa, answer: q.answerIndex, explain: q.explanationVi, ...(say ? { say } : {}),
  };
}
const bank = (l: Level) => load<Raw.Quiz[]>(`quizzes/n${l}.json`);
/** Câu hỏi theo mục được hỏi. Câu dịch được gom về mẫu ngữ pháp chứa câu đó. */
const bankByRef = () => memo("bankByRef", () => {
  const m = new Map<string, Raw.Quiz[]>();
  for (const l of [3, 2, 1] as Level[]) for (const q of bank(l)) {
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
    .filter((x) => x.partOfSpeech === v.partOfSpeech && !x.meaningVi.split(/[,;]/).some((m) => mine.has(m.trim())))
    .map((x) => x.meaningVi);
  return {
    id: `own-${id}`, ref: id, ask: ASK.word_to_meaning, prompt: v.word, promptJa: true, optionsJa: false,
    ...choose(id, v.meaningVi, pool), explain: `${v.word}（${v.reading}）= ${v.meaningVi}`, say: v.word,
  };
}
const bankQuestions = (ids: string[]) => ids.flatMap((id) => (bankByRef().get(id) ?? []).map(fromBank));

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
  const pool = load<Raw.PhraseCategory[]>("phrases.json").flatMap((c) => c.phraseIds).map((id) => sentences().get(id)!.japanese);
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

function buildSections(l: Raw.Lesson): Section[] {
  const c = l.content;
  const out: Section[] = [];
  const add = (name: string, groups: string[][], items: (id: string) => Item, qs: (ids: string[]) => Question[]) =>
    groups.forEach((g, i) => out.push({ title: groups.length > 1 ? `${name} ${i + 1}` : name, items: g.map(items), questions: qs(g) }));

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
    const others = all.filter((x) => x.id !== id).flatMap((x) => x.lines.map((y) => y.japanese));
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
  const pool = [...kanji().values()].map((x) => (k.onyomi[0] ? x.onyomi[0] : x.kunyomi[0])).filter((x) => x && !mine.has(x));
  return [{
    id: `own-${id}`, ref: id, ask: "Chọn một cách đọc của chữ này", prompt: k.kanji, promptJa: true, optionsJa: true,
    ...choose(id, right, pool), explain: `On: ${k.onyomi.join("、") || "không có"} / Kun: ${k.kunyomi.join("、") || "không có"}`,
  }];
}

/** Tên chủ đề gốc có hậu tố cấp độ ("Động từ N1 (2)"), bỏ đi vì bài đã nằm trong tuyến của cấp đó. */
const cleanTopic = (name: string) => name.replace(/\s*\((\d+|Hán tự)\)/g, "").replace(/\s+N[123]$/, "").trim();
const SPECIAL_JA: Partial<Record<Raw.Lesson["type"], string>> = { conversation: "会話", verb_pairs: "自動詞・他動詞", keigo: "敬語", idioms: "ことわざ・慣用句" };

export const levelLessons = (slug: LevelSlug): LessonMeta[] => memo(`meta-${slug}`, () => {
  const level = lineOf(slug).level;
  const list = lessons().filter((l) => l.level === level).sort((a, b) => a.order - b.order);
  const topicOf = (l: Raw.Lesson) => {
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
  const { stations, extraStations = 0 } = lineOf(slug);
  // Bài bổ sung có ga riêng ở cuối tuyến, để cách chia ga của các bài gốc không đổi.
  const extra = all.filter((l) => isSupplement(l.id)).length;
  const sizes = [...stageSizes(all.length - extra, stations.length - extraStations), ...(extraStations ? stageSizes(extra, extraStations) : [])];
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
  const pick = <K extends keyof Raw.Lesson["content"]>(k: K) => c.flatMap((x) => (x[k] ?? []) as string[]);
  return {
    words: pick("wordIds").map(wordItem), kanji: pick("kanjiIds").map(kanjiItem), grammar: pick("grammarIds").map(grammarItem),
    idioms: pick("idiomIds").map(idiomItem), keigo: pick("keigoIds").map(keigoItem), pairs: pick("pairIds").map(pairItem),
    phrases: pick("phraseCategoryIds").flatMap((id) => byId<Raw.PhraseCategory>("phrases.json").get(id)!.phraseIds).map(phraseItem),
  };
}
const QUIZ_TYPES: Record<QuizKind, Raw.Quiz["type"][]> = {
  vocab: ["word_to_meaning", "meaning_to_word"], reading: ["kanji_reading"], kanji: ["kanji_meaning"],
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
export const conjFile = (slug: LevelSlug): ConjFile =>
  Object.fromEntries(load<Raw.Conjugation[]>("conjugations.json").filter((x) => slugOf(words().get(x.wordId)!.level) === slug).map((x) => [x.wordId, x.forms]));

export const DATA_FILES = ["dict", "extra", "conj", "quiz-vocab", "quiz-reading", "quiz-kanji", "quiz-grammar"] as const;
export const LEVEL_SLUGS = LINES.map((l) => l.slug);
