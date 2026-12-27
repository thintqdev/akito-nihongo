import type * as Base from "../types";

/** N5 dùng cùng cấu trúc với N3–N1, thêm bảng chữ cái và bảng đếm. */
export type Level = 5;
type At<T> = Omit<T, "level"> & { level: Level };

export type Vocabulary = At<Base.Vocabulary>;
export type Topic = Base.Topic;
/** `formReadings` chỉ có khi cách đọc của chữ Hán đổi theo thể (来る: きます, こない). */
export type Conjugation = Base.Conjugation & { formReadings?: Record<string, string> };
export type Kanji = At<Base.Kanji>;
export type Grammar = At<Base.Grammar>;
export type PhraseCategory = At<Base.PhraseCategory>;
export type Dialogue = At<Base.Dialogue>;
export type Sentence = Omit<Base.Sentence, "level" | "source"> & { level: Level; source: Base.Sentence["source"] | "vocabulary" };

export interface KanaExample { word: string; romaji: string; meaningVi: string }
export interface Kana {
  id: string; char: string; romaji: string; script: "hiragana" | "katakana";
  kind: "base" | "dakuten" | "handakuten" | "yoon"; groupId: string;
  /** Mẹo nhớ (âm cơ bản) hoặc cách ghép (âm đục, âm ghép). */
  hintVi: string;
  /** null khi chữ gần như không dùng trong từ thật. */
  example: KanaExample | null;
  /** Chữ cùng âm ở bảng kia. */
  pairId: string;
  /** Các chữ dễ nhìn nhầm. */
  similarIds: string[];
}
export interface KanaGroup { id: string; titleVi: string; kind: Kana["kind"]; script: Kana["script"]; kanaIds: string[] }
export interface KanaRule { id: string; mark: string; titleVi: string; textVi: string; examples: KanaExample[] }
/** `similar` là các nhóm chữ dễ nhầm, mỗi nhóm là danh sách id. */
export interface KanaFile { kana: Kana[]; groups: KanaGroup[]; rules: KanaRule[]; similar: { hiragana: string[][]; katakana: string[][] } }

export interface Counter { id: string; suffix: string; nameVi: string; usageVi: string; items: { n: number; word: string; reading: string; irregular: boolean }[] }

export type QuizType = Base.Quiz["type"] | "kana_to_romaji" | "romaji_to_kana" | "kana_word" | "counter_reading";
export type Quiz = Omit<Base.Quiz, "level" | "type"> & { level: Level; type: QuizType };
export interface Lesson {
  id: string; order: number; level: Level; type: "kana" | "lesson" | "counters" | "conversation"; titleVi: string;
  content: { kanaIds?: string[]; kanaRuleIds?: string[]; wordIds?: string[]; kanjiIds?: string[]; grammarIds?: string[]; counterIds?: string[]; phraseCategoryIds?: string[]; dialogueIds?: string[] };
}
/** Đường nét theo thứ tự viết, khung 109×109. Nguồn KanjiVG, CC BY-SA 3.0. */
export type Strokes = Record<string, string[]>;
