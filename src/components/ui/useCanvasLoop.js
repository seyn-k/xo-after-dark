import { useEffect, useRef } from 'react';

/**
 * Runs `draw(ctx, width, height, seconds)` on a canvas, only while it is on screen.
 * With reduced motion it paints one still frame.
 */
export function useCanvasLoop(draw) {
  const ref = useRef(null);
  const drawRef = useRef(draw);
  drawRef.current = draw;

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas.getContext('2d');
    const still = window.matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0;
    let visible = false;
    let width = 0;
    let height = 0;

    const paint = (ms) => {
      ctx.clearRect(0, 0, width, height);
      drawRef.current(ctx, width, height, ms / 1000);
    };
    const loop = (ms) => {
      paint(ms);
      frame = requestAnimationFrame(loop);
    };
    const update = () => {
      cancelAnimationFrame(frame);
      if (still.matches) paint(2000);
      else if (visible) frame = requestAnimationFrame(loop);
    };

    const resize = new ResizeObserver(() => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = width * ratio;
      canvas.height = height * ratio;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      update();
    });
    const sight = new IntersectionObserver((entries) => {
      visible = entries.at(-1).isIntersecting; // Several can queue up: only the newest is true.
      update();
    });

    resize.observe(canvas);
    sight.observe(canvas);
    still.addEventListener('change', update);
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      sight.disconnect();
      still.removeEventListener('change', update);
    };
  }, []);

  return ref;
}
