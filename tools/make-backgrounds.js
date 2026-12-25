/**
 * Генерация всех фонов новеллы (пиксель-арт 480x270 -> 1440x810).
 *   npm run backgrounds            — все фоны
 *   npm run backgrounds -- room    — только горница (cold, warm)
 *   npm run backgrounds -- exterior
 *   npm run backgrounds -- banya
 */
const path = require('path');
const OUT = path.resolve(__dirname, '..', 'www', 'assets', 'bg');
const which = process.argv[2];

const tasks = [];
if (!which || which === 'exterior') {
  const { makeExterior } = require('./scenes/exterior');
  tasks.push(['bg_arrival.png', () => makeExterior(false)]);
  tasks.push(['bg_exterior_night.png', () => makeExterior(true)]);
}
if (!which || which === 'room') {
  const { makeRoom } = require('./scenes/room');
  tasks.push(['bg_room_cold.png', () => makeRoom(false)]);
  tasks.push(['bg_room_warm.png', () => makeRoom(true)]);
}
if (!which || which === 'banya') {
  const { makeBanya } = require('./scenes/banya');
  tasks.push(['bg_banya_cold.png', () => makeBanya(false)]);
  tasks.push(['bg_banya_steam.png', () => makeBanya(true)]);
}

const t0 = Date.now();
for (const [name, fn] of tasks) {
  fn().save(path.join(OUT, name), 3);
  console.log('saved', name);
}
console.log(`done in ${Date.now() - t0} ms`);
