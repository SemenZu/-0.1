# Баня не греет

Короткая пиксельная визуальная новелла (≈ 10–15 минут) про друзей, загородный дом с баней и одного очень сонного Илюху.

- **Жанр:** романтическая / повседневная визуальная новелла, лёгкий юмор.
- **Игрок:** рассказчик-друг (без спрайта), от его лица («Я») звучат реплики.
- **Персонажи:** Илья, Илья Маг, Дима, Фёдоров.
- **Ветвление:** один выбор в середине главы → 2 концовки:
  - **«Тихий вечер»** — отдохнуть без бани;
  - **«Настоящий пар»** — пробудить Илюху (Илья превращается в Илью Мага, зажигает баню магией).
- **Звук:** полностью синтезируется в браузере через Web Audio API (щелчки, скрип двери, магия, огонь, пар, фоновая «подушка»). Аудиофайлов в проекте нет.
- **Технологии:** HTML + CSS + JS без фреймворков, Capacitor 7 (Android), сборка APK через GitHub Actions.

## Как играть

- **Клик / тап** по экрану (или `Пробел` / `Enter`) — докрутить реплику и перейти к следующей.
- В выборе: клик по варианту или клавиши `1` / `2`.
- Кнопка с динамиком — включить/выключить звук (запоминается).
- Кнопка с домиком — выйти в меню (прогресс сохраняется, на титульном экране появится «Продолжить»).
- Открытые концовки и прогресс хранятся в `localStorage`.

## Структура проекта

```
www/                      готовая веб-новелла (её и грузит Capacitor)
  index.html
  css/style.css
  js/story.js             сценарий: реплики, выбор, ветки, концовки
  js/audio.js             синтез звука на Web Audio API
  js/game.js              движок: печатающийся текст, спрайты, выборы, сохранения
  assets/bg/*.png         6 фонов (пиксель-арт, сгенерированы кодом)
  assets/chars/…          спрайты персонажей, нарезанные из исходных листов
  assets/fonts/…          шрифты Russo One и Rubik (локально, офлайн)
  assets/favicon.png
assets/                   исходники иконок и сплэша для Android (Custom Mode @capacitor/assets)
  icon-only.png           обычная иконка 1024×1024
  icon-foreground.png     передний план adaptive-иконки
  icon-background.png     фон adaptive-иконки
  splash.png / splash-dark.png   экран запуска 2732×2732
source-art/               исходные спрайт-листы персонажей
tools/                    скрипты генерации (спрайты, фоны, иконки, локальный сервер)
capacitor.config.json     appId, appName, webDir
.github/workflows/build-apk.yml   сборка APK в GitHub Actions
```

## Локальный предпросмотр (браузер)

```bash
npm install
npm start
```

Откройте <http://localhost:5173>. Ничего дополнительно собирать не нужно — `www/` уже содержит готовую игру.

## Получить APK через GitHub Actions

APK собирается автоматически в облаке GitHub — устанавливать Android Studio и SDK на свой компьютер не нужно.

1. Создайте новый репозиторий на GitHub (можно приватный).
2. Загрузите в него файлы проекта **без** папок `node_modules/` и `android/` — они исключены в `.gitignore` и не нужны.
   - Через сайт GitHub: **Add file → Upload files** (или загрузите архив и распакуйте в репозиторий).
   - Либо через GitHub Desktop: **Add local repository** → **Publish repository**.
3. Workflow запустится сам при пуше в ветку `main` (или `master`). Если нужно запустить вручную: вкладка **Actions** → **Build Android APK** → **Run workflow**.
4. Дождитесь зелёной галочки (обычно 4–8 минут).
5. Откройте завершившийся запуск, внизу в разделе **Artifacts** скачайте `banya-ne-greet-apk.zip`.
6. Распакуйте архив — внутри `app-debug.apk`. Перекиньте его на телефон и установите (Android спросит разрешение «Установка из неизвестных источников» — разрешите для файлового менеджера или браузера).

Что делает workflow:

1. Node.js 24 + Java 21 (Temurin) + Android SDK (platform 35, build-tools 35.0.0).
2. `npm ci` — установка зависимостей.
3. `npx cap add android` — генерация Android-проекта из шаблона Capacitor 7.
4. `npx capacitor-assets generate --android` — иконки и сплэш из `assets/`.
5. `npx cap sync android` — копирование `www/` в приложение.
6. `./gradlew assembleDebug` — сборка отладочного APK.
7. Выгрузка `android/app/build/outputs/apk/debug/app-debug.apk` как артефакта.

> APK отладочный (debug): подписан стандартным debug-ключом и подходит для установки на телефон. Для публикации в Google Play нужна отдельная release-сборка с собственным ключом.

### Изменить название или идентификатор приложения

- Название и `appId` — в `capacitor.config.json` (`appName`, `appId`). `appName` попадает в название приложения на телефоне.
- Название на титульном экране — в `www/index.html` (блок `.title-logo`), `<title>` и `meta description`.
- После изменения `appId` удалите старый APK с телефона: для Android это будет уже другое приложение.

## Сборка APK на своём компьютере (необязательно)

Понадобятся JDK 21 и Android SDK (platform 35, build-tools 35.0.0) с переменной `ANDROID_HOME`.

```bash
npm install
npm run android:add
npm run assets:android
npm run android:sync
cd android
gradlew.bat assembleDebug        # Windows; на Linux/macOS: ./gradlew assembleDebug
```

Готовый APK: `android/app/build/outputs/apk/debug/app-debug.apk`.

## Как пересоздать ассеты

Все картинки (кроме исходных спрайтов персонажей) сгенерированы кодом на Node.js + `pngjs`:

```bash
npm run backgrounds   # 6 фонов → www/assets/bg/
npm run icon          # иконки, сплэш → assets/, favicon → www/assets/favicon.png
npm run art           # backgrounds + icon
npm run sprites       # нарезать спрайты из исходных листов (нужна папка Wb в Downloads или SPRITES_SRC=путь)
```

Спрайты уже нарезаны и лежат в `www/assets/chars/`; исходные листы — в `source-art/`. `npm run sprites` нужен только если захотите заменить спрайты (ожидает файлы `Илья.png`, `Илья Маг.png`, `Дима.png`, `Фёдоров.png`).

## Как менять сюжет

Весь текст, выборы и ветки — в `www/js/story.js`. Это массив шагов:

| Шаг | Что делает |
| --- | --- |
| `{ chapter: { kicker, title } }` | карточка главы (автопропуск через ~3 с или по клику) |
| `{ bg: 'arrival' \| 'exterior_night' \| 'room_cold' \| 'room_warm' \| 'banya_cold' \| 'banya_steam' }` | смена фона (`banya_steam` включает анимацию пара) |
| `{ amb: 'calm' \| 'cold' \| 'magic' \| 'warm' }` | фоновая музыкальная подушка |
| `{ show: { ilya: 'center', dima: 'left', fedorov: 'right' } }` | вывести персонажей в слоты |
| `{ hide: 'all' }` или `{ hide: ['dima'] }` | убрать персонажей |
| `{ morph: { from, to, pose } }` | заменить персонажа в том же слоте (Илья → Илья Маг) |
| `{ sfx: 'door' \| 'magic' \| 'fire' \| 'steam' \| 'twinkle' }` | звуковой эффект |
| `{ flash: '#ff7a3a', shake: 1 }` | вспышка и тряска экрана |
| `{ who, text, pose? }` | реплика: `who` — `narrator`, `me`, `ilya`, `ilya_mag`, `dima`, `fedorov` |
| `{ choice: { prompt, hint?, options: [{ text, desc, goto }] } }` | выбор; `goto` — метка ветки |
| `{ label: 'имя' }` | метка для перехода |
| `{ ending: { id, kicker, title, subtitle, text } }` | экран концовки |

Кадры спрайтов: `ilya` — 00–07 (03 — закрытые глаза), `ilya_mag` — 00–11 (08–11 — с красным шаром, 10 — большой шар), `dima` — 00–07, `fedorov` — 00–07.
