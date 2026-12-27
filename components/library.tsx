import type { CSSProperties } from "react";
import { Neko, type Mood } from "./mascot";

/** Neko-chan thủ thư: đeo kính, đọc sách. */
export function Librarian({ mood = "hi", className = "" }: { mood?: Mood; className?: string }) {
  return (
    <svg viewBox="0 0 240 236" className={className} aria-hidden="true">
      <svg x="11" y="0" width="218" height="224"><Neko mood={mood} /></svg>
      <g fill="#ffffff2e" stroke="#33241f" strokeWidth="4"><circle cx="88" cy="100" r="20" /><circle cx="152" cy="100" r="20" /><path d="M108 98q12-7 24 0M68 96l-13-5M172 96l13-5" fill="none" strokeLinecap="round" /></g>
      {/* Sách đang mở */}
      <path d="M120 188Q84 168 40 178v50q44-10 80 8q36-18 80-8v-50q-44-10-80 10z" fill="#a52f5b" stroke="#6d1c3a" strokeWidth="3" strokeLinejoin="round" />
      <path d="M50 184q38-6 70 12q32-18 70-12l-5-7q-36-5-65 13q-29-18-65-13z" fill="#fffaf0" stroke="#d9ccab" strokeWidth="2" strokeLinejoin="round" />
      <g fill="#f3b23c" fontWeight="800" fontSize="24" textAnchor="middle" lang="ja"><text x="80" y="214">辞</text><text x="160" y="214">典</text></g>
    </svg>
  );
}

/** Một cuốn sách trên kệ, tên ở gáy viết dọc, nhãn đồng ở mép kệ. */
export function Spine({ ja, label, color, h, on, onPick }: { ja: string; label: string; color: string; h: number; on: boolean; onPick: () => void }) {
  return (
    <button type="button" aria-pressed={on} onClick={onPick} className="spine-cell">
      <span aria-hidden="true" lang="ja" className="spine" style={{ "--c": color, "--h": h } as CSSProperties}><span>{ja}</span></span>
      <span className="shelf-edge"><span className="plate">{label}</span></span>
    </button>
  );
}
