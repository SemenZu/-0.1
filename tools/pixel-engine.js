'use strict';
/**
 * Мини-движок пиксельной графики для генерации фонов новеллы.
 * Рисуем в логическом разрешении 480x270, сохраняем с кратным увеличением
 * (nearest-neighbour), чтобы пиксели оставались чёткими.
 */
const fs = require('fs');
const { PNG } = require('pngjs');

function C(c) {
  if (Array.isArray(c)) return c;
  const s = c.replace('#', '');
  return [parseInt(s.slice(0, 2), 16), parseInt(s.slice(2, 4), 16), parseInt(s.slice(4, 6), 16)];
}
function mix(a, b, t) {
  a = C(a); b = C(b);
  return [Math.round(a[0] + (b[0] - a[0]) * t), Math.round(a[1] + (b[1] - a[1]) * t), Math.round(a[2] + (b[2] - a[2]) * t)];
}
function mul(a, k) { a = C(a); return [Math.min(255, Math.round(a[0] * k)), Math.min(255, Math.round(a[1] * k)), Math.min(255, Math.round(a[2] * k))]; }

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

function rng(seed) {
  let s = seed >>> 0;
  return function () {
    s = (s + 0x6D2B79F5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

class Pix {
  constructor(w, h, bg = '#000000') {
    this.w = w; this.h = h;
    this.d = new Uint8ClampedArray(w * h * 3);
    const c = C(bg);
    for (let i = 0; i < w * h; i++) { this.d[i * 3] = c[0]; this.d[i * 3 + 1] = c[1]; this.d[i * 3 + 2] = c[2]; }
  }
  inb(x, y) { return x >= 0 && y >= 0 && x < this.w && y < this.h; }
  set(x, y, c) {
    x |= 0; y |= 0;
    if (!this.inb(x, y)) return;
    c = C(c);
    const i = (y * this.w + x) * 3;
    this.d[i] = c[0]; this.d[i + 1] = c[1]; this.d[i + 2] = c[2];
  }
  add(x, y, c, f) {
    x |= 0; y |= 0;
    if (!this.inb(x, y) || f <= 0) return;
    c = C(c);
    const i = (y * this.w + x) * 3;
    this.d[i] = Math.min(255, this.d[i] + c[0] * f);
    this.d[i + 1] = Math.min(255, this.d[i + 1] + c[1] * f);
    this.d[i + 2] = Math.min(255, this.d[i + 2] + c[2] * f);
  }
  blend(x, y, c, a) {
    x |= 0; y |= 0;
    if (!this.inb(x, y) || a <= 0) return;
    c = C(c);
    const i = (y * this.w + x) * 3;
    const ia = 1 - a;
    this.d[i] = this.d[i] * ia + c[0] * a;
    this.d[i + 1] = this.d[i + 1] * ia + c[1] * a;
    this.d[i + 2] = this.d[i + 2] * ia + c[2] * a;
  }
  rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
    for (let yy = Math.max(0, y); yy < Math.min(this.h, y + h); yy++) {
      for (let xx = Math.max(0, x); xx < Math.min(this.w, x + w); xx++) this.set(xx, yy, c);
    }
  }
  frame(x, y, w, h, c, t = 1) {
    this.rect(x, y, w, t, c); this.rect(x, y + h - t, w, t, c);
    this.rect(x, y, t, h, c); this.rect(x + w - t, y, t, h, c);
  }
  /** Вертикальный градиент с дизерингом (Bayer 4x4). stops: [[t, color], ...] */
  vgrad(x, y, w, h, stops, dither = true) {
    stops = stops.map(([t, c]) => [t, C(c)]);
    for (let yy = Math.max(0, y); yy < Math.min(this.h, y + h); yy++) {
      let t = (yy - y + 0.5) / h;
      for (let xx = Math.max(0, x); xx < Math.min(this.w, x + w); xx++) {
        let tt = t;
        if (dither) tt += ((BAYER[(yy & 3) * 4 + (xx & 3)] + 0.5) / 16 - 0.5) * (0.9 / h * 20);
        tt = Math.max(0, Math.min(1, tt));
        let i = 0;
        while (i < stops.length - 2 && tt > stops[i + 1][0]) i++;
        const a = stops[i], b = stops[i + 1] || stops[i];
        const span = Math.max(1e-6, b[0] - a[0]);
        const k = Math.max(0, Math.min(1, (tt - a[0]) / span));
        this.set(xx, yy, mix(a[1], b[1], dither ? Math.round(k * 3) / 3 : k));
      }
    }
  }
  hgrad(x, y, w, h, stops, dither = true) {
    stops = stops.map(([t, c]) => [t, C(c)]);
    for (let xx = Math.max(0, x); xx < Math.min(this.w, x + w); xx++) {
      let t = (xx - x + 0.5) / w;
      for (let yy = Math.max(0, y); yy < Math.min(this.h, y + h); yy++) {
        let tt = t;
        if (dither) tt += ((BAYER[(yy & 3) * 4 + (xx & 3)] + 0.5) / 16 - 0.5) * (0.9 / w * 20);
        tt = Math.max(0, Math.min(1, tt));
        let i = 0;
        while (i < stops.length - 2 && tt > stops[i + 1][0]) i++;
        const a = stops[i], b = stops[i + 1] || stops[i];
        const span = Math.max(1e-6, b[0] - a[0]);
        const k = Math.max(0, Math.min(1, (tt - a[0]) / span));
        this.set(xx, yy, mix(a[1], b[1], dither ? Math.round(k * 3) / 3 : k));
      }
    }
  }
  circle(cx, cy, r, c) {
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
      const dx = x - cx, dy = y - cy;
      if (dx * dx + dy * dy <= r * r) this.set(x, y, c);
    }
  }
  ellipse(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
      const dx = (x - cx) / rx, dy = (y - cy) / ry;
      if (dx * dx + dy * dy <= 1) this.set(x, y, c);
    }
  }
  ellipseBlend(cx, cy, rx, ry, c, a) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
      const dx = (x - cx) / rx, dy = (y - cy) / ry;
      if (dx * dx + dy * dy <= 1) this.blend(x, y, c, a);
    }
  }
  line(x0, y0, x1, y1, c, thick = 1) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0);
    const sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    const o = Math.floor((thick - 1) / 2);
    for (;;) {
      for (let ty = 0; ty < thick; ty++) for (let tx = 0; tx < thick; tx++) this.set(x0 + tx - o, y0 + ty - o, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; x0 += sx; }
      if (e2 <= dx) { err += dx; y0 += sy; }
    }
  }
  /** Заливка многоугольника (even-odd scanline). */
  poly(pts, c) {
    pts = pts.map(p => [p[0], p[1]]);
    let minY = Infinity, maxY = -Infinity;
    for (const p of pts) { minY = Math.min(minY, p[1]); maxY = Math.max(maxY, p[1]); }
    minY = Math.max(0, Math.floor(minY)); maxY = Math.min(this.h - 1, Math.ceil(maxY));
    for (let y = minY; y <= maxY; y++) {
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= y && b[1] > y) || (b[1] <= y && a[1] > y)) {
          xs.push(a[0] + (y - a[1]) / (b[1] - a[1]) * (b[0] - a[0]));
        }
      }
      xs.sort((p, q) => p - q);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(0, Math.round(xs[i])); x <= Math.min(this.w - 1, Math.round(xs[i + 1])); x++) this.set(x, y, c);
      }
    }
  }
  /** Аддитивное свечение-круг радиуса r. */
  glow(cx, cy, r, c, strength = 0.5, pow = 2) {
    c = C(c);
    const r2 = r * r;
    for (let y = Math.max(0, Math.floor(cy - r)); y <= Math.min(this.h - 1, Math.ceil(cy + r)); y++) {
      for (let x = Math.max(0, Math.floor(cx - r)); x <= Math.min(this.w - 1, Math.ceil(cx + r)); x++) {
        const d2 = (x - cx) * (x - cx) + (y - cy) * (y - cy);
        if (d2 > r2) continue;
        const f = Math.pow(1 - Math.sqrt(d2) / r, pow) * strength;
        if (f > 0.004) this.add(x, y, c, f);
      }
    }
  }
  /** Затемнение/осветление области: k<1 — темнее, k>1 — светлее. */
  shade(x, y, w, h, k) {
    for (let yy = Math.max(0, y); yy < Math.min(this.h, y + h); yy++) for (let xx = Math.max(0, x); xx < Math.min(this.w, x + w); xx++) {
      const i = (yy * this.w + xx) * 3;
      this.d[i] = Math.min(255, this.d[i] * k); this.d[i + 1] = Math.min(255, this.d[i + 1] * k); this.d[i + 2] = Math.min(255, this.d[i + 2] * k);
    }
  }
  /** Виньетка: затемняет края. */
  vignette(strength = 0.35, power = 2.2) {
    const cx = this.w / 2, cy = this.h / 2;
    const maxD = Math.sqrt(cx * cx + cy * cy);
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) {
      const d = Math.sqrt((x - cx) ** 2 + (y - cy) ** 2) / maxD;
      const k = 1 - Math.pow(Math.max(0, d - 0.35) / 0.65, power) * strength;
      const i = (y * this.w + x) * 3;
      this.d[i] *= k; this.d[i + 1] *= k; this.d[i + 2] *= k;
    }
  }
  /** Копирование другой картинки с альфа-смешиванием (если есть альфа-канал). */
  blit(src, dx, dy, alpha = 1) {
    for (let y = 0; y < src.h; y++) for (let x = 0; x < src.w; x++) {
      const tx = dx + x, ty = dy + y;
      if (!this.inb(tx, ty)) continue;
      const si = (y * src.w + x) * 4;
      const a = (src.d[si + 3] / 255) * alpha;
      if (a <= 0) continue;
      this.blend(tx, ty, [src.d[si], src.d[si + 1], src.d[si + 2]], a);
    }
  }
  toPNG(scale = 1) {
    const png = new PNG({ width: this.w * scale, height: this.h * scale });
    for (let y = 0; y < this.h * scale; y++) for (let x = 0; x < this.w * scale; x++) {
      const si = ((Math.floor(y / scale)) * this.w + Math.floor(x / scale)) * 3;
      const di = (y * this.w * scale + x) << 2;
      png.data[di] = this.d[si]; png.data[di + 1] = this.d[si + 1]; png.data[di + 2] = this.d[si + 2]; png.data[di + 3] = 255;
    }
    return png;
  }
  save(file, scale = 1) {
    fs.mkdirSync(require('path').dirname(file), { recursive: true });
    fs.writeFileSync(file, PNG.sync.write(this.toPNG(scale)));
  }
}

module.exports = { Pix, C, mix, mul, rng, BAYER };
