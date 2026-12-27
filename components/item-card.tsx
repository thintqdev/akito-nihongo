"use client";
import { speak, useJaVoice } from "@/lib/client";
import type { CounterItem, GrammarItem, IdiomItem, Item, KanaItem, KanjiItem, KeigoItem, PairItem, PhraseItem, RuleItem, WordItem } from "@/lib/types";
import { Ruby, Speak } from "./ui";
import { WriteButton } from "./write-pad";

export const POS: Record<WordItem["pos"], string> = {
  noun: "Danh từ", verb: "Động từ", "adj-i": "Tính từ い", "adj-na": "Tính từ な", adverb: "Phó từ", conjunction: "Liên từ",
  expression: "Cụm từ", adnominal: "Liên thể từ", pronoun: "Đại từ",
};
export const TRANS = { transitive: "Tha động từ", intransitive: "Tự động từ", both: "Tự và tha động từ" };
export const IDIOM = { yojijukugo: "Thành ngữ bốn chữ", proverb: "Tục ngữ", idiom: "Quán dụng ngữ" };

export const Tag = ({ children }: { children: React.ReactNode }) => <span className="rounded-lg bg-line-soft px-2.5 py-0.5 text-sm font-bold text-line">{children}</span>;
const Row = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <div className="grid grid-cols-[6.500rem_1fr] gap-3 py-2"><dt className="text-muted">{label}</dt><dd>{children}</dd></div>
);
function ExampleLine({ e }: { e: { ruby: WordItem["ruby"]; ja: string; vi: string } }) {
  return (
    <div className="flex items-start gap-3 rounded-2xl bg-sunk p-4 text-left">
      <div className="flex-1"><p className="font-kana text-xl leading-loose"><Ruby s={e.ruby} /></p><p className="text-muted">{e.vi}</p></div>
      <Speak text={e.ja} />
    </div>
  );
}

function Word({ x }: { x: WordItem }) {
  return (
    <div className="grid justify-items-center gap-4 text-center">
      <p className={`word-sun min-h-44 content-center font-kana leading-relaxed ${x.word.length > 6 ? "text-3xl sm:text-5xl" : x.word.length > 4 ? "text-4xl sm:text-6xl" : "text-5xl sm:text-7xl"} sm:leading-relaxed`}><Ruby s={x.ruby} always /></p>
      <p className="text-2xl font-extrabold">{x.vi}</p>
      <Speak text={x.word} big />
      <div className="flex flex-wrap justify-center gap-2">
        <Tag>{POS[x.pos]}</Tag>{x.trans && <Tag>{TRANS[x.trans]}</Tag>}{x.suru && <Tag><span lang="ja">＋する</span></Tag>}
      </div>
      {x.hv && <p className="text-muted">Âm Hán Việt: <b className="font-bold text-ink">{x.hv}</b></p>}
      {x.ex && <div className="w-full"><ExampleLine e={x.ex} /></div>}
    </div>
  );
}
function Kanji({ x }: { x: KanjiItem }) {
  return (
    <div className="grid gap-5 sm:grid-cols-[11rem_1fr] sm:items-start">
      <div className="relative mx-auto grid size-44 place-items-center rounded-2xl border-2 border-line bg-sunk">
        {/* Ô luyện chữ có đường gióng */}
        <span className="absolute inset-y-0 left-1/2 border-l-2 border-dashed border-edge" /><span className="absolute inset-x-0 top-1/2 border-t-2 border-dashed border-edge" />
        <span lang="ja" className="relative font-kana text-[7.500rem] leading-none">{x.kanji}</span>
        {x.paths && <span className="absolute right-1.5 bottom-1.5"><WriteButton text={x.kanji} paths={x.paths} /></span>}
      </div>
      <div>
        <p className="text-center text-2xl font-extrabold sm:text-left">{x.hv && <span className="uppercase">{x.hv}</span>}{x.hv && ": "}{x.vi ?? x.en.join(", ")}</p>
        {!x.vi && <p className="text-center text-sm text-muted sm:text-left">Nghĩa tiếng Anh, chưa có bản tiếng Việt</p>}
        <dl className="mt-2 divide-y-2 divide-edge">
          {x.on.length > 0 && <Row label="Âm On"><span lang="ja">{x.on.join("、")}</span></Row>}
          {x.kun.length > 0 && <Row label="Âm Kun"><span lang="ja">{x.kun.join("、")}</span></Row>}
          <Row label="Số nét">{x.strokes}</Row>
          {x.words.length > 0 && <Row label="Từ liên quan"><ul className="grid gap-1">{x.words.map((w) => <li key={w.w}><span lang="ja"><b className="font-bold">{w.w}</b>（{w.r}）</span> {w.vi}</li>)}</ul></Row>}
        </dl>
      </div>
    </div>
  );
}
function Grammar({ x }: { x: GrammarItem }) {
  return (
    <div className="grid gap-4">
      <div className="text-center"><p lang="ja" className="font-kana text-3xl leading-relaxed text-line sm:text-4xl">{x.pattern}</p><p className="mt-1 text-xl font-extrabold">{x.vi}</p></div>
      <div className="rounded-2xl border-2 border-dashed border-line px-4 py-3"><p className="text-sm font-bold text-line">Cách ghép</p><p className="text-lg">{x.form}</p></div>
      {x.examples.map((e) => <ExampleLine key={e.ja} e={e} />)}
    </div>
  );
}
function Idiom({ x }: { x: IdiomItem }) {
  return (
    <div className="grid justify-items-center gap-4 text-center">
      <Tag>{IDIOM[x.kind]}</Tag>
      <p className="font-kana text-3xl leading-loose sm:text-4xl"><Ruby s={x.ruby} always /></p>
      <p className="text-xl font-extrabold">{x.vi}</p>
      <Speak text={x.ja} big />
      {x.hv && <p className="text-muted">Âm Hán Việt: <b className="font-bold text-ink">{x.hv}</b></p>}
    </div>
  );
}
export const KeigoForms = ({ title, sub, xs, small }: { title: string; sub: string; xs: string[]; small?: boolean }) => (
  <div className={`rounded-2xl bg-sunk ${small ? "p-3 leading-snug" : "p-4"}`}>
    <p className="font-extrabold text-line">{title}</p><p className="text-sm text-muted">{sub}</p>
    {xs.length ? <ul className="mt-2 grid gap-1">{xs.map((w) => <li key={w} lang="ja" className={`flex items-center justify-between font-kana ${small ? "text-lg" : "text-2xl"}`}>{w}<Speak text={w} /></li>)}</ul> : <p className="mt-2">Không có dạng riêng</p>}
  </div>
);
function Keigo({ x }: { x: KeigoItem }) {
  return (
    <div className="grid gap-5">
      <div className="text-center"><p className="font-kana text-5xl leading-relaxed" lang="ja">{x.plain}</p><p className="text-xl font-extrabold">{x.vi}</p></div>
      <div className="grid gap-3 sm:grid-cols-2"><KeigoForms title="Tôn kính ngữ" sub="Hành động của người trên" xs={x.respectful} /><KeigoForms title="Khiêm nhường ngữ" sub="Hành động của mình" xs={x.humble} /></div>
    </div>
  );
}
function Pair({ x }: { x: PairItem }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {([["Tự động từ", "が", "Sự việc tự xảy ra", x.intr], ["Tha động từ", "を", "Có người làm", x.tran]] as const).map(([name, p, sub, v]) => (
        <div key={name} className="grid justify-items-center gap-2 rounded-2xl bg-sunk p-5 text-center">
          <p className="font-extrabold text-line">{name}</p><p className="text-sm text-muted">{sub}</p>
          <p lang="ja" className="font-kana text-4xl leading-relaxed"><span className="text-2xl text-muted">〜{p} </span><ruby>{v.w}<rt>{v.r}</rt></ruby></p>
          {v.vi && <p className="font-bold">{v.vi}</p>}<Speak text={v.w} />
        </div>
      ))}
    </div>
  );
}

function Phrase({ x }: { x: PhraseItem }) {
  return (
    <div className="grid justify-items-center gap-4 text-center">
      <p className="font-kana text-2xl leading-loose sm:text-3xl sm:leading-loose"><Ruby s={x.ruby} /></p>
      <p className="text-xl font-extrabold">{x.vi}</p>
      <Speak text={x.ja} big />
    </div>
  );
}

/** Phần chữ của thẻ chữ cái, dùng chung cho thẻ học và trang tra cứu. */
export function KanaFacts({ x }: { x: KanaItem }) {
  return (
    <>
      <p className="text-center leading-snug text-balance">{x.hint}</p>
      <div className="grid grid-cols-[auto_1fr] gap-2">
        <div className="grid content-center rounded-2xl bg-sunk px-4 py-2 text-center"><span className="text-xs font-bold text-line">{x.script === "hiragana" ? "Katakana" : "Hiragana"}</span><span lang="ja" className="font-kana text-2xl leading-tight">{x.pair}</span></div>
        {x.ex ? <div className="flex items-center gap-2 rounded-2xl bg-sunk py-2 pr-2 pl-4 text-left"><p className="flex-1 leading-snug"><span lang="ja" className="font-kana text-xl">{x.ex.word}</span> <span className="text-muted">{x.ex.romaji}</span><b className="block font-bold">{x.ex.vi}</b></p><Speak text={x.ex.word} /></div>
          : <p className="self-center rounded-2xl bg-sunk px-4 py-3 text-left text-muted">Rất ít gặp, chỉ cần nhận ra mặt chữ.</p>}
      </div>
      {x.similar.length > 0 && <p className="flex flex-wrap items-center justify-center gap-2"><span className="text-muted">Dễ nhầm với</span>{x.similar.map((s) => <span key={s.char} className="rounded-xl border-2 border-dashed border-shu px-3 py-0.5"><span lang="ja" className="font-kana text-xl">{s.char}</span> {s.romaji}</span>)}</p>}
    </>
  );
}
export function RuleFacts({ x }: { x: RuleItem }) {
  return (
    <>
      <p className="text-center leading-snug text-balance">{x.text}</p>
      <ul className="grid gap-2">{x.examples.map((e) => <li key={e.word} className="flex items-center gap-2 rounded-2xl bg-sunk py-1.5 pr-2 pl-4 text-left"><p className="flex-1 leading-snug"><span lang="ja" className="font-kana text-xl">{e.word}</span> <b className="font-extrabold text-line">{e.romaji}</b><span className="block text-muted">{e.vi}</span></p><Speak text={e.word} /></li>)}</ul>
    </>
  );
}
export function CounterRows({ x }: { x: CounterItem }) {
  const voice = useJaVoice();
  return (
    <>
      <p className="text-center text-sm text-muted">{voice ? "Chạm để nghe. " : ""}<b className="font-bold text-shu">Chữ đỏ</b> là cách đọc đặc biệt, cần nhớ riêng.</p>
      <ul className="grid grid-cols-2 gap-1.5">{x.rows.map((r) => (
        <li key={r.w}><button type="button" disabled={!voice} aria-label={`${r.w}, ${r.r}`} onClick={() => speak(r.r)} className="flex min-h-11 w-full flex-wrap items-baseline justify-between gap-x-2 rounded-xl bg-sunk px-3 py-1.5 text-left text-ink"><span lang="ja" className="font-kana text-lg">{r.w}</span><span lang="ja" className={r.odd ? "font-extrabold text-shu" : "text-muted"}>{r.r}</span></button></li>
      ))}</ul>
    </>
  );
}
function Kana({ x }: { x: KanaItem }) {
  return (
    <div className="grid gap-4">
      <div className="flex items-center justify-center gap-5"><span lang="ja" className={`face-grid shrink-0 ${x.char.length > 1 ? "face-two" : ""} text-[#22304f]`}>{x.char}</span><div className="grid justify-items-start gap-2"><p className="text-4xl leading-none font-extrabold text-line">{x.romaji}</p><div className="flex items-center gap-2"><Speak text={x.char} /><WriteButton text={x.char} paths={x.paths} /></div></div></div>
      <KanaFacts x={x} />
    </div>
  );
}
const Rule = ({ x }: { x: RuleItem }) => <div className="grid gap-4"><p className="text-center text-2xl font-extrabold">{x.title}</p><RuleFacts x={x} /></div>;
const Counter = ({ x }: { x: CounterItem }) => <div className="grid gap-4"><p className="text-center"><span lang="ja" className="block font-kana text-4xl leading-relaxed text-line">〜{x.suffix}</span><b className="text-xl font-extrabold">{x.name}</b><span className="block text-muted">{x.usage}</span></p><CounterRows x={x} /></div>;

export function ItemCard({ item }: { item: Item }) {
  switch (item.t) {
    case "kana": return <Kana x={item} />;
    case "rule": return <Rule x={item} />;
    case "counter": return <Counter x={item} />;
    case "word": return <Word x={item} />;
    case "kanji": return <Kanji x={item} />;
    case "grammar": return <Grammar x={item} />;
    case "idiom": return <Idiom x={item} />;
    case "keigo": return <Keigo x={item} />;
    case "pair": return <Pair x={item} />;
    case "phrase": return <Phrase x={item} />;
  }
}

/** Mặt trước của thẻ ôn: chỉ hiện phần cần nhớ lại. */
export function front(x: Item): { text: string; ask: string; ja: boolean } {
  switch (x.t) {
    case "kana": return { text: x.char, ask: "Chữ này đọc là gì?", ja: true };
    case "rule": return { text: x.examples[0].word, ask: `${x.title}: đọc thế nào?`, ja: true };
    case "counter": return { text: `〜${x.suffix}`, ask: "Đếm từ 1 đến 10 thế nào?", ja: true };
    case "word": return { text: x.word, ask: "Đọc thế nào, nghĩa là gì?", ja: true };
    case "kanji": return { text: x.kanji, ask: "Âm Hán Việt, cách đọc và nghĩa?", ja: true };
    case "grammar": return { text: x.pattern, ask: "Nghĩa và cách ghép?", ja: true };
    case "idiom": return { text: x.ja, ask: "Đọc thế nào, nghĩa là gì?", ja: true };
    case "keigo": return { text: x.plain, ask: "Tôn kính ngữ và khiêm nhường ngữ?", ja: true };
    case "pair": return { text: `${x.intr.w} ／ ${x.tran.w}`, ask: "Từ nào đi với が, từ nào đi với を?", ja: true };
    case "phrase": return { text: x.vi, ask: "Nói câu này bằng tiếng Nhật", ja: false };
  }
}
