/**
 * Генерация иконки и сплэш-экрана для Android из фона и спрайта «Илья Маг».
 *   assets/icon-only.png        (1024x1024)  — обычная (legacy) иконка
 *   assets/icon-foreground.png  (1024x1024)  — передний план adaptive-иконки
 *   assets/icon-background.png  (1024x1024)  — фон adaptive-иконки
 *   assets/splash.png           (2732x2732)  — экран запуска
 *   assets/splash-dark.png      (2732x2732)
 *
 * Имена файлов соответствуют «Custom Mode» @capacitor/assets:
 * assets/icon-only.png + icon-foreground.png + icon-background.png + splash*.png
 */
const fs = require('fs');
const path = require('path');
const { PNG } = require('pngjs');
const { Pix, rng } = require('./pixel-engine');

const ROOT = path.resolve(__dirname, '..');
const ASSETS = path.join(ROOT, 'assets');
const SPRITE = path.join(ROOT, 'www', 'assets', 'chars', 'ilya_mag', '10.png');

function makeBackdrop(size) {
  const img = new Pix(size, size, '#1a0c1a');
  img.vgrad(0, 0, size, size, [[0, '#1a0d24'], [0.35, '#3a1820'], [0.72, '#6b2d17'], [1, '#3a1610']]);
  // тёплое свечение по центру (магический огонь)
  img.glow(size * 0.5, size * 0.56, size * 0.62, '#ff7b1c', 0.55, 2.2);
  img.glow(size * 0.5, size * 0.56, size * 0.34, '#ffc24a', 0.5, 2);
  // «пол»
  img.shade(0, Math.round(size * 0.82), size, Math.round(size * 0.18), 0.72);
  img.vgrad(0, Math.round(size * 0.82), size, Math.round(size * 0.18), [[0, '#2e1410'], [1, '#120812']]);
  // паровые клубы сверху
  const r = rng(7);
  for (let i = 0; i < 14; i++) {
    const cx = size * (0.08 + r() * 0.84), cy = size * (0.04 + r() * 0.3), rr = size * (0.07 + r() * 0.11);
    img.ellipseBlend(cx, cy, rr * 1.4, rr * 0.7, '#ffd9b8', 0.07 + r() * 0.08);
  }
  // магические искры
  for (let i = 0; i < 60; i++) {
    const a = r() * Math.PI * 2, d = size * (0.18 + r() * 0.3);
    const x = size * 0.5 + Math.cos(a) * d, y = size * 0.56 + Math.sin(a) * d * 0.9;
    const c = r() < 0.5 ? '#ffd45a' : r() < 0.5 ? '#ff8a2a' : '#fff2c0';
    img.rect(x, y, Math.max(1, Math.round(size / 512)), Math.max(1, Math.round(size / 512)), c);
    img.glow(x, y, size * 0.015, c, 0.5, 2);
  }
  img.vignette(0.5, 2.2);
  return img;
}

function newPng(w, h) { return new PNG({ width: w, height: h }); }

/** Пиксельный апскейл Pix → PNG с целым масштабом. */
function pixToPng(pix, scale) {
  const png = newPng(pix.w * scale, pix.h * scale);
  for (let y = 0; y < png.height; y++) for (let x = 0; x < png.width; x++) {
    const si = (Math.floor(y / scale) * pix.w + Math.floor(x / scale)) * 3;
    const di = (y * png.width + x) << 2;
    png.data[di] = pix.d[si]; png.data[di + 1] = pix.d[si + 1]; png.data[di + 2] = pix.d[si + 2]; png.data[di + 3] = 255;
  }
  return png;
}

/** Наложение PNG с альфой на PNG (nearest-neighbour масштаб). */
function blitPng(dst, src, dx, dy, scale) {
  dx = Math.round(dx); dy = Math.round(dy);
  for (let y = 0; y < src.height * scale; y++) for (let x = 0; x < src.width * scale; x++) {
    const tx = dx + x, ty = dy + y;
    if (tx < 0 || ty < 0 || tx >= dst.width || ty >= dst.height) continue;
    const si = ((Math.floor(y / scale)) * src.width + Math.floor(x / scale)) << 2;
    const a = src.data[si + 3] / 255;
    if (a <= 0) continue;
    const di = (ty * dst.width + tx) << 2;
    dst.data[di] = dst.data[di] * (1 - a) + src.data[si] * a;
    dst.data[di + 1] = dst.data[di + 1] * (1 - a) + src.data[si + 1] * a;
    dst.data[di + 2] = dst.data[di + 2] * (1 - a) + src.data[si + 2] * a;
    dst.data[di + 3] = 255;
  }
}

function main() {
  fs.mkdirSync(ASSETS, { recursive: true });
  const sprite = PNG.sync.read(fs.readFileSync(SPRITE));

  // --- фон adaptive-иконки: 256 логических пикселей → 1024 ---
  const bgPix = makeBackdrop(256);
  const bg = pixToPng(bgPix, 4);
  fs.writeFileSync(path.join(ASSETS, 'icon-background.png'), PNG.sync.write(bg));

  // --- передний план: спрайт по центру в безопасной зоне ---
  const fg = newPng(1024, 1024);
  const sw = sprite.width, sh = sprite.height;
  // лёгкое затемнение-тень под персонажем
  const shadow = newPng(1024, 1024);
  blitPng(shadow, sprite, (1024 - sw) / 2, (1024 - sh) / 2 + 34, 1);
  for (let i = 0; i < shadow.data.length; i += 4) {
    if (shadow.data[i + 3] > 0) { shadow.data[i] = 10; shadow.data[i + 1] = 4; shadow.data[i + 2] = 10; shadow.data[i + 3] = 110; }
  }
  for (let i = 0; i < fg.data.length; i += 4) { fg.data[i] = shadow.data[i]; fg.data[i + 1] = shadow.data[i + 1]; fg.data[i + 2] = shadow.data[i + 2]; fg.data[i + 3] = shadow.data[i + 3]; }
  blitPng(fg, sprite, (1024 - sw) / 2, (1024 - sh) / 2, 1);
  fs.writeFileSync(path.join(ASSETS, 'icon-foreground.png'), PNG.sync.write(fg));

  // --- обычная иконка = фон + персонаж ---
  const icon = newPng(1024, 1024);
  bg.data.copy(icon.data);
  blitPng(icon, sprite, (1024 - sw) / 2, (1024 - sh) / 2, 1);
  fs.writeFileSync(path.join(ASSETS, 'icon-only.png'), PNG.sync.write(icon));

  // --- favicon 128x128 для веб-версии ---
  const fav = newPng(128, 128);
  const k = 1024 / 128;
  for (let y = 0; y < 128; y++) for (let x = 0; x < 128; x++) {
    const si = ((Math.floor((y + 0.5) * k) * 1024) + Math.floor((x + 0.5) * k)) << 2;
    const di = ((y * 128) + x) << 2;
    fav.data[di] = icon.data[si]; fav.data[di + 1] = icon.data[si + 1]; fav.data[di + 2] = icon.data[si + 2]; fav.data[di + 3] = 255;
  }
  fs.mkdirSync(path.join(ROOT, 'www', 'assets'), { recursive: true });
  fs.writeFileSync(path.join(ROOT, 'www', 'assets', 'favicon.png'), PNG.sync.write(fav));

  // --- сплэш 2732x2732: фон 683 → x4, спрайт x3 ---
  const splashBgPix = makeBackdrop(683);
  const splash = pixToPng(splashBgPix, 4);
  const sScale = 3;
  blitPng(splash, sprite, (2732 - sw * sScale) / 2, (2732 - sh * sScale) / 2, sScale);
  fs.writeFileSync(path.join(ASSETS, 'splash.png'), PNG.sync.write(splash));
  fs.writeFileSync(path.join(ASSETS, 'splash-dark.png'), PNG.sync.write(splash));

  console.log('Иконки и сплэш сохранены в', ASSETS);
}

main();
