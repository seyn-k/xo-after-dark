import { useRef } from 'react';
import Rain from './Rain.jsx';
import { useCanvasLoop } from './useCanvasLoop.js';

/* Animated backdrops for the hero slides. All drawn here, so there are no images to load. */

const fract = (n) => n - Math.floor(n);
const noise = (n) => fract(Math.sin(n * 127.1) * 43758.5453);

/* ---------- Neon street: a slow glide between sign-covered towers in the rain ---------- */

const WORDS = ['午夜', '雨', '霓虹', '茶', '海', '夜市', '月光', '酒吧', '電影', '麵'];
const GLOWS = ['#ff3030', '#ff5a3c', '#2fd6c8', '#ff3d81', '#d8a45d', '#ff3030'];
const DEPTH = 9;

function paintSign(word, color, framed) {
  const cell = 72;
  const pad = 46;
  const canvas = document.createElement('canvas');
  canvas.width = cell + pad * 2;
  canvas.height = cell * word.length + pad * 2 + 16;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = 'rgba(8, 5, 8, 0.82)';
  ctx.fillRect(pad - 8, pad - 8, cell + 16, cell * word.length + 32);
  ctx.strokeStyle = ctx.fillStyle = ctx.shadowColor = color;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `700 ${cell * 0.8}px "Microsoft JhengHei", "PingFang HK", "Noto Sans CJK TC", "Noto Sans TC", sans-serif`;
  for (const blur of [38, 14]) {
    ctx.shadowBlur = blur;
    [...word].forEach((letter, i) => ctx.fillText(letter, pad + cell / 2, pad + 10 + cell * (i + 0.5)));
    if (framed) {
      ctx.lineWidth = 4;
      ctx.strokeRect(pad - 5, pad - 5, cell + 10, cell * word.length + 26);
    }
  }
  return canvas;
}

function makeStreet() {
  const signs = Array.from({ length: 30 }, (_, i) => ({
    side: i % 2 ? 1 : -1,
    z: (i / 30) * DEPTH,
    y: 0.15 + noise(i + 3) * 1.7,
    reach: 0.1 + noise(i + 11) * 0.3,
    size: 0.2 + noise(i + 29) * 0.17,
    faulty: noise(i + 53) > 0.8,
    seed: i,
    art: paintSign(WORDS[i % WORDS.length], GLOWS[Math.floor(noise(i + 71) * GLOWS.length)], noise(i + 5) > 0.45),
  }));
  const panes = Array.from({ length: 190 }, (_, i) => ({
    side: i % 2 ? 1 : -1,
    z: noise(i + 200) * DEPTH,
    y: 0.1 + Math.floor(noise(i + 400) * 15) * 0.19,
    warm: noise(i + 600) > 0.35,
    light: 0.12 + noise(i + 800) * 0.4,
  }));
  return { signs, panes };
}

export function NeonStreet() {
  const street = useRef(null);

  const ref = useCanvasLoop((ctx, w, h, t) => {
    street.current ??= makeStreet();
    const { signs, panes } = street.current;
    const cx = w * (w > h ? 0.62 : 0.5) + Math.sin(t * 0.17) * w * 0.012;
    const cy = h * 0.56;
    const focal = Math.max(w * 0.42, h * 0.5);
    const floor = 0.42;
    const travel = t * 0.32;
    const near = 0.55;
    const depthOf = (z) => near + ((((z - travel) % DEPTH) + DEPTH) % DEPTH);
    const fade = (z) => Math.min(1, (near + DEPTH - z) / 3) * Math.min(1, (z - near) / 0.5);

    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#08060c');
    sky.addColorStop(0.55, '#3a0b16');
    sky.addColorStop(0.58, '#16070c');
    sky.addColorStop(1, '#050505');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);

    const haze = ctx.createRadialGradient(cx, cy, 0, cx, cy, h * 0.6);
    haze.addColorStop(0, 'rgba(255, 92, 60, 0.75)');
    haze.addColorStop(0.25, 'rgba(215, 25, 32, 0.38)');
    haze.addColorStop(1, 'rgba(139, 0, 0, 0)');
    ctx.fillStyle = haze;
    ctx.fillRect(0, 0, w, h);

    // The towers: two dark walls running to the vanishing point.
    for (const side of [-1, 1]) {
      const far = focal / (near + DEPTH);
      const edge = side < 0 ? 0 : w;
      const wall = ctx.createLinearGradient(edge, 0, cx + side * far, 0);
      wall.addColorStop(0, '#07060a');
      wall.addColorStop(1, '#260a12');
      ctx.fillStyle = wall;
      ctx.beginPath();
      ctx.moveTo(cx + side * far, cy - far * 3.1);
      ctx.lineTo(cx + side * focal * 4, cy - focal * 12.4);
      ctx.lineTo(cx + side * focal * 4, cy + focal * floor * 4);
      ctx.lineTo(cx + side * far, cy + far * floor);
      ctx.fill();
    }

    for (const pane of panes) {
      const z = depthOf(pane.z);
      const a = focal / z;
      const b = focal / (z + 0.16);
      ctx.fillStyle = pane.warm ? '#e8a765' : '#7fb8c4';
      ctx.globalAlpha = pane.light * fade(z);
      ctx.beginPath();
      ctx.moveTo(cx + pane.side * a, cy - a * pane.y);
      ctx.lineTo(cx + pane.side * b, cy - b * pane.y);
      ctx.lineTo(cx + pane.side * b, cy - b * (pane.y + 0.09));
      ctx.lineTo(cx + pane.side * a, cy - a * (pane.y + 0.09));
      ctx.fill();
    }

    // Signs hang over the street, furthest first, each with its smear on the wet road.
    const hung = signs.map((sign) => ({ ...sign, depth: depthOf(sign.z) })).sort((a, b) => b.depth - a.depth);
    for (const { side, y, reach, size, faulty, seed, art, depth } of hung) {
      const scale = focal / depth;
      const width = size * scale;
      const height = (width * art.height) / art.width;
      const x = cx + side * (1 - reach) * scale - width / 2;
      const top = cy - y * scale - height;
      const buzz = faulty && noise(Math.floor(t * 9) + seed * 17) > 0.78 ? 0.35 : 1;
      const glow = fade(depth) * buzz;
      const road = cy + floor * scale;

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = glow * 0.24;
      ctx.translate(x + Math.sin(t * 1.6 + seed) * width * 0.05, road + height * 1.5 + y * scale * 0.12);
      ctx.scale(1, -1.5);
      ctx.drawImage(art, 0, 0, width, height);
      ctx.restore();

      ctx.globalAlpha = glow;
      ctx.drawImage(art, x, top, width, height);
    }
    ctx.globalAlpha = 1;
  });

  return (
    <>
      <canvas ref={ref} className="absolute inset-0 size-full" />
      <Rain className="absolute inset-0 size-full" />
    </>
  );
}

/* ---------- Coast road: light trails chasing a huge low moon across black water ---------- */

const TRAILS = Array.from({ length: 46 }, (_, i) => ({
  away: i % 2 === 0,
  lane: 0.12 + noise(i + 1) * 0.8,
  z: noise(i + 90),
  speed: 0.1 + noise(i + 170) * 0.14,
  length: 0.12 + noise(i + 260) * 0.25,
  height: noise(i + 350) * 0.12,
}));

export function CoastRoad() {
  const ref = useCanvasLoop((ctx, w, h, t) => {
    const horizon = h * 0.54;
    const cx = w * (w > h ? 0.66 : 0.5);
    const radius = Math.min(w * 0.3, h * 0.3);
    const breath = 0.5 + 0.5 * Math.sin(t * 1.1);

    const sky = ctx.createLinearGradient(0, 0, 0, horizon);
    sky.addColorStop(0, '#07050d');
    sky.addColorStop(0.6, '#2a1740');
    sky.addColorStop(1, '#a3262b');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, horizon + 1);

    ctx.fillStyle = '#f5f0ea';
    for (let i = 0; i < 70; i += 1) {
      ctx.globalAlpha = 0.15 + 0.45 * Math.abs(Math.sin(t * 0.5 + i * 1.7));
      ctx.fillRect(noise(i + 500) * w, noise(i + 700) * horizon * 0.65, 1.4, 1.4);
    }
    ctx.globalAlpha = 1;

    const moonY = horizon - radius * 0.62;
    const halo = ctx.createRadialGradient(cx, moonY, radius * 0.6, cx, moonY, radius * (2.5 + breath * 0.25));
    halo.addColorStop(0, 'rgba(255, 96, 60, 0.6)');
    halo.addColorStop(1, 'rgba(215, 25, 32, 0)');
    ctx.fillStyle = halo;
    ctx.fillRect(0, 0, w, horizon);
    const moon = ctx.createLinearGradient(0, moonY - radius, 0, horizon);
    moon.addColorStop(0, '#f3c582');
    moon.addColorStop(0.55, '#f0603a');
    moon.addColorStop(1, '#c21d2c');
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, w, horizon);
    ctx.clip();
    ctx.fillStyle = moon;
    ctx.beginPath();
    ctx.arc(cx, moonY, radius, 0, 7);
    ctx.fill();
    // Thin cloud bands sliding across the moon.
    for (let i = 0; i < 5; i += 1) {
      const y = moonY - radius * 0.35 + i * radius * 0.27;
      ctx.fillStyle = `rgba(40, 14, 38, ${0.28 + i * 0.08})`;
      ctx.beginPath();
      ctx.ellipse(cx + Math.sin(t * 0.09 + i * 2.1) * radius * 0.7, y, radius * (0.9 + i * 0.12), radius * 0.028 * (i + 1), 0, 0, 7);
      ctx.fill();
    }
    ctx.restore();

    const sea = ctx.createLinearGradient(0, horizon, 0, h);
    sea.addColorStop(0, '#3a0d1c');
    sea.addColorStop(0.35, '#120813');
    sea.addColorStop(1, '#050505');
    ctx.fillStyle = sea;
    ctx.fillRect(0, horizon, w, h - horizon);
    for (let i = 0; i < 44; i += 1) {
      const p = (i / 44) ** 1.7;
      const spread = radius * (0.95 + p * 0.9) * (0.45 + 0.55 * Math.abs(Math.sin(t * 0.8 + i * 1.9)));
      ctx.fillStyle = `rgba(255, ${Math.round(120 - p * 70)}, 64, ${0.5 * (1 - p)})`;
      ctx.fillRect(cx - spread + Math.sin(t * 0.6 + i) * 8, horizon + p * (h - horizon) * 0.75, spread * 2, 1 + p * 4);
    }

    // The road sweeps from the bottom of the frame towards the moon, always bending.
    const bend = Math.sin(t * 0.16) * w * 0.1;
    const road = (p, lane) => {
      const near = p ** 2.3;
      const half = 3 + near * Math.max(w * 0.62, h * 0.55);
      return [cx + bend * Math.sin(p * Math.PI) + (w * 0.5 - cx) * near + lane * half, horizon + 2 + near * (h - horizon) * 1.12];
    };
    const steps = Array.from({ length: 25 }, (_, i) => i / 24);
    ctx.fillStyle = 'rgba(9, 6, 10, 0.94)';
    ctx.beginPath();
    steps.forEach((p) => ctx.lineTo(...road(p, -1)));
    [...steps].reverse().forEach((p) => ctx.lineTo(...road(p, 1)));
    ctx.fill();

    for (let i = 0; i < 14; i += 1) {
      const p = fract(i / 14 + t * 0.12);
      const [x1, y1] = road(p, -0.008);
      const [x2, y2] = road(p + 0.028, -0.008);
      ctx.strokeStyle = `rgba(245, 240, 234, ${0.5 * p})`;
      ctx.lineWidth = 0.5 + p * p * 7;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    }

    ctx.globalCompositeOperation = 'lighter';
    ctx.lineCap = 'round';
    for (const trail of TRAILS) {
      const run = fract(trail.z + t * trail.speed);
      const head = trail.away ? 1.25 - run * 1.25 : run * 1.25;
      const color = trail.away ? '255, 40, 44' : '255, 196, 120';
      const at = (p) => {
        const [x, y] = road(p, trail.away ? trail.lane : -trail.lane);
        return [x, y - trail.height * p * p * h];
      };
      const parts = 7;
      for (let k = 0; k < parts; k += 1) {
        const a = head + (trail.away ? 1 : -1) * trail.length * (k / parts);
        const b = head + (trail.away ? 1 : -1) * trail.length * ((k + 1) / parts);
        if (a < 0.02 || b < 0.02) continue;
        const tail = 1 - k / parts;
        ctx.beginPath();
        ctx.moveTo(...at(a));
        ctx.lineTo(...at(b));
        ctx.strokeStyle = `rgba(${color}, ${0.16 * tail})`;
        ctx.lineWidth = 3 + a * a * 15;
        ctx.stroke();
        ctx.strokeStyle = `rgba(${color}, ${0.8 * tail})`;
        ctx.lineWidth = 0.7 + a * a * 3;
        ctx.stroke();
      }
    }
    ctx.globalCompositeOperation = 'source-over';
  });

  return <canvas ref={ref} className="absolute inset-0 size-full" />;
}

export const scenes = { 'neon-street': NeonStreet, 'coast-road': CoastRoad };
