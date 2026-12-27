"use client";
import { X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { readCode } from "@/lib/sync-code";
import { NekoHead } from "./mascot";

const DENIED = "Bạn chưa cho phép dùng camera. Hãy bật quyền camera cho trang này trong trình duyệt, hoặc nhập mã bằng tay.";
const NO_CAM = "Không mở được camera trên máy này. Bạn nhập mã bằng tay giúp mình nhé.";

/** Quét mã QR bằng camera. Hình chỉ xử lý ngay trên máy, không gửi đi đâu. */
export function QrScanner({ onCode, onClose }: { onCode: (code: string) => void; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const done = useRef(onCode);
  const [state, setState] = useState<"opening" | "on">("opening");
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  useEffect(() => { done.current = onCode; });

  useEffect(() => {
    const box = dialog.current!, v = video.current!;
    let live = true;
    let stream: MediaStream | undefined;
    let timer: ReturnType<typeof setTimeout>;
    box.showModal();
    (async () => {
      try {
        const [{ default: jsQR }, cam] = await Promise.all([
          import("jsqr"),
          navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment", width: { ideal: 1280 } }, audio: false }).then((s) => {
            // Đóng khung quét trước khi camera kịp mở: tắt camera ngay.
            if (live) stream = s; else s.getTracks().forEach((t) => t.stop());
            return s;
          }),
        ]);
        if (!live) return;
        v.srcObject = cam;
        await v.play();
        setState("on");
        const ctx = document.createElement("canvas").getContext("2d", { willReadFrequently: true })!;
        const look = () => {
          if (!live) return;
          const side = Math.min(v.videoWidth, v.videoHeight);
          if (side) {
            const n = Math.min(side, 600);
            ctx.canvas.width = ctx.canvas.height = n;
            ctx.drawImage(v, (v.videoWidth - side) / 2, (v.videoHeight - side) / 2, side, side, 0, 0, n, n);
            const text = jsQR(ctx.getImageData(0, 0, n, n).data, n, n, { inversionAttempts: "dontInvert" })?.data;
            const code = text?.includes("#sync=") ? readCode(text) : null;
            if (code) { navigator.vibrate?.(60); done.current(code); return; }
            if (text) setNote("Đây không phải mã QR của thẻ NEKOCA.");
          }
          timer = setTimeout(look, 150);
        };
        look();
      } catch (e) {
        if (live) setError(e instanceof DOMException && e.name === "NotAllowedError" ? DENIED : NO_CAM);
      }
    })();
    return () => { live = false; clearTimeout(timer); stream?.getTracks().forEach((t) => t.stop()); box.close(); };
  }, []);

  return (
    <dialog ref={dialog} className="scanner" aria-labelledby="quet-ma" onCancel={(e) => { e.preventDefault(); onClose(); }} onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="p-4 sm:p-5">
        <div className="mb-3 flex items-center justify-between gap-3"><h2 id="quet-ma" className="text-xl">Quét mã QR</h2><button type="button" aria-label="Đóng" className="grid size-11 place-items-center rounded-full hover:bg-sunk" onClick={onClose}><X className="size-6" /></button></div>
        {error ? <p role="alert" className="rounded-xl bg-shu-soft px-4 py-3 font-bold text-shu">{error}</p> : (
          <>
            <div className="scan-view"><video ref={video} muted playsInline /><i /><i /><i /><i />{state === "opening" ? <span className="absolute inset-0 grid place-content-center justify-items-center gap-2 font-bold text-white"><NekoHead mood="think" className="w-20" />Đang mở camera</span> : <span className="beam" />}</div>
            <p role="status" className={`mt-3 text-center ${note ? "font-bold text-shu" : ""}`}>{note || "Đưa mã QR trên thẻ của máy kia vào giữa khung."}</p>
          </>
        )}
      </div>
    </dialog>
  );
}
