"use client";
import { Coffee, X } from "lucide-react";
import { useRef } from "react";

/** Nút "Mời cà phê": mở hộp thoại có ảnh thẻ ngân hàng (public/coffee.jpg, 1098×1200). */
export function CoffeeButton() {
  const ref = useRef<HTMLDialogElement>(null);
  return (
    <>
      <button type="button" className="coffee-btn" onClick={() => ref.current?.showModal()}><Coffee className="size-5" aria-hidden="true" />Mời cà phê</button>
      <dialog ref={ref} className="coffee-dialog" aria-label="Mời cà phê" onClick={(e) => e.target === ref.current && ref.current.close()}>
        <button type="button" className="coffee-x" aria-label="Đóng" onClick={() => ref.current?.close()}><X className="size-5" /></button>
        <p className="coffee-title">Mời mình ly cà phê ☕</p>
        <p className="coffee-sub">Akito miễn phí. Nếu thấy hữu ích, bạn quét mã để ủng hộ nhé. Cảm ơn bạn!</p>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/coffee.jpg" alt="Thẻ ngân hàng để mời cà phê" width={1098} height={1200} loading="lazy" className="coffee-img" />
      </dialog>
    </>
  );
}
