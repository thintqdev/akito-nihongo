"use client";
import { type CSSProperties, type ReactNode, type TouchEvent, useRef } from "react";
import type { Item, WordItem } from "@/lib/types";
import { CounterRows, front, IDIOM, KanaFacts, KeigoForms, POS, RuleFacts, Tag, TRANS } from "./item-card";
import { NekoHead, type Mood } from "./mascot";
import { Ruby, Speak } from "./ui";
import { WriteButton } from "./write-pad";

/** Khoen sắt của xấp thẻ 単語帳: nửa sau chui dưới thẻ, nửa trước xỏ qua lỗ. */
export const Ring = () => (
  <>
    <svg viewBox="0 0 48 56" className="khoen khoen-back" fill="none" aria-hidden="true"><path d="M24 4a19 19 0 0 1 0 38" stroke="#5f6981" strokeWidth="5" /></svg>
    <svg viewBox="0 0 48 56" className="khoen khoen-front" fill="none" aria-hidden="true">
      <circle cx="24" cy="43" r="9.5" fill="#fffdf8" stroke="#22304f2e" strokeWidth="1.5" /><circle cx="24" cy="43" r="6" fill="#3a4667" />
      <path d="M24 42A19 19 0 0 1 24 4" stroke="#6f7a93" strokeWidth="6" strokeLinecap="round" /><path d="M24 42A19 19 0 0 1 24 4" stroke="#bcc6d6" strokeWidth="3.6" strokeLinecap="round" /><path d="M6.6 29A18.5 18.5 0 0 1 14 7.5" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  </>
);

const Flower = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => <g transform={`translate(${x} ${y}) scale(${s})`}>{[0, 72, 144, 216, 288].map((a) => <path key={a} transform={`rotate(${a})`} d="M0 0C-9-6-7-16-2-17L0-14 2-17C7-16 9-6 0 0z" fill="#f58fb0" />)}<circle r="3" fill="#ffe08a" /></g>;
const Maple = ({ x, y, r, c }: { x: number; y: number; r: number; c: string }) => <path transform={`translate(${x} ${y}) rotate(${r})`} d="M0 20V8L-12 13L-9 5L-19 0L-10-4L-12-13L-4-9L0-20L4-9L12-13L10-4L19 0L9 5L12 13L0 8" fill={c} stroke={c} strokeWidth="2" strokeLinejoin="round" />;
const Lamp = ({ x, y }: { x: number; y: number }) => <g transform={`translate(${x} ${y})`}><path d="M0-12V0M-6 0H6M-6 28H6" stroke="#33405f" strokeWidth="3" /><ellipse cy="14" rx="14" ry="13" fill="#e8503a" /><path d="M-13 10h26M-13 18h26" stroke="#b93020" strokeWidth="1.5" /><path d="M0 29v7" stroke="#f3b23c" strokeWidth="3" /></g>;

/** Năm bức tranh thay nhau, mỗi thẻ một mùa. Hình nằm sát mép để chừa chỗ cho chữ. */
const SCENES: { bg: string; art: ReactNode }[] = [
  { bg: "linear-gradient(#ffd3df, #ffeef1)", art: <><path d="M360 6C300 14 280 34 236 30M318 14Q306 40 288 52" stroke="#7a5046" strokeWidth="6" fill="none" strokeLinecap="round" /><Flower x={240} y={30} s={1.1} /><Flower x={272} y={18} /><Flower x={290} y={50} s={1.2} /><Flower x={318} y={24} s={1.3} /><Flower x={344} y={44} s={1.1} /><Flower x={336} y={74} s={0.8} /><path d="M0 200Q90 168 180 196T360 184V240H0z" fill="#f9b7c8" opacity=".7" /></> },
  { bg: "linear-gradient(#bfe3f7, #eaf7fd)", art: <><path d="M262 40h58q-3-18-20-15q-8-15-23-5q-14 1-15 20zM300 74h42q-2-12-14-11q-7-10-16-2q-10 1-12 13z" fill="#fff" /><path d="M270 176l12 18h44l14-18zM304 172v-46q22 16 24 46zM299 172v-34q-16 14-18 34z" fill="#e8503a" />{[0, 1].map((r) => <g key={r} fill="none" stroke={r ? "#fff" : "#d7effa"} strokeWidth="3">{Array.from({ length: 9 }, (_, i) => <g key={i} transform={`translate(${i * 48 - (r ? 24 : 0)} ${214 + r * 20})`}><circle r="26" fill={r ? "#3d8fc4" : "#69b1dc"} /><circle r="17" /><circle r="8" /></g>)}</g>)}</> },
  { bg: "linear-gradient(#d3ebb4, #f4fae6)", art: <><g stroke="#5fa052" strokeWidth="13">{[[332, 0], [354, -20], [306, 90]].map(([x, y]) => <path key={x} d={`M${x} ${y}V240`} strokeDasharray="50 3" stroke={x === 354 ? "#86bd6c" : "#5fa052"} />)}</g><g fill="#3f8248"><path d="M330 60q-30-6-44 14q28 4 44-14zM332 58q-14-24-38-24q10 24 38 24zM306 118q-26 0-34 18q22 2 34-18zM336 130q20-20 34-12q-10 20-34 12z" /></g><path d="M0 214Q120 184 240 208T360 200V240H0z" fill="#9ccb7f" /></> },
  { bg: "linear-gradient(#ffcf9e, #fff1d6)", art: <><circle cx="318" cy="58" r="30" fill="#e8503a" /><path d="M150 240Q236 200 268 142q18-8 36 0Q330 190 400 240z" fill="#6f7fb8" /><path d="M268 142q18-8 36 0l11 22l-13-5l-9 9l-11-9l-11 9l-10-7l-6 2z" fill="#fff" /><Maple x={36} y={92} r={-18} c="#ee7a3c" /><Maple x={340} y={118} r={24} c="#d8432f" /><Maple x={244} y={34} r={50} c="#f3a13c" /><path d="M0 220Q120 200 220 216T360 210V240H0z" fill="#e9a45e" /></> },
  { bg: "linear-gradient(#cfc6f2, #f1edfc)", art: <><path d="M60-4Q200 46 364 6" stroke="#33405f" strokeWidth="3" fill="none" /><Lamp x={226} y={36} /><Lamp x={280} y={32} /><Lamp x={332} y={24} /><path d="M284 236v-62M340 236v-62M268 172q44 10 88 0M276 190h72" stroke="#d8432f" strokeWidth="9" fill="none" /><path d="M0 218Q110 196 220 214T360 208V240H0z" fill="#a99be0" /></> },
];
const MOODS: Mood[] = ["hi", "happy", "hi", "think", "happy"];

/** Nửa trên của thẻ: tranh, chữ chính, Neko-chan ló lên. */
function Face({ seed, label, note, say, write, children }: { seed: number; label: string; note?: string; say?: string; write?: { text: string; paths: string[][] }; children: ReactNode }) {
  const { bg, art } = SCENES[seed % SCENES.length];
  return (
    <div className="face" style={{ background: bg }}>
      <svg viewBox="0 0 360 240" preserveAspectRatio="xMaxYMax slice" className="absolute inset-0 size-full" aria-hidden="true">{art}</svg>
      <h1 className="face-tag left-[3.9rem]">{label}</h1>{note && <span className="face-tag right-3">{note}</span>}
      <div className="face-main">{children}</div>
      <NekoHead mood={MOODS[seed % MOODS.length]} className="face-neko" />
      {write && <span className={`absolute right-3 ${say ? "bottom-[4.9rem]" : "bottom-3"}`}><WriteButton {...write} /></span>}
      {say && <span className="face-say"><Speak text={say} big /></span>}
    </div>
  );
}
/** Chữ ngắn nằm trong vầng mặt trời, chữ dài nằm trên dải giấy. */
const Big = ({ n, children }: { n: number; children: ReactNode }) => <p lang="ja" className={`face-word ${n <= 3 ? "sun text-5xl" : n <= 5 ? "strip text-4xl" : n <= 9 ? "strip text-3xl" : "strip text-xl"}`}>{children}</p>;
const Line = ({ e }: { e: { ruby: WordItem["ruby"]; ja: string; vi: string } }) => (
  <div className="flex items-center gap-2 rounded-2xl bg-sunk py-2 pr-2 pl-4 text-left"><div className="flex-1"><p className="font-kana text-lg leading-[1.85]"><Ruby s={e.ruby} /></p><p className="leading-snug text-muted">{e.vi}</p></div><Speak text={e.ja} /></div>
);
const Title = ({ n = 0, children }: { n?: number; children: ReactNode }) => <p className={`text-center ${n > 20 ? "text-xl" : "text-2xl"} leading-tight font-extrabold text-balance`}>{children}</p>;
const Hv = ({ x }: { x?: string | null }) => (x ? <span className="text-muted">Hán Việt: <b className="font-bold text-ink">{x}</b></span> : null);
const Facts = ({ children }: { children: ReactNode }) => <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1.5">{children}</div>;

const Grid = ({ children }: { children: string }) => <span lang="ja" className={`face-grid ${children.length > 1 ? "face-two" : ""}`}>{children}</span>;

function parts(x: Item): { say?: string; write?: { text: string; paths: string[][] }; face: ReactNode; body: ReactNode } {
  switch (x.t) {
    case "kana": return { say: x.char, write: { text: x.char, paths: x.paths }, face: <Grid>{x.char}</Grid>, body: <><p className="text-center text-3xl leading-none font-extrabold text-line">{x.romaji}</p><KanaFacts x={x} /></> };
    case "rule": return { face: <Big n={x.examples[0].word.length}>{x.examples[0].word}</Big>, body: <RuleFacts x={x} /> };
    case "counter": return { face: <Big n={x.suffix.length + 1}>〜{x.suffix}</Big>, body: <><Title>{x.name}</Title><p className="text-center text-muted">{x.usage}</p><CounterRows x={x} /></> };
    case "word": return {
      say: x.word, face: <Big n={x.word.length}><Ruby s={x.ruby} always /></Big>,
      body: <><Title n={x.vi.length}>{x.vi}</Title><Facts><Tag>{POS[x.pos]}</Tag>{x.trans && <Tag>{TRANS[x.trans]}</Tag>}{x.suru && <Tag><span lang="ja">＋する</span></Tag>}<Hv x={x.hv} /></Facts>{x.ex && <Line e={x.ex} />}</>,
    };
    case "kanji": return {
      ...(x.paths ? { write: { text: x.kanji, paths: x.paths } } : {}),
      face: <Grid>{x.kanji}</Grid>,
      body: <><Title>{x.hv && <span className="text-line uppercase">{x.hv}: </span>}{x.vi ?? x.en.join(", ")}</Title>{!x.vi && <p className="text-center text-xs text-muted">Nghĩa tiếng Anh, chưa có bản tiếng Việt</p>}
        <dl className="grid grid-cols-2 gap-2">{([["Âm On", x.on], ["Âm Kun", x.kun]] as const).map(([name, xs]) => xs.length > 0 && <div key={name} className="rounded-xl bg-sunk px-3 py-1.5 only:col-span-2"><dt className="text-xs font-bold text-line">{name}</dt><dd lang="ja" className="leading-snug font-bold">{xs.join("、")}</dd></div>)}</dl>
        {x.words.length > 0 && <ul className="grid gap-x-5 gap-y-1 leading-snug sm:grid-cols-2">{x.words.map((w) => <li key={w.w}><span lang="ja"><b className="text-lg font-bold">{w.w}</b> <span className="text-muted">{w.r}</span></span> {w.vi}</li>)}</ul>}</>,
    };
    case "grammar": return {
      face: <Big n={Math.max(4, x.pattern.length)}>{x.pattern}</Big>,
      body: <><Title n={x.vi.length}>{x.vi}</Title><p className="rounded-xl border-2 border-dashed border-line px-3 py-1.5 leading-snug"><b className="mr-2 text-sm font-bold text-line">Cách ghép</b>{x.form}</p>{x.examples.map((e) => <Line key={e.ja} e={e} />)}</>,
    };
    case "idiom": return { say: x.ja, face: <Big n={Math.max(4, x.ja.length)}><Ruby s={x.ruby} always /></Big>, body: <><Title n={x.vi.length}>{x.vi}</Title><Facts><Tag>{IDIOM[x.kind]}</Tag><Hv x={x.hv} /></Facts></> };
    case "keigo": return {
      face: <Big n={x.plain.length}>{x.plain}</Big>,
      body: <><Title n={x.vi.length}>{x.vi}</Title><div className="grid grid-cols-2 gap-2"><KeigoForms title="Tôn kính ngữ" sub="Hành động của người trên" xs={x.respectful} small /><KeigoForms title="Khiêm nhường ngữ" sub="Hành động của mình" xs={x.humble} small /></div></>,
    };
    case "pair": return {
      face: <div className="grid justify-items-center gap-2">{([["が", x.intr], ["を", x.tran]] as const).map(([p, v]) => <p key={p} lang="ja" className="face-word strip text-3xl"><span className="text-xl text-[#c2402f]">〜{p} </span><ruby>{v.w}<rt>{v.r}</rt></ruby></p>)}</div>,
      body: <div className="grid grid-cols-2 gap-2">{([["Tự động từ", "が", "Sự việc tự xảy ra", x.intr], ["Tha động từ", "を", "Có người làm", x.tran]] as const).map(([name, p, sub, v]) => <div key={name} className="grid content-start justify-items-center gap-1 rounded-2xl bg-sunk p-3 text-center"><p className="font-extrabold text-line">{name} <span lang="ja">{p}</span></p><p className="text-sm leading-snug text-muted">{sub}</p>{v.vi && <p className="text-lg leading-snug font-extrabold">{v.vi}</p>}<Speak text={v.w} /></div>)}</div>,
    };
    case "phrase": return { say: x.ja, face: <p className={`face-word strip ${x.ja.length > 14 ? "text-xl" : "text-2xl"}`}><Ruby s={x.ruby} /></p>, body: <Title n={x.vi.length}>{x.vi}</Title> };
  }
}

/** Thẻ học, cao vừa một màn hình. `ask`: mặt trước lúc ôn, chỉ hiện phần cần nhớ lại. `onSwipe`: vuốt ngang để đổi thẻ. */
export function FlashCard({ item, seed, label, note, left, dir = 1, ask, flip, onSwipe }: {
  item: Item; seed: number; label: string; note?: string; left: number; dir?: number; ask?: boolean; flip?: boolean; onSwipe?: (d: 1 | -1) => boolean;
}) {
  const card = useRef<HTMLDivElement>(null);
  const from = useRef<{ x: number; y: number; dx: number } | null>(null);
  const move = (dx: number) => { const el = card.current; if (el) { el.style.translate = dx ? `${dx}px` : ""; el.style.rotate = dx ? `${dx / 40}deg` : ""; } };
  const swipe = onSwipe && {
    onTouchStart: (e: TouchEvent) => { from.current = e.touches.length === 1 ? { x: e.touches[0].clientX, y: e.touches[0].clientY, dx: 0 } : null; },
    onTouchMove: (e: TouchEvent) => {
      const f = from.current;
      if (!f) return;
      const dx = e.touches[0].clientX - f.x, dy = e.touches[0].clientY - f.y;
      // Đang cuộn dọc thì thôi, không kéo thẻ.
      if (!f.dx && Math.abs(dy) > Math.abs(dx)) { if (Math.abs(dy) > 8) from.current = null; return; }
      if (f.dx || Math.abs(dx) > 8) { f.dx = dx; move(dx); }
    },
    onTouchEnd: () => { const dx = from.current?.dx ?? 0; from.current = null; if (Math.abs(dx) < 60 || !onSwipe(dx < 0 ? 1 : -1)) move(0); },
    onTouchCancel: () => { from.current = null; move(0); },
  };
  const { say, write, face, body } = parts(item);
  const f = front(item);
  return (
    <div className="flash flash-fit" data-left={Math.min(2, left)}>
      <Ring />
      <div ref={card} className={`flash-card ${flip ? "flip" : ""}`} style={{ "--dir": dir } as CSSProperties} {...swipe}>
        <Face seed={seed} label={label} note={note} say={ask ? undefined : say} write={ask ? undefined : write}>
          {!ask ? face : item.t === "kanji" || item.t === "kana" ? <Grid>{f.text}</Grid> : f.ja ? <Big n={f.text.length}>{f.text}</Big> : <p className="face-word strip text-2xl" style={{ fontFamily: "inherit", fontWeight: 800 }}>{f.text}</p>}
        </Face>
        <div className="flash-body">{ask ? <p className="py-3 text-center text-xl font-extrabold">{f.ask}</p> : body}</div>
      </div>
    </div>
  );
}
