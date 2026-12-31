// The level, physics and drawing. ui.js tells it who is playing and when to start.
const T = 16, ROWS = 13, GROUND = 11, END_W = 178, LEVEL_W = 192, // the street seems to end at END_W
  HOUSE_X = 166, SIGN_X = 174, BOOTH_X = 155, START_X = 18.5;

const LEVEL = {
  gaps: [[30, 2], [57, 3], [84, 3], [90, 2], [118, 3], [183, 4]],
  dice: [[22, 5], [72, 3], [109, 6]],        // x, number on top. Two tiles wide and high
  rooks: [[44, '#fff0d0']], // two tiles wide, three high
  ladder: [82, 5],                           // x, top row. Touch it and up you go
  snakes: [[41, 4, 38.5], [116, 4, 112.5]],  // head x, head row, tail x. Step on the head and down you go
  secrets: { // see secrets.js
    egg: 130, rook: [102, 104, 100], // x, and for the rook the x it starts on, slides to from the left, and the pawn it takes from the right
    bridge: [102, 5, 7], bomber: [74, 3], // the bridge the rook opens: x, y, width. The bomb's walk, and later the hole: x, width
    ghost: [53, 56.5, 2.4], // from, to, row. Right after a present with disco mode in it
    street: 66, jail: 60, // two of the property squares. The Kalverstraat is under the orange bricks, where most people go over the top. Jail is where you go if you don't pay
    prizes: { rent: [66.5, 10], duck: [135, 2], rook: [107, 4], bomb: [75, 12], swamp: [189, 9] },
    mud: [183, 4], cave: [178, 191, 3, 179], // past the exit. The pool: x, width. The cave under it: from, to, ceiling row, x of the ladder
  },
  polder: { // see polder.js. Where the middle of each pawn is, and the last fruit's walk
    pawns: { windmill: [153, 1.31], girl: [126, -3.69], boy: [162, 4.31], clogs: [172.8, 10.2] }, // by balloon, by duck, off the back of the last fruit, and over the front door
    fruit: [159, 164.5],
  },
  bricks: [ // x, y, colour
    [26, 7, '#7a3fc0'], [27, 7, '#7a3fc0'], [28, 7, '#7a3fc0'], [27, 6, '#7a3fc0'], [36, 8, '#ffd23f'], [37, 8, '#ffd23f'], [36, 7, '#ffd23f'], [37, 7, '#ffd23f'],
    [65, 8, '#f08a24'], [66, 8, '#f08a24'], [67, 8, '#f08a24'], [67, 7, '#f08a24'], [96, 7, '#58d0e0'], [97, 7, '#58d0e0'], [98, 7, '#58d0e0'], [99, 7, '#58d0e0'],
    [126, 8, '#3fae5a'], [127, 8, '#3fae5a'], [127, 7, '#3fae5a'], [128, 7, '#3fae5a']],
  hearts: [[56, 4], [119, 3]], // an extra life each
  scroll: [17, 7], // the invite: just too high to reach without jumping
  planks: [[38, 4, 4], [50, 8, 3], [54, 5, 4], [77, 8, 3], [81, 5, 4], [87, 8, 3], [112, 7, 3], [116, 4, 5], [134, 8, 4], [139, 5, 4],
    [152, 2, 2], [125, -3, 2], [161, 5, 2]], // x, y, width. The last three have a pawn on them
  candles: [[8, 10], [10, 10], [27, 5], [22, 7], [30, 7], [31, 7], [37, 6], [38, 3], [39, 3], [44, 6], [51, 7], [55, 4], [57, 4], [67, 6],
    [72, 7], [78, 7], [82, 4], [84, 4], [88, 7], [98, 10], [104, 6], [113, 6], [117, 3], [120, 3], [128, 6], [135, 7], [141, 4]],
  gifts: [[20, 7, 'points'], [47, 7, 'disco'], [70, 7, 'points'], [93, 7, 'disco'], [124, 7, 'life'], [145, 7, 'disco']], // x, y, what's inside. Bump from below
  balloons: [[30.5, 9], [34, 8], [58, 9], [62, 8], [85, 9], [107.5, 8], [119, 9], [147, 8], [150, 7]], // x, y. Land on one and you fly
  arcs: [1, 3, 5, 7], // balloons with a trail of dots above them
  splits: [33, 61, 93, 122, 150], // where you hear if you're ahead of your best run
  walkers: [28, 48, 63, 64.6, 99, 100.6, 131, 148, 149.6, 151.2],
  hoppers: [34, 69, 95, 123, 144],
  pellets: [[11, 16, 10], [23, 26, 8], [33, 43, 10], [51, 55, 10], [68, 71, 10], [77, 80, 7], [93, 101, 10], [112, 115, 6], [121, 133, 10], [136, 145, 10], [149, 153, 10]], // from, to, row
  checkpoints: [6, 33, 61, 93, 122],
};

const SKIES = [ // the walk runs from late afternoon into the night
  ['#ffc49b', '#ffd9b0', '#ffe9c4', '#f59a86', '#d9707c'],
  ['#ff8d7c', '#ffa98a', '#ffc79c', '#d95f7d', '#ac4478'],
  ['#c4457c', '#e0607f', '#f58684', '#8b3377', '#642868'],
  ['#3a1a58', '#4d2168', '#6e2d77', '#2a1448', '#1f0f38'],
];

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const Game = {
  // title, play, scroll (grabbed it), booth (in the dressing room), door, party, over
  mode: 'title', costume: 'boy bald duck', me: '', crowd: [], pop: null, sign: '', guestName: '', hasScroll: false, dressed: false, time: 0, lives: 3, candles: 0, points: 0, ticks: 0, taken: new Set(), takenHearts: new Set(), keys: {}, lift: 0,
  onCandle() {}, onDisco() {}, onSplit() {}, onScroll() {}, onMissed() {}, onNearBooth() {}, onBooth() {}, onDoor() {}, onFall() {}, onSnake() {}, onLadder() {}, onDuck() {}, onBridge() {}, onBoom() {}, onBoo() {}, onRent() {}, onSecret() {}, onPawn() {}, onDie() {}, onLives() {}, onOver() {},
};

const solid = new Map(); // "x,y" -> kind
let world = solid; // the cave has its own squares, see secrets.js
const at = (x, y) => world.get(x + ',' + y);
const inGap = x => LEVEL.gaps.some(([g, w]) => x >= g && x < g + w);
(function buildLevel() {
  const put = (x, y, k) => solid.set(x + ',' + y, k);
  for (let x = 0; x < LEVEL_W; x++) if (!inGap(x)) for (let y = GROUND; y < ROWS; y++) put(x, y, 'ground');
  for (const [list, h] of [[LEVEL.dice, 2], [LEVEL.rooks, 3]]) for (const [x] of list) for (let i = 1; i <= h; i++) { put(x, GROUND - i, 'piece'); put(x + 1, GROUND - i, 'piece'); }
  LEVEL.bricks.forEach(([x, y]) => put(x, y, 'brick'));
  LEVEL.gifts.forEach(([x, y]) => put(x, y, 'gift'));
  for (const [x, y, w] of LEVEL.planks) for (let i = 0; i < w; i++) put(x + i, y, 'plank');
})();

const canvas = document.getElementById('screen');
let ctx = canvas.getContext('2d'), VW = 320, VH = 208;
// One art pixel is the same whole number of device pixels everywhere. The page's
// text and buttons use it too, through the CSS variable --px.
// The page's own size: on iPhones innerWidth and innerHeight shrink when someone zooms in, this doesn't.
const pageBox = () => document.getElementById('app').getBoundingClientRect();
function resize() {
  const box = canvas.parentElement.getBoundingClientRect(), page = pageBox(), dpr = devicePixelRatio || 1, tall = page.height > page.width;
  // a phone shows the level edge to edge, bigger screens show more of the world around it
  const roomy = Math.min(page.width, page.height) >= 500, high = page.height * (tall ? 0.72 : 1) * dpr, wide = page.width * dpr;
  let s = Math.floor(Math.min(high / (roomy ? 290 : 208), wide / (roomy ? 260 : 187)));
  // small windows: letters of at least 12 css pixels, as long as the level still fits around the player
  if (s < 1.5 * dpr) s = Math.max(s, Math.min(Math.ceil(1.5 * dpr), Math.floor(high / 150), Math.floor(wide / 187)));
  Game.px = Math.max(1, s) / dpr;
  document.documentElement.classList.toggle('wide', !tall && page.width / Game.px >= 320); // room for two columns
  document.documentElement.classList.toggle('sky', page.height / Game.px >= 205); // room for the cake above the panel at home, with the title above that
  document.documentElement.style.setProperty('--px', Game.px + 'px');
  VW = Math.ceil(box.width / Game.px); VH = Math.ceil(box.height / Game.px);
  if (canvas.width !== VW || canvas.height !== VH) { canvas.width = VW; canvas.height = VH; } // a new size also empties it
  canvas.style.width = VW * Game.px + 'px'; canvas.style.height = VH * Game.px + 'px';
}
// this comes after the frame was drawn, so draw again: otherwise the world is gone for a blink
const refit = () => { resize(); if (last) Polder.paint(draw); };
new ResizeObserver(refit).observe(canvas.parentElement);
addEventListener('resize', refit);
resize();

// ---- art that never changes is drawn once ----
const sprites = { candle: CANDLES.map(a => toSprite(a, 8, 16)),
  fruit: FRUIT.map(f => ({ walk: f.walk.map(a => { const c = toSprite(a, 16, 16); paint(c.getContext('2d'), GRUMPY, ...f.face); return c; }), flat: toSprite(f.flat, 16, 16, { ...PAL, X: f.X, x: f.x }) })),
  heart: toSprite(HEART, 11, 10), scroll: toSprite(SCROLL, 28, 13), loose: toSprite(SCROLL_LOOSE, 28, 13),
  warm: haloSprite(11, '#ffd23f'), glow: haloSprite(26, '#fff0a8'), sunGlow: glowSprite(52, '#fff1b8', 0.9), moon: toSprite(Array.from({ length: 23 }, (_, y) => Array.from({ length: 23 }, (_, x) => Math.hypot(x - 11, y - 11) > 11 || Math.hypot(x - 16, y - 8) < 9.5 ? '.' : (x * 5 + y * 3) % 17 === 0 ? 'd' : 'w').join('')), 23, 23) };
const rect = (c, col, x, y, w, h) => { c.fillStyle = col; c.fillRect(x, y, w, h); };

function drawRook(R, px, py, color) {
  const INK = '#24102f', pale = color === '#fff0d0', base = pale ? color : '#5f4a7a', light = pale ? '#ffffff' : '#8a70a8', dark = pale ? '#e3c48f' : '#42315a', deep = pale ? '#c98a4b' : '#2f2044';
  const block = (dx, dy, w, h) => {
    R(INK, px + dx, py + dy, w, h); R(base, px + dx + 1, py + dy + 1, w - 2, h - 2); R(light, px + dx + 1, py + dy + 1, w - 2, 1); R(light, px + dx + 1, py + dy + 1, 2, h - 2);
    const d = Math.round(w / 4); R(dark, px + dx + w - 1 - d, py + dy + 1, d, h - 2); R(deep, px + dx + w - 2, py + dy + 1, 1, h - 2);
    for (let j = dy + 2; j < dy + h - 1; j += 2) R(dark, px + dx + w - 2 - d, py + j, 1, 1);
  };
  block(4, 14, 24, 28); block(0, 38, 32, 10); block(2, 35, 28, 5); block(1, 7, 30, 9);
  for (const dx of [0, 11, 22]) block(dx, 0, 10, 9);
  for (const [a, b, w] of [[7, 20, 4], [20, 24, 4], [8, 30, 3], [19, 32, 5], [5, 43, 6], [17, 43, 5]]) { R(dark, px + a, py + b, w, 1); R(light, px + a, py + b + 1, w - 1, 1); }
  R(INK, px + 13, py + 20, 6, 12); R(INK, px + 14, py + 19, 4, 1); R('#f08a24', px + 14, py + 21, 4, 11); R('#ffd23f', px + 14, py + 24, 3, 8); R(INK, px + 14, py + 26, 4, 1);
}

// past the end: a hollow tree stump and reeds around the mud
function swampEdge(c, R) {
  const { mud: [mx, mw], cave: [, , , lx] } = LEVEL.secrets, y = GROUND * T, x = lx * T - 6, INK = '#24102f';
  R(INK, x + 2, y - 15, 24, 15); R(INK, x - 1, y - 4, 30, 4); R('#9a5a2c', x + 3, y - 13, 22, 13); R('#9a5a2c', x, y - 3, 28, 3); R('#c98a4b', x + 4, y - 11, 3, 10); R('#54291b', x + 19, y - 12, 5, 12); R('#54291b', x + 11, y - 9, 1, 6); R('#54291b', x + 15, y - 6, 1, 6);
  R(INK, x + 1, y - 17, 26, 5); R('#e3c48f', x + 2, y - 16, 24, 3); R('#3a1c12', x + 6, y - 16, 16, 3);
  for (const [a, h] of [[mx * T - 13, 17], [mx * T - 8, 23], [mx * T - 4, 14], [(mx + mw) * T + 3, 20], [(mx + mw) * T + 8, 15], [(mx + mw) * T + 14, 25]]) { R('#2b9a83', a, y - h, 1, h); R('#52c9a0', a + 1, y - h + 6, 1, h - 6); R(INK, a - 1, y - h - 1, 4, 8); R('#9a5a2c', a, y - h, 2, 6); R('#c98a4b', a, y - h, 1, 5); }
}
const levelArt = (() => {
  const deepest = ROWS * T + 80, cv = makeCanvas(LEVEL_W * T, deepest), c = cv.getContext('2d'), INK = '#24102f';
  const R = (...a) => rect(c, ...a), top = GROUND * T, noise = n => (n * 7919 + (n * n * 31) % 977) % 101;
  // soil, with toys lost in it
  for (let x = 0; x < LEVEL_W; x++) {
    const px = x * T;
    if (!at(x, GROUND)) { // gaps get darker the deeper you look
      for (let y = top + 6; y < deepest; y++) for (let i = 0; i < T; i++) if (dither(px + i, y, (y - top) / 70)) R(INK, px + i, y, 1, 1);
      continue;
    }
    R('#12605a', px, top, T, 26); R('#0d4a4a', px, top + 26, T, deepest - top);
    for (let i = 0; i < T; i++) {
      const edge = top + 25 + Math.round(Math.sin((px + i) / 19) * 3 + Math.sin((px + i) / 7) * 1.5), low = edge + 38;
      R('#12605a', px + i, top + 20, 1, edge - top - 20); R('#0a3c40', px + i, low, 1, deepest - low);
      if (i % 2) { R('#12605a', px + i, edge + 1, 1, 1); R('#0d4a4a', px + i, low + 1, 1, 1); }
    }
    for (let k = 0; k < 6; k++) { // pebbles
      const n = noise(x * 6 + k), a = px + 1 + n % 11, b = top + 20 + k * 15 + n % 9, deep = k > 2;
      if (n % 3 === 0) continue;
      R(deep ? '#0d4a4a' : '#1b746c', a, b, 3, 1); R(deep ? '#072e33' : '#0a3c40', a, b + 1, 3 + n % 2, 1);
    }
  }
  for (let x = 4, n = 0; x < LEVEL_W - 2; x += 7 + n % 4, n++) if ([0, 1].every(i => at(x + i, GROUND)))
    paint(c, BURIED[n % BURIED.length], x * T + noise(n) % 12, top + 27 + noise(n + 5) % 16, { 1: '#17685f', 2: '#2b9a83', 3: '#0a3c40' });

  // the ground changes game along the way
  const ground = (from, to, fn) => { for (let x = from; x < to; x++) if (at(x, GROUND)) fn(x, x * T); };
  const rim = (px, y) => { R(INK, px, y, T, 5); R('#c98a4b', px, y + 1, T, 1); R('#9a5a2c', px, y + 2, T, 2); }; // wooden edge of the board
  const grass = (x, px) => {
    R(INK, px, top, T, 1); R('#b4f0b0', px, top + 1, T, 1); R('#52c9a0', px, top + 2, T, 5);
    for (let i = 0; i < T; i += 4) { const h = 3 + noise(x * 4 + i) % 4; R('#52c9a0', px + i, top + 6, 4, h - 1); R('#2b9a83', px + i, top + 5 + h, 4, 1); R('#2b9a83', px + i + 3, top + 6, 1, h - 1); R('#0a3c40', px + i + 1, top + 6 + h, 3, 1); }
    const n = noise(x);
    if (n % 2) { R('#8fe0a8', px + n % 12, top + 3, 2, 1); R('#2b9a83', px + (n + 7) % 13, top + 4, 2, 1); }
    if (n % 3 === 0) { const a = px + 3 + n % 9; for (const [i, h] of [[-1, 2], [0, 4], [2, 3]]) { R('#2b9a83', a + i, top - h, 1, h + 1); R('#52c9a0', a + i, top - h, 1, 1); } }
    if (n % 7 === 2) { const a = px + 4 + n % 8, k = ['#ff6fa3', '#ffd23f', '#ffffff'][n % 3]; R('#2b9a83', a, top - 3, 1, 3); R(k, a - 1, top - 5, 3, 1); R(k, a, top - 6, 1, 3); R(k === '#ffd23f' ? '#f08a24' : '#ffd23f', a, top - 5, 1, 1); }
  };
  ground(0, 32, grass); ground(84, 92, grass);
  ground(32, 57, (x, px) => {
    R(INK, px, top, T, 18);
    for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { const k = (x * 2 + i + j) % 2, a = px + i * 8, b = top + 1 + j * 8; R(k ? '#fff0d0' : '#4a2560', a, b, 8, 8); R(k ? '#ffffff' : '#6b3a86', a, b, 8, 1); R(k ? '#e3c48f' : '#38194a', a, b + 7, 8, 1); R(k ? '#e3c48f' : '#38194a', a + 7, b + 1, 1, 7); }
    rim(px, top + 17);
  });
  const streets = ['#58d0e0', '#ff6fa3', '#f08a24', '#e5344e', '#ffd23f', '#3fae5a', '#2f6fd8', '#7a3fc0'];
  const path = (x, px) => {
    const n = x >> 1, k = streets[n % 8], whole = at(x - 1, GROUND);
    R(INK, px, top, T, 18); R('#d5ecd2', px, top + 1, T, 16); R('#a9cdb0', px, top + 15, T, 2); R(k, px, top + 1, T, 5); R(mix(k, '#ffffff', 0.5), px, top + 1, T, 1); R(mix(k, INK, 0.35), px, top + 5, T, 1); R(INK, px, top + 6, T, 1);
    rim(px, top + 17);
    if (x % 2 === 0) return R(INK, px, top, 1, 18);
    if (!whole) return;
    if (n % 3 === 0) { R('#9a5a2c', px - 4, top + 11, 9, 5); R('#c98a4b', px - 4, top + 11, 3, 5); R('#b3213a', px - 5, top + 10, 11, 1); R('#e5344e', px - 4, top + 9, 9, 1); R('#e5344e', px - 2, top + 8, 5, 1); R('#ffd23f', px + 2, top + 12, 2, 2); R(INK, px - 1, top + 13, 2, 3); }
    else if (n % 3 === 1) { R('#7fb08a', px - 6, top + 9, 13, 1); R('#7fb08a', px - 4, top + 11, 9, 1); R('#7fb08a', px - 2, top + 13, 5, 1); }
    else { pixelText(c, '1', px - 5, top + 9, '#e5344e'); R('#3fae5a', px + 1, top + 10, 5, 3); R('#8fdc7c', px + 1, top + 10, 5, 1); R('#24793f', px + 3, top + 11, 1, 1); }
  };
  ground(60, 84, path);
  { // jail: just walk out
    const px = LEVEL.secrets.jail * T; R(INK, px, top, 33, 18); R('#f08a24', px + 1, top + 1, 31, 16); R('#ffc27a', px + 1, top + 1, 31, 1); R('#c9651a', px + 1, top + 15, 31, 2); R(INK, px + 5, top + 6, 23, 9); R('#fff0d0', px + 6, top + 7, 21, 7); pixelText(c, 'JAIL', px + 17 - (textWidth('JAIL') >> 1), top + 8, INK);
    for (let x = 3; x < 32; x += 4) R(INK, px + x, top + 2, 1, 3);
  }
  { // the most expensive street in the game, no bigger than the others
    const px = LEVEL.secrets.street * T; R(INK, px, top, 33, 18); R('#d5ecd2', px + 1, top + 1, 31, 16); R('#2a3f9e', px + 1, top + 1, 31, 2); R(INK, px, top + 3, 33, 1);
    ['KALVER', 'STRAAT'].forEach((w, i) => pixelText(c, w, px + 17 - (textWidth(w) >> 1), top + 5 + i * 6, INK));
  }
  ground(121, END_W, path); ground(END_W, LEVEL_W, grass);
  swampEdge(c, R);
  ground(92, 118, (x, px) => { // card table
    R(INK, px, top, T, 6); R('#f0b878', px, top + 1, T, 1); R('#c98a4b', px, top + 2, T, 2); R('#9a5a2c', px, top + 4, T, 1);
    R('#24793f', px, top + 6, T, 12); R('#1b5f38', px, top + 6, T, 2); R(INK, px, top + 18, T, 1);
    if (x % 2) paint(c, SUITS[['heart', 'spade', 'diamond', 'club'][(x >> 1) % 4]], px + 4, top + 9, { a: '#5cc470', R: '#3fae5a', r: '#2f9149', o: '#3fae5a' });
    else for (const [a, b] of [[7, 11], [6, 12], [8, 12], [7, 13]]) R('#3fae5a', px + a, top + b, 1, 1);
  });
  for (let x = 0; x < LEVEL_W; x++) if (at(x, GROUND)) { // round off the edges of the gaps
    if (!at(x - 1, GROUND)) { R(INK, x * T, top, 1, deepest); if (x) c.clearRect(x * T, top, 1, 1); }
    if (!at(x + 1, GROUND) && x < LEVEL_W - 1) { R(INK, x * T + 15, top, 1, deepest); c.clearRect(x * T + 15, top, 1, 1); }
  }

  // things to walk past
  const piece = (art, x, h, color) => paint(c, art, x * T, top - h, { ...PAL, X: color, x: mix(color, INK, 0.35), l: mix(color, '#ffffff', 0.45) });
  const token = (x, color) => piece(PAWN, x, 14, color);
  token(61, '#e5344e'); token(122, '#7a3fc0');
  ogreSign(SIGN_X * T, top); boulder((SIGN_X + 2) * T - 2, top);

  [[93, 'heart'], [106.5, 'diamond']].forEach(([x, suit]) => {
    const px = Math.round(x * T), ink = suit === 'heart' || suit === 'diamond' ? '#e5344e' : INK;
    R(INK, px + 1, top - 23, 14, 23); R(INK, px, top - 22, 16, 21); R('#ffffff', px + 1, top - 22, 14, 21); R('#d9cfe6', px + 13, top - 21, 2, 20); R('#d9cfe6', px + 1, top - 3, 14, 2);
    if (suit === 'back') { R('#2f6fd8', px + 3, top - 20, 9, 16); for (let j = 0; j < 16; j++) for (let i = 0; i < 9; i++) if ((i + j) % 4 === 0 || (i - j + 16) % 4 === 0) R('#a8d8f0', px + 3 + i, top - 20 + j, 1, 1); return; }
    paint(c, SUITS[suit], px + 4, top - 15); R(ink, px + 2, top - 20, 2, 3); R(ink, px + 11, top - 6, 2, 3);
  });
  arcade(11 * T, top);
  { // the clock starts here
    const px = START_X * T; R(INK, px - 1, top - 24, 6, 24); R('#c98a4b', px, top - 23, 2, 23); R('#9a5a2c', px + 2, top - 23, 2, 23);
    R(INK, px - 14, top - 40, 32, 17); R('#3fae5a', px - 13, top - 39, 30, 15); R('#8fdc7c', px - 13, top - 39, 30, 1); R('#24793f', px - 13, top - 26, 30, 2);
    pixelText(c, 'START', px + 2 - (textWidth('START') >> 1), top - 34, '#ffffff');
  }
  { // finish flag, caught in the wind
    const px = (HOUSE_X - 3) * T; R(INK, px - 1, top - 44, 5, 44); R('#c9d3dc', px, top - 43, 2, 43); R('#7f8b99', px + 2, top - 43, 1, 43); R(INK, px - 1, top - 47, 5, 4); R('#ffd23f', px, top - 46, 3, 3); R('#fff0a8', px, top - 46, 1, 1);
    for (let i = 0; i < 24; i++) { const dy = Math.round(Math.sin(i / 4) * 1.5); R(INK, px + 4 + i, top - 43 + dy, 1, 18); for (let j = 0; j < 4; j++) R(((i >> 2) + j) % 2 ? (Math.cos(i / 4) < -0.3 ? '#d9cfe6' : '#ffffff') : '#4a2560', px + 4 + i, top - 42 + j * 4 + dy, 1, 4); }
    R(INK, px + 28, top - 43, 1, 17);
  }
  const [lx, ly] = LEVEL.ladder, lh = (GROUND - ly) * T;
  for (let y = ly * T + 12; y < top - 2; y += 8) { R(INK, lx * T + 3, y - 1, 10, 5); R('#ffd23f', lx * T + 3, y, 10, 2); R('#fff0a8', lx * T + 4, y, 8, 1); R('#d98f1c', lx * T + 3, y + 2, 10, 1); }
  for (const dx of [0, 11]) { R(INK, lx * T + dx, ly * T, 5, lh); R('#c98a4b', lx * T + dx + 1, ly * T, 3, lh); R('#f0b878', lx * T + dx + 1, ly * T, 1, lh); R('#9a5a2c', lx * T + dx + 3, ly * T, 1, lh); for (let y = ly * T + 13; y < top; y += 8) R('#4a2560', lx * T + dx + 2, y, 1, 1); }
  for (const [x, y, color] of LEVEL.bricks) { // falling-block pieces that got stuck
    const px = x * T, py = y * T; R(INK, px, py, T, T); R(color, px + 1, py + 1, 14, 14);
    const light = mix(color, '#ffffff', 0.6), soft = mix(color, '#ffffff', 0.28), dark = mix(color, INK, 0.3), deep = mix(color, INK, 0.52);
    for (let k = 0; k < 3; k++) { R(light, px + 1 + k, py + 1 + k, 14 - k * 2, 1); R(deep, px + 1 + k, py + 14 - k, 14 - k * 2, 1); R(soft, px + 1 + k, py + 2 + k, 1, 12 - k * 2); R(dark, px + 14 - k, py + 2 + k, 1, 12 - k * 2); }
    R('#ffffff', px + 5, py + 5, 3, 1); R('#ffffff', px + 5, py + 6, 1, 2);
  }
  LEVEL.planks.forEach(([x, y, w], n) => { // domino bridges
    for (let i = 0; i < w; i++) {
      const px = x * T + i * T, py = y * T;
      R(INK, px, py, T, 11); R('#fff8ea', px + 1, py + 1, 14, 9); R('#ffffff', px + 1, py + 1, 14, 1); R('#e3c48f', px + 1, py + 8, 14, 2); R('#c98a4b', px + 1, py + 9, 14, 1);
      if (i === 0) c.clearRect(px, py + 10, 1, 1); if (i === w - 1) c.clearRect(px + 15, py + 10, 1, 1);
      R('#e3c48f', px + 7, py + 2, 1, 6); R(INK, px + 8, py + 2, 1, 6);
      for (const half of [0, 1]) for (const [a, b] of [[[1, 2]], [[0, 0], [3, 4]], [[0, 0], [3, 4], [0, 4], [3, 0]], [[0, 0], [2, 2], [3, 4]]][((i * 2 + half) * 7 + n * 3) % 4]) R(INK, px + 2 + half * 8 + a, py + 2 + b, b === 2 && a === 1 ? 2 : 1, 1);
    }
  });
  for (const s of LEVEL.snakes) {
    for (const outline of [1, 0]) for (let i = 0; i <= 260; i++) {
      const [x, y] = snakeAt(s, i / 260), w = i > 205 ? Math.max(1, Math.round((260 - i) / 8)) + 1 : 8, px = Math.round(x - w / 2), py = Math.round(y), band = i % 28 < 9;
      if (outline) { R(INK, px - 1, py - 1, w + 2, 5); continue; }
      R(band ? '#ffd23f' : '#3fae5a', px, py, w, 3);
      if (w > 4) { R(band ? '#fff0a8' : '#8fdc7c', px + 1, py, 1, 3); R(band ? '#d98f1c' : '#24793f', px + w - 2, py, 2, 3); }
    }
  }
  for (const [hx, hy] of LEVEL.snakes) paint(c, SNAKE_HEAD, hx * T - 2, hy * T - 9); // heads lie on the bridge
  for (const [x, n] of LEVEL.dice) {
    const px = x * T, py = top - 32;
    R(INK, px + 2, py, 28, 32); R(INK, px, py + 2, 32, 28); R(INK, px + 1, py + 1, 30, 30);
    R('#e5344e', px + 2, py + 1, 28, 30); R('#e5344e', px + 1, py + 2, 30, 28);
    R('#a81c3c', px + 2, py + 28, 28, 3); R('#a81c3c', px + 28, py + 2, 3, 28); R('#ff8a94', px + 2, py + 1, 27, 2); R('#ff8a94', px + 1, py + 2, 2, 26); R('#ffffff', px + 3, py + 2, 4, 1); R('#ffffff', px + 2, py + 3, 1, 3);
    for (let i = 3; i < 28; i++) if (i % 2) { R('#a81c3c', px + i, py + 27, 1, 1); R('#a81c3c', px + 27, py + i, 1, 1); }
    const pips = { 3: [[5, 5], [12, 12], [19, 19]], 5: [[5, 5], [19, 5], [12, 12], [5, 19], [19, 19]], 6: [[5, 5], [19, 5], [5, 12], [19, 12], [5, 19], [19, 19]] }[n];
    pips.forEach(([a, b]) => { R('#a81c3c', px + a, py + b, 6, 6); R('#ffffff', px + a, py + b + 1, 6, 4); R('#ffffff', px + a + 1, py + b, 4, 6); R('#d9cfe6', px + a + 1, py + b + 5, 4, 1); R('#d9cfe6', px + a + 5, py + b + 1, 1, 4); });
  }
  for (const [x, color] of LEVEL.rooks) drawRook(R, x * T, top - 48, color);
  sign(c, 2, ['PARTY', 'THIS WAY']);
  drawHouse(c, HOUSE_X * T, GROUND * T);
  return cv;

  function arcade(x, y) {
    R(INK, x - 1, y - 43, 27, 43); R('#7a3fc0', x, y - 42, 25, 41); R('#a56be8', x, y - 42, 2, 41); R('#4a2560', x + 22, y - 42, 3, 41);
    for (const [j, k] of [[0, '#ff6fa3'], [2, '#ffd23f'], [4, '#58d0e0']]) { R(k, x + 2, y - 12 + j, 20, 1); } // racing stripes
    R(INK, x + 1, y - 41, 22, 10); R('#ffd23f', x + 2, y - 40, 20, 8); R('#fff0a8', x + 2, y - 40, 20, 1); R('#f08a24', x + 2, y - 33, 20, 1); pixelText(c, 'PLAY', x + 5, y - 38, INK);
    R(INK, x + 2, y - 30, 20, 14); R('#0d4a4a', x + 3, y - 29, 18, 12); for (let j = 0; j < 12; j += 2) R('#12605a', x + 3, y - 29 + j, 18, 1);
    for (const a of [5, 10, 15]) { R('#ff6fa3', x + a, y - 27, 4, 2); R('#ff6fa3', x + a + 1, y - 28, 2, 1); R('#0d4a4a', x + a + 1, y - 26, 2, 1); }
    R('#ffffff', x + 12, y - 23, 1, 2); R('#58d0e0', x + 10, y - 19, 5, 1); R('#58d0e0', x + 12, y - 20, 1, 1); R('#ffffff', x + 19, y - 28, 1, 3);
    R(INK, x - 2, y - 17, 29, 5); R('#a56be8', x - 1, y - 16, 27, 2); R('#7a3fc0', x - 1, y - 14, 27, 1);
    R(INK, x + 4, y - 21, 4, 6); R('#c9d3dc', x + 5, y - 18, 2, 3); R('#e5344e', x + 4, y - 21, 4, 3); R('#ff8a94', x + 4, y - 21, 2, 1);
    for (const [a, k] of [[13, '#ffd23f'], [17, '#58d0e0'], [21, '#e5344e']]) { R(INK, x + a - 1, y - 17, 4, 2); R(k, x + a, y - 17, 2, 1); }
    R(INK, x + 8, y - 6, 9, 5); R('#38194a', x + 9, y - 5, 7, 4); R('#ffd23f', x + 12, y - 4, 1, 2);
  }
  function sign(c, x, lines) { // an arrow, so nobody walks the wrong way
    const px = x * T, py = GROUND * T;
    R(INK, px + 17, py - 38, 6, 38); R('#c98a4b', px + 18, py - 37, 2, 37); R('#9a5a2c', px + 20, py - 37, 2, 37);
    for (let j = 0; j < 22; j++) { const tip = 41 + Math.min(j, 21 - j), row = py - 35 + j; R(INK, px, row, tip + 1, 1); if (j && j < 21) R(j === 1 ? '#fff0a8' : j > 18 ? '#d98f1c' : '#ffd23f', px + 1, row, tip - 1, 1); }
    for (const [a, b] of [[2, -32], [2, -18]]) R('#9a5a2c', px + a, py + b, 1, 1);
    pixelText(c, lines[0], px + 5, py - 32, INK); pixelText(c, lines[1], px + 5, py - 24, INK);
  }
  function ogreSign(x, y) { // past the house: someone lives there. Four rough planks on a post
    R(INK, x + 13, y - 14, 6, 14); R('#9a5a2c', x + 14, y - 14, 4, 14); R('#c98a4b', x + 14, y - 14, 1, 14); R('#54291b', x + 14, y - 14, 4, 2);
    const planks = [[0, 8, 1, 2], [8, 8, 0, 0], [16, 7, 2, 1], [23, 9, 0, 3]]; // from, width, how much shorter at the top and at the bottom
    for (const [a, w, t, b] of planks) R(INK, x + a - 1, y - 50 + t, w + 2, 38 - t - b);
    for (const [a, w, t, b] of planks) {
      const h = 36 - t - b, up = y - 49 + t; R('#d9a066', x + a, up, w, h); R('#f0c48a', x + a, up, w, 1); R('#b87a44', x + a, up + h - 1, w, 1); if (a) R('#b87a44', x + a, up + 1, 1, h - 1);
      R('#c48c54', x + a + 3, up + 3, 1, 9); R('#c48c54', x + a + 5, up + 16, 1, 11);
    }
    const colors = { a: '#90b35b', b: '#61200f', c: '#478536', d: '#e6e3d1' }; paint(c, OGRE_SIGN.slice(0, 7), x + 3, y - 46, colors); paint(c, OGRE_SIGN.slice(7), x + 3, y - 37, colors); // the word, a bit of air, the face
  }
  function boulder(x, y) {
    paint(c, ['......ooooooo', '....oolllllmoo', '...olllllmmmmmo', '..olllmmmmmmmmdo', '.olllmmmmmsmmmddo', '.ollmmmmmssmmmmddo', 'ollmmmmmmsmmmmmdddo', 'olmmmsmmmmmmmmmdddo', 'olmmssmmmmmmddmdddo', 'ommmmmmmmmmdddddddo', 'omgmmmmmmdddddggddo', 'oggggmmdddddggGGgdo', 'oGgGGggooooogGGGGGo'], x, y - 13, { o: INK, l: '#c9d3dc', m: '#9aa5b4', d: '#6f7a8c', s: '#7f8b99', g: '#52c9a0', G: '#2b9a83' });
  }
  function drawHouse(c, x, y) {
    // stepped gable, like a canal house
    const steps = [[0, 96, 84], [10, 76, 96], [20, 56, 108], [32, 32, 120]];
    for (const [dx, w, h] of steps) R(INK, x + dx - 1, y - h - 1, w + 2, h + 1);
    c.save(); c.beginPath(); for (const [dx, w, h] of steps) c.rect(x + dx, y - h, w, h); c.clip();
    R('#e5344e', x, y - 120, 96, 120);
    for (let j = 0; j < 30; j++) for (let i = -1; i < 13; i++) {
      const bx = x + i * 8 + (j % 2) * 4, by = y - 120 + j * 4, n = noise(i + j * 13 + 20);
      R('#b8233f', bx, by + 3, 8, 1); R('#b8233f', bx + 7, by, 1, 3); if (n % 9 === 0) R('#c92c47', bx, by, 7, 3); if (n % 11 === 0) R('#f4596a', bx, by, 7, 3);
    }
    c.restore();
    R('#8e1b38', x + 92, y - 84, 4, 84); for (let j = 0; j < 84; j += 2) R('#8e1b38', x + 91, y - 84 + j, 1, 1);
    for (const [dx, w, h] of steps) for (const a of [dx, dx + w - 12]) { R(INK, x + a - 1, y - h - 2, 14, 6); R('#ffffff', x + a, y - h - 1, 12, 2); R('#d9cfe6', x + a, y - h + 1, 12, 2); }
    R('#ffffff', x + 32, y - 121, 32, 2); R('#d9cfe6', x + 32, y - 119, 32, 2); R(INK, x + 32, y - 122, 32, 1); R(INK, x + 32, y - 117, 32, 1);
    for (const [n, wx] of [8, 68].entries()) { // the party has started without you
      R(INK, x + wx - 1, y - 75, 22, 30); R('#ffffff', x + wx, y - 74, 20, 28); R(INK, x + wx + 1, y - 73, 18, 25); R('#ffd23f', x + wx + 2, y - 72, 16, 23); R('#fff0a8', x + wx + 2, y - 72, 16, 6);
      const hx = x + wx + (n ? 9 : 4); R('#9a3b52', hx, y - 61, 5, 5); R('#9a3b52', hx - 1, y - 55, 7, 6); R('#9a3b52', n ? hx - 3 : hx + 7, y - 60, 1, 6); R('#9a3b52', hx + 1, y - 63, 3, 2); R('#9a3b52', hx + 2, y - 65, 1, 2);
      R('#ffffff', x + wx + 9, y - 72, 2, 23); R('#ffffff', x + wx + 2, y - 65, 16, 1);
      R(INK, x + wx - 2, y - 49, 24, 6); R('#1f9e8f', x + wx - 1, y - 48, 22, 4); R('#17796e', x + wx - 1, y - 45, 22, 1);
      for (let i = 0; i < 7; i++) { R('#3fae5a', x + wx + i * 3, y - 51, 2, 3); R(['#ff6fa3', '#ffd23f', '#ffffff'][i % 3], x + wx + i * 3, y - 53, 2, 2); }
    }
    R(INK, x + 33, y - 108, 30, 28); R('#c98a4b', x + 34, y - 107, 28, 26); R(INK, x + 35, y - 106, 26, 24); R('#ffffff', x + 36, y - 105, 24, 22); R('#d9cfe6', x + 36, y - 84, 24, 1); pixelText(c, '27', x + 42, y - 98, '#ffb3c0', 2); pixelText(c, '27', x + 41, y - 99, '#e5344e', 2);
    R(INK, x + 33, y - 41, 30, 41); R('#ffffff', x + 34, y - 40, 28, 40); R(INK, x + 36, y - 38, 24, 38); R('#ffd23f', x + 37, y - 37, 22, 37); R('#fff0a8', x + 40, y - 34, 16, 34); R('#ffffff', x + 44, y - 30, 8, 30);
    for (let j = 0; j < 34; j++) for (let i = 0; i < 22; i++) if ((i < 3 || i > 18) && dither(i, j, 0.4)) R('#f08a24', x + 37 + i, y - 34 + j, 1, 1);
    R(INK, x + 27, y - 48, 42, 10); for (let i = 0; i < 10; i++) { const k = i % 2; R(k ? '#ffffff' : '#1f9e8f', x + 28 + i * 4, y - 47, 4, 7); R(k ? '#d9cfe6' : '#17796e', x + 28 + i * 4, y - 42, 4, 2); } R('#ffffff', x + 28, y - 47, 40, 1);
    for (const [bx, by, k] of [[5, 34, '#58d0e0'], [16, 40, '#ffd23f'], [82, 36, '#ff6fa3']]) { // balloons
      for (let j = 0; j < by - 10; j++) R(INK, x + bx + Math.round(Math.sin(j / 5)), y - by + 10 + j, 1, 1);
      R(INK, x + bx - 3, y - by - 2, 8, 12); R(INK, x + bx - 4, y - by, 10, 8); R(k, x + bx - 2, y - by - 1, 6, 10); R(k, x + bx - 3, y - by, 8, 7); R(mix(k, INK, 0.3), x + bx + 3, y - by + 2, 1, 5); R(mix(k, INK, 0.3), x + bx - 1, y - by + 8, 4, 1); R('#ffffff', x + bx - 1, y - by + 1, 2, 2);
    }
    R(INK, x + 30, y - 3, 36, 3); R('#c9d3dc', x + 31, y - 2, 34, 2);
  }
})();

// stacks silhouettes, each in its own colour
function tint(parts, colors) {
  const { width: w, height: h } = parts[0], out = makeCanvas(w, h), o = out.getContext('2d'), one = makeCanvas(w, h), c = one.getContext('2d');
  parts.forEach((part, i) => {
    c.globalCompositeOperation = 'copy'; c.drawImage(part, 0, 0); c.globalCompositeOperation = 'source-in'; c.fillStyle = colors[i]; c.fillRect(0, 0, w, h);
    o.drawImage(one, 0, 0);
  });
  return out;
}
const cloudParts = CLOUDS.map(rows => ['1', '2', '3'].map(k => toSprite(rows, rows[0].length, rows.length, { [k]: '#000' })));
const skyline = [0, 1].map(layer => { // two rows of gabled houses, recoloured per time of day
  const W = 480, H = 110, shape = makeCanvas(W, H), c = shape.getContext('2d', { willReadFrequently: true }), windows = [], seams = [];
  c.fillStyle = '#000';
  const disc = (x, y, r) => { for (let j = -r; j <= r; j++) { const w = Math.round(Math.sqrt(r * r - j * j)); c.fillRect(x - w, y + j, w * 2, 1); } };
  for (let x = 0, i = 0; x < W; i++) {
    const w = Math.min([26, 34, 22, 30, 38][(i * 3 + layer) % 5], W - x), h = (layer ? 28 : 50) + (i * 37 + layer * 11) % 24, y = H - h, mid = x + (w >> 1), type = (i * 5 + layer) % 6;
    c.fillRect(x, y, w, h);
    if (type === 0) for (let k = 1; k * 4 < w / 2; k++) c.fillRect(x + k * 4, y - k * 4, w - k * 8, 4); // stepped
    if (type === 1 || type === 4) for (let k = 0; k < w / 2; k++) c.fillRect(x + k, y - k, w - k * 2, 1); // pointed
    if (type === 2) { c.fillRect(mid - 6, y - 10, 12, 10); c.fillRect(mid - 8, y - 11, 16, 2); disc(mid, y - 11, 5); } // bell gable
    if (type === 3) { c.fillRect(x + 2, y - 3, w - 4, 3); c.fillRect(x + 4, y - 8, 4, 8); c.fillRect(x + 3, y - 9, 6, 2); } // flat, with a chimney
    if (type === 5) { c.fillRect(mid - 5, y - 14, 10, 14); for (let k = 0; k < 12; k++) c.fillRect(mid - 5 + (k >> 1), y - 14 - k, 10 - (k >> 1) * 2, 1); c.fillRect(mid, y - 30, 1, 5); } // church
    if (type === 4) { c.fillRect(x + w - 9, y - 12, 4, 12); c.fillRect(x + w - 10, y - 13, 6, 2); }
    seams.push([x, y, h]);
    for (let wy = y + 5, r = 0; wy < H - 6; wy += 10, r++) for (let k = 0, n = Math.floor((w - 4) / 8); k < n; k++) windows.push([x + Math.round((w - n * 8) / 2) + 2 + k * 8, wy, ((windows.length * 37) % 100) / 100]);
    x += w;
  }
  if (!layer) { // a windmill, because of course
    const x = 333, y = 27; for (let j = 0; j < H - y; j++) { const w = 7 + (j >> 3); c.fillRect(x - w, y + j, w * 2, 1); } disc(x, y, 7);
    for (let k = 3; k < 26; k++) for (const [a, b] of [[1, -1], [-1, 1], [1, 1], [-1, -1]]) { c.fillRect(x + a * k, y - 2 + b * k, 2, 1); if (k > 7) c.fillRect(x + a * k + (b < 0 ? 1 : -4), y - 2 + b * k, 5, 1); }
  } else for (let i = 0; i < 9; i++) { const x = 20 + i * 53 + i % 3 * 7, r = 7 + i % 3 * 2, y = H - 12 - r; disc(x, y, r); disc(x - r + 2, y + 5, r - 3); disc(x + r - 2, y + 4, r - 3); c.fillRect(x - 1, y, 3, 30); }
  const data = c.getImageData(0, 0, W, H).data, full = (x, y) => y >= 0 && data[(y * W + x) * 4 + 3] > 0;
  const dark = makeCanvas(W, H), rim = makeCanvas(W, H), d = dark.getContext('2d'), e = rim.getContext('2d');
  for (const [x, y] of windows) d.fillRect(x, y, 3, 5);
  for (const [x, y, h] of seams) d.fillRect(x, y + 2, 1, h);
  for (let x = 0; x < W; x++) for (let y = 0; y < H - 20; y++) if (full(x, y) && !full(x, y - 1)) e.fillRect(x, y, 1, 1);
  const parts = [shape, dark, rim];
  let key = '', art;
  return { W, H, windows, get(color, light) { // roofs catch the light of the sky
    if (key !== color + light) { key = color + light; art = tint(parts, [color, mix(color, '#24102f', 0.28), mix(color, light, 0.4)]); }
    return art;
  } };
});

// ---- play ----
const P = { x: 48, y: 0, vx: 0, vy: 0, w: 10, h: 20, dir: 1, ground: false, coyote: 0, buffer: 0, hurt: 0, land: 0, slide: null, climb: 0, spawn: 3 };
let floats = [], mobs = [], pellets = [], bits = [], cam = 0, soar = 0, missed = false, nearBooth = false;

function reset() {
  Object.assign(P, { x: 6 * T, y: GROUND * T - P.h, vx: 0, vy: 0, dir: 1, hurt: 0, land: 0, slide: null, climb: 0, boost: false, spawn: 6 });
  Fun.reset();
  Game.taken.clear(); Game.candles = Game.points = Game.ticks = 0; floats = []; Game.takenHearts.clear(); Game.lives = 3; Game.dressed = missed = nearBooth = false;
  mobs = [...LEVEL.walkers, ...LEVEL.hoppers].map((x, i) => ({ x: x * T, y: GROUND * T - 16, vx: -0.4, dead: 0, hops: i >= LEVEL.walkers.length, fruit: i >= LEVEL.walkers.length ? 4 : i % 4, vy: 0, wait: 60 + i * 23 % 70 }));
  pellets = LEVEL.pellets.flatMap(([a, b, y]) => Array.from({ length: (b - a) * 2 + 1 }, (_, i) => ({ x: a * T + i * 8 + 7, y: y * T + 8 })));
  for (const n of LEVEL.arcs) { const [x, y] = LEVEL.balloons[n]; for (let i = 0; i < 6; i++) pellets.push({ x: x * T + 8 + i * 13, y: Math.round(y * T - 88 + (i - 2.5) ** 2 * 3) }); }
  bits = []; cam = soar = 0;
  Secrets.reset();
  Polder.reset();
}
const overlaps = (x, y, w, h, fn) => {
  for (let i = Math.floor(x / T); i <= Math.floor((x + w - 0.01) / T); i++)
    for (let j = Math.floor(y / T); j <= Math.floor((y + h - 0.01) / T); j++) { const k = at(i, j); if (k && fn(k, i, j)) return true; }
  return false;
};
const blocked = (x, y, w, h) => overlaps(x, y, w, h, k => k !== 'plank');

// nothing shows that the street goes on, until you're past the door
// Until you're past the house a phone shows half of the sign there, no more
const camEnd = () => { const past = P.x / T - HOUSE_X - 4.4; return (Secrets.under ? LEVEL_W : VW < 280 ? Math.min(LEVEL_W, SIGN_X + 1 + Math.max(0, past) * 2.5) : past > 0 ? LEVEL_W : END_W) * T - VW; };
// you walk at 40% of the view. Near the front door it looks a bit further ahead, so the sign shows before you go in, also at full speed
const camAhead = () => 0.4 - 0.16 * Math.max(0, Math.min(1, (P.x / T - 157) / 6, (182 - P.x / T) / 8));
// A position that isn't a number would pass every distance check below and stop the drawing. So: back to the last good one
const good = { x: 0, y: 0, cam: 0 };
function steady() {
  if (Number.isFinite(P.x + P.y + P.vx + P.vy)) { good.x = P.x; good.y = P.y; }
  else Object.assign(P, { x: good.x, y: good.y, vx: 0, vy: 0 });
  if (Number.isFinite(cam)) good.cam = cam; else cam = good.cam;
  if (!Number.isFinite(soar)) soar = 0;
}
function step() {
  steady();
  if (Fun.freeze) return void Fun.freeze--; // a blink of standstill makes a hit land
  Game.time++;
  bits = bits.filter(b => (b.x += b.vx, b.y += b.vy, b.vy += b.g, --b.life > 0));
  if (Game.mode === 'booth' || Game.mode === 'play') {
    const target = Math.max(0, Math.min(P.x - VW * (Game.mode === 'booth' ? 0.5 : camAhead()), camEnd()));
    cam += (target - cam) * 0.12;
  }
  soar += (((Secrets.ride || P.y < -30) && !Secrets.under && Game.mode === 'play' ? Math.max(0, 80 - P.y - (Game.oy - Math.round(soar))) : 0) - soar) * 0.1;
  Fun.fireworks();
  if (Game.mode !== 'play') return;
  // the clock only runs while playing, from the start line to the front door
  if (Game.hasScroll && (Game.ticks || P.x > START_X * T)) { Game.ticks++; Fun.record(); }
  if (P.slide) return slide();
  if (P.climb) return climb();
  if (Secrets.rise) return Secrets.up();
  const k = Game.keys;
  const want = (k.right ? 1 : 0) - (k.left ? 1 : 0);
  P.vx += (want * Fun.topSpeed(want) - P.vx) * (P.ground ? 0.18 : 0.11);
  if (want) P.dir = want;
  if (k.jumpHit) { P.buffer = 8; k.jumpHit = false; }
  P.buffer--; P.coyote--; if (P.hurt) P.hurt--; if (P.land) P.land--;
  if (Secrets.ride) Secrets.fly();
  else if (P.buffer > 0 && P.coyote > 0) { P.vy = -5.4; P.buffer = P.coyote = 0; P.ground = false; Sound.play('jump'); Fun.dust(P.x + 5, P.y + P.h, 4); }
  if (!Secrets.ride) P.vy = Math.min(P.vy + (P.vy < 0 && (k.jump || P.boost) ? 0.2 : 0.38), 5.5);

  if (P.vy >= 0) P.boost = false;

  const nx = Math.max(0, Math.min(P.x + P.vx, Game.hasScroll ? Game.dressed ? LEVEL_W * T - 12 : BOOTH_X * T + 19 : (LEVEL.scroll[0] + 4) * T));
  if (blocked(nx, P.y, P.w, P.h)) { P.vx = 0; Secrets.push(want); } else P.x = nx;

  const oldBottom = P.y + P.h, ny = P.y + P.vy;
  P.ground = false;
  if (P.vy >= 0) {
    const row = Math.floor((ny + P.h) / T);
    const land = overlaps(P.x, row * T, P.w, 1, kind => kind !== 'plank' || oldBottom <= row * T + 0.01);
    if (land && oldBottom <= row * T + 0.01) { P.y = row * T - P.h; if (P.vy > 3.4) { P.land = 6; Fun.dust(P.x + 5, P.y + P.h, 6); } P.vy = 0; P.ground = true; P.coyote = 6; }
    else P.y = ny;
  } else {
    let hit = null;
    if (overlaps(P.x, ny, P.w, 1, (kind, i, j) => { if (kind === 'plank') return false; if (!hit || Math.abs(i * T + 8 - P.x - 5) < Math.abs(hit[0] * T + 8 - P.x - 5)) hit = [i, j, kind]; return false; }) || hit) {
      if (hit[2] !== 'gift' && Fun.nudge(ny)) P.y = ny;
      else { P.vy = 0.5; P.y = (hit[1] + 1) * T; hitBlock(...hit); }
    } else P.y = ny;
  }

  steady();
  const [lx, ly] = LEVEL.ladder; // like in the board game: a ladder takes you up, a snake takes you down
  if (!Secrets.ride && Math.abs(P.x + 5 - lx * T - 8) < 7 && P.y + P.h > ly * T + 4) { P.climb = 1; P.vx = P.vy = 0; P.ground = false; Game.onLadder(); return; }
  for (const s of LEVEL.snakes) if (P.ground && !Secrets.ride && Math.abs(P.x + 5 - s[0] * T - 8) < 9 && Math.abs(P.y + P.h - s[1] * T) < 2) { P.slide = { snake: s, t: 0 }; Sound.play('slide'); Game.onSnake(); }

  for (const cx of LEVEL.checkpoints) if (P.x > cx * T && cx > P.spawn) P.spawn = cx;
  if (P.y > ROWS * T + 40) { P.x = P.spawn * T; P.y = 60; P.vx = P.vy = 0; P.hurt = 90; Sound.play('fall'); if (loseLife()) return; Game.onFall(); }

  LEVEL.candles.forEach(([x, y], i) => {
    if (Game.taken.has(i) || !(Math.abs(x * T + 8 - P.x - 5) <= 12 && Math.abs(y * T + 8 - P.y - P.h / 2) <= 15)) return;
    Game.taken.add(i); Game.candles++; score(100, x * T + 8, y * T); Sound.play('candle', Fun.streak()); burst(x * T + 8, y * T + 6, ['#ffd23f', '#ffffff', '#f08a24'], 7); Game.onCandle();
  });

  LEVEL.hearts.forEach(([x, y], i) => {
    if (Game.takenHearts.has(i) || !(Math.abs(x * T + 8 - P.x - 5) <= 12 && Math.abs(y * T + 8 - P.y - P.h / 2) <= 15)) return;
    Game.takenHearts.add(i); Game.lives++; Sound.play('win'); burst(x * T + 8, y * T + 8, ['#e5344e', '#ff6fa3', '#fff'], 12); Game.onLives(1);
  });
  if (!nearBooth && Game.hasScroll && P.x > (BOOTH_X - 7) * T) { nearBooth = true; Game.onNearBooth(); }

  pellets = pellets.filter(p => {
    if (!(Math.abs(p.x - P.x - 5) <= 8 && Math.abs(p.y - P.y - P.h / 2) <= 12)) return true;
    Game.points += 10; Fun.pelletRun = Game.time - Fun.pelletAt < 40 ? Fun.pelletRun + 1 : 0; Fun.pelletAt = Game.time; Sound.play('pellet', Math.min(Fun.pelletRun, 14)); return false;
  });

  Fun.step();
  Secrets.step();
  Polder.step();
  if (Game.mode !== 'play' || Secrets.under) return;
  for (const c of mobs) {
    if (c.dead) { if (++c.dead > 200 && c.again) { c.dead = 0; c.x = c.range[0]; } continue; }
    if (Math.abs(c.x - P.x) > VW) continue;
    if (c.hops) { // stops for a moment, then hops
      const floor = GROUND * T - 16;
      if (c.y < floor || c.vy) { c.vy += 0.2; c.y = Math.min(floor, c.y + c.vy); if (c.y === floor) c.vy = 0; }
      else if (--c.wait < 0) { c.wait = 95; c.vy = -3.2; c.y += c.vy; }
      else if (c.wait < 18) c.still = true;
      if (c.wait >= 18) c.still = false;
    }
    const ahead = c.vx < 0 ? c.x + 2 : c.x + 14;
    if (c.still) ; else if (blocked(c.x + c.vx + 2, c.y, 12, 15) || !at(Math.floor(ahead / T), GROUND) || (c.range && (c.x + c.vx < c.range[0] || c.x + c.vx > c.range[1]))) c.vx *= -1; else c.x += c.vx;
    const top = c.y - (c.tall || 0); // some are taller than one square
    if (Math.abs(c.x + 8 - P.x - 5) < 11 && P.y + P.h > top + 2 && P.y < c.y + 16) {
      if (Fun.disco || Secrets.ride) { Fun.mob(c, c.x + 8, c.y); burst(c.x + 8, c.y + 8, bulbs, 14); }
      else if (P.vy > 0.4 && P.y + P.h < top + 12) { Fun.mob(c, c.x + 8, c.y); P.vy = -5.9; P.boost = true; burst(c.x + 8, c.y + 8, [FRUIT[c.fruit].X, FRUIT[c.fruit].x, '#ffffff'], 12); }
      else if (!P.hurt) { P.hurt = 80; P.vy = -3; P.vx = P.x < c.x ? -3.5 : 3.5; Sound.play('hurt'); Fun.hit(6); Fun.buzz(60); if (loseLife()) return; }
    }
  }

  const sx = LEVEL.scroll[0] * T + 8, sy = LEVEL.scroll[1] * T + 8;
  if (!Game.hasScroll) {
    if (Math.abs(sx - P.x - 5) < 15 && Math.abs(sy - P.y - P.h / 2) < 17) {
      Game.mode = 'scroll'; Game.hasScroll = true; Game.keys = {}; Sound.play('win');
      burst(sx, sy, ['#e5344e', '#ff6fa3', '#ffd23f', '#fff0d0'], 26); Game.onScroll();
    } else if (!missed && P.x > sx + 40) { missed = true; Game.onMissed(); }
  } else if (!Game.dressed && P.ground && Math.abs(P.x + 5 - BOOTH_X * T - 24) < 5) {
    P.vx = 0; P.x = BOOTH_X * T + 19; Game.mode = 'booth'; Game.keys = {}; Sound.play('bump'); Game.onBooth();
  } else if (P.x > HOUSE_X * T + 40 && P.x < HOUSE_X * T + 66 && P.y + P.h > GROUND * T - 48) { // a really good jump goes over the door
    P.vx = 0; Game.mode = 'door'; Game.keys = {}; Sound.play('win'); Fun.disco = 0; Fun.finale = 14 * (2 + Math.round(Game.candles / 5)); Game.onDoor();
  }
}
// where a snake's body is, from the head (0) to the tail (1)
function snakeAt([hx, hy, tx], t) {
  const top = hy * T + 4, bottom = GROUND * T - 4;
  return [(hx + (tx - hx) * t) * T + 8 + Math.sin(t * Math.PI * 4) * 10 * Math.min(1, t * 4), top + (bottom - top) * t];
}
function climb() {
  const [lx, ly] = LEVEL.ladder, top = ly * T - P.h, x = lx * T + 3;
  if (P.climb++ % 8 === 1) Sound.play('pellet', P.climb >> 3);
  P.x += Math.max(-1, Math.min(1, x - P.x)); P.y = Math.max(top, P.y - 2);
  if (P.y === top) { P.climb = 0; P.x = x; P.ground = true; P.coyote = 6; }
  cam += (Math.max(0, Math.min(P.x - VW * 0.4, camEnd())) - cam) * 0.12;
}
function slide() {
  const s = P.slide, [x0] = snakeAt(s.snake, s.t);
  s.t = Math.min(1, s.t + 0.016);
  const [x, y] = snakeAt(s.snake, s.t);
  if (x !== x0) P.dir = x > x0 ? 1 : -1;
  P.x = x - 5; P.y = y - P.h - 2; P.vx = P.vy = 0; P.ground = false;
  if (s.t === 1) { P.slide = null; P.y = GROUND * T - P.h; P.ground = true; P.land = 16; Sound.play('bump'); burst(P.x + 5, GROUND * T - 4, ['#3fae5a', '#ffd23f'], 8); }
  cam += (Math.max(0, Math.min(P.x - VW * 0.4, camEnd())) - cam) * 0.12;
}
// true when that was the last one
function loseLife() {
  Game.lives--; Game.onLives(-1);
  if (Game.lives > 0) return false;
  Game.mode = 'over'; Game.keys = {}; Game.onOver();
  return true;
}
// out of the dressing room, in costume
function getDressed() {
  Game.dressed = true; P.dir = 1;
  Sound.play('win'); burst(BOOTH_X * T + 24, GROUND * T - 20, ['#ffd23f', '#ff6fa3', '#58d0e0', '#fff'], 24);
}
function hitBlock(i, j, kind) {
  for (const c of mobs) if (!c.dead && Math.abs(c.x - i * T) < 14 && Math.abs(c.y + T - j * T) < 4) Fun.mob(c, c.x + 8, c.y);
  if (kind === 'gift') Fun.open(i, j); else Sound.play('bump');
}
function score(points, x, y) { Game.points += points; floats.push({ x, y, text: String(points), life: 45 }); }
function burst(x, y, colors, n) {
  for (let i = 0; i < n; i++) bits.push({ x, y, vx: Math.cos(i * 2.4) * (0.6 + i % 3 * 0.5), vy: -1.6 - i % 4 * 0.5, g: 0.12, life: 34 + i % 9, c: colors[i % colors.length] });
}

// ---- drawing ----
function mix(a, b, t) { const p = h => h[0] === '#' ? [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)) : h.match(/\d+/g).map(Number); const A = p(a), B = p(b); return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * t))})`; }
let palKey = '', palNow;
function skyAt(progress) {
  const q = Math.round(Math.min(0.9999, Math.max(0, progress)) * 48) / 48 * 3, i = Math.min(2, Math.floor(q));
  if (palKey !== q) { palKey = q; palNow = SKIES[i].map((c, n) => mix(c, SKIES[i + 1][n], q - i)); }
  return palNow;
}
let sky = { key: '' };
// everything in the sky that only changes with the time of day
function paintSky([top, mid, low, far], base) {
  const strip = makeCanvas(4, Math.max(1, VH)), c = strip.getContext('2d');
  const bands = [[-999, mix(top, far, 0.3)], [-300, mix(top, far, 0.14)], [-215, top], [-140, mix(top, mid, 0.5)], [-105, mid], [-78, mix(mid, low, 0.5)], [-50, low]];
  bands.forEach(([from, color], i) => {
    const y0 = base + from, soft = i > 3 ? 14 : 24;
    if (i) for (let y = Math.max(0, y0 - soft); y < Math.min(VH, y0); y++) for (let x = 0; x < 4; x++) if (dither(x, y, (y - y0 + soft) / soft)) rect(c, color, x, y, 1, 1);
    rect(c, color, 0, Math.max(0, y0), 4, VH);
  });
  const colors = [mix(low, '#ffffff', 0.45), mix(mid, low, 0.75), mix(mid, top, 0.4)];
  return { pattern: ctx.createPattern(strip, 'repeat-x'), clouds: cloudParts.map(p => tint(p, colors)) };
}
function backdrop(progress, scroll, oy) {
  if (Polder.land(progress, scroll, oy)) return;
  const pal = skyAt(progress), [, , low, far, near] = pal, base = oy + GROUND * T, t = reducedMotion ? 0 : Game.time;
  const key = [palKey, VW, VH, base].join();
  if (sky.key !== key) sky = { key, ...paintSky(pal, base) };
  ctx.fillStyle = sky.pattern; ctx.fillRect(0, 0, VW, VH);
  if (progress > 0.55) {
    ctx.fillStyle = '#fff4d6'; const up = Math.round(soar), high = Math.max(60, base - up - 80), n = Math.min(1, (progress - 0.55) * 3) * VW * high / 800;
    for (let i = 1; i < n; i++) {
      const x = Math.floor(Math.abs(Math.sin(i * 12.9898) * 43758.5) % 1 * VW), y = (Math.floor(Math.abs(Math.sin(i * 78.233) * 12543.1) % 1 * high) + up) % high, blink = (t >> 5) + i;
      if (blink % 9 === 0) continue;
      ctx.fillRect(x, y, 1, 1); if (i % 11 === 0 && blink % 4) { ctx.fillRect(x - 1, y, 3, 1); ctx.fillRect(x, y - 1, 1, 3); }
    }
  }
  // the sun goes down as you get closer, the moon comes up
  const r = 30, sx = Math.round(VW * 0.7), sy = Math.round(base - 128 + progress * 190);
  if (sy < base + 40) {
    ctx.globalAlpha = 0.4; ctx.drawImage(sprites.sunGlow, sx - 52, sy - 52); ctx.globalAlpha = 1;
    const late = Math.min(1, progress * 2);
    for (let j = -r + 1; j < r; j++) { if (j > 4 && j % 7 < 1 + (j > 12) + (j > 20)) continue; const w = Math.round(Math.sqrt(r * r - j * j)); rect(ctx, mix(j < -8 ? '#fffbe0' : j < 10 ? '#fff1b8' : '#ffe08a', j < -8 ? '#ffd76a' : j < 10 ? '#ffb347' : '#ff8a4a', late), sx - w, sy + j, w * 2, 1); }
  }
  if (progress > 0.7) ctx.drawImage(sprites.moon, Math.round(VW * 0.2), Math.max(6, Math.round(base - 196)) + Math.round(Math.max(0, 0.9 - progress) * 500));
  // block shapes drifting down behind the clouds
  ctx.globalAlpha = 0.5; ctx.fillStyle = far;
  const shapes = [[0, 0, 1, 0, 2, 0, 1, 1], [0, 0, 0, 1, 1, 1, 2, 1], [0, 0, 1, 0, 0, 1, 1, 1], [0, 0, 1, 0, 1, 1, 2, 1], [0, 0, 0, 1, 0, 2, 0, 3]];
  for (let i = 0; i < 7; i++) {
    const s = shapes[i % 5], x = ((i * 71 - Math.round(scroll * 0.08)) % 460 + 460) % 460 - 30, y = Math.floor((t * 0.18 + i * 67) / 9 % 34) * 9 - 60 + base - 230;
    for (let k = 0; k < 8; k += 2) { const a = x + s[k] * 9, b = y + s[k + 1] * 9; ctx.fillRect(a, b, 8, 8); ctx.fillRect(a + 1, b + 6, 6, 1); ctx.fillRect(a + 6, b + 1, 1, 5); }
  }
  ctx.globalAlpha = 1;
  const wide = Math.max(VW, 260) + 80;
  for (let i = 0; i < 9; i++) {
    const cloud = sky.clouds[[0, 2, 1][i % 3]], depth = 0.05 + i % 3 * 0.03, x = ((Math.floor(i * 97 + t * (0.02 + i % 3 * 0.015) - scroll * depth) % wide) + wide) % wide - 70;
    ctx.drawImage(cloud, x, base - 118 - (i * 53) % 74 - (i > 4 ? 90 + (i - 5) * 42 : 0));
  }
  skyline.forEach((layer, n) => {
    const off = Math.floor(scroll * (n ? 0.35 : 0.18)) % layer.W, y = base - layer.H, art = layer.get(n ? near : far, low), lit = Math.min(0.42, (progress - 0.35) * 0.8);
    for (let x = -off; x < VW; x += layer.W) {
      ctx.drawImage(art, x, y);
      if (lit > 0) for (const [wx, wy, rank] of layer.windows) if (rank < lit && x + wx > -4 && x + wx < VW) { rect(ctx, n ? '#ffd23f' : '#f0a040', x + wx, y + wy, 3, 5); if (n) rect(ctx, '#fff0a8', x + wx, y + wy, 3, 2); }
    }
  });
  rect(ctx, near, 0, base, VW, VH);
}
const bulbs = ['#ffd23f', '#ff6fa3', '#58d0e0', '#ffffff'], halos = bulbs.map(b => haloSprite(6, b));
function lights(from, to, y, scroll) {
  for (let x = from; x < to; x += 2) {
    const sag = Math.sin((x % 80) / 80 * Math.PI) * 12, px = Math.round(x - scroll), py = Math.round(y + sag);
    if (px < -10 || px > VW + 10) continue;
    rect(ctx, '#24102f', px, py, 2, 1);
    if (x % 16 === 0) {
      const k = (x / 16 + (reducedMotion ? 0 : Game.time >> 5)) % 4;
      ctx.drawImage(halos[k], px - 5, py - 2); rect(ctx, '#24102f', px, py + 1, 2, 1); rect(ctx, bulbs[k], px - 1, py + 2, 4, 3); rect(ctx, bulbs[k], px, py + 5, 2, 1); rect(ctx, '#ffffff', px, py + 2, 1, 2);
    }
  }
}
function person(...who) { Polder.cast(() => drawPerson(...who)); }
function drawPerson(look, frame, x, y, flip) {
  const s = heroSprite(look, frame); // 32 x 40, x is the middle and y the feet
  ctx.save(); ctx.translate(Math.round(x) - 16, Math.round(y) - 40);
  if (flip) { ctx.translate(32, 0); ctx.scale(-1, 1); }
  ctx.drawImage(s, 0, 0); ctx.restore();
}
function shadowText(text, x, y, color, size) { pixelText(ctx, text, x + size, y + size, '#24102f', size); pixelText(ctx, text, x, y, color, size); }

const DIGITS = { 2: ['1111', '0011', '0011', '1111', '1100', '1100', '1111'], 7: ['1111', '1111', '0011', '0011', '0110', '0110', '0110'] };
const bigCake = (() => { // the 27 on the title screen: chocolate cake, chocolate icing, cream. No fruit, not even strawberry
  const u = 11, cv = makeCanvas(u * 9 + 2, u * 7 + 2), c = cv.getContext('2d');
  [...String(PARTY.age)].forEach((d, n) => {
    const g = DIGITS[d] || DIGITS[2], ox = 1 + n * u * 5, on = (i, j) => g[j]?.[i] === '1';
    for (let j = 0; j < 7; j++) for (let i = 0; i < 4; i++) if (on(i, j)) rect(c, '#24102f', ox + i * u - 1, j * u, u + 2, u + 2);
    for (let j = 0; j < 7; j++) for (let i = 0; i < 4; i++) if (on(i, j)) {
      const x = ox + i * u, y = 1 + j * u;
      rect(c, '#8f5230', x, y, u, u); rect(c, '#fff0d0', x, y + 5, u, 2); rect(c, '#e3c48f', x, y + 7, u, 1); rect(c, '#6b3a21', x, y + 10, u, 1);
      for (const [a, b] of [[2, 2], [6, 3], [8, 9], [4, 9]]) rect(c, '#6b3a21', x + a, y + b, 1, 1);
      if (!on(i - 1, j)) rect(c, '#b87647', x, y, 1, u); if (!on(i + 1, j)) { rect(c, '#6b3a21', x + u - 2, y, 2, u); rect(c, '#e3c48f', x + u - 2, y + 5, 2, 2); }
      if (!on(i, j - 1)) {
        rect(c, '#54291b', x, y, u, 5); rect(c, '#a0654a', x, y, u, 1);
        for (const [a, w, h] of [[0, 3, 2 + i % 2 * 3], [4, 3, 4 - i % 2 * 2], [8, 3, 1 + (i + j) % 3]]) { rect(c, '#54291b', x + a, y + 5, w, h); rect(c, '#36170f', x + a, y + 5 + h, w, 1); rect(c, '#a0654a', x + a, y + 3, 1, h); }
        rect(c, '#ffffff', x + 1, y + 2, 2, 1); rect(c, '#58d0e0', x + 5, y + 3, 2, 1); rect(c, '#ffd23f', x + 8, y + 2, 1, 2);
      }
    }
  });
  return cv;
})();
function flame(x, y, i) { const f = reducedMotion ? 0 : (Game.time + i * 9) >> 3 & 1; rect(ctx, '#f08a24', x - f, y - 4, 2 + f, 4); rect(ctx, '#ffd23f', x, y - 5 + f, 1, 4); rect(ctx, '#ffd23f', x - f, y - 3, 2, 2); rect(ctx, '#ffffff', x, y - 2, 1, 1); }
const star = (x, y, r) => { rect(ctx, '#ffffff', x - r, y, r * 2 + 1, 1); rect(ctx, '#ffffff', x, y - r, 1, r * 2 + 1); }; // a twinkle

function drawWorld(oy) {
  const c = camPx(), t = Game.time, still = reducedMotion;
  if (Secrets.under) return Secrets.drawCave(c, oy);
  backdrop(Math.min(1, cam / (END_W * T - VW)), cam, oy);
  lights(128 * T, 177 * T, oy + 34, c);
  ctx.drawImage(levelArt, -c, oy);
  // a panel can push the scene up past the end of the soil: repeat the last rows below it
  for (let y = oy + levelArt.height; y < VH; y += 16) ctx.drawImage(levelArt, c, levelArt.height - 16, VW, 16, 0, y, VW, 16);
  Fun.drawFloor(c, oy);
  if (!Game.hasScroll) {
    // two hops and a rest, in a ring of light, with an arrow pointing at it: grab me
    const [x, y] = LEVEL.scroll, hop = still ? 0 : t % 100, up = hop < 28 ? Math.sin(hop / 28 * Math.PI) * 10 : hop < 46 ? Math.sin((hop - 28) / 18 * Math.PI) * 4 : 0;
    const nx = x * T - c - 6, ny = oy + y * T + 3 - Math.round(up), mx = nx + 14, my = oy + y * T + 9, beat = still ? 0 : t >> 4 & 1;
    ctx.drawImage(sprites.glow, mx - 26, my - 26);
    for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6 + (still ? 0 : t / 90), far = i % 2 ? 22 : 25; rect(ctx, i % 2 ? '#ffffff' : '#ffd23f', Math.round(mx + Math.cos(a) * far) - 1, Math.round(my + Math.sin(a) * far) - 1, 2, 2); }
    ctx.drawImage(sprites.scroll, nx, ny);
    if (VH > 260) ['ooooooooo', 'oYYYYYYYo', '.oYYYYYo', '..oYYYo', '...oYo', '....o'].forEach((row, j) => [...row].forEach((k, i) => { if (k !== '.') rect(ctx, PAL[k], mx - 4 + i, oy + y * T - 24 + beat * 2 + j, 1, 1); }));
    [[-4, 0], [30, -2], [31, 11], [-3, 13]].forEach(([a, b], i) => { const k = still ? 1 : (t >> 3) + i * 2 & 7; if (k < 3) star(nx + a, ny + b, [1, 2, 1][k]); });
  }
  drawBooth(BOOTH_X * T - c, oy + GROUND * T);
  LEVEL.hearts.forEach(([x, y], i) => { // a slow heartbeat of sparkles
    if (Game.takenHearts.has(i)) return;
    const hx = x * T - c + 3, hy = oy + y * T + 4 + (still ? 0 : Math.round(Math.sin(t / 12 + i)));
    ctx.drawImage(sprites.heart, hx, hy); if (!still && t % 90 < 16) star(hx + 9, hy + 1, t % 90 >> 3 & 1 ? 2 : 1);
  });
  for (const p of pellets) if (p.x > c - 4 && p.x < c + VW) { // pearls, with a glint running along the row
    const x = p.x - c, y = oy + p.y, glint = !still && ((t >> 2) - (p.x >> 3)) % 28 === 0;
    rect(ctx, '#24102f', x - 1, y - 2, 3, 5); rect(ctx, '#24102f', x - 2, y - 1, 5, 3); rect(ctx, '#fff8ea', x - 1, y - 1, 3, 3); rect(ctx, '#ffb9a0', x + 1, y, 1, 2); rect(ctx, '#ffb9a0', x, y + 1, 1, 1);
    if (glint) star(x, y, 2);
  }
  LEVEL.candles.forEach(([x, y], i) => {
    if (Game.taken.has(i) || x * T < c - 24 || x * T > c + VW + 8) return;
    const bob = still ? 0 : Math.round(Math.sin(t / 16 + i)), px = x * T - c + 4, py = oy + y * T - 1 + bob;
    ctx.drawImage(sprites.warm, px - 7, py - 8);
    ctx.drawImage(sprites.candle[still ? 0 : (t >> 3) + i & 1], px, py);
  });
  Secrets.draw(c, oy);
  Polder.draw(c, oy);
  Polder.cast(() => { for (const k of mobs) {
    if (k.dead > 24) continue;
    const x = Math.round(k.x) - c, beat = t >> 3 & 1;
    if (k.bomb) Secrets.drawBomber(k, x, Math.round(oy + k.y)); else ctx.drawImage(k.dead ? sprites.fruit[k.fruit].flat : sprites.fruit[k.fruit].walk[beat], x, Math.round(oy + k.y));
  } });
  Fun.drawThings(c, oy);
}
function centered(text, x, y, color) { pixelText(ctx, text, Math.round(x - textWidth(text) / 2), y, color); }
// up to two lines of whole words, as many as fit the width
// the camera in whole pixels, rounded together with the player so the two never jitter
const camPx = () => Math.round(P.x) - Math.round(P.x - cam);
function signLines(text, width) {
  const lines = [''];
  for (const word of Emojis.tidy(text).normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim().split(/\s+/)) {
    const joined = (lines.at(-1) + ' ' + word).trim();
    if (textWidth(joined) <= width || !lines.at(-1)) lines[lines.length - 1] = joined; else lines.push(word);
  }
  return lines.slice(0, 2).map(l => { while (textWidth(l) > width) l = Emojis.split(l).slice(0, -1).join(''); return l; });
}
// a line with an emoji is taller than one with only letters
const lineHeights = lines => lines.map(l => Emojis.split(l).some(ch => Emojis.art.has(ch)) ? 11 : 5);
const textHeight = lines => { const hs = lineHeights(lines), tall = hs.filter(h => h > 5).length; return hs.reduce((a, b) => a + b, 0) + (hs.length - 1) * (3 - tall); };
function board(x, y, w, h, lines) {
  rect(ctx, '#24102f', x, y, w, h); rect(ctx, '#ffd23f', x + 1, y + 1, w - 2, h - 2); rect(ctx, '#fff0a8', x + 1, y + 1, w - 2, 1); rect(ctx, '#d98f1c', x + 1, y + h - 2, w - 2, 1);
  const hs = lineHeights(lines), gap = 3 - hs.filter(t => t > 5).length;
  let top = Math.round(y + (h - textHeight(lines)) / 2);
  lines.forEach((l, i) => { centered(l, x + w / 2, top + (hs[i] - 5) / 2, '#24102f'); top += hs[i] + gap; });
}
function drawBooth(x, y) {
  if (x > VW + 30 || x < -90) return;
  const R = (...a) => rect(ctx, ...a), busy = Game.mode === 'booth', INK = '#24102f', beat = reducedMotion ? 0 : Game.time >> 4;
  R(INK, x - 2, y - 54, 52, 54); R('#1f9e8f', x - 1, y - 53, 50, 53); R('#52c9a0', x - 1, y - 53, 2, 53); R('#17796e', x + 45, y - 53, 4, 53); R('#17796e', x + 5, y - 41, 2, 41);
  for (const a of [2, 43]) for (let j = 0; j < 3; j++) { R('#ffd23f', x + a, y - 34 + j * 12, 2, 4); R('#ffd23f', x + a - 1, y - 33 + j * 12, 4, 2); } // stars on the posts
  R(INK, x + 7, y - 42, 34, 42); R('#4a2560', x + 8, y - 41, 32, 41); R('#38194a', x + 8, y - 8, 32, 8); for (let i = 0; i < 32; i += 2) R('#38194a', x + 8 + i, y - 9, 1, 1);
  R('#c98a4b', x + 17, y - 37, 14, 28); R('#f0b878', x + 17, y - 37, 14, 1); R('#58d0e0', x + 18, y - 36, 12, 26); R('#a8ecf0', x + 18, y - 36, 12, 6); for (let k = 0; k < 9; k++) R('#ffffff', x + 27 - k, y - 34 + k * 2, 2, 2); R(INK, x + 17, y - 9, 14, 1);
  const sway = busy && !reducedMotion ? Game.time >> 3 & 1 : 0;
  for (let i = 0; i < (busy ? 8 : 2); i++) for (const cx of busy ? [x + 8 + i * 4] : [x + 8 + i * 4, x + 36 - i * 4]) { const h = busy ? 34 + (i + sway) % 2 : 38 + i % 2; R('#e5344e', cx, y - 40, 4, h); R('#ff8a94', cx + 1, y - 40, 1, h); R('#a81c3c', cx + 3, y - 40, 1, h); R('#ffd23f', cx, y - 41 + h, 4, 1); }
  if (!busy) for (const a of [8, 34]) R('#ffd23f', x + a, y - 18, 6, 2);
  if (busy) { R('#5b2b3a', x + 19, y - 3, 4, 3); R('#5b2b3a', x + 26, y - 3, 4, 3); }
  R(INK, x - 4, y - 50, 56, 10); for (let i = 0; i < 9; i++) { const k = i % 2; R(k ? '#ffffff' : '#ff6f6b', x - 3 + i * 6, y - 49, 6, 8); R(k ? '#d9cfe6' : '#c4405a', x - 3 + i * 6, y - 43, 6, 2); R('#ffffff', x - 3 + i * 6, y - 49, 6, 1); }
  for (const a of [5, 40]) { R(INK, x + a, y - 60, 4, 10); R('#c98a4b', x + a + 1, y - 60, 2, 9); }
  const sign = Game.sign.trim() ? signLines(Game.sign, 78) : ['DRESSING', 'ROOM'], up = Math.max(0, textHeight(sign) - 17); // up: two lines with emojis need a taller sign
  R(INK, x - 23, y - 86 - up, 94, 31 + up); R('#e5344e', x - 22, y - 85 - up, 92, 29 + up); R('#ff8a94', x - 22, y - 85 - up, 92, 1); R('#a81c3c', x - 22, y - 57, 92, 1);
  const bulb = (a, b, i) => R((i + beat) % 2 ? '#ffffff' : '#ffd23f', x + a, y + b, 2, 2); // chasing lights
  for (let i = 0; i < 12; i++) { bulb(-21 + i * 8, -84 - up, i); bulb(-21 + i * 8, -59, i + 1); }
  for (let j = 1; j < 3; j++) { const at = -84 - up + Math.round(j * (25 + up) / 3); bulb(-21, at, j); bulb(67, at, j + 1); }
  board(x - 18, y - 81 - up, 84, 21 + up, sign);
}
const floors = {}; // the dance floor, one picture per colour of the beat
function danceFloor(phase, base, mid) {
  const key = [VW, VH, base].join();
  if (floors.key !== key) { for (const k in floors) delete floors[k]; floors.key = key; }
  if (floors[phase]) return floors[phase];
  const h = Math.max(1, VH - base), cv = makeCanvas(VW, h), c = cv.getContext('2d'), colors = ['#e5344e', '#ffd23f', '#1f9e8f', '#ff6fa3', '#7a3fc0'];
  rect(c, '#24102f', 0, 0, VW, h);
  for (let j = 0, y = 2; y < h; j++) { // rows get taller and tiles wider towards you
    const tall = 6 + j * 2;
    for (let k = 0; k < tall && y + k < h; k++) { const w = 20 + (y + k) * 0.22; for (let i = -Math.ceil(mid / w) - 1; i <= mid / w + 1; i++) { const a = Math.round(mid + (i - 0.5) * w), color = colors[(((i + j * 2 + phase) % 5) + 5) % 5]; rect(c, k === 0 ? mix(color, '#ffffff', 0.5) : k > tall - 3 ? mix(color, '#24102f', 0.35) : color, a, y + k, Math.round(mid + (i + 0.5) * w) - a - 1, 1); } }
    y += tall + 1;
  }
  return floors[phase] = cv;
}
const discoBall = toSprite(Array.from({ length: 29 }, (_, y) => Array.from({ length: 29 }, (_, x) => { const d = Math.hypot(x - 14, y - 14); return d > 14.4 ? '.' : d > 13.3 ? 'o' : x % 4 === 2 || y % 4 === 2 ? 'D' : 'WSCMSWVS'[((x >> 2) * 3 + (y >> 2) * 5) % 8 + 0]; }).join('')), 29, 29);
// Their own character jumps out of the cake: first the cake shakes, then up through the top and down next to it.
// Game.pop counts the ticks, POP is when what happens
const POP = { out: 70, land: 130, done: 260 };
function popOut(mid, base, gap) {
  if (Game.pop === null) return null;
  const t = Game.time - Game.pop;
  if (t < POP.out) return { x: mid, y: base - 22, shake: t > 16 && t >> 2 & 1 ? 1 : 0 };
  if (t >= POP.land) return null;
  const u = (t - POP.out) / (POP.land - POP.out), high = Math.min(92, base - 40);
  return { x: mid + gap * u, y: base - 22 * (1 - u) - 4 * high * u * (1 - u), shake: 0, front: u > 0.22 };
}
// without the panel there's room to see it all. After the landing the view goes up to where the panel comes in
function partyLift() {
  if (Game.pop === null || Game.mode !== 'party') return Game.lift;
  const low = Math.min(Game.lift, Math.round(VH * 0.3)), u = Math.max(0, Math.min(1, (Game.time - Game.pop - POP.done + 30) / 28));
  return Math.round(low + (Game.lift - low) * u * u * (3 - 2 * u));
}
function crumbs(mid, base) { // what flies off the cake when they come out
  const t = Game.time - Game.pop - POP.out;
  if (Game.pop === null || t < 0 || t > 90) return;
  for (let i = 0; i < 44; i++) rect(ctx, i % 3 ? bulbs[i % 4] : ['#54291b', '#b87647', '#fff0d0'][i % 9 / 3], Math.round(mid + (i * 17 % 60 - 30) + Math.cos(i * 2.4) * t * (0.5 + i % 5 * 0.25)), Math.round(base - 60 - t * (1.6 + i % 6 * 0.4) + t * t * 0.045), i % 3 ? 3 : 2, 2);
}
// The host's home screen: everyone who said yes dances along (Game.crowd, one look for each). First next to the cake, then on
// a stage behind it. When that stage would need a second step, the cake makes room and the host dances in the middle of the front row
const STAGE = { up: 38, wide: 21, tight: 19 }; // how high the stage behind the cake is, and how much room one dancer gets
const dancers = () => Game.me ? [Game.costume.startsWith('me') ? Game.costume : Game.me, ...Game.crowd] : Game.crowd;
function crowdPlan() {
  const mid = Math.round(VW / 2), gap = Math.min(78, mid - 20), n = dancers().length, head = 42; // head: someone with a hat, in the middle of a hop
  const fits = wide => Math.floor((Math.min(VW, 330) - 22) / wide) + 1, most = Math.floor((mid - 12 - gap) / STAGE.wide) + 1;
  // on a phone about three scores stay in view under it: that's the 244
  const room = Math.floor(Math.min(VH * 0.42, VW >= 320 ? VH : VH - 244)), spots = [], steps = [];
  const row = (size, y, wide) => { steps.push({ y, w: size * wide + 14 }); for (let i = 0; i < size; i++) spots.push({ row: steps.length, x: Math.round(mid + (i - (size - 1) / 2) * wide), y }); };
  // right of the cake first, that's the free spot, then outwards on both sides
  const beside = (count, first, wide) => { for (let k = first; k < first + count; k++) spots.push({ row: 0, x: mid + (k % 2 ? 1 : -1) * (first === 2 ? (k >> 1) * wide : gap + (k >> 1) * wide), y: 0 }); };
  let side = Math.min(3, most);
  while (side < most && n - side * 2 + 1 > fits(STAGE.wide) && STAGE.up + head + 22 > room) side++;
  const front = Math.min(n, side * 2 - 1);
  if (n - front <= fits(STAGE.wide)) {
    beside(front, 1, STAGE.wide); if (n > front) row(n - front, STAGE.up, STAGE.wide);
    return { spots, steps, cake: true, extra: n > front ? STAGE.up + head - 64 : 0 }; // extra: how much higher the title hangs
  }
  // no cake: even rows, as few as possible. The front one is odd, with the host in the middle
  const rowsAt = wide => Math.ceil((n + 1) / fits(wide)), wide = rowsAt(STAGE.tight) < rowsAt(STAGE.wide) ? STAGE.tight : STAGE.wide, per = fits(wide), odd = v => v - (v % 2 ? 0 : 1);
  let rows = rowsAt(wide), first = odd(Math.min(per, Math.ceil((n + 1) / rows) + 1));
  if (n + 1 - first > per * (rows - 1)) rows++;
  const step = Math.max(11, Math.min(VH < 400 ? 22 : 28, Math.floor((room - head) / (rows - 1))));
  beside(first - 1, 2, wide);
  for (let r = 1, left = n + 1 - first; r < rows; r++) { const size = Math.ceil(left / (rows - r)); left -= size; row(size, r * step, wide); }
  return { spots, steps, cake: false, extra: Math.max(0, (rows - 1) * step + head - 64) };
}
function drawStage({ y, w }, r, base, mid, beat) {
  const x = Math.round(mid - w / 2), top = base - y;
  rect(ctx, '#24102f', x - 1, top - 1, w + 2, y + 1); rect(ctx, r % 2 ? '#38194a' : '#4a2560', x, top, w, y);
  for (let i = 0; i < w; i += 7) { rect(ctx, ['#e5344e', '#ffd23f', '#1f9e8f', '#ff6fa3', '#7a3fc0'][(i / 7 + r * 2 + beat) % 5], x + i, top, Math.min(7, w - i), 3); }
  rect(ctx, '#24102f', x, top + 3, w, 1);
  for (let i = 4; i < w - 3; i += 8) rect(ctx, (i >> 3) + beat & 1 ? '#fff0a8' : '#d98f1c', x + i, top + 7, 2, 2); // bulbs
}
function drawParty(oy) {
  const base = oy + GROUND * T, mid = Math.round(VW / 2), t = Game.time, still = reducedMotion;
  backdrop(1, 900, oy);
  ctx.drawImage(danceFloor(still ? 0 : (t >> 5) % 5, base, mid), 0, base);
  const by = Math.max(4, base - 196);
  for (let i = 0; i < 26; i++) { const a = i * 2.4 + (still ? 0 : t / 140), far = 30 + (i * 37) % 90; rect(ctx, bulbs[i % 4], Math.round(mid + Math.cos(a) * far), Math.round(by + 14 + Math.sin(a) * far * 0.7), 3, 2); } // spots of light
  const crowd = Game.crowd.length && Game.pop === null ? crowdPlan() : null, cast = crowd ? dancers() : [], cake = !crowd || crowd.cake;
  if (by + 34 < base - 90 - (crowd?.extra || 0)) { // no room on a phone: the title hangs there
    rect(ctx, '#24102f', mid - 1, 0, 2, by + 1); ctx.drawImage(discoBall, mid - 15, by);
    if (still || t >> 4 & 1) star(mid - 6, by + 8, 3); else star(mid + 5, by + 5, 2);
  }
  lights(0, VW + 80, base - 142, 0); lights(40, VW + 80, base - 122, 0);
  const gap = Math.min(78, mid - 20), pop = Game.me ? popOut(mid, base, gap) : null;
  if (pop && !pop.front) person(Game.me, 'jump', pop.x, pop.y); // still behind the cake
  const hop = n => reducedMotion ? 0 : Math.abs(Math.sin(t / 11 + n)) * 7;
  const moves = ['wave1', 'wave2', 'wave1', 'wave2', 'walk0', 'walk1', 'walk2', 'walk3'];
  const dancer = ({ x, y }, i) => { // on the same beat, but not all with the same move
    const look = cast[i], feet = base - y - hop(i * 0.8) * (y ? 0.5 : 1);
    if (look) return person(look, still ? 'wave' + (1 + i % 2) : moves[((t >> 4) + i * 3) % 8], x, feet, still ? i & 1 : (t >> 7) + i & 1);
    const k = bulbs[i % 4]; paint(ctx, PAWN, x - 6, Math.round(feet) - 14, { ...PAL, X: k, x: mix(k, '#24102f', 0.35), l: mix(k, '#ffffff', 0.45) }); // no character drawn yet
  };
  if (crowd) for (let r = crowd.steps.length; r > 0; r--) { drawStage(crowd.steps[r - 1], r, base, mid, still ? 0 : t >> 5); crowd.spots.forEach((s, i) => { if (s.row === r) dancer(s, i); }); }
  if (cake) {
  // cake: one lit candle for every candle you picked up
  const cw = 92, cx = mid - cw / 2 + (pop ? pop.shake : 0), sunk = Game.pop === null ? 25 : Math.round(25 * Math.max(0, Math.min(1, (t - Game.pop - POP.done + 45) / 12)) ** 2); // the big cake is for jumping out of. After that the bottom layer sinks away
  rect(ctx, '#24102f', cx - 14, base - 7, cw + 28, 5); rect(ctx, '#ffffff', cx - 13, base - 6, cw + 26, 1); rect(ctx, '#c9d3dc', cx - 13, base - 5, cw + 26, 2); rect(ctx, '#24102f', cx + 20, base - 3, cw - 40, 3); rect(ctx, '#7f8b99', cx + 21, base - 3, cw - 42, 3);
  for (const [dx, w, y, h] of [[-6, cw + 12, 32, 26], [0, cw, 56, 25]].slice(sunk === 25 ? 1 : 0)) {
    const x = cx + dx, top = base - y + sunk; if (dx) { ctx.save(); ctx.beginPath(); ctx.rect(x - 1, 0, w + 2, base - 6); ctx.clip(); }
    rect(ctx, '#24102f', x - 1, top - 1, w + 2, h + 1); rect(ctx, '#8f5230', x, top, w, h); rect(ctx, '#b87647', x, top, 2, h); rect(ctx, '#6b3a21', x + w - 5, top, 5, h);
    for (let i = 4; i < w - 6; i += 7) rect(ctx, '#6b3a21', x + i, top + 14 + i % 3 * 4, 1, 1);
    rect(ctx, '#fff0d0', x, top + 17, w, 3); rect(ctx, '#e3c48f', x, top + 20, w, 1); rect(ctx, '#54291b', x, top + 16, w, 1);
    rect(ctx, '#54291b', x, top, w, 8); rect(ctx, '#a0654a', x, top, w, 2);
    for (let i = 0; i < w - 4; i += 8) { const d = 2 + (i * 5 + dx) % 5; rect(ctx, '#54291b', x + i, top + 8, 5, d); rect(ctx, '#36170f', x + i, top + 8 + d, 5, 1); rect(ctx, '#36170f', x + i + 5, top + 7, 3, 1); rect(ctx, '#a0654a', x + i + 1, top + 5, 1, d + 1); rect(ctx, bulbs[(i >> 3) % 4], x + i + 3, top + 3 + i % 3, 2, 1); }
    if (dx) ctx.restore();
  }
  ctx.globalAlpha = 0.6; for (let i = 0; i < Math.min(27, Game.candles); i += 4) ctx.drawImage(sprites.warm, cx - 3 + i * 3, base - 82 + sunk); ctx.globalAlpha = 1;
  for (let i = 0; i < 27; i++) {
    const x = cx + 7 + i * 3, h = 8 + i % 2 * 4;
    rect(ctx, i % 2 ? '#58d0e0' : '#ffffff', x, base - 57 + sunk - h, 2, h); rect(ctx, i % 2 ? '#ffffff' : '#ff6fa3', x, base - 54 + sunk - h, 2, 1); rect(ctx, i % 2 ? '#ffffff' : '#ff6fa3', x, base - 60 + sunk, 2, 1);
    if (i < Game.candles) flame(x, base - 57 + sunk - h, i);
  }
  }
  const step = reducedMotion ? 'wave1' : moves[(t >> 4) % 8], turn = t >> 7 & 1 && !reducedMotion, own = Game.costume.startsWith('me');
  person(Game.me && own ? 'boy bald duck' : Game.costume, step, cake ? mid - gap : mid, base - hop(0), turn);
  if (crowd) crowd.spots.forEach((s, i) => { if (!s.row) dancer(s, i); });
  // the guest's name on a sign, on the other side of the cake. High enough for their own character to dance under it
  if (!crowd) {
  const sx = mid + gap - (Game.me ? 1 : 4), up = Game.me ? 17 : 0;
  rect(ctx, '#24102f', sx - 1, base - 22 - up, 4, 22 + up); rect(ctx, '#c98a4b', sx, base - 22 - up, 1, 22 + up); rect(ctx, '#9a5a2c', sx + 1, base - 22 - up, 1, 22 + up);
  const label = Game.guestName ? signLines(Game.guestName, 40) : ['PARTY'], bw = Math.max(26, ...label.map(l => textWidth(l) + 8));
  board(Math.round(Math.min(sx + 1 - bw / 2, VW - bw - 2)), base - 40 - up - (up && textHeight(label) - textHeight(['A'])), bw, 12 + textHeight(label), label);
  if (VW > 280) for (const [i, d] of [-122, 118, -152, 148].entries()) { const k = ['#e5344e', '#ffd23f', '#58d0e0', '#3fae5a'][i]; paint(ctx, PAWN, mid + d - 6, Math.round(base - 14 - hop(i)), { ...PAL, X: k, x: mix(k, '#24102f', 0.35), l: mix(k, '#ffffff', 0.45) }); }
  }
  if (pop?.front) person(Game.me, 'jump', pop.x, pop.y);
  else if (Game.me && !pop && !crowd) person(own ? Game.costume : Game.me, step, mid + gap, base - hop(0), !turn); // the same steps as the Birthday Boy, mirrored
  crumbs(mid, base);
  if (!reducedMotion) for (let i = 0; i < 70; i++) { const turn = (t >> 3) + i & 1; rect(ctx, bulbs[i % 4], Math.round((i * 61 + Math.sin(t / 30 + i) * 8) % VW), Math.round((i * 37 + t * (0.4 + i % 5 * 0.12)) % VH), turn ? 3 : 1, turn ? 1 : 3); }
}
function draw() {
  // Game.lift: how much of the bottom a panel covers, so the cast stays in view
  const oy = VH - ROWS * T - Math.max(partyLift(), Math.min(34, Math.max(0, Math.floor((VH - ROWS * T) / 2)))) + Math.round(soar); // soar: the view goes up with the duck
  Game.oy = oy;
  if (Game.mode === 'party') return drawParty(oy);
  if (Game.mode === 'title') cam = 0;
  drawWorld(oy);
  if (Game.mode === 'title') {
    const x = Math.round((VW - bigCake.width) / 2), y = Math.max(14, Math.round((oy + GROUND * T - 28 - bigCake.height) / 2) + 6);
    for (const [i, dx] of [5, 16, 27, 38, 60, 71, 82, 93].entries()) { rect(ctx, '#24102f', x + dx - 1, y - 11, 4, 12); rect(ctx, i % 2 ? '#ffffff' : '#58d0e0', x + dx, y - 10, 2, 11); for (let k = i % 3; k < 10; k += 3) rect(ctx, i % 2 ? '#ff6fa3' : '#ffffff', x + dx, y - 10 + k, 2, 1); ctx.drawImage(sprites.warm, x + dx - 10, y - 25); flame(x + dx, y - 11, i); }
    ctx.drawImage(bigCake, x, y);
    person('', reducedMotion ? 'wave1' : ['wave1', 'wave2'][Game.time >> 4 & 1], VW / 2, oy + GROUND * T);
    return;
  }
  if (Game.mode === 'scroll') ctx.drawImage(sprites.loose, Math.round(P.x + 5 - cam) - 14, Math.round(oy + P.y) - 22);
  if (Game.mode !== 'booth' && Game.mode !== 'door' && Game.mode !== 'over' && !(P.hurt >> 2 & 1)) {
    const pose = Game.mode === 'scroll' || P.climb || Secrets.rise ? 'jump' : P.slide ? 'fall'
      : !P.ground ? (P.vy < 0.5 ? 'jump' : 'fall')
      : Math.abs(P.vx) > 0.3 ? 'walk' + (Math.floor(P.x / 9) % 4 + 4) % 4
      : P.land ? 'land' : Game.time >> 5 & 1 ? 'breathe' : 'idle';
    if (Secrets.ride && Game.mode === 'play') Secrets.drawRide(Math.round(P.x) + 5 - camPx(), oy + Math.round(P.y) + P.h);
    else person(Game.costume, pose, Math.round(P.x) + 5 - camPx(), oy + Math.round(P.y) + P.h, P.climb || Secrets.rise ? (P.climb || Secrets.rise) >> 3 & 1 : P.dir < 0); // hand over hand on the ladder
  }
  Secrets.drawFront(camPx(), oy);
  floats = floats.filter(f => f.life-- > 0);
  for (const f of floats) { const x = Math.round(f.x - cam - 6), y = Math.round(oy + f.y - 14 + f.life / 4); for (const [a, b] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) pixelText(ctx, f.text, x + a, y + b, '#24102f'); pixelText(ctx, f.text, x, y, f.text !== '100' ? '#ffd23f' : '#ffffff'); }
  for (const b of bits) rect(ctx, b.c, Math.round(b.x - cam), Math.round(oy + b.y), 2, 2);
}

let last = 0, acc = 0;
function loop(now) {
  requestAnimationFrame(loop); // first, so one bad frame never stops the game
  acc = Math.min(acc + now - last, 80); last = now;
  if (!Game.paused) while (acc >= 1000 / 60) { step(); acc -= 1000 / 60; } else acc = 0;
  Polder.paint(draw);
}

// ---- sound: square waves only ----
// Two traditional Dutch birthday songs, both in F. Written as note:beats, r is a rest. The bass is our own.
const pitch = (n) => 440 * 2 ** ((n - 69) / 12);
const notes = (text) => text.trim().split(/\s+/).map((w) => {
  const [n, len = 1] = w.split(':');
  return [n === 'r' ? 0 : { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 10 }[n[0]] + 12 * (+n[1] + 1), +len]; // B is B flat here
});
const SONGS = {
  jarig: { // Er is er een jarig, 6/8
    lead: notes(`C4:.5 F4:.5 C4:.5 F4:.5 A4:.5 F4:.5 A4:.5 C5 C5:.5 C5 B4:.5 A4:.5 G4:.5 F4:.5 G4:.5 D4:.5 E4:.5 F4:1.5 r
      C4:.5 F4:.5 C4:.5 F4:.5 A4:.5 F4:.5 A4:.5 C5:.5 C5:.5 C5:.5 C5 A4:.5 G4 E4:.5 G4:.5 F4:.5 D4:.5 C4:1.5 r
      C4:.5 B4 B4:.5 B4 C5:.5 A4 A4:.5 A4 F4:.5 G4 G4:.5 G4:.5 F4:.5 G4:.5 A4:1.5 r
      A4:.5 B4 A4:.5 G4 F4:.5 E4 D4:.5 C4 A4:.5 C5 B4:.5 A4 G4:.5 F4:1.5 r`),
    bass: notes(`r:.5 F2 F3:.5 F2 F3:.5 F2 F3:.5 F2 F3:.5 F2 F3:.5 C3 C4:.5 F2 F3:.5 F2 F3:.5
      F2 F3:.5 F2 F3:.5 F2 F3:.5 F2 F3:.5 C3 C4:.5 G2 G3:.5 C3 C4:.5 C3 C4:.5
      C3 C4:.5 C3 C4:.5 F2 F3:.5 F2 F3:.5 C3 C4:.5 C3 C4:.5 F2 F3:.5 F2 F3:.5
      B2 B3:.5 B2 B3:.5 C3 C4:.5 C3 C4:.5 F2 F3:.5 C3 C4:.5 F2 F3:.5 r`),
  },
  lang: { // Lang zal hij leven, 4/4
    lead: notes(`F4 F4:.75 F4:.25 F4 C4 A4 A4:.75 A4:.25 A4 F4 C5 C5:.75 C5:.25 D5:.5 C5:.5 B4:.5 A4:.5 G4 G4 G4 C5:.5 B4:.5
      A4:2 B4:2 C5:2 D5 B4 A4:2 G4:2 F4:2 r:2`),
    bass: notes(`F2 F3 F2 F3 F2 F3 F2 F3 F2 F3 F2 F3 C3 C4 C3 C4
      F2 F3 B2 B3 F2 F3 B2 B3 F2 F3 C3 C4 F2 F3 F2 F3`),
  },
};
const Sound = {
  on: true, musicOn: true, tune: '', ac: null, timer: 0, bus: null,
  unlock() { try { this.ac ??= new AudioContext(); this.ac.resume(); } catch { this.on = this.musicOn = false; } },
  // phones stop the sound when you switch apps, and only a tap may start it again
  wake() { if (this.ac && this.ac.state !== 'running') this.ac.resume().catch(() => {}); },
  tone(f, at, len, vol = 0.05, type = 'square', to, out = this.ac?.destination) {
    if (!this.ac) return;
    const o = this.ac.createOscillator(), g = this.ac.createGain();
    o.type = type; o.frequency.setValueAtTime(f, at); if (to) o.frequency.exponentialRampToValueAtTime(to, at + len);
    g.gain.setValueAtTime(vol, at); g.gain.exponentialRampToValueAtTime(0.0008, at + len);
    o.connect(g).connect(out); o.start(at); o.stop(at + len);
  },
  play(name, n = 0) { // n: how many in a row, each one sounds higher
    if (!this.on || !this.ac) return;
    const t = this.ac.currentTime, up = 2 ** ([0, 2, 4, 7, 9][n % 5] / 12 + Math.floor(n / 5)), seq = (notes, gap, len) => notes.forEach((f, i) => this.tone(f, t + i * gap, len));
    ({ jump: () => this.tone(220, t, 0.16, 0.04, 'square', 520), candle: () => seq([988 * up, 1319 * up], 0.06, 0.12), pellet: () => this.tone(440 * up, t, 0.05, 0.02), bump: () => this.tone(130, t, 0.09, 0.05, 'square', 80),
      stomp: () => { this.tone(400 * up, t, 0.14, 0.06, 'square', 90); if (n) seq([659 * up, 880 * up], 0.05, 0.1); },
      pop: () => { this.tone(1200, t, 0.05, 0.05, 'square', 300); this.tone(260, t + 0.03, 0.22, 0.04, 'square', 880); }, gift: () => seq([659, 784, 988, 1319], 0.05, 0.12), hurt: () => this.tone(300, t, 0.25, 0.05, 'sawtooth', 90),
      quack: () => { this.tone(560, t, 0.08, 0.05, 'sawtooth', 400); this.tone(500, t + 0.1, 0.13, 0.05, 'sawtooth', 300); }, flap: () => this.tone(170, t, 0.07, 0.03, 'square', 260), crack: () => { this.tone(900 * up, t, 0.04, 0.05, 'square', 200); this.tone(700 * up, t + 0.05, 0.05, 0.04, 'square', 150); },
      mud: () => { this.tone(160, t, 0.3, 0.06, 'square', 50); this.tone(90, t + 0.12, 0.35, 0.05, 'square', 40); }, push: () => this.tone(90, t, 0.16, 0.06, 'square', 60), boom: () => { this.tone(180, t, 0.5, 0.09, 'sawtooth', 30); this.tone(90, t, 0.6, 0.09, 'square', 25); },
      slide: () => this.tone(900, t, 1, 0.045, 'square', 160), fall: () => this.tone(500, t, 0.5, 0.05, 'square', 70), win: () => seq([523, 523, 659, 784, 1047], 0.11, 0.2) })[name]?.();
  },
  // the tunes themselves are in the songs below, up = semitones higher than written
  tunes: {
    walk: { bpm: 138, up: 5, songs: ['jarig', 'lang'] },
    disco: { bpm: 176, up: 7, songs: ['lang'] },
    birthday: { bpm: 116, up: 3, songs: ['lang', 'jarig'] },
  },
  hush() { clearTimeout(this.timer); this.bus?.disconnect(); this.bus = null; }, // stops the music, tune remembers what was on
  music(name = this.tune) {
    this.tune = name; this.hush(); // cut the old tune off right away
    const tune = this.tunes[name];
    if (!tune || !this.musicOn || !this.ac) return;
    const beat = 60 / tune.bpm, t0 = this.ac.currentTime + 0.05;
    const bus = this.bus = this.ac.createGain(); bus.connect(this.ac.destination);
    let b = 0;
    for (const song of tune.songs) {
      const { lead, bass } = SONGS[song];
      const part = (notes, vol, type) => notes.reduce((at, [n, len]) => { if (n) this.tone(pitch(n + tune.up), t0 + at * beat, len * beat * 0.9, vol, type, 0, bus); return at + len; }, b);
      part(bass, 0.05, 'triangle'); b = part(lead, 0.022, 'square');
    }
    this.timer = setTimeout(() => this.music(name), b * beat * 1000);
  },
};
reset();
