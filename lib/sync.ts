"use client";
import { useSyncExternalStore } from "react";
import { clean, type Progress } from "./progress";
import { readCode } from "./sync-code";
import { absorb, read, watchEdits } from "./store";

/** Đồng bộ tiến độ qua mã: đẩy bản ở máy lên, server gộp rồi trả bản chung về. */
const KEY = "akito:sync";
const WAIT = 12_000;
type Err = "off" | "bad" | "gone" | "busy" | "retry" | "offline";
export type SyncState = { code: string | null; at: number; busy: boolean; error: Err | null };

const NONE: SyncState = { code: null, at: 0, busy: false, error: null };
let state = NONE;
let loaded = false;
let dirty = false;
let timer: ReturnType<typeof setTimeout> | undefined;
const subs = new Set<() => void>();

function load() {
  try { const x = JSON.parse(localStorage.getItem(KEY) ?? "null"); return { code: readCode(String(x?.code ?? "")), at: Number(x?.at) || 0 }; } catch { return { code: null, at: 0 }; }
}
function get() {
  if (!loaded) { loaded = true; state = { ...NONE, ...load() }; }
  return state;
}
function put(x: Partial<SyncState>) {
  const old = get();
  state = { ...old, ...x };
  if (state.code !== old.code || state.at !== old.at) try {
    if (state.code) localStorage.setItem(KEY, JSON.stringify({ code: state.code, at: state.at })); else localStorage.removeItem(KEY);
  } catch { /* trình duyệt chặn localStorage */ }
  subs.forEach((f) => f());
}
export const useSync = () => useSyncExternalStore((f) => { subs.add(f); return () => { subs.delete(f); }; }, get, () => NONE);

async function call(method: "POST" | "DELETE", body: object): Promise<{ code?: string; data?: Progress; error?: Err }> {
  try {
    const text = JSON.stringify(body);
    // keepalive giúp gửi nốt khi vừa đóng trang, nhưng trình duyệt chỉ cho tối đa 64 KB.
    const r = await fetch("/api/sync", { method, body: text, headers: { "Content-Type": "application/json" }, keepalive: text.length < 60_000 });
    const x = await r.json().catch(() => ({}));
    return r.ok ? x : { error: (x.error as Err) ?? "retry" };
  } catch { return { error: "offline" }; }
}

/** Gửi một lượt. `code` null: xin mã mới. Trả về true nếu xong. */
async function run(code: string | null, data: Progress): Promise<boolean> {
  if (get().busy) return false;
  const before = get().code;
  clearTimeout(timer);
  timer = undefined;
  dirty = false;
  put({ busy: true, error: null });
  const r = await call("POST", code ? { code, data } : { data });
  // Người học vừa ngắt đồng bộ trong lúc chờ: bỏ kết quả.
  if (get().code !== before) { put({ busy: false }); return false; }
  const remote = clean(r.data);
  const next = r.code ?? code;
  if (r.error || !remote || !next) {
    dirty = true;
    const error = r.error ?? "retry";
    // Bản trên mạng đã bị xóa: máy này thôi nối, tiến độ ở máy vẫn còn.
    put({ busy: false, error, ...(error === "gone" && code === before && { code: null, at: 0 }) });
    return false;
  }
  absorb(remote, next !== before && !!code);
  put({ busy: false, code: next, at: Date.now() });
  if (dirty) later();
  return true;
}
const later = () => { timer ??= setTimeout(() => { timer = undefined; void syncNow(); }, WAIT); };

export const syncNow = () => { const { code } = get(); return code ? run(code, read()) : Promise.resolve(false); };
export const createSync = () => run(null, read());
/** Nối máy này vào mã có sẵn. Cài đặt (cấp độ, mục tiêu…) lấy theo bản trên mạng. */
export const joinSync = (code: string) => run(code, { ...read(), set: undefined });
export function leaveSync() { clearTimeout(timer); timer = undefined; put({ code: null, at: 0, error: null }); }
export async function deleteCloud(): Promise<boolean> {
  const { code } = get();
  if (!code) return true;
  const { error } = await call("DELETE", { code });
  if (error) { put({ error }); return false; }
  leaveSync();
  return true;
}

/** Tự đồng bộ: khi mở app, quay lại tab, có mạng lại, rời tab, và ít giây sau khi học. */
export function startSync() {
  watchEdits(() => { dirty = true; if (get().code) later(); });
  const wake = () => { if (dirty || Date.now() - get().at > 30_000) void syncNow(); };
  const onVisible = () => { if (document.visibilityState === "visible") wake(); else if (dirty) void syncNow(); };
  const onStorage = (e: StorageEvent) => { if (e.key === KEY) { state = { ...state, ...load() }; subs.forEach((f) => f()); } };
  void syncNow();
  document.addEventListener("visibilitychange", onVisible);
  window.addEventListener("online", wake);
  window.addEventListener("storage", onStorage);
  return () => {
    clearTimeout(timer); timer = undefined; watchEdits(() => {});
    document.removeEventListener("visibilitychange", onVisible); window.removeEventListener("online", wake); window.removeEventListener("storage", onStorage);
  };
}
