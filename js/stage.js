// The picture: a dusk sky, two poles, a hung sheet, a lamp on a cord, and moths that fly to where they are told.
import { sprite, wild } from './moth.js?v=5f2a0fb';
import { rng } from './rng.js?v=5f2a0fb';

export const calm = matchMedia('(prefers-reduced-motion: reduce)');
const R = 30, SPRITES = {};
function look(tone, i) { // a small stock of ready-made moths for each colour
  const key = tone + i; return SPRITES[key] || (SPRITES[key] = sprite(wild(i * 17 + 3, tone), R, 60));
}

// Moths are drawn once each. Doing it in spare moments means none has to be drawn in mid-flight.
export function warm(more = []) {
  const jobs = [...more]; for (const tone of ['olive', 'pink', 'pale', 'you']) for (let i = 0; i < 9; i++) jobs.push(() => look(tone, i));
  const idle = window.requestIdleCallback || (f => setTimeout(() => f({ timeRemaining: () => 6 }), 60));
  const go = t => { do jobs.shift()(); while (jobs.length && t.timeRemaining() > 8); if (jobs.length) idle(go); }; idle(go);
}

export class Stage {
  constructor(canvas, frame, { sky, far, near, front, lamp = true, cord = false, lit = 1, onPull } = {}) {
    Object.assign(this, { canvas, frame, sky, far, near, front, lamp, cord, onPull });
    this.x = canvas.getContext('2d', { alpha: false }); // still things: sky, sheet, and moths that have landed
    this.air = document.createElement('canvas'); this.air.setAttribute('aria-hidden', 'true'); this.air.dataset.busy = ''; canvas.after(this.air); this.y = this.air.getContext('2d'); this.wet = []; this.dull = true; // moving things only
    this.moths = []; this.down = []; this.strings = []; this.box = null; this.vel = [0, 0, 0, 0];
    this.ink = null; this.lit = lit; this.glow = lit; this.wind = 0; this.r = rng(9); this.pointer = null; this.seen = false; this.raf = 0;
    this.knob = { x: 0, y: 0, vx: 0, vy: 0, held: false };
    new ResizeObserver(() => { this.size(); this.wake(); }).observe(canvas);
    new ResizeObserver(() => this.wake()).observe(frame);
    new IntersectionObserver(e => { this.seen = e.at(-1).isIntersecting; if (this.seen) this.wake(); }).observe(canvas);
    const host = canvas.parentElement;
    host.addEventListener('pointermove', e => { const b = canvas.getBoundingClientRect(); this.pointer = { x: e.clientX - b.left, y: e.clientY - b.top }; if (this.knob.held) this.wake(); this.scare(); });
    host.addEventListener('pointerleave', () => { this.pointer = null; });
    this.size();
    setInterval(() => { if (this.seen && !document.hidden && this.moths.length && !calm.matches) { const m = this.r.pick(this.moths); if (m.home) { m.beat = 1; this.wake(); } } }, 700);
  }
  size() {
    const b = this.canvas.getBoundingClientRect(); this.w = b.width; this.h = b.height; this.d = Math.min(2, devicePixelRatio || 1);
    this.canvas.width = Math.round(b.width * this.d); this.canvas.height = Math.round(b.height * this.d); this.air.width = this.canvas.width; this.air.height = this.canvas.height; this.wet = []; this.back = null; this.dull = true;
  }
  get under() { return this.ink; } set under(f) { this.ink = f; this.repaint(); } // painted between the sheet and the moths
  repaint() { this.dull = this.dull || 'ink'; this.wake(); } // call when `under` has something new to show
  wake() { if (!this.raf) { this.last = 0; this.raf = requestAnimationFrame(t => this.tick(t)); } }
  want() { const a = this.canvas.getBoundingClientRect(), b = this.frame.getBoundingClientRect(); return [b.left - a.left, b.top - a.top, b.width, b.height]; }

  // Send a moth somewhere. u, v are fractions of the sheet. Returns the moth, so it can be sent on later.
  send({ u, v, tone = 'pink', size = 13, delay = 0, from = null, pic = null, data = null, z = 0 }) {
    const [sx, sy, sw, sh] = this.box || this.want(), a = this.r.range(0, 6.283);
    const start = from || [sx + sw / 2 + Math.cos(a) * this.w * 0.7, sy + sh * 0.3 + Math.sin(a) * this.h * 0.6 - 60];
    const m = { u, v, size, tone, data, z, pic: pic || look(tone, this.r.int(9)), x: start[0], y: start[1], vx: 0, vy: 0, wait: delay, p: this.r.range(0, 6), beat: 0, home: false, turn: this.r.normal(0, 0.12), a: 0 };
    if (calm.matches) { m.x = sx + u * sw; m.y = sy + v * sh; m.wait = 0; m.home = true; }
    this.moths.push(m); this.moths.sort((p, q) => p.z - q.z); this.wake(); return m;
  }
  move(m, u, v, delay = 0) { m.u = u; m.v = v; m.wait = delay; m.home = false; if (calm.matches) { const [sx, sy, sw, sh] = this.box || this.want(); m.x = sx + u * sw; m.y = sy + v * sh; m.home = true; } this.wake(); }
  leave(m, delay = 0) { m.leaving = true; m.home = false; m.wait = delay; const a = this.r.range(-2.8, -0.35); m.off = [Math.cos(a) * this.w, Math.sin(a) * this.h - 200]; if (calm.matches) this.moths = this.moths.filter(k => k !== m); this.wake(); }
  clear(now = false) { if (now) this.moths = []; else for (const m of this.moths) this.leave(m, this.r.range(0, 0.25)); this.strings = []; this.wake(); }
  get settled() { return this.moths.every(m => m.home || m.leaving); }

  // A stretched string across part of the sheet, that drops into place with weight.
  string(key, u0, u1, v, colour, say = '') {
    let s = this.strings.find(k => k.key === key);
    if (!s) { s = { key, v: 0.02, vel: 0 }; this.strings.push(s); }
    Object.assign(s, { u0, u1, to: v, colour, say }); if (calm.matches) s.v = v; this.wake(); return s;
  }
  cut(key) { this.strings = this.strings.filter(s => s.key !== key); this.wake(); }

  scare() {
    if (!this.pointer || calm.matches) return;
    for (const m of this.moths) if (m.home && !m.still) { const dx = m.x - this.pointer.x, dy = m.y - this.pointer.y, d = Math.hypot(dx, dy); if (d < 34) { m.home = false; m.vx += dx / (d + 1) * 420; m.vy += dy / (d + 1) * 420 - 160; this.wake(); } }
  }
  tick(t) {
    this.raf = 0; const gone = Math.min(0.12, this.last ? (t - this.last) / 1000 : 0.016), parts = Math.ceil(gone / 0.02); this.last = t; this.time = t / 1000;
    let busy = false; for (let i = 0; i < parts; i++) busy = this.step(gone / parts); this.draw(); // small steps, so a slow phone keeps real time
    if (busy && this.seen !== false) this.raf = requestAnimationFrame(n => this.tick(n));
  }
  step(dt) {
    let busy = false; const want = this.want();
    if (!this.box || calm.matches) { if (String(this.box) !== String(want)) this.dull = true; this.box = want; }
    else for (let i = 0; i < 4; i++) { const f = (want[i] - this.box[i]) * 120 - this.vel[i] * 17; this.vel[i] += f * dt; this.box[i] += this.vel[i] * dt; if (Math.abs(want[i] - this.box[i]) > 0.3 || Math.abs(this.vel[i]) > 2) busy = this.dull = true; else this.box[i] = want[i]; }
    if (this.lit !== this.glow) { // a lamp catches, dips and holds
      this.warm = (this.warm || 0) + dt; const step = calm.matches || this.warm > 0.3 ? this.lit : this.warm > 0.19 ? 0.4 : this.warm > 0.05 ? 0.8 : 0; if (step !== this.glow) { this.glow = step; this.dull = true; } busy = true;
    }
    const [sx, sy, sw, sh] = this.box;
    for (const m of this.moths) {
      if (m.beat > 0) { m.beat = Math.max(0, m.beat - dt * 2.2); busy = true; }
      if (m.home) { m.x = sx + m.u * sw; m.y = sy + m.v * sh; continue; }
      busy = true; if ((m.wait -= dt) > 0) continue;
      m.a = Math.min(1, m.a + dt * 5);
      const gx = m.leaving ? sx + m.off[0] : sx + m.u * sw, gy = m.leaving ? sy + m.off[1] : sy + m.v * sh;
      const dx = gx - m.x, dy = gy - m.y, d = Math.hypot(dx, dy) || 1, rush = m.rush || 1, speed = Math.min(m.leaving ? 1100 : 900, d * 4.2 + 26) * rush, q = this.time * 9 + m.p * 9;
      const wob = Math.min(1, d / 120) * 460;
      m.vx += ((dx / d * speed - m.vx) * 6 * rush + Math.sin(q * 1.3) * wob) * dt; m.vy += ((dy / d * speed - m.vy) * 6 * rush + Math.cos(q * 1.7) * wob) * dt;
      m.x += m.vx * dt; m.y += m.vy * dt;
      if (!m.leaving && d < 2.2 * rush) { m.home = true; m.vx = m.vy = 0; m.beat = 0.6; if (m.onLand) m.onLand(m); }
    }
    this.moths = this.moths.filter(m => !m.leaving || (m.x > -80 - m.size && m.x < this.w + 80 + m.size && m.y > -80 - m.size && m.wait > -4));
    for (const s of this.strings) { s.vel += ((s.to - s.v) * 160 - s.vel * 11) * dt; s.v += s.vel * dt; if (Math.abs(s.to - s.v) > 0.0008 || Math.abs(s.vel) > 0.004) busy = true; else { s.v = s.to; s.vel = 0; } }
    if (this.cord) { // the cord: a weight on a spring
      const k = this.knob, [hx, hy] = this.hook(), rx = hx, ry = hy + this.len();
      if (k.held && this.pointer) { k.x += (this.pointer.x - k.x) * Math.min(1, dt * 22); k.y += (Math.max(hy + 20, this.pointer.y) - k.y) * Math.min(1, dt * 22); busy = true; const pull = k.y - ry; if (pull > 46 && !k.done) { k.done = true; k.held = false; this.onPull && this.onPull(); } }
      else { if (!k.x) { k.x = rx; k.y = ry; } const fx = (rx - k.x) * 60 - k.vx * 3.2, fy = (ry - k.y) * 260 - k.vy * 9; k.vx += fx * dt; k.vy += fy * dt; k.x += k.vx * dt; k.y += k.vy * dt; if (Math.abs(rx - k.x) > 0.3 || Math.abs(ry - k.y) > 0.3 || Math.hypot(k.vx, k.vy) > 3) busy = true; else { k.x = rx; k.y = ry; } }
    }
    return busy;
  }
  hook() { const [sx, sy, sw] = this.box || this.want(); return [sx + sw * 0.5, sy - 14]; }
  len() { return this.knob.done ? 34 : Math.min(150, (this.box || this.want())[3] * 0.36); }

  scene() { // sky, hills and poles do not move, so they are painted once
    const c = document.createElement('canvas'); c.width = this.canvas.width; c.height = this.canvas.height; const x = c.getContext('2d'), { w, h } = this; x.scale(this.d, this.d);
    x.fillStyle = this.sky; x.fillRect(0, 0, w, h);
    const hill = (y, amp, f, p, col) => { x.fillStyle = col; x.beginPath(); x.moveTo(0, h); for (let i = 0; i <= w + 12; i += 12) x.lineTo(i, h * y + Math.sin(i / w * f + p) * amp + Math.sin(i / w * f * 2.7 + p * 2) * amp * 0.3); x.lineTo(w, h); x.fill(); };
    hill(0.70, h * 0.045, 5, 0.4, this.far); hill(0.80, h * 0.03, 4, 2.6, this.near); hill(0.90, h * 0.018, 3, 4.4, this.front);
    const r = rng(4); x.strokeStyle = this.front; x.lineCap = 'round';
    for (let i = 0; i < w / 7; i++) { const gx = r.range(0, w), gy = h * 0.90 + Math.sin(gx / w * 3 + 4.4) * h * 0.018 + 4, l = r.range(10, 34); x.lineWidth = r.range(1.4, 3); x.beginPath(); x.moveTo(gx, gy + 4); x.quadraticCurveTo(gx + r.range(-3, 3), gy - l * 0.6, gx + r.range(-12, 12), gy - l); x.stroke(); }
    return c;
  }
  still(m) { return m.home && !(m.beat > 0); }
  draw() {
    const x = this.x, y = this.y;
    // landed moths are painted into the still picture once, and lifted out of it when they move
    if (!this.dull) {
      const now = new Set(this.moths), up = this.moths.filter(m => m.set && !this.still(m)), gone = this.down.filter(m => !now.has(m));
      if (up.length + gone.length > 6) this.dull = 'ink'; else for (const m of up.concat(gone)) this.lift(m);
    }
    if (this.dull) { this.fresh(this.dull); this.dull = false; }
    else for (const m of this.moths) if (!m.set && this.still(m)) { m.set = true; this.moth(x, m); }
    this.down = this.moths.filter(m => m.set);
    // moving things: wipe only where something was
    y.setTransform(1, 0, 0, 1, 0, 0); for (const r of this.wet) y.clearRect(...r); this.wet = [];
    for (const m of this.moths) if (!m.set && !(m.wait > 0 && !m.home && !m.a)) { this.moth(y, m); this.wet.push(this.patch(m, 14)); }
    this.lines(y); if (this.cord && !this.knob.gone) this.drawCord(y);
  }
  fresh(how) { // 'ink': only what is on the sheet changed. true: the light, the size or the sheet itself did
    const x = this.x; if (how === true || !this.base) { this.base = this.base || document.createElement('canvas'); this.ground(this.base); }
    x.setTransform(1, 0, 0, 1, 0, 0); x.drawImage(this.base, 0, 0); this.write(x);
    for (const m of this.moths) { m.set = this.still(m); if (m.set) this.moth(x, m); }
  }
  write(x) { if (!this.ink) return; const { d } = this; x.save(); x.setTransform(d, 0, 0, d, 0, 0); this.ink(x, ...this.box); x.restore(); }
  patch(m, extra = 2) { const r = (m.size * 1.3 + extra) * this.d, X = (m.x) * this.d, Y = (m.y) * this.d; return [Math.floor(X - r), Math.floor(Y - r), Math.ceil(r * 2), Math.ceil(r * 2)]; }
  lift(m) { // put the bare sheet back where this moth was, then its neighbours
    m.set = false; const [a, b, w, h] = m.at, x = this.x; x.setTransform(1, 0, 0, 1, 0, 0); x.save(); x.beginPath(); x.rect(a, b, w, h); x.clip(); x.drawImage(this.base, a, b, w, h, a, b, w, h); this.write(x);
    for (const o of this.moths) if (o.set && o !== m && o.at[0] < a + w && o.at[0] + o.at[2] > a && o.at[1] < b + h && o.at[1] + o.at[3] > b) this.moth(x, o, true); x.restore();
  }
  moth(x, m, again) {
    const { d } = this, k = m.size / (m.pic.R || R), fly = !m.home, flap = fly ? 0.5 + 0.5 * Math.abs(Math.sin(this.time * 17 + m.p * 7)) : 1 - 0.55 * Math.sin(m.beat * Math.PI * 2) ** 2 * (m.beat > 0 ? 1 : 0);
    const turn = fly ? Math.max(-0.5, Math.min(0.5, m.vx * 0.0011)) + m.turn : m.turn, c = Math.cos(turn) * k * d, s = Math.sin(turn) * k * d, W = m.pic.wings.width / 2; if (!again) m.at = this.patch(m);
    if (fly) { x.globalAlpha = 0.12; x.setTransform(c * flap, s * flap, -s, c, (m.x + 7) * d, (m.y + 12) * d); x.drawImage(m.pic.wings, -W, -W); x.globalAlpha = 1; }
    x.setTransform(c * flap, s * flap, -s, c, m.x * d, m.y * d); x.drawImage(m.pic.wings, -W, -W);
    x.setTransform(c, s, -s, c, m.x * d, m.y * d); x.drawImage(m.pic.body, -W, -W);
  }
  ground(canvas) { // sky, poles, sheet, lamp and whatever is written on the sheet
    if (canvas.width !== this.canvas.width || canvas.height !== this.canvas.height) { canvas.width = this.canvas.width; canvas.height = this.canvas.height; }
    const x = canvas.getContext('2d'), { h, d } = this, [sx, sy, sw, sh] = this.box, g = this.glow;
    x.setTransform(1, 0, 0, 1, 0, 0); if (!this.back) this.back = this.scene(); x.drawImage(this.back, 0, 0); x.setTransform(d, 0, 0, d, 0, 0);
    // poles and line
    x.strokeStyle = this.front; x.lineCap = 'round'; x.lineWidth = 9; const px = Math.min(26, sx * 0.6), base = Math.max(h * 0.92, sy + sh + 20);
    for (const e of [sx - px, sx + sw + px]) { x.beginPath(); x.moveTo(e, sy - 26); x.lineTo(e + (e < sx ? -5 : 5), base); x.stroke(); }
    x.lineWidth = 2.5; x.beginPath(); x.moveTo(sx - px, sy - 18); x.quadraticCurveTo(sx + sw / 2, sy + 2, sx + sw + px, sy - 18); x.stroke();
    // the sheet
    const hem = 7; x.beginPath(); x.moveTo(sx, sy - 9); x.quadraticCurveTo(sx + sw / 2, sy + 5, sx + sw, sy - 9); x.quadraticCurveTo(sx + sw - 5, sy + sh / 2, sx + sw + 2, sy + sh);
    for (let i = 6; i >= 0; i--) x.quadraticCurveTo(sx + sw * (i + 0.5) / 7, sy + sh + (i % 2 ? hem : -hem * 0.4) + hem, sx + sw * i / 7, sy + sh); x.quadraticCurveTo(sx + 5, sy + sh / 2, sx, sy - 9); x.closePath();
    x.fillStyle = g > 0.5 ? '#fff8ef' : '#e9b9bd'; x.save(); x.fillStyle = mix([214, 128, 146], [255, 248, 239], g); x.fill(); x.clip();
    if (g > 0.02) { const G = x.createRadialGradient(sx + sw / 2, sy + 10, 10, sx + sw / 2, sy + 10, Math.max(sw, sh) * 0.72); G.addColorStop(0, `rgba(255,222,120,${0.85 * g})`); G.addColorStop(0.45, `rgba(255,234,170,${0.4 * g})`); G.addColorStop(1, 'rgba(255,240,210,0)'); x.fillStyle = G; x.fillRect(sx - 9, sy - 12, sw + 18, sh + 30); }
    x.strokeStyle = 'rgba(120,60,40,.055)'; x.lineWidth = sw * 0.018; for (const f of [0.12, 0.31, 0.7, 0.9]) { x.beginPath(); x.moveTo(sx + sw * f, sy - 10); x.quadraticCurveTo(sx + sw * (f + 0.02), sy + sh / 2, sx + sw * (f - 0.012), sy + sh + 10); x.stroke(); }
    x.restore();
    for (const f of [0.03, 0.34, 0.66, 0.97]) { const y = sy - 9 + 14 * 2 * f * (1 - f) * 1; x.fillStyle = this.far; x.fillRect(sx + sw * f - 3.5, y - 9, 7, 20); }
    x.setTransform(d, 0, 0, d, 0, 0); if (this.lamp) this.drawLamp(x, g);
  }
  lines(x) {
    if (!this.strings.length) return; const { d } = this, [sx, sy, sw, sh] = this.box; x.setTransform(d, 0, 0, d, 0, 0); x.lineCap = x.lineJoin = 'round'; x.textBaseline = 'alphabetic'; x.font = `700 ${Math.max(15, Math.min(24, sw * 0.036))}px "Anek Latin", sans-serif`;
    for (const s of this.strings) {
      const a = sx + s.u0 * sw, b = sx + s.u1 * sw, y = sy + s.v * sh, sag = Math.max(-26, Math.min(26, s.vel * 30)); x.strokeStyle = s.colour; x.lineWidth = 3.5; x.beginPath(); x.moveTo(a, y); x.quadraticCurveTo((a + b) / 2, y - sag, b, y); x.stroke();
      if (s.say) { x.fillStyle = s.colour; const left = s.u0 < 0.45; x.textAlign = left ? 'left' : 'right'; x.lineWidth = 5; x.strokeStyle = '#fff6e6'; x.strokeText(s.say, left ? a : b, y - 8); x.fillText(s.say, left ? a : b, y - 8); }
      this.wet.push([Math.floor((a - 6) * d), Math.floor((y - 40) * d), Math.ceil((b - a + 12) * d), Math.ceil(72 * d)]);
    }
  }
  drawLamp(x, g) {
    const [hx, hy] = this.hook(), S = Math.min(1, this.w / 700 + 0.35); x.save(); x.translate(hx, hy);
    if (g > 0.02) { const G = x.createRadialGradient(0, 6, 4, 0, 6, 120 * S); G.addColorStop(0, `rgba(255,236,150,${0.95 * g})`); G.addColorStop(1, 'rgba(255,226,130,0)'); x.fillStyle = G; x.beginPath(); x.arc(0, 6, 120 * S, 0, 6.3); x.fill(); }
    x.scale(S, S); x.fillStyle = mix([120, 60, 70], [255, 242, 180], g); x.beginPath(); x.arc(0, 8, 15, 0, 6.3); x.fill();
    x.fillStyle = this.front; x.beginPath(); x.moveTo(-34, 4); x.quadraticCurveTo(-26, -26, -9, -30); x.lineTo(9, -30); x.quadraticCurveTo(26, -26, 34, 4); x.closePath(); x.fill(); x.restore();
  }
  drawCord(x) {
    const [hx, hy] = this.hook(), S = Math.min(1, this.w / 700 + 0.35), { d } = this; x.setTransform(d, 0, 0, d, 0, 0); x.lineCap = 'round';
        const k = this.knob, sx = hx + 16 * S; x.strokeStyle = this.front; x.lineWidth = 3; x.beginPath(); x.moveTo(sx, hy); x.quadraticCurveTo((sx + k.x) / 2 + k.vx * 0.02, (hy + k.y) / 2, k.x, k.y); x.stroke(); x.fillStyle = '#c4123f'; x.beginPath(); x.ellipse(k.x, k.y + 13, 13, 17, 0, 0, 6.3); x.fill();
    const l = Math.min(hx, k.x) - 60, t = hy - 10; this.wet.push([Math.floor(l * d), Math.floor(t * d), Math.ceil((Math.abs(hx - k.x) + 130) * d), Math.ceil((Math.abs(k.y - t) + 60) * d)]);
  }
}
const mix = (a, b, t) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * t)).join(' ')})`;

// Where each of a set of values sits when stacked side by side without overlapping, centred on a column.
export function stack(values, { u, width, size, w, h, lo = 0, hi = 100, top = 0.06, bottom = 0.95 }) {
  const step = size * 1.55 / h, rows = new Map(), dx = size * 2.05 / w, max = Math.max(1, Math.floor(width / dx));
  const at = v => bottom - (v - lo) / (hi - lo) * (bottom - top);
  return values.map(v => {
    let row = Math.round(at(v) / step), tries = 0;
    while ((rows.get(row) || 0) >= max && tries < 12) { tries++; row += tries % 2 ? tries : -tries; }
    const k = rows.get(row) || 0; rows.set(row, k + 1);
    return [u + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * dx, Math.max(0.04, Math.min(0.97, row * step))];
  });
}
