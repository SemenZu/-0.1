/*
 * «Баня не греет» — звук на Web Audio API.
 * Все эффекты синтезируются кодом: никаких аудиофайлов не нужно,
 * поэтому новелла работает офлайн и ничего не весит.
 */
window.Sound = (function () {
  'use strict';

  let ctx = null;
  let master = null;
  let noiseBuf = null;
  let muted = false;

  let amb = null; // { gain, oscs, mode }

  function ensure() {
    if (ctx) {
      if (ctx.state === 'suspended') ctx.resume().catch(function () {});
      return true;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    try {
      ctx = new AC();
    } catch (e) {
      return false;
    }
    master = ctx.createGain();
    master.gain.value = muted ? 0 : 0.9;
    master.connect(ctx.destination);

    // буфер белого шума на 2 секунды
    const len = Math.floor(ctx.sampleRate * 2);
    noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = noiseBuf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    return true;
  }

  function now() {
    return ctx.currentTime;
  }

  function tone(o) {
    const t = now() + (o.delay || 0);
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = o.type || 'sine';
    osc.frequency.setValueAtTime(o.freq, t);
    if (o.to) osc.frequency.exponentialRampToValueAtTime(Math.max(1, o.to), t + o.dur);
    const peak = Math.max(0.0002, o.gain || 0.1);
    const attack = o.attack || 0.008;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + o.dur);
    osc.connect(g);
    g.connect(master);
    osc.start(t);
    osc.stop(t + o.dur + 0.05);
  }

  function noise(o) {
    const t = now() + (o.delay || 0);
    const src = ctx.createBufferSource();
    src.buffer = noiseBuf;
    src.loop = true;
    const filt = ctx.createBiquadFilter();
    filt.type = o.type || 'lowpass';
    filt.frequency.setValueAtTime(o.f0 || 1000, t);
    if (o.f1) filt.frequency.exponentialRampToValueAtTime(Math.max(20, o.f1), t + o.dur);
    filt.Q.value = o.q || 0.8;
    const g = ctx.createGain();
    const peak = Math.max(0.0002, o.gain || 0.1);
    const attack = o.attack || 0.01;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + attack);
    if (o.hold) g.gain.setValueAtTime(peak, t + attack + o.hold);
    g.gain.exponentialRampToValueAtTime(0.0001, t + o.dur);
    src.connect(filt);
    filt.connect(g);
    g.connect(master);
    src.start(t);
    src.stop(t + o.dur + 0.05);
  }

  // ───────────── простые эффекты ─────────────
  function click() {
    if (!ensure()) return;
    tone({ freq: 640, to: 460, type: 'sine', dur: 0.055, gain: 0.055 });
    noise({ type: 'highpass', f0: 2200, dur: 0.03, gain: 0.02 });
  }

  function choose() {
    if (!ensure()) return;
    tone({ freq: 520, type: 'triangle', dur: 0.08, gain: 0.08 });
    tone({ freq: 780, type: 'triangle', dur: 0.14, gain: 0.08, delay: 0.07 });
  }

  function door() {
    if (!ensure()) return;
    noise({ type: 'bandpass', f0: 520, f1: 260, q: 5, dur: 0.5, gain: 0.055, attack: 0.12 });
    tone({ freq: 220, to: 120, type: 'sawtooth', dur: 0.4, gain: 0.018, delay: 0.05, attack: 0.1 });
  }

  function magic() {
    if (!ensure()) return;
    // низкий «бум»
    tone({ freq: 110, to: 42, type: 'sine', dur: 0.9, gain: 0.24, attack: 0.02 });
    noise({ type: 'lowpass', f0: 300, f1: 1800, dur: 0.6, gain: 0.07, attack: 0.25 });
    // восходящее арпеджио-мерцание
    const notes = [392, 523.25, 659.25, 783.99, 1046.5, 1318.5, 1568];
    notes.forEach(function (f, i) {
      tone({ freq: f, type: 'triangle', dur: 0.34, gain: 0.075, delay: 0.06 + i * 0.075, attack: 0.01 });
      tone({ freq: f * 2, type: 'sine', dur: 0.22, gain: 0.028, delay: 0.06 + i * 0.075, attack: 0.01 });
    });
    // «искры»
    for (let i = 0; i < 7; i++) {
      tone({ freq: 1800 + Math.random() * 1600, type: 'sine', dur: 0.08, gain: 0.03, delay: 0.35 + Math.random() * 0.7 });
    }
    noise({ type: 'highpass', f0: 3000, dur: 0.9, gain: 0.028, attack: 0.35, hold: 0.05 });
  }

  function fire() {
    if (!ensure()) return;
    // «вжух» — вспышка пламени
    noise({ type: 'lowpass', f0: 180, f1: 2400, dur: 0.35, gain: 0.2, attack: 0.06 });
    noise({ type: 'lowpass', f0: 2200, f1: 300, dur: 1.3, gain: 0.16, attack: 0.05, delay: 0.18, hold: 0.1 });
    tone({ freq: 70, to: 38, type: 'sine', dur: 1.1, gain: 0.28, attack: 0.08, delay: 0.12 });
    // потрескивание дров
    for (let i = 0; i < 16; i++) {
      const d = 0.4 + Math.random() * 1.4;
      noise({ type: 'highpass', f0: 1800 + Math.random() * 2500, dur: 0.02 + Math.random() * 0.03, gain: 0.035 + Math.random() * 0.04, delay: d });
    }
  }

  function steam() {
    if (!ensure()) return;
    // мягкое шипение пара
    noise({ type: 'bandpass', f0: 1400, f1: 900, q: 0.7, dur: 1.6, gain: 0.085, attack: 0.45, hold: 0.2 });
    noise({ type: 'highpass', f0: 3500, dur: 1.2, gain: 0.025, attack: 0.5 });
    tone({ freq: 196, to: 293.66, type: 'sine', dur: 0.9, gain: 0.05, attack: 0.3, delay: 0.1 });
    tone({ freq: 392, type: 'sine', dur: 1.0, gain: 0.035, attack: 0.4, delay: 0.35 });
  }

  function twinkle() {
    if (!ensure()) return;
    [523.25, 659.25, 783.99, 1046.5].forEach(function (f, i) {
      tone({ freq: f, type: 'sine', dur: 0.5, gain: 0.055, delay: i * 0.11, attack: 0.015 });
      tone({ freq: f * 2, type: 'sine', dur: 0.3, gain: 0.018, delay: i * 0.11, attack: 0.015 });
    });
  }

  function ending() {
    if (!ensure()) return;
    // тёплый финальный аккорд
    [261.63, 329.63, 392.0, 523.25, 659.25].forEach(function (f, i) {
      tone({ freq: f, type: 'triangle', dur: 1.6, gain: 0.055, delay: i * 0.12, attack: 0.08 });
      tone({ freq: f / 2, type: 'sine', dur: 1.8, gain: 0.04, delay: i * 0.12, attack: 0.1 });
    });
    for (let i = 0; i < 6; i++) {
      tone({ freq: 1568 + Math.random() * 1200, type: 'sine', dur: 0.35, gain: 0.022, delay: 0.5 + i * 0.13 });
    }
  }

  // ───────────── фоновая «подушка» ─────────────
  const CHORDS = {
    calm:  { notes: [110.0, 164.81, 220.0, 329.63], cutoff: 430, vol: 0.03 },
    cold:  { notes: [73.42, 110.0, 174.61, 220.0], cutoff: 360, vol: 0.032 },
    magic: { notes: [73.42, 146.83, 220.0, 277.18, 369.99], cutoff: 620, vol: 0.03 },
    warm:  { notes: [130.81, 196.0, 261.63, 329.63, 392.0], cutoff: 540, vol: 0.028 },
  };

  function setAmb(mode) {
    if (!ensure()) return;
    if (!mode) return;
    if (amb && amb.mode === mode) return;

    // плавно гасим старую подушку и освобождаем узлы
    const old = amb;
    if (old) {
      const t0 = now();
      try {
        old.gain.gain.cancelScheduledValues(t0);
        old.gain.gain.setValueAtTime(Math.max(0.0001, old.gain.gain.value), t0);
        old.gain.gain.linearRampToValueAtTime(0.0001, t0 + 1.1);
      } catch (e) {}
      setTimeout(function () {
        old.oscs.forEach(function (o) { try { o.stop(); } catch (e) {} });
        try { old.gain.disconnect(); } catch (e) {}
      }, 1300);
    }

    const chord = CHORDS[mode] || CHORDS.calm;
    const t = now();
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(1, t + 2.2);
    g.connect(master);
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = chord.cutoff;
    filter.Q.value = 0.4;
    filter.connect(g);

    const oscs = [];
    chord.notes.forEach(function (f, i) {
      const osc = ctx.createOscillator();
      osc.type = i % 2 === 0 ? 'sine' : 'triangle';
      osc.frequency.value = f;
      osc.detune.value = (i % 2 === 0 ? -1 : 1) * (3 + i);
      const ng = ctx.createGain();
      ng.gain.value = chord.vol * (i === 0 ? 1.25 : 1);
      osc.connect(ng);
      ng.connect(filter);
      osc.start(t);
      oscs.push(osc);
    });
    // медленное «дыхание» громкости
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.frequency.value = 0.11;
    lfoGain.gain.value = 0.11;
    lfo.connect(lfoGain);
    lfoGain.connect(g.gain);
    lfo.start(t);
    oscs.push(lfo);

    amb = { gain: g, oscs: oscs, mode: mode };
  }

  function setMuted(v) {
    muted = !!v;
    if (master && ctx) {
      const t = ctx.currentTime;
      master.gain.cancelScheduledValues(t);
      master.gain.linearRampToValueAtTime(muted ? 0.0001 : 0.9, t + 0.15);
    }
  }

  function isMuted() { return muted; }

  return {
    ensure: ensure,
    click: click,
    choose: choose,
    door: door,
    magic: magic,
    fire: fire,
    steam: steam,
    twinkle: twinkle,
    ending: ending,
    setAmb: setAmb,
    setMuted: setMuted,
    isMuted: isMuted,
  };
})();
