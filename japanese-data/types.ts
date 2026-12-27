export type Level = 1 | 2 | 3 | 4 | 5;
export interface RubySegment { text: string; furigana?: string; }
export interface Vocabulary { id: string; word: string; reading: string; furigana: RubySegment[]; meaningVi: string; level: Level; levelSource: "list" | "estimated" | "review"; partOfSpeech: "noun" | "verb" | "adj-i" | "adj-na" | "adverb" | "conjunction" | "expression" | "adnominal" | "pronoun"; transitivity: "transitive" | "intransitive" | "both" | null; isSuruVerb: boolean; isNaAdjective: boolean; topicId: string; hanViet: string | null; exampleIds: string[]; }
export interface ExtendedVocabulary { id: string; word: string; reading: string; meaningVi: string | null; meaningEn: string; level: Level; hanViet: string | null; }
export interface Topic { id: string; nameVi: string; nameJa: string; wordIds: string[]; }
export interface Conjugation { wordId: string; word: string; reading: string; type: string; forms: Record<string, string>; }
export interface Kanji { id: string; kanji: string; hanViet: string | null; meaningVi: string | null; meaningsEn: string[]; onyomi: string[]; kunyomi: string[]; strokeCount: number; grade: number | null; frequency: number | null; level: Level; wordIds: string[]; }
export interface Sentence { id: string; japanese: string; reading: string; furigana: RubySegment[]; meaningVi: string; level: Level; source: "grammar" | "phrase" | "dialogue"; refId: string; }
export interface Grammar { id: string; pattern: string; meaningVi: string; formationVi: string; level: Level; exampleIds: string[]; examples: { japanese: string; reading: string; meaningVi: string }[]; }
export interface PhraseCategory { id: string; nameVi: string; level: Level; phraseIds: string[]; }
export interface Dialogue { id: string; titleVi: string; titleJa: string; level: Level; lines: { speaker: string; sentenceId: string; japanese: string; reading: string; meaningVi: string }[]; }
export interface Keigo { id: string; plain: string; plainReading: string; respectful: string[]; humble: string[]; meaningVi: string; }
export interface VerbRef { word: string; reading: string; wordId: string | null; }
export interface VerbPair { id: string; intransitive: VerbRef; transitive: VerbRef; }
export interface Idiom { id: string; type: "yojijukugo" | "proverb" | "idiom"; japanese: string; reading: string; furigana: RubySegment[]; meaningVi: string; hanViet: string | null; }
export interface Quiz { id: string; type: "word_to_meaning" | "meaning_to_word" | "kanji_reading" | "kanji_meaning" | "grammar_meaning" | "sentence_translation"; level: Level; refId: string; prompt: string; options: string[]; answerIndex: number; explanationVi: string; }
export interface Lesson { id: string; order: number; level: Level; type: "lesson" | "conversation" | "verb_pairs" | "keigo" | "idioms"; titleVi: string; content: { wordIds?: string[]; kanjiIds?: string[]; grammarIds?: string[]; phraseCategoryIds?: string[]; dialogueIds?: string[]; pairIds?: string[]; keigoIds?: string[]; idiomIds?: string[]; }; }
