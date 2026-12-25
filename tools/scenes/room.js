'use strict';
/** Интерьер горницы: холодный (грустный вечер) и тёплый (уютный вечер). */
const { Pix, C, mix, mul, rng } = require('../pixel-engine');

const W = 480, H = 270;

function pal(warm) {
  if (warm) return {
    beam: '#3a2216', beamHi: '#5c3822',
    wall: '#7c4a2b', wallMid: '#8a5431', wallHi: '#ab6c3f', gap: '#3f2417', seam: '#4a2a1a',
    floorTop: '#5e3826', floorBot: '#3c2218', floorHi: '#7c4a2f', floorGap: '#24130e',
    trim: '#e9d7b2', trimShade: '#a58a63',
    curtain: '#c7523c', curtainShade: '#8f342b', curtainHi: '#ee9a66',
    sky: [[0, '#070b22'], [0.45, '#111b45'], [0.8, '#22336b'], [1, '#36467f']],
    frameItem: '#c5943f',
    tableTop: '#8f5732', tableHi: '#bb7a44', tableDark: '#5c3720', tableEdge: '#c98950', tableFront: '#5e3a24', leg: '#48291a',
    cloth: '#b23a36', clothShade: '#7f2829', clothHi: '#e8b866', clothLine: '#f1dfb6',
    bench: '#6f4528', benchHi: '#96633b',
    stove: '#eadcc2', stoveShade: '#c6ae8c', stoveDark: '#8c7460', stoveBase: '#3a2a22', stoveLine: '#f7efdc',
    iron: '#2d2422', ironHi: '#5a4740',
    lampShade: '#f0b14b', lampHi: '#ffe29a', lampDark: '#c47c2a',
    mug: '#f1e8d6', mugShade: '#c7b79a', mugStripe: '#3f66a8',
    plate: '#f3ebd9', plateRim: '#4a6cab', plateShade: '#c8bba2',
    food: '#d4923f', foodHi: '#f6c56c', foodDark: '#9a5f26', berry: '#c23a4a', berryHi: '#f0737c',
    samovar: '#cf9a3c', samovarHi: '#ffe7a6', samovarMid: '#e5b85c', samovarShade: '#8d6526', samovarDark: '#5e411a',
    shelf: '#6b4126', shelfHi: '#9a6338',
    bread: '#d9a259', breadHi: '#f2c886', crust: '#8c5a2c',
  };
  return {
    beam: '#161a2c', beamHi: '#2a3048',
    wall: '#363a54', wallMid: '#3e4260', wallHi: '#545b7e', gap: '#1b1e32', seam: '#22253c',
    floorTop: '#232a42', floorBot: '#141a2e', floorHi: '#35405f', floorGap: '#0c1020',
    trim: '#8f98b4', trimShade: '#5b6482',
    curtain: '#465682', curtainShade: '#2f3c60', curtainHi: '#6b7fae',
    sky: [[0, '#141f44'], [0.4, '#27365f'], [0.75, '#485b87'], [1, '#6c80a8']],
    frameItem: '#5a6484',
    tableTop: '#3d4560', tableHi: '#596388', tableDark: '#262c44', tableEdge: '#657096', tableFront: '#293048', leg: '#1c2238',
    cloth: '#4a5678', clothShade: '#343e5c', clothHi: '#8592b4', clothLine: '#a9b5d2',
    bench: '#333b56', benchHi: '#4d587a',
    stove: '#9199b0', stoveShade: '#727a94', stoveDark: '#4c5470', stoveBase: '#262c44', stoveLine: '#b5bdd4',
    iron: '#1a1f32', ironHi: '#343c56',
    lampShade: '#434b68', lampHi: '#5d6788', lampDark: '#2b314a',
    mug: '#939cb4', mugShade: '#6f7892', mugStripe: '#40548a',
    plate: '#a9b2c8', plateRim: '#465c92', plateShade: '#7f89a4',
    food: '#8a8478', foodHi: '#b3ada0', foodDark: '#5f5a52', berry: '#5a4a68', berryHi: '#7a6888',
    samovar: '#6f7896', samovarHi: '#aab4ce', samovarMid: '#7e88a6', samovarShade: '#4e5674', samovarDark: '#353c58',
    shelf: '#2f3550', shelfHi: '#4e5878',
    bread: '#8d8378', breadHi: '#aea497', crust: '#5f584f',
  };
}

function logWall(img, p) {
  const rowH = 14;
  for (let y = 10, row = 0; y < 176; y += rowH, row++) {
    const hh = Math.min(rowH, 176 - y);
    img.rect(0, y, W, 1, p.wallHi);
    img.rect(0, y + 1, W, hh - 3, row % 2 ? p.wallMid : p.wall);
    img.rect(0, y + 1, W, 2, mix(p.wall, p.wallHi, 0.35));
    img.rect(0, y + hh - 2, W, 2, p.gap);
    const off = (row % 2) * 118 + 44;
    for (let sx = off; sx < W; sx += 236) {
      img.rect(sx, y + 1, 2, hh - 3, p.gap);
      img.rect(sx + 2, y + 1, 1, hh - 3, p.wallHi);
    }
    // мелкие зазубрины/сучки
    const r = rng(100 + row);
    for (let i = 0; i < 6; i++) {
      const x = Math.floor(r() * W), ww = 3 + Math.floor(r() * 8);
      img.rect(x, y + 4 + Math.floor(r() * 5), ww, 1, mix(p.wall, p.gap, 0.35));
    }
  }
  // потолочная балка
  img.rect(0, 0, W, 12, p.beam);
  img.rect(0, 10, W, 2, p.beamHi);
  img.rect(0, 12, W, 3, mul(p.beam, 0.55));
  for (let x = 32; x < W; x += 96) {
    img.rect(x, 0, 10, 14, p.beam);
    img.rect(x, 0, 2, 14, p.beamHi);
    img.rect(x + 9, 0, 1, 14, mul(p.beam, 0.5));
  }
  // плинтус
  img.rect(0, 172, W, 4, p.beam);
  img.rect(0, 172, W, 1, p.beamHi);
}

function floor(img, p) {
  img.vgrad(0, 176, W, 94, [[0, p.floorTop], [0.45, mix(p.floorTop, p.floorBot, 0.5)], [1, p.floorBot]]);
  const rows = [181, 188, 197, 207, 219, 233, 249, 266];
  for (const y of rows) {
    img.rect(0, y, W, 1, p.floorGap);
    img.rect(0, y + 1, W, 1, p.floorHi);
  }
  for (let k = -7; k <= 7; k++) {
    img.line(240 + k * 26, 177, 240 + k * 78, 270, p.floorGap, 1);
  }
  // блики на полу
  const r = rng(8);
  for (let i = 0; i < 24; i++) {
    const x = Math.floor(r() * W), y = 182 + Math.floor(r() * 80);
    img.rect(x, y, 2 + Math.floor(r() * 4), 1, p.floorHi);
  }
}

function picture(img, p, warm) {
  const x = 302, y = 50, w = 42, h = 36;
  img.rect(x - 3, y - 3, w + 6, h + 6, mul(p.frameItem, 0.55));
  img.rect(x - 2, y - 2, w + 4, h + 4, p.frameItem);
  img.rect(x - 2, y - 2, w + 4, 1, mix(p.frameItem, '#ffffff', 0.35));
  // сюжет: домик у озера
  img.vgrad(x, y, w, h, [[0, warm ? '#2a3a6a' : '#1c2646'], [0.5, warm ? '#b85f7a' : '#3c4a76'], [0.75, warm ? '#f0a56b' : '#5c6c9a'], [1, warm ? '#f7cf86' : '#7486b0']]);
  // солнце/луна
  img.circle(x + 30, y + 11, 4, warm ? '#ffe8a8' : '#cfd9f0');
  // холмы
  img.poly([[x, y + 26], [x + 12, y + 19], [x + 24, y + 24], [x + 34, y + 18], [x + w, y + 23], [x + w, y + h], [x, y + h]], warm ? '#5a4a4a' : '#2c3654');
  img.poly([[x, y + 30], [x + 16, y + 25], [x + 30, y + 29], [x + w, y + 26], [x + w, y + h], [x, y + h]], warm ? '#3a3a38' : '#222a44');
  // озеро
  img.rect(x, y + 30, w, 6, warm ? '#d98a5a' : '#4a5a84');
  img.rect(x + 26, y + 29, 3, 1, '#ffe8a8'); img.rect(x + 24, y + 32, 5, 1, warm ? '#ffe0a0' : '#9fb0d8');
  // домик
  img.rect(x + 10, y + 22, 10, 7, warm ? '#3a2a2a' : '#1c2238');
  img.poly([[x + 9, y + 22], [x + 15, y + 17], [x + 21, y + 22]], warm ? '#5a3230' : '#232c48');
  img.rect(x + 13, y + 24, 3, 3, warm ? '#ffcf6a' : '#8fa4d0');
  // стекло: блик
  img.line(x + 6, y + h - 10, x + 20, y + 4, '#ffffff', 1);
  img.blend(x + 7, y + h - 10, '#ffffff', 0.5);
  img.blend(x + 8, y + h - 10, '#ffffff', 0.3);
}

function shelf(img, p, warm) {
  const y = 78;
  // полка
  img.rect(18, y, 88, 4, p.shelf);
  img.rect(18, y, 88, 1, p.shelfHi);
  img.rect(18, y + 4, 88, 1, mul(p.shelf, 0.55));
  // кронштейны
  img.poly([[26, y + 5], [34, y + 5], [26, y + 15]], mul(p.shelf, 0.8));
  img.poly([[94, y + 5], [86, y + 5], [94, y + 15]], mul(p.shelf, 0.8));
  // банка с огурцами
  img.rect(27, y - 20, 12, 20, warm ? '#93b39b' : '#4f6480');
  img.rect(27, y - 20, 2, 20, warm ? '#b9d2bb' : '#657c9a');
  img.rect(28, y - 16, 10, 14, warm ? '#5d8a58' : '#3c5670');
  for (let i = 0; i < 5; i++) img.ellipse(31 + (i % 2) * 4, y - 4 - i * 3, 2.2, 2.6, warm ? '#7fae63' : '#4b6a7e');
  img.rect(26, y - 23, 14, 3, warm ? '#b98a3a' : '#566184');
  img.rect(30, y - 25, 6, 2, warm ? '#d6a54a' : '#6b779c');
  // банка с мёдом
  img.rect(44, y - 15, 11, 15, warm ? '#e2a93e' : '#586385');
  img.rect(44, y - 15, 2, 15, warm ? '#ffd77a' : '#7986ab');
  img.rect(43, y - 18, 13, 3, warm ? '#8a5a2a' : '#3f4868');
  img.rect(46, y - 10, 7, 5, warm ? '#f6cd77' : '#7b89ae');
  // тёмная бутылка
  img.rect(60, y - 24, 6, 24, warm ? '#3f5a3a' : '#262f4c');
  img.rect(61, y - 24, 1, 24, warm ? '#6a8a5a' : '#3a4668');
  img.rect(62, y - 29, 2, 5, warm ? '#3f5a3a' : '#262f4c');
  img.rect(61, y - 30, 4, 2, warm ? '#8a6a3a' : '#4c587c');
  // стопка тарелок
  for (let i = 0; i < 4; i++) {
    img.ellipse(80, y - 2 - i * 3, 13 - i, 2.2, p.plate);
    img.ellipse(80, y - 2 - i * 3, 9 - i, 1.3, p.plateShade);
  }
  // сушёные травы под полкой
  const herb = warm ? ['#4e6b3a', '#6c8a4a', '#394f2c'] : ['#2c3c46', '#3a4c58', '#202e3a'];
  for (const [hx, hh] of [[30, 24], [60, 20], [74, 26]]) {
    img.rect(hx, y + 5, 1, 5, p.shelf);
    img.ellipse(hx, y + 8 + hh * 0.55, 5, hh * 0.5, herb[0]);
    img.ellipse(hx - 2, y + 7 + hh * 0.45, 3, hh * 0.36, herb[1]);
    img.ellipse(hx + 2, y + 9 + hh * 0.62, 2.5, hh * 0.3, herb[2]);
    for (let k = 0; k < 6; k++) img.set(hx - 3 + k, y + 8 + hh * 0.8 + (k % 2), herb[1]);
  }
}

function windowView(img, p, warm, x, y, w, h) {
  img.vgrad(x, y, w, h, p.sky, false);
  if (warm) {
    // звёзды и луна
    const r = rng(51);
    for (let i = 0; i < 34; i++) {
      const sx = x + Math.floor(r() * w), sy = y + Math.floor(r() * h * 0.72);
      img.add(sx, sy, r() < 0.4 ? '#ffe9c4' : '#ffffff', 0.45 + r() * 0.5);
    }
    // луна
    for (let yy = y + 8; yy <= y + 24; yy++) for (let xx = x + 50; xx <= x + 68; xx++) {
      const dx = xx - (x + 59), dy = yy - (y + 16);
      const inside = dx * dx + dy * dy <= 36;
      const sx = xx - (x + 62), sy = yy - (y + 14);
      if (inside && sx * sx + sy * sy > 25) img.set(xx, yy, '#f7efd0');
    }
    img.glow(x + 60, y + 15, 20, '#9fb0e8', 0.22, 2);
  } else {
    // холодные облака
    img.ellipse(x + 22, y + 20, 18, 5, '#3f507c');
    img.ellipse(x + 30, y + 18, 12, 4, '#526494');
    img.ellipse(x + 58, y + 44, 20, 5, '#394a76');
    img.ellipse(x + 64, y + 42, 11, 3, '#4c5e8c');
  }
  // лес за окном
  const tree = warm ? '#0b1330' : '#1a2442';
  const tree2 = warm ? '#111c3e' : '#232e50';
  for (let i = 0; i < 9; i++) {
    const tx = x + 4 + i * 10 + (i % 2) * 3, th = 22 + ((i * 7) % 4) * 5;
    for (let t = 0; t < 3; t++) {
      const ty = y + h - 14 - th + t * th * 0.26;
      const hw = 3 + t * 3;
      img.poly([[tx, ty], [tx - hw, ty + th * 0.36], [tx + hw, ty + th * 0.36]], t === 0 ? tree : tree2);
    }
  }
  img.rect(x, y + h - 14, w, 14, tree2);
  // тёплый отблеск на стекле (в тёплой комнате)
  if (warm) {
    img.blend(x + 6, y + h - 8, '#ffb45a', 0.16);
    img.blend(x + 7, y + h - 7, '#ffb45a', 0.12);
  }
}

function windowFrame(img, p, warm) {
  const x = 184, y = 30, w = 92, h = 84; // внешняя рама
  const gx = x + 8, gy = y + 8, gw = w - 16, gh = h - 16;
  // проём
  img.rect(x, y, w, h, p.trimShade);
  img.rect(x + 2, y + 2, w - 4, h - 4, p.trim);
  img.frame(x + 2, y + 2, w - 4, h - 4, p.trimShade, 1);
  // стекло
  windowView(img, p, warm, gx, gy, gw, gh);
  // внутренняя тень сверху
  img.shade(gx, gy, gw, 3, 0.72);
  // переплёт
  const mx = gx + Math.floor(gw / 2) - 2, my = gy + Math.floor(gh * 0.44);
  img.rect(mx, gy, 4, gh, p.trim);
  img.rect(mx, gy, 1, gh, p.trimShade);
  img.rect(gx, my, gw, 4, p.trim);
  img.rect(gx, my + 3, gw, 1, p.trimShade);
  // подоконник
  img.rect(x - 8, y + h, w + 16, 6, p.trim);
  img.rect(x - 8, y + h, w + 16, 2, mix(p.trim, '#ffffff', 0.3));
  img.rect(x - 8, y + h + 6, w + 16, 2, p.trimShade);
  // карниз и шторы
  img.rect(x - 14, y - 8, w + 28, 4, p.shelf);
  img.rect(x - 14, y - 8, w + 28, 1, p.shelfHi);
  img.circle(x - 15, y - 6, 3, p.shelfHi);
  img.circle(x + w + 15, y - 6, 3, p.shelfHi);
  for (const side of [0, 1]) {
    const cx0 = side === 0 ? x - 12 : x + w + 12;
    const dir = side === 0 ? 1 : -1;
    for (let yy = y - 5; yy < y + h + 6; yy++) {
      const fold = Math.round(1.5 * Math.sin(yy * 0.33 + side));
      const len = 26 + Math.round(4 * Math.sin(yy * 0.21 + side * 2)) + fold;
      for (let k = 0; k < len; k++) {
        const tx = cx0 + dir * k;
        const stripe = (k + Math.round(yy * 0.05)) % 5;
        img.set(tx, yy, stripe === 0 ? p.curtainHi : stripe === 2 || stripe === 3 ? p.curtainShade : p.curtain);
      }
    }
  }
  // блик на стекле
  img.blend(gx + 6, gy + 8, '#ffffff', 0.18); img.blend(gx + 7, gy + 8, '#ffffff', 0.18);
  img.blend(gx + 6, gy + 9, '#ffffff', 0.14);
}

function lamp(img, p, warm, on) {
  const x = 112, top = 34, bot = 58;
  img.rect(x - 2, 12, 4, top - 12, p.beam);
  img.rect(x - 4, top - 4, 8, 4, p.iron);
  // абажур (трапеция)
  for (let yy = top; yy <= bot; yy++) {
    const t = (yy - top) / (bot - top);
    const hw = Math.round(8 + t * 20);
    for (let xx = x - hw; xx <= x + hw; xx++) {
      const k = (xx - (x - hw)) / (2 * hw);
      let c = p.lampShade;
      const stripe = Math.round(k * 8) % 3;
      if (stripe === 1) c = p.lampShade;
      else c = mix(p.lampShade, p.lampDark, 0.55);
      if (on && k > 0.2 && k < 0.55) c = mix(c, p.lampHi, 0.65 - t * 0.3);
      img.set(xx, yy, c);
    }
  }
  img.rect(x - 28, bot, 57, 2, on ? p.lampHi : p.lampDark);
  if (on) {
    img.rect(x - 6, bot + 2, 13, 4, '#fff2c0');
    img.rect(x - 2, bot + 2, 5, 5, '#ffffff');
  }
}

function stringLights(img, warm) {
  if (!warm) return;
  const colors = ['#ffd45a', '#ff6b5a', '#6dff9a', '#6db8ff', '#ff9ad5', '#ffb347'];
  const xs = [0, 42, 86, 128, 172, 214, 258, 300, 344, 388];
  let ci = 0;
  for (let i = 0; i + 1 < xs.length; i++) {
    const x0 = xs[i], x1 = xs[i + 1], sag = 13;
    let prev = null;
    for (let x = x0; x <= x1; x++) {
      const t = (x - x0) / (x1 - x0);
      const y = 16 + sag * 4 * t * (1 - t);
      img.set(x, Math.round(y), '#2a1810');
      const mid = Math.round(y) + 2;
      if (x === Math.round((x0 + x1) / 2) || x === x0 || x === x1) {
        // лампочка
        const c = colors[ci % colors.length]; ci++;
        img.rect(x - 1, mid, 3, 1, '#2a1810');
        img.rect(x - 2, mid + 1, 5, 4, c);
        img.rect(x - 1, mid + 2, 2, 2, mix(c, '#ffffff', 0.6));
        img.glow(x, mid + 3, 11, c, 0.4, 2);
      }
    }
  }
}

function stove(img, p, warm) {
  // печь справа
  const bx = 384, by = 88, bw = 110;
  // дымоход до потолка
  img.rect(398, 12, 90, by - 12, p.stove);
  img.rect(398, 12, 10, by - 12, p.stoveLine);
  img.rect(398, 12, 3, by - 12, p.stoveShade);
  // тело печи
  img.rect(bx, by, bw, 142, p.stove);
  img.rect(bx, by, 14, 142, p.stoveLine);
  img.rect(bx + 6, by, 8, 142, p.stove);
  img.rect(462, by, 32, 142, p.stoveShade);
  img.rect(470, by, 24, 142, mul(p.stoveShade, 0.9));
  // карниз-лежанка
  img.rect(374, by - 8, 120, 10, p.stove);
  img.rect(374, by - 8, 120, 2, p.stoveLine);
  img.rect(374, by + 2, 120, 3, p.stoveDark);
  // швы/трещинки
  for (let i = 0; i < 5; i++) {
    const yy = by + 18 + i * 22;
    img.rect(bx + 4, yy, 10, 1, p.stoveShade);
    img.rect(468, yy + 8, 16, 1, mul(p.stoveShade, 0.85));
  }
  // подпечье
  img.rect(bx - 4, 222, bw + 8, 8, p.stoveBase);
  img.rect(bx - 4, 222, bw + 8, 1, p.stoveDark);

  // топка: арка
  const fx = 404, fy = 144, fw = 54, fh = 58;
  function archPath(grow, color) {
    for (let yy = fy - grow; yy < fy + fh + grow; yy++) {
      for (let xx = fx - grow; xx < fx + fw + grow; xx++) {
        const r = fw / 2 + grow;
        const cy = fy + r;
        let inside;
        if (yy < cy) { const dx = xx + 0.5 - (fx + fw / 2); inside = dx * dx + (yy - cy) * (yy - cy) <= r * r; }
        else inside = true;
        if (inside) img.set(xx, yy, color);
      }
    }
  }
  archPath(5, p.stoveDark);
  archPath(2, p.ironHi);
  archPath(0, p.iron);
  if (warm) {
    // огонь в топке
    for (let yy = fy + 8; yy < fy + fh; yy++) for (let xx = fx; xx < fx + fw; xx++) {
      const dx = xx - (fx + fw / 2);
      const r = fw / 2;
      if (yy < fy + r && dx * dx + (yy - (fy + r)) * (yy - (fy + r)) > (r - 1) * (r - 1)) continue;
      const n = Math.sin(xx * 0.5) * 3 + Math.sin(xx * 0.21 + yy * 0.17) * 4;
      const t = (yy - fy - 8) / (fh - 8);
      let c;
      if (t + n * 0.012 < 0.28) c = '#fff3a8';
      else if (t + n * 0.012 < 0.5) c = '#ffd35a';
      else if (t + n * 0.012 < 0.78) c = '#ff8f2a';
      else c = '#c24a1c';
      img.set(xx, yy, c);
    }
    // язычки пламени
    for (const [px, ph, pw] of [[418, 20, 4], [430, 28, 5], [442, 18, 4]]) {
      img.poly([[px - pw, fy + fh - 6], [px, fy + fh - 6 - ph], [px + pw, fy + fh - 6]], '#ffb23a');
      img.poly([[px - pw * 0.5, fy + fh - 6], [px, fy + fh - 10 - ph * 0.6], [px + pw * 0.5, fy + fh - 6]], '#ffe37a');
    }
    // решётка-заслонка приоткрыта (полоски)
    for (let xx = fx + 6; xx < fx + fw; xx += 9) img.rect(xx, fy + fh - 8, 1, 8, p.iron);
    img.glow(fx + fw / 2, fy + 28, 70, '#ff8a2a', 0.5, 2);
    img.glow(fx + fw / 2, fy + 30, 26, '#ffd35a', 0.5, 2);
  } else {
    // закрытая чугунная дверца
    archPath(0, p.iron);
    for (let yy = fy + 10; yy < fy + fh - 4; yy += 9) {
      const r = fw / 2;
      for (let xx = fx + 2; xx < fx + fw - 2; xx++) {
        const cy = fy + r;
        const insideArch = yy >= cy || (xx + 0.5 - (fx + fw / 2)) ** 2 + (yy - cy) ** 2 <= (r - 2) ** 2;
        if (insideArch) img.set(xx, yy, p.ironHi);
      }
    }
    archPath(0, p.iron);
    img.rect(fx + fw - 14, fy + 34, 7, 3, '#59627e');
    for (const [rx, ry] of [[fx + 7, fy + fh - 8], [fx + fw - 8, fy + fh - 8], [fx + 8, fy + 34], [fx + fw - 8, fy + 34]]) img.set(rx, ry, '#59627e');
    img.glow(fx + fw / 2, fy + 28, 40, '#5c7fc0', 0.16, 2);
  }

  // чугунок на печи
  const px = 402, py = 80;
  img.rect(px - 17, py - 14, 34, 16, p.iron);
  img.rect(px - 17, py - 14, 6, 16, p.ironHi);
  img.rect(px - 19, py - 17, 38, 4, p.ironHi);
  img.rect(px - 10, py - 21, 20, 4, p.iron);
  img.rect(px - 4, py - 24, 8, 3, p.ironHi);
  img.rect(px - 20, py - 10, 5, 3, p.iron);
  img.rect(px + 15, py - 10, 5, 3, p.iron);
  if (warm) {
    // пар из чугунка
    img.ellipseBlend(px - 2, py - 32, 5, 6, '#fff1d6', 0.3);
    img.ellipseBlend(px + 4, py - 40, 6, 7, '#fff1d6', 0.22);
    img.ellipseBlend(px - 1, py - 48, 7, 6, '#fff1d6', 0.14);
  }
  // чайник
  const kx = 446, ky = 82;
  img.ellipse(kx, ky - 6, 12, 10, warm ? '#b7b2aa' : '#586182');
  img.ellipse(kx - 3, ky - 8, 5, 6, warm ? '#e3ded4' : '#7c87a8');
  img.rect(kx - 4, ky - 19, 8, 4, warm ? '#8f8a82' : '#454d6c');
  img.rect(kx - 2, ky - 22, 4, 3, warm ? '#d0cbc0' : '#6c7698');
  img.poly([[kx + 10, ky - 8], [kx + 19, ky - 14], [kx + 20, ky - 11], [kx + 12, ky - 4]], warm ? '#a39e96' : '#4c5576');
  img.rect(kx - 14, ky - 5, 25, 2, warm ? '#f3efe6' : '#8a94b6');
}

function samovar(img, p, warm, cx, baseY) {
  // поддон и ножки
  img.ellipse(cx, baseY, 21, 4, p.samovarShade);
  img.ellipse(cx, baseY - 1, 20, 3, p.samovarMid);
  img.rect(cx - 17, baseY - 5, 4, 5, p.samovarShade);
  img.rect(cx + 13, baseY - 5, 4, 5, p.samovarShade);
  // корпус
  const top = baseY - 44;
  for (let yy = top; yy < baseY - 4; yy++) {
    const t = (yy - top) / (baseY - 4 - top);
    const hw = 11 + Math.sin(t * 3.14) * 5 + (1 - t) * 3;
    for (let xx = Math.round(cx - hw); xx <= Math.round(cx + hw); xx++) {
      const k = (xx - (cx - hw)) / (2 * hw);
      let c = p.samovar;
      if (k < 0.28) c = mix(p.samovar, p.samovarHi, 0.75);
      else if (k < 0.45) c = p.samovarMid;
      else if (k > 0.8) c = p.samovarShade;
      if (Math.abs(k - 0.36) < 0.04) c = p.samovarHi;
      img.set(xx, yy, c);
    }
  }
  // верхняя чаша и крышка
  img.ellipse(cx, top, 15, 4, p.samovarMid);
  img.ellipse(cx, top - 1, 12, 3, p.samovarHi);
  img.rect(cx - 10, top - 7, 20, 5, p.samovar);
  img.ellipse(cx, top - 8, 10, 3, p.samovarHi);
  img.rect(cx - 2, top - 14, 4, 5, p.samovarShade);
  img.circle(cx, top - 15, 2.4, p.samovarHi);
  // ручки
  for (const s of [-1, 1]) {
    for (let i = 0; i < 10; i++) {
      const a = (i / 9) * Math.PI;
      const rx = cx + s * (17 + Math.sin(a) * 5), ry = top + 9 + Math.cos(a) * 8;
      img.circle(rx, ry, 1.4, p.samovarShade);
    }
  }
  // кран-носик
  img.rect(cx - 22, baseY - 22, 9, 4, p.samovarShade);
  img.rect(cx - 24, baseY - 22, 4, 7, p.samovarShade);
  img.rect(cx - 24, baseY - 22, 2, 7, p.samovarHi);
  img.rect(cx - 19, baseY - 27, 3, 5, p.samovarShade);
  // блик
  img.rect(cx - 7, top + 8, 2, 22, p.samovarHi);
  img.rect(cx - 5, top + 10, 1, 14, p.samovarMid);
  if (warm) {
    img.ellipseBlend(cx - 2, top - 24, 6, 7, '#fff3dc', 0.3);
    img.ellipseBlend(cx + 4, top - 34, 7, 8, '#fff3dc', 0.2);
    img.ellipseBlend(cx - 3, top - 46, 8, 7, '#fff3dc', 0.12);
  }
}

function mug(img, p, warm, cx, baseY, scale = 1) {
  const w = Math.round(12 * scale), h = Math.round(14 * scale);
  img.rect(cx - w / 2, baseY - h, w, h, p.mug);
  img.rect(cx - w / 2, baseY - h, 2, h, mix(p.mug, '#ffffff', 0.45));
  img.rect(cx + w / 2 - 3, baseY - h, 3, h, p.mugShade);
  img.rect(cx - w / 2, baseY - Math.round(h * 0.5), w, 2, p.mugStripe);
  img.rect(cx - w / 2, baseY - h, w, 1, p.mugShade);
  // ручка
  img.frame(cx + w / 2 - 1, baseY - h + 3, 6, Math.round(h * 0.55), p.mug, 2);
  if (warm) {
    img.ellipseBlend(cx, baseY - h - 6, 4, 5, '#fff3dc', 0.34);
    img.ellipseBlend(cx + 3, baseY - h - 12, 4, 5, '#fff3dc', 0.24);
    img.ellipseBlend(cx - 2, baseY - h - 19, 5, 5, '#fff3dc', 0.14);
  }
}

function plate(img, p, cx, cy, rx, ry) {
  img.ellipse(cx, cy + 1, rx, ry, mul(p.plateShade, 0.7)); // тень
  img.ellipse(cx, cy, rx, ry, p.plate);
  img.ellipse(cx, cy, rx - 3, ry - 1.4, p.plateRim);
  img.ellipse(cx, cy, rx - 4.5, ry - 2.2, p.plate);
  img.ellipse(cx, cy + 0.6, rx - 7, ry - 3, p.plateShade);
  // блик
  img.rect(cx - rx * 0.55, cy - ry * 0.55, Math.max(2, rx * 0.3), 1, '#ffffff');
}

function foodPastries(img, p, cx, cy, rx, ry) {
  plate(img, p, cx, cy, rx, ry);
  // пирожки/булочки
  const buns = [[-10, -3], [0, -5], [9, -2], [-4, 1], [5, 2]];
  for (const [ox, oy] of buns) {
    img.ellipse(cx + ox, cy + oy - 2, 6, 4.5, p.foodDark);
    img.ellipse(cx + ox, cy + oy - 3, 5.5, 4, p.food);
    img.ellipse(cx + ox - 1, cy + oy - 4, 3, 2, p.foodHi);
    img.rect(cx + ox - 1, cy + oy - 6, 2, 1, p.foodDark);
  }
  // ягодки
  for (const [ox, oy] of [[-15, 0], [15, 1], [1, 4]]) {
    img.circle(cx + ox, cy + oy - 3, 1.6, p.berry);
    img.set(cx + ox - 1, cy + oy - 4, p.berryHi);
  }
}

function foodBlini(img, p, cx, cy, rx, ry) {
  plate(img, p, cx, cy, rx, ry);
  for (let i = 0; i < 4; i++) {
    img.ellipse(cx, cy - 2 - i * 2.2, 14 - i, 3.6, i % 2 ? p.food : p.foodHi);
    img.ellipse(cx, cy - 3 - i * 2.2, 11 - i, 2.2, mix(p.food, p.foodHi, 0.55));
  }
  img.ellipse(cx, cy - 11, 6, 2.2, p.berry);
  img.ellipse(cx - 2, cy - 12, 3, 1.2, p.berryHi);
  img.ellipse(cx + 3, cy - 12, 2, 1.2, p.berryHi);
}

function tableSet(img, p, warm) {
  // задняя лавка (видна над столом)
  img.rect(118, 168, 244, 8, p.bench);
  img.rect(118, 168, 244, 2, p.benchHi);
  img.rect(118, 175, 244, 1, mul(p.bench, 0.6));

  // столешница (трапеция)
  const top = [[128, 172], [352, 172], [416, 226], [64, 226]];
  img.poly(top, p.tableTop);
  // текстура дерева вдоль перспективы
  for (let i = 0; i < 9; i++) {
    const t = (i + 0.5) / 9;
    const y = 172 + (226 - 172) * t;
    const xl = 128 + (64 - 128) * t, xr = 352 + (416 - 352) * t;
    const r = rng(i + 3);
    for (let k = 0; k < 14; k++) {
      const xx = xl + r() * (xr - xl), len = 8 + r() * 30;
      img.rect(xx, y, len, 1, k % 2 ? p.tableDark : p.tableHi);
    }
  }
  // блик по левому краю
  img.poly([[128, 172], [150, 172], [92, 226], [64, 226]], p.tableHi);
  img.rect(64, 224, 352, 2, p.tableEdge);
  // передняя кромка
  img.rect(64, 226, 352, 12, p.tableFront);
  img.rect(64, 226, 352, 1, p.tableEdge);
  for (let x = 76; x < 410; x += 46) img.rect(x, 229, 1, 9, mul(p.tableFront, 0.7));
  // ножки
  img.rect(74, 238, 12, 28, p.leg); img.rect(74, 238, 2, 28, p.tableEdge);
  img.rect(392, 238, 12, 28, p.leg); img.rect(392, 238, 2, 28, p.tableEdge);
  img.rect(160, 238, 9, 22, mul(p.leg, 0.8)); img.rect(310, 238, 9, 22, mul(p.leg, 0.8));

  // дорожка-рушник
  img.poly([[214, 172], [266, 172], [306, 226], [176, 226]], p.cloth);
  // полосы по краям
  img.poly([[216, 172], [220, 172], [184, 226], [178, 226]], p.clothLine);
  img.poly([[260, 172], [264, 172], [302, 226], [296, 226]], p.clothLine);
  // орнамент-ромбы
  for (const [dy, ds] of [[-14, 7], [2, 10], [20, 13]]) {
    const cx = 240, cy = 200 + dy;
    img.poly([[cx, cy - ds], [cx + ds * 1.25, cy], [cx, cy + ds], [cx - ds * 1.25, cy]], p.clothHi);
    img.poly([[cx, cy - ds + 3], [cx + ds * 1.25 - 4, cy], [cx, cy + ds - 3], [cx - ds * 1.25 + 4, cy]], p.cloth);
    img.circle(cx, cy, 2.2, p.clothLine);
  }
  // свисающая часть
  img.rect(176, 226, 130, 4, mul(p.cloth, 0.8));
  img.rect(176, 230, 130, 12, p.clothShade);
  for (let x = 180; x < 304; x += 14) img.rect(x, 231, 8, 10, p.cloth);
  for (let x = 182; x < 304; x += 10) img.rect(x, 236, 4, 1, p.clothHi);
  for (let x = 176; x < 306; x += 6) img.rect(x, 242, 3, 3, p.clothShade);
  img.rect(176, 230, 130, 1, p.clothHi);

  // предметы на столе
  samovar(img, p, warm, 332, 198);
  if (warm) {
    foodPastries(img, p, 132, 206, 27, 8);
    foodBlini(img, p, 356, 214, 24, 7);
    // хлеб на доске сзади
    plate(img, p, 176, 186, 18, 5);
    img.ellipse(170, 182, 9, 5, p.foodDark); img.ellipse(170, 181, 8.5, 4.2, p.food); img.ellipse(168, 179.5, 4, 2, p.foodHi);
    img.ellipse(181, 182, 8, 4.6, p.crust); img.ellipse(181, 181, 7.5, 3.8, p.food); img.ellipse(180, 179.5, 3.5, 1.8, p.foodHi);
    mug(img, p, true, 204, 202, 1);
    mug(img, p, true, 288, 206, 1);
    mug(img, p, true, 304, 220, 1.05);
  } else {
    // пустая посуда, грустно
    plate(img, p, 132, 206, 27, 8);
    img.ellipse(128, 204, 8, 3.5, p.plateShade);
    img.rect(136, 204, 5, 1, p.crust);
    plate(img, p, 356, 214, 24, 7);
    img.ellipse(352, 213, 7, 2.6, p.plateShade);
    // одинокая горбушка на дощечке
    plate(img, p, 176, 186, 18, 5);
    img.ellipse(173, 183, 7, 4.2, p.crust); img.ellipse(173, 182, 6.2, 3.4, p.bread); img.ellipse(172, 181, 3, 1.6, p.breadHi);
    mug(img, p, false, 204, 202, 1);
    mug(img, p, false, 288, 206, 1);
    mug(img, p, false, 304, 220, 1.05);
  }
  // свеча
  img.rect(238, 178, 5, 3, p.samovarShade);
  img.rect(240, 174, 1, 4, p.samovarHi);
  if (warm) {
    img.rect(238, 164, 5, 10, '#f3e6c4');
    img.rect(238, 164, 1, 10, '#fff8e0');
    img.ellipse(240.5, 160, 2.2, 3.5, '#ffcf4a');
    img.ellipse(240.5, 161, 1.1, 2, '#fff6c0');
    img.glow(240, 160, 26, '#ffb347', 0.5, 2);
  } else {
    img.rect(238, 168, 5, 6, '#8a94ac');
    img.rect(238, 168, 1, 6, '#b0bbd4');
    img.rect(240, 165, 1, 3, '#40485e');
  }

  // лавки по бокам (передний план)
  for (const side of [0, 1]) {
    const bx = side === 0 ? 0 : 420;
    img.rect(bx, 208, 60, 9, p.bench);
    img.rect(bx, 208, 60, 2, p.benchHi);
    img.rect(bx, 217, 60, 2, mul(p.bench, 0.55));
    img.rect(side === 0 ? 40 : 422, 219, 8, 38, mul(p.bench, 0.8));
    img.rect(side === 0 ? 40 : 422, 219, 2, 38, p.benchHi);
  }
}

function lightShaft(img, color, alpha) {
  // холодный луч из окна на пол (квадрами с блендом)
  const quad = [[192, 116], [270, 116], [352, 268], [84, 268]];
  img.polyBlend ? img.polyBlend(quad, color, alpha) : (() => {
    let minY = 116, maxY = 268;
    for (let y = minY; y <= maxY; y++) {
      const t = (y - 116) / (268 - 116);
      const xl = 192 + (84 - 192) * t, xr = 270 + (352 - 270) * t;
      for (let x = Math.round(xl); x <= Math.round(xr); x++) {
        const n = (Math.sin(x * 0.31 + y * 0.17) * 0.5 + 0.5) * 0.4 + 0.6;
        img.blend(x, y, color, alpha * n);
      }
    }
  })();
  // пятно на полу
  img.ellipseBlend(214, 238, 96, 26, color, alpha * 1.6);
}

function makeRoom(warm) {
  const p = pal(warm);
  const img = new Pix(W, H, '#000000');
  logWall(img, p);
  floor(img, p);

  // холодный/тёплый фон-градиент по стене: мягкое свечение
  if (warm) {
    // общий тёплый тон
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const d = Math.sqrt((x - 120) ** 2 + (y - 60) ** 2);
      const f = Math.max(0, 1 - d / 420) * 0.2;
      img.add(x, y, '#ff9d3c', f);
    }
  } else {
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const d = Math.sqrt((x - 236) ** 2 + (y - 70) ** 2);
      const f = Math.max(0, 1 - d / 330) * 0.16;
      img.add(x, y, '#5f86c8', f);
    }
  }

  shelf(img, p, warm);
  picture(img, p, warm);
  windowFrame(img, p, warm);
  stove(img, p, warm);
  lamp(img, p, warm, warm);
  stringLights(img, warm);
  tableSet(img, p, warm);

  if (warm) {
    // свет от лампы
    img.glow(112, 62, 130, '#ffb14a', 0.42, 2);
    img.glow(112, 58, 46, '#ffe08a', 0.55, 2.2);
    // тёплые пятна на столе и стене
    img.glow(240, 200, 120, '#ffb45a', 0.12, 2);
    img.glow(200, 100, 150, '#ff9d45', 0.1, 2);
    // в окне — холодный ночной свет (лёгкий контраст)
    img.glow(230, 74, 62, '#4a67b0', 0.12, 2);
  } else {
    // холодный свет из окна
    img.glow(230, 74, 88, '#7fa2e0', 0.34, 2);
    lightShaft(img, '#9dbcee', 0.085);
    img.glow(232, 74, 30, '#bcd2f6', 0.1, 2);
    // оконная рама слегка подсвечена
    img.rect(188, 122, 84, 1, '#c7d6f2');
  }

  img.vignette(warm ? 0.34 : 0.42, 2.4);
  return img;
}

module.exports = { makeRoom };

if (require.main === module) {
  const path = require('path');
  const out = path.resolve(__dirname, '..', '..', 'www', 'assets', 'bg');
  const which = process.argv[2];
  if (!which || which === 'warm') { makeRoom(true).save(path.join(out, 'bg_room_warm.png'), 3); console.log('saved bg_room_warm.png'); }
  if (!which || which === 'cold') { makeRoom(false).save(path.join(out, 'bg_room_cold.png'), 3); console.log('saved bg_room_cold.png'); }
}
