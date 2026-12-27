"use client";
import type { GrammarItem, IdiomItem, Item, KanjiItem, KeigoItem, PairItem, PhraseItem, WordItem } from "@/lib/types";
import { Ruby, Speak } from "./ui";

const POS: Record<WordItem["pos"], string> = {
  noun: "Danh từ", verb: "Động từ", "adj-i": "Tính từ い", "adj-na": "Tính từ な", adverb: "Phó từ", conjunction: "Liên từ",
  expression: "Cụm từ", adnominal: "Liên thể từ", pronoun: "Đại từ",
};
const TRANS = { transitive: "Tha động từ", intransitive: "Tự động từ", both: "Tự và tha động từ" };
export const IDIOM = { yojijukugo: "Thành ngữ bốn chữ", proverb: "Tục ngữ", idiom: "Quán dụng ngữ" };

const Tag = ({ children }: { children: React.ReactNode }) => <span className="rounded-lg bg-line-soft px-2.5 py-0.5 text-sm font-bold text-line">{children}</span>;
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
      {(x.draft || x.ex?.draft) && (
        <p className="text-sm text-muted">{x.draft && x.ex?.draft ? "Nghĩa và câu ví dụ" : x.draft ? "Nghĩa" : "Câu ví dụ"} do AI viết, chưa được soát lại</p>
      )}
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
const KeigoForms = ({ title, sub, xs }: { title: string; sub: string; xs: string[] }) => (
  <div className="rounded-2xl bg-sunk p-4">
    <p className="font-extrabold text-line">{title}</p><p className="text-sm text-muted">{sub}</p>
    {xs.length ? <ul className="mt-2 grid gap-1">{xs.map((w) => <li key={w} lang="ja" className="flex items-center justify-between font-kana text-2xl">{w}<Speak text={w} /></li>)}</ul> : <p className="mt-2">Không có dạng riêng</p>}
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

export function ItemCard({ item }: { item: Item }) {
  switch (item.t) {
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
    case "word": return { text: x.word, ask: "Đọc thế nào, nghĩa là gì?", ja: true };
    case "kanji": return { text: x.kanji, ask: "Âm Hán Việt, cách đọc và nghĩa?", ja: true };
    case "grammar": return { text: x.pattern, ask: "Nghĩa và cách ghép?", ja: true };
    case "idiom": return { text: x.ja, ask: "Đọc thế nào, nghĩa là gì?", ja: true };
    case "keigo": return { text: x.plain, ask: "Tôn kính ngữ và khiêm nhường ngữ?", ja: true };
    case "pair": return { text: `${x.intr.w} ／ ${x.tran.w}`, ask: "Từ nào đi với が, từ nào đi với を?", ja: true };
    case "phrase": return { text: x.vi, ask: "Nói câu này bằng tiếng Nhật", ja: false };
  }
}
