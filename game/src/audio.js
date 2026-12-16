// Tiny synthesized sound effects with WebAudio. No audio files needed.
(function () {
  'use strict';
  const TT = (window.TwilightTwins = window.TwilightTwins || {});

  let context = null;
  let muted = false;

  function ensureContext() {
    if (!context) {
      const AudioCtor = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtor) return null;
      context = new AudioCtor();
    }
    if (context.state === 'suspended') context.resume();
    return context;
  }

  function tone(frequency, duration, options) {
    if (muted) return;
    const ctx = ensureContext();
    if (!ctx) return;
    const opts = options || {};
    const start = ctx.currentTime + (opts.delay || 0);
    const oscillator = ctx.createOscillator();
    const gain = ctx.createGain();
    oscillator.type = opts.type || 'sine';
    oscillator.frequency.setValueAtTime(frequency, start);
    if (opts.slideTo) oscillator.frequency.exponentialRampToValueAtTime(opts.slideTo, start + duration);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(opts.volume || 0.12, start + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    oscillator.connect(gain).connect(ctx.destination);
    oscillator.start(start);
    oscillator.stop(start + duration + 0.05);
  }

  // A find chimes higher as the combo streak grows.
  function findSound(combo) {
    const base = 660 * Math.pow(2, Math.min(combo, 8) / 12);
    tone(base, 0.22, { type: 'sine', volume: 0.14 });
    tone(base * 1.5, 0.3, { type: 'sine', volume: 0.1, delay: 0.06 });
    tone(base * 2, 0.36, { type: 'triangle', volume: 0.06, delay: 0.12 });
  }

  function missSound() {
    tone(160, 0.22, { type: 'triangle', volume: 0.12, slideTo: 110 });
  }

  function hintSound() {
    tone(880, 0.16, { type: 'sine', volume: 0.08 });
    tone(1174, 0.22, { type: 'sine', volume: 0.08, delay: 0.1 });
  }

  function levelCompleteSound() {
    [523, 659, 784, 1046].forEach(function (note, index) {
      tone(note, 0.34, { type: 'triangle', volume: 0.12, delay: index * 0.11 });
    });
  }

  function clickSound() {
    tone(520, 0.07, { type: 'triangle', volume: 0.06 });
  }

  function toggleMute() {
    muted = !muted;
    return muted;
  }

  TT.audio = { findSound, missSound, hintSound, levelCompleteSound, clickSound, toggleMute };
})();
