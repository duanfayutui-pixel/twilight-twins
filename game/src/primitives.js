// Shared drawing primitives for the three hand-painted scenes.
// Everything is drawn with code: no image files, no network requests.
(function () {
  'use strict';
  const TT = (window.TwilightTwins = window.TwilightTwins || {});

  // Deterministic pseudo-random generator so both panels render identically.
  function seededRandom(seed) {
    let state = seed >>> 0;
    return function next() {
      state = (state * 1664525 + 1013904223) >>> 0;
      return state / 4294967296;
    };
  }

  function roundedRect(ctx, x, y, w, h, r) {
    const radius = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.arcTo(x + w, y, x + w, y + h, radius);
    ctx.arcTo(x + w, y + h, x, y + h, radius);
    ctx.arcTo(x, y + h, x, y, radius);
    ctx.arcTo(x, y, x + w, y, radius);
    ctx.closePath();
  }

  function circle(ctx, x, y, r, fill) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill();
    }
  }

  function ellipse(ctx, x, y, rx, ry, fill, rotation) {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, rotation || 0, 0, Math.PI * 2);
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill();
    }
  }

  function polygon(ctx, points, fill) {
    ctx.beginPath();
    ctx.moveTo(points[0][0], points[0][1]);
    for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
    ctx.closePath();
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill();
    }
  }

  function line(ctx, x1, y1, x2, y2, stroke, width) {
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.strokeStyle = stroke;
    ctx.lineWidth = width || 2;
    ctx.lineCap = 'round';
    ctx.stroke();
  }

  function star(ctx, x, y, r, fill, rotation) {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const radius = i % 2 === 0 ? r : r * 0.45;
      const angle = (rotation || -Math.PI / 2) + (i * Math.PI) / 5;
      const px = x + Math.cos(angle) * radius;
      const py = y + Math.sin(angle) * radius;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
  }

  function heart(ctx, x, y, size, fill) {
    ctx.beginPath();
    ctx.moveTo(x, y + size * 0.85);
    ctx.bezierCurveTo(x - size * 1.3, y, x - size * 0.7, y - size, x, y - size * 0.25);
    ctx.bezierCurveTo(x + size * 0.7, y - size, x + size * 1.3, y, x, y + size * 0.85);
    ctx.fillStyle = fill;
    ctx.fill();
  }

  function cloud(ctx, x, y, scale, fill) {
    ctx.fillStyle = fill;
    const puffs = [
      [0, 0, 34, 16],
      [-30, 5, 24, 12],
      [30, 5, 26, 13],
      [-8, -9, 24, 14],
      [16, -7, 20, 12],
    ];
    for (const [dx, dy, rx, ry] of puffs) {
      ctx.beginPath();
      ctx.ellipse(x + dx * scale, y + dy * scale, rx * scale, ry * scale, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function glow(ctx, x, y, r, color) {
    const gradient = ctx.createRadialGradient(x, y, 0, x, y, r);
    gradient.addColorStop(0, color);
    gradient.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  function verticalGradient(ctx, y0, y1, stops) {
    const gradient = ctx.createLinearGradient(0, y0, 0, y1);
    for (const [offset, color] of stops) gradient.addColorStop(offset, color);
    return gradient;
  }

  // Point on a quadratic bezier, used for bunting and lantern strings.
  function bezierPoint(p0, control, p1, u) {
    const v = 1 - u;
    return [
      v * v * p0[0] + 2 * u * v * control[0] + u * u * p1[0],
      v * v * p0[1] + 2 * u * v * control[1] + u * u * p1[1],
    ];
  }

  function hangingString(ctx, p0, control, p1, stroke) {
    ctx.beginPath();
    ctx.moveTo(p0[0], p0[1]);
    ctx.quadraticCurveTo(control[0], control[1], p1[0], p1[1]);
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  TT.primitives = {
    seededRandom,
    roundedRect,
    circle,
    ellipse,
    polygon,
    line,
    star,
    heart,
    cloud,
    glow,
    verticalGradient,
    bezierPoint,
    hangingString,
  };
})();
