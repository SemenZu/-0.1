/*
 * «Баня не греет» — движок визуальной новеллы.
 * Без зависимостей: титульный экран, печатающийся текст, выборы,
 * смена фонов/спрайтов, сохранение прогресса и открытых концовок.
 */
(function () {
  'use strict';

  const STORY = window.STORY || [];
  const Sound = window.Sound;

  // ───────────────────────── справочники ─────────────────────────

  const BG = {
    arrival: 'assets/bg/bg_arrival.png',
    exterior_night: 'assets/bg/bg_exterior_night.png',
    room_cold: 'assets/bg/bg_room_cold.png',
    room_warm: 'assets/bg/bg_room_warm.png',
    banya_cold: 'assets/bg/bg_banya_cold.png',
    banya_steam: 'assets/bg/bg_banya_steam.png',
  };

  const CHARS = {
    ilya:     { name: 'Илья',      frames: 8,  tag: '#9db6d6', blink: 3 },
    ilya_mag: { name: 'Илья Маг',  frames: 12, tag: '#ff8a4c', blink: null },
    dima:     { name: 'Дима',      frames: 8,  tag: '#c9a4e6', blink: 3 },
    fedorov:  { name: 'Фёдоров',   frames: 8,  tag: '#e0b070', blink: 3 },
  };

  const SPEAKERS = {
    narrator: { name: '', tag: null },
    me:       { name: 'Я', tag: '#e9c98e' },
  };

  const ENDINGS = [
    { id: 'quiet', title: 'Тихий вечер' },
    { id: 'steam', title: 'Настоящий пар' },
  ];

  const KEY_SAVE = 'bng.save.v1';
  const KEY_ENDINGS = 'bng.endings.v1';
  const KEY_MUTED = 'bng.muted.v1';

  const ICON_SOUND_ON = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M4 9.5h3.2L12 5.5v13l-4.8-4H4z" fill="currentColor"/><path d="M15.5 8.6a5 5 0 0 1 0 6.8M18 6a8.6 8.6 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
  const ICON_SOUND_OFF = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M4 9.5h3.2L12 5.5v13l-4.8-4H4z" fill="currentColor"/><path d="m16 9 5 5m0-5-5 5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';

  function frameUrl(id, pose) {
    const max = CHARS[id] ? CHARS[id].frames : 8;
    const p = Math.max(0, Math.min((pose | 0), max - 1));
    return 'assets/chars/' + id + '/' + String(p).padStart(2, '0') + '.png';
  }

  // ───────────────────────── DOM ─────────────────────────

  const $ = function (id) { return document.getElementById(id); };

  const titleScreen = $('title-screen');
  const gameScreen = $('game-screen');
  const stage = $('stage');
  const bgLayers = [$('bg-a'), $('bg-b')];
  const charsLayer = $('chars-layer');
  const flashEl = $('fx-flash');
  const chapterCard = $('chapter-card');
  const chapterKicker = $('chapter-kicker');
  const chapterTitle = $('chapter-title');
  const choicesVeil = $('choices-veil');
  const choicesEl = $('choices');
  const endingCard = $('ending-card');
  const hudChapter = $('hud-chapter');
  const btnSound = $('btn-sound');
  const btnHome = $('btn-home');
  const dialogueWrap = $('dialogue-wrap');
  const dialogueEl = $('dialogue');
  const speakerEl = $('speaker');
  const dialogueText = $('dialogue-text');
  const btnStart = $('btn-start');
  const btnContinue = $('btn-continue');
  const titleEndings = $('title-endings');

  // ───────────────────────── состояние ─────────────────────────

  let mode = 'title';           // title | idle | chapter | typing | ready | choice | ending
  let idx = 0;                  // индекс следующего шага сценария
  let state = emptyState();
  let chapterTimer = 0;
  let typeTimer = 0;
  const typing = { full: [], pos: 0 };
  const chars = new Map();      // id -> { el, img, slot, pose, base, blinkTimer }
  const labels = {};
  let choiceButtons = [];

  function emptyState() {
    return { bg: null, amb: null, steam: false, chapter: '', chars: [] };
  }

  STORY.forEach(function (s, i) {
    if (s && s.label) labels[s.label] = i;
  });

  // ───────────────────────── хранилище ─────────────────────────

  function readJSON(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) { return fallback; }
  }
  function writeJSON(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) {}
  }
  function removeKey(key) {
    try { localStorage.removeItem(key); } catch (e) {}
  }

  function getEndings() {
    const arr = readJSON(KEY_ENDINGS, []);
    return Array.isArray(arr) ? arr : [];
  }

  function saveGame(atIdx) {
    writeJSON(KEY_SAVE, {
      v: 1,
      idx: atIdx,
      state: {
        bg: state.bg,
        amb: state.amb,
        steam: state.steam,
        chapter: state.chapter,
        chars: Array.from(chars.entries()).map(function (kv) {
          return { id: kv[0], slot: kv[1].slot, pose: kv[1].pose };
        }),
      },
    });
  }

  function loadSave() {
    const s = readJSON(KEY_SAVE, null);
    if (!s || typeof s.idx !== 'number' || s.idx < 0 || s.idx >= STORY.length) return null;
    return s;
  }

  // ───────────────────────── предзагрузка картинок ─────────────────────────

  function preload() {
    Object.keys(BG).forEach(function (k) {
      const img = new Image();
      img.src = BG[k];
    });
    Object.keys(CHARS).forEach(function (id) {
      for (let i = 0; i < CHARS[id].frames; i++) {
        const img = new Image();
        img.src = frameUrl(id, i);
      }
    });
  }

  // ───────────────────────── фон и пар ─────────────────────────

  function setBg(key, instant) {
    const url = BG[key];
    if (!url) return;
    state.bg = key;
    state.steam = key === 'banya_steam';
    stage.classList.toggle('steam-on', state.steam);

    const activeIdx = bgLayers[0].classList.contains('on') ? 0 : (bgLayers[1].classList.contains('on') ? 1 : -1);
    const next = bgLayers[activeIdx === 1 ? 0 : 1];
    const prev = activeIdx >= 0 ? bgLayers[activeIdx] : null;

    if (instant || !prev) {
      bgLayers.forEach(function (l) { l.classList.remove('on'); l.style.backgroundImage = ''; });
      next.style.backgroundImage = 'url("' + url + '")';
      if (prev) prev.style.backgroundImage = '';
      // включаем без анимации перехода
      next.style.transition = 'none';
      next.classList.add('on');
      void next.offsetWidth;
      next.style.transition = '';
      return;
    }
    if (prev && prev.style.backgroundImage.indexOf(url) !== -1) return;
    next.style.backgroundImage = 'url("' + url + '")';
    next.classList.add('on');
    prev.classList.remove('on');
  }

  // ───────────────────────── персонажи ─────────────────────────

  function createCharNode(id, slot, pose) {
    const el = document.createElement('div');
    el.className = 'char';
    el.dataset.id = id;
    el.dataset.slot = slot || 'center';
    const img = document.createElement('img');
    img.alt = '';
    img.draggable = false;
    img.src = frameUrl(id, pose || 0);
    el.appendChild(img);
    charsLayer.appendChild(el);
    // даём браузеру отрисовать стартовое состояние, затем плавно проявляем
    void el.offsetWidth;
    el.classList.add('present', 'neutral');
    const node = { el: el, img: img, slot: slot || 'center', pose: pose || 0, blinkTimer: 0, blinking: false };
    chars.set(id, node);
    return node;
  }

  function addChar(id, slot, pose) {
    if (!CHARS[id]) return null;
    const cur = chars.get(id);
    if (cur) {
      if (slot && slot !== cur.slot) { cur.slot = slot; cur.el.dataset.slot = slot; }
      if (typeof pose === 'number' && pose !== cur.pose) setPose(id, pose);
      return cur;
    }
    return createCharNode(id, slot, pose);
  }

  function setPose(id, pose) {
    const c = chars.get(id);
    if (!c) return;
    c.pose = pose;
    c.blinking = false;
    c.img.src = frameUrl(id, pose);
  }

  function removeChar(id) {
    const c = chars.get(id);
    if (!c) return;
    chars.delete(id);
    c.el.classList.remove('present', 'active', 'neutral', 'dim');
    setTimeout(function () {
      if (c.el.parentNode) c.el.parentNode.removeChild(c.el);
    }, 420);
  }

  function morphChar(from, to, pose) {
    if (!CHARS[to]) return;
    const src = chars.get(from);
    const slot = src ? src.slot : 'center';
    if (src) {
      chars.delete(from);
      src.el.classList.remove('present', 'active', 'neutral', 'dim');
      const oldEl = src.el;
      setTimeout(function () { if (oldEl.parentNode) oldEl.parentNode.removeChild(oldEl); }, 50);
    }
    const node = createCharNode(to, slot, typeof pose === 'number' ? pose : 8);
    node.el.classList.remove('neutral');
    node.el.classList.add('active', 'pulse');
    setTimeout(function () { node.el.classList.remove('pulse'); }, 760);
  }

  function hideChars(which) {
    if (which === 'all') {
      Array.from(chars.keys()).forEach(removeChar);
    } else if (Array.isArray(which)) {
      which.forEach(removeChar);
    } else if (typeof which === 'string') {
      removeChar(which);
    }
  }

  function highlight(speaker) {
    const isChar = !!(speaker && CHARS[speaker]);
    chars.forEach(function (c, id) {
      c.el.classList.remove('active', 'dim', 'neutral');
      if (!isChar) c.el.classList.add('neutral');
      else if (id === speaker) c.el.classList.add('active');
      else c.el.classList.add('dim');
    });
  }

  // мигание персонажей в покое
  function startBlinkLoop() {
    setInterval(function () {
      if (mode !== 'ready' && mode !== 'typing') return;
      chars.forEach(function (c, id) {
        const def = CHARS[id];
        if (!def || def.blink == null) return;
        if (c.pose !== 0 || c.blinking) return;
        if (Math.random() > 0.55) return;
        c.blinking = true;
        c.img.src = frameUrl(id, def.blink);
        setTimeout(function () {
          if (!c.blinking) return;
          c.blinking = false;
          if (chars.get(id) === c && c.pose === 0) c.img.src = frameUrl(id, 0);
        }, 140);
      });
    }, 1700);
  }

  // ───────────────────────── звук ─────────────────────────

  function applyMuted() {
    const m = !!readJSON(KEY_MUTED, false);
    Sound.setMuted(m);
    btnSound.innerHTML = m ? ICON_SOUND_OFF : ICON_SOUND_ON;
    btnSound.classList.toggle('off', m);
    btnSound.setAttribute('aria-pressed', m ? 'true' : 'false');
  }

  function toggleMute() {
    const m = !Sound.isMuted();
    Sound.setMuted(m);
    writeJSON(KEY_MUTED, m);
    btnSound.innerHTML = m ? ICON_SOUND_OFF : ICON_SOUND_ON;
    btnSound.classList.toggle('off', m);
    btnSound.setAttribute('aria-pressed', m ? 'true' : 'false');
    if (!m) { Sound.ensure(); Sound.click(); applyAmb(); }
  }

  function applyAmb() {
    if (state.amb) Sound.setAmb(state.amb);
  }

  function playSfx(name) {
    if (name === 'door' && Sound.door) Sound.door();
    else if (name === 'magic' && Sound.magic) Sound.magic();
    else if (name === 'fire' && Sound.fire) Sound.fire();
    else if (name === 'steam' && Sound.steam) Sound.steam();
    else if (name === 'twinkle' && Sound.twinkle) Sound.twinkle();
  }

  function doFlash(color) {
    flashEl.style.background = color || '#fff';
    flashEl.classList.remove('go');
    void flashEl.offsetWidth;
    flashEl.classList.add('go');
  }

  function doShake() {
    stage.classList.remove('shake');
    void stage.offsetWidth;
    stage.classList.add('shake');
    setTimeout(function () { stage.classList.remove('shake'); }, 700);
  }

  // ───────────────────────── диалог ─────────────────────────

  function showDialogue(show) {
    dialogueWrap.classList.toggle('soft-hidden', !show);
  }

  function setSpeaker(who) {
    const isChar = !!CHARS[who];
    const info = isChar ? CHARS[who] : (SPEAKERS[who] || { name: '', tag: null });
    if (!info.name) {
      speakerEl.classList.add('hidden');
      speakerEl.textContent = '';
      dialogueEl.classList.add('narrator');
      dialogueEl.classList.remove('character');
      return;
    }
    speakerEl.classList.remove('hidden');
    dialogueEl.classList.remove('narrator');
    dialogueEl.classList.add('character');
    speakerEl.style.setProperty('--tag', info.tag || '#e0a25a');
    speakerEl.innerHTML = '<span class="speaker-gem">◆</span>' + info.name;
  }

  function typeText(text) {
    clearTimeout(typeTimer);
    const arr = Array.from(text);
    typing.full = arr;
    typing.pos = 0;
    dialogueText.textContent = '';
    dialogueEl.classList.remove('ready');
    mode = 'typing';

    const step = function () {
      typing.pos++;
      dialogueText.textContent = typing.full.slice(0, typing.pos).join('');
      if (typing.pos >= typing.full.length) { finishTyping(); return; }
      const ch = typing.full[typing.pos - 1];
      let d = 24;
      if ('!.?…'.indexOf(ch) !== -1) d = 175;
      else if (',;:—'.indexOf(ch) !== -1) d = 85;
      else if (ch === ' ') d = 14;
      if (typing.pos > 70) d *= 0.7;
      typeTimer = setTimeout(function () { if (mode === 'typing') step(); }, d);
    };
    step();
  }

  function finishTyping() {
    clearTimeout(typeTimer);
    dialogueText.textContent = typing.full.join('');
    if (mode === 'typing') mode = 'ready';
    dialogueEl.classList.add('ready');
  }

  // ───────────────────────── главы ─────────────────────────

  function showChapter(step) {
    state.chapter = step.kicker + ' · ' + step.title;
    hudChapter.textContent = state.chapter;
    hudChapter.classList.add('show');
    chapterKicker.textContent = step.kicker;
    chapterTitle.textContent = step.title;
    chapterCard.classList.add('show');
    showDialogue(false);
    highlight(null);
    mode = 'chapter';
    saveGame(idx + 1);
    clearTimeout(chapterTimer);
    chapterTimer = setTimeout(skipChapter, 2900);
  }

  function skipChapter() {
    if (mode !== 'chapter') return;
    clearTimeout(chapterTimer);
    chapterCard.classList.remove('show');
    mode = 'idle';
    run();
  }

  // ───────────────────────── выбор ─────────────────────────

  function showChoice(step) {
    const c = step.choice;
    mode = 'choice';
    showDialogue(false);
    choicesEl.innerHTML = '';
    choiceButtons = [];

    const wrap = document.createElement('div');
    wrap.className = 'choice-box';
    wrap.style.display = 'flex';
    wrap.style.flexDirection = 'column';
    wrap.style.gap = '12px';

    const prompt = document.createElement('div');
    prompt.className = 'choice-prompt';
    prompt.textContent = c.prompt || '';
    wrap.appendChild(prompt);

    if (c.hint) {
      const hint = document.createElement('div');
      hint.className = 'choice-hint';
      hint.textContent = c.hint;
      wrap.appendChild(hint);
    }

    const list = document.createElement('div');
    list.className = 'choice-list';

    (c.options || []).forEach(function (opt, i) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'choice-option ' + (i === 0 ? 'opt-calm' : 'opt-fire');
      btn.dataset.index = String(i);

      const num = document.createElement('span');
      num.className = 'opt-num';
      num.textContent = String(i + 1);

      const body = document.createElement('span');
      body.className = 'opt-body';
      const title = document.createElement('span');
      title.className = 'opt-title';
      title.textContent = opt.text;
      body.appendChild(title);
      if (opt.desc) {
        const desc = document.createElement('span');
        desc.className = 'opt-desc';
        desc.textContent = opt.desc;
        body.appendChild(desc);
      }

      btn.appendChild(num);
      btn.appendChild(body);
      btn.addEventListener('click', function (ev) {
        ev.stopPropagation();
        chooseOption(i);
      });
      list.appendChild(btn);
      choiceButtons.push(btn);
    });

    wrap.appendChild(list);
    choicesEl.appendChild(wrap);
    choicesVeil.classList.add('show');
    choicesEl.classList.add('show');

    saveGame(idx);
    setTimeout(function () {
      if (choiceButtons[0]) choiceButtons[0].focus({ preventScroll: true });
    }, 60);
  }

  function chooseOption(i) {
    if (mode !== 'choice') return;
    const step = STORY[idx];
    if (!step || !step.choice) return;
    const opt = step.choice.options[i];
    if (!opt) return;
    Sound.ensure();
    Sound.choose();
    hideChoice();
    const target = labels[opt.goto];
    if (typeof target === 'number') {
      idx = target + 1;
    } else {
      idx = idx + 1;
    }
    saveGame(idx);
    run();
  }

  function hideChoice() {
    choicesEl.classList.remove('show');
    choicesVeil.classList.remove('show');
    if (mode === 'choice') mode = 'idle';
    setTimeout(function () {
      if (mode !== 'choice') choicesEl.innerHTML = '';
    }, 340);
  }

  // ───────────────────────── концовки ─────────────────────────

  function showEnding(e, stepIdx) {
    mode = 'ending';
    clearTimeout(typeTimer);
    showDialogue(false);
    hideChoice();
    highlight(null);

    const opened = getEndings();
    if (opened.indexOf(e.id) === -1) {
      opened.push(e.id);
      writeJSON(KEY_ENDINGS, opened);
    }
    removeKey(KEY_SAVE);

    const slots = ENDINGS.map(function (item) {
      const got = opened.indexOf(item.id) !== -1;
      return '<span class="ending-slot' + (got ? ' got' : '') + '">' +
        '<span class="gem">' + (got ? '◆' : '◇') + '</span>' + item.title +
        (item.id === e.id ? ' · сейчас' : '') + '</span>';
    }).join('');

    endingCard.innerHTML =
      '<div class="ending-panel">' +
        '<div class="ending-kicker"></div>' +
        '<div class="ending-title"></div>' +
        '<div class="ending-orn">◆ ◆ ◆</div>' +
        '<div class="ending-subtitle"></div>' +
        '<p class="ending-text"></p>' +
        '<div class="ending-progress">' + slots + '</div>' +
        '<div class="ending-actions">' +
          '<button class="btn btn-primary" type="button" data-act="again">Пройти заново</button>' +
          '<button class="btn btn-ghost" type="button" data-act="menu">В меню</button>' +
        '</div>' +
      '</div>';

    endingCard.querySelector('.ending-kicker').textContent = e.kicker || 'Концовка';
    endingCard.querySelector('.ending-title').textContent = e.title || '';
    endingCard.querySelector('.ending-subtitle').textContent = e.subtitle || '';
    endingCard.querySelector('.ending-text').textContent = e.text || '';

    endingCard.classList.add('show');
    state.chapter = '';
    hudChapter.classList.remove('show');
    Sound.ensure();
    Sound.ending();
  }

  endingCard.addEventListener('click', function (ev) {
    const btn = ev.target.closest('[data-act]');
    if (!btn) return;
    ev.stopPropagation();
    Sound.click();
    const act = btn.dataset.act;
    endingCard.classList.remove('show');
    if (act === 'again') {
      startNewGame();
    } else {
      goTitle();
    }
  });

  // ───────────────────────── выполнение сценария ─────────────────────────

  function run() {
    while (idx < STORY.length) {
      const step = STORY[idx];

      if (step.label) { idx++; continue; }
      if (step.goto && labels[step.goto] != null) { idx = labels[step.goto] + 1; continue; }

      // ── директивы (могут идти вместе с репликой) ──
      if (step.bg) setBg(step.bg, false);
      if (step.amb) { state.amb = step.amb; applyAmb(); }
      if (step.hide) hideChars(step.hide);
      if (step.show) {
        Object.keys(step.show).forEach(function (id) { addChar(id, step.show[id]); });
      }
      if (step.morph) morphChar(step.morph.from, step.morph.to, step.morph.pose);
      if (step.pose && typeof step.pose === 'object') {
        Object.keys(step.pose).forEach(function (id) { setPose(id, step.pose[id]); });
      }
      if (step.sfx) playSfx(step.sfx);
      if (step.flash) doFlash(step.flash);
      if (step.shake) doShake();

      // ── карточка главы ──
      if (step.chapter) {
        showChapter(step.chapter);
        idx++;
        return;
      }

      // ── концовка ──
      if (step.ending) {
        showEnding(step.ending, idx);
        return;
      }

      // ── выбор ──
      if (step.choice) {
        showChoice(step);
        return;
      }

      // ── реплика ──
      if (step.who) {
        showDialogue(true);
        hideChoice();
        endingCard.classList.remove('show');
        chapterCard.classList.remove('show');

        setSpeaker(step.who);
        if (CHARS[step.who]) {
          if (typeof step.pose === 'number') setPose(step.who, step.pose);
          highlight(step.who);
        } else {
          highlight(null);
        }

        idx++;
        // сохраняемся на текущей реплике: «Продолжить» покажет её с начала
        saveGame(idx - 1);
        typeText(step.text || '');
        return;
      }

      idx++;
    }

    // сценарий закончился (не должен, но на всякий случай)
    goTitle();
  }

  // ───────────────────────── управление ─────────────────────────

  function advance() {
    if (mode === 'chapter') { skipChapter(); return; }
    if (mode === 'typing') { finishTyping(); Sound.click(); return; }
    if (mode === 'ready') { Sound.click(); run(); return; }
  }

  gameScreen.addEventListener('click', function (ev) {
    if (ev.target.closest('.hud, .choices, .ending-card, .choice-option, .chapter-card')) return;
    if (ev.target.closest('.dialogue')) { advance(); return; }
    advance();
  });

  window.addEventListener('keydown', function (ev) {
    if (titleScreen.classList.contains('active')) return;
    if (ev.repeat) return;

    if (mode === 'choice') {
      if (/^[1-9]$/.test(ev.key)) {
        const n = parseInt(ev.key, 10) - 1;
        if (choiceButtons[n]) { ev.preventDefault(); chooseOption(n); }
      }
      return;
    }
    if (mode === 'ending') return;

    if (ev.key === ' ' || ev.key === 'Enter' || ev.code === 'Space') {
      // не мешаем нажатию на кнопки HUD
      if (ev.target && ev.target.closest && ev.target.closest('.hud')) return;
      ev.preventDefault();
      advance();
    }
  });

  btnSound.addEventListener('click', function (ev) {
    ev.stopPropagation();
    toggleMute();
  });

  btnHome.addEventListener('click', function (ev) {
    ev.stopPropagation();
    Sound.click();
    goTitle();
  });

  // ───────────────────────── экраны ─────────────────────────

  function refreshTitle() {
    const openings = getEndings();
    const count = ENDINGS.filter(function (e) { return openings.indexOf(e.id) !== -1; }).length;
    titleEndings.textContent = 'Открыто концовок: ' + count + ' из ' + ENDINGS.length;
    const save = loadSave();
    btnContinue.classList.toggle('hidden', !save);
  }

  function goTitle() {
    clearTimeout(chapterTimer);
    clearTimeout(typeTimer);
    mode = 'title';
    chapterCard.classList.remove('show');
    endingCard.classList.remove('show');
    choicesVeil.classList.remove('show');
    choicesEl.classList.remove('show');
    choicesEl.innerHTML = '';
    dialogueEl.classList.remove('ready');
    hudChapter.classList.remove('show');
    refreshTitle();
    gameScreen.classList.remove('active');
    titleScreen.classList.add('active');
    window.scrollTo(0, 0);
  }

  function resetStage() {
    clearTimeout(chapterTimer);
    clearTimeout(typeTimer);
    chars.forEach(function (c) {
      if (c.el.parentNode) c.el.parentNode.removeChild(c.el);
    });
    chars.clear();
    charsLayer.innerHTML = '';
    chapterCard.classList.remove('show');
    endingCard.classList.remove('show');
    endingCard.innerHTML = '';
    choicesEl.classList.remove('show');
    choicesEl.innerHTML = '';
    choicesVeil.classList.remove('show');
    dialogueEl.classList.remove('ready');
    dialogueText.textContent = '';
    speakerEl.classList.add('hidden');
    stage.classList.remove('steam-on', 'shake');
    flashEl.classList.remove('go');
    hudChapter.classList.remove('show');
    hudChapter.textContent = '';
  }

  function enterGame() {
    titleScreen.classList.remove('active');
    gameScreen.classList.add('active');
    Sound.ensure();
    applyMuted();
  }

  function startNewGame() {
    Sound.ensure();
    resetStage();
    state = emptyState();
    idx = 0;
    enterGame();
    mode = 'idle';
    applyMuted();
    run();
  }

  function continueGame() {
    const save = loadSave();
    if (!save || save.idx >= STORY.length) { startNewGame(); return; }
    Sound.ensure();
    resetStage();
    idx = save.idx;
    const st = save.state || {};
    state = emptyState();
    state.amb = st.amb || null;
    if (st.chapter) {
      state.chapter = st.chapter;
      hudChapter.textContent = st.chapter;
      hudChapter.classList.add('show');
    }
    if (st.bg && BG[st.bg]) setBg(st.bg, true);
    if (Array.isArray(st.chars)) {
      st.chars.forEach(function (c) {
        if (CHARS[c.id]) addChar(c.id, c.slot, typeof c.pose === 'number' ? c.pose : 0);
      });
    }
    enterGame();
    mode = 'idle';
    applyMuted();
    applyAmb();
    run();
  }

  btnStart.addEventListener('click', function (ev) {
    ev.stopPropagation();
    Sound.ensure();
    Sound.click();
    startNewGame();
  });

  btnContinue.addEventListener('click', function (ev) {
    ev.stopPropagation();
    Sound.ensure();
    Sound.click();
    continueGame();
  });

  // ───────────────────────── запуск ─────────────────────────

  function init() {
    preload();
    applyMuted();
    refreshTitle();
    startBlinkLoop();

    // разблокировка звука по первому касанию (требование мобильных браузеров)
    const unlock = function () {
      Sound.ensure();
      applyAmb();
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
    };
    window.addEventListener('pointerdown', unlock);
    window.addEventListener('keydown', unlock);
  }

  init();
})();
