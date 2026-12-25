'use strict';
/** Интерьер бани: холодная (нетопленая) и жаркая (с паром и огнём). */
const { Pix, C, mix, mul, rng } = require('../pixel-engine');

const W = 480, H = 270;

function pal(warm) {
  if (warm) return {
    wall: '#7a4024', wallMid: '#8c4b29', wallHi: '#b96a38', gap: '#3e1c10', seam: '#502616',
    beam: '#33180f', beamHi: '#6a341c',
    post: '#5e3019', postHi: '#9a5229', postDark: '#33180e',
    benchTop: '#9c5a30', benchHi: '#e09a56', benchMid: '#b86c3a', benchDark: '#68381d', benchFascia: '#7c4424', benchFasciaHi: '#d18a4c',
    floorTop: '#5a2e1b', floorBot: '#2c130c', floorHi: '#96542c', floorGap: '#150806',
    frame: '#c98d5c', frameShade: '#7c4a2c', frameHi: '#f0b67c',
    sky: [[0, '#141235'], [0.5, '#2a2158'], [1, '#4c3470']],
    metal: '#3a2a2a', metalHi: '#7a5444', metalDark: '#1e1414', pipe: '#4c342e', pipeHi: '#a06a4c', pipeDark: '#281814',
    brick: '#6a3a2a', brickDark: '#3e2118',
    stone: '#5a4642', stoneHi: '#8c6a5c', stoneLit: '#e08a4a',
    bucket: '#a05e32', bucketHi: '#e09a58', bucketDark: '#5e341c', hoop: '#33201c', water: '#e08a3a', waterHi: '#ffe08a',
    broom: '#7a7a38', broomHi: '#c2b258', broomDark: '#433f22', rope: '#8a5a30',
    fireCore: '#fff6c0', fire1: '#ffd35a', fire2: '#ff8f2a', fire3: '#d2541c', fire4: '#7a1e10',
  };
  return {
    wall: '#2c354b', wallMid: '#323d57', wallHi: '#4b5876', gap: '#141a2c', seam: '#1c2438',
    beam: '#121728', beamHi: '#2e3852',
    post: '#232c44', postHi: '#42506f', postDark: '#111726',
    benchTop: '#3e4a68', benchHi: '#7186b0', benchMid: '#4e5c80', benchDark: '#28324c', benchFascia: '#2f3a56', benchFasciaHi: '#5d6f96',
    floorTop: '#202b42', floorBot: '#101829', floorHi: '#3a4c6e', floorGap: '#080e1a',
    frame: '#8a97b5', frameShade: '#4d5876', frameHi: '#b9c6e2',
    sky: [[0, '#2a3a66'], [0.5, '#4d6394'], [1, '#8ba3cf']],
    metal: '#1b2236', metalHi: '#36415f', metalDark: '#0c1120', pipe: '#2b3550', pipeHi: '#607398', pipeDark: '#161c2e',
    brick: '#2f3a56', brickDark: '#1a2238',
    stone: '#2c3650', stoneHi: '#4c5a7e', stoneLit: '#6f86b4',
    bucket: '#3c4c6c', bucketHi: '#6e84ac', bucketDark: '#1e2a44', hoop: '#141c30', water: '#345a86', waterHi: '#9fc8ec',
    broom: '#34464c', broomHi: '#5c767e', broomDark: '#1e2c36', rope: '#4a5670',
    fireCore: '#0f1526', fire1: '#12192c', fire2: '#151d32', fire3: '#18223a', fire4: '#1c2742',
  };
}

function logWall(img, p) {
  const rowH = 13;
  for (let y = 8, row = 0; y < 178; y += rowH, row++) {
    const hh = Math.min(rowH, 178 - y);
    img.rect(0, y, W, 1, p.wallHi);
    img.rect(0, y + 1, W, hh - 3, row % 2 ? p.wallMid : p.wall);
    img.rect(0, y + 1, W, 2, mix(p.wall, p.wallHi, 0.35));
    img.rect(0, y + hh - 2, W, 2, p.gap);
    const off = (row % 2) * 97 + 31;
    for (let sx = off; sx < W; sx += 194) {
      img.rect(sx, y + 1, 2, hh - 3, p.gap);
      img.rect(sx + 2, y + 1, 1, hh - 3, p.wallHi);
    }
    const r = rng(300 + row);
    for (let i = 0; i < 7; i++) {
      const x = Math.floor(r() * W), ww = 3 + Math.floor(r() * 9);
      img.rect(x, y + 4 + Math.floor(r() * 5), ww, 1, mix(p.wall, p.gap, 0.4));
    }
  }
  // потолочные балки
  img.rect(0, 0, W, 10, p.beam);
  img.rect(0, 8, W, 2, p.beamHi);
  img.rect(0, 10, W, 3, mul(p.beam, 0.5));
  for (let x = 18; x < W; x += 86) {
    img.rect(x, 0, 9, 14, p.beam);
    img.rect(x, 0, 2, 14, p.beamHi);
    img.rect(x + 8, 0, 1, 14, mul(p.beam, 0.45));
  }
}

function floor(img, p) {
  img.vgrad(0, 176, W, 94, [[0, p.floorTop], [0.45, mix(p.floorTop, p.floorBot, 0.5)], [1, p.floorBot]]);
  const rows = [182, 190, 200, 212, 226, 243, 263];
  for (const y of rows) {
    img.rect(0, y, W, 1, p.floorGap);
    img.rect(0, y + 1, W, 1, p.floorHi);
  }
  for (let k = -7; k <= 7; k++) img.line(240 + k * 26, 177, 240 + k * 80, 270, p.floorGap, 1);
  // доска-трап (слив) по центру
  img.rect(220, 230, 44, 3, p.floorGap);
  for (let x = 224; x < 262; x += 5) img.rect(x, 227, 2, 6, p.floorGap);
  const r = rng(19);
  for (let i = 0; i < 22; i++) {
    const x = Math.floor(r() * W), y = 184 + Math.floor(r() * 80);
    img.rect(x, y, 2 + Math.floor(r() * 5), 1, p.floorHi);
  }
}

function windowBanya(img, p, warm) {
  const x = 54, y = 30, w = 46, h = 38;
  img.rect(x - 4, y - 4, w + 8, h + 8, p.frameShade);
  img.rect(x - 3, y - 3, w + 6, h + 6, p.frame);
  img.rect(x - 3, y - 3, w + 6, 1, p.frameHi);
  img.vgrad(x, y, w, h, p.sky, false);
  if (warm) {
    const r = rng(71);
    for (let i = 0; i < 14; i++) img.add(x + Math.floor(r() * w), y + Math.floor(r() * h * 0.8), '#ffffff', 0.4 + r() * 0.4);
  } else {
    // холодные облака и лес
    img.ellipse(x + 14, y + 12, 12, 4, '#6d86b4');
    img.ellipse(x + 32, y + 20, 14, 4, '#5c76a6');
    for (let i = 0; i < 5; i++) {
      const tx = x + 5 + i * 9, th = h * 0.62;
      img.poly([[tx, y + h - th - 12], [tx - 5, y + h - 12], [tx + 5, y + h - 12]], '#1c2c50');
      img.poly([[tx, y + h - th + 2], [tx - 7, y + h - 2], [tx + 7, y + h - 2]], '#22345c');
    }
    img.rect(x, y + h - 8, w, 8, '#22345c');
  }
  // переплёт
  img.rect(x + w / 2 - 1, y, 3, h, p.frame);
  img.rect(x, y + Math.floor(h * 0.45), w, 3, p.frame);
  // морозные узоры по углам в холодной бане
  if (!warm) {
    for (const [cx, cy, sx, sy] of [[x + 1, y + 1, 1, 1], [x + w - 2, y + 1, -1, 1], [x + 1, y + h - 2, 1, -1], [x + w - 2, y + h - 2, -1, -1]]) {
      img.set(cx, cy, '#dbe8fa'); img.set(cx + sx, cy, '#b9d0f2'); img.set(cx, cy + sy, '#b9d0f2');
      img.set(cx + sx * 2, cy + sy, '#9dbce6'); img.set(cx + sx, cy + sy * 2, '#9dbce6');
      img.set(cx + sx * 3, cy, '#b9d0f2'); img.set(cx, cy + sy * 3, '#b9d0f2');
    }
  }
  img.rect(x - 6, y + h + 4, w + 12, 3, p.frame);
  img.rect(x - 6, y + h + 4, w + 12, 1, p.frameHi);
  img.rect(x - 6, y + h + 7, w + 12, 2, p.frameShade);
  // стёкла: лёгкий блик
  img.blend(x + 5, y + 6, '#ffffff', 0.2); img.blend(x + 6, y + 6, '#ffffff', 0.2); img.blend(x + 5, y + 7, '#ffffff', 0.16);
}

function broom(img, p, x, y, len, warm) {
  // веник висит: ручка сверху, листва внизу
  img.rect(x, y - 12, 2, 16, p.rope);
  for (let i = 0; i < 9; i++) {
    const t = i / 8;
    const ex = x + 1 + (t - 0.5) * 22, ey = y + len - 4 + Math.abs(t - 0.5) * 10;
    img.line(x + 1, y + 2, ex, ey, i % 2 ? p.broom : p.broomDark, 1);
  }
  img.ellipse(x + 1, y + len * 0.62, 9, len * 0.34, p.broom);
  for (let i = 0; i < 20; i++) {
    const r = rng(i + x);
    img.set(x - 7 + Math.floor(r() * 16), y + 8 + Math.floor(r() * (len * 0.7)), i % 2 ? p.broomHi : p.broomDark);
  }
  img.ellipse(x + 1, y + len * 0.62, 5, len * 0.2, mix(p.broom, p.broomHi, 0.45));
  img.rect(x - 3, y + 5, 9, 3, p.rope);
  img.rect(x - 3, y + 5, 9, 1, mix(p.rope, '#ffffff', 0.25));
  img.rect(x - 1, y - 12, 4, 3, p.rope);
}

function benches(img, p, warm) {
  // вертикальные опоры
  for (const [px, top, bot, w] of [[26, 106, 204, 9], [322, 118, 214, 10], [44, 152, 204, 7]]) {
    img.rect(px, top, w, bot - top, p.post);
    img.rect(px, top, 2, bot - top, p.postHi);
    img.rect(px + w - 2, top, 2, bot - top, p.postDark);
  }
  // тень под полком на стене
  img.rect(30, 132, 300, 18, p.gap);
  img.rect(48, 172, 280, 8, p.gap);

  // ВЕРХНИЙ ПОЛОК
  // поверхность
  img.poly([[42, 104], [310, 104], [334, 120], [28, 120]], p.benchTop);
  // блики на досках
  for (let i = 0; i < 4; i++) {
    const t = (i + 0.5) / 4;
    const y = 104 + 16 * t;
    const xl = 42 + (28 - 42) * t, xr = 310 + (334 - 310) * t;
    for (let k = 0; k < 6; k++) {
      const r = rng(i * 7 + k);
      img.rect(xl + r() * (xr - xl), y, 20 + r() * 50, 1, k % 2 ? p.benchHi : p.benchMid);
    }
  }
  // доски вдоль
  for (let k = 1; k < 4; k++) {
    const t = k / 4;
    img.line(42 + (28 - 42) * t, 104 + 16 * t, 310 + (334 - 310) * t, 104 + 16 * t, p.benchDark, 1);
  }
  // передняя кромка (толщина)
  img.rect(28, 120, 306, 12, p.benchFascia);
  img.rect(28, 120, 306, 2, p.benchFasciaHi);
  img.rect(28, 130, 306, 2, p.benchDark);
  for (let x = 28 + 44; x < 334; x += 46) img.rect(x, 122, 1, 8, p.benchDark);
  // правый торец верхнего полка
  img.poly([[334, 120], [341, 116], [341, 128], [334, 132]], p.benchDark);

  // НИЖНИЙ ПОЛОК
  img.poly([[58, 150], [296, 150], [332, 164], [42, 164]], p.benchTop);
  for (let i = 0; i < 3; i++) {
    const t = (i + 0.5) / 3;
    const y = 150 + 14 * t;
    const xl = 58 + (42 - 58) * t, xr = 296 + (332 - 296) * t;
    for (let k = 0; k < 7; k++) {
      const r = rng(i * 11 + k + 50);
      img.rect(xl + r() * (xr - xl), y, 18 + r() * 48, 1, k % 2 ? p.benchMid : p.benchHi);
    }
  }
  for (let k = 1; k < 3; k++) {
    const t = k / 3;
    img.line(58 + (42 - 58) * t, 150 + 14 * t, 296 + (332 - 296) * t, 150 + 14 * t, p.benchDark, 1);
  }
  img.rect(42, 164, 290, 12, p.benchFascia);
  img.rect(42, 164, 290, 2, p.benchFasciaHi);
  img.rect(42, 174, 290, 2, p.benchDark);
  for (let x = 42 + 40; x < 332; x += 44) img.rect(x, 166, 1, 8, p.benchDark);
  // боковая опора нижнего полка
  img.rect(328, 164, 8, 50, p.benchDark);
  img.rect(328, 164, 2, 50, p.benchFasciaHi);

  // шайка на верхнем полке
  const bx = 150, by = 104;
  img.ellipse(bx, by, 14, 4, p.bucketDark);
  img.ellipse(bx, by - 1, 13, 3.4, p.bucket);
  img.ellipse(bx, by - 1, 10, 2.2, p.water);
  img.ellipse(bx - 3, by - 1.6, 4, 1, p.waterHi);
}

function stove(img, p, warm) {
  const r = rng(613);
  // основание
  img.rect(350, 216, 100, 8, p.brick);
  img.rect(350, 216, 100, 2, p.brickDark);
  for (let x = 362; x < 450; x += 20) img.rect(x, 218, 1, 6, p.brickDark);

  // корпус печи (скруглённый)
  for (let yy = 128; yy < 216; yy++) for (let xx = 356; xx < 440; xx++) {
    const k = (xx - 356) / 84;
    let c = p.metal;
    if (k < 0.1) c = p.metalHi;
    else if (k < 0.22) c = mix(p.metal, p.metalHi, 0.45);
    else if (k > 0.86) c = p.metalDark;
    const corner = (yy < 138 && (xx < 364 || xx > 431)) || (yy > 208 && (xx < 360 || xx > 436));
    if (!corner) img.set(xx, yy, c);
  }
  img.rect(357, 138, 2, 70, p.metalHi);

  // дверца топки
  const dx = 372, dy = 148, dw = 52, dh = 46;
  img.rect(dx - 4, dy - 4, dw + 8, dh + 8, p.metalDark);
  img.rect(dx - 3, dy - 3, dw + 6, dh + 6, p.metalHi);
  img.rect(dx - 1, dy - 1, dw + 2, dh + 2, p.metalDark);
  img.rect(dx, dy, dw, dh, warm ? p.fire4 : p.metalDark);

  if (warm) {
    // бушующее пламя
    for (let yy = dy; yy < dy + dh; yy++) for (let xx = dx; xx < dx + dw; xx++) {
      const nx = (xx - (dx + dw / 2)) / (dw / 2);
      const ny = (yy - dy) / dh;
      const wave = Math.sin(xx * 0.42 + yy * 0.11) * 0.14 + Math.sin(xx * 0.17 - yy * 0.27) * 0.1;
      const heat = (1 - ny) * 0.92 - Math.abs(nx) * 0.42 + wave;
      let c;
      if (heat > 0.62) c = p.fireCore;
      else if (heat > 0.42) c = p.fire1;
      else if (heat > 0.2) c = p.fire2;
      else if (heat > 0.02) c = p.fire3;
      else c = p.fire4;
      img.set(xx, yy, c);
    }
    // угли внизу
    for (let i = 0; i < 14; i++) {
      const x = dx + 3 + r() * (dw - 6), y = dy + dh - 4 - r() * 4;
      img.rect(x, y, 2, 2, i % 2 ? p.fire3 : p.fire2);
    }
    // язычки пламени, вырывающиеся вверх
    for (const [fx, fh, fw] of [[384, 26, 5], [398, 36, 6], [412, 24, 5]]) {
      img.poly([[fx - fw, dy + dh - 2], [fx - fw * 0.3, dy + dh - fh * 0.55], [fx, dy + dh - fh], [fx + fw * 0.4, dy + dh - fh * 0.5], [fx + fw, dy + dh - 2]], p.fire2);
      img.poly([[fx - fw * 0.5, dy + dh - 2], [fx, dy + dh - fh * 0.68], [fx + fw * 0.5, dy + dh - 2]], p.fire1);
      img.poly([[fx - fw * 0.22, dy + dh - 2], [fx + 1, dy + dh - fh * 0.38], [fx + fw * 0.25, dy + dh - 2]], p.fireCore);
    }
    // решётка
    for (let xx = dx + 6; xx < dx + dw; xx += 8) img.rect(xx, dy + dh - 7, 1, 7, p.metalDark);
    img.glow(dx + dw / 2, dy + 22, 92, '#ff8a2a', 0.5, 2);
    img.glow(dx + dw / 2, dy + 24, 40, '#ffd35a', 0.45, 2);
  } else {
    // дверца закрыта, холодный металл
    img.rect(dx + 2, dy + 2, dw - 4, dh - 4, p.metal);
    for (let yy = dy + 9; yy < dy + dh - 4; yy += 9) img.rect(dx + 4, yy, dw - 8, 1, p.metalHi);
    img.rect(dx + 4, dy + 4, dw - 8, 1, p.metalHi);
    img.rect(dx + dw - 16, dy + 22, 8, 3, '#6f86b4');
    img.rect(dx + dw - 14, dy + 22, 4, 1, '#a9c0e8');
    for (const [rx, ry] of [[dx + 5, dy + 5], [dx + dw - 6, dy + 5], [dx + 5, dy + dh - 6], [dx + dw - 6, dy + dh - 6]]) img.rect(rx, ry, 2, 2, '#5d719c');
    // блик на дверце
    img.line(dx + 7, dy + dh - 10, dx + 18, dy + 7, '#3a4a70', 1);
  }
  // задвижка-ручка
  img.rect(dx + dw - 20, dy - 6, 12, 3, p.metalHi);
  img.rect(dx + dw - 18, dy - 8, 3, 7, p.metalHi);

  // зольник
  img.rect(378, 200, 40, 11, p.metalDark);
  img.rect(380, 202, 36, 7, p.metal);
  img.rect(380, 202, 36, 1, p.metalHi);
  img.rect(394, 204, 8, 3, p.metalHi);

  // камни сверху
  const stones = [[368, 122, 9], [382, 116, 10], [398, 114, 11], [414, 116, 10], [429, 122, 9], [376, 127, 8], [392, 125, 9], [408, 125, 9], [422, 127, 8], [362, 128, 6], [434, 128, 6]];
  for (const [sx, sy, sr] of stones) {
    img.circle(sx, sy, sr, p.stone);
    img.circle(sx - 2, sy - 2, sr * 0.55, p.stoneHi);
    if (warm) {
      // снизу камни подсвечены огнём
      for (let a = 0; a < 7; a++) {
        const px = sx - sr + 2 + a * ((sr * 2 - 3) / 6);
        img.set(px, sy + sr - 2.2, p.stoneLit); img.set(px, sy + sr - 3.2, mix(p.stone, p.stoneLit, 0.6));
      }
    } else {
      img.set(sx - 3, sy - 3, '#6f86b4');
    }
  }
  // дымовая труба
  img.rect(389, 0, 18, 114, p.pipe);
  img.rect(389, 0, 3, 114, p.pipeHi);
  img.rect(403, 0, 4, 114, p.pipeDark);
  for (const yy of [18, 52, 86]) {
    img.rect(387, yy, 22, 4, p.pipeDark);
    img.rect(387, yy, 22, 1, p.pipeHi);
  }
  // поленья под печью
  for (const [lx, ly] of [[342, 200], [350, 200], [346, 194]]) {
    img.circle(lx, ly, 5, p.bucketDark); img.circle(lx, ly, 3.4, p.bucket); img.circle(lx, ly, 1.6, p.bucketHi);
  }

  if (warm) {
    // отсвет пламени на трубе
    img.rect(402, 40, 4, 70, mix(p.pipeDark, '#ff8a2a', 0.35));
    img.rect(387, 60, 2, 50, mix(p.pipeDark, '#ff8a2a', 0.25));
  }
}

function bucketOnFloor(img, p, warm) {
  const cx = 262, top = 192, w = 36, h = 26;
  // тень
  img.ellipse(cx, top + h + 1, 24, 5, p.floorGap);
  // корпус-ушат (сужается книзу)
  for (let yy = 0; yy < h; yy++) {
    const t = yy / h;
    const hw = w / 2 - t * 5;
    for (let xx = Math.round(cx - hw); xx <= Math.round(cx + hw); xx++) {
      const k = (xx - (cx - hw)) / (2 * hw);
      let c = p.bucket;
      if (k < 0.16) c = p.bucketHi;
      else if (k > 0.78) c = p.bucketDark;
      else if (Math.round(k * 8) % 3 === 0) c = mix(p.bucket, p.bucketDark, 0.45);
      img.set(xx, top + yy, c);
    }
  }
  // обручи
  for (const yy of [top + 5, top + h - 6]) {
    for (let xx = Math.round(cx - w / 2 + 1); xx <= Math.round(cx + w / 2 - 1); xx++) {
      const t = (yy - top) / h;
      if (xx > cx - w / 2 + 1 + t * 5 && xx < cx + w / 2 - 1 - t * 5) img.set(xx, yy, p.hoop);
    }
    for (let xx = Math.round(cx - w / 2 + 2); xx <= Math.round(cx + w / 2 - 2); xx++) img.set(xx, yy + 1, mix(p.hoop, p.bucketHi, 0.25));
  }
  // верхний эллипс с водой
  img.ellipse(cx, top, w / 2, 6, p.bucketHi);
  img.ellipse(cx, top + 0.6, w / 2 - 2.4, 4.6, p.water);
  img.ellipse(cx - 5, top, 7, 1.6, p.waterHi);
  img.rect(cx + 3, top + 1, 8, 1, p.waterHi);
  // ручка-дуга
  for (let i = 0; i <= 20; i++) {
    const t = i / 20, a = Math.PI * t;
    const x = cx - Math.cos(a) * (w / 2 - 1), y = top - Math.sin(a) * 16;
    img.circle(x, y, 1.2, p.hoop);
    img.set(x - 0.5, y - 0.5, mix(p.hoop, p.bucketHi, 0.4));
  }
  // ковш в ведре
  img.line(cx + 6, top + 1, cx + 26, top - 24, p.bucket, 2);
  img.line(cx + 6, top + 1, cx + 26, top - 24, p.bucketHi, 1);
  img.ellipse(cx + 26, top - 27, 6, 4, p.bucketDark);
  img.ellipse(cx + 26, top - 27, 4.6, 3, p.bucketHi);
  if (warm) {
    // отблеск огня в воде
    img.rect(cx - 3, top, 2, 1, '#ffd35a'); img.rect(cx + 4, top + 1, 3, 1, '#ffb347');
    // пар над ведром
    img.ellipseBlend(cx - 3, top - 14, 7, 9, '#fff1dc', 0.28);
    img.ellipseBlend(cx + 6, top - 26, 8, 10, '#fff1dc', 0.2);
    img.ellipseBlend(cx - 6, top - 38, 9, 10, '#fff1dc', 0.13);
  } else {
    // ледяная кромка
    for (let a = 0; a < 16; a++) {
      const ang = (a / 16) * Math.PI * 2;
      img.set(cx + Math.cos(ang) * (w / 2 - 4), top + Math.sin(ang) * 3.6, '#cfe4fa');
    }
    img.rect(cx - 2, top + 6, 3, 5, '#9fc0e8');
  }
}

function steam(img) {
  const r = rng(444);
  // большие клубы под потолком
  const puffs = [
    [70, 34, 70, 26, 0.22], [140, 24, 80, 24, 0.2], [220, 34, 86, 28, 0.2], [300, 30, 70, 24, 0.16],
    [40, 72, 60, 24, 0.14], [120, 62, 70, 24, 0.13], [250, 68, 76, 26, 0.12], [180, 84, 60, 20, 0.1],
    [350, 46, 60, 22, 0.1], [335, 86, 46, 24, 0.12],
  ];
  for (const [cx, cy, rx, ry, a] of puffs) {
    img.ellipseBlend(cx, cy, rx, ry, '#ffe6cc', a);
    img.ellipseBlend(cx - rx * 0.2, cy - ry * 0.25, rx * 0.62, ry * 0.62, '#fff7ea', a * 0.85);
  }
  // отдельные завитки пара
  for (let i = 0; i < 26; i++) {
    const x = 20 + r() * 340, y = 16 + r() * 86;
    img.ellipseBlend(x, y, 10 + r() * 22, 6 + r() * 10, '#fff3e2', 0.1 + r() * 0.12);
  }
}

function makeBanya(warm) {
  const p = pal(warm);
  const img = new Pix(W, H, '#000000');
  logWall(img, p);
  floor(img, p);

  // общий тон
  if (warm) {
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const d = Math.sqrt((x - 400) ** 2 + (y - 172) ** 2);
      const f = Math.max(0, 1 - d / 430) * 0.26;
      img.add(x, y, '#ff8a2a', f);
    }
  } else {
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const d = Math.sqrt((x - 100) ** 2 + (y - 80) ** 2);
      const f = Math.max(0, 1 - d / 360) * 0.14;
      img.add(x, y, '#5f86c8', f);
    }
  }

  windowBanya(img, p, warm);
  broom(img, p, 140, 34, 56, warm);
  broom(img, p, 172, 40, 50, warm);
  benches(img, p, warm);
  stove(img, p, warm);
  bucketOnFloor(img, p, warm);

  // угловой столб слева
  img.rect(0, 8, 10, 196, p.post);
  img.rect(8, 8, 3, 196, p.postDark);
  img.rect(0, 8, 2, 196, p.postHi);

  if (warm) {
    steam(img);
    // тёплые блики на полке справа (ближе к печи)
    for (let y = 100; y < 176; y++) for (let x = 270; x < 350; x++) {
      const f = Math.max(0, (x - 270) / 80) * Math.max(0, 1 - Math.abs(y - 138) / 44) * 0.22;
      img.add(x, y, '#ff9a3c', f);
    }
    // отсветы огня на полу
    for (let i = 0; i < 7; i++) {
      const x = 380 + i * 5 + (i % 2) * 2, y = 226 + i * 4;
      img.rect(x, y, 4, 2 + (i % 3), mix(p.floorTop, '#ff8a2a', 0.4));
    }
    img.glow(400, 226, 62, '#ff8a2a', 0.3, 2);
    img.glow(262, 186, 40, '#ff9d45', 0.13, 2);
  } else {
    // холодный луч из окошка
    for (let y = 68; y <= 250; y++) {
      const t = (y - 68) / (250 - 68);
      const xl = 56 + t * 44, xr = 100 + t * 140;
      for (let x = Math.round(xl); x <= Math.round(xr); x++) {
        const n = 0.65 + 0.35 * Math.sin(x * 0.27 + y * 0.15);
        img.blend(x, y, '#a6c4f0', 0.075 * n * (1 - t * 0.35));
      }
    }
    img.ellipseBlend(150, 238, 84, 24, '#a6c4f0', 0.13);
    img.glow(77, 50, 44, '#9fc0f0', 0.32, 2);
    // пылинки в луче
    const r = rng(21);
    for (let i = 0; i < 26; i++) {
      const t = r(), x = 64 + t * 150 + r() * 22, y = 78 + t * 150 + r() * 18;
      img.add(x, y, '#d8e8ff', 0.5 + r() * 0.4);
    }
    // иней на краях полка
    for (let x = 42; x < 130; x += 7) { img.set(x, 151, '#9fbde8'); img.set(x + 1, 151, '#7d9cc8'); }
    // паутина в верхнем левом углу
    for (let i = 0; i < 5; i++) {
      img.line(10, 12, 10 + i * 9, 12 + 34 - i * 5, '#5d719c', 1);
    }
    for (let i = 1; i < 4; i++) {
      const t = i / 4;
      img.line(10 + t * 40, 12 + t * 14, 10 + t * 14, 12 + t * 38, '#4c5f88', 1);
    }
  }

  img.vignette(warm ? 0.32 : 0.42, 2.4);
  return img;
}

module.exports = { makeBanya };

if (require.main === module) {
  const path = require('path');
  const out = path.resolve(__dirname, '..', '..', 'www', 'assets', 'bg');
  const which = process.argv[2];
  if (!which || which === 'warm') { makeBanya(true).save(path.join(out, 'bg_banya_steam.png'), 3); console.log('saved bg_banya_steam.png'); }
  if (!which || which === 'cold') { makeBanya(false).save(path.join(out, 'bg_banya_cold.png'), 3); console.log('saved bg_banya_cold.png'); }
}
