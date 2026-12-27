"use client";
import { Download, Upload, Volume2 } from "lucide-react";
import { type ReactNode, useRef, useState } from "react";
import { speak, useJaVoice } from "@/lib/client";
import { dayKey } from "@/lib/srs";
import { exportText, importText, resetAll, setFurigana, setGoal, useProgress, useReady } from "@/lib/store";
import { leaveSync, useSync } from "@/lib/sync";
import { CabView, Horn, Locker, Speedometer, Unit } from "./cab";
import { Neko } from "./mascot";
import { SyncPanel } from "./sync-panel";
import { skyOfHour } from "./platform";
import { Ruby } from "./ui";

/** Mức mục tiêu đặt theo loại tàu, từ tàu chậm đến Shinkansen. */
const GOALS = [{ n: 15, ja: "各停", vi: "Tàu chậm" }, { n: 30, ja: "快速", vi: "Tàu nhanh" }, { n: 60, ja: "特急", vi: "Tốc hành" }, { n: 100, ja: "新幹線", vi: "Shinkansen" }];

export function SettingsForm({ children }: { children: ReactNode }) {
  const p = useProgress();
  const ready = useReady();
  const voice = useJaVoice();
  const linked = !!useSync().code;
  const file = useRef<HTMLInputElement>(null);
  const [msg, setMsg] = useState("");
  const [asking, setAsking] = useState(false);
  const goal = GOALS.findIndex((g) => g.n === p.goal);
  const level = p.level ?? "n3";

  const save = () => {
    const url = URL.createObjectURL(new Blob([exportText()], { type: "application/json" }));
    const a = Object.assign(document.createElement("a"), { href: url, download: `akito-${dayKey()}.json` });
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setMsg("Đã tải bản sao về máy.");
  };
  const restore = async (f?: File) => {
    if (!f) return;
    setMsg(importText(await f.text()) ? "Đã khôi phục tiến độ." : "Tệp này không phải bản sao lưu của Akito Nihongo.");
    if (file.current) file.current.value = "";
  };

  return (
    <div data-line={level}>
      <section className="cab">
        <div className="windshield"><CabView level={level} t={skyOfHour(ready ? new Date().getHours() : 11)} /></div>
        <h1 className="board cab-sign"><span lang="ja" aria-hidden="true" className="mr-3">設定</span>Cài đặt</h1>
        <Neko mood={asking ? "sad" : "hi"} className="cab-neko" />
      </section>

      <div className="console">
        <div className={`grid grid-cols-1 gap-4 sm:gap-5 md:grid-cols-2 ${ready ? "" : "invisible"}`}>
          <Unit title="Mục tiêu mỗi ngày" ja="速度" className="flex flex-col md:row-span-2">
            <div className="my-auto">
            <Speedometer marks={GOALS.map((g) => g.n)} on={goal} value={p.days[dayKey()] ?? 0} />
            <div className="mt-5 grid grid-cols-2 gap-3">
              {GOALS.map((g, i) => (
                <button key={g.n} type="button" className="notch" aria-pressed={i === goal} onClick={() => setGoal(g.n)}>
                  <b className="text-xl leading-tight font-extrabold">{g.n} câu</b><span className="text-sm leading-tight"><span lang="ja" aria-hidden="true" className="mr-1.5 font-extrabold">{g.ja}</span>{g.vi}</span>
                </button>
              ))}
            </div>
            </div>
          </Unit>
          <Unit title="Furigana trong câu ví dụ" ja="ふりがな">
            <div className="flex items-center gap-4">
              <button type="button" role="switch" aria-checked={p.furigana} aria-label="Hiện furigana" className="lever" onClick={() => setFurigana(!p.furigana)}><span /></button>
              <p className="text-lg font-extrabold">{p.furigana ? "Đang hiện" : "Đang ẩn"}</p>
            </div>
            <p className="mt-4 rounded-xl bg-sunk px-4 py-2 font-kana text-xl leading-loose"><Ruby s={[{ text: "毎日", furigana: "まいにち" }, { text: "日本語", furigana: "にほんご" }, { text: "を" }, { text: "勉強", furigana: "べんきょう" }, { text: "しています。" }]} /></p>
          </Unit>
          <Unit title="Giọng đọc" ja="車内放送">
            <div className="flex items-center gap-4"><Horn />
              {voice ? <div><p className="mb-3">Đang dùng giọng tiếng Nhật có sẵn trên máy.</p><button type="button" className="btn" onClick={() => speak("こんにちは、アキトです。")}><Volume2 className="size-5" />Nghe thử</button></div> : <p>Máy này chưa có giọng đọc tiếng Nhật nên nút nghe đang ẩn. Hãy thêm tiếng Nhật trong phần giọng đọc của hệ điều hành rồi mở lại trang.</p>}
            </div>
          </Unit>
          <SyncPanel />
          <Unit title="Tiến độ học" ja="コインロッカー" className="md:col-span-2">
            <div className="grid gap-5 lg:grid-cols-[1fr_1.4fr]">
              <div>
                <dl className="mb-3 grid grid-cols-3 gap-2 text-center">{([["bài đã học", Object.keys(p.done).length], ["thẻ ôn", Object.keys(p.srs).length], ["ngày học", Object.keys(p.days).length]] as const).map(([l, n]) => <div key={l} className="flex flex-col-reverse rounded-xl bg-sunk px-1 py-2"><dt className="text-sm text-muted">{l}</dt><dd className="text-2xl leading-tight font-extrabold text-line">{n.toLocaleString("vi-VN")}</dd></div>)}</dl>
                <p>{linked ? "Tiến độ đang được đồng bộ qua mã NEKOCA. Bạn vẫn có thể lưu thêm một bản sao thành tệp." : "Tiến độ chỉ lưu trong trình duyệt này. Hãy tạo mã đồng bộ ở trên, hoặc lưu một bản sao phòng khi xóa dữ liệu trình duyệt."}</p>
              </div>
              <div className="lockers">
                <Locker no="01" icon={<Download className="size-5" />} title="Lưu bản sao" sub="Tải tệp tiến độ về máy" onClick={save} />
                <Locker no="02" icon={<Upload className="size-5" />} title="Khôi phục" sub="Mở lại từ tệp đã lưu" onClick={() => file.current?.click()} />
                <input ref={file} type="file" accept="application/json,.json" className="hidden" aria-label="Tệp sao lưu" onChange={(e) => restore(e.target.files?.[0])} />
              </div>
            </div>
            <p role="status" className={msg ? "mt-4 rounded-xl bg-line-soft px-4 py-2 font-bold" : ""}>{msg}</p>
          </Unit>
          <section className="hazard md:col-span-2">
            <div className="flex flex-wrap items-center gap-x-5 gap-y-3 rounded-xl bg-card p-4 sm:px-6">
              {asking ? (
                <>
                  <p className="flex-1 basis-64"><b className="block text-lg font-extrabold text-shu">Xóa toàn bộ bài đã học, lịch ôn và dấu ga?</b>{linked ? "Máy này cũng thôi đồng bộ. Bản trên mạng và các máy khác vẫn còn nguyên." : "Không thể hoàn tác. Nếu còn phân vân, hãy lưu bản sao trước."}</p>
                  <div className="flex flex-wrap gap-3"><button type="button" className="btn btn-quiet" autoFocus onClick={() => setAsking(false)}>Giữ lại</button><button type="button" className="btn btn-quiet text-shu" onClick={() => { leaveSync(); resetAll(); setAsking(false); setMsg("Đã xóa tiến độ."); }}>Xóa tiến độ</button></div>
                </>
              ) : (
                <>
                  <button type="button" className="sos" onClick={() => setAsking(true)} aria-label="Xóa tiến độ"><span lang="ja" aria-hidden="true">非常</span></button>
                  <p className="flex-1 basis-40"><b className="block text-lg font-extrabold">Xóa tiến độ</b>Bắt đầu lại từ đầu. Bấm nút sẽ hỏi lại một lần nữa.</p>
                </>
              )}
            </div>
          </section>
        </div>
        {children}
      </div>
    </div>
  );
}
