import { useCanvasLoop } from './useCanvasLoop.js';

const LAYERS = [
  { color: 'rgba(139, 0, 0, 0.9)', width: 1, freq: 2.1, speed: 0.5, amp: 0.95 },
  { color: 'rgba(215, 25, 32, 0.8)', width: 1.25, freq: 3.2, speed: -0.8, amp: 0.7 },
  { color: 'rgba(216, 164, 93, 0.45)', width: 1, freq: 4.4, speed: 0.65, amp: 0.45 },
  { color: 'rgba(255, 48, 48, 1)', width: 2, freq: 2.7, speed: 1.1, amp: 0.6 },
];

/** Decorative wave. It does not represent audio. */
export default function Soundwave({ className = '' }) {
  const ref = useCanvasLoop((ctx, w, h, t) => {
    const mid = h / 2;
    for (const layer of LAYERS) {
      ctx.beginPath();
      for (let x = 0; x <= w; x += 4) {
        const p = x / w;
        const envelope = Math.sin(p * Math.PI) ** 1.6;
        const y =
          Math.sin(p * layer.freq * Math.PI * 2 + t * layer.speed) *
          Math.sin(p * 23 + t * layer.speed * 2.3) *
          (0.75 + 0.25 * Math.sin(t * 0.9 + p * 9));
        ctx.lineTo(x, mid + y * envelope * layer.amp * mid * 0.92);
      }
      ctx.strokeStyle = layer.color;
      ctx.lineWidth = layer.width;
      ctx.stroke();
    }
  });
  return <canvas ref={ref} aria-hidden="true" className={`block w-full ${className}`} />;
}
