// Draws moths. A moth is a small list of numbers (its genome); every wing pattern is laid out
// on the wing's own grid: s runs from the body to the outer edge, t from the front edge to the back.
import { rng } from './rng.js?v=5f2a0fb';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const hsl = (h, s, l) => `hsl(${h} ${clamp(s, 0, 100)}% ${clamp(l, 0, 100)}%)`;

// Two groups of four look-alikes. Inside a group, only the pattern tells them apart.
const PINK = { base: [342, 68, 66], under: [345, 62, 76], band: [66, 44, 34], light: [40, 80, 90], dark: [72, 42, 16], eye: [48, 90, 62] };
const GOLD = { base: [38, 72, 60], under: [28, 66, 70], band: [18, 52, 30], light: [48, 90, 92], dark: [12, 45, 17], eye: [190, 40, 62] };
export const SPECIES = [
  { group: 0, name: 'Pell', col: PINK, bands: [0.52, 0.78], eye: ['fore', 0.62, 0.42], scallop: 0.0, apex: 0.10, dots: 0 },
  { group: 0, name: 'Orsa', col: PINK, bands: [0.40, 0.62, 0.84], eye: null, scallop: 0.0, apex: 0.10, dots: 5 },
  { group: 0, name: 'Tiko', col: PINK, bands: [0.52, 0.78], eye: ['hind', 0.60, 0.45], scallop: 0.055, apex: 0.02, dots: 0 },
  { group: 0, name: 'Nim', col: PINK, bands: [0.66], eye: ['fore', 0.40, 0.40], scallop: 0.055, apex: 0.02, dots: 5 },
  { group: 1, name: 'Dray', col: GOLD, bands: [0.36, 0.82], eye: ['hind', 0.58, 0.45], scallop: 0.0, apex: 0.12, dots: 0 },
  { group: 1, name: 'Suma', col: GOLD, bands: [0.36, 0.60, 0.82], eye: null, scallop: 0.055, apex: 0.03, dots: 0 },
  { group: 1, name: 'Vex', col: GOLD, bands: [0.60], eye: ['fore', 0.66, 0.42], scallop: 0.0, apex: 0.12, dots: 5 },
  { group: 1, name: 'Lune', col: GOLD, bands: [0.36, 0.82], eye: ['fore', 0.58, 0.40], scallop: 0.055, apex: 0.03, dots: 5 },
];

// One individual of a species: same pattern, its own shade, size, tilt and wobble.
export function individual(kind, seed) {
  const r = rng(seed * 7919 + 13), s = SPECIES[kind];
  const hue = r.normal(0, 9), light = r.normal(0, 5);
  const shift = c => [c[0] + hue, c[1] + r.normal(0, 4), c[2] + light];
  return {
    seed, kind, size: clamp(r.normal(1, 0.07), 0.86, 1.14), tilt: r.normal(0, 0.09),
    col: { base: shift(s.col.base), under: shift(s.col.under), band: shift(s.col.band), light: s.col.light, dark: s.col.dark, eye: s.col.eye },
    bands: s.bands.map(b => ({ s: b + r.normal(0, 0.018), w: 0.055 + r.normal(0, 0.008), wave: r.range(0.008, 0.022), f: r.range(1.2, 2.4), p: r.range(0, 6) })),
    eye: s.eye && [s.eye[0], s.eye[1] + r.normal(0, 0.02), s.eye[2] + r.normal(0, 0.025), 0.115 + r.normal(0, 0.008)],
    scallop: s.scallop, apex: s.apex + r.normal(0, 0.012), dots: s.dots, long: r.normal(1, 0.025),
  };
}

// Any moth at all, for the crowd. tone: 'pink' (new way), 'olive' (usual way) or 'pale'.
export function wild(seed, tone = 'pink') {
  const r = rng(seed * 104729 + 7);
  const tones = {
    pink: { base: [338 + r.normal(0, 9), 66, 58 + r.normal(0, 6)], under: [344, 66, 74], band: [330, 45, 28], light: [40, 80, 92], dark: [330, 40, 16], eye: [48, 90, 66] },
    olive: { base: [62 + r.normal(0, 7), 42, 38 + r.normal(0, 5)], under: [58, 40, 54], band: [68, 45, 18], light: [54, 60, 82], dark: [72, 45, 12], eye: [40, 80, 66] },
    pale: { base: [34 + r.normal(0, 8), 26, 70 + r.normal(0, 5)], under: [30, 26, 78], band: [24, 22, 42], light: [40, 60, 94], dark: [24, 24, 24], eye: [345, 60, 62] },
    you: { base: [46, 96, 60], under: [44, 98, 74], band: [338, 72, 44], light: [50, 90, 94], dark: [330, 40, 18], eye: [338, 80, 56] },
  };
  const n = 1 + r.int(3);
  return {
    seed, size: r.range(0.9, 1.1), tilt: r.normal(0, 0.12), col: tones[tone],
    bands: Array.from({ length: n }, (_, i) => ({ s: 0.4 + (i + 0.5) * 0.5 / n, w: r.range(0.045, 0.08), wave: r.range(0.008, 0.03), f: r.range(1, 3), p: r.range(0, 6) })),
    eye: r.chance(0.6) ? [r.pick(['fore', 'hind']), r.range(0.45, 0.65), 0.43, r.range(0.09, 0.14)] : null,
    scallop: r.chance(0.5) ? 0.05 : 0, apex: r.range(0, 0.14), dots: r.chance(0.4) ? 5 : 0, long: r.normal(1, 0.05),
  };
}

function wing(kind, g) {
  const L = g.long;
  const w = kind === 'fore'
    ? { B: [0.02, -0.12], A: [0.98 * L, -0.60 - g.apex], O: [1.04 * L, -0.06], T: [0.60, 0.20], front: 0.11, back: 0.0, n: 6 }
    : { B: [0.0, -0.02], A: [0.76 * L, 0.10], O: [0.92 * L, 0.66], T: [0.20, 0.74], front: 0.03, back: 0.05, n: 5 };
  const nx = -(w.A[1] - w.B[1]), ny = w.A[0] - w.B[0], nl = Math.hypot(nx, ny);
  return (s, t) => {
    const u = 1 - t;
    let x = u * u * w.A[0] + 2 * u * t * w.O[0] + t * t * w.T[0], y = u * u * w.A[1] + 2 * u * t * w.O[1] + t * t * w.T[1];
    const k = s * (1 + g.scallop * (Math.cos(t * w.n * 6.283) - 1) * 0.5 * s ** 8);
    x = w.B[0] + (x - w.B[0]) * k; y = w.B[1] + (y - w.B[1]) * k;
    const bend = Math.sin(Math.PI * Math.min(1, s)), out = bend * w.front * u ** 3, back = bend * w.back * t ** 3;
    return [x - nx / nl * out - back, y - ny / nl * out + back];
  };
}

function strip(ctx, P, lo, hi, fill, t0 = 0, t1 = 1) {
  const N = 40, K = 10; ctx.beginPath();
  const go = (s, t, first) => { const [x, y] = P(s, t); first ? ctx.moveTo(x, y) : ctx.lineTo(x, y); };
  for (let i = 0; i <= N; i++) { const t = t0 + (t1 - t0) * i / N; go(hi(t), t, !i); }
  for (let i = 1; i < K; i++) go(hi(t1) + (lo(t1) - hi(t1)) * i / K, t1);
  for (let i = N; i >= 0; i--) { const t = t0 + (t1 - t0) * i / N; go(lo(t), t); }
  for (let i = 1; i < K; i++) go(lo(t0) + (hi(t0) - lo(t0)) * i / K, t0);
  ctx.closePath(); ctx.fillStyle = fill; ctx.fill();
}

function paintWing(ctx, kind, g, detail) {
  const P = wing(kind, g), c = g.col, main = kind === 'fore' ? c.base : c.under, r = rng(g.seed + (kind === 'fore' ? 5 : 9));
  const at = v => () => v, D = (a, dl, ds = 0) => hsl(a[0], a[1] + ds, a[2] + dl);
  strip(ctx, P, at(0), at(1), hsl(...main));
  strip(ctx, P, at(0), t => 0.30 + 0.05 * Math.sin(t * 5 + g.seed), D(main, -11, -4));
  strip(ctx, P, t => 0.90 + 0.012 * Math.sin(t * 9), at(1), D(c.band, 4));
  if (kind === 'fore' && detail) strip(ctx, P, at(0), at(1), D(main, -9), 0, 0.045);
  for (const b of g.bands) {
    if (kind === 'hind' && b.s < 0.5) continue;
    const mid = t => b.s + b.wave * Math.sin(t * b.f * 6.283 + b.p) + (kind === 'fore' ? 0.05 * (t - 0.5) : 0);
    strip(ctx, P, t => mid(t) - b.w * 0.5, t => mid(t) + b.w * 0.5, hsl(...c.band));
    if (detail) strip(ctx, P, t => mid(t) + b.w * 0.5, t => mid(t) + b.w * 0.5 + 0.016, hsl(...c.light));
  }
  if (detail) {
    // scale dust: short strokes along the wing, which makes it read as powder instead of plastic
    ctx.lineCap = 'round';
    for (let i = 0; i < detail; i++) {
      const s = 0.06 + 0.9 * Math.sqrt(r.next()), t = r.range(0.01, 0.99), [x, y] = P(s, t), [x2, y2] = P(s + 0.03, t);
      ctx.strokeStyle = r.chance(0.5) ? hsl(main[0], main[1], main[2] + r.range(4, 13)) : D(main, -r.range(5, 15));
      ctx.globalAlpha = 0.42; ctx.lineWidth = r.range(0.004, 0.009);
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x2, y2); ctx.stroke();
    }
    ctx.globalAlpha = 0.28; ctx.lineWidth = 0.006; ctx.strokeStyle = hsl(...c.dark);
    for (let i = 1; i < 7; i++) { ctx.beginPath(); for (let k = 0; k <= 12; k++) { const [x, y] = P(0.12 + 0.86 * k / 12, i / 7 + 0.05 * (1 - k / 12)); k ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); }
    ctx.globalAlpha = 1;
  }
  if (g.dots && kind === 'fore') for (let i = 0; i < g.dots; i++) { const [x, y] = P(0.945, 0.14 + 0.72 * i / (g.dots - 1)); disc(ctx, x, y, 0.026, hsl(...c.light)); }
  if (g.eye && g.eye[0] === kind) {
    const [x, y] = P(g.eye[1], g.eye[2]), R = g.eye[3];
    disc(ctx, x, y, R, hsl(...c.dark)); disc(ctx, x, y, R * 0.76, hsl(...c.light)); disc(ctx, x, y, R * 0.56, hsl(...c.eye)); disc(ctx, x, y, R * 0.32, hsl(...c.dark));
    if (detail) disc(ctx, x - R * 0.1, y - R * 0.12, R * 0.09, '#fff');
  }
}
const disc = (ctx, x, y, r, f) => { ctx.fillStyle = f; ctx.beginPath(); ctx.arc(x, y, r, 0, 6.2832); ctx.fill(); };

function paintBody(ctx, g, detail) {
  const c = g.col, r = rng(g.seed + 21);
  ctx.strokeStyle = hsl(...c.dark); ctx.lineCap = 'round';
  for (const m of [-1, 1]) {
    const q = t => { const u = 1 - t; return [m * (u * u * 0.03 + 2 * u * t * 0.10 + t * t * 0.34), u * u * -0.27 + 2 * u * t * -0.52 + t * t * -0.60]; };
    ctx.lineWidth = detail ? 0.014 : 0.03; ctx.beginPath();
    for (let k = 0; k <= 12; k++) { const [x, y] = q(k / 12); k ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke();
    if (detail) { ctx.lineWidth = 0.007; for (let k = 2; k < 22; k++) { const [x, y] = q(k / 22), l = 0.055 * Math.sin(Math.PI * k / 23); ctx.beginPath(); ctx.moveTo(x - m * l * 0.3, y - l); ctx.lineTo(x, y); ctx.lineTo(x + m * l * 0.5, y + l * 0.8); ctx.stroke(); } }
  }
  ctx.fillStyle = hsl(c.under[0], c.under[1] - 10, c.under[2] - 4);
  ctx.beginPath(); ctx.moveTo(-0.085, 0.02); ctx.bezierCurveTo(-0.12, 0.28, -0.05, 0.52, 0, 0.60); ctx.bezierCurveTo(0.05, 0.52, 0.12, 0.28, 0.085, 0.02); ctx.fill();
  if (detail) for (let i = 0; i < 5; i++) { const y = 0.12 + i * 0.09, w = 0.092 - i * 0.013; ctx.strokeStyle = hsl(...c.band); ctx.lineWidth = 0.024; ctx.beginPath(); ctx.moveTo(-w, y); ctx.quadraticCurveTo(0, y + 0.035, w, y); ctx.stroke(); }
  ctx.fillStyle = hsl(c.base[0], c.base[1] - 14, c.base[2] - 16);
  ctx.beginPath(); ctx.ellipse(0, -0.08, 0.115, 0.17, 0, 0, 6.2832); ctx.fill();
  if (detail) for (let i = 0; i < 150; i++) {
    const a = r.range(0, 6.283), d = Math.sqrt(r.next()), x = Math.cos(a) * d * 0.115, y = -0.08 + Math.sin(a) * d * 0.17;
    ctx.strokeStyle = hsl(c.base[0], c.base[1] - 12, c.base[2] + r.range(-26, 14)); ctx.lineWidth = 0.009;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x * 1.22, y + (y + 0.08) * 0.2 + 0.03); ctx.stroke();
  }
  disc(ctx, 0, -0.26, 0.062, hsl(c.base[0], c.base[1] - 14, c.base[2] - 22));
  if (detail) { disc(ctx, -0.05, -0.275, 0.022, hsl(...c.dark)); disc(ctx, 0.05, -0.275, 0.022, hsl(...c.dark)); }
}

// Paint one moth centred on 0,0 with a half-span of R pixels. flap: 1 is flat, 0 is wings closed.
export function paint(ctx, g, R, { flap = 1, detail = 0 } = {}) {
  ctx.save(); ctx.rotate(g.tilt); ctx.scale(R * g.size, R * g.size);
  for (const m of [-1, 1]) { ctx.save(); ctx.scale(m * flap, 1); paintWing(ctx, 'hind', g, detail); paintWing(ctx, 'fore', g, detail); ctx.restore(); }
  paintBody(ctx, g, detail);
  ctx.restore();
}

// Only the edge of a moth, dashed: one that is missing.
export function outline(ctx, g, R) {
  ctx.save(); ctx.rotate(g.tilt); ctx.scale(R, R); ctx.lineWidth = 4.5 / R; ctx.lineCap = 'round'; ctx.setLineDash([9 / R, 11 / R]);
  for (const m of [-1, 1]) for (const kind of ['hind', 'fore']) { const P = wing(kind, g); ctx.beginPath(); for (let k = 0; k <= 60; k++) { const [x, y] = k <= 15 ? P(k / 15, 0) : k <= 45 ? P(1, (k - 15) / 30) : P((60 - k) / 15, 1); k ? ctx.lineTo(x * m, y) : ctx.moveTo(x * m, y); } ctx.stroke(); }
  ctx.restore();
}

// Ready-made pictures for the crowd: wings and body apart, so wings can beat without redrawing.
export function sprite(g, R, detail = 0) {
  const mk = () => { const c = document.createElement('canvas'); c.width = c.height = Math.ceil(R * 2.5); const x = c.getContext('2d'); x.translate(c.width / 2, c.height / 2); x.scale(R * g.size, R * g.size); return [c, x]; };
  const [wings, a] = mk(), [body, b] = mk();
  for (const m of [-1, 1]) { a.save(); a.scale(m, 1); paintWing(a, 'hind', g, detail); paintWing(a, 'fore', g, detail); a.restore(); }
  paintBody(b, g, detail);
  return { wings, body, R, tilt: g.tilt };
}
