import type * as N5 from "../n5/types";

/** N4 dùng cùng cấu trúc với N5, không có bảng chữ cái. */
export type Level = 4;
type At<T> = Omit<T, "level"> & { level: Level };

export type Vocabulary = At<N5.Vocabulary>;
export type Topic = N5.Topic;
export type Conjugation = N5.Conjugation;
/** `wordIds` gồm từ N4 trước, rồi tới từ N5 dùng chữ đó. */
export type Kanji = At<N5.Kanji>;
export type Grammar = At<N5.Grammar>;
export type PhraseCategory = At<N5.PhraseCategory>;
export type Dialogue = At<N5.Dialogue>;
export type Sentence = At<N5.Sentence>;
export type Counter = N5.Counter;
export type Quiz = At<N5.Quiz>;
export type Lesson = At<N5.Lesson>;
export type Strokes = N5.Strokes;
