'use strict';
/** Экстерьер: загородный дом с баней (вечер на закате и ночь). */
const { Pix, C, mix, mul, rng } = require('../pixel-engine');

const W = 480, H = 270;

// ---------- вспомогательные элементы ----------

function drawSky(img, night) {
  if (!night) {
    img.vgrad(0, 0, W, 180, [
      [0, '#17183c'], [0.2, '#2c2859'], [0.42, '#563a70'], [0.62, '#924b76'],
      [0.78, '#cf6c6c'], [0.9, '#f09d6c'], [1, '#f8c77c'],
    ]);
  } else {
    img.vgrad(0, 0, W, 180, [
      [0, '#040716'], [0.3, '#0a112c'], [0.58, '#131e46'], [0.82, '#202f60'], [1, '#2f3f76'],
    ]);
  }
}

function drawStars(img, seed) {
  const r = rng(seed);
  for (let i = 0; i < 170; i++) {
    const x = Math.floor(r() * W), y = Math.floor(r() * 140);
    const b = 0.35 + r() * 0.65;
    const big = r() < 0.08;
    const c = r() < 0.25 ? '#ffe9c4' : r() < 0.5 ? '#cfe0ff' : '#ffffff';
    img.add(x, y, c, b);
    if (big) {
      img.add(x - 1, y, c, b * 0.5); img.add(x + 1, y, c, b * 0.5);
      img.add(x, y - 1, c, b * 0.5); img.add(x, y + 1, c, b * 0.5);
    }
  }
}

function drawMoon(img, cx, cy, r) {
  img.glow(cx, cy, r * 4.2, '#8ea6d8', 0.28, 2.2);
  for (let y = cy - r - 2; y <= cy + r + 2; y++) {
    for (let x = cx - r - 2; x <= cx + r + 2; x++) {
      const dx = x - cx, dy = y - cy;
      const inside = dx * dx + dy * dy <= r * r;
      const sx = x - (cx + 5), sy = y - (cy - 3);
      const shadow = sx * sx + sy * sy <= (r - 1.2) * (r - 1.2);
      if (inside && !shadow) img.set(x, y, dx + dy < -r * 0.5 ? '#fff8dc' : '#f2e6bf');
    }
  }
}

function cloud(img, cx, cy, w, h, pal) {
  // pal: {shadow, base, light, glow?}
  const puffs = [
    [-0.32, 0.1, 0.34, 0.62], [-0.08, -0.1, 0.42, 0.8], [0.18, -0.02, 0.38, 0.72], [0.38, 0.14, 0.28, 0.55],
    [-0.5, 0.22, 0.22, 0.45], [0.02, 0.24, 0.5, 0.5],
  ];
  for (const [px, py, prx, pry] of puffs) img.ellipse(cx + px * w, cy + py * h + 2, prx * w, pry * h * 0.75, pal.shadow);
  for (const [px, py, prx, pry] of puffs) img.ellipse(cx + px * w, cy + py * h, prx * w, pry * h * 0.7, pal.base);
  for (const [px, py, prx, pry] of puffs.slice(0, 4)) img.ellipse(cx + px * w - 1, cy + py * h - 2.5, prx * w * 0.72, pry * h * 0.42, pal.light);
  if (pal.under) img.ellipse(cx + 0.1 * w, cy + 0.34 * h, 0.42 * w, 0.14 * h, pal.under);
}

function pineSilhouette(img, x, baseY, h, w, c) {
  const tiers = 4;
  for (let i = 0; i < tiers; i++) {
    const t0 = i / tiers, t1 = (i + 1.15) / tiers;
    const yTop = baseY - h + h * t0;
    const yBot = baseY - h + h * Math.min(1, t1);
    const hw = w * (0.35 + 0.65 * (i + 1) / tiers);
    img.poly([[x, yTop], [x - hw, yBot], [x - hw * 0.45, yBot - 1], [x - hw * 0.15, yBot + 1], [x, yBot - 2],
      [x + hw * 0.15, yBot + 1], [x + hw * 0.45, yBot - 1], [x + hw, yBot]], c);
  }
  img.rect(x - 1, baseY - 2, 2, 4, c);
}

function bigPine(img, cx, baseY, topY, halfW, pal) {
  // pal: {dark, base, light, trunk, trunkLight}
  const total = baseY - topY;
  img.rect(cx - 4, baseY - total * 0.34, 8, total * 0.34 + 4, pal.trunk);
  img.rect(cx - 4, baseY - total * 0.34, 2, total * 0.34 + 4, pal.trunkLight);
  img.rect(cx + 2, baseY - total * 0.34, 2, total * 0.34 + 4, mul(pal.trunk, 0.7));
  const tiers = 7;
  for (let i = 0; i < tiers; i++) {
    const k = i / (tiers - 1);
    const yTop = topY + total * 0.66 * (i / tiers) * 0.95;
    const tierH = total * 0.24 * (0.72 + 0.45 * k);
    const yBot = Math.min(baseY - 6, yTop + tierH);
    const hw = halfW * (0.22 + 0.78 * k);
    const left = cx - hw, right = cx + hw;
    const pts = [[cx, yTop], [left, yBot], [left + hw * 0.3, yBot - 3], [left + hw * 0.55, yBot + 2],
      [cx - hw * 0.12, yBot - 3], [cx + hw * 0.12, yBot + 3], [cx + hw * 0.52, yBot - 2], [right - hw * 0.34, yBot + 2], [right, yBot - 2]];
    img.poly(pts, pal.base);
    // тень слева
    img.poly([[cx, yTop], [left, yBot], [left + hw * 0.42, yBot - 2], [cx - hw * 0.18, yBot - 4], [cx - 2, yTop + tierH * 0.5]], pal.dark);
    // подсветка справа (сторона заката)
    img.poly([[cx + 2, yTop + 3], [right, yBot - 2], [right - hw * 0.28, yBot - 1], [cx + hw * 0.28, yTop + tierH * 0.72]], pal.light);
    // рваные иголки
    for (let j = 0; j < 7; j++) {
      const px = left + (right - left) * (0.15 + 0.7 * ((j * 37) % 10) / 10);
      img.set(px, yBot + 1 + (j % 3), pal.dark);
    }
  }
}

function smallPine(img, cx, baseY, h, halfW, pal) {
  bigPine(img, cx, baseY, baseY - h, halfW, pal);
}

function birch(img, cx, baseY, topY, pal, seed) {
  const r = rng(seed);
  const w = 6;
  for (let y = topY; y < baseY; y++) {
    const t = (y - topY) / (baseY - topY);
    const off = Math.round(Math.sin(t * 3.1 + seed) * 2);
    const x = cx + off - Math.round(w / 2) + Math.round(t * 1);
    img.rect(x, y, w, 1, pal.trunk);
    img.rect(x, y, 1, 1, pal.shade);
    img.rect(x + w - 1, y, 1, 1, pal.light);
    if (r() < 0.13) img.rect(x + 1, y, 2 + Math.floor(r() * 2), 1, pal.mark);
  }
  // ветви
  for (let i = 0; i < 4; i++) {
    const y = topY + 18 + i * 16 + Math.floor(r() * 5);
    const dir = i % 2 ? 1 : -1;
    img.line(cx, y, cx + dir * (14 + Math.floor(r() * 8)), y - 9 - Math.floor(r() * 5), pal.mark);
  }
  // листва (узкая, аккуратная крона)
  const blobs = [
    [0, -2, 20, 24], [-13, 12, 13, 16], [14, 14, 13, 15], [-4, 28, 11, 11], [9, -22, 12, 11], [-16, -12, 9, 9], [18, -6, 9, 9],
  ];
  for (const [ox, oy, rx, ry] of blobs) img.ellipse(cx + ox, topY + 6 + oy, rx, ry, pal.leafDark);
  for (const [ox, oy, rx, ry] of blobs) img.ellipse(cx + ox + 2, topY + 4 + oy, rx * 0.8, ry * 0.78, pal.leaf);
  for (const [ox, oy, rx, ry] of blobs.slice(0, 5)) img.ellipse(cx + ox + 4, topY + 1 + oy, rx * 0.5, ry * 0.45, pal.leafLight);
  // «дырки» и отдельные листочки
  for (let i = 0; i < 22; i++) {
    const a = r() * Math.PI * 2, d = r() * 1.0;
    const x = cx + Math.cos(a) * d * 26, y = topY + 4 + Math.sin(a) * d * 34;
    img.set(x, y, r() < 0.5 ? pal.leafDark : pal.leafLight);
  }
}

function drawGround(img, night) {
  if (!night) {
    img.vgrad(0, 170, W, 100, [[0, '#56713f'], [0.22, '#45633b'], [0.55, '#2f4f35'], [1, '#162b25']]);
  } else {
    img.vgrad(0, 170, W, 100, [[0, '#1b3040'], [0.3, '#142a33'], [0.65, '#0e2028'], [1, '#08151e']]);
  }
}

function pathCenterX(y) {
  // y: 176..270; изгиб тропинки
  const t = Math.max(0, Math.min(1, (y - 176) / 94));
  return 272 - 70 * Math.pow(1 - t, 1.7) + 2 * Math.sin(t * 5);
}
function pathHalfW(y) {
  const t = Math.max(0, Math.min(1, (y - 176) / 94));
  return 13 + 52 * Math.pow(t, 1.25);
}
function drawPath(img, night) {
  const base = night ? '#3b3447' : '#a67c54';
  const dark = night ? '#282436' : '#775838';
  const light = night ? '#544a60' : '#c69a68';
  const highlight = night ? '#6f627f' : '#dcb27d';
  for (let y = 176; y < H; y++) {
    const cx = pathCenterX(y), hw = pathHalfW(y);
    for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
      const nx = (x - cx) / hw;
      const n = Math.sin(y * 0.9 + x * 0.23) * 0.5 + Math.sin(x * 0.11 - y * 0.31) * 0.5;
      let c = base;
      if (Math.abs(nx) > 0.82) c = dark;
      else if (nx < -0.25 && nx > -0.6 && n > 0.15) c = light;
      else if (n > 0.55) c = light;
      else if (n < -0.6) c = mix(base, dark, 0.55);
      img.set(x, y, c);
    }
  }
  const r = rng(77);
  for (let i = 0; i < 130; i++) {
    const y = 178 + Math.floor(r() * 92);
    const t = (y - 176) / 94;
    const cx = pathCenterX(y), hw = pathHalfW(y);
    const x = Math.round(cx + (r() * 2 - 1) * hw * 0.9);
    if (r() < 0.55) {
      const len = 1 + Math.floor(t * 3);
      img.rect(x, y, len + 1, 1, r() < 0.5 ? highlight : dark);
    } else {
      img.rect(x, y, 1 + (t > 0.5 ? 1 : 0), 1 + (r() < 0.3 ? 1 : 0), r() < 0.5 ? light : dark);
    }
  }
}
function inPath(x, y) {
  if (y < 177) return false;
  const cx = pathCenterX(y), hw = pathHalfW(y);
  return Math.abs(x - cx) < hw - 1;
}

function tuft(img, x, y, s, c1, c2) {
  img.set(x, y, c1); img.set(x, y - 1, c1); img.set(x, y - 2, c1);
  img.set(x - 1, y, c2); img.set(x - 2, y - 1, c2); img.set(x - 2, y - 2, c2);
  img.set(x + 1, y, c2); img.set(x + 2, y - 1, c2); img.set(x + 2, y - 2, c2);
  if (s > 1) {
    img.set(x - 3, y - 3, c1); img.set(x - 3, y - 2, c1);
    img.set(x + 3, y - 3, c1); img.set(x + 3, y - 2, c1);
    img.set(x, y - 3, c2); img.set(x, y - 4, c2);
  }
}

function drawGrass(img, night, seed) {
  const r = rng(seed);
  const light = night ? '#2a4a4a' : '#6d8c4a';
  const mid = night ? '#1f3d3b' : '#547240';
  const dark = night ? '#12272a' : '#233d2b';
  // пятна травы
  for (let i = 0; i < 110; i++) {
    const x = Math.floor(r() * W), y = 174 + Math.floor(r() * 94);
    if (inPath(x, y)) continue;
    const rr = 6 + r() * 22;
    img.ellipseBlend(x, y, rr, rr * 0.35, r() < 0.5 ? light : dark, 0.14);
  }
  // травинки (дальние — мелкие, ближние — крупные)
  for (let i = 0; i < 620; i++) {
    const y = 175 + Math.floor(Math.pow(r(), 0.8) * 95);
    const x = Math.floor(r() * W);
    if (inPath(x, y + 1) || inPath(x, y)) continue;
    const s = y > 238 ? 2 : 1;
    tuft(img, x, y, s, r() < 0.45 ? light : mid, r() < 0.5 ? dark : mid);
  }
  // цветы
  const flowers = ['#f4d35e', '#f7f1e3', '#e88a9a', '#f2a65a', '#c9a7ff'];
  for (let i = 0; i < 34; i++) {
    const x = 8 + Math.floor(r() * (W - 16)), y = 188 + Math.floor(r() * 78);
    if (inPath(x, y) || inPath(x, y + 2)) continue;
    const c = flowers[Math.floor(r() * flowers.length)];
    const cc = night ? mul(c, 0.55) : c;
    img.rect(x, y, 1, 3, dark);
    img.set(x, y - 1, cc); img.set(x - 1, y, cc); img.set(x + 1, y, cc); img.set(x, y + 1, cc);
    img.set(x, y, night ? '#ffe28a' : '#ffe28a');
  }
}

function bush(img, cx, cy, rx, ry, pal) {
  const r = rng(Math.floor(cx * 13 + cy));
  img.ellipse(cx, cy, rx, ry, pal.dark);
  img.ellipse(cx - rx * 0.22, cy - ry * 0.22, rx * 0.72, ry * 0.66, pal.base);
  img.ellipse(cx + rx * 0.3, cy - ry * 0.12, rx * 0.45, ry * 0.46, pal.light);
  for (let i = 0; i < rx * 2.2; i++) {
    const a = r() * Math.PI * 2, d = Math.sqrt(r());
    const x = cx + Math.cos(a) * rx * 0.9 * d, y = cy + Math.sin(a) * ry * 0.9 * d;
    img.set(x, y, r() < 0.5 ? pal.light : pal.dark);
  }
}

function drawFence(img, x0, x1, baseY, pal, night) {
  // столбики и перекладины
  for (let x = x0; x <= x1; x += 12) {
    img.rect(x, baseY - 22, 3, 24, pal.base);
    img.rect(x, baseY - 22, 1, 24, pal.light);
    img.rect(x, baseY - 24, 3, 2, pal.light);
    img.rect(x + 2, baseY - 20, 1, 22, pal.dark);
  }
  img.rect(x0 - 2, baseY - 16, x1 - x0 + 6, 3, pal.base);
  img.rect(x0 - 2, baseY - 9, x1 - x0 + 6, 3, pal.base);
  img.rect(x0 - 2, baseY - 16, x1 - x0 + 6, 1, pal.light);
  img.rect(x0 - 2, baseY - 9, x1 - x0 + 6, 1, pal.light);
  if (!night) {
    // тёплый контровой свет на верхушках
    img.rect(x0 - 2, baseY - 17, x1 - x0 + 6, 1, mix(pal.light, '#f2a36c', 0.35));
  }
}

const FONT = {
  'Б': ['11111', '10000', '10000', '11110', '10001', '10001', '11110'],
  'А': ['00100', '01010', '10001', '10001', '11111', '10001', '10001'],
  'Н': ['10001', '10001', '10001', '11111', '10001', '10001', '10001'],
  'Я': ['01111', '10001', '10001', '01111', '00101', '01001', '10001'],
};
function pixelText(img, text, x, y, c, scale = 1) {
  let cx = x;
  for (const ch of text) {
    const g = FONT[ch];
    if (g) for (let r = 0; r < 7; r++) for (let cc = 0; cc < 5; cc++) if (g[r][cc] === '1') img.rect(cx + cc * scale, y + r * scale, scale, scale, c);
    cx += 6 * scale;
  }
}

// ---------- дом ----------

function housePalette(night) {
  if (!night) return {
    wall: '#7c4c31', gap: '#4e2e1f', logHi: '#a56b41', logMid: '#8d5836', end: '#c28a57', endDark: '#7a4d30',
    roof: '#5d3239', roofDark: '#40232d', roofHi: '#87464a', roofEdge: '#c27b5c', trim: '#e6d6b6', trimShade: '#b9a382',
    shutter: '#3c6872', shutterDark: '#2a4c57', door: '#4b2c21', doorHi: '#6c402c', brick: '#7d493b', brickDark: '#5a332c',
    glassTop: '#fff1bb', glassBottom: '#ffb44a', curtain: '#f3d79c', step: '#8b5b3a', stepHi: '#b58052', flowerBox: '#5a3624',
  };
  return {
    wall: '#3c2c38', gap: '#221a28', logHi: '#56414f', logMid: '#483644', end: '#6a5663', endDark: '#3d2f3d',
    roof: '#231d33', roofDark: '#151222', roofHi: '#392d4b', roofEdge: '#5c4a6b', trim: '#8e889b', trimShade: '#625e77',
    shutter: '#263d52', shutterDark: '#182a3d', door: '#261d2b', doorHi: '#3c2c3a', brick: '#3c2f45', brickDark: '#2a2236',
    glassTop: '#fff3c4', glassBottom: '#ffab3a', curtain: '#e8c98f', step: '#3b2f44', stepHi: '#5a4a66', flowerBox: '#2c2236',
  };
}

function logWall(img, x, y, w, h, pal, rowH = 9) {
  img.rect(x, y, w, h, pal.wall);
  let row = 0;
  for (let yy = y; yy < y + h; yy += rowH, row++) {
    const hh = Math.min(rowH, y + h - yy);
    img.rect(x, yy, w, 1, pal.logHi);
    img.rect(x, yy + 1, w, hh - 2, row % 2 ? pal.logMid : pal.wall);
    img.rect(x, yy + hh - 2, w, 2, pal.gap);
    // вертикальные стыки брёвен
    const off = (row % 2) * 23 + 9;
    for (let sx = x + off; sx < x + w; sx += 46) {
      img.rect(sx, yy + 1, 1, hh - 3, pal.gap);
      img.rect(sx + 1, yy + 1, 1, hh - 3, pal.logHi);
    }
  }
  // торцы брёвен по краям
  for (let yy = y + 2, i = 0; yy < y + h; yy += rowH, i++) {
    for (const ex of [x - 1, x + w]) {
      img.circle(ex, yy + 1, 4.2, pal.end);
      img.circle(ex, yy + 1, 2.6, pal.endDark);
      img.circle(ex, yy + 1, 1.3, pal.end);
    }
  }
}

function windowGlow(img, x, y, w, h, pal, strength) {
  img.glow(x + w / 2, y + h / 2, Math.max(w, h) * 1.35, '#ffb24d', strength, 2);
  // блик на стекле
  img.blend(x + 2, y + 3, '#ffffff', 0.28);
  img.blend(x + 3, y + 3, '#ffffff', 0.28);
  img.blend(x + 4, y + 3, '#ffffff', 0.2);
}

function drawWindow(img, x, y, w, h, pal, opts = {}) {
  const { shutters = true, glow = 0.4, curtain = true, box = false } = opts;
  // рама
  img.rect(x - 3, y - 3, w + 6, h + 6, pal.trimShade);
  img.rect(x - 2, y - 2, w + 4, h + 4, pal.trim);
  // стёкла
  for (let yy = 0; yy < h; yy++) {
    for (let xx = 0; xx < w; xx++) {
      const t = yy / h;
      const c = mix(pal.glassTop, pal.glassBottom, Math.round(t * 3) / 3);
      img.set(x + xx, y + yy, c);
    }
  }
  // верхняя тень от рамы
  img.rect(x, y, w, 2, mul(pal.glassBottom, 0.82));
  // шторка
  if (curtain) {
    const cw = Math.max(4, Math.floor(w * 0.22));
    for (let yy = 0; yy < Math.floor(h * 0.62); yy++) {
      const ww = Math.max(1, Math.round(cw * (1 - yy / (h * 0.8))));
      img.rect(x, y + yy, ww, 1, pal.curtain);
      img.set(x + ww, y + yy, mul(pal.curtain, 0.72));
    }
  }
  // переплёт
  const mx = Math.round(x + w / 2) - 1, my = Math.round(y + h * 0.42);
  img.rect(mx, y, 2, h, pal.trim);
  img.rect(x, my, w, 2, pal.trim);
  // блик
  for (let k = 0; k < Math.floor(h * 0.28); k++) img.blend(x + Math.floor(w * 0.6) + k, y + 4 + k, '#ffffff', 0.22);
  // ставни
  if (shutters) {
    const sw = 13;
    for (const sx of [x - 3 - sw, x + w + 3]) {
      img.rect(sx, y - 4, sw, h + 8, pal.shutter);
      img.frame(sx, y - 4, sw, h + 8, pal.shutterDark, 1);
      for (let ly = y + 1; ly < y + h + 2; ly += 4) img.rect(sx + 2, ly, sw - 4, 1, pal.shutterDark);
      img.rect(sx + 1, y - 3, 1, h + 6, mix(pal.shutter, '#ffffff', 0.12));
    }
  }
  if (box) {
    img.rect(x - 4, y + h + 2, w + 8, 6, pal.flowerBox);
    img.rect(x - 4, y + h + 2, w + 8, 1, mix(pal.flowerBox, '#ffffff', 0.2));
    const r = rng(x * 7 + y);
    for (let i = 0; i < w + 6; i += 3) {
      const px = x - 3 + i + Math.floor(r() * 2), py = y + h + 1 + Math.floor(r() * 2);
      img.set(px, py, '#3f7a45'); img.set(px + 1, py - 1, '#5a9a52');
      if (r() < 0.6) { img.set(px, py - 2, r() < 0.5 ? '#e8574f' : '#f6c453'); img.set(px + 1, py - 2, r() < 0.5 ? '#f28b6b' : '#ffe08a'); }
    }
  }
  if (glow > 0) windowGlow(img, x, y, w, h, pal, glow);
}

function drawHouse(img, night) {
  const pal = housePalette(night);
  const x0 = 58, x1 = 240, wallTop = 112, wallBottom = 200;
  const apex = [149, 52], eaveL = [38, 114], eaveR = [260, 114];

  // труба (до крыши)
  img.rect(196, 38, 16, 52, pal.brick);
  img.rect(196, 38, 16, 4, pal.brickDark);
  img.rect(193, 35, 22, 4, pal.brickDark);
  img.rect(193, 35, 22, 1, mix(pal.brickDark, '#ffffff', 0.16));
  for (let yy = 44; yy < 86; yy += 7) {
    img.rect(196, yy, 16, 1, pal.brickDark);
    img.rect(200 + ((yy / 7) % 2) * 5, yy - 6, 1, 6, pal.brickDark);
  }
  // тело сруба
  logWall(img, x0, wallTop, x1 - x0, wallBottom - wallTop, pal);
  // цоколь
  img.rect(x0 - 4, wallBottom, x1 - x0 + 8, 5, night ? '#1a1626' : '#3b2a25');
  img.rect(x0 - 4, wallBottom, x1 - x0 + 8, 1, night ? '#2f2944' : '#5c4032');

  // крыша
  img.poly([apex, eaveL, eaveR], pal.roof);
  // тень на правом скате
  img.poly([apex, [149, 56], [258, 114], eaveR], pal.roofDark);
  // свет на левом скате
  img.poly([apex, [149, 56], [40, 114], eaveL], pal.roof);
  // рядность черепицы
  for (let yy = 62; yy < 114; yy += 7) {
    const t = (yy - apex[1]) / (eaveL[1] - apex[1]);
    const lx = Math.round(apex[0] - (apex[0] - eaveL[0]) * t), rx = Math.round(apex[0] + (eaveR[0] - apex[0]) * t);
    img.rect(lx + 2, yy, Math.round((rx - lx) * 0.45), 1, pal.roofDark);
    img.rect(Math.round(apex[0] + (rx - apex[0]) * 0.12), yy + 1, Math.round((rx - lx) * 0.46), 1, mul(pal.roofDark, 0.86));
    img.rect(lx + 3 + ((yy / 7) % 2) * 9, yy + 2, 2, 3, mul(pal.roofDark, 0.9));
    img.rect(lx + 3 + ((yy /7) % 2) * 9 + 22, yy + 2, 2, 3, mul(pal.roof, 0.9));
  }
  // конёк и свес
  img.line(apex[0], apex[1], eaveL[0], eaveL[1], pal.roofEdge, 1);
  img.line(apex[0], apex[1], eaveR[0], eaveR[1], mul(pal.roofEdge, 0.72), 1);
  img.line(eaveL[0], eaveL[1], eaveR[0], eaveR[1], pal.roofDark, 2);
  img.line(eaveL[0], eaveL[1] - 1, eaveR[0], eaveR[1] - 1, mul(pal.roofHi, 0.9), 1);
  // слуховое окно на фронтоне
  img.rect(142, 78, 14, 14, pal.trim);
  img.rect(144, 80, 10, 10, pal.glassTop);
  img.rect(144, 80, 10, 3, mix(pal.glassTop, pal.glassBottom, 0.5));
  img.rect(148, 80, 2, 10, pal.trim); img.rect(144, 85, 10, 2, pal.trim);
  img.glow(149, 86, 17, '#ffb24d', night ? 0.3 : 0.18, 2);

  // окно слева от крыльца (маленькое)
  drawWindow(img, 62, 142, 18, 24, pal, { shutters: true, glow: night ? 0.4 : 0.26, curtain: false });
  // большое окно с цветами
  drawWindow(img, 152, 134, 54, 38, pal, { shutters: true, glow: night ? 0.55 : 0.36, box: true });

  // крыльцо: навес
  const cApex = [110, 122], cL = [84, 139], cR = [136, 139];
  img.poly([cApex, cL, cR], pal.roof);
  img.poly([cApex, [110, 125], [135, 139], cR], pal.roofDark);
  img.line(cApex[0], cApex[1], cL[0], cL[1], pal.roofEdge, 1);
  img.line(cL[0], cL[1], cR[0], cR[1], pal.roofDark, 2);
  // столбы крыльца
  img.rect(86, 138, 4, 63, pal.wall); img.rect(86, 138, 1, 63, pal.logHi); img.rect(89, 138, 1, 63, pal.gap);
  img.rect(130, 138, 4, 63, pal.wall); img.rect(130, 138, 1, 63, pal.logHi); img.rect(133, 138, 1, 63, pal.gap);
  // дверь
  img.rect(94, 139, 32, 62, pal.trimShade);
  img.rect(96, 141, 28, 59, pal.trim);
  img.rect(99, 144, 22, 56, pal.door);
  img.rect(99, 144, 22, 1, pal.doorHi);
  img.rect(101, 148, 8, 20, pal.doorHi); img.rect(112, 148, 7, 20, pal.doorHi);
  img.rect(101, 172, 8, 24, pal.doorHi); img.rect(112, 172, 7, 24, pal.doorHi);
  img.rect(101, 148, 8, 1, mul(pal.door, 0.8)); img.rect(112, 148, 7, 1, mul(pal.door, 0.8));
  img.rect(115, 171, 2, 2, '#ffd27a'); // ручка
  // свет из-под двери
  img.rect(99, 198, 22, 1, mix(pal.glassBottom, '#ffffff', 0.25));
  img.glow(110, 200, 26, '#ffb24d', night ? 0.35 : 0.2, 2);
  // ступеньки
  const steps = [[90, 200, 40, 3, 1], [86, 203, 48, 3, 0.85], [82, 206, 56, 3, 0.72]];
  for (const [sx, sy, sw, sh, k] of steps) {
    img.rect(sx, sy, sw, sh + 2, mul(pal.step, k));
    img.rect(sx, sy, sw, 1, mul(pal.stepHi, k + 0.1));
    img.rect(sx, sy + sh + 2, sw, 1, night ? '#141020' : '#3a251f');
  }

  // фонарик над крыльцом
  const lx = 82, ly = 139;
  img.rect(lx, ly - 8, 2, 8, pal.roofDark);
  img.rect(lx - 3, ly - 1, 8, 9, night ? '#3e3340' : '#4a3028');
  img.rect(lx - 1, ly + 1, 4, 5, '#ffe39a');
  img.rect(lx, ly + 2, 2, 3, '#fff8dc');
  img.glow(lx + 1, ly + 4, night ? 34 : 24, '#ffb24d', night ? 0.55 : 0.3, 2);
}

// ---------- баня ----------

function banyaPalette(night) {
  if (!night) return {
    wall: '#6b4631', gap: '#432b21', logHi: '#8c5e40', logMid: '#7a5138', end: '#a97a52', endDark: '#664428',
    roof: '#33504b', roofDark: '#223630', roofHi: '#4f7263', roofEdge: '#86ab8c', trim: '#cdbfa4', trimShade: '#9c8d75',
    door: '#3f2a22', doorHi: '#5b3c2c', metal: '#6b7080', metalHi: '#9aa0b3', metalDark: '#434756', glass: '#233150',
  };
  return {
    wall: '#342b3a', gap: '#1e192a', logHi: '#4c3f56', logMid: '#40354a', end: '#5d5270', endDark: '#372f48',
    roof: '#1c2839', roofDark: '#101828', roofHi: '#2c3d55', roofEdge: '#53688a', trim: '#77738a', trimShade: '#514e64',
    door: '#241c2c', doorHi: '#3a2d40', metal: '#3f435c', metalHi: '#666c8c', metalDark: '#262a40', glass: '#1c2a48',
  };
}

function drawBanya(img, night) {
  const pal = banyaPalette(night);
  const x0 = 306, x1 = 436, wallTop = 136, wallBottom = 200;
  const apex = [371, 94], eaveL = [292, 138], eaveR = [450, 138];

  // труба
  img.rect(397, 74, 9, 40, pal.metal);
  img.rect(397, 74, 2, 40, pal.metalHi);
  img.rect(404, 74, 2, 40, pal.metalDark);
  img.rect(394, 71, 15, 4, pal.metalDark);
  img.rect(394, 71, 15, 1, pal.metalHi);
  img.rect(396, 68, 11, 3, pal.metalDark);

  // сруб
  logWall(img, x0, wallTop, x1 - x0, wallBottom - wallTop, pal);
  img.rect(x0 - 4, wallBottom, x1 - x0 + 8, 5, night ? '#171526' : '#352725');
  img.rect(x0 - 4, wallBottom, x1 - x0 + 8, 1, night ? '#2a2942' : '#543c31');

  // крыша
  img.poly([apex, eaveL, eaveR], pal.roof);
  img.poly([apex, [371, 98], [448, 138], eaveR], pal.roofDark);
  img.poly([apex, [371, 98], [294, 138], eaveL], pal.roof);
  for (let yy = 103; yy < 138; yy += 6) {
    const t = (yy - apex[1]) / (eaveL[1] - apex[1]);
    const lx = Math.round(apex[0] - (apex[0] - eaveL[0]) * t), rx = Math.round(apex[0] + (eaveR[0] - apex[0]) * t);
    img.rect(lx + 2, yy, Math.round((rx - lx) * 0.44), 1, pal.roofDark);
    img.rect(Math.round(apex[0] + (rx - apex[0]) * 0.1), yy + 1, Math.round((rx - lx) * 0.45), 1, mul(pal.roofDark, 0.86));
    img.rect(lx + 4 + ((yy / 6) % 2) * 8, yy + 2, 2, 2, mul(pal.roofDark, 0.88));
  }
  img.line(apex[0], apex[1], eaveL[0], eaveL[1], pal.roofEdge, 1);
  img.line(apex[0], apex[1], eaveR[0], eaveR[1], mul(pal.roofEdge, 0.7), 1);
  img.line(eaveL[0], eaveL[1], eaveR[0], eaveR[1], pal.roofDark, 2);
  img.line(eaveL[0], eaveL[1] - 1, eaveR[0], eaveR[1] - 1, mul(pal.roofHi, 0.9), 1);

  // дверь
  img.rect(316, 156, 28, 45, pal.trimShade);
  img.rect(318, 158, 24, 43, pal.trim);
  img.rect(320, 161, 20, 40, pal.door);
  for (let yy = 165; yy < 198; yy += 7) img.rect(320, yy, 20, 1, mul(pal.door, 1.35));
  img.rect(336, 178, 2, 3, pal.metalHi);
  // табличка «БАНЯ»
  img.rect(313, 139, 34, 13, pal.trimShade);
  img.rect(314, 140, 32, 11, night ? '#5b5468' : '#d8c196');
  img.rect(314, 140, 32, 1, night ? '#7b748c' : '#ecd9b4');
  pixelText(img, 'БАНЯ', 319, 142, night ? '#262133' : '#4a2f24', 1);

  // окошко (тёмное, баня не топлена)
  img.rect(364, 150, 26, 24, pal.trimShade);
  img.rect(366, 152, 22, 20, pal.trim);
  img.rect(368, 154, 18, 16, pal.glass);
  img.rect(376, 154, 2, 16, pal.trim);
  img.rect(368, 161, 18, 2, pal.trim);
  // холодные блики на стекле
  img.line(371, 166, 378, 156, mix(pal.glass, '#8fb2e0', 0.5), 1);
  img.line(379, 168, 384, 160, mix(pal.glass, '#8fb2e0', 0.35), 1);
  img.rect(366, 152, 22, 1, mix(pal.trim, '#ffffff', 0.15));

  // лавка у бани
  img.rect(408, 190, 28, 3, night ? '#3c3148' : '#7d5538');
  img.rect(408, 190, 28, 1, night ? '#57496a' : '#a2714b');
  img.rect(411, 193, 3, 7, night ? '#2a2238' : '#5a3b28');
  img.rect(430, 193, 3, 7, night ? '#2a2238' : '#5a3b28');
  // ведро у двери
  img.rect(346, 190, 12, 10, night ? '#33314a' : '#6d6a63');
  img.rect(346, 190, 12, 2, night ? '#4b4a68' : '#908d84');
  img.rect(345, 195, 14, 1, night ? '#232238' : '#4a4842');
  img.rect(343, 187, 1, 4, night ? '#4b4a68' : '#808080');
  img.rect(360, 187, 1, 4, night ? '#4b4a68' : '#808080');
  img.rect(343, 187, 18, 1, night ? '#4b4a68' : '#808080');
}

function woodpile(img, x, y, rows, cols, night) {
  const end = night ? '#5f5064' : '#c18c5b', ring = night ? '#3a3048' : '#845a38', hi = night ? '#84738a' : '#dbaa75';
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const cx = x + c * 8 + (r % 2) * 4, cy = y + r * 7;
      img.circle(cx, cy, 4.2, end);
      img.circle(cx, cy, 2.9, ring);
      img.circle(cx, cy, 1.5, end);
      img.set(cx - 1, cy - 1, hi);
    }
  }
  img.rect(x - 5, y + rows * 7 - 2, cols * 8 + 8, 2, night ? '#221d33' : '#5a3c29');
}

// ---------- общий экстерьер ----------

function makeExterior(night) {
  const img = new Pix(W, H, '#000000');
  const r = rng(night ? 2024 : 1995);
  drawSky(img, night);

  if (night) {
    drawStars(img, 42);
    drawMoon(img, 340, 34, 11);
    // ночные облака
    cloud(img, 90, 52, 150, 26, { shadow: '#0d1638', base: '#16224a', light: '#243367' });
    cloud(img, 300, 96, 120, 20, { shadow: '#101a40', base: '#1a2854', light: '#2a3a70' });
    cloud(img, 180, 116, 110, 16, { shadow: '#182552', base: '#223266', light: '#33427e' });
  } else {
    // закатное солнце у горизонта
    img.glow(318, 172, 120, '#ff9d5c', 0.5, 2.2);
    img.glow(318, 170, 48, '#ffe0a1', 0.75, 2);
    // облака
    cloud(img, 78, 44, 150, 30, { shadow: '#5b3d74', base: '#8f4a78', light: '#e58a7d', under: '#f7b37e' });
    cloud(img, 232, 28, 120, 22, { shadow: '#6a4478', base: '#a15279', light: '#f09a80' });
    cloud(img, 400, 58, 138, 26, { shadow: '#5f3d74', base: '#964d78', light: '#ea8f7d', under: '#f9b883' });
    cloud(img, 122, 96, 120, 18, { shadow: '#96506f', base: '#cf6f72', light: '#f6a87c' });
    cloud(img, 356, 104, 104, 15, { shadow: '#a85a6e', base: '#de7c6c', light: '#fbb784' });
    cloud(img, 30, 118, 90, 12, { shadow: '#b9656c', base: '#e8886b', light: '#fcc188' });
    cloud(img, 462, 122, 80, 12, { shadow: '#b9656c', base: '#e8886b', light: '#fcc188' });
    // солнечный диск, выглядывающий из-за леса
    img.circle(318, 168, 13, '#fff0bd');
    img.circle(318, 167, 10, '#fff8dc');
  }

  // дальний лес (силуэты)
  const far1 = night ? '#0e1a35' : '#4a3263';
  const far2 = night ? '#0b152c' : '#3a2a54';
  for (let x = -4; x < W + 8; x += 7) {
    const h = 10 + r() * 14;
    pineSilhouette(img, x + r() * 4, 173, h, 5 + r() * 3, far1);
  }
  img.rect(0, 168, W, 8, far1);
  for (let x = -6; x < W + 10; x += 10) {
    const h = 14 + r() * 18;
    pineSilhouette(img, x + r() * 6, 178, h, 7 + r() * 4, far2);
  }
  img.rect(0, 173, W, 8, far2);

  if (!night) {
    // тёплый туман у горизонта
    for (let y = 150; y < 176; y++) for (let x = 0; x < W; x++) {
      const f = Math.max(0, 1 - Math.abs(y - 166) / 13) * 0.22;
      img.add(x, y, '#ff9e66', f * (0.5 + 0.5 * Math.sin(x * 0.05 + y)));
    }
  }

  // земля
  drawGround(img, night);

  // деревья на заднем плане (за домом и баней)
  const distantPinePal = night
    ? { dark: '#0c1b26', base: '#10252f', light: '#1a3742', trunk: '#1a1a28', trunkLight: '#2a2a3c' }
    : { dark: '#1c3530', base: '#24443a', light: '#3f6748', trunk: '#3a2a2c', trunkLight: '#5a3c33' };
  smallPine(img, 268, 184, 62, 16, distantPinePal);
  smallPine(img, 284, 186, 46, 13, distantPinePal);
  smallPine(img, 446, 190, 86, 22, distantPinePal);
  smallPine(img, 468, 194, 104, 26, distantPinePal);

  // тропинка и трава (до дома, чтобы дом стоял на траве)
  drawPath(img, night);
  drawGrass(img, night, 11);

  // забор между домом и баней и справа
  const fencePal = night
    ? { base: '#2b253d', light: '#4a4264', dark: '#191528' }
    : { base: '#4f372e', light: '#8a6044', dark: '#2f201e' };
  drawFence(img, 250, 302, 194, fencePal, night);
  drawFence(img, 446, 484, 196, fencePal, night);

  // берёзы
  const birchPal = night
    ? { trunk: '#5f647e', shade: '#3d4260', light: '#8a90ab', mark: '#1c2038', leafDark: '#122a2c', leaf: '#1b3a37', leafLight: '#2b5248' }
    : { trunk: '#e2dac8', shade: '#b3aa97', light: '#f5efdf', mark: '#3b322e', leafDark: '#3c5a3a', leaf: '#5f8045', leafLight: '#9aa658' };
  birch(img, 270, 192, 46, birchPal, 5);

  // дом и баня
  woodpile(img, 444, 180, 3, 3, night);
  drawHouse(img, night);
  drawBanya(img, night);

  // кусты
  const bushPal = night
    ? { dark: '#0c1e24', base: '#132c31', light: '#1f4244' }
    : { dark: '#1d3a2f', base: '#2d5440', light: '#4e7a4b' };
  bush(img, 46, 196, 22, 13, bushPal);
  bush(img, 252, 199, 18, 11, bushPal);
  bush(img, 300, 200, 12, 8, bushPal);
  bush(img, 468, 200, 20, 12, bushPal);

  // фонарный столб
  const postC = night ? '#2a2338' : '#402c29';
  const postHi = night ? '#4a4164' : '#7a523c';
  img.rect(288, 152, 3, 48, postC);
  img.rect(288, 152, 1, 48, postHi);
  img.rect(282, 152, 9, 2, postC);
  img.rect(282, 152, 9, 1, postHi);
  img.rect(279, 154, 2, 2, postC);
  // фонарь
  img.rect(277, 156, 8, 2, postC);
  img.rect(278, 158, 6, 8, night ? '#453a4a' : '#4a3028');
  img.rect(279, 159, 4, 6, '#ffe39a');
  img.rect(280, 160, 2, 4, '#fff9df');
  img.glow(281, 163, night ? 48 : 36, '#ffb24d', night ? 0.62 : 0.48, 2);

  // ночные детали: свет из окон на землю, светлячки, дым из трубы бани
  if (night) {
    // тёплые пятна света на траве
    img.glow(110, 212, 52, '#ff9f45', 0.22, 2);
    img.glow(180, 208, 46, '#ff9f45', 0.2, 2);
    img.glow(72, 205, 28, '#ff9f45', 0.14, 2);
    // светящийся дым из трубы бани
    drawBanyaSmoke(img);
    // светлячки
    const fr = rng(909);
    for (let i = 0; i < 26; i++) {
      const x = 20 + fr() * 440, y = 180 + fr() * 70;
      const c = fr() < 0.5 ? '#ffe066' : '#c8ff7a';
      img.add(x, y, c, 0.95);
      img.glow(x, y, 5, c, 0.35, 2.2);
    }
  }

  // передний план: тёмные травинки по нижним углам
  const fg = night ? '#06121a' : '#12241f';
  for (let i = 0; i < 26; i++) {
    const x = i < 13 ? 4 + i * 5 + Math.floor(r() * 4) : W - 6 - (i - 13) * 5 - Math.floor(r() * 4);
    const h = 10 + Math.floor(r() * 16);
    img.line(x, H - 1, x - 3 + Math.floor(r() * 6), H - h, fg, 1);
    img.line(x + 2, H - 1, x + 2 - 2 + Math.floor(r() * 4), H - h * 0.7, fg, 1);
  }

  img.vignette(night ? 0.36 : 0.3, 2.4);
  return img;
}

function drawBanyaSmoke(img) {
  // клубы пара/дыма из трубы бани (труба на x=401, верх y=68)
  const puffs = [
    [401, 62, 5, 0.85, '#ffe6b0'], [404, 54, 7, 0.8, '#ffd08a'], [399, 44, 9, 0.72, '#f3a874'],
    [407, 34, 11, 0.62, '#c98f95'], [398, 24, 13, 0.5, '#8f7fa8'], [412, 15, 14, 0.36, '#5a608f'],
    [392, 8, 13, 0.26, '#3a4676'], [420, 6, 12, 0.2, '#2f3c6c'],
  ];
  for (const [x, y, rr, a, c] of puffs) img.ellipseBlend(x, y, rr, rr * 0.85, c, a);
  for (const [x, y, rr, a, c] of puffs.slice(0, 5)) img.ellipseBlend(x - rr * 0.25, y - rr * 0.2, rr * 0.55, rr * 0.45, c, a * 0.85);
  // искры
  const r = rng(31);
  for (let i = 0; i < 16; i++) {
    const x = 392 + r() * 24, y = 20 + r() * 42;
    img.add(x, y, '#ffb347', 0.9);
    img.glow(x, y, 4, '#ff8a2a', 0.3, 2);
  }
  img.glow(401, 62, 22, '#ffd27a', 0.4, 2);
}

module.exports = { makeExterior };

if (require.main === module) {
  const path = require('path');
  const out = path.resolve(__dirname, '..', '..', 'www', 'assets', 'bg');
  const which = process.argv[2];
  if (!which || which === 'arrival') { makeExterior(false).save(path.join(out, 'bg_arrival.png'), 3); console.log('saved bg_arrival.png'); }
  if (!which || which === 'night') { makeExterior(true).save(path.join(out, 'bg_exterior_night.png'), 3); console.log('saved bg_exterior_night.png'); }
}
