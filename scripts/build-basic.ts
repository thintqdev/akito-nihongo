/** Dựng japanese-data/{n5,n4}/*.json từ source/ của từng cấp. Chạy: npm run data:n5, npm run data:n4 */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import type * as N5 from "../japanese-data/n5/types";

const L = process.argv[2];
if (L !== "n5" && L !== "n4") throw new Error("Cần cấp: n5 hoặc n4");
const OUT = path.join(process.cwd(), "japanese-data", L);
const src = (f: string) => readFileSync(path.join(OUT, "source", f), "utf8");
const lines = (f: string) => src(f).split("\n").filter(Boolean);
const fail = (msg: string): never => { throw new Error(msg); };
const pad = (n: number, w: number) => String(n).padStart(w, "0");
/** Hai cấp chung cấu trúc nên dùng kiểu của N5; số cấp thật là 4 khi dựng N4 (xem n4/types.ts). */
const level = Number(L[1]) as 5;

// ---------- Furigana ----------
const KANJI = "[\\u4e00-\\u9fff々〆ヶ]";
function ruby(raw: string) {
  const text = raw.replace(/\s/g, "");
  const furigana: { text: string; furigana?: string }[] = [];
  let at = 0;
  for (const m of text.matchAll(new RegExp(`(${KANJI}+)\\[([ぁ-んー]+)\\]`, "g"))) {
    if (m.index > at) furigana.push({ text: text.slice(at, m.index) });
    furigana.push({ text: m[1], furigana: m[2] });
    at = m.index + m[0].length;
  }
  if (at < text.length) furigana.push({ text: text.slice(at) });
  if (furigana.some((s) => /[[\]]/.test(s.text) || (!s.furigana && new RegExp(KANJI).test(s.text)))) fail(`Thiếu furigana: ${raw}`);
  return { text: furigana.map((s) => s.text).join(""), reading: furigana.map((s) => s.furigana ?? s.text).join(""), furigana };
}
/** Tệp có dòng tiêu đề "# a|b|c" rồi các dòng con. */
function blocks(f: string) {
  const out: { head: string[]; rows: string[] }[] = [];
  for (const l of lines(f)) {
    if (l.startsWith("# ")) out.push({ head: l.slice(2).split("|"), rows: [] });
    else (out.at(-1) ?? fail(`${f}: thiếu tiêu đề`)).rows.push(l);
  }
  return out;
}
const cells = (row: string, n: number) => { const p = row.split("|"); return p.length === n ? p : fail(`Cần ${n} cột: ${row}`); };

// ---------- Câu ----------
const sentences: N5.Sentence[] = [];
function sentence(raw: string, meaningVi: string, source: N5.Sentence["source"], refId: string) {
  const r = ruby(raw);
  const s = { id: `${L}s${pad(sentences.length + 1, 4)}`, japanese: r.text, reading: r.reading, furigana: r.furigana, meaningVi, level, source, refId };
  sentences.push(s);
  return s;
}

// ---------- Từ vựng ----------
const POS: Record<string, N5.Vocabulary["partOfSpeech"]> = { n: "noun", "n+": "noun", pr: "pronoun", ai: "adj-i", an: "adj-na", av: "adverb", cj: "conjunction", ex: "expression", ad: "adnominal" };
const TRANS = { t: "transitive", i: "intransitive", b: "both" } as const;
const jlpt = new Set(lines("jlpt-list.txt"));
const vocabulary: N5.Vocabulary[] = [];
const topics: N5.Topic[] = [];
const conjugations: N5.Conjugation[] = [];
/** Động từ chỉ trạng thái: các thể này không dùng. */
const VOICE = ["potential", "passive", "causative", "causativePassive"], WILL = ["volitional", "imperative", "prohibitive", "tai"];
const NO_FORMS: Record<string, string[]> = { できる: [...VOICE, ...WILL], 要る: [...VOICE, ...WILL], 分かる: ["potential", "passive", "causativePassive"], 晴れる: [...VOICE, ...WILL], 曇る: [...VOICE, ...WILL], かかる: ["potential", "passive"],
  ...Object.fromEntries("見える 聞こえる 足りる 暮れる 沸く 乾く 済む 鳴る 光る 点く 空く 込む 焼ける 割れる 折れる 壊れる 汚れる 冷える 増える 決まる 続く 見つかる 直る 治る 無くなる 揺れる 合う 止む 過ぎる 似る ご覧になる お出でになる 召し上がる".split(" ").map((w) => [w, [...VOICE, ...WILL]])),
  ...Object.fromEntries("いらっしゃる なさる くださる おっしゃる".split(" ").map((w) => [w, [...VOICE, "volitional", "prohibitive", "tai"]])),
  ...Object.fromEntries("参る おる 致す 申す 申し上げる 差し上げる 伺う 拝見する".split(" ").map((w) => [w, [...VOICE, "imperative", "prohibitive"]])),
  いただく: ["passive", "causative", "causativePassive", "imperative", "prohibitive"] };
/** Bốn động từ tôn kính: ます và mệnh lệnh dùng い (いらっしゃいます, ください). */
const HONOR = /^(いらっしゃる|なさる|くださる|おっしゃる)$/;
/** N4: xen kẽ danh từ, động từ, tính từ thay vì học hết danh từ trước. N5 theo thứ tự trong tệp. */
const ORDER = L === "n4" ? "people family move work school hands adji home things change food clothes adjna body mind feel adv1 town transport talk adv2 nature events hobby time link study life society amount abstract keigo".split(" ") : null;
const wordBlocks = [...blocks("words-1.txt"), ...blocks("words-2.txt")];
if (ORDER) {
  if (wordBlocks.length !== ORDER.length || wordBlocks.some((b) => !ORDER.includes(b.head[0]))) fail("ORDER không khớp chủ đề");
  wordBlocks.sort((a, b) => ORDER.indexOf(a.head[0]) - ORDER.indexOf(b.head[0]));
}
for (const { head, rows } of wordBlocks) {
  const topic = { id: `${L}_${head[0]}`, nameVi: head[1], nameJa: head[2], wordIds: [] as string[] };
  topics.push(topic);
  for (const row of rows) {
    const [raw, pos, meaningVi, hanViet, ex, exVi] = cells(row, 6);
    const w = ruby(raw), id = `${L}v${pad(vocabulary.length + 1, 3)}`, verb = /^v([15sk])([tib])$/.exec(pos);
    const bare = (s: string) => s.replace(/〜/g, "");
    // Danh sách N4 ghi 正月, 客, 寺; ở đây dạy お正月, お客さん, お寺.
    const listed = (s: string) => jlpt.has(bare(s)) || (L === "n4" && jlpt.has(s.replace(/^[おご]|さん$/g, "")));
    vocabulary.push({
      id, word: w.text, reading: w.reading, furigana: w.furigana, meaningVi, level,
      levelSource: listed(w.text) || listed(w.reading) ? "list" : "estimated",
      partOfSpeech: verb ? "verb" : POS[pos] ?? fail(`Loại từ lạ: ${row}`),
      transitivity: verb ? TRANS[verb[2] as "t"] : null, isSuruVerb: pos === "n+", isNaAdjective: pos === "an",
      topicId: topic.id, hanViet: hanViet || null, exampleIds: [sentence(ex, exVi, "vocabulary", id).id],
    });
    topic.wordIds.push(id);
    const type = verb ? { 1: "v1", 5: "v5", s: "suru", k: "kuru" }[verb[1]]! : pos === "ai" ? "adj-i" : pos === "an" ? "adj-na" : null;
    if (!type) continue;
    const forms = conjugate(w.text, type);
    if (w.text === "くれる") forms.imperative = "くれ";
    if (HONOR.test(w.text)) { forms.imperative = `${w.text.slice(0, -1)}い`; forms.masu = `${forms.imperative}ます`; }
    for (const f of NO_FORMS[w.text] ?? []) delete forms[f];
    conjugations.push({ wordId: id, word: w.text, reading: w.reading, type, forms, ...(type === "kuru" && w.text !== w.reading ? { formReadings: conjugate(w.reading, type) } : {}) });
  }
}

// ---------- Chia thể ----------
function conjugate(word: string, type: string): Record<string, string> {
  const s = word.slice(0, -1);
  if (type === "adj-na") return { attributive: word === "同じ" ? word : /^(別|普通)$/.test(word) ? `${word}の` : `${word}な`, negative: `${word}ではない`, past: `${word}だった`, pastNegative: `${word}ではなかった`, te: `${word}で`, ba: `${word}なら`, adverb: `${word}に` };
  if (type === "adj-i") {
    const good = /(^|かっこ|かっこう)(いい|良い)$/.test(word);
    const b = good && word.endsWith("いい") ? `${word.slice(0, -2)}よ` : s;
    return { negative: `${b}くない`, past: `${b}かった`, pastNegative: `${b}くなかった`, te: `${b}くて`, ba: `${b}ければ`, adverb: `${b}く`, noun: `${b}さ`, // かわいそう là "tội nghiệp", không phải "có vẻ dễ thương".
      ...(word === "かわいい" || word === "よろしい" ? {} : { conjecture: good ? `${b}さそうだ` : `${b}そうだ` }) };
  }
  const make = (masu: string, te: string, nai: string, ba: string, vol: string, imp: string, pot: string, pas: string, cau: string, cap: string) => ({
    masu: `${masu}ます`, te, ta: te.replace(/て$/, "た").replace(/で$/, "だ"), nai: `${nai}ない`, nakatta: `${nai}なかった`, ba, volitional: vol, imperative: imp,
    prohibitive: `${word}な`, potential: pot, passive: pas, causative: cau, causativePassive: cap, tai: `${masu}たい`,
  });
  if (type === "v1") return make(s, `${s}て`, s, `${s}れば`, `${s}よう`, `${s}ろ`, `${s}られる`, `${s}られる`, `${s}させる`, `${s}させられる`);
  if (type === "suru") {
    const b = word.slice(0, -2);
    return make(`${b}し`, `${b}して`, `${b}し`, `${b}すれば`, `${b}しよう`, `${b}しろ`, `${b}できる`, `${b}される`, `${b}させる`, `${b}させられる`);
  }
  if (type === "kuru") {
    const k = word.endsWith("来る"), b = word.slice(0, -2), ki = b + (k ? "来" : "き"), ko = b + (k ? "来" : "こ"), ku = b + (k ? "来" : "く");
    return make(ki, `${ki}て`, ko, `${ku}れば`, `${ko}よう`, `${ko}い`, `${ko}られる`, `${ko}られる`, `${ko}させる`, `${ko}させられる`);
  }
  const ROW: Record<string, string> = { う: "わいえお", く: "かきけこ", ぐ: "がぎげご", す: "さしせそ", つ: "たちてと", ぬ: "なにねの", ぶ: "ばびべぼ", む: "まみめも", る: "らりれろ" };
  const TE: Record<string, string> = { う: "って", つ: "って", る: "って", く: "いて", ぐ: "いで", す: "して", ぬ: "んで", ぶ: "んで", む: "んで" };
  const end = word.at(-1)!, [a, i, e, o] = ROW[end] ?? fail(`Không chia được: ${word}`);
  const te = s + (/(行|い)く$/.test(word) && word !== "おく" ? "って" : TE[end]);
  // ある: thể phủ định là ない, không dùng khả năng, bị động, sai khiến.
  if (word === "ある") return { masu: "あります", te: "あって", ta: "あった", nai: "ない", nakatta: "なかった", ba: "あれば", volitional: "あろう" };
  return make(s + i, te, s + a, `${s}${e}ば`, `${s}${o}う`, s + e, `${s}${e}る`, `${s}${a}れる`, `${s}${a}せる`, end === "す" ? `${s}${a}せられる` : `${s}${a}される`);
}

// ---------- Kanji, ngữ pháp, mẫu câu, hội thoại, bảng đếm ----------
const meta = JSON.parse(src("kanji-meta.json")) as Record<string, { strokes: number; grade: number | null; freq: number | null; meaningsEn: string[] }>;
/** Nhiều chữ N4 nằm trong từ đã học ở N5 (犬, 町, 魚). */
const n5Words = L === "n4" ? JSON.parse(readFileSync(path.join(OUT, "../n5/vocabulary.json"), "utf8")) as N5.Vocabulary[] : [];
const kanji: N5.Kanji[] = lines("kanji.txt").map((l, i) => {
  const [k, hanViet, meaningVi, on, kun] = cells(l, 5), m = meta[k] ?? fail(`Thiếu kanji-meta: ${k}`);
  return { id: `${L}j${pad(i + 1, L === "n4" ? 3 : 2)}`, kanji: k, hanViet, meaningVi, meaningsEn: m.meaningsEn, onyomi: on.split("、").filter(Boolean), kunyomi: kun.split("、").filter(Boolean), strokeCount: m.strokes, grade: m.grade, frequency: m.freq, level, wordIds: [...vocabulary, ...n5Words].filter((v) => v.word.includes(k)).map((v) => v.id) };
});
const grammar: N5.Grammar[] = lines("grammar.txt").map((l, i) => {
  const [pattern, meaningVi, formationVi, a, aVi, b, bVi] = cells(l, 7), id = `${L}g${pad(i + 1, 2)}`;
  const ex = [sentence(a, aVi, "grammar", id), sentence(b, bVi, "grammar", id)];
  return { id, pattern, meaningVi, formationVi, level, exampleIds: ex.map((s) => s.id), examples: ex.map(({ japanese, reading, meaningVi }) => ({ japanese, reading, meaningVi })) };
});
const phrases: N5.PhraseCategory[] = blocks("phrases.txt").map(({ head, rows }) => {
  const id = `${L}p_${head[0]}`;
  return { id, nameVi: head[1], level, phraseIds: rows.map((r) => { const [ja, vi] = cells(r, 2); return sentence(ja, vi, "phrase", id).id; }) };
});
const dialogues: N5.Dialogue[] = blocks("dialogues.txt").map(({ head, rows }, i) => {
  const id = `${L}d${pad(i + 1, 2)}`;
  return { id, titleVi: head[1], titleJa: ruby(head[0]).text, level, lines: rows.map((r) => {
    const [speaker, ja, vi] = cells(r, 3), s = sentence(ja, vi, "dialogue", id);
    return { speaker, sentenceId: s.id, japanese: s.japanese, reading: s.reading, meaningVi: vi };
  }) };
});
const counters: N5.Counter[] = blocks("counters.txt").map(({ head, rows }, i) => ({
  id: `${L}c${pad(i + 1, 2)}`, suffix: head[0], nameVi: head[1], usageVi: head[2],
  items: rows.join(" ").split(/\s+/).map((t, n) => { const r = ruby(t.replace("*", "")); return { n: n + 1, word: r.text, reading: r.reading, irregular: t.endsWith("*") }; }),
}));

// ---------- Bảng chữ cái ----------
const hasKana = existsSync(path.join(OUT, "source/kana.txt"));
const kana: N5.Kana[] = [];
const groups: N5.KanaGroup[] = [];
const romajiOf = new Map<string, string>();
const kanaRows = (hasKana ? blocks("kana.txt") : []).map(({ head: [kind, first, titleVi], rows }) => ({ kind: kind as N5.Kana["kind"], first, titleVi, rows: rows.map((r) => cells(r, 9)) }));
for (const g of kanaRows) for (const r of g.rows) { romajiOf.set(r[0], r[1]); romajiOf.set(r[5], r[1]); }
"ァa ィi ゥu ェe ォo".split(" ").forEach((x) => romajiOf.set(x[0], x[1]));
const FOREIGN: Record<string, string> = { ティ: "ti", ディ: "di", ファ: "fa", フィ: "fi", フェ: "fe", フォ: "fo", ウィ: "wi", ウェ: "we", ウォ: "wo", チェ: "che", シェ: "she", ジェ: "je" };
function romaji(word: string) {
  let out = "", gem = false;
  for (let i = 0; i < word.length; ) {
    if (word[i] === " ") { out += " "; i++; continue; }
    if (/[っッ]/.test(word[i])) { gem = true; i++; continue; }
    if (word[i] === "ー") { out += out.at(-1); i++; continue; }
    const two = word.slice(i, i + 2), hit = FOREIGN[two] ?? (two.length === 2 ? romajiOf.get(two) : undefined);
    const r = hit ?? romajiOf.get(word[i]) ?? fail(`Không phiên âm được: ${word}`);
    out += (gem ? (r.startsWith("ch") ? "t" : r[0]) : "") + r;
    gem = false; i += hit ? 2 : 1;
  }
  return out;
}
const kid = (c: string) => `n5k-${c}`;
const similarSets = (hasKana ? blocks("kana-rules.txt") : []).filter((b) => b.head[0] === "confuse").map((b) => b.rows.map((r) => r.split(" ")));
for (const script of ["hiragana", "katakana"] as const) for (const g of kanaRows) {
  const o = script === "hiragana" ? 0 : 5;
  const group: N5.KanaGroup = { id: `n5kg-${g.rows[0][o]}`, titleVi: g.titleVi, kind: g.kind, script, kanaIds: [] };
  for (const r of g.rows) {
    const [char, hintVi, word, vi] = script === "hiragana" ? [r[0], r[2], r[3], r[4]] : [r[5], r[6], r[7], r[8]];
    const similarIds = [...new Set(similarSets.flat().filter((s) => s.includes(char)).flat())].filter((c) => c !== char).map(kid);
    kana.push({ id: kid(char), char, romaji: r[1], script, kind: g.kind, groupId: group.id, hintVi, example: vi.startsWith("(") ? null : { word, romaji: char === "を" ? "hon o yomu" : romaji(word), meaningVi: vi }, pairId: kid(r[o ? 0 : 5]), similarIds });
    group.kanaIds.push(kid(char));
  }
  groups.push(group);
}
const rules: N5.KanaRule[] = (hasKana ? blocks("kana-rules.txt") : []).filter((b) => b.head[0] === "rule").map(({ head, rows }, i) => ({
  id: `n5kr${i + 1}`, mark: head[1], titleVi: head[2], textVi: head[3],
  examples: rows.map((r) => {
    const [word, rom, meaningVi] = cells(r, 3);
    if (head[1] !== "は" && romaji(word) !== rom) fail(`Romaji lệch: ${word} ${rom} / ${romaji(word)}`);
    return { word, romaji: rom, meaningVi };
  }),
}));

// ---------- Câu hỏi ----------
let seed: number = level;
const rnd = () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const shuffle = <T,>(a: readonly T[]) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const quizzes: N5.Quiz[] = [];
/** `pools` xếp từ gần nhất tới xa nhất; phương án sai lấy lần lượt cho đủ 3. */
function ask(type: N5.QuizType, refId: string, prompt: string, answer: string, pools: string[][], explanationVi: string) {
  const wrong: string[] = [];
  for (const p of pools) for (const x of shuffle(p)) if (wrong.length < 3 && x !== answer && !wrong.includes(x)) wrong.push(x);
  if (wrong.length < 3) fail(`Thiếu phương án: ${type} ${prompt}`);
  const options = shuffle([answer, ...wrong]);
  quizzes.push({ id: `${L}q${pad(quizzes.length + 1, 4)}`, type, level, refId, prompt, options, answerIndex: options.indexOf(answer), explanationVi });
}
/** Hai nghĩa bị coi là trùng khi có một vế giống hoặc chứa nhau: "đỏ" và "màu đỏ". */
const glosses = (s: string) => s.toLowerCase().replace(/\([^)]*\)/g, "").split(/[,;/]/).map((x) => ` ${x.replace(/[….?~]/g, " ").replace(/\s+/g, " ").trim()} `).filter((x) => x.trim());
const clash = (a: string, b: string) => glosses(a).some((x) => glosses(b).some((y) => x.includes(y) || y.includes(x)));
/** Từ khác nhau nhưng nghĩa quá gần, không đặt chung một câu hỏi. */
const NEAR = lines("near.txt").map((l) => l.split("|"));
const near = (a: string, b: string) => NEAR.some((g) => g.includes(a) && g.includes(b));
/** Cách đọc khác cũng đúng, không được làm phương án sai. */
const ALT: Record<string, string[]> = { 私: ["わたくし"], 明日: ["あす", "みょうにち"], 昨日: ["さくじつ"], 日本: ["にっぽん"], 四: ["し"], 七: ["しち"], 九: ["く"], 今日: ["こんにち"], 昨夜: ["さくや"], 一昨日: ["いっさくじつ"], 一昨年: ["いっさくねん"], 明後日: ["みょうごにち"], 今年: ["こんねん"], 家: ["うち", "や"], 開く: ["ひらく"], 辛い: ["つらい"], 後: ["のち", "ご"], 外: ["ほか"], 中: ["ちゅう"], 上: ["じょう"], 下: ["もと"], 背: ["せい"], 何: ["なん", "なに"], 年: ["とし"], 時: ["じ"], 二十歳: ["にじゅっさい"], 風: ["ふう"], 角: ["つの"],
  表: ["ひょう"], 間: ["ま", "かん"], 工場: ["こうば"], 市: ["いち"], 十分: ["じゅっぷん", "じっぷん"], 大事: ["おおごと"], 汚れる: ["けがれる"], 怒る: ["いかる"], 寂しい: ["さみしい"], 訳: ["やく"], 米: ["べい"], 大分: ["だいぶん"], 固い: ["こわい"], 点: ["ちょぼ"], 通り: ["とおし"], 事: ["じ"], 妻: ["さい"] };
const samePos = (a: N5.Vocabulary, b: N5.Vocabulary) => a.partOfSpeech === b.partOfSpeech;
for (const v of vocabulary) {
  const ok = vocabulary.filter((x) => x.word !== v.word && x.reading !== v.reading && !clash(x.meaningVi, v.meaningVi) && !near(x.word, v.word));
  const rank = (f: (x: N5.Vocabulary) => string) => [ok.filter((x) => x.topicId === v.topicId && samePos(x, v)), ok.filter((x) => samePos(x, v)), ok].map((p) => p.map(f));
  const why = v.word === v.reading ? `${v.word} = ${v.meaningVi}` : `${v.word}（${v.reading}）= ${v.meaningVi}`;
  ask("word_to_meaning", v.id, v.word, v.meaningVi, rank((x) => x.meaningVi), why);
  ask("meaning_to_word", v.id, v.meaningVi, v.word, rank((x) => x.word), why);
  if (v.word === v.reading) continue;
  const valid = new Set([...(ALT[v.word] ?? []), ...vocabulary.filter((x) => x.word === v.word).map((x) => x.reading)]);
  const tail = /[ぁ-ん]*$/.exec(v.word)![0];
  const reads = vocabulary.filter((x) => x.word !== x.reading && !valid.has(x.reading) && x.reading.startsWith("〜") === v.reading.startsWith("〜") && !x.reading.endsWith("〜"));
  const close = (x: N5.Vocabulary) => Math.abs(x.reading.length - v.reading.length) <= 1;
  ask("kanji_reading", v.id, v.word, v.reading, [reads.filter((x) => close(x) && x.reading.endsWith(tail) && tail), reads.filter((x) => close(x) && samePos(x, v)), reads].map((p) => p.map((x) => x.reading)), why);
}
const kLabel = (k: N5.Kanji) => `${k.hanViet!.toUpperCase()} - ${k.meaningVi}`;
for (const k of kanji) ask("kanji_meaning", k.id, k.kanji, kLabel(k), [kanji.filter((x) => !clash(x.meaningVi!, k.meaningVi!) && x.hanViet !== k.hanViet).map(kLabel)], [k.onyomi.length && `On: ${k.onyomi.join("、")}`, k.kunyomi.length && `Kun: ${k.kunyomi.join("、")}`].filter(Boolean).join(" / "));
for (const g of grammar) {
  const plain = (x: N5.Grammar) => !x.meaningVi.startsWith("tính từ đuôi"); // nghĩa lộ đáp án
  const other = grammar.filter((x) => plain(x) && x.id !== g.id && !clash(x.meaningVi, g.meaningVi) && !near(x.pattern, g.pattern));
  if (plain(g)) ask("grammar_meaning", g.id, g.pattern, g.meaningVi, [other.map((x) => x.meaningVi)], g.formationVi);
  g.examples.forEach((e, i) => ask("sentence_translation", g.exampleIds[i], e.japanese, e.meaningVi, [other.map((x) => x.examples[i].meaningVi)], `Ngữ pháp: ${g.pattern}`));
}
for (const k of kana) {
  const same = kana.filter((x) => x.script === k.script && x.romaji !== k.romaji);
  const rank = (f: (x: N5.Kana) => string) => [same.filter((x) => k.similarIds.includes(x.id)), same.filter((x) => x.kind === k.kind && (x.groupId === k.groupId || x.romaji.at(-1) === k.romaji.at(-1))), same.filter((x) => x.kind === k.kind), same].map((p) => p.map(f));
  ask("kana_to_romaji", k.id, k.char, k.romaji, rank((x) => x.romaji), `${k.char} = ${k.romaji}`);
  ask("romaji_to_kana", k.id, k.romaji, k.char, rank((x) => x.char), `${k.char} = ${k.romaji}`);
  if (k.example && k.char !== "を") {
    const e = k.example, words = same.filter((x) => x.example && x.char !== "を" && x.example.romaji !== e.romaji).map((x) => x.example!.romaji);
    ask("kana_word", k.id, e.word, e.romaji, [words.filter((w) => Math.abs(w.length - e.romaji.length) <= 1), words], `${e.word}（${e.romaji}）= ${e.meaningVi}`);
  }
}
for (const c of counters) for (const it of c.items) {
  const pool = c.items.filter((x) => x.n !== it.n && x.reading !== it.reading).map((x) => x.reading);
  // 四, 七, 九 còn cách đọc khác ở vài bảng, nên chỉ lấy cách đọc của số khác làm phương án sai.
  ask("counter_reading", c.id, it.word, it.reading, [pool], `${it.word}（${it.reading}）${it.irregular ? " – cách đọc đặc biệt" : ""}`);
}

// ---------- Bài học ----------
const lessons: N5.Lesson[] = [];
const lesson = (type: N5.Lesson["type"], titleVi: string, content: N5.Lesson["content"]) => lessons.push({ id: `${L}l${pad(lessons.length + 1, 2)}`, order: lessons.length + 1, level, type, titleVi, content });
const KANA_PLAN = [["あ", "か"], ["さ", "た"], ["な", "は"], ["ま", "や"], ["ら", "わ"], "similar", ["が", "ざ"], ["だ", "ば", "ぱ"], ["きゃ", "しゃ"], ["ちゃ", "ひゃ"], ["みゃ"], "rules"] as const;
if (hasKana) for (const [script, name] of [["hiragana", "Hiragana"], ["katakana", "Katakana"]] as const) for (const step of KANA_PLAN) {
  if (step === "similar") lesson("kana", `${name}: chữ dễ nhầm`, { kanaIds: [...new Set(similarSets[script === "hiragana" ? 0 : 1].flat())].map(kid) });
  else if (step === "rules") lesson("kana", script === "hiragana" ? "Hiragana: âm ngắt, trường âm, trợ từ" : "Katakana: âm nước ngoài", { kanaRuleIds: rules.filter((r) => (r.mark === "ファ") === (script === "katakana")).map((r) => r.id) });
  else {
    const hira = step.map((f) => groups.find((g) => g.id === `n5kg-${f}`) ?? fail(`Thiếu nhóm ${f}`));
    const picked = hira.map((g) => script === "hiragana" ? g : groups[groups.indexOf(g) + groups.length / 2]);
    const heads = picked.map((g) => g.kanaIds[0].slice(4));
    lesson("kana", `${name}: ${picked[0].kind === "yoon" ? "âm ghép" : picked[0].kind === "base" ? "hàng" : "âm đục, hàng"} ${heads.join("・")}`, { kanaIds: picked.flatMap((g) => g.kanaIds) });
  }
}
const chunks = topics.flatMap((t) => {
  const n = Math.max(1, Math.round(t.wordIds.length / 13)), size = t.wordIds.length / n;
  return Array.from({ length: n }, (_, i) => ({ topic: t, last: i === n - 1, titleVi: n > 1 ? `${t.nameVi} (${i + 1})` : t.nameVi, wordIds: t.wordIds.slice(Math.round(i * size), Math.round((i + 1) * size)), kanjiIds: [] as string[] }));
});
// Chữ Hán vào bài có từ dùng chữ đó trước, phần còn lại lấp chỗ trống.
const left = new Set(kanji);
const CAPS = L === "n4" ? [1, 2, 3, 4] : [1, 2];
for (const max of CAPS) for (const c of chunks) for (const k of [...left]) if (c.kanjiIds.length < max && c.wordIds.some((w) => k.wordIds.includes(w))) { c.kanjiIds.push(k.id); left.delete(k); }
for (const max of CAPS) for (const c of chunks) for (const k of [...left]) if (c.kanjiIds.length < max) { c.kanjiIds.push(k.id); left.delete(k); }
if (left.size) fail(`Còn ${left.size} kanji chưa xếp bài`);
const byIdx = (xs: { id: string }[], ...n: number[]) => n.map((i) => xs[i].id);
const cat = (...n: string[]) => n.map((x) => `${L}p_${x}`);
const AFTER_N4: Record<string, () => void> = {
  work: () => lesson("conversation", "Hội thoại: điện thoại và chỗ làm", { phraseCategoryIds: cat("phone", "work"), dialogueIds: byIdx(dialogues, 0) }),
  home: () => lesson("conversation", "Hội thoại: giúp chuyển nhà", { phraseCategoryIds: cat("request"), dialogueIds: byIdx(dialogues, 5) }),
  food: () => lesson("conversation", "Hội thoại: ở nhà hàng", { phraseCategoryIds: cat("service"), dialogueIds: byIdx(dialogues, 2) }),
  clothes: () => lesson("counters", "Cách đếm: giày, quần áo", { counterIds: byIdx(counters, 1, 2) }),
  body: () => lesson("conversation", "Hội thoại: ở bệnh viện", { phraseCategoryIds: cat("hospital"), dialogueIds: byIdx(dialogues, 1) }),
  town: () => lesson("counters", "Cách đếm: nhà, xe và máy móc", { counterIds: byIdx(counters, 0, 3) }),
  transport: () => lesson("conversation", "Hội thoại: để quên đồ, bàn chuyện du lịch", { phraseCategoryIds: cat("feelings"), dialogueIds: byIdx(dialogues, 4, 3) }),
  time: () => lesson("counters", "Cách đếm: tuần và thứ tự", { counterIds: byIdx(counters, 4, 5) }),
};
const AFTER: Record<string, () => void> = L === "n4" ? AFTER_N4 : {
  people: () => lesson("conversation", "Hội thoại: chào hỏi, giới thiệu", { phraseCategoryIds: cat("greetings", "introduce"), dialogueIds: byIdx(dialogues, 0) }),
  numbers: () => lesson("counters", "Cách đếm: cái, người, tuổi", { counterIds: byIdx(counters, 4, 5, 14) }),
  counters: () => { lesson("counters", "Cách đếm: vật nhỏ, dài, mỏng, sách", { counterIds: byIdx(counters, 6, 7, 8, 9) }); lesson("counters", "Cách đếm: cốc, con vật, tầng, lần", { counterIds: byIdx(counters, 10, 11, 12, 13) }); },
  time: () => lesson("counters", "Cách đọc giờ và phút", { counterIds: byIdx(counters, 0, 1) }),
  days: () => lesson("counters", "Cách đọc ngày và tháng", { counterIds: byIdx(counters, 2, 3) }),
  food: () => lesson("conversation", "Hội thoại: mua sắm", { phraseCategoryIds: cat("shop", "thanks"), dialogueIds: byIdx(dialogues, 1) }),
  questions: () => lesson("conversation", "Hội thoại: hỏi đường, rủ đi chơi", { phraseCategoryIds: cat("class", "home"), dialogueIds: byIdx(dialogues, 2, 3) }),
};
chunks.forEach((c, i) => {
  const at = (n: number) => Math.round((n * grammar.length) / chunks.length);
  lesson("lesson", c.titleVi, { wordIds: c.wordIds, kanjiIds: c.kanjiIds, grammarIds: grammar.slice(at(i), at(i + 1)).map((g) => g.id) });
  if (c.last) AFTER[c.topic.id.slice(3)]?.();
});

// ---------- Ghi tệp ----------
const save = (f: string, data: unknown[]) => writeFileSync(path.join(OUT, f), `[\n${data.map((x) => JSON.stringify(x)).join(",\n")}\n]\n`);
save("vocabulary.json", vocabulary); save("topics.json", topics); save("conjugations.json", conjugations); save("sentences.json", sentences);
save("kanji.json", kanji); save("grammar.json", grammar); save("phrases.json", phrases); save("dialogues.json", dialogues); save("counters.json", counters);
save("quizzes.json", quizzes); save("lessons.json", lessons);
if (hasKana) {
const kanaFile: N5.KanaFile = { kana, groups, rules, similar: { hiragana: similarSets[0].map((s) => s.map(kid)), katakana: similarSets[1].map((s) => s.map(kid)) } };
writeFileSync(path.join(OUT, "kana.json"), `${JSON.stringify(kanaFile, null, 1)}\n`);
}
console.log({ kana: kana.length, words: vocabulary.length, list: vocabulary.filter((v) => v.levelSource === "list").length, topics: topics.length, conjugations: conjugations.length, kanji: kanji.length, grammar: grammar.length, sentences: sentences.length, counters: counters.length, quizzes: quizzes.length, lessons: lessons.length });
