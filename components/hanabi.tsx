"use client";
import { type Ref, useEffect, useImperativeHandle, useRef } from "react";

export type HanabiHandle = { fire: (word?: string) => void };
type Spark = { x: number; y: number; vx: number; vy: number; t: number; life: number; size: number; c: number; /** Đích đến của tia lửa xếp chữ, tính từ tâm nổ. */ to?: [number, number]; ox: number; oy: number };
type Shell = { x: number; y0: number; y: number; t: number; word?: string; c: number };

const COLORS = ["#ffd27a", "#ff8f6b", "#ff9ec4", "#8fd8ff", "#a8f0b4", "#fff3d6"];
const GRAVITY = 46;

/** Pháo hoa vẽ bằng canvas. Có loại 型物: tia lửa xếp thành chữ vừa học. */
export function Hanabi({ words, start, volleys, ref }: { words: string[]; /** Giây chờ trước loạt đầu. */ start: number; volleys: number; ref?: Ref<HanabiHandle> }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const launch = useRef<(word?: string, x?: number, y?: number) => void>(() => {});
  /** Người học đã tự bắn chữ thì loạt tự động thôi bắn chữ. */
  const manual = useRef(false);
  useImperativeHandle(ref, () => ({ fire: (w) => { manual.current = true; launch.current(w); } }), []);
  const key = words.join("|");

  useEffect(() => {
    const el = canvas.current!;
    const g = el.getContext("2d")!;
    const list = key.split("|");
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let w = 0, h = 0, cy = 0, room = 0, raf = 0, last = 0, dead = false;
    let sparks: Spark[] = [], shells: Shell[] = [];
    const timers: ReturnType<typeof setTimeout>[] = [];
    const pick = (n: number) => Math.floor(Math.random() * n);

    const glow = COLORS.map((c) => {
      const s = document.createElement("canvas");
      s.width = s.height = 32;
      const k = s.getContext("2d")!;
      const r = k.createRadialGradient(16, 16, 0, 16, 16, 16);
      r.addColorStop(0, "#fff"); r.addColorStop(0.18, c); r.addColorStop(0.4, `${c}55`); r.addColorStop(1, `${c}00`);
      k.fillStyle = r; k.fillRect(0, 0, 32, 32);
      return s;
    });
    /** Lấy các điểm nằm trong nét chữ để làm đích cho tia lửa. */
    const points = (word: string): [number, number][] => {
      const n = [...word].length;
      const size = Math.min((w * 0.68) / n, room * 0.92, 170);
      const s = document.createElement("canvas");
      s.width = Math.ceil(size * (n + 0.2)); s.height = Math.ceil(size * 1.2);
      const k = s.getContext("2d", { willReadFrequently: true })!;
      k.font = `500 ${size}px "M PLUS Rounded 1c", "Hiragino Maru Gothic ProN", sans-serif`;
      k.textAlign = "center"; k.textBaseline = "middle";
      k.fillText(word, s.width / 2, s.height / 2);
      const d = k.getImageData(0, 0, s.width, s.height).data;
      const step = Math.max(3, size / 30);
      const out: [number, number][] = [];
      for (let y = 0; y < s.height; y += step) for (let x = 0; x < s.width; x += step)
        if (d[(Math.floor(y) * s.width + Math.floor(x)) * 4 + 3] > 120 && Math.random() < 0.86)
          out.push([x - s.width / 2 + (Math.random() - 0.5) * step * 0.9, y - s.height / 2 + (Math.random() - 0.5) * step * 0.9]);
      return out;
    };
    const burst = (x: number, y: number, c: number, word?: string) => {
      if (word) {
        // Chữ cũ rơi xuống ngay để hai chữ không chồng nhau
        for (const p of sparks) if (p.to) { p.t = Math.max(p.t, p.life - 0.35); }
        for (const to of points(word)) sparks.push({ x, y, ox: x, oy: y, vx: 0, vy: 0, t: 0, life: 2.9 + Math.random() * 0.6, size: 8, c, to });
      }
      // Bông cúc: tia toả đều trên mặt cầu rồi rủ xuống. Đi kèm chữ thì thưa hơn để chữ dễ đọc.
      const n = word ? 34 : 110, power = (word ? 1.5 : 1) * Math.min(w * 0.4, h * 0.28, 260);
      const c2 = word ? c : pick(COLORS.length);
      for (let i = 0; i < n; i++) {
        const a = Math.random() * 6.283, z = Math.random() * 2 - 1, r = Math.sqrt(1 - z * z);
        const v = power * (i % 3 ? 1 : 0.55);
        sparks.push({ x, y, ox: x, oy: y, vx: Math.cos(a) * r * v, vy: Math.sin(a) * r * v, t: 0, life: 1.3 + Math.random() * 0.9, size: 7, c: i % 3 ? c : c2 });
      }
    };
    const step = (dt: number) => {
      shells = shells.filter((s) => {
        s.t += dt / 0.75;
        s.y = h * 0.8 + (s.y0 - h * 0.8) * (1 - (1 - Math.min(1, s.t)) ** 2.2);
        if (s.t < 1) return true;
        burst(s.x, s.y0, s.c, s.word);
        return false;
      });
      sparks = sparks.filter((p) => {
        p.t += dt;
        if (p.to) {
          const e = 1 - (1 - Math.min(1, p.t / 0.55)) ** 3, fall = Math.max(0, p.t - 2.1);
          p.x = p.ox + p.to[0] * e;
          p.y = p.oy + p.to[1] * e + fall * fall * 42;
        } else {
          const drag = Math.exp(-1.9 * dt);
          p.vx *= drag; p.vy = p.vy * drag + GRAVITY * dt;
          p.x += p.vx * dt; p.y += p.vy * dt;
        }
        return p.t < p.life;
      });
    };
    const draw = () => {
      g.globalCompositeOperation = "lighter";
      for (const p of sparks) {
        const k = 1 - p.t / p.life;
        // Tia đứng yên cộng dồn qua các khung nên phải vẽ nhạt hơn, kèm chút lấp lánh
        const still = p.to && p.t > 0.5;
        g.globalAlpha = Math.min(1, k * 1.8) * (still ? 0.16 + Math.random() * 0.3 : k > 0.4 ? 1 : 0.55 + Math.random() * 0.45);
        const s = p.size * (0.6 + k * 0.6);
        g.drawImage(glow[p.c], p.x - s / 2, p.y - s / 2, s, s);
      }
      g.globalAlpha = 0.9;
      for (const s of shells) g.drawImage(glow[0], s.x - 5, s.y - 5, 10, 10);
      g.globalAlpha = 1;
    };
    const frame = (now: number) => {
      const dt = Math.min(0.04, (now - last) / 1000);
      last = now;
      // Làm mờ dần khung trước để tia lửa có đuôi
      g.globalCompositeOperation = "destination-out";
      g.fillStyle = `rgba(0,0,0,${Math.min(0.5, dt * 11)})`;
      g.fillRect(0, 0, w, h);
      step(dt); draw();
      if (sparks.length || shells.length) raf = requestAnimationFrame(frame);
      else { raf = 0; g.clearRect(0, 0, w, h); }
    };
    const run = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } };

    launch.current = (word, x, y) => {
      if (still) { sparks = []; show(word ?? list[0]); return; }
      if (sparks.length > 2600) return;
      shells.push({ x: x ?? w * (word ? 0.5 : 0.18 + Math.random() * 0.64), y0: y ?? (word ? cy : h * (0.14 + Math.random() * 0.2)), y: h * 0.8, t: 0, word, c: word ? pick(2) * 5 : pick(COLORS.length) });
      run();
    };
    /** Máy đã tắt chuyển động: chỉ vẽ một khung pháo hoa đứng yên. */
    const show = (word: string) => {
      g.clearRect(0, 0, w, h);
      sparks = []; burst(w * 0.5, cy, 0, word);
      for (let i = 0; i < 24; i++) step(0.03);
      for (let i = 0; i < 3; i++) draw();
    };
    const fit = () => {
      const r = Math.min(2, devicePixelRatio || 1);
      w = el.clientWidth; h = el.clientHeight;
      // Chữ nổ đúng khoảng trời trống giữa đèn lồng và tiêu đề
      const gap = el.parentElement!.querySelector("[data-sky]")!.getBoundingClientRect();
      cy = gap.top + gap.height / 2 - el.getBoundingClientRect().top; room = gap.height;
      el.width = w * r; el.height = h * r;
      g.setTransform(r, 0, 0, r, 0, 0);
      if (still) show(list[0]);
    };
    const seen = new ResizeObserver(fit);
    fit();
    // Nạp trước phông cho các chữ sẽ bắn, rồi mới lên lịch
    document.fonts.load('500 100px "M PLUS Rounded 1c"', list.join("")).catch(() => {}).then(() => {
      if (dead) return;
      seen.observe(el);
      if (still) return;
      for (let i = 0; i < volleys; i++) {
        const at = start * 1000 + i * 4200;
        timers.push(setTimeout(() => { if (!manual.current) launch.current(list[i % list.length]); }, at));
        timers.push(setTimeout(() => launch.current(), at + 1700), setTimeout(() => launch.current(), at + 2900));
      }
    });
    return () => { dead = true; cancelAnimationFrame(raf); timers.forEach(clearTimeout); seen.disconnect(); };
  }, [key, start, volleys]);

  return (
    <canvas
      ref={canvas}
      aria-hidden="true"
      className="absolute inset-0 size-full"
      onPointerDown={(e) => { const r = e.currentTarget.getBoundingClientRect(); launch.current(undefined, e.clientX - r.left, e.clientY - r.top); }}
    />
  );
}
