"use client";
import { Search, X } from "lucide-react";
import { useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import { useData } from "@/lib/client";
import { LINES } from "@/lib/stations";
import { useProgress } from "@/lib/store";
import type { ConjFile, DictFile, ExtraWord, Item, LevelSlug } from "@/lib/types";
import { ItemCard } from "./item-card";
import { Librarian, Spine } from "./library";
import { Empty } from "./ui";

type Row = { id: string; ja: string; sub: string; vi: string; key: string; item?: Item };
const TABS = [
  { id: "kana", label: "Chữ cái", ja: "仮名", color: "#587509", h: 0.9 },
  { id: "words", label: "Từ vựng", ja: "語彙", color: "#2b784c", h: 1 }, { id: "kanji", label: "Kanji", ja: "漢字", color: "#b93020", h: 0.9 }, { id: "grammar", label: "Ngữ pháp", ja: "文法", color: "#1d5fae", h: 0.96 },
  { id: "counters", label: "Cách đếm", ja: "数詞", color: "#8a5a2b", h: 0.88 }, { id: "idioms", label: "Thành ngữ", ja: "熟語", color: "#6d4a9c", h: 0.84 }, { id: "keigo", label: "Kính ngữ", ja: "敬語", color: "#a52f5b", h: 0.94 }, { id: "pairs", label: "Cặp tự/tha", ja: "自他", color: "#b06a14", h: 0.86 }, { id: "extra", label: "Từ mở rộng", ja: "増補", color: "#3c5566", h: 0.98 },
] as const;
type Tab = (typeof TABS)[number]["id"];
const PAGE = 60;

/** Bỏ dấu tiếng Việt và đổi katakana sang hiragana để tìm dễ hơn. */
export const norm = (s: string) =>
  s.toLowerCase().replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60)).replace(/[\u3041-\u30ff]+|[^\u3041-\u30ff]+/g, (x) =>
    /[\u3041-\u30ff]/.test(x) ? x : x.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d"));

function toRow(x: Item): Row {
  const r = (ja: string, sub: string, vi: string, extra = ""): Row => ({ id: x.id, ja, sub, vi, item: x, key: norm(`${ja} ${sub} ${vi} ${extra}`) });
  switch (x.t) {
    case "kana": return r(x.char, x.romaji, x.ex?.vi ?? "", `${x.pair} ${x.ex?.word ?? ""}`);
    case "rule": return r(x.mark, "", x.title);
    case "counter": return r(`〜${x.suffix}`, x.name, x.usage, x.rows.map((y) => `${y.w} ${y.r}`).join(" "));
    case "word": return r(x.word, x.reading === x.word ? "" : x.reading, x.vi, x.hv ?? "");
    case "kanji": return r(x.kanji, x.hv?.toUpperCase() ?? "", x.vi ?? x.en.join(", "), [...x.on, ...x.kun].join(" ").replace(/\./g, ""));
    case "grammar": return r(x.pattern, "", x.vi);
    case "idiom": return r(x.ja, "", x.vi, `${x.hv ?? ""} ${x.ruby.map((s) => s.furigana ?? s.text).join("")}`);
    case "keigo": return r(x.plain, x.reading, x.vi, [...x.respectful, ...x.humble].join(" "));
    case "pair": return r(`${x.intr.w} ／ ${x.tran.w}`, "", [x.intr.vi, x.tran.vi].filter(Boolean).join(" ／ "), `${x.intr.r} ${x.tran.r}`);
    case "phrase": return r(x.ja, "", x.vi);
  }
}

export function Dictionary() {
  const p = useProgress();
  const [chosen, setChosen] = useState<LevelSlug | null>(null);
  const level = chosen ?? p.level ?? "n3";
  const [tab, setTab] = useState<Tab>("words");
  const [q, setQ] = useState("");
  const [limit, setLimit] = useState(PAGE);
  const [open, setOpen] = useState<Item | null>(null);
  // Cặp động từ, kính ngữ, thành ngữ mỗi loại chỉ có ở một cấp nên bỏ qua bộ lọc cấp.
  const fixed: Partial<Record<Tab, LevelSlug>> = { kana: "n5", pairs: "n3", keigo: "n2", idioms: "n1" };
  // Bảng đếm chỉ có ở N5 và N4, từ mở rộng chỉ có ở N3–N1.
  const has = (l: LevelSlug) => (fixed[tab] ? l === fixed[tab] : tab === "counters" ? l === "n5" || l === "n4" : tab !== "extra" || (l !== "n5" && l !== "n4"));
  const from = has(level) ? level : LINES.find((l) => has(l.slug))!.slug;
  const { data, error, retry } = useData<DictFile | ExtraWord[]>(`${from}/${tab === "extra" ? "extra" : "dict"}`);
  const rows = useMemo<Row[] | null>(() => {
    if (!data) return null;
    if (Array.isArray(data)) return data.map((x) => ({ id: x.id, ja: x.word, sub: x.reading === x.word ? "" : x.reading, vi: x.sameAs ? `${x.vi} (cách viết khác của ${x.sameAs})` : x.en, key: norm(`${x.word} ${x.reading} ${x.sameAs ?? ""} ${x.vi ?? ""} ${x.en}`) }));
    return tab === "extra" ? null : data[tab].map(toRow);
  }, [data, tab]);
  const grid = tab === "kanji" || tab === "kana";
  const query = norm(useDeferredValue(q).trim());
  const found = useMemo(() => (rows && query ? rows.filter((r) => r.key.includes(query)) : rows), [rows, query]);
  const reset = () => setLimit(PAGE);

  return (
    <div data-line={from}>
      <section className="library">
        <div className="grid items-center gap-x-8 gap-y-4 md:grid-cols-[auto_1fr]">
          <div className="flex items-end justify-center gap-4"><h1 className="kanban"><span lang="ja" aria-hidden="true">ねこ図書館</span>Tra cứu</h1><Librarian mood={found && !found.length ? "think" : "hi"} className="w-24 md:hidden" /></div>
          <div>
            <label className="relative block"><span className="sr-only">Từ khóa</span><Search className="pointer-events-none absolute top-1/2 left-4 size-6 -translate-y-1/2 text-[#6b6046]" /><input className="finder" type="search" placeholder="経験, けいけん, kinh nghiem" value={q} onChange={(e) => { setQ(e.target.value); reset(); }} /></label>
            <p className="mt-2 text-sm leading-snug text-[#f3e6cd]">Tìm bằng kanji, kana, nghĩa tiếng Việt (không cần gõ dấu) hoặc âm Hán Việt.</p>
          </div>
        </div>
        <div className="shelves" role="group" aria-label="Loại nội dung">
          {TABS.map((t) => <Spine key={t.id} {...t} on={tab === t.id} onPick={() => { setTab(t.id); reset(); }} />)}
          <div className="spine-cell" aria-hidden="true"><Librarian mood={found && !found.length ? "think" : "hi"} className="librarian" /><span className="shelf-edge" /></div>
        </div>
      </section>

      {/* Ngăn hồ sơ: mỗi cấp một thẻ phân loại */}
      <section className="mt-6" aria-label="Kết quả">
        <div className="flex items-end gap-1.5 px-4" role="group" aria-label="Cấp độ">
          {LINES.filter((l) => has(l.slug)).map((l) => <button key={l.slug} type="button" data-line={l.slug} className="divider" aria-pressed={from === l.slug} onClick={() => { if (!fixed[tab]) { setChosen(l.slug); reset(); } }}>{l.name}</button>)}
          <p className="mb-2 ml-auto text-right text-sm max-[359px]:sr-only whitespace-nowrap font-bold text-muted" role="status">{found ? `${found.length.toLocaleString("vi-VN")} mục` : error ? "" : "Đang tải dữ liệu"}</p>
        </div>
        <div className="file">
          {fixed[tab] && found && <p className="mb-3 text-muted">{TABS.find((t) => t.id === tab)?.label} chỉ có ở cấp {from.toUpperCase()}.</p>}
          {tab === "extra" && found && <p className="mb-3 text-muted">{from === "n2" ? "Đây là cách viết khác của các từ đã có trong bài." : "Nhóm này mới có nghĩa tiếng Anh."}</p>}
          {error && <Empty mood="sad" title="Không tải được dữ liệu"><button type="button" className="btn" onClick={retry}>Thử lại</button></Empty>}
          {found && !found.length && <Empty mood="think" title="Không tìm thấy mục nào"><p className="text-muted">Thử từ khóa ngắn hơn{fixed[tab] ? "" : ", hoặc đổi sang cấp khác"}.</p></Empty>}
          {!found && !error && <div className="min-h-96" />}
          {found && found.length > 0 && (
            <ul className={`grid gap-3 ${grid ? "grid-cols-2 sm:grid-cols-3 lg:grid-cols-5" : "sm:grid-cols-2 lg:grid-cols-3"}`}>
              {found.slice(0, limit).map((r) => {
                const body = grid
                  ? <><span lang="ja" className={`genko ${r.ja.length > 1 ? "genko-two" : ""}`}>{r.ja}</span><b className="mt-2 block text-sm leading-tight font-extrabold text-line">{r.sub}</b><span className="line-clamp-2 leading-snug">{r.vi}</span></>
                  : <><span className="index-head"><span lang="ja" className="font-kana text-2xl leading-snug">{r.ja}</span>{r.sub && <span lang="ja" className="text-sm font-bold text-line">{r.sub}</span>}</span><span className="block pt-2 leading-snug">{r.vi}</span></>;
                const cls = `index-card ${grid ? "text-center" : ""}`;
                return <li key={r.id}>{r.item ? <button type="button" onClick={() => setOpen(r.item!)} className={cls}>{body}</button> : <div className={cls}>{body}</div>}</li>;
              })}
            </ul>
          )}
          {found && found.length > limit && <div className="mt-6 text-center"><button type="button" className="btn btn-quiet" onClick={() => setLimit(limit + PAGE * 2)}>Xem thêm</button></div>}
        </div>
      </section>
      {open && <Detail item={open} level={from} onClose={() => setOpen(null)} />}
    </div>
  );
}

const FORMS: Record<string, string> = {
  masu: "Thể ます", te: "Thể て", ta: "Thể た", nai: "Thể ない", nakatta: "Quá khứ phủ định", ba: "Thể ば", volitional: "Thể ý chí",
  imperative: "Mệnh lệnh", prohibitive: "Cấm chỉ", potential: "Khả năng", passive: "Bị động", causative: "Sai khiến", causativePassive: "Bị động sai khiến",
  tai: "Muốn (たい)", attributive: "Bổ nghĩa danh từ", negative: "Phủ định", past: "Quá khứ", pastNegative: "Quá khứ phủ định", adverb: "Dạng phó từ",
  noun: "Danh từ hóa", conjecture: "Phỏng đoán (そう)",
};
function Detail({ item, level, onClose }: { item: Item; level: LevelSlug; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => { const d = ref.current; if (d && !d.open) d.showModal(); }, []);
  const conj = useData<ConjFile>(item.t === "word" ? `n${item.level}/conj` : null).data?.[item.id];
  return (
    <dialog ref={ref} data-line={level} onClose={onClose} onClick={(e) => { if (e.target === e.currentTarget) e.currentTarget.close(); }} aria-label="Chi tiết" className="washi entry m-auto max-h-[88dvh] w-[min(42rem,calc(100vw-1.500rem))] overflow-y-auto rounded-2xl backdrop:bg-[#1c110bb3]">
      <div className="sticky top-0 z-10 flex items-center justify-between border-b-2 border-ink bg-card py-1 pr-2 pl-5 sm:pl-8">
        <p className="font-extrabold"><span lang="ja" className="mr-2 text-line">ねこ辞典</span>{level.toUpperCase()}</p>
        <button type="button" onClick={() => ref.current?.close()} aria-label="Đóng" className="grid size-11 place-items-center rounded-full text-muted hover:text-ink"><X /></button>
      </div>
      <div className="p-5 pb-8 sm:p-8">
        <ItemCard item={item} />
        {conj && <details className="mt-6 rounded-2xl border-2 border-edge px-4 py-3"><summary className="cursor-pointer py-1 font-extrabold">Bảng chia</summary><dl className="mt-2 divide-y-2 divide-edge">{Object.entries(conj).map(([k, v]) => <div key={k} className="flex justify-between gap-4 py-2"><dt className="text-muted">{FORMS[k] ?? k}</dt><dd lang="ja" className="font-kana text-lg">{v}</dd></div>)}</dl></details>}
      </div>
    </dialog>
  );
}
