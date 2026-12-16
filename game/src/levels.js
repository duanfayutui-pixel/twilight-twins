// Level definitions: three scenes, rising difficulty.
// Each difference is a circle in the 600x450 scene space; the painters
// in scene-*.js draw the altered version of it on the twin panel.
(function () {
  'use strict';
  const TT = (window.TwilightTwins = window.TwilightTwins || {});

  TT.SCENE_WIDTH = 600;
  TT.SCENE_HEIGHT = 450;

  TT.LEVELS = [
    {
      id: 'harbor',
      title: 'Twilight Harbor',
      subtitle: 'Lanterns are lit, the last boats are coming home.',
      timeLimit: 120,
      hints: 2,
      differences: [
        { id: 'sun', x: 470, y: 230, r: 42, label: 'the setting sun' },
        { id: 'lighthouse-band', x: 78, y: 197, r: 34, label: 'a lighthouse stripe' },
        { id: 'sail', x: 326, y: 292, r: 56, label: 'the big sail' },
        { id: 'gull', x: 214, y: 88, r: 30, label: 'a missing gull' },
        { id: 'lantern', x: 386, y: 151, r: 28, label: 'one lantern' },
        { id: 'harbor-window', x: 188, y: 246, r: 24, label: 'a harbour window' },
        { id: 'crate-mark', x: 522, y: 394, r: 30, label: 'the crate marking' },
      ],
    },
    {
      id: 'market',
      title: 'Morning Market',
      subtitle: 'Fresh bread, bright awnings, and one very patient cat.',
      timeLimit: 110,
      hints: 2,
      differences: [
        { id: 'clock', x: 300, y: 94, r: 32, label: 'the clock tower time' },
        { id: 'awning-stripe', x: 145, y: 168, r: 42, label: 'an awning stripe' },
        { id: 'apples', x: 112, y: 302, r: 36, label: 'the crate of apples' },
        { id: 'sign', x: 468, y: 224, r: 30, label: 'the hanging sign' },
        { id: 'bunting', x: 367, y: 78, r: 26, label: 'a bunting flag' },
        { id: 'cat-collar', x: 300, y: 388, r: 30, label: "the cat's collar" },
        { id: 'jars', x: 522, y: 294, r: 30, label: 'a missing jar' },
        { id: 'bread', x: 254, y: 292, r: 28, label: 'a missing loaf' },
      ],
    },
    {
      id: 'village',
      title: 'Starry Village',
      subtitle: 'Snow, woodsmoke, and an owl keeping watch.',
      timeLimit: 100,
      hints: 2,
      differences: [
        { id: 'moon', x: 504, y: 80, r: 38, label: 'the moon' },
        { id: 'constellation', x: 148, y: 82, r: 28, label: 'a constellation star' },
        { id: 'smoke', x: 188, y: 138, r: 32, label: 'a puff of chimney smoke' },
        { id: 'owl-eyes', x: 522, y: 214, r: 30, label: "the owl's eyes" },
        { id: 'tree-star', x: 434, y: 182, r: 28, label: 'the pine tree star' },
        { id: 'village-window', x: 150, y: 302, r: 28, label: 'a cottage window' },
        { id: 'bulb', x: 326, y: 309, r: 26, label: 'one string-light bulb' },
        { id: 'scarf', x: 96, y: 348, r: 32, label: "the snowman's scarf" },
        { id: 'sled', x: 384, y: 402, r: 52, label: 'the sled' },
      ],
    },
  ];
})();
