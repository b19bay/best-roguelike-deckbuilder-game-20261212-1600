// HIVEFALL — sound from oscillators only. No audio files, no network:
// a soft hive hum under everything, and small honest noises for cards,
// stings, wax, and the turn ending when you mean it.
(function (root) {
  'use strict';

  let ctx = null;
  let master = null;
  let muted = false;
  let humNodes = null;

  function ensureContext() {
    if (ctx) return ctx;
    const AC = root.AudioContext || root.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = muted ? 0 : 0.5;
    master.connect(ctx.destination);
    return ctx;
  }

  function tone(freq, dur, type, vol, slideTo) {
    if (!ensureContext() || muted) return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    gain.gain.setValueAtTime(vol || 0.15, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(gain);
    gain.connect(master);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  function noiseBurst(dur, vol, filterFreq) {
    if (!ensureContext() || muted) return;
    const t = ctx.currentTime;
    const len = Math.floor(ctx.sampleRate * dur);
    const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = filterFreq || 1200;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(vol || 0.12, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(master);
    src.start(t);
  }

  // The hive hum: two detuned saws through a lowpass, breathing slowly.
  // It swells when the fight turns against the queen.
  function startHum() {
    if (!ensureContext() || humNodes) return;
    const gain = ctx.createGain();
    gain.gain.value = 0.018;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 420;
    const a = ctx.createOscillator();
    const b = ctx.createOscillator();
    a.type = 'sawtooth'; a.frequency.value = 110;
    b.type = 'sawtooth'; b.frequency.value = 164.8;
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.frequency.value = 0.13;
    lfoGain.gain.value = 0.007;
    lfo.connect(lfoGain);
    lfoGain.connect(gain.gain);
    a.connect(filter); b.connect(filter);
    filter.connect(gain);
    gain.connect(master);
    a.start(); b.start(); lfo.start();
    humNodes = { gain: gain, a: a, b: b, lfo: lfo };
  }

  function setHumDanger(danger) {
    if (!humNodes || !ctx) return;
    const target = 0.018 + Math.min(1, Math.max(0, danger)) * 0.03;
    humNodes.gain.gain.setTargetAtTime(target, ctx.currentTime, 0.4);
  }

  const sfx = {
    cardPlay: function () { noiseBurst(0.08, 0.08, 2400); tone(520, 0.07, 'triangle', 0.05, 760); },
    sting: function () { tone(1400, 0.16, 'sawtooth', 0.07, 300); noiseBurst(0.1, 0.1, 3000); },
    wax: function () { tone(220, 0.18, 'sine', 0.14, 180); tone(330, 0.14, 'triangle', 0.06); },
    smoke: function () { noiseBurst(0.35, 0.05, 600); },
    hatch: function () { tone(660, 0.09, 'sine', 0.08); setTimeout(function () { tone(880, 0.12, 'sine', 0.08); }, 70); },
    hurt: function () { tone(160, 0.2, 'square', 0.08, 90); },
    enemyDown: function () { tone(420, 0.3, 'triangle', 0.12, 70); noiseBurst(0.2, 0.08, 900); },
    endTurn: function () { tone(392, 0.1, 'triangle', 0.09); setTimeout(function () { tone(294, 0.14, 'triangle', 0.09); }, 90); },
    coin: function () { tone(1180, 0.08, 'sine', 0.09); setTimeout(function () { tone(1560, 0.14, 'sine', 0.09); }, 60); },
    victory: function () {
      [523, 659, 784, 1046].forEach(function (f, i) {
        setTimeout(function () { tone(f, 0.28, 'triangle', 0.12); }, i * 110);
      });
    },
    defeat: function () {
      [392, 330, 262, 196].forEach(function (f, i) {
        setTimeout(function () { tone(f, 0.4, 'sine', 0.12); }, i * 170);
      });
    },
    click: function () { tone(740, 0.04, 'triangle', 0.05); }
  };

  function toggleMute() {
    muted = !muted;
    if (master) master.gain.value = muted ? 0 : 0.5;
    return muted;
  }

  root.HF = root.HF || {};
  root.HF.sfx = sfx;
  root.HF.startHum = startHum;
  root.HF.setHumDanger = setHumDanger;
  root.HF.toggleMute = toggleMute;
  root.HF.isMuted = function () { return muted; };
})(typeof window !== 'undefined' ? window : globalThis);
