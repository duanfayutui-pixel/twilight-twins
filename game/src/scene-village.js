// Scene 3: Starry Village. paintVillage(ctx, twin, time)
(function () {
  'use strict';
  const TT = (window.TwilightTwins = window.TwilightTwins || {});
  const P = TT.primitives;

  function paintNightSky(ctx, twin, time) {
    ctx.fillStyle = P.verticalGradient(ctx, 0, 330, [
      [0, '#0d1430'],
      [0.55, '#1d2a55'],
      [1, '#33477a'],
    ]);
    ctx.fillRect(0, 0, 600, 330);

    // Milky way band drifting diagonally.
    ctx.save();
    ctx.translate(300, 110);
    ctx.rotate(-0.42);
    const band = ctx.createLinearGradient(0, -46, 0, 46);
    band.addColorStop(0, 'rgba(190,205,255,0)');
    band.addColorStop(0.5, 'rgba(190,205,255,0.16)');
    band.addColorStop(1, 'rgba(190,205,255,0)');
    ctx.fillStyle = band;
    ctx.fillRect(-380, -46, 760, 92);
    ctx.restore();

    const rng = P.seededRandom(5513);
    for (let i = 0; i < 150; i++) {
      const x = rng() * 600;
      const y = rng() * 250;
      const size = rng() < 0.12 ? 2.6 : 1.6;
      const alpha = 0.35 + 0.55 * (0.5 + 0.5 * Math.sin(time * 2.2 + i * 1.9));
      ctx.fillStyle = 'rgba(240,246,255,' + alpha.toFixed(3) + ')';
      ctx.fillRect(x, y, size, size);
    }

    // A little constellation; one star vanishes on the twin. (difference: constellation)
    const constellation = [
      [104, 58],
      [128, 80],
      [148, 82],
      [172, 62],
      [192, 94],
    ];
    ctx.strokeStyle = 'rgba(180,200,255,0.4)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    constellation.forEach(function ([x, y], index) {
      if (index === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();
    constellation.forEach(function ([x, y], index) {
      if (twin && index === 2) return;
      P.glow(ctx, x, y, 13, 'rgba(200,220,255,0.5)');
      P.star(ctx, x, y, index === 2 ? 7 : 5.5, '#f4f8ff');
    });

    // Crescent moon, full on the twin panel. (difference: moon)
    P.glow(ctx, 504, 80, 74, 'rgba(240,240,210,0.4)');
    P.circle(ctx, 504, 80, 30, '#f6efce');
    if (twin) {
      P.circle(ctx, 494, 70, 6, '#e2d8b4');
      P.circle(ctx, 514, 88, 4.6, '#e2d8b4');
      P.circle(ctx, 506, 96, 3.4, '#e2d8b4');
    } else {
      P.circle(ctx, 520, 70, 26, '#16224a');
    }
  }

  function paintHillsAndForest(ctx) {
    P.polygon(ctx, [[0, 330], [0, 268], [120, 238], [260, 262], [420, 240], [600, 276], [600, 330]], '#2c3d68');
    P.polygon(ctx, [[0, 348], [0, 306], [160, 282], [340, 300], [600, 292], [600, 348]], '#3d5484');
    // Distant pine silhouettes along the ridge.
    const rng = P.seededRandom(6619);
    for (let i = 0; i < 26; i++) {
      const x = 8 + i * 23 + rng() * 8;
      const base = 318 + rng() * 14;
      const h = 30 + rng() * 26;
      P.polygon(ctx, [[x, base - h], [x - 10, base], [x + 10, base]], '#22345c');
    }
  }

  function paintCottage(ctx, options) {
    const { x, w, wall, roof, twin } = options;
    const base = 392;
    const top = base - options.h;
    ctx.fillStyle = wall;
    ctx.fillRect(x, top, w, options.h);
    // Timber framing.
    ctx.strokeStyle = 'rgba(50,34,24,0.55)';
    ctx.lineWidth = 4;
    ctx.strokeRect(x + 2, top + 2, w - 4, options.h - 4);
    P.line(ctx, x + w / 2, top, x + w / 2, base, 'rgba(50,34,24,0.4)', 4);
    // Snowy roof.
    P.polygon(ctx, [[x - 14, top + 6], [x + w / 2, top - 52], [x + w + 14, top + 6]], roof);
    ctx.strokeStyle = '#eef4fb';
    ctx.lineWidth = 9;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x - 12, top + 3);
    ctx.lineTo(x + w / 2, top - 52);
    ctx.lineTo(x + w + 12, top + 3);
    ctx.stroke();
    return { top, base };
  }

  function paintWindow(ctx, x, y, litColor) {
    P.glow(ctx, x, y, 34, 'rgba(255,205,120,0.4)');
    ctx.fillStyle = litColor;
    ctx.fillRect(x - 13, y - 15, 26, 30);
    ctx.strokeStyle = '#4a3421';
    ctx.lineWidth = 3;
    ctx.strokeRect(x - 13, y - 15, 26, 30);
    P.line(ctx, x, y - 15, x, y + 15, '#4a3421', 2.4);
    P.line(ctx, x - 13, y, x + 13, y, '#4a3421', 2.4);
    // Snow on the sill and tiny curtains.
    ctx.fillStyle = '#eef4fb';
    ctx.fillRect(x - 16, y + 15, 32, 6);
    ctx.fillStyle = 'rgba(180,70,70,0.75)';
    ctx.fillRect(x - 13, y - 15, 7, 18);
    ctx.fillRect(x + 6, y - 15, 7, 18);
  }

  function paintHouses(ctx, twin, time) {
    // Left cottage with the smoking chimney.
    const left = paintCottage(ctx, { x: 118, w: 132, h: 118, wall: '#8a5a44', roof: '#5d3a34', twin });
    ctx.fillStyle = '#6e4a3a';
    ctx.fillRect(176, left.top - 62, 24, 44);
    ctx.fillStyle = '#eef4fb';
    ctx.fillRect(173, left.top - 68, 30, 9);
    // Smoke puffs; the top one is missing on the twin. (difference: smoke)
    const puffs = [
      [188, 196, 13],
      [198, 168, 16],
      [188, 138, 19],
    ];
    puffs.forEach(function ([x, y, r], index) {
      if (twin && index === 2) return;
      const drift = Math.sin(time * 0.9 + index * 1.4) * 3;
      P.circle(ctx, x + drift, y, r, 'rgba(226,234,246,0.75)');
      P.circle(ctx, x + drift - r * 0.5, y + 4, r * 0.66, 'rgba(226,234,246,0.6)');
      P.circle(ctx, x + drift + r * 0.5, y + 5, r * 0.6, 'rgba(226,234,246,0.55)');
    });
    // This window glows cool blue on the twin panel. (difference: village-window)
    paintWindow(ctx, 150, 302, twin ? '#9fd4e8' : '#ffd98a');
    paintWindow(ctx, 216, 302, '#ffd98a');
    // Door with a wreath.
    ctx.fillStyle = '#5d3a28';
    P.roundedRect(ctx, 168, 336, 34, 56, 8);
    ctx.fill();
    ctx.strokeStyle = '#3f6b3a';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(185, 356, 11, 0, Math.PI * 2);
    ctx.stroke();
    P.circle(ctx, 185, 345, 3.6, '#d64541');
    P.circle(ctx, 176, 362, 3.2, '#d64541');
    P.circle(ctx, 194, 362, 3.2, '#f2c14e');
    P.circle(ctx, 196, 366, 3.4, '#f2c14e');

    // Centre cottage with string lights along the eaves.
    const centre = paintCottage(ctx, { x: 262, w: 128, h: 104, wall: '#6e7fa3', roof: '#46536e', twin });
    paintWindow(ctx, 296, 330, '#ffd98a');
    ctx.fillStyle = '#4a3a52';
    P.roundedRect(ctx, 334, 336, 34, 56, 8);
    ctx.fill();
    P.circle(ctx, 342, 366, 3.4, '#f2c14e');
    // String of bulbs under the eave; one turns magenta. (difference: bulb)
    const p0 = [256, 282];
    const control = [326, 312];
    const p1 = [396, 282];
    P.hangingString(ctx, p0, control, p1, 'rgba(30,34,58,0.85)');
    const bulbColors = ['#ffc46b', '#e88bb0', '#7fe7dc', '#ffc46b', '#a8e063', '#ffc46b', '#e88bb0'];
    bulbColors.forEach(function (color, index) {
      const u = 0.07 + index * 0.143;
      const [x, y] = P.bezierPoint(p0, control, p1, u);
      const isOdd = index === 3;
      const bulbColor = twin && isOdd ? '#ff5fa2' : color;
      P.line(ctx, x, y, x, y + 6, 'rgba(30,34,58,0.85)', 2);
      P.glow(ctx, x, y + 12, 22, twin && isOdd ? 'rgba(255,95,162,0.6)' : 'rgba(255,196,107,0.45)');
      P.circle(ctx, x, y + 12, 6, bulbColor);
    });
    void centre;
  }

  function paintPineAndOwl(ctx, twin, time) {
    // The big decorated pine. Its star topper vanishes on the twin. (difference: tree-star)
    ctx.fillStyle = '#5a4030';
    ctx.fillRect(426, 378, 16, 26);
    const layers = [
      [434, 196, 44],
      [434, 248, 62],
      [434, 306, 80],
      [434, 362, 96],
    ];
    layers.forEach(function ([x, y, half], index) {
      P.polygon(ctx, [[x, y - 58], [x - half, y + 34], [x + half, y + 34]], index % 2 ? '#2e5d46' : '#35684e');
      ctx.strokeStyle = 'rgba(238,244,251,0.75)';
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x - half + 8, y + 30);
      ctx.quadraticCurveTo(x, y + 16, x + half - 8, y + 30);
      ctx.stroke();
    });
    // Baubles and a garland.
    const rng = P.seededRandom(7727);
    const baubleColors = ['#e4572e', '#f2c14e', '#e88bb0', '#7fe7dc', '#f6ead2'];
    for (let i = 0; i < 26; i++) {
      const y = 216 + rng() * 168;
      const spread = 18 + (y - 196) * 0.34;
      const x = 434 + (rng() - 0.5) * 2 * spread;
      const color = baubleColors[i % baubleColors.length];
      P.glow(ctx, x, y, 13, 'rgba(255,220,160,0.35)');
      P.circle(ctx, x, y, 4.6, color);
    }
    if (!twin) {
      P.glow(ctx, 434, 182, 36, 'rgba(255,224,140,0.7)');
      P.star(ctx, 434, 182, 17, '#ffd94e');
      P.star(ctx, 434, 182, 9, '#fff3c4');
    }

    // Owl on a branch at the right edge; its eyes close on the twin. (difference: owl-eyes)
    ctx.strokeStyle = '#4a3421';
    ctx.lineWidth = 11;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(604, 196);
    ctx.quadraticCurveTo(552, 212, 502, 238);
    ctx.stroke();
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(560, 208);
    ctx.quadraticCurveTo(548, 186, 530, 178);
    ctx.stroke();
    // Snow resting on the branch.
    ctx.strokeStyle = 'rgba(238,244,251,0.9)';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(600, 190);
    ctx.quadraticCurveTo(554, 205, 512, 229);
    ctx.stroke();
    const bob = Math.sin(time * 1.6) * 1.6;
    ctx.save();
    ctx.translate(0, bob);
    P.ellipse(ctx, 522, 222, 21, 27, '#8a6238');
    P.ellipse(ctx, 522, 232, 13, 17, '#e8d3ae');
    P.polygon(ctx, [[505, 202], [503, 186], [516, 196]], '#8a6238');
    P.polygon(ctx, [[539, 202], [541, 186], [528, 196]], '#8a6238');
    P.circle(ctx, 514, 212, 9, '#f6ead2');
    P.circle(ctx, 530, 212, 9, '#f6ead2');
    if (twin) {
      ctx.strokeStyle = '#4a3421';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(514, 210, 5.5, 0.1 * Math.PI, 0.9 * Math.PI);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(530, 210, 5.5, 0.1 * Math.PI, 0.9 * Math.PI);
      ctx.stroke();
    } else {
      P.circle(ctx, 514, 212, 4.4, '#2c2118');
      P.circle(ctx, 530, 212, 4.4, '#2c2118');
      P.circle(ctx, 515.5, 210.5, 1.5, '#ffffff');
      P.circle(ctx, 531.5, 210.5, 1.5, '#ffffff');
    }
    P.polygon(ctx, [[517, 220], [527, 220], [522, 227]], '#e0a83e');
    // Wing feathers.
    ctx.strokeStyle = 'rgba(90,60,35,0.7)';
    ctx.lineWidth = 2.4;
    [226, 236, 246].forEach(function (y) {
      ctx.beginPath();
      ctx.arc(522, y - 8, 12, 0.2 * Math.PI, 0.8 * Math.PI);
      ctx.stroke();
    });
    ctx.restore();
  }

  function paintSnowGround(ctx, twin, time) {
    ctx.fillStyle = P.verticalGradient(ctx, 384, 450, [
      [0, '#e8f0fa'],
      [1, '#c3d4ec'],
    ]);
    ctx.fillRect(0, 384, 600, 66);
    P.ellipse(ctx, 90, 392, 150, 20, '#f2f7fd');
    P.ellipse(ctx, 480, 394, 170, 22, '#eef4fb');
    // Path from the centre cottage door, with footprints.
    P.polygon(ctx, [[338, 392], [364, 392], [392, 450], [322, 450]], 'rgba(170,192,224,0.55)');
    const rng = P.seededRandom(8831);
    for (let i = 0; i < 7; i++) {
      const y = 398 + i * 8;
      const x = 350 + (i % 2 ? 9 : -9) + rng() * 4;
      P.ellipse(ctx, x, y, 5, 3, 'rgba(140,168,205,0.7)', 0.4);
    }
    // Fence segments.
    function fence(x0, x1, y) {
      ctx.strokeStyle = '#6e5138';
      ctx.lineWidth = 4;
      P.line(ctx, x0, y, x1, y, '#6e5138', 4);
      P.line(ctx, x0, y + 14, x1, y + 14, '#6e5138', 4);
      for (let x = x0; x <= x1; x += 24) {
        ctx.fillStyle = '#7a5c40';
        ctx.fillRect(x - 3, y - 12, 7, 40);
        ctx.fillStyle = '#eef4fb';
        ctx.fillRect(x - 4, y - 16, 9, 6);
      }
    }
    fence(8, 104, 386);
    fence(500, 592, 390);

    // Lamp post glowing over the path.
    P.line(ctx, 262, 404, 262, 330, '#33405c', 6);
    P.glow(ctx, 262, 322, 52, 'rgba(255,214,140,0.55)');
    P.circle(ctx, 262, 322, 10, '#ffe9a8');
    P.polygon(ctx, [[248, 316], [262, 302], [276, 316]], '#33405c');
    ctx.fillStyle = '#eef4fb';
    ctx.fillRect(250, 310, 24, 5);

    // Snowman. His scarf changes colour on the twin. (difference: scarf)
    P.ellipse(ctx, 96, 428, 34, 10, 'rgba(150,175,215,0.5)');
    P.circle(ctx, 96, 404, 29, '#f7fbff');
    P.circle(ctx, 96, 362, 21, '#f7fbff');
    P.circle(ctx, 96, 330, 15, '#f7fbff');
    ctx.strokeStyle = '#8a5a34';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(78, 358);
    ctx.lineTo(52, 338);
    ctx.moveTo(60, 346);
    ctx.lineTo(50, 330);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(114, 358);
    ctx.lineTo(140, 342);
    ctx.moveTo(132, 348);
    ctx.lineTo(144, 334);
    ctx.stroke();
    // Coal eyes, carrot nose, smile and buttons.
    P.circle(ctx, 91, 327, 2.4, '#2c3444');
    P.circle(ctx, 101, 327, 2.4, '#2c3444');
    P.polygon(ctx, [[96, 331], [114, 335], [96, 337]], '#e07b2e');
    ctx.strokeStyle = '#2c3444';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(96, 334, 7, 0.2 * Math.PI, 0.8 * Math.PI);
    ctx.stroke();
    [362, 376, 398, 414].forEach(function (y) {
      P.circle(ctx, 96, y, 3, '#2c3444');
    });
    // Top hat.
    ctx.fillStyle = '#33405c';
    ctx.fillRect(80, 300, 32, 22);
    ctx.fillRect(72, 320, 48, 6);
    ctx.fillStyle = '#d64541';
    ctx.fillRect(80, 314, 32, 7);
    // Scarf wrapped at the neck with a hanging tail.
    const scarfColor = twin ? '#5d8ac9' : '#d64541';
    ctx.strokeStyle = scarfColor;
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.arc(96, 344, 15, 0.05 * Math.PI, 0.95 * Math.PI);
    ctx.stroke();
    ctx.fillStyle = scarfColor;
    P.roundedRect(ctx, 104, 348, 13, 34, 5);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.65)';
    ctx.lineWidth = 3;
    [358, 368].forEach(function (y) {
      P.line(ctx, 105, y, 116, y, 'rgba(255,255,255,0.65)', 3);
    });

    // Wooden sled. Its slats turn green on the twin. (difference: sled)
    const sledColor = twin ? '#3f8a5d' : '#c94f42';
    ctx.strokeStyle = '#7a5c40';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(338, 424);
    ctx.lineTo(428, 424);
    ctx.quadraticCurveTo(444, 424, 442, 408);
    ctx.stroke();
    P.line(ctx, 356, 424, 356, 406, '#7a5c40', 5);
    P.line(ctx, 408, 424, 408, 406, '#7a5c40', 5);
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = sledColor;
      P.roundedRect(ctx, 340, 392 + i * 5, 96, 4.4, 2);
      ctx.fill();
    }
    // A wrapped gift waiting on the sled.
    ctx.fillStyle = '#7a4a8c';
    ctx.fillRect(368, 366, 34, 28);
    ctx.fillStyle = '#f2c14e';
    ctx.fillRect(381, 366, 7, 28);
    ctx.fillRect(368, 377, 34, 6);
    P.ellipse(ctx, 378, 362, 8, 5, '#f2c14e', -0.5);
    P.ellipse(ctx, 392, 362, 8, 5, '#f2c14e', 0.5);

    // Falling snow, identical on both panels.
    const snowRng = P.seededRandom(9949);
    for (let i = 0; i < 90; i++) {
      const baseX = snowRng() * 600;
      const speed = 14 + snowRng() * 22;
      const y = (snowRng() * 450 + time * speed) % 450;
      const x = baseX + Math.sin(time * 1.3 + i * 2.2) * 7;
      ctx.fillStyle = 'rgba(255,255,255,' + (0.35 + snowRng() * 0.5).toFixed(3) + ')';
      ctx.beginPath();
      ctx.arc(x, y, 1.4 + snowRng() * 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  TT.paintVillage = function paintVillage(ctx, twin, time) {
    paintNightSky(ctx, twin, time);
    paintHillsAndForest(ctx);
    paintHouses(ctx, twin, time);
    paintPineAndOwl(ctx, twin, time);
    paintSnowGround(ctx, twin, time);
  };
})();
