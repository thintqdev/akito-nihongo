"use client";
import { Copy, Link2, RefreshCw, ScanLine } from "lucide-react";
import { type FormEvent, useEffect, useMemo, useRef, useState } from "react";
import { encode } from "uqr";
import { createSync, deleteCloud, joinSync, leaveSync, syncNow, useSync } from "@/lib/sync";
import { readCode, showCode } from "@/lib/sync-code";
import { useProgress } from "@/lib/store";
import { Unit } from "./cab";
import { Neko, NekoHead } from "./mascot";
import { QrScanner } from "./qr-scanner";

const ERRORS = {
  off: "Kho đồng bộ chưa được bật trên máy chủ.",
  bad: "Mã không đúng. Kiểm tra lại giúp mình nhé.",
  gone: "Không tìm thấy mã này. Có thể gõ nhầm, hoặc bản trên mạng đã bị xóa.",
  busy: "Tạo mã hơi nhiều lần rồi, bạn thử lại sau một giờ nhé.",
  retry: "Máy chủ đang trục trặc, thử lại sau nhé. Tiến độ ở máy này vẫn an toàn.",
  offline: "Đang mất mạng. Có mạng lại là tự đồng bộ tiếp.",
};

/** Mã QR có Neko-chan ở giữa. Mức sửa lỗi H nên che một phần vẫn quét được. */
function Qr({ text }: { text: string }) {
  const { d, size } = useMemo(() => {
    const q = encode(text, { ecc: "H", border: 2 });
    return { size: q.size, d: q.data.map((row, y) => row.map((on, x) => (on ? `M${x} ${y}h1v1h-1z` : "")).join("")).join("") };
  }, [text]);
  return (
    <div className="relative w-full">
      <svg viewBox={`0 0 ${size} ${size}`} shapeRendering="crispEdges" role="img" aria-label="Mã QR để nối máy khác" className="w-full"><path d={`M0 0h${size}v${size}H0z`} fill="#fff" /><path d={d} fill="#17233f" /></svg>
      <span aria-hidden="true" className="absolute top-1/2 left-1/2 grid size-[21%] -translate-1/2 place-items-center rounded-full bg-white"><NekoHead className="w-[88%]" /></span>
    </div>
  );
}

const Card = ({ code }: { code: string | null }) => (
  <div className="nekoca" data-off={code ? undefined : ""}>
    <p className="leading-tight"><b className="block text-2xl font-extrabold tracking-wide">NEKOCA</b><span lang="ja" aria-hidden="true" className="text-sm font-extrabold">ねこ鉄道 共通カード</span></p>
    <Neko mood={code ? "hi" : "sleep"} className="cat" />
    <p className="code tabular-nums">{code ? <>{showCode(code).slice(0, 10)}<wbr /><br />{showCode(code).slice(10)}</> : <>••••-••••<br />••••-••••</>}</p>
  </div>
);

export function SyncPanel() {
  const s = useSync();
  const p = useProgress();
  const box = useRef<HTMLDivElement>(null);
  const [typed, setTyped] = useState("");
  const [invite, setInvite] = useState<string | null>(null);
  const [scanning, setScanning] = useState(false);
  const [asking, setAsking] = useState(false);
  const [msg, setMsg] = useState("");
  const link = s.code ? `${location.origin}/settings#sync=${s.code}` : "";

  // Mở từ mã QR: mã nằm sau dấu # nên không lọt vào nhật ký máy chủ. Lấy xong thì xóa khỏi thanh địa chỉ.
  useEffect(() => {
    const take = () => {
      if (!location.hash.startsWith("#sync=")) return;
      const code = readCode(location.hash);
      history.replaceState(history.state, "", location.pathname);
      if (code) setInvite(code); else setMsg(ERRORS.bad);
      box.current?.scrollIntoView({ block: "center" });
    };
    take();
    window.addEventListener("hashchange", take);
    return () => window.removeEventListener("hashchange", take);
  }, []);

  const join = async (code: string) => {
    setMsg("");
    if (await joinSync(code)) { setInvite(null); setTyped(""); setMsg("Đã nối xong, tiến độ hai bên đã gộp lại."); }
  };
  const submit = (e: FormEvent) => {
    e.preventDefault();
    const code = readCode(typed);
    if (code) void join(code); else setMsg(ERRORS.bad);
  };
  const copy = async (text: string, ok: string) => {
    try { await navigator.clipboard.writeText(text); setMsg(ok); } catch { setMsg("Trình duyệt không cho chép. Bạn chọn mã trên thẻ rồi chép tay nhé."); }
  };
  const pending = invite && invite !== s.code ? invite : null;
  const note = s.error ? ERRORS[s.error] : invite && !pending ? "Máy này đã nối với mã đó rồi." : msg;

  return (
    <div ref={box} className="scroll-mt-24 md:col-span-2">
      <Unit title="Đồng bộ giữa các máy" ja="乗り継ぎ">
        {pending ? (
          <div className="flex flex-wrap items-center gap-6">
            <Card code={pending} />
            <div className="flex-1 basis-64">
              <h3 className="text-xl">Nối máy này với thẻ NEKOCA?</h3>
              <p className="mt-2 mb-4">Tiến độ ở máy này ({Object.keys(p.done).length} bài đã học) sẽ gộp với tiến độ của thẻ, không bên nào mất bài.{s.code && " Máy này đang dùng một mã khác và sẽ chuyển sang mã mới."} Chỉ nối nếu đây là mã của bạn.</p>
              <div className="flex flex-wrap gap-3"><button type="button" className="btn" disabled={s.busy} onClick={() => join(pending)}>{s.busy ? "Đang nối" : "Nối máy này"}</button><button type="button" className="btn btn-quiet" onClick={() => setInvite(null)}>Để sau</button></div>
            </div>
          </div>
        ) : s.code ? (
          <div className="flex flex-wrap items-center justify-center gap-6 lg:flex-nowrap">
            <Card code={s.code} />
            <div className="qr-pass"><Qr text={link} /><span className="text-sm">Quét bằng camera</span></div>
            <div className="min-w-0 flex-1 basis-64">
              <p>Ở máy kia, vào Cài đặt rồi bấm Quét mã QR, hoặc quét thẳng bằng camera. Sau đó hai máy tự đồng bộ.</p>
              <p className="mt-2 text-sm text-muted">Ai có mã này đều xem và sửa được tiến độ, nên bạn đừng đăng công khai. Hãy cất mã lại để lấy tiến độ về khi đổi máy.</p>
              <div className="mt-4 flex flex-wrap gap-3">
                <button type="button" className="btn btn-quiet flex-1 px-3! whitespace-nowrap" onClick={() => copy(showCode(s.code!), "Đã chép mã.")}><Copy className="size-5" />Chép mã</button>
                <button type="button" className="btn btn-quiet flex-1 px-3! whitespace-nowrap" onClick={() => copy(link, "Đã chép liên kết.")}><Link2 className="size-5" />Chép liên kết</button>
                <button type="button" className="btn w-full" disabled={s.busy} onClick={async () => { setMsg(""); if (await syncNow()) setMsg("Đã đồng bộ."); }}><RefreshCw className={`size-5 ${s.busy ? "animate-spin" : ""}`} />{s.busy ? "Đang đồng bộ" : "Đồng bộ ngay"}</button>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex flex-wrap items-center gap-6">
            <Card code={null} />
            <div className="grid flex-1 basis-64 gap-5">
              <div><p className="mb-3">Làm một thẻ NEKOCA để học tiếp trên điện thoại, máy tính hay máy mới. Không cần tài khoản hay email.</p><button type="button" className="btn" disabled={s.busy} onClick={() => { setMsg(""); void createSync(); }}>{s.busy ? "Đang làm thẻ" : "Tạo mã đồng bộ"}</button></div>
              <form onSubmit={submit} className="border-t-2 border-dashed border-edge pt-4">
                <p className="mb-3 font-extrabold">Đã có thẻ ở máy khác?</p>
                <button type="button" className="btn btn-quiet w-full" disabled={s.busy} onClick={() => { setMsg(""); setScanning(true); }}><ScanLine className="size-5" />Quét mã QR</button>
                <label htmlFor="ma-dong-bo" className="mt-3 mb-1.5 block text-sm font-bold text-muted">Hoặc nhập mã trên thẻ</label>
                <div className="flex gap-3"><input id="ma-dong-bo" className="sync-in min-w-0 flex-1" value={typed} onChange={(e) => setTyped(e.target.value)} placeholder="ABCD-EFGH-…" autoComplete="off" autoCapitalize="characters" spellCheck={false} /><button className="btn btn-quiet shrink-0" disabled={s.busy || !typed.trim()}>Nối</button></div>
              </form>
            </div>
          </div>
        )}
        {scanning && <QrScanner onClose={() => setScanning(false)} onCode={(code) => { setScanning(false); void join(code); }} />}
        <p role="status" className={note ? `mt-4 rounded-xl px-4 py-2 font-bold ${s.error ? "bg-shu-soft text-shu" : "bg-line-soft"}` : ""}>{note}</p>
        {s.code && !pending && (
          <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-1 border-t-2 border-dashed border-edge pt-3 text-sm">
            {asking ? (
              <><p className="flex-1 basis-64"><b>Xóa bản trên mạng?</b> Mã này sẽ hết dùng được và các máy thôi đồng bộ. Tiến độ trong từng máy vẫn còn.</p><button type="button" autoFocus className="min-h-11 font-extrabold underline underline-offset-4" onClick={() => setAsking(false)}>Giữ lại</button><button type="button" className="min-h-11 font-extrabold text-shu underline underline-offset-4" onClick={async () => { setAsking(false); if (await deleteCloud()) setMsg("Đã xóa bản trên mạng. Tiến độ ở máy này vẫn còn."); }}>Xóa bản trên mạng</button></>
            ) : (
              <><p className="flex-1 basis-48 text-muted">{s.at ? `Đồng bộ lần cuối lúc ${new Date(s.at).toLocaleString("vi-VN", { hour: "2-digit", minute: "2-digit", day: "numeric", month: "numeric" })}` : "Chưa đồng bộ lần nào"}</p><button type="button" className="min-h-11 font-bold underline underline-offset-4" onClick={() => { leaveSync(); setMsg("Máy này đã thôi đồng bộ. Tiến độ vẫn còn, và mã vẫn dùng được."); }}>Ngắt máy này</button><button type="button" className="min-h-11 font-bold text-shu underline underline-offset-4" onClick={() => setAsking(true)}>Xóa bản trên mạng</button></>
            )}
          </div>
        )}
      </Unit>
    </div>
  );
}
