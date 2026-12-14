import { useEffect, useRef } from "react";
import { useMotion } from "@/hooks/useMotion";

// Illustrative cutaway. The upper lesion narrows the lumen. A smaller lower
// plaque periodically disrupts. Neither timing nor geometry is patient data.
export default function ArteryCanvas({ className }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const elapsed = useRef(0);
  const { on } = useMotion();
  useEffect(() => {
    const el = ref.current;
    const ctx = el?.getContext("2d");
    if (!el || !ctx) return;
    const plate = document.createElement("canvas");
    const wall = plate.getContext("2d");
    if (!wall) return;
    let w = 0,
      h = 0,
      frame = 0,
      previous = 0;
    let visible = true;
    let lumen = new Path2D();
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const bump = (x: number, at: number, radius: number) => Math.exp(-1 * ((x / w - at) / radius) ** 2);
    const centre = (x: number) => h * (0.52 + 0.055 * Math.cos((7 * x) / w + 0.7));
    const top = (x: number) => centre(x) - h * (0.275 - 0.22 * bump(x, 0.62, 0.089));
    const bottom = (x: number) => centre(x) + h * (0.275 - 0.052 * bump(x, 0.86, 0.05));
    const pi = Math.PI;
    const makePlate = () => {
      wall.fillStyle = "#031327";
      wall.fillRect(0, 0, w, h);
      lumen = new Path2D();
      lumen.moveTo(0, top(0));
      for (let x = 0; x <= w; x += 2) lumen.lineTo(x, top(x));
      for (let x = w; x >= 0; x -= 2) lumen.lineTo(x, bottom(x));
      lumen.closePath();
      const plasma = wall.createLinearGradient(0, h * 0.18, 0, h * 0.9);
      plasma.addColorStop(0, "#122241");
      plasma.addColorStop(0.54, "#632b42");
      plasma.addColorStop(1, "#122241");
      wall.fillStyle = plasma;
      wall.fill(lumen);
      for (const side of [-1, 1]) {
        const y = side === -1 ? top : bottom;
        const outer = (x: number) => centre(x) + side * h * 0.285;
        wall.beginPath();
        for (let x = 0; x <= w; x += 2) wall.lineTo(x, outer(x));
        for (let x = w; x >= 0; x -= 2) wall.lineTo(x, y(x));
        wall.closePath();
        wall.fillStyle = side === -1 ? "#9c622f" : "#ad7893";
        wall.fill();
        for (let i = 0; i < 14; i++) {
          wall.beginPath();
          for (let x = 0; x <= w; x += 3)
            wall.lineTo(x, outer(x) + side * (7 + i + 2 * Math.sin(x / 12 + i * 1.3) + Math.sin(x / 6 + i)));
          wall.strokeStyle = i % 3 === 0 ? "#90ddd64d" : "#ada3eb69";
          wall.lineWidth = 0.9;
          wall.stroke();
        }
        const step = w < 500 ? 21 : 33;
        for (let x = 0; x < w + step; x += step) {
          wall.save();
          wall.translate(x, y(x));
          wall.rotate(Math.atan((y(x + 1) - y(x - 1)) / 2));
          const grad = wall.createLinearGradient(0, -8, 0, 8);
          grad.addColorStop(0, "#97f7e8");
          grad.addColorStop(0.45, "#249eab");
          grad.addColorStop(1, "#0e425a");
          wall.fillStyle = grad;
          wall.beginPath();
          wall.ellipse(0, 0, step * 0.57, 7, 0, 0, 2 * pi);
          wall.fill();
          wall.fillStyle = "#a9a1ef";
          wall.beginPath();
          wall.ellipse(0, -0.8, step * 0.23, 3, 0, 0, 2 * pi);
          wall.fill();
          wall.restore();
        }
      }
      // Retained particles stay in the plaque, separate from flowing blood.
      for (let i = 0; i < 24; i++) {
        const x = w * (0.55 + i * 0.006);
        const y = top(x) - 10 - (top(x) - centre(x) + h * 0.275 - 13) * (0.5 + 0.46 * Math.sin(i * 2.3));
        wall.fillStyle = "#f0b956";
        wall.beginPath();
        wall.arc(x, y, 1.9, 0, pi * 2);
        wall.fill();
      }
    };
    const draw = () => {
      if (w < 1 || h < 1) return;
      ctx.drawImage(plate, 0, 0, w, h);
      ctx.save();
      ctx.clip(lumen);
      const t = elapsed.current;
      const count = Math.max(4, Math.ceil(w / 90));
      const radius = Math.min(23, (w / count) * 0.27);
      for (let i = 0; i < count; i++) {
        const x = (((i + 0.55) / count + (t * 41) / (w + 60)) % 1) * (w + 60) - 30;
        const y = top(x) + (bottom(x) - top(x)) * (0.5 + 0.155 * Math.sin(i * 2.5));
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(0.53 * Math.sin(i * 2 + t * 0.51));
        ctx.scale(1, 0.76 + 0.19 * Math.sin(i + t * 0.91));
        const cell = ctx.createRadialGradient(-2, -3, 1, 0, 0, radius);
        cell.addColorStop(0, "#991d30");
        cell.addColorStop(0.45, "#fd5a56");
        cell.addColorStop(0.7, "#ff9281");
        cell.addColorStop(0.95, "#db3448");
        cell.addColorStop(1, "#ffada1");
        ctx.fillStyle = cell;
        ctx.beginPath();
        ctx.arc(0, 0, radius, 0, 2 * pi);
        ctx.fill();
        ctx.restore();
      }
      for (let i = 0; i < Math.max(26, w / 11); i++) {
        const x = (w * ((i * 0.618) % 1) + t * (33 + (i % 10))) % w;
        const y = top(x) + (bottom(x) - top(x)) * (0.5 + 0.37 * Math.sin(i * 3.71));
        ctx.fillStyle = "#ffd580";
        ctx.beginPath();
        ctx.arc(x, y, 1.5 + 0.4 * (i % 4), 0, 2 * pi);
        ctx.fill();
      }
      const phase = (t % 10) - 4;
      if (phase > 0 && phase < 3) {
        ctx.globalAlpha = Math.min(1, phase * 3, 3 - phase);
        for (let i = 0; i < 26; i++) {
          const x = w * 0.86 + Math.max(0, phase - i * 0.04) * (17 + (i % 9));
          const y = bottom(x) - 12 - (i % 9) * phase * 1.85;
          ctx.fillStyle = "#c1a6e9";
          ctx.beginPath();
          ctx.arc(x, y, 3.5, 0, pi * 2);
          ctx.fill();
        }
      }
      ctx.restore();
    };
    const tick = (now: number) => {
      if (previous) elapsed.current += Math.min((now - previous) / 1000, 0.05);
      previous = now;
      draw();
      frame = requestAnimationFrame(tick);
    };
    const schedule = () => {
      cancelAnimationFrame(frame);
      previous = 0;
      if (on && visible && !document.hidden && w && h) frame = requestAnimationFrame(tick);
    };
    const resize = () => {
      w = el.clientWidth;
      h = el.clientHeight;
      if (w && h) {
        el.width = plate.width = w * dpr;
        el.height = plate.height = h * dpr;
        wall.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        makePlate();
        draw();
      }
      schedule();
    };
    const size = new ResizeObserver(resize);
    const viewport = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      schedule();
    });
    size.observe(el);
    viewport.observe(el);
    document.addEventListener("visibilitychange", schedule);
    resize();
    return () => {
      cancelAnimationFrame(frame);
      size.disconnect();
      viewport.disconnect();
      document.removeEventListener("visibilitychange", schedule);
    };
  }, [on]);
  return (
    <canvas
      ref={ref}
      className={className}
      role="img"
      aria-label="An illustrative artery with narrowing in the upper wall and a smaller plaque on the lower wall."
    />
  );
}
