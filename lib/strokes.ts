/** Chấm một nét viết tay so với nét mẫu. Tọa độ theo khung 109×109 của KanjiVG. */
export type Pt = [number, number];
export type Verdict = "ok" | "reverse" | "short" | "off";

const dist = (a: Pt, b: Pt) => Math.hypot(a[0] - b[0], a[1] - b[1]);
export const lengthOf = (p: Pt[]) => p.slice(1).reduce((s, x, i) => s + dist(p[i], x), 0);

/** Chia lại đường gấp khúc thành `n` điểm cách đều, để nét viết nhanh hay chậm đều so được. */
export function resample(p: Pt[], n: number): Pt[] {
  const step = lengthOf(p) / (n - 1);
  if (!step) return Array.from({ length: n }, () => p[0]);
  const out: Pt[] = [p[0]];
  let need = step;
  for (let i = 1; i < p.length; i++) {
    let a = p[i - 1], d = dist(a, p[i]);
    while (d >= need && out.length < n) {
      const t = need / d;
      a = [a[0] + (p[i][0] - a[0]) * t, a[1] + (p[i][1] - a[1]) * t];
      out.push(a);
      d = dist(a, p[i]);
      need = step;
    }
    need -= d;
  }
  while (out.length < n) out.push(p.at(-1)!);
  return out;
}

const N = 24;
/** `tolerance`: độ lệch trung bình cho phép. Người mới viết run tay nên chấm rộng, chỉ bắt sai chiều và sai chỗ. */
export function judge(drawn: Pt[], model: Pt[], tolerance: number): Verdict {
  if (drawn.length < 2 || lengthOf(drawn) < lengthOf(model) * 0.45) return "short";
  const a = resample(drawn, N), b = resample(model, N);
  const gap = (x: Pt[]) => x.reduce((s, p, i) => s + dist(p, b[i]), 0) / N;
  const straight = gap(a), back = gap([...a].reverse());
  if (back < tolerance && back < straight * 0.7) return "reverse";
  return straight < tolerance && dist(a[0], b[0]) < tolerance * 1.8 && dist(a[N - 1], b[N - 1]) < tolerance * 1.8 ? "ok" : "off";
}
