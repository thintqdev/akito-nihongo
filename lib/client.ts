"use client";
import { useEffect, useState, useSyncExternalStore } from "react";

// ---------- Giọng đọc ----------

let voice: SpeechSynthesisVoice | null = null;
const voiceSubs = new Set<() => void>();
function findVoice() {
  const ja = speechSynthesis.getVoices().filter((v) => v.lang.replace("_", "-").startsWith("ja"));
  voice = ja.find((v) => /google|kyoko|o-ren|nanami/i.test(v.name)) ?? ja[0] ?? null;
  voiceSubs.forEach((f) => f());
}
function subscribeVoice(f: () => void) {
  if (!("speechSynthesis" in window)) return () => {};
  voiceSubs.add(f);
  if (voiceSubs.size === 1) speechSynthesis.addEventListener("voiceschanged", findVoice);
  if (!voice) findVoice();
  return () => {
    voiceSubs.delete(f);
    if (!voiceSubs.size) speechSynthesis.removeEventListener("voiceschanged", findVoice);
  };
}
/** Máy có giọng đọc tiếng Nhật hay không. */
export const useJaVoice = () => useSyncExternalStore(subscribeVoice, () => voice !== null, () => false);
export function speak(text: string) {
  if (!voice) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text.replace(/〜/g, ""));
  u.voice = voice;
  u.lang = "ja-JP";
  u.rate = 0.9;
  speechSynthesis.speak(u);
}

// ---------- Tải dữ liệu tĩnh ----------

const files = new Map<string, Promise<unknown>>();
export function fetchData<T>(path: string): Promise<T> {
  if (!files.has(path)) {
    const p = fetch(`/data/${path}.json`).then((r) => {
      if (!r.ok) throw new Error(String(r.status));
      return r.json();
    });
    p.catch(() => files.delete(path));
    files.set(path, p);
  }
  return files.get(path) as Promise<T>;
}
export function useData<T>(path: string | null): { data: T | null; error: boolean; retry: () => void } {
  const [res, setRes] = useState<{ path: string; data: T | null; error: boolean } | null>(null);
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!path) return;
    let live = true;
    fetchData<T>(path).then(
      (data) => live && setRes({ path, data, error: false }),
      () => live && setRes({ path, data: null, error: true }),
    );
    return () => { live = false; };
  }, [path, n]);
  const mine = res && res.path === path ? res : null;
  return { data: mine?.data ?? null, error: mine?.error ?? false, retry: () => { setRes(null); setN((x) => x + 1); } };
}

export function shuffle<T>(xs: T[]): T[] {
  const a = [...xs];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
