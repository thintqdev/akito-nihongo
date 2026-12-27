import type { Station } from "@/lib/stations";

/** Cổng soát vé tự động (自動改札): vé chui vào, bật ra đã bấm lỗ và đóng dấu 済. */
export function Gate({ no, level, title, station, acc, date }: { no: number; level: string; title: string; station: Station; acc: number; date: string }) {
  return (
    <div className="gate relative mx-auto h-64 w-full max-w-sm text-ink" role="img" aria-label={`Vé bài ${no} đã soát, đúng ${acc}%`}>
      <div className="absolute inset-x-0 top-0 bottom-14 overflow-hidden px-3">
        <div className="gate-ticket relative mt-4 rounded-2xl border-2 border-line bg-card px-5 py-4 text-left">
          <span aria-hidden="true" lang="ja" className="gate-print">{"NIHONGO 日本語 ".repeat(40)}</span>
          <span className="gate-hole" />
          <p className="relative flex justify-between pr-6 text-sm font-bold text-line"><span lang="ja">乗車券</span><span>{level}</span></p>
          <p className="relative text-2xl font-extrabold"><span lang="ja">{station.ja}</span> <span className="text-lg text-muted">Bài {no}</span></p>
          <p className="relative max-w-[62%] leading-snug font-bold">{title}</p>
          <p className="relative mt-1 text-sm text-muted">{date.split("-").reverse().join(".")}</p>
          <span className="gate-stamp absolute right-5 bottom-3 grid size-24 place-content-center rounded-full border-4 border-double border-shu text-center text-shu"><span lang="ja" className="text-4xl leading-none font-extrabold">済</span><span className="text-sm font-extrabold">{acc}%</span></span>
        </div>
      </div>
      <div className="absolute inset-x-0 bottom-0 h-16 rounded-2xl border-2 border-edge bg-card">
        <div className="mx-auto h-2.5 w-[88%] rounded-b-lg bg-[#22304f]" />
        <div className="flex h-11 items-center justify-between px-6"><span lang="ja" className="font-extrabold text-muted">自動改札</span><span className="gate-lamp" lang="ja">○</span></div>
      </div>
    </div>
  );
}
