// Scene 2: Morning Market. paintMarket(ctx, twin, time)
(function () {
  'use strict';
  const TT = (window.TwilightTwins = window.TwilightTwins || {});
  const P = TT.primitives;

  function paintSkyAndTown(ctx, twin) {
    ctx.fillStyle = P.verticalGradient(ctx, 0, 310, [
      [0, '#a8d8f0'],
      [0.6, '#d8ecf4'],
      [1, '#fdf0d5'],
    ]);
    ctx.fillRect(0, 0, 600, 310);
    P.glow(ctx, 62, 56, 76, 'rgba(255,224,150,0.8)');
    P.circle(ctx, 62, 56, 26, '#ffdf8e');
    P.circle(ctx, 62, 56, 19, '#fff3c4');
    P.cloud(ctx, 170, 52, 0.9, 'rgba(255,255,255,0.92)');
    P.cloud(ctx, 452, 44, 1.0, 'rgba(255,255,255,0.9)');
    P.cloud(ctx, 548, 96, 0.65, 'rgba(255,255,255,0.85)');

    // Pastel rooftops behind the stalls.
    const buildings = [
      { x: 8, w: 86, h: 150, wall: '#f2d5b8', roof: '#c96f5a' },
      { x: 98, w: 76, h: 178, wall: '#e8c9d8', roof: '#a85a72' },
      { x: 178, w: 84, h: 142, wall: '#f6e3c2', roof: '#c9853f' },
      { x: 340, w: 82, h: 156, wall: '#cfe0d8', roof: '#5d8a7a' },
      { x: 426, w: 78, h: 182, wall: '#f2d5b8', roof: '#b85c48' },
      { x: 508, w: 84, h: 146, wall: '#e3d3ee', roof: '#7a6296' },
    ];
    for (const building of buildings) {
      const top = 306 - building.h;
      ctx.fillStyle = building.wall;
      ctx.fillRect(building.x, top, building.w, building.h);
      P.polygon(ctx, [
        [building.x - 6, top + 2],
        [building.x + building.w / 2, top - 30],
        [building.x + building.w + 6, top + 2],
      ], building.roof);
      for (let row = 0; row < 3; row++) {
        for (let col = 0; col < 2; col++) {
          const wx = building.x + 14 + col * (building.w - 42);
          const wy = top + 22 + row * 42;
          ctx.fillStyle = '#7a94a8';
          ctx.fillRect(wx, wy, 16, 22);
          ctx.fillStyle = 'rgba(255,255,255,0.5)';
          ctx.fillRect(wx + 2, wy + 2, 5, 18);
          ctx.fillStyle = '#c96f5a';
          ctx.fillRect(wx - 2, wy + 22, 20, 5);
        }
      }
    }

    // Clock tower in the middle. The hour hand moves on the twin. (difference: clock)
    ctx.fillStyle = '#e8d9bd';
    ctx.fillRect(272, 84, 56, 222);
    ctx.fillStyle = '#d9c6a2';
    ctx.fillRect(272, 84, 10, 222);
    P.polygon(ctx, [[262, 88], [300, 34], [338, 88]], '#5d7a8c');
    P.line(ctx, 300, 34, 300, 18, '#5d7a8c', 4);
    P.polygon(ctx, [[300, 18], [322, 24], [300, 31]], '#d64541');
    P.circle(ctx, 300, 94, 25, '#fffaf0');
    ctx.strokeStyle = '#5a4632';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(300, 94, 25, 0, Math.PI * 2);
    ctx.stroke();
    for (let i = 0; i < 12; i++) {
      const angle = (i * Math.PI) / 6;
      P.line(
        ctx,
        300 + Math.sin(angle) * 20,
        94 - Math.cos(angle) * 20,
        300 + Math.sin(angle) * 23,
        94 - Math.cos(angle) * 23,
        '#5a4632',
        2
      );
    }
    const hourAngle = ((twin ? 9 : 8) * Math.PI) / 6;
    P.line(ctx, 300, 94, 300 + Math.sin(hourAngle) * 14, 94 - Math.cos(hourAngle) * 14, '#3a2c1e', 4);
    P.line(ctx, 300, 94, 300, 94 - 20, '#3a2c1e', 3);
    P.circle(ctx, 300, 94, 3.4, '#d64541');
    // Arched doorway at the tower base, visible down the aisle.
    ctx.fillStyle = '#6b4a34';
    P.roundedRect(ctx, 284, 252, 32, 54, 14);
    ctx.fill();
  }

  function paintBunting(ctx, twin, time) {
    const p0 = [16, 36];
    const control = [300, 98];
    const p1 = [584, 36];
    P.hangingString(ctx, p0, control, p1, 'rgba(90,70,50,0.75)');
    const colors = ['#e4572e', '#f2c14e', '#2a9d8f', '#e88bb0', '#5d8ac9', '#f2c14e', '#e4572e', '#2a9d8f', '#e88bb0', '#5d8ac9', '#f2c14e', '#e4572e'];
    for (let i = 0; i < colors.length; i++) {
      const u = 0.045 + i * 0.082;
      const [x, y] = P.bezierPoint(p0, control, p1, u);
      const sway = Math.sin(time * 2.4 + i * 0.9) * 2.4;
      // The eighth flag turns pink on the twin panel. (difference: bunting)
      const color = twin && i === 7 ? '#e88bb0' : colors[i];
      P.polygon(ctx, [
        [x - 13, y],
        [x + 13, y],
        [x + sway, y + 26],
      ], color);
    }
  }

  function paintAwning(ctx, x, w, stripeA, stripeB, twin, oddStripe) {
    // Sloped striped awning with a scalloped valance.
    const topY = 138;
    const bottomY = 198;
    const stripeW = w / 8;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(x - 8, bottomY);
    ctx.lineTo(x + 14, topY);
    ctx.lineTo(x + w - 14, topY);
    ctx.lineTo(x + w + 8, bottomY);
    ctx.closePath();
    ctx.clip();
    for (let i = 0; i < 8; i++) {
      // One stripe changes colour on the twin panel. (difference: awning-stripe)
      ctx.fillStyle = twin && i === oddStripe ? '#8e5aa8' : i % 2 ? stripeB : stripeA;
      ctx.fillRect(x - 8 + i * stripeW + i * 2, topY - 4, stripeW + 2, bottomY - topY + 8);
    }
    ctx.fillStyle = 'rgba(90,50,30,0.14)';
    ctx.fillRect(x - 8, bottomY - 16, w + 16, 16);
    ctx.restore();
    // Scalloped edge.
    for (let i = 0; i < 8; i++) {
      const cx = x - 8 + (i + 0.5) * ((w + 16) / 8);
      ctx.fillStyle = twin && i === oddStripe ? '#8e5aa8' : i % 2 ? stripeB : stripeA;
      ctx.beginPath();
      ctx.arc(cx, bottomY, (w + 16) / 16, 0, Math.PI);
      ctx.fill();
    }
  }

  function paintStallFrame(ctx, x, w) {
    // Wooden posts and counter.
    ctx.fillStyle = '#7a5638';
    ctx.fillRect(x + 4, 196, 10, 196);
    ctx.fillRect(x + w - 14, 196, 10, 196);
    ctx.fillStyle = '#8a6238';
    ctx.fillRect(x, 322, w, 70);
    ctx.fillStyle = '#a87c50';
    ctx.fillRect(x - 4, 314, w + 8, 12);
    ctx.strokeStyle = 'rgba(70,45,26,0.55)';
    ctx.lineWidth = 2;
    for (let i = 1; i < 6; i++) {
      P.line(ctx, x + (w / 6) * i, 326, x + (w / 6) * i, 390, 'rgba(70,45,26,0.45)', 2);
    }
    // Shaded interior behind the goods.
    ctx.fillStyle = 'rgba(80,55,40,0.20)';
    ctx.fillRect(x + 14, 206, w - 28, 108);
  }

  function paintShopkeeper(ctx, x, shirt, apron, skin, hair) {
    P.circle(ctx, x, 248, 17, skin);
    ctx.beginPath();
    ctx.arc(x, 243, 17, Math.PI, Math.PI * 2);
    ctx.fillStyle = hair;
    ctx.fill();
    ctx.fillStyle = shirt;
    P.roundedRect(ctx, x - 24, 264, 48, 56, 12);
    ctx.fill();
    ctx.fillStyle = apron;
    P.roundedRect(ctx, x - 15, 272, 30, 48, 6);
    ctx.fill();
    P.circle(ctx, x - 6, 248, 2.2, '#3a2c1e');
    P.circle(ctx, x + 6, 248, 2.2, '#3a2c1e');
    ctx.strokeStyle = '#3a2c1e';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x, 254, 6, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
  }

  function paintFruitCrate(ctx, x, y, fruitColor, leafColor) {
    // Crate of round fruit in neat rows.
    const rows = [
      [0, 1, 2, 3],
      [0, 1, 2],
      [0, 1],
    ];
    rows.forEach(function (row, rowIndex) {
      row.forEach(function (col) {
        const fx = x - 27 + col * 18 + rowIndex * 9;
        const fy = y + 12 - rowIndex * 14;
        P.circle(ctx, fx, fy, 10, fruitColor);
        P.circle(ctx, fx - 3, fy - 3, 3.4, 'rgba(255,255,255,0.55)');
        P.ellipse(ctx, fx + 4, fy - 10, 5, 2.6, leafColor, -0.5);
      });
    });
    ctx.fillStyle = '#9a6c3e';
    ctx.fillRect(x - 42, y + 14, 84, 26);
    ctx.strokeStyle = '#6b4a26';
    ctx.lineWidth = 2.4;
    ctx.strokeRect(x - 42, y + 14, 84, 26);
    P.line(ctx, x - 42, y + 27, x + 42, y + 27, '#6b4a26', 2.4);
  }

  function paintLeftStallGoods(ctx, twin) {
    paintShopkeeper(ctx, 196, '#5d8ac9', '#f6ead2', '#f2c49b', '#4a3421');
    // Apples turn green on the twin panel. (difference: apples)
    paintFruitCrate(ctx, 112, 288, twin ? '#8bc34a' : '#d64541', '#4a7a3a');
    // A wheel of cheese between the crates.
    P.ellipse(ctx, 172, 306, 24, 13, '#f2c14e');
    P.ellipse(ctx, 172, 301, 24, 13, '#f7d06e');
    P.circle(ctx, 164, 300, 3.6, '#e0a83e');
    P.circle(ctx, 180, 303, 2.8, '#e0a83e');
    // Basket of bread; one loaf is missing on the twin. (difference: bread)
    const loaves = twin ? [200, 218, 236] : [200, 218, 236, 254];
    loaves.forEach(function (x, index) {
      const y = 292 - (index % 2) * 7;
      P.ellipse(ctx, x, y, 15, 9, '#d99a4e', -0.25);
      ctx.strokeStyle = '#b57a34';
      ctx.lineWidth = 2;
      [-6, 0, 6].forEach(function (dx) {
        P.line(ctx, x + dx - 3, y - 6, x + dx + 2, y - 1, '#b57a34', 2);
      });
    });
    ctx.fillStyle = '#b08d57';
    P.polygon(ctx, [[188, 302], [268, 302], [258, 326], [198, 326]], '#b08d57');
    ctx.strokeStyle = '#8a6c3e';
    ctx.lineWidth = 2;
    for (let i = 0; i < 4; i++) P.line(ctx, 192 + i * 20, 304, 200 + i * 18, 324, '#8a6c3e', 2);
    // Hanging garlic braid and a small sign with an apple.
    P.line(ctx, 66, 206, 66, 232, '#8a9a5b', 3);
    [238, 252, 266].forEach(function (y) {
      P.ellipse(ctx, 66, y, 8, 11, '#f6f0e2');
    });
    ctx.fillStyle = '#6b4a34';
    P.roundedRect(ctx, 226, 212, 46, 38, 6);
    ctx.fill();
    P.circle(ctx, 249, 234, 10, '#d64541');
    P.ellipse(ctx, 255, 222, 6, 3, '#4a7a3a', -0.5);
    P.line(ctx, 249, 226, 249, 218, '#5a3a24', 2.4);
  }

  function paintRightStallGoods(ctx, twin) {
    paintShopkeeper(ctx, 382, '#c96f5a', '#fdf6e8', '#c98a5e', '#2c2118');
    // Flower pots.
    [[344, '#e88bb0'], [372, '#f2c14e']].forEach(function ([x, color]) {
      P.polygon(ctx, [[x - 13, 300], [x + 13, 300], [x + 9, 326], [x - 9, 326]], '#b85c48');
      for (let i = 0; i < 6; i++) {
        const angle = (i / 6) * Math.PI * 2;
        P.circle(ctx, x + Math.cos(angle) * 10, 288 + Math.sin(angle) * 7, 6.5, color);
      }
      P.circle(ctx, x, 288, 5.5, '#fff3c4');
      P.ellipse(ctx, x - 12, 298, 8, 3.6, '#5d8a4a', -0.6);
      P.ellipse(ctx, x + 12, 298, 8, 3.6, '#5d8a4a', 0.6);
    });
    // Pumpkins.
    [[424, 306, 20], [452, 312, 15]].forEach(function ([x, y, r]) {
      P.ellipse(ctx, x, y, r, r * 0.78, '#e07b2e');
      ctx.strokeStyle = 'rgba(150,80,30,0.6)';
      ctx.lineWidth = 2;
      [-0.55, 0, 0.55].forEach(function (k) {
        ctx.beginPath();
        ctx.ellipse(x + k * r, y, r * 0.34, r * 0.76, 0, 0, Math.PI * 2);
        ctx.stroke();
      });
      ctx.fillStyle = '#5d7a3a';
      ctx.fillRect(x - 3, y - r * 0.92, 6, 9);
    });
    // Preserve jars; the last one is missing on the twin. (difference: jars)
    const jars = twin ? [478, 502] : [478, 502, 526];
    const jamColors = ['#b03a5b', '#e07b2e', '#7a4a8c'];
    jars.forEach(function (x, index) {
      ctx.fillStyle = 'rgba(220,238,244,0.85)';
      P.roundedRect(ctx, x - 11, 282, 22, 36, 5);
      ctx.fill();
      ctx.fillStyle = jamColors[index];
      P.roundedRect(ctx, x - 8, 292, 16, 23, 4);
      ctx.fill();
      ctx.fillStyle = '#8a6238';
      ctx.fillRect(x - 12, 276, 24, 8);
      ctx.fillStyle = 'rgba(255,255,255,0.65)';
      ctx.fillRect(x - 7, 286, 4, 26);
    });
    // Hanging sign: a star becomes a crescent moon. (difference: sign)
    P.line(ctx, 448, 198, 456, 206, '#5a4632', 2.4);
    P.line(ctx, 488, 198, 480, 206, '#5a4632', 2.4);
    ctx.fillStyle = '#5d7a8c';
    P.roundedRect(ctx, 436, 206, 64, 40, 8);
    ctx.fill();
    ctx.strokeStyle = '#f6ead2';
    ctx.lineWidth = 2.4;
    P.roundedRect(ctx, 441, 211, 54, 30, 6);
    ctx.stroke();
    if (twin) {
      P.circle(ctx, 468, 226, 11, '#ffe9a8');
      P.circle(ctx, 475, 222, 9.5, '#5d7a8c');
    } else {
      P.star(ctx, 468, 226, 13, '#ffe9a8');
    }
  }

  function paintGroundAndCat(ctx, twin, time) {
    // Cobblestone square.
    ctx.fillStyle = P.verticalGradient(ctx, 392, 450, [
      [0, '#cbb59a'],
      [1, '#a8906e'],
    ]);
    ctx.fillRect(0, 392, 600, 58);
    const rng = P.seededRandom(4411);
    for (let row = 0; row < 3; row++) {
      for (let i = 0; i < 16; i++) {
        const x = 18 + i * 37 + (row % 2) * 17 + rng() * 6;
        const y = 402 + row * 17;
        P.ellipse(ctx, x, y, 16, 7, row % 2 ? '#bfa888' : '#c8b294');
      }
    }
    // Aisle runner between the stalls.
    P.polygon(ctx, [[282, 392], [318, 392], [332, 450], [268, 450]], 'rgba(150,90,70,0.35)');

    // Pigeons pecking around.
    [[168, 424], [438, 430]].forEach(function ([x, y], index) {
      const peck = Math.max(0, Math.sin(time * 3 + index * 2.4)) * 4;
      P.ellipse(ctx, x, y, 13, 9, '#8a94a8', -0.2);
      P.circle(ctx, x + 12, y - 7 + peck, 5.5, '#6b7a94');
      P.polygon(ctx, [[x + 17, y - 7 + peck], [x + 23, y - 5 + peck], [x + 17, y - 3 + peck]], '#e0a83e');
      P.polygon(ctx, [[x - 12, y - 2], [x - 24, y - 8], [x - 20, y + 3]], '#75829c');
      P.line(ctx, x - 2, y + 8, x - 2, y + 13, '#c96f5a', 2);
      P.line(ctx, x + 4, y + 8, x + 4, y + 13, '#c96f5a', 2);
    });

    // Chalkboard menu on the left, sacks on the right.
    ctx.fillStyle = '#4a5a52';
    P.roundedRect(ctx, 40, 398, 52, 44, 4);
    ctx.fill();
    ctx.strokeStyle = '#7a5638';
    ctx.lineWidth = 4;
    ctx.strokeRect(40, 398, 52, 44);
    ctx.strokeStyle = 'rgba(255,255,255,0.8)';
    ctx.lineWidth = 2;
    [410, 420, 430].forEach(function (y, index) {
      P.line(ctx, 48, y, 84 - index * 7, y, 'rgba(255,255,255,0.8)', 2);
    });
    [[520, 420], [552, 428]].forEach(function ([x, y]) {
      P.ellipse(ctx, x, y, 24, 18, '#c9b088');
      P.ellipse(ctx, x, y - 14, 13, 7, '#b89a6e');
    });

    // The market cat, sitting in the aisle. Its collar changes. (difference: cat-collar)
    const tailSway = Math.sin(time * 1.8) * 7;
    ctx.strokeStyle = '#e8913a';
    ctx.lineWidth = 9;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(322, 428);
    ctx.quadraticCurveTo(352, 430, 350 + tailSway, 402);
    ctx.stroke();
    ctx.strokeStyle = '#c96f2e';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(346 + tailSway * 0.8, 410);
    ctx.lineTo(354 + tailSway, 408);
    ctx.stroke();
    P.ellipse(ctx, 300, 412, 27, 24, '#f09a44');
    P.ellipse(ctx, 300, 420, 16, 15, '#fbe3c2');
    P.circle(ctx, 300, 376, 19, '#f09a44');
    P.polygon(ctx, [[284, 366], [282, 348], [298, 360]], '#f09a44');
    P.polygon(ctx, [[316, 366], [318, 348], [302, 360]], '#f09a44');
    P.polygon(ctx, [[287, 362], [286, 353], [294, 359]], '#f2b8c6');
    P.polygon(ctx, [[313, 362], [314, 353], [306, 359]], '#f2b8c6');
    // Stripes on the forehead.
    ctx.strokeStyle = '#c96f2e';
    ctx.lineWidth = 2.6;
    [-7, 0, 7].forEach(function (dx) {
      P.line(ctx, 300 + dx, 360, 300 + dx, 366, '#c96f2e', 2.6);
    });
    // Content closed eyes, nose and whiskers.
    ctx.strokeStyle = '#5a3a24';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(292, 377, 4.5, 0.1 * Math.PI, 0.9 * Math.PI);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(308, 377, 4.5, 0.1 * Math.PI, 0.9 * Math.PI);
    ctx.stroke();
    P.polygon(ctx, [[296, 383], [304, 383], [300, 388]], '#e88bb0');
    ctx.strokeStyle = 'rgba(90,58,36,0.65)';
    ctx.lineWidth = 1.4;
    [-1, 1].forEach(function (side) {
      P.line(ctx, 300 + side * 10, 384, 300 + side * 24, 381, 'rgba(90,58,36,0.65)', 1.4);
      P.line(ctx, 300 + side * 10, 387, 300 + side * 24, 389, 'rgba(90,58,36,0.65)', 1.4);
    });
    // Collar with a bell, or a plain blue collar on the twin.
    ctx.strokeStyle = twin ? '#5d8ac9' : '#d64541';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(300, 390, 16, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
    if (!twin) {
      P.circle(ctx, 300, 404, 6, '#f2c14e');
      P.circle(ctx, 300, 406, 2, '#b57a34');
    }
    // Front paws.
    P.ellipse(ctx, 288, 436, 10, 6, '#f09a44');
    P.ellipse(ctx, 312, 436, 10, 6, '#f09a44');
  }

  TT.paintMarket = function paintMarket(ctx, twin, time) {
    paintSkyAndTown(ctx, twin);
    paintBunting(ctx, twin, time);
    paintStallFrame(ctx, 36, 248);
    paintStallFrame(ctx, 316, 248);
    paintLeftStallGoods(ctx, twin);
    paintRightStallGoods(ctx, twin);
    // Left awning: stripe index 3 sits over x=145. Right awning has no odd stripe.
    paintAwning(ctx, 36, 248, '#d64541', '#fdf6e8', twin, 3);
    paintAwning(ctx, 316, 248, '#2a9d8f', '#fdf6e8', false, -1);
    paintGroundAndCat(ctx, twin, time);
  };
})();
