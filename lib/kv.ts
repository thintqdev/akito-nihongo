/** Kho của phần đồng bộ: Upstash Redis qua REST, không cần thư viện. Chỉ chạy ở server. */
type Arg = string | number;

// Có tiền tố AKITO_ và cố ý không đọc KV_* trần, để không ghi nhầm vào kho của việc khác.
const url = process.env.AKITO_KV_REST_API_URL;
const token = process.env.AKITO_KV_REST_API_TOKEN;
/** Chưa nối kho thì lúc phát triển dùng tạm bộ nhớ, tắt server là mất. */
const memory = ((globalThis as { akitoKv?: Map<string, string> }).akitoKv ??= new Map<string, string>());
export const kvReady = !!(url && token) || process.env.NODE_ENV !== "production";

async function redis<T>(...cmd: Arg[]): Promise<T> {
  const r = await fetch(url!, { method: "POST", headers: { Authorization: `Bearer ${token}` }, body: JSON.stringify(cmd), cache: "no-store", signal: AbortSignal.timeout(8000) });
  if (!r.ok) throw new Error(`Redis ${r.status}`);
  return (await r.json()).result as T;
}
const local = !(url && token);

export const kvGet = async (k: string) => (local ? memory.get(k) ?? null : redis<string | null>("GET", k));
/** `when`: NX chỉ ghi khi chưa có, XX chỉ ghi khi đã có. Trả về false nếu không ghi. */
export async function kvSet(k: string, v: string, when: "NX" | "XX", seconds: number): Promise<boolean> {
  if (!local) return (await redis<string | null>("SET", k, v, when, "EX", seconds)) === "OK";
  if (memory.has(k) !== (when === "XX")) return false;
  memory.set(k, v);
  return true;
}
export const kvDel = async (k: string) => { if (local) memory.delete(k); else await redis("DEL", k); };
/** Đếm số lần trong một khoảng thời gian. */
export async function kvCount(k: string, seconds: number): Promise<number> {
  if (local) { const n = Number(memory.get(k) ?? 0) + 1; memory.set(k, String(n)); return n; }
  await redis("SET", k, 0, "EX", seconds, "NX");
  return redis<number>("INCR", k);
}
