/**
 * Нарезка спрайт-листов из папки Wb на отдельные кадры.
 *
 * Использование:
 *   npm run sprites
 *   SPRITES_SRC="C:\\path\\to\\Wb" npm run sprites
 *
 * Скрипт ожидает 4 листа (фон прозрачный):
 *   Илья.png       — 4 x 2  (8 кадров)
 *   Илья Маг.png   — 4 x 3  (12 кадров; нижний ряд — с магическим шаром)
 *   Дима.png       — 4 x 3  (12 ячеек; ячейка [3;1] — T-поза, пропускаем)
 *   Фёдоров.png    — 4 x 2  (8 кадров)
 *
 * Результат: www/assets/chars/<id>/NN.png — плотно обрезанные кадры.
 */
const fs = require('fs');
const path = require('path');
const { PNG } = require('pngjs');

const ROOT = path.resolve(__dirname, '..');
const SRC = process.env.SPRITES_SRC || path.join(process.env.USERPROFILE || process.env.HOME, 'Downloads', 'Wb');
const OUT = path.join(ROOT, 'www', 'assets', 'chars');

const SHEETS = [
  { id: 'ilya', file: 'Илья.png', cols: 4, rows: 2, skip: [] },
  { id: 'ilya_mag', file: 'Илья Маг.png', cols: 4, rows: 3, skip: [] },
  { id: 'dima', file: 'Дима.png', cols: 4, rows: 3, skip: [8] }, // 8 = T-поза (ряд 3, колонка 1)
  { id: 'fedorov', file: 'Фёдоров.png', cols: 4, rows: 2, skip: [] },
];

function cropFrame(png, x0, y0, cw, ch) {
  let minX = cw, minY = ch, maxX = -1, maxY = -1;
  for (let y = 0; y < ch; y++) {
    for (let x = 0; x < cw; x++) {
      const sx = x0 + x, sy = y0 + y;
      if (sx >= png.width || sy >= png.height) continue;
      const a = png.data[((png.width * sy + sx) << 2) + 3];
      if (a > 8) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }
  if (maxX < 0) return null;
  const w = maxX - minX + 1, h = maxY - minY + 1;
  const out = new PNG({ width: w, height: h });
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const si = ((png.width * (y0 + minY + y) + (x0 + minX + x)) << 2);
      const di = ((w * y + x) << 2);
      out.data[di] = png.data[si];
      out.data[di + 1] = png.data[si + 1];
      out.data[di + 2] = png.data[si + 2];
      out.data[di + 3] = png.data[si + 3];
    }
  }
  return out;
}

let total = 0;
for (const sheet of SHEETS) {
  const srcPath = path.join(SRC, sheet.file);
  if (!fs.existsSync(srcPath)) {
    console.error(`[!] Не найден файл: ${srcPath}`);
    process.exitCode = 1;
    continue;
  }
  const png = PNG.sync.read(fs.readFileSync(srcPath));
  const cw = Math.floor(png.width / sheet.cols);
  const ch = Math.floor(png.height / sheet.rows);
  const dir = path.join(OUT, sheet.id);
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });

  const sizes = [];
  let n = 0;
  for (let r = 0; r < sheet.rows; r++) {
    for (let c = 0; c < sheet.cols; c++) {
      const idx = r * sheet.cols + c;
      if (sheet.skip.includes(idx)) continue;
      const frame = cropFrame(png, c * cw, r * ch, cw, ch);
      if (!frame) { console.warn(`  [${sheet.id}] пустая ячейка ${idx}`); continue; }
      const name = String(n).padStart(2, '0') + '.png';
      fs.writeFileSync(path.join(dir, name), PNG.sync.write(frame));
      sizes.push(`${n}:${frame.width}x${frame.height}`);
      n++;
    }
  }
  total += n;
  console.log(`[${sheet.id}] ${sheet.file} ${png.width}x${png.height} -> ${n} кадров  (${sizes.join(' ')})`);
}
console.log(`Готово: ${total} кадров в ${OUT}`);
