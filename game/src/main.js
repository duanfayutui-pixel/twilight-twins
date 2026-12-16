// Twilight Twins: game state, input, HUD and the render loop.
// Two near-identical painted scenes sit side by side; the player marks
// every difference before the timer runs out, across three scenes.
(function () {
  'use strict';
  const TT = window.TwilightTwins;
  const PAINTERS = {
    harbor: TT.paintHarbor,
    market: TT.paintMarket,
    village: TT.paintVillage,
  };
  const W = TT.SCENE_WIDTH;
  const H = TT.SCENE_HEIGHT;
  const MISS_TIME_PENALTY = 5;
  const HINT_SCORE_COST = 50;

  const els = {};
  [
    'level-subtitle', 'level-name', 'remaining-count', 'found-count', 'found-dots',
    'score', 'mistakes', 'timer-label', 'timer-bar', 'combo-label',
    'canvas-original', 'canvas-twin', 'panel-original', 'panel-twin',
    'overlay', 'overlay-title', 'overlay-text', 'overlay-stars', 'overlay-button',
    'toast', 'hint-button', 'hints-left', 'pause-button', 'restart-button', 'sound-button',
  ].forEach(function (id) {
    els[id] = document.getElementById(id);
  });
  const contexts = [els['canvas-original'].getContext('2d'), els['canvas-twin'].getContext('2d')];
  contexts.forEach(function (ctx) {
    ctx.scale(2, 2); // canvases are 1200x900 backing pixels for a 600x450 scene
  });

  const state = {
    screen: 'start', // start | playing | paused | level-complete | time-up | finished
    levelIndex: 0,
    found: new Set(),
    foundAt: {}, // difference id -> timestamp of the find, for the pop animation
    score: 0,
    levelStartScore: 0,
    mistakes: 0,
    totalMistakes: 0,
    combo: 0,
    bestCombo: 0,
    hintsLeft: 0,
    timeLeft: 0,
    totalTimeUsed: 0,
    crosshair: { x: W / 2, y: H / 2, visible: false },
    effects: [], // {kind: 'miss'|'hint'|'sparkle', x, y, startedAt, label?}
    toastTimer: 0,
  };

  function level() {
    return TT.LEVELS[state.levelIndex];
  }

  function remaining() {
    return level().differences.length - state.found.size;
  }

  function formatTime(seconds) {
    const whole = Math.max(0, Math.ceil(seconds));
    return Math.floor(whole / 60) + ':' + String(whole % 60).padStart(2, '0');
  }

  function showToast(message) {
    els.toast.textContent = message;
    els.toast.classList.add('show');
    window.clearTimeout(state.toastTimer);
    state.toastTimer = window.setTimeout(function () {
      els.toast.classList.remove('show');
    }, 1900);
  }

  function showOverlay(title, text, buttonLabel, stars) {
    els['overlay-title'].textContent = title;
    els['overlay-text'].textContent = text;
    els['overlay-button'].textContent = buttonLabel;
    els['overlay-stars'].textContent = stars || '';
    els.overlay.hidden = false;
  }

  function hideOverlay() {
    els.overlay.hidden = true;
  }

  function updateHud() {
    const current = level();
    els['level-name'].textContent = state.levelIndex + 1 + ' · ' + current.title;
    els['level-subtitle'].textContent = current.subtitle;
    els['remaining-count'].textContent = String(remaining());
    els['found-count'].textContent = state.found.size + ' / ' + current.differences.length;
    els['found-dots'].innerHTML = current.differences
      .map(function (diff) {
        return '<i class="' + (state.found.has(diff.id) ? 'found' : '') + '"></i>';
      })
      .join('');
    els.score.textContent = String(state.score);
    els.mistakes.textContent = String(state.mistakes);
    els['timer-label'].textContent = formatTime(state.timeLeft);
    const fraction = Math.max(0, state.timeLeft / current.timeLimit);
    els['timer-bar'].style.width = (fraction * 100).toFixed(1) + '%';
    els['timer-bar'].classList.toggle('low', state.timeLeft <= 20 && state.screen === 'playing');
    els['combo-label'].textContent = state.combo >= 2 ? 'Combo ×' + state.combo : '';
    els['hints-left'].textContent = '(' + state.hintsLeft + ')';
    els['hint-button'].disabled = state.screen !== 'playing' || state.hintsLeft <= 0;
    els['pause-button'].textContent = state.screen === 'paused' ? 'Resume' : 'Pause';
  }

  function startLevel(index, keepScore) {
    state.levelIndex = index;
    state.found = new Set();
    state.foundAt = {};
    state.effects = [];
    state.mistakes = 0;
    state.combo = 0;
    state.hintsLeft = level().hints;
    state.timeLeft = level().timeLimit;
    if (!keepScore) state.score = 0;
    state.levelStartScore = state.score;
    state.crosshair = { x: W / 2, y: H / 2, visible: false };
    state.screen = 'playing';
    hideOverlay();
    updateHud();
  }

  function starsForLevel() {
    const timeFraction = state.timeLeft / level().timeLimit;
    if (state.mistakes <= 1 && timeFraction >= 0.3) return 3;
    if (state.mistakes <= 4 && timeFraction >= 0.12) return 2;
    return 1;
  }

  function completeLevel() {
    const timeBonus = Math.ceil(state.timeLeft) * 2;
    state.score += timeBonus;
    state.screen = 'level-complete';
    TT.audio.levelCompleteSound();
    const stars = starsForLevel();
    const isLast = state.levelIndex === TT.LEVELS.length - 1;
    updateHud();
    showOverlay(
      level().title + ' complete!',
      'Every difference found.\nTime bonus +' + timeBonus + ' · Score ' + state.score +
        ' · Mistakes ' + state.mistakes,
      isLast ? 'See final score' : 'Next scene: ' + TT.LEVELS[state.levelIndex + 1].title,
      '★'.repeat(stars) + '☆'.repeat(3 - stars)
    );
  }

  function finishGame() {
    state.screen = 'finished';
    const totalDifferences = TT.LEVELS.reduce(function (sum, item) {
      return sum + item.differences.length;
    }, 0);
    const attempts = totalDifferences + state.totalMistakes;
    const accuracy = Math.round((totalDifferences / attempts) * 100);
    showOverlay(
      'The twins are solved!',
      'Final score ' + state.score + '\n' +
        totalDifferences + ' differences found · ' + state.totalMistakes + ' mistakes · ' +
        accuracy + '% accuracy\nBest combo ×' + Math.max(1, state.bestCombo) +
        ' · Time used ' + formatTime(state.totalTimeUsed),
      'Play again',
      '★★★'
    );
    updateHud();
  }

  function timeUp() {
    state.screen = 'time-up';
    state.combo = 0;
    TT.audio.missSound();
    updateHud();
    showOverlay(
      'Out of time',
      remaining() + (remaining() === 1 ? ' difference was' : ' differences were') +
        ' still hiding in ' + level().title + '.\nTake another look — the scene resets, your score returns to ' +
        state.levelStartScore + '.',
      'Retry this scene',
      ''
    );
  }

  function markDifference(diff, now) {
    state.found.add(diff.id);
    state.foundAt[diff.id] = now;
    state.combo += 1;
    state.bestCombo = Math.max(state.bestCombo, state.combo);
    const gained = 100 + (state.combo - 1) * 15;
    state.score += gained;
    TT.audio.findSound(state.combo);
    state.effects.push({ kind: 'sparkle', x: diff.x, y: diff.y, startedAt: now });
    showToast('Found ' + diff.label + '  +' + gained);
    updateHud();
    if (remaining() === 0) {
      window.setTimeout(completeLevel, 650);
      state.screen = 'celebrating';
    }
  }

  function markMiss(x, y, panelIndex, now) {
    state.mistakes += 1;
    state.totalMistakes += 1;
    state.combo = 0;
    state.timeLeft = Math.max(0, state.timeLeft - MISS_TIME_PENALTY);
    state.score = Math.max(state.levelStartScore, state.score - 25);
    TT.audio.missSound();
    state.effects.push({ kind: 'miss', x: x, y: y, startedAt: now });
    const panel = panelIndex === 0 ? els['panel-original'] : els['panel-twin'];
    panel.classList.remove('shake');
    void panel.offsetWidth; // restart the shake animation
    panel.classList.add('shake');
    showToast('Not there — minus ' + MISS_TIME_PENALTY + ' seconds');
    updateHud();
    if (state.timeLeft <= 0) timeUp();
  }

  // One guess, from a mouse click on either panel or the keyboard crosshair.
  function attempt(x, y, panelIndex) {
    if (state.screen !== 'playing') return;
    const now = performance.now();
    let nearest = null;
    let nearestDistance = Infinity;
    for (const diff of level().differences) {
      const distance = Math.hypot(x - diff.x, y - diff.y);
      if (distance < nearestDistance) {
        nearestDistance = distance;
        nearest = diff;
      }
    }
    if (nearest && nearestDistance <= Math.max(nearest.r, 27)) {
      if (state.found.has(nearest.id)) {
        showToast('Already found: ' + nearest.label);
        return;
      }
      markDifference(nearest, now);
    } else {
      markMiss(x, y, panelIndex, now);
    }
  }

  function useHint() {
    if (state.screen !== 'playing' || state.hintsLeft <= 0) return;
    const unfound = level().differences.filter(function (diff) {
      return !state.found.has(diff.id);
    });
    if (!unfound.length) return;
    const diff = unfound[Math.floor(Math.random() * unfound.length)];
    state.hintsLeft -= 1;
    state.score = Math.max(state.levelStartScore, state.score - HINT_SCORE_COST);
    TT.audio.hintSound();
    state.effects.push({ kind: 'hint', x: diff.x, y: diff.y, startedAt: performance.now() });
    showToast('Hint: look for ' + diff.label + '  (−' + HINT_SCORE_COST + ')');
    updateHud();
  }

  function togglePause() {
    if (state.screen === 'playing') {
      state.screen = 'paused';
      showOverlay('Paused', 'The twins wait patiently.\n' + remaining() + ' differences still hidden.', 'Resume', '');
    } else if (state.screen === 'paused') {
      state.screen = 'playing';
      hideOverlay();
    }
    updateHud();
  }

  // ---- drawing -----------------------------------------------------------

  function drawFoundMarker(ctx, diff, now) {
    const age = (now - (state.foundAt[diff.id] || now)) / 1000;
    const pop = age < 0.35 ? 1 + Math.sin((age / 0.35) * Math.PI) * 0.45 : 1;
    const radius = Math.max(24, diff.r * 0.82) * pop;
    ctx.save();
    ctx.strokeStyle = '#ffc46b';
    ctx.lineWidth = 4;
    ctx.shadowColor = 'rgba(255,196,107,0.95)';
    ctx.shadowBlur = 13;
    ctx.beginPath();
    ctx.arc(diff.x, diff.y, radius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,248,232,0.9)';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(diff.x, diff.y, radius - 4, 0, Math.PI * 2);
    ctx.stroke();
    // A little check badge at the top of the ring.
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#2a9d8f';
    ctx.beginPath();
    ctx.arc(diff.x + radius * 0.72, diff.y - radius * 0.72, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(diff.x + radius * 0.72 - 5, diff.y - radius * 0.72);
    ctx.lineTo(diff.x + radius * 0.72 - 1.5, diff.y - radius * 0.72 + 4);
    ctx.lineTo(diff.x + radius * 0.72 + 5.5, diff.y - radius * 0.72 - 4.5);
    ctx.stroke();
    ctx.restore();
  }

  function drawEffects(ctx, now) {
    state.effects = state.effects.filter(function (effect) {
      return now - effect.startedAt < 1500;
    });
    for (const effect of state.effects) {
      const age = (now - effect.startedAt) / 1000;
      if (effect.kind === 'miss' && age < 0.7) {
        ctx.save();
        ctx.globalAlpha = 1 - age / 0.7;
        ctx.strokeStyle = '#ff6b5e';
        ctx.lineWidth = 5;
        ctx.lineCap = 'round';
        const s = 13;
        ctx.beginPath();
        ctx.moveTo(effect.x - s, effect.y - s);
        ctx.lineTo(effect.x + s, effect.y + s);
        ctx.moveTo(effect.x + s, effect.y - s);
        ctx.lineTo(effect.x - s, effect.y + s);
        ctx.stroke();
        ctx.restore();
      } else if (effect.kind === 'hint' && age < 1.5) {
        ctx.save();
        const pulse = 30 + Math.sin(age * Math.PI * 3) * 9;
        ctx.globalAlpha = Math.min(1, (1.5 - age) / 0.5);
        ctx.strokeStyle = '#7fe7dc';
        ctx.lineWidth = 4;
        ctx.setLineDash([9, 7]);
        ctx.shadowColor = 'rgba(127,231,220,0.95)';
        ctx.shadowBlur = 14;
        ctx.beginPath();
        ctx.arc(effect.x, effect.y, pulse, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      } else if (effect.kind === 'sparkle' && age < 0.8) {
        ctx.save();
        for (let i = 0; i < 14; i++) {
          const angle = (i / 14) * Math.PI * 2 + age * 2.4;
          const distance = 12 + age * 62;
          const x = effect.x + Math.cos(angle) * distance;
          const y = effect.y + Math.sin(angle) * distance - age * 18;
          ctx.globalAlpha = 1 - age / 0.8;
          TT.primitives.star(ctx, x, y, 5.5 - age * 3.5, i % 2 ? '#ffc46b' : '#fff3c4');
        }
        ctx.restore();
      }
    }
  }

  function drawCrosshair(ctx, now) {
    if (!state.crosshair.visible || state.screen !== 'playing') return;
    const { x, y } = state.crosshair;
    const pulse = 19 + Math.sin(now / 240) * 2.5;
    ctx.save();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    ctx.shadowColor = 'rgba(20,24,48,0.85)';
    ctx.shadowBlur = 6;
    ctx.beginPath();
    ctx.arc(x, y, pulse, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = '#7fe7dc';
    ctx.lineWidth = 2;
    [[0, -1], [0, 1], [-1, 0], [1, 0]].forEach(function ([dx, dy]) {
      ctx.beginPath();
      ctx.moveTo(x + dx * (pulse + 3), y + dy * (pulse + 3));
      ctx.lineTo(x + dx * (pulse + 13), y + dy * (pulse + 13));
      ctx.stroke();
    });
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(x, y, 2.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawScene(now) {
    const time = now / 1000;
    const painter = PAINTERS[level().id];
    contexts.forEach(function (ctx, panelIndex) {
      ctx.clearRect(0, 0, W, H);
      painter(ctx, panelIndex === 1, time);
      for (const diff of level().differences) {
        if (state.found.has(diff.id)) drawFoundMarker(ctx, diff, now);
      }
      drawEffects(ctx, now);
      drawCrosshair(ctx, now);
    });
  }

  // ---- main loop ---------------------------------------------------------

  let lastFrame = performance.now();
  let hudTick = 0;
  function frame(now) {
    const delta = Math.min(0.1, (now - lastFrame) / 1000);
    lastFrame = now;
    if (state.screen === 'playing') {
      state.timeLeft -= delta;
      state.totalTimeUsed += delta;
      if (state.timeLeft <= 0) {
        state.timeLeft = 0;
        timeUp();
      }
      hudTick += delta;
      if (hudTick > 0.2) {
        hudTick = 0;
        updateHud();
      }
    }
    drawScene(now);
    window.requestAnimationFrame(frame);
  }

  // ---- input -------------------------------------------------------------

  function canvasPoint(canvas, event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * W,
      y: ((event.clientY - rect.top) / rect.height) * H,
    };
  }

  [els['canvas-original'], els['canvas-twin']].forEach(function (canvas, panelIndex) {
    canvas.addEventListener('pointerdown', function (event) {
      const point = canvasPoint(canvas, event);
      state.crosshair = { x: point.x, y: point.y, visible: false };
      attempt(point.x, point.y, panelIndex);
    });
  });

  document.addEventListener('keydown', function (event) {
    const step = event.shiftKey ? 4 : 15;
    const moves = {
      ArrowLeft: [-step, 0],
      ArrowRight: [step, 0],
      ArrowUp: [0, -step],
      ArrowDown: [0, step],
    };
    if (moves[event.key]) {
      event.preventDefault();
      state.crosshair.visible = true;
      state.crosshair.x = Math.min(W - 8, Math.max(8, state.crosshair.x + moves[event.key][0]));
      state.crosshair.y = Math.min(H - 8, Math.max(8, state.crosshair.y + moves[event.key][1]));
    } else if (event.key === 'Enter' || event.key === ' ') {
      if (state.screen === 'playing' && state.crosshair.visible) {
        event.preventDefault();
        attempt(state.crosshair.x, state.crosshair.y, 1);
      } else if (state.screen !== 'playing' && !els.overlay.hidden) {
        event.preventDefault();
        els['overlay-button'].click();
      }
    } else if (event.key === 'h' || event.key === 'H') {
      useHint();
    } else if (event.key === 'p' || event.key === 'P' || event.key === 'Escape') {
      togglePause();
    } else if (event.key === 'm' || event.key === 'M') {
      els['sound-button'].click();
    }
  });

  els['overlay-button'].addEventListener('click', function () {
    TT.audio.clickSound();
    if (state.screen === 'start') {
      state.totalMistakes = 0;
      state.totalTimeUsed = 0;
      state.bestCombo = 0;
      startLevel(0, false);
      showToast('Find ' + remaining() + ' differences in ' + level().title);
    } else if (state.screen === 'paused') {
      togglePause();
    } else if (state.screen === 'level-complete') {
      if (state.levelIndex === TT.LEVELS.length - 1) finishGame();
      else {
        startLevel(state.levelIndex + 1, true);
        showToast(level().title + ': ' + remaining() + ' differences hiding');
      }
    } else if (state.screen === 'time-up') {
      state.score = state.levelStartScore;
      startLevel(state.levelIndex, true);
    } else if (state.screen === 'finished') {
      state.totalMistakes = 0;
      state.totalTimeUsed = 0;
      state.bestCombo = 0;
      startLevel(0, false);
    }
  });

  els['hint-button'].addEventListener('click', useHint);
  els['pause-button'].addEventListener('click', function () {
    TT.audio.clickSound();
    togglePause();
  });
  els['restart-button'].addEventListener('click', function () {
    TT.audio.clickSound();
    state.score = state.levelStartScore;
    startLevel(state.levelIndex, true);
    showToast(level().title + ' restarted');
  });
  els['sound-button'].addEventListener('click', function () {
    const muted = TT.audio.toggleMute();
    els['sound-button'].textContent = muted ? 'Sound: off' : 'Sound: on';
    if (!muted) TT.audio.clickSound();
  });

  // ---- boot --------------------------------------------------------------

  state.hintsLeft = level().hints;
  state.timeLeft = level().timeLimit;
  updateHud();
  showOverlay(
    'Twilight Twins',
    'Three painted scenes, each with a twin that is not quite identical.\n' +
      'Click a difference in either picture to mark it. Wrong marks cost 5 seconds, ' +
      'hints cost 50 points, and quick streaks build a combo.\n' +
      'Scene 1: Twilight Harbor — 7 differences, 2 minutes.',
    'Start hunting',
    ''
  );
  window.requestAnimationFrame(frame);
})();
