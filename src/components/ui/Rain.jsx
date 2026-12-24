import { useRef } from 'react';
import { useCanvasLoop } from './useCanvasLoop.js';

const makeDrops = () =>
  Array.from({ length: 90 }, () => ({
    x: Math.random(),
    y: Math.random(),
    depth: 0.3 + Math.random() * 0.7,
    ember: Math.random() < 0.28,
    phase: Math.random() * 6,
  }));

/** Fine rain, with a few slow embers catching the red light. */
export default function Rain({ className = '' }) {
  const drops = useRef(null);
  drops.current ??= makeDrops();

  const ref = useCanvasLoop((ctx, w, h, t) => {
    const count = w < 768 ? 50 : 90;
    for (const d of drops.current.slice(0, count)) {
      if (d.ember) {
        const y = (((d.y - t * 0.018 * d.depth) % 1) + 1) % 1;
        const x = d.x + Math.sin(t * 0.4 + d.phase) * 0.012;
        ctx.fillStyle = `rgba(255, 72, 56, ${0.25 + 0.35 * Math.abs(Math.sin(t * 0.7 + d.phase))})`;
        ctx.beginPath();
        ctx.arc(x * w, y * h, 0.8 + d.depth * 1.2, 0, 7);
        ctx.fill();
      } else {
        const y = ((d.y + t * (0.45 + d.depth * 0.5)) % 1.1) * h;
        const length = 14 + d.depth * 26;
        const x = d.x * w - y * 0.05;
        ctx.strokeStyle = `rgba(255, 190, 180, ${0.05 + d.depth * 0.13})`;
        ctx.lineWidth = d.depth;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x - length * 0.05, y + length);
        ctx.stroke();
      }
    }
  });
  return <canvas ref={ref} aria-hidden="true" className={className} />;
}
