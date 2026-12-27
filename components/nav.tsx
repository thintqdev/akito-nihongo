"use client";
import { BookOpenText, PencilLine, RotateCcw, Settings, Stamp, TrainFront } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { CSSProperties } from "react";
import { dueIds, useProgress } from "@/lib/store";
import { NekoHead } from "./mascot";
import { Train } from "./ride";

const TABS = [
  { href: "/", label: "Lộ trình", icon: TrainFront },
  { href: "/review", label: "Ôn tập", icon: RotateCcw },
  { href: "/practice", label: "Luyện đề", icon: PencilLine },
  { href: "/dictionary", label: "Tra cứu", icon: BookOpenText },
  { href: "/stamps", label: "Sổ dấu", icon: Stamp },
];

/** Thanh điều hướng là một tuyến đường ray: mỗi trang là một ga, đoàn tàu đỗ ở trang đang mở. */
export function Nav() {
  const path = usePathname();
  const p = useProgress();
  const due = dueIds(p).length;
  const active = (href: string) => (href === "/" ? path === "/" || /^\/n[123]$/.test(path) : path.startsWith(href));
  const inSettings = path === "/settings";
  const at = inSettings ? TABS.length : TABS.findIndex((t) => active(t.href));
  const tabs = TABS.map(({ href, label, icon: Icon }) => (
    <Link key={href} href={href} aria-current={active(href) ? "page" : undefined} className="stop">
      <Icon className="size-6 md:size-5 md:max-lg:hidden" strokeWidth={2.4} aria-hidden="true" />
      {label}
      {href === "/review" && due > 0 && <span className="due" aria-label={`${due} thẻ cần ôn`}>{due > 99 ? "99+" : due}</span>}
    </Link>
  ));
  const gear = <Link href="/settings" aria-label="Cài đặt" aria-current={inSettings ? "page" : undefined} className="stop"><Settings className="size-6" /></Link>;
  const train = at >= 0 && <span aria-hidden="true" className="nav-train"><Train /></span>;
  return (
    <div data-line={p.level ?? "n3"} className="contents">
      <header className="topbar guil">
        <div className="mx-auto flex h-full max-w-5xl items-center justify-between px-4 sm:px-6">
          <Link href="/" aria-label="Akito Nihongo, về trang chủ" className="brand">
            <span className="brand-face"><NekoHead className="w-10" /></span>
            <span className="grid leading-tight"><span lang="ja" aria-hidden="true" className="text-xs font-extrabold tracking-[0.2em] text-line">ねこ鉄道</span><span className="text-lg font-extrabold whitespace-nowrap">Akito Nihongo</span></span>
          </Link>
          <nav aria-label="Điều hướng chính" className="railnav max-md:hidden" style={{ "--n": 6, "--at": at } as CSSProperties}>{tabs}{gear}{train}</nav>
          <div className="md:hidden">{gear}</div>
        </div>
      </header>
      <nav aria-label="Điều hướng chính" className="railnav bottombar md:hidden" style={{ "--n": 5, "--at": at } as CSSProperties}>{tabs}{!inSettings && train}</nav>
    </div>
  );
}
