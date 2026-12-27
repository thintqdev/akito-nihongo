import type { Level, RubySegment, Vocabulary } from "../japanese-data/types";
export type { Level, RubySegment };

export type LevelSlug = "n5" | "n4" | "n3" | "n2" | "n1";

/** Các loại thẻ học. `t` là khóa phân biệt, `id` là ID gốc trong dữ liệu. */
export type WordItem = {
  t: "word"; id: string; word: string; reading: string; ruby: RubySegment[]; vi: string; level: Level;
  pos: Vocabulary["partOfSpeech"]; trans: Vocabulary["transitivity"]; suru: boolean; hv: string | null;
  topic: string; ex?: Example;
  /** Nghĩa do AI dịch trong `japanese-data/supplement`, chưa có người soát. */
  draft?: boolean;
};
export type Example = {
  ruby: RubySegment[]; ja: string; vi: string;
  /** Câu do AI viết, chưa có người soát. */
  draft?: boolean;
};
export type KanjiItem = {
  t: "kanji"; id: string; kanji: string; hv: string | null; vi: string | null; en: string[];
  /** Đường nét để tập viết, có ở N5 và N4. */
  paths?: string[][];
  on: string[]; kun: string[]; strokes: number; level: Level; words: { w: string; r: string; vi: string }[];
};
export type GrammarItem = {
  t: "grammar"; id: string; pattern: string; vi: string; form: string; level: Level; examples: Example[];
};
export type IdiomItem = {
  t: "idiom"; id: string; kind: "yojijukugo" | "proverb" | "idiom"; ja: string; ruby: RubySegment[]; vi: string; hv: string | null;
};
export type KeigoItem = {
  t: "keigo"; id: string; plain: string; reading: string; respectful: string[]; humble: string[]; vi: string;
};
export type VerbSide = { w: string; r: string; vi: string | null };
export type PairItem = { t: "pair"; id: string; intr: VerbSide; tran: VerbSide };
export type PhraseItem = { t: "phrase"; id: string; ruby: RubySegment[]; ja: string; vi: string };
export type KanaExample = { word: string; romaji: string; vi: string };
export type KanaItem = {
  t: "kana"; id: string; char: string; romaji: string; script: "hiragana" | "katakana"; kind: "base" | "dakuten" | "handakuten" | "yoon";
  hint: string; ex: KanaExample | null; pair: string; similar: { char: string; romaji: string }[];
  /** Nét của từng chữ; âm ghép có hai chữ. */
  paths: string[][];
};
export type RuleItem = { t: "rule"; id: string; mark: string; title: string; text: string; examples: KanaExample[] };
export type CounterItem = { t: "counter"; id: string; suffix: string; name: string; usage: string; rows: { w: string; r: string; odd: boolean }[] };
export type Item = KanaItem | RuleItem | CounterItem | WordItem | KanjiItem | GrammarItem | IdiomItem | KeigoItem | PairItem | PhraseItem;

export type Question = {
  id: string; ref: string;
  /** Câu lệnh tiếng Việt, ví dụ "Từ này nghĩa là gì?" */
  ask: string;
  prompt: string; promptJa: boolean;
  options: string[]; optionsJa: boolean; answer: number;
  explain: string;
  /** Câu tiếng Nhật để đọc to sau khi trả lời. */
  say?: string;
};

export type DialogueLine = { who: string; ruby: RubySegment[]; ja: string; vi: string };
export type Section = {
  title: string;
  items: Item[];
  dialogue?: { titleVi: string; titleJa: string; lines: DialogueLine[] };
  questions: Question[];
};

export type LessonKind = "kana" | "counters" | "lesson" | "conversation" | "verb_pairs" | "keigo" | "idioms";
export type LessonMeta = {
  id: string; no: number; kind: LessonKind; level: LevelSlug;
  title: string; ja: string; part: string | null;
  counts: { label: string; n: number }[]; sections: number;
};
export type StageMeta = { index: number; lessons: LessonMeta[] };
export type LessonFull = LessonMeta & {
  sectionList: Section[]; stage: number; stageLessonIds: string[]; levelLessonIds: string[]; next: string | null;
  prev: { id: string; no: number; sections: number } | null; prevStageIds: string[];
};
export type QuizKind = "kana" | "vocab" | "reading" | "kanji" | "grammar";
export type DictFile = { kana: KanaItem[]; rules: RuleItem[]; counters: CounterItem[]; words: WordItem[]; kanji: KanjiItem[]; grammar: GrammarItem[]; idioms: IdiomItem[]; keigo: KeigoItem[]; pairs: PairItem[]; phrases: PhraseItem[] };
export type ExtraWord = { id: string; word: string; reading: string; en: string; vi?: string; sameAs?: string };
export type ConjFile = Record<string, Record<string, string>>;
