import { createHash } from "node:crypto";
import { kvCount, kvDel, kvGet, kvReady, kvSet } from "@/lib/kv";
import { clean, merge, parse } from "@/lib/progress";
import { makeCode, readCode } from "@/lib/sync-code";

const YEAR = 366 * 86400;
const MAX_CHARS = 3_000_000;
const NEW_PER_HOUR = 20;

const sha = (s: string) => createHash("sha256").update(s).digest("hex");
/** Chỉ lưu mã đã băm: ai xem được kho cũng không lấy được mã của người học. */
const keyOf = (code: string) => `akito:sync:${sha(code)}`;
const fail = (status: number, error: string) => Response.json({ error }, { status });

async function readBody(req: Request) {
  const text = await req.text();
  if (text.length > MAX_CHARS) return null;
  try { const x = JSON.parse(text); return x && typeof x === "object" ? (x as { code?: unknown; data?: unknown }) : null; } catch { return null; }
}

/** Không có `code`: tạo mã mới. Có `code`: gộp với bản trên mạng rồi trả bản đã gộp. */
export async function POST(req: Request) {
  if (!kvReady) return fail(503, "off");
  const body = await readBody(req);
  const data = clean(body?.data);
  if (!body || !data) return fail(400, "bad");
  try {
    if (body.code === undefined) {
      const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "";
      const hour = Math.floor(Date.now() / 3_600_000);
      if ((await kvCount(`akito:new:${sha(ip).slice(0, 16)}:${hour}`, 3600)) > NEW_PER_HOUR) return fail(429, "busy");
      const code = makeCode();
      if (!(await kvSet(keyOf(code), JSON.stringify(data), "NX", YEAR))) return fail(503, "retry");
      return Response.json({ code, data });
    }
    const code = readCode(String(body.code));
    if (!code) return fail(400, "bad");
    const raw = await kvGet(keyOf(code));
    if (raw === null) return fail(404, "gone");
    const old = parse(raw);
    const all = old ? merge(data, old) : data;
    // XX: nếu mã vừa bị xóa ở máy khác thì không ghi sống lại.
    if (!(await kvSet(keyOf(code), JSON.stringify(all), "XX", YEAR))) return fail(404, "gone");
    return Response.json({ data: all });
  } catch (e) {
    console.error("Đồng bộ lỗi:", e instanceof Error ? e.message : e);
    return fail(502, "retry");
  }
}

export async function DELETE(req: Request) {
  if (!kvReady) return fail(503, "off");
  const code = readCode(String((await readBody(req))?.code ?? ""));
  if (!code) return fail(400, "bad");
  try { await kvDel(keyOf(code)); return Response.json({ ok: true }); } catch { return fail(502, "retry"); }
}
