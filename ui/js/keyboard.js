// Klawiatura (do 88 klawiszy) i przewijany piano roll rysowane na canvasie.
import { pc } from './theory.js';

const BLACK = new Set([1, 3, 6, 8, 10]);
const COL = { bg: '#07080d', grid: '#11141c', c: '#1a1e28', white: '#ede7da', white2: '#ddd5c5', black: '#15171d', black2: '#2a2d36', played: '#8fb0ff', pedal: '#5f7bc7', target: '#9fe8c3', demo: '#f0c38e', hint: '#6fbf98', label: '#17181d' };

export class Keys {
  constructor(roll, keys, { onDown, onUp }) {
    this.roll = roll; this.keysEl = keys; this.onDown = onDown; this.onUp = onUp;
    this.rx = roll.getContext('2d'); this.kx = keys.getContext('2d');
    this.pressed = new Set(); this.pedal = new Set(); this.target = new Set(); this.demo = new Set(); this.hint = new Set();
    this.labels = new Map(); this.trail = []; this.full = false; this.lo = 36; this.hi = 96; this.want = [36, 96];
    this.pointers = new Map(); this.dirty = true; this.speed = 55; this.hideTargets = false;
    const ro = new ResizeObserver(() => this.resize()); ro.observe(keys); ro.observe(roll);
    keys.addEventListener('pointerdown', e => this.pdown(e));
    keys.addEventListener('pointerup', e => this.pup(e));
    keys.addEventListener('pointercancel', e => this.pup(e));
    keys.addEventListener('contextmenu', e => e.preventDefault());
    this.resize();
    const loop = () => { this.draw(); requestAnimationFrame(loop); };
    requestAnimationFrame(loop);
  }

  resize() {
    const d = devicePixelRatio || 1;
    for (const [c, x] of [[this.roll, this.rx], [this.keysEl, this.kx]]) {
      const w = c.clientWidth, h = c.clientHeight;
      if (!w || !h) continue;
      c.width = Math.round(w * d); c.height = Math.round(h * d);
      x.setTransform(d, 0, 0, d, 0, 0);
    }
    this.layout(); this.dirty = true;
  }

  // zakres widoku: domyślnie C2–C7; rozszerza się, by objąć cel i grane nuty
  autoRange(extra = []) {
    if (this.full) { this.setRange(21, 108); return; }
    const all = [...extra, ...this.target, ...this.pressed, ...this.demo];
    let lo = 36, hi = 96;
    for (const n of all) { lo = Math.min(lo, n); hi = Math.max(hi, n); }
    // wyrównaj do C / pełnej oktawy
    lo = Math.max(21, lo - pc(lo)); hi = Math.min(108, hi + (pc(hi) ? 12 - pc(hi) : 0));
    if (lo !== this.lo || hi !== this.hi) this.setRange(lo, hi);
  }
  setRange(lo, hi) { this.lo = lo; this.hi = hi; this.layout(); this.dirty = true; }

  layout() {
    const w = this.keysEl.clientWidth, h = this.keysEl.clientHeight;
    let whites = 0;
    for (let n = this.lo; n <= this.hi; n++) if (!BLACK.has(pc(n))) whites++;
    const u = w / whites;
    this.keyW = u;
    const list = [];
    let x = 0;
    for (let n = this.lo; n <= this.hi; n++) {
      const black = BLACK.has(pc(n));
      list.push({ n, black, x: black ? x - u * 0.31 : x, w: black ? u * 0.62 : u, h: black ? h * 0.62 : h });
      if (!black) x += u;
    }
    this.keys = list;
    this.byNote = new Map(list.map(k => [k.n, k]));
    this.order = [...list.filter(k => !k.black), ...list.filter(k => k.black)];
  }

  keyAt(x, y) {
    for (const k of [...this.order].reverse()) if (x >= k.x && x < k.x + k.w && y < k.h) return k;
    return null;
  }

  pdown(e) {
    const r = this.keysEl.getBoundingClientRect();
    const k = this.keyAt(e.clientX - r.left, e.clientY - r.top);
    if (!k) return;
    this.keysEl.setPointerCapture(e.pointerId);
    const rel = (e.clientY - r.top) / k.h;
    const vel = Math.round(45 + 75 * Math.min(1, Math.max(0, rel)));
    this.pointers.set(e.pointerId, k.n);
    this.onDown(k.n, vel);
  }
  pup(e) {
    const n = this.pointers.get(e.pointerId);
    this.pointers.delete(e.pointerId);
    if (n !== undefined) this.onUp(n);
  }

  // ślad w piano rollu
  noteOn(n, kind = 'user') { this.trail.push({ n, kind, t: performance.now(), end: 0 }); this.dirty = true; }
  noteOff(n, kind = 'user') { const it = [...this.trail].reverse().find(e => e.n === n && e.kind === kind && !e.end); if (it) it.end = performance.now(); this.dirty = true; }
  clearTrail() { this.trail = []; this.dirty = true; }

  draw() {
    const now = performance.now();
    const animating = this.trail.some(e => !e.end || now - e.end < 6000);
    if (!this.dirty && !animating) return;
    this.dirty = false;
    this.drawRoll(now);
    this.drawKeys();
  }

  drawRoll(now) {
    const x = this.rx, w = this.roll.clientWidth, h = this.roll.clientHeight;
    x.fillStyle = COL.bg; x.fillRect(0, 0, w, h);
    // siatka sekund
    x.fillStyle = COL.grid;
    for (let i = 1; i < 6; i++) x.fillRect(0, h - ((now / 1000 * this.speed) % this.speed) - i * this.speed, w, 1);
    for (const k of this.keys) {
      if (pc(k.n) === 0 && !k.black) { x.fillStyle = COL.c; x.fillRect(k.x, 0, 1, h); }
      if (this.target.has(k.n) && !this.hideTargets) { x.fillStyle = 'rgba(159,232,195,.10)'; x.fillRect(k.x + 1, 0, k.w - 2, h); }
    }
    const horizon = (h / this.speed) * 1000 + 200;
    this.trail = this.trail.filter(e => !e.end || now - e.end < horizon);
    for (const e of this.trail) {
      const k = this.byNote.get(e.n);
      if (!k) continue;
      const top = h - (now - e.t) / 1000 * this.speed;
      const bot = e.end ? h - (now - e.end) / 1000 * this.speed : h;
      x.fillStyle = e.kind === 'demo' ? COL.demo : this.pedal.has(e.n) && !this.pressed.has(e.n) && !e.end ? COL.pedal : COL.played;
      x.globalAlpha = 0.9;
      const y0 = Math.max(0, top), y1 = Math.min(h, bot);
      if (y1 > y0) { x.beginPath(); x.roundRect(k.x + 1.5, y0, k.w - 3, Math.max(2, y1 - y0), 3); x.fill(); }
      x.globalAlpha = 1;
    }
  }

  drawKeys() {
    const x = this.kx, w = this.keysEl.clientWidth, h = this.keysEl.clientHeight;
    x.fillStyle = COL.bg; x.fillRect(0, 0, w, h);
    for (const k of this.order) {
      const n = k.n;
      const isP = this.pressed.has(n), isPed = !isP && this.pedal.has(n), isD = this.demo.has(n);
      const isT = this.target.has(n) && !this.hideTargets, isH = this.hint.has(pc(n));
      let fill = k.black ? COL.black : COL.white;
      if (isT) fill = k.black ? '#3f9a74' : COL.target;
      else if (isH) fill = k.black ? '#2f5d4a' : '#cfeedd';
      if (isD) fill = COL.demo;
      if (isP) fill = COL.played;
      if (isPed) fill = k.black ? '#3a4f86' : '#c3d1f6';
      const plain = fill === COL.white || fill === COL.black;
      if (plain) {
        const g = x.createLinearGradient(0, 0, 0, k.h);
        if (k.black) { g.addColorStop(0, '#0f1116'); g.addColorStop(0.85, COL.black2); g.addColorStop(1, '#0b0c10'); }
        else { g.addColorStop(0, COL.white); g.addColorStop(1, COL.white2); }
        x.fillStyle = g;
      } else x.fillStyle = fill;
      x.beginPath(); x.roundRect(k.x + 0.6, 0, k.w - 1.2, k.h - 1, [0, 0, k.black ? 3 : 5, k.black ? 3 : 5]); x.fill();
      if (!k.black) { x.fillStyle = 'rgba(0,0,0,.18)'; x.fillRect(k.x + 0.6, k.h - 4, k.w - 1.2, 3); }
      if (isP && isT) { x.strokeStyle = COL.target; x.lineWidth = 2; x.stroke(); }
      const label = this.labels.get(n) ?? (pc(n) === 0 && !k.black ? 'C' + (Math.floor(n / 12) - 1) : '');
      if (label && k.w > 11) {
        x.fillStyle = k.black && !isP && !isT ? '#dfe6f5' : COL.label;
        x.font = `500 ${Math.min(11, k.w * 0.55)}px 'IBM Plex Mono', monospace`;
        x.textAlign = 'center';
        x.fillText(label, k.x + k.w / 2, k.h - (k.black ? 6 : 8));
      }
    }
  }
}
