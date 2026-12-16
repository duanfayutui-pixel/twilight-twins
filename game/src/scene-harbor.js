// Scene 1: Twilight Harbor. paintHarbor(ctx, twin, time)
// twin=false draws the original panel, twin=true draws the altered twin.
(function () {
  'use strict';
  const TT = (window.TwilightTwins = window.TwilightTwins || {});
  const P = TT.primitives;

  function paintSky(ctx, twin, time) {
    ctx.fillStyle = P.verticalGradient(ctx, 0, 280, [
      [0, '#232c52'],
      [0.45, '#5d4468'],
      [0.78, '#c96f5a'],
      [1, '#eda06a'],
    ]);
    ctx.fillRect(0, 0, 600, 280);

    // Early stars fading in at the top.
    const rng = P.seededRandom(1103);
    for (let i = 0; i < 46; i++) {
      const x = rng() * 600;
      const y = rng() * 130;
      const twinkle = 0.35 + 0.3 * Math.sin(time * 2 + i * 1.7);
      ctx.fillStyle = 'rgba(255,244,214,' + Math.max(0, twinkle * (1 - y / 150)).toFixed(3) + ')';
      ctx.fillRect(x, y, 2, 2);
    }

    // The setting sun: smaller on the twin panel. (difference: sun)
    P.glow(ctx, 470, 230, 110, 'rgba(255,170,90,0.55)');
    P.circle(ctx, 470, 230, twin ? 26 : 34, '#ffd9a0');
    P.circle(ctx, 470, 230, twin ? 19 : 25, '#fff3d6');

    P.cloud(ctx, 128, 66, 1.05, 'rgba(70,58,96,0.85)');
    P.cloud(ctx, 336, 48, 0.85, 'rgba(84,62,100,0.8)');
    P.cloud(ctx, 528, 108, 0.95, 'rgba(120,72,92,0.75)');
    P.cloud(ctx, 224, 132, 0.62, 'rgba(150,88,96,0.65)');
    P.cloud(ctx, 430, 158, 0.55, 'rgba(190,110,96,0.55)');
  }

  function paintGulls(ctx, twin, time) {
    // One gull is missing on the twin panel. (difference: gull)
    const gulls = [
      [150, 98],
      [214, 88],
      [272, 114],
      [418, 68],
      [502, 142],
    ];
    ctx.strokeStyle = 'rgba(38,34,58,0.9)';
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    gulls.forEach(function (gull, index) {
      if (twin && index === 1) return;
      const flap = Math.sin(time * 3 + index * 1.3) * 4;
      const [x, y] = gull;
      ctx.beginPath();
      ctx.moveTo(x - 13, y + flap);
      ctx.quadraticCurveTo(x - 4, y - 6, x, y);
      ctx.quadraticCurveTo(x + 4, y - 6, x + 13, y + flap);
      ctx.stroke();
    });
  }

  function paintHouses(ctx, twin) {
    // Harbour houses along the far shore.
    const houses = [
      { x: 118, w: 52, h: 62, wall: '#4a3d5c', roof: '#332a44' },
      { x: 172, w: 54, h: 76, wall: '#58455e', roof: '#3a2d4a' },
      { x: 228, w: 46, h: 56, wall: '#453a58', roof: '#2f2742' },
    ];
    for (const house of houses) {
      const top = 274 - house.h;
      ctx.fillStyle = house.wall;
      ctx.fillRect(house.x, top, house.w, house.h);
      P.polygon(ctx, [
        [house.x - 5, top + 2],
        [house.x + house.w / 2, top - 22],
        [house.x + house.w + 5, top + 2],
      ], house.roof);
      for (let row = 0; row < 2; row++) {
        for (let col = 0; col < 2; col++) {
          const wx = house.x + 10 + col * (house.w - 28);
          const wy = top + 14 + row * 28;
          // The middle house's lower-left window is the odd one out, drawn below.
          if (house.x === 172 && row === 1 && col === 0) continue;
          ctx.fillStyle = '#ffd27a';
          ctx.fillRect(wx, wy, 11, 14);
          ctx.fillStyle = 'rgba(90,50,20,0.55)';
          ctx.fillRect(wx + 5, wy, 1.6, 14);
        }
      }
    }
    // One window goes dark on the twin panel. (difference: harbor-window)
    ctx.fillStyle = twin ? '#2c3350' : '#ffe09a';
    ctx.fillRect(180, 236, 16, 20);
    ctx.strokeStyle = 'rgba(30,24,44,0.8)';
    ctx.lineWidth = 2;
    ctx.strokeRect(180, 236, 16, 20);
    P.line(ctx, 188, 236, 188, 256, 'rgba(30,24,44,0.8)', 2);
    P.line(ctx, 180, 246, 196, 246, 'rgba(30,24,44,0.8)', 2);
  }

  function paintLighthouse(ctx, twin, time) {
    // Rocks at the base.
    P.ellipse(ctx, 78, 302, 58, 17, '#3a3350');
    P.ellipse(ctx, 52, 296, 30, 13, '#463d5e');
    P.ellipse(ctx, 108, 297, 28, 12, '#332c48');

    // Tower with painted bands, clipped to its taper.
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(56, 300);
    ctx.lineTo(66, 122);
    ctx.lineTo(90, 122);
    ctx.lineTo(100, 300);
    ctx.closePath();
    ctx.clip();
    const bands = ['#d64541', '#f2ede4', '#d64541', '#f2ede4', '#d64541', '#f2ede4'];
    bands.forEach(function (color, index) {
      // One red band turns teal on the twin panel. (difference: lighthouse-band)
      ctx.fillStyle = twin && index === 2 ? '#2a9d8f' : color;
      ctx.fillRect(50, 122 + index * 30, 56, 30);
    });
    ctx.fillStyle = 'rgba(30,20,50,0.18)';
    ctx.fillRect(84, 122, 18, 178);
    ctx.restore();

    // Gallery, lamp room and a slowly sweeping beam.
    ctx.fillStyle = '#2c2742';
    ctx.fillRect(60, 112, 36, 10);
    const beamAngle = Math.sin(time * 0.45) * 0.16;
    ctx.save();
    ctx.translate(78, 100);
    ctx.rotate(beamAngle);
    const beam = ctx.createLinearGradient(0, 0, 300, 0);
    beam.addColorStop(0, 'rgba(255,232,160,0.34)');
    beam.addColorStop(1, 'rgba(255,232,160,0)');
    ctx.fillStyle = beam;
    P.polygon(ctx, [[8, -5], [300, -34], [300, 30], [8, 5]], null);
    ctx.fill();
    ctx.restore();
    P.glow(ctx, 78, 100, 42, 'rgba(255,224,140,0.65)');
    ctx.fillStyle = '#ffe9a8';
    ctx.fillRect(68, 90, 20, 22);
    ctx.strokeStyle = '#2c2742';
    ctx.lineWidth = 3;
    ctx.strokeRect(68, 90, 20, 22);
    P.polygon(ctx, [[62, 90], [78, 72], [94, 90]], '#8e3532');

    // Door and a small round window.
    ctx.fillStyle = '#33291f';
    P.roundedRect(ctx, 70, 266, 16, 34, 7);
    ctx.fill();
    P.circle(ctx, 78, 212, 6, '#ffe09a');
    ctx.strokeStyle = 'rgba(44,39,66,0.9)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(78, 212, 6, 0, Math.PI * 2);
    ctx.stroke();
  }

  function paintWater(ctx, time) {
    ctx.fillStyle = P.verticalGradient(ctx, 274, 450, [
      [0, '#7a5570'],
      [0.18, '#3d4a74'],
      [1, '#16263f'],
    ]);
    ctx.fillRect(0, 274, 600, 176);

    // Sun reflection shimmering under the sun.
    const rng = P.seededRandom(2207);
    for (let i = 0; i < 42; i++) {
      const y = 282 + rng() * 108;
      const spread = 14 + (y - 282) * 0.55;
      const x = 470 + (rng() - 0.5) * 2 * spread + Math.sin(time * 2.2 + i) * 3;
      const w = 8 + rng() * 26;
      ctx.fillStyle = 'rgba(255,190,110,' + (0.16 + rng() * 0.3).toFixed(3) + ')';
      ctx.fillRect(x - w / 2, y, w, 2.4);
    }
    // General sparkle across the harbour.
    for (let i = 0; i < 80; i++) {
      const x = rng() * 600;
      const y = 282 + rng() * 118;
      const alpha = 0.08 + 0.16 * (0.5 + 0.5 * Math.sin(time * 2.6 + i * 2.1));
      ctx.fillStyle = 'rgba(190,214,255,' + alpha.toFixed(3) + ')';
      ctx.fillRect(x, y, 5 + rng() * 13, 2);
    }
    // Lighthouse reflection.
    for (let i = 0; i < 16; i++) {
      const y = 306 + i * 6;
      const w = 20 + Math.sin(time * 2 + i * 1.4) * 7;
      ctx.fillStyle = i % 2 ? 'rgba(242,237,228,0.20)' : 'rgba(214,69,65,0.22)';
      ctx.fillRect(78 - w / 2, y, w, 3);
    }
  }

  function paintBoats(ctx, twin, time) {
    const bob = Math.sin(time * 1.4) * 2.2;

    // Small rowboat on the left.
    ctx.save();
    ctx.translate(0, bob * 0.7);
    P.polygon(ctx, [[128, 356], [212, 356], [196, 378], [144, 378]], '#6b4632');
    ctx.fillStyle = '#84573c';
    ctx.fillRect(128, 350, 84, 8);
    P.line(ctx, 188, 352, 224, 330, '#a87c50', 4);
    P.glow(ctx, 142, 340, 24, 'rgba(255,205,120,0.6)');
    P.circle(ctx, 142, 340, 6, '#ffd98a');
    ctx.restore();

    // The big sailboat in the middle.
    ctx.save();
    ctx.translate(0, bob);
    P.line(ctx, 302, 202, 302, 344, '#4a3826', 5);
    // Fore sail stays cream; the main sail turns coral on the twin. (difference: sail)
    P.polygon(ctx, [[296, 222], [296, 336], [240, 336]], '#f6ead2');
    P.polygon(ctx, [[308, 232], [308, 336], [362, 336]], twin ? '#e4572e' : '#f6ead2');
    ctx.strokeStyle = 'rgba(120,90,60,0.45)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(296, 222);
    ctx.lineTo(240, 336);
    ctx.lineTo(296, 336);
    ctx.moveTo(308, 232);
    ctx.lineTo(362, 336);
    ctx.lineTo(308, 336);
    ctx.stroke();
    // Pennant flag fluttering at the masthead.
    const flutter = Math.sin(time * 6) * 3;
    P.polygon(ctx, [[302, 202], [330, 208 + flutter], [302, 216]], '#d64541');
    // Hull with a painted stripe and portholes.
    ctx.beginPath();
    ctx.moveTo(228, 344);
    ctx.lineTo(380, 344);
    ctx.quadraticCurveTo(366, 374, 330, 380);
    ctx.lineTo(272, 380);
    ctx.quadraticCurveTo(240, 372, 228, 344);
    ctx.fillStyle = '#37506e';
    ctx.fill();
    ctx.fillStyle = '#e8b04b';
    ctx.fillRect(232, 350, 144, 6);
    [268, 302, 336].forEach(function (x) {
      P.circle(ctx, x, 366, 5, '#ffe9a8');
    });
    ctx.restore();

    // Fishing boat on the right.
    ctx.save();
    ctx.translate(0, -bob * 0.6);
    P.polygon(ctx, [[428, 348], [540, 348], [522, 374], [446, 374]], '#7a4a34');
    ctx.fillStyle = '#f0e6d2';
    P.roundedRect(ctx, 466, 316, 44, 34, 4);
    ctx.fill();
    ctx.fillStyle = '#8e3532';
    ctx.fillRect(462, 308, 52, 10);
    ctx.fillStyle = '#ffd98a';
    ctx.fillRect(476, 326, 12, 12);
    ctx.fillRect(494, 326, 12, 12);
    P.line(ctx, 448, 348, 448, 282, '#4a3826', 4);
    P.line(ctx, 448, 282, 520, 348, 'rgba(40,32,50,0.65)', 1.6);
    P.glow(ctx, 448, 292, 26, 'rgba(255,205,120,0.55)');
    P.circle(ctx, 448, 292, 6, '#ffd98a');
    ctx.restore();
  }

  function paintLanternString(ctx, twin, time) {
    // A string of lanterns from the lighthouse to a dock pole.
    P.line(ctx, 565, 392, 565, 100, '#3a2c22', 6);
    P.line(ctx, 565, 112, 540, 140, '#3a2c22', 4);
    const p0 = [92, 110];
    const control = [330, 178];
    const p1 = [565, 102];
    P.hangingString(ctx, p0, control, p1, 'rgba(30,26,46,0.85)');
    const spots = [0.1, 0.22, 0.34, 0.46, 0.62, 0.74, 0.86, 0.96];
    spots.forEach(function (u, index) {
      const [x, y] = P.bezierPoint(p0, control, p1, u);
      const sway = Math.sin(time * 1.8 + index * 1.1) * 2;
      // The fifth lantern glows cyan on the twin panel. (difference: lantern)
      const isOdd = index === 4;
      const color = twin && isOdd ? '#7fe7dc' : '#ffc46b';
      P.line(ctx, x, y, x + sway, y + 10, 'rgba(30,26,46,0.85)', 2);
      P.glow(ctx, x + sway, y + 20, 30, twin && isOdd ? 'rgba(110,230,220,0.55)' : 'rgba(255,190,100,0.55)');
      P.ellipse(ctx, x + sway, y + 20, 9, 11, color);
      ctx.strokeStyle = 'rgba(120,70,30,0.65)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.ellipse(x + sway, y + 20, 5, 11, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#5a3a24';
      ctx.fillRect(x + sway - 4, y + 7, 8, 4);
    });
  }

  function paintDock(ctx, twin) {
    // Foreground dock planks.
    ctx.fillStyle = '#5a4030';
    ctx.fillRect(0, 392, 600, 58);
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = i % 2 ? '#634634' : '#543b2c';
      ctx.fillRect(0, 392 + i * 15, 600, 14);
    }
    ctx.fillStyle = '#3d2b20';
    ctx.fillRect(0, 390, 600, 5);
    const rng = P.seededRandom(3301);
    ctx.strokeStyle = 'rgba(40,26,18,0.5)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 26; i++) {
      const x = rng() * 600;
      const y = 396 + Math.floor(rng() * 4) * 15;
      P.line(ctx, x, y, x, y + 13, 'rgba(40,26,18,0.5)', 2);
    }
    // Mooring posts dropping into the water.
    [36, 176, 428].forEach(function (x) {
      ctx.fillStyle = '#463224';
      ctx.fillRect(x, 356, 13, 44);
      ctx.fillStyle = '#5a4230';
      ctx.fillRect(x - 2, 352, 17, 8);
    });

    // Barrels and a coiled rope.
    [58, 92].forEach(function (x, index) {
      const y = index === 0 ? 356 : 362;
      ctx.fillStyle = '#7a5638';
      P.roundedRect(ctx, x, y, 34, 40, 9);
      ctx.fill();
      ctx.strokeStyle = '#4a3421';
      ctx.lineWidth = 3;
      [y + 9, y + 31].forEach(function (bandY) {
        ctx.beginPath();
        ctx.moveTo(x + 1, bandY);
        ctx.lineTo(x + 33, bandY);
        ctx.stroke();
      });
    });
    ctx.strokeStyle = '#b08d57';
    ctx.lineWidth = 4;
    [20, 14, 8].forEach(function (r) {
      ctx.beginPath();
      ctx.ellipse(258, 422, r + 8, r * 0.45 + 3, 0, 0, Math.PI * 2);
      ctx.stroke();
    });

    // Stacked crates; the top crate's marking changes. (difference: crate-mark)
    function crate(x, y, w, h) {
      ctx.fillStyle = '#8a6238';
      ctx.fillRect(x, y, w, h);
      ctx.strokeStyle = '#5f4126';
      ctx.lineWidth = 3;
      ctx.strokeRect(x + 2, y + 2, w - 4, h - 4);
      P.line(ctx, x + 3, y + 3, x + w - 3, y + h - 3, 'rgba(95,65,38,0.7)', 3);
      P.line(ctx, x + w - 3, y + 3, x + 3, y + h - 3, 'rgba(95,65,38,0.7)', 3);
    }
    crate(478, 402, 62, 44);
    crate(494, 372, 56, 44);
    ctx.fillStyle = '#a87c50';
    ctx.fillRect(494, 372, 56, 44);
    ctx.strokeStyle = '#5f4126';
    ctx.lineWidth = 3;
    ctx.strokeRect(496, 374, 52, 40);
    if (twin) P.circle(ctx, 522, 394, 11, '#37506e');
    else P.star(ctx, 522, 394, 13, '#d64541');

    // A bucket and a draped fishing net on the left post.
    P.polygon(ctx, [[330, 408], [360, 408], [355, 436], [335, 436]], '#5d7a8c');
    ctx.strokeStyle = 'rgba(220,230,235,0.55)';
    ctx.lineWidth = 1.4;
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.moveTo(36, 360 + i * 7);
      ctx.quadraticCurveTo(70, 372 + i * 7, 104, 358 + i * 7);
      ctx.stroke();
    }
  }

  TT.paintHarbor = function paintHarbor(ctx, twin, time) {
    paintSky(ctx, twin, time);
    paintGulls(ctx, twin, time);
    // Far headland silhouette.
    P.polygon(ctx, [[0, 274], [0, 238], [70, 222], [150, 244], [260, 262], [380, 274]], 'rgba(52,44,74,0.85)');
    paintHouses(ctx, twin);
    paintWater(ctx, time);
    paintLighthouse(ctx, twin, time);
    paintBoats(ctx, twin, time);
    paintLanternString(ctx, twin, time);
    paintDock(ctx, twin);
  };
})();
