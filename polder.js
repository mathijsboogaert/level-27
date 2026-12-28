// Polderen, Mathijs's own board game. Its four pawns are hidden where only a really good jump gets you. Find
// them all in one run and the whole game turns into its colours. From then on there's a switch in the pause menu.
// Where the pawns are: LEVEL.polder in game.js.
const PAWNS = {
  windmill: { name: 'windmill', color: '#4f86b3', art: ['.......ooo', '.......oXo', '.......oXo', '.......oXo', 'ooooo..oXo..ooooo', 'olXXXoooXoooXXXxo', 'ooooooolXxooooooo', '.....olXoXxo', '.....olXXXxo', '.....olXoXxo', '.....olXoXxo', '....olXXoXXxo', '..ooooooooooooo', '..olXXXXXXXXXxo', '..ooooooooooooo', '....olXXXXXxo', '...olXXXXXXXxo', '...olXXoooXXxo', '...olXXoooXXxo', '.ooooooooooooooo', '.olXXXXXXXXXXXxo', '.ooooooooooooooo'] },
  clogs: { name: 'clogs', color: '#f08a24', art: ['', '', '', '..oooo....oooo', '.olXXXo..olXXXo', 'olooooXoolooooXo', 'oloooooxoloooooxo', 'oloooooxoloooooxo', 'olXoooXxolXoooXxo', 'olXXXXxoolXXXXxo', 'olXlXXxoolXlXXxo', 'olXXXXxoolXXXXxo', 'olXXXXxoolXXXXxo', '.olXXxo..olXXxo', '.olXXxo..olXXxo', '..olxo....olxo', '..olxo....olxo', '..olxo....olxo', '..olxo....olxo', '.ooooooooooooooo', '.olXXXXXXXXXXXxo', '.ooooooooooooooo'] },
  boy: { name: 'boy', color: '#e5344e', art: ['......oooooo', '.....olXXXXxo', '.....oooooooooo', '.....olXXXXo', '.....olXXXXXo', '......oXXXoo', '.....ooXXoo', '....olXXXXxo', '...olXXXXXxo', '..olXoXXXXxo', '..oXoolXXXxo', '..olXXoXXXxo', '...ooooXXXxo', '...olXXXXXxo', '..olXXXXXXXxo', '..olXXXoXXXxo', '..olXXo.oXXxo', '...ooo..ooooo', '..olXXoolXXXxo', '.ooooooooooooooo', '.olXXXXXXXXXXXxo', '.ooooooooooooooo'] },
  girl: { name: 'girl', color: '#fff0d0', art: ['.....ooooo', '....olXXXXoo', '...olXXXXXXXo', '...oXXXooXXXo', '...oXXooXXXo', '....oo.oXXo', '......oXXo', '.....olXXxo', '....olXXXxo', '....olXoXXxo', '.....olXoXxo', '.....olXXoo', '.....olXXxo', '....olXXXXxo', '....olXXXXxo', '...olXXXXXXxo', '..olXXXXXXXXxo', '..ooooooooooooo', '....olXXXXxo', '.ooooooooooooooo', '.olXXXXXXXXXXXxo', '.ooooooooooooooo'] },
};
// the logo and the corner of the cards. B is the line, b the lighter blue inside
const POLDEREN = [
  '.....................................B', '.........................B...........B', '.........................B...........B', '.........................B...........B', '.........................B...........B', '.........................B...........B', '.........................B...........B',
  '...BBBB........BBBB......B....BBBB...B......BBBB....................BBBB',
  '..BbbbbBB.....BbbbbBB....B...BbbbbBB.B....BBbbbbB......BBBBBB.....BBbbbbB......BBBBB',
  '.BbbbbbbbB...BbbbbbbbB...B..BbbbbbbbBB...BbbbbbbbB....B......B...BbbbbbbbB....B.....B',
  '.BbbbbbbbB..BbbbbbbbbB...B..BbbbbbbbbB..BbbbbbbbBB...B.......B..BbbbbbbbBB...B.......B',
  '.BbbbbbbbbB.BbbbbbbbbbB..B.BbbbbbbbbbB..BbbbbbBB.....B........B.BbbbbbBB.....B.......B',
  'BbbbbbbbbbB.BbbbbbbbbbB..B.BbbbbbbbbbB..BbbbBB......B.........B.BbbbBB......B.........B',
  'BbbbbbbbbbB.BbbbbbbbbbB..B.BbbbbbbbbbB..BbBB........B...........BbBB........B.........B',
  'BbbbbbbbbB..BbbbbbbbbbB..B.BbbbbbbbbbB..BB.......B..B...........BB.......B..B.........B',
  'BbbbbbbbbB...BbbbbbbbB...B..BbbbbbbbB...B.......BB..B...........B.......BB..B.........B',
  'BBbbbbbBB....BBbbbbbBB...B..BBbbbbbBB....BB....BB...B............BB....BB...B.........B',
  'B.BBBBB........BBBBB.....B....BBBBB........BBBB.....B..............BBBB.....B.........B', 'B', 'B', 'B', 'B', 'B', 'B'];
const CORNER = ['...B.B..BB...B..BB', '..BBB.B.BB.BB..BBBB', '...B...B..BB.B..BB', '.B.BBBBBB.BB..B', 'BBB..B..BBB', '.B...B...BB', '..B.BB..BB', '..BB.BBBBB', 'BB.B.BBB', 'BBBBBB..B', '..BB', '.B', 'B.B', '..', '.B', 'BB', 'BB', '.B'];
const LOGO_BLUE = { B: '#26527b', b: '#6397bf' };

// the small ones in the top bar
const MINIS = {
  windmill: ['....X', '....X', '....X', '.XXXXXXX', '....X', '...XXX', '...XXX', '..XXXXX', '..XXXXX', '.XXXXXXX'],
  clogs: ['', '.XX...XX', 'X..X.X..X', 'X..X.X..X', 'XXXX.XXXX', 'XXXX.XXXX', 'XXXX.XXXX', '.XX...XX', '.XX...XX', '.XX...XX'],
  boy: ['..XXXX', '..XXXXXX', '..XXXX', '...XX', '..XXXX', '.XXXXX', '..XXXX', '..XXXX', '..X..X', '.XXXXXXX'],
  girl: ['..XXX', '.XXXXX', '.XXXXXX', '..XXXX', '...XX', '...XXX', '..XXXX', '..XXXX', '.XXXXXX', '.XXXXXXX'],
};
const PAWN_POINTS = 250;
// Every colour in the game turns into one of the game box: Delft blue on white, with the red, the orange and the wood of the
// pieces as accents. Everyone who walks around keeps their own colours, see cast()
const RAMPS = {
  blue: [[0, '#0b2354'], [0.14, '#123674'], [0.3, '#1c4f9e'], [0.45, '#2f74c8'], [0.62, '#74aee6'], [0.78, '#c4def5'], [0.9, '#f7fbff'], [1, '#ffffff']],
  red: [[0, '#5c0a18'], [0.25, '#a01424'], [0.42, '#dc2433'], [0.66, '#ff8a86'], [1, '#ffd9d4']],
  orange: [[0, '#8a3a08'], [0.4, '#d9620f'], [0.6, '#f58220'], [0.8, '#ffae4d'], [0.93, '#ffe2b0'], [1, '#fff3dc']],
  wood: [[0, '#4a2c16'], [0.38, '#a0703f'], [0.6, '#d0a26c'], [1, '#f0d5ac']],
};
function polderColor(r, g, b) {
  const max = Math.max(r, g, b), d = max - Math.min(r, g, b), light = (r * 0.3 + g * 0.59 + b * 0.11) / 255, full = max && d / max;
  const hue = d && (max === r ? ((g - b) / d + 6) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4) * 60;
  const kind = max < 80 || full < 0.4 ? 'blue' : hue > 325 || hue < 12 ? 'red' : hue < 52 ? (max < 212 && full < 0.8 ? 'wood' : 'orange') : 'blue';
  const ramp = RAMPS[kind], i = Math.max(1, ramp.findIndex(([at]) => light <= at)), [a, from] = ramp[i - 1], [z, to] = ramp[i];
  return mix(from, to, Math.max(0, (light - a) / (z - a))).match(/\d+/g).map(Number);
}

// ---- the countryside behind the game ----
const COWS = [
  ['..o..o', '.oWoobo', '.oWWWbooooooooooooo', 'oWoWWbWbbbWWWWbbbWWo', 'oppWWWWbbbbWWWWbbbWoo', '.oopWWWbbbbWWWbbbbWo.o', '...ooWWWbbWWWWWbbWWo.o', '....oWWWWWWWWWWWWWWo.b', '....oWWWWWWbbWWWppWo', '....oWooWooooooWooWo', '....oWo.oWo...oWo.oWo', '....obo.obo...obo.obo'],
  ['', '', '......ooooooooooooo', '.....oWbbbWWWWbbbWWo', '....oWWbbbbWWWWbbbWoo', '..ooWWWbbbbWWWbbbbWo.o', '.oWbWWWWbbWWWWWbbWWo.o', 'oWWbooWWWWWWWWWWWWWo.b', 'oWoWooWWWWWbbWWWppWo', 'oppWoWooWoooooooWooWo', '.ooo.oWo.oWo..oWo.oWo', '.....obo.obo..obo.obo'],
];
const SHEEP = ['.oooooo', 'oWWWWWWoo', 'oWWWWWWbbo', 'oWWWWWWboo', '.oWWWWWo', '..oo.oo', '..b..b'];
const LAND_SKY = [['#7cbcf0', '#abd8f8', '#e8f6ff'], ['#58a4e6', '#90c8f4', '#dcf0fd'], ['#3a80d0', '#70b0ea', '#c8e4fa'], ['#1b4c9c', '#3a7ccb', '#92c2ee']];
const Land = {
  key: '', sky: null, art: {},
  // two strips of countryside, for every hour of the evening
  strips(k) {
    if (this.art[k]) return this.art[k];
    const dusk = c => mix(c, '#1c4f9e', k / 8 * 0.5), C = Object.fromEntries(Object.entries({ o: '#2f74c8', W: '#ffffff', b: '#4a8ad6', p: '#ff9d94', far: '#a9d2f3', farther: '#c6e3f9', field: '#d8edfb', stripe: '#bcdcf5', water: '#5b9fe2', line: '#86bbea', red: '#ec4a50', orange: '#ff9a3d' }).map(([n, c]) => [n, dusk(c)]));
    const W = 480, H = 110, far = makeCanvas(W, H), near = makeCanvas(W, H), f = far.getContext('2d'), n = near.getContext('2d'), F = (...a) => rect(f, ...a), N = (...a) => rect(n, ...a);
    // far away: a dike with poplars, farms and a village church
    F(C.farther, 0, 56, W, 54); F(C.line, 0, 56, W, 1);
    for (let x = 0; x < W; x += 9) if (x % 160 < 70) { const h = 14 + x * 7 % 5; F(C.far, x, 56 - h, 5, h); F(C.far, x + 1, 54 - h, 3, 2); F(C.line, x + 4, 57 - h, 1, h - 1); }
    for (const x of [88, 250, 418]) { // a farm with a big roof
      for (let j = 0; j < 14; j++) F(j ? C.b : C.o, x - j, 32 + j, 18 + j * 2, 1);
      F(C.W, x - 10, 46, 38, 10); F(C.o, x - 11, 46, 1, 10); F(C.o, x + 28, 46, 1, 10); F(C.red, x + 5, 49, 7, 7); F(C.o, x - 6, 49, 4, 4); F(C.o, x + 18, 49, 4, 4); F(C.W, x + 15, 26, 4, 8); F(C.o, x + 14, 25, 6, 1);
    }
    F(C.b, 196, 24, 12, 32); F(C.W, 198, 30, 8, 26); F(C.o, 200, 34, 4, 6); for (let j = 0; j < 18; j++) F(C.o, 202 - (j >> 2), 6 + j, 1 + (j >> 2) * 2, 1); for (let j = 0; j < 9; j++) F(C.b, 208, 38 + j, 14 + j, 1); F(C.W, 208, 47, 22, 9); // the church
    for (let j = 0; j < 5; j++) F(j % 2 ? C.stripe : C.field, 0, 60 + j * j * 2, W, 50);
    // closer by: meadows with ditches between them, a bulb field, willows and a fence
    N(C.field, 0, 64, W, 46); N(C.o, 0, 64, W, 1); N(C.W, 0, 65, W, 1);
    for (let y = 68, i = 0; y < 110; y += 5, i++) for (let x = i * 17 % 23; x < W; x += 23 + i % 3 * 6) { N(C.line, x, y, 1, 2); N(C.line, x + 2, y - 1, 1, 3); }
    for (const x0 of [0, 172, 330]) for (let j = 0; j < 45; j++) { const w = 3 + (j >> 2), x = x0 + 20 - (j >> 1); N(C.o, x - 1, 65 + j, w + 2, 1); N(C.water, x, 65 + j, w, 1); if (j % 7 === 3) N(C.W, x + 1, 65 + j, w >> 1, 1); }
    for (const x0 of [200, 40 + 340]) for (let j = 0; j < 5; j++) { const y = 70 + j * j + j * 3, c = [C.red, C.W, C.orange, C.red, C.orange][j]; for (let i = 0; i < 17 + j; i++) { const x = x0 - j * 2 + i * 5; N(C.o, x + 1, y + 3, 1, 3); N(C.o, x - 1, y - 1, 5, 4); N(c, x, y, 3, 2); N(c, x, y - 1, 1, 1); N(c, x + 2, y - 1, 1, 1); } }
    for (const x of [34, 156, 318, 470]) { N(C.o, x, 50, 5, 16); N(C.b, x + 1, 50, 3, 15); for (let a = -4; a < 5; a++) for (let j = 0; j < 11; j++) N(j % 3 ? C.b : C.o, x + 2 + Math.round(a * j / 5), 50 - j + (a * a >> 3), 1, 1); } // pollard willows
    for (let x = 62; x < 148; x += 12) { N(C.o, x, 57, 2, 9); N(C.W, x, 57, 1, 8); } N(C.o, 60, 59, 86, 1); N(C.o, 60, 62, 86, 1);
    const colors = { o: dusk('#1c4f9e'), W: C.W, b: C.o, p: C.p };
    return this.art[k] = { far, near, C, cows: COWS.map(c => toSprite(c, 23, 12, colors)), sheep: toSprite(SHEEP, 10, 7, colors) };
  },
  mill(x, y, C, t) { // x is the middle, y the ground. The sails turn slowly
    const R = (...a) => rect(ctx, ...a);
    for (let j = 0; j < 34; j++) { const w = 6 + (j >> 2); R(C.o, x - w - 1, y - 34 + j, w * 2 + 2, 1); R(C.W, x - w, y - 34 + j, w * 2, 1); R(C.stripe, x + w - 4, y - 34 + j, 4, 1); }
    for (let j = 0; j < 7; j++) { const w = 3 + j; R(C.o, x - w - 1, y - 41 + j, w * 2 + 2, 1); R(C.b, x - w, y - 41 + j, w * 2, 1); }
    R(C.o, x - 15, y - 13, 30, 2); for (let i = -14; i < 15; i += 4) R(C.o, x + i, y - 17, 1, 4); R(C.o, x - 15, y - 17, 30, 1); R(C.red, x - 3, y - 9, 6, 9); R(C.o, x - 2, y - 27, 4, 5);
    for (let q = 0; q < 4; q++) { const a = t + q * Math.PI / 2, dx = Math.cos(a), dy = Math.sin(a); for (let k = 2; k < 27; k++) { R(C.o, Math.round(x + dx * k), Math.round(y - 36 + dy * k), 1, 1); if (k > 7) for (let s = 1; s < 6; s++) R(k % 4 === 0 || s === 5 ? C.o : C.W, Math.round(x + dx * k - dy * s), Math.round(y - 36 + dy * k + dx * s), 1, 1); } }
    R(C.orange, x - 1, y - 37, 3, 3);
  },
  draw(progress, scroll, oy) {
    const k = Math.round(Math.min(1, Math.max(0, progress)) * 8), q = Math.min(2.999, k / 8 * 3), i = Math.floor(q), pal = LAND_SKY[i].map((c, n) => mix(c, LAND_SKY[i + 1][n], q - i)), base = oy + GROUND * T, t = reducedMotion ? 0 : Game.time;
    const key = [k, VW, VH, base].join(); if (this.key !== key) { this.key = key; this.sky = paintSky([...pal, pal[0]], base); this.sky.clouds = cloudParts.map(p => tint(p, ['#ffffff', mix(pal[2], '#ffffff', 0.6), mix(pal[1], pal[2], 0.3)])); }
    const { far, near, C, cows, sheep } = this.strips(k);
    ctx.fillStyle = this.sky.pattern; ctx.fillRect(0, 0, VW, VH);
    if (k > 5) for (let s = 1; s < VW / 5; s++) if ((t >> 5) + s & 7) rect(ctx, '#ffffff', s * 83 % VW, (s * 47 + Math.round(soar)) % Math.max(60, base - 110), 1, 1);
    if (progress > 0.7) ctx.drawImage(sprites.moon, Math.round(VW * 0.2), Math.max(6, Math.round(base - 196)) + Math.round(Math.max(0, 0.9 - progress) * 500));
    const sx = Math.round(VW * 0.7), sy = Math.round(base - 122 + progress * 150); // an orange sun, of course
    if (progress < 0.8) for (let j = -19; j < 20; j++) { const w = Math.round(Math.sqrt(400 - j * j)); rect(ctx, '#ff9a3d', sx - w, sy + j, w * 2, 1); if (j > -17 && j < 17) { const v = Math.round(Math.sqrt(289 - j * j)); rect(ctx, '#ffb75e', sx - v, sy + j, v * 2 - 5, 1); } }
    const wide = Math.max(VW, 260) + 80;
    for (let n = 0; n < 9; n++) { const x = ((Math.floor(n * 97 + t * (0.02 + n % 3 * 0.015) - scroll * (0.05 + n % 3 * 0.03)) % wide) + wide) % wide - 70; ctx.drawImage(this.sky.clouds[[0, 2, 1][n % 3]], x, base - 118 - (n * 53) % 74 - (n > 4 ? 90 + (n - 5) * 42 : 0)); }
    const each = (speed, fn) => { for (let x = -Math.floor(scroll * speed) % 480; x < VW + 60; x += 480) fn(x); };
    each(0.18, x => { ctx.drawImage(far, x, base - 110); this.mill(x + 136, base - 52, C, t / 90); this.mill(x + 338, base - 52, C, t / 110 + 0.6); });
    each(0.35, x => {
      ctx.drawImage(near, x, base - 110);
      [[34, 72, 0], [72, 82, 1], [104, 70, 0], [140, 80, 0], [298, 74, 1], [352, 80, 0]].forEach(([a, y, face], n) => { const eats = (t + n * 97) % 400 < 230; ctx.save(); ctx.translate(x + a, base - 110 + y); if (face) { ctx.translate(23, 0); ctx.scale(-1, 1); } ctx.drawImage(cows[eats ? 1 : 0], 0, 0); ctx.restore(); });
      for (const [a, y] of [[60, 72], [128, 92], [356, 70]]) ctx.drawImage(sheep, x + a, base - 110 + y);
    });
    rect(ctx, '#123674', 0, base, VW, VH);
  },
};

const Polder = {
  got: new Set(), art: null,
  reset() {
    this.got.clear();
    // the last fruit comes back, so you can keep trying to bounce off it. It's only worth points once
    const [from, to] = LEVEL.polder.fruit; mobs.push({ x: 162 * T, y: GROUND * T - 16, vx: -0.4, dead: 0, hops: false, fruit: 1, vy: 0, wait: 0, again: true, range: [from * T, to * T] });
    this.art ??= Object.fromEntries(Object.entries(PAWNS).map(([id, { art, color: X }]) => [id, toSprite(art, 17, 22, { o: '#24102f', X, x: mix(X, '#24102f', 0.32), l: mix(X, '#ffffff', 0.45) })]));
  },
  // ---- the colours ----
  on: false, sweep: 0, busy: false, table: null, layers: null, style: null,
  turn(on, show) {
    if (on === this.on) return;
    this.on = on; this.sweep = show && !reducedMotion ? 1 : 0;
    this.style ??= this.styles(); this.style.disabled = !on;
  },
  // 32 steps per colour channel are plenty
  colors() {
    if (!this.table) { this.table = new Uint32Array(32768); for (let i = 0; i < 32768; i++) { const [r, g, b] = polderColor(...[i & 31, i >> 5 & 31, i >> 10].map(v => v * 255 / 31)); this.table[i] = (255 << 24 | b << 16 | g << 8 | r) >>> 0; } }
    return this.table;
  },
  recolor(cv) { // a small picture in the page
    if (!this.on) return cv;
    const c = cv.getContext('2d'), image = c.getImageData(0, 0, cv.width, cv.height), px = new Uint32Array(image.data.buffer), table = this.colors();
    for (let i = 0; i < px.length; i++) if (px[i] >>> 24) px[i] = table[px[i] >> 3 & 31 | px[i] >> 6 & 992 | px[i] >> 9 & 31744];
    c.putImageData(image, 0, 0); return cv;
  },
  // The game draws as always, but in layers: the countryside, then the level in its new colours, then everyone who walks around.
  // After a switch the new look comes in from the left, square by square
  paint(draw) {
    if (!this.on && !this.sweep) return draw();
    const screen = ctx; if (this.sweep) draw();
    const [all, back, front] = this.layers ??= [0, 1, 2].map(n => makeCanvas(1, 1).getContext('2d', { willReadFrequently: n === 1 }));
    for (const { canvas: c } of [all, back, front]) if (c.width !== VW || c.height !== VH) { c.width = VW; c.height = VH; }
    back.clearRect(0, 0, VW, VH); front.clearRect(0, 0, VW, VH);
    ctx = back; this.busy = true; try { draw(); } finally { ctx = screen; this.busy = false; }
    const image = back.getImageData(0, 0, VW, VH), px = new Uint32Array(image.data.buffer), table = this.colors();
    for (let i = 0; i < px.length; i++) { const v = px[i]; if (v >>> 24) px[i] = (table[v >> 3 & 31 | v >> 6 & 992 | v >> 9 & 31744] & 0xffffff | v & 0xff000000) >>> 0; }
    back.putImageData(image, 0, 0); all.drawImage(back.canvas, 0, 0); all.drawImage(front.canvas, 0, 0);
    if (!this.sweep) return screen.drawImage(all.canvas, 0, 0);
    const edge = this.sweep * 7 - 40;
    for (let y = 0; y < VH; y += 8) { const x = Math.max(0, Math.min(VW, edge + (y >> 3) * 5 % 7 * 6 & ~7)), [from, w] = this.on ? [0, x] : [x, VW - x]; if (w) screen.drawImage(all.canvas, from, y, w, 8, from, y, w, 8); }
    if (++this.sweep * 7 - 40 > VW) this.sweep = 0;
  },
  // the background, instead of the city
  land(...where) { if (!this.busy) return false; const was = ctx; ctx = this.layers[0]; Land.draw(...where); ctx = was; return true; },
  // draws someone who keeps their own colours
  cast(fn) { if (!this.busy) return fn(); const was = ctx; ctx = this.layers[2]; try { fn(); } finally { ctx = was; } },
  hide(x, y, w, h) { if (this.busy) this.layers[2].clearRect(x, y, w, h); },

  // the same for the page: a copy of every rule that has a colour in it
  styles() {
    const hex = h => { const f = h.length === 3 ? [...h].map(k => k + k).join('') : h; return polderColor(...[0, 2, 4].map(i => parseInt(f.slice(i, i + 2), 16))).map(v => v.toString(16).padStart(2, '0')).join(''); };
    const text = [...document.styleSheets].flatMap(s => { try { return [...s.cssRules]; } catch { return []; } }).filter(r => r.type !== 5).map(r => r.cssText).filter(t => /#|%23|rgb/.test(t)).join('\n')
      .replace(/(#|%23)([0-9a-f]{6}|[0-9a-f]{3})\b/gi, (_, mark, h) => mark + hex(h)).replace(/rgb(a?)\((\d+), (\d+), (\d+)/g, (_, a, ...v) => `rgb${a}(${polderColor(...v.slice(0, 3).map(Number)).join(', ')}`);
    const icons = [...new Set(Object.values(PAL))].filter(c => /^#[0-9a-f]{6}$/i.test(c)).map(c => `.icon path[fill="${c}"]{fill:#${hex(c.slice(1))}}`).join('\n');
    return document.head.appendChild(Object.assign(document.createElement('style'), { textContent: text + '\n' + icons }));
  },
  mini(id, found) { return toSprite(MINIS[id], 9, 10, { X: found ? PAWNS[id].color : '#5b3a70' }); },
  big(id) { const s = this.art[id], cv = makeCanvas(s.width, s.height); cv.getContext('2d').drawImage(s, 0, 0); return cv; },
  logo() { return toSprite(POLDEREN, Math.max(...POLDEREN.map(r => r.length)), POLDEREN.length, LOGO_BLUE); },
  corner() { return toSprite(CORNER, 20, 18, LOGO_BLUE); },

  // once per step while playing, after the player has moved
  step() {
    if (Secrets.under) return;
    for (const [id, [x, y]] of Object.entries(LEVEL.polder.pawns)) if (!this.got.has(id) && Math.abs(x * T - P.x - 5) < 12 && Math.abs(y * T - P.y - 10) < 12) {
      this.got.add(id); score(PAWN_POINTS, x * T, y * T); burst(x * T, y * T, ['#26527b', '#6397bf', '#fbf7ec', '#e5344e'], 26); Sound.play('gift'); Fun.hit(5); Fun.buzz(30); Game.onPawn(id, this.got.size);
    }
  },
  draw(c, oy) {
    for (const [x, y, w] of LEVEL.planks) if (y < 0) ctx.drawImage(levelArt, 152 * T, 2 * T, w * T, 11, x * T - c, oy + y * T, w * T, 11); // too high for the picture of the level, so it borrows one
    for (const [id, [x, y]] of Object.entries(LEVEL.polder.pawns)) {
      const px = Math.round(x * T - c), py = Math.round(oy + y * T);
      if (this.got.has(id) || px < -20 || px > VW + 20) continue;
      if (id !== 'clogs') ctx.drawImage(sprites.warm, px - 11, py - 11); // the clogs could just as well belong to the house
      this.cast(() => ctx.drawImage(this.art[id], px - 8, py - 11));
      if (!reducedMotion && id !== 'clogs' && Game.time % 110 < 16) star(px + 6, py - 8, Game.time % 110 >> 3 & 1 ? 2 : 1);
    }
  },
};
