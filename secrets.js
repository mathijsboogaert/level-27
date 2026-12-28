// The Easter eggs. Five secrets per run, each is worth points and takes seconds off your time:
//   1. stomp the egg until a duck hatches, fly it to the golden gift in the sky
//   2. bump into the rook and it slides to its square, a chess bridge appears with a crown on it
//   3. stomp the green one that walks three squares, it blows a hole in the street with a golden die inside
//   4. a see-through ghost above the domino bridge. Untouchable, until disco mode turns it blue
//   5. a property space with houses in the air: land on it and the rent is due. The whole game waits until it's paid
// Positions are in LEVEL.secrets (game.js). game.js calls these functions.
const SECRET_POINTS = 1000, SECRET_SECONDS = 3, SECRETS = 5, SLIDE = 20; // SLIDE = steps the rook takes to its spot

const DUCK = ['..................oooo', '.................oYYYYo', '................oYwYYYYo', '................oYwYoWYo', '................oYYYooYooo', '.o..............oYYYYYYOOOo', 'oYo.............oYYYYYOOOOOo', 'oYYoo..........ooYYYYYyoooo', 'oYYYYoooooooooooYYYYYYyo', 'oYYYYYYYYYYYYYYYYYYYYYyo', '.oYYYYYYYYYYYYYYYYYYYYyo', '.oYYYYYYYYYYYYYYYYYYYyyo', '..oYYYYYYYYYYYYYYYYYyyo', '...oyYYYYYYYYYYYYYyyyo', '....ooyyyyyyyyyyyyyoo', '......ooooooooooooo', '.......oOo....oOo', '.......oOOo...oOOo', '........oo.....oo'];
const WINGS = [ // up, down
  ['..ooo', '.owwYo', '.owYYYo', 'owYYYYyo', 'oYYYYYyo', 'oYYYYyyo', '.oYYyyo', '..oooo'],
  ['.ooooooo', 'owwYYYYYo', 'oYYYYYYyo', '.oYYYYyyo', '..oYYyyo', '...oyyo', '....oo'],
];
const EGG = ['.....oooo', '....owWWwo', '...owWWwwwo', '..owWMMwwwwo', '..owwMMwwwdo', '.owwwwwwwwddo', '.owCCwwwwMMdo', '.owCCwwwwMMdo', '.owwwwwwwwwdo', '.owwwMMwwwddo', '..owwMMwCCdo', '..owwwwwCCdo', '.oboddddddobo', 'obBbbooooobBbo', 'oBbBbBbBbBbBbo', '.oooooooooooo'];
const CRACKS = [['', '', '', '', '', '......o', '.....o.o', '....o...o'], ['', '', '', '', '...o', '..o.o..o', '.....oo.o.o', '....o...o..o', '...o...o', '........o']];
const GOLD = { ...PAL, R: '#ffd23f', a: '#fff8d0', r: '#d98f1c', M: '#ffe680', m: '#f08a24', Y: '#ff6fa3', y: '#c93f7c' }; // colours that turn a present gold, with a pink bow
const CROWN = ['.o....o....o', 'oYo..oYo..oYo', 'oYYooYYYooYYo', 'oYYYYYwYYYYYo', 'oYwYYYYYYYyyo', 'oYYRYYCYYRyyo', 'oyyyyyyyyyyyo', '.ooooooooooo'];
const GOLD_DIE = ['.ooooooooooo', 'owwwwwwwwwwyo', 'owooYYYYYooyo', 'owooYYYYYooyo', 'owYYYYYYYYYyo', 'owYYYYoYYYYyo', 'owYYYoooYYYyo', 'owYYYYoYYYYyo', 'owYYYYYYYYYyo', 'owooYYYYYooyo', 'owooYYYYYooyo', 'oyyyyyyyyyyyo', '.ooooooooooo'];
// Mathijs's own drawing, 24 x 24: standing still and a step to the right
const BOMBER_COLORS = { o: '#000000', L: '#90b35b', G: '#40962f' };
const BOMBER = [
  ['', '', '.......oooooooooo', '.......oLLLGLLGLo', '.......oLooLLooLo', '.......oLooLLooLo', '.......oGLLooLGLo', '.......oLooooooLo', '.......oLooooooGo', '.......oLooLGooLo', '.......oGLLGLLLLo', '.......oooooooooo', '.........oLLLLo', '.........oLGLGo', '.........oLLLLo', '.........oGLLLo', '.........oLLGLo', '.........oLGLLo', '.......oooooooooo', '.......oLLLooGLLo', '.......oLGLooLLGo', '.......oLLLooLGLo', '.......oGLGooLLLo', '.......oooooooooo'],
  ['', '', '.......oooooooooo', '.......oLLLGLLGLo', '.......oLooLLooLo', '.......oLooLLooLo', '.......oGLLooLGLo', '.......oLooooooLo', '.......oLooooooGo', '.......oLooLGooLo', '.......oGLLGLLLLo', '.......oooooooooo', '.........oLLLLo', '.........oLGLGo', '.........oLLLLo', '.........oGLLLo', '.........oLLGLo', '.........oLGLLo', '.......ooooooooooo', '.......oLLLo.oLGLo', '.......oLGLo.oGLLo', '.......oLLLo.oLLGo', '.......oGLGo.oLLLo', '.......ooooo.ooooo'],
];

// Mathijs's own drawings, facing right: the ghost, and the ghost during disco mode
const GHOST_COLORS = { o: '#000000', O: '#f99f04', E: '#fdfbfc', U: '#005dcf' };
const GHOST = [
  ['......oooo', '....ooOOOOoo', '...oOOOOOOOOo', '..oOOOOOOOOOOo', '..oOOEEOOOOEEo', '.oOOEEEEOOEEEEo', '.oOOEEUUOOEEUUo', 'oOOOEEUUOOEEUUOo', 'oOOOOEEOOOOEEOOo', 'oOOOOOOOOOOOOOOo', 'oOOOOOOOOOOOOOOo', 'oOOOOOOOOOOOOOOo', 'oOOOOOOOOOOOOOOo', 'oOOOOoOOOOoOOOOo', '.oOOo.oOOo.oOOo', '..oo...oo...oo'],
  ['......oooo', '....ooUUUUoo', '...oUUUUUUUUo', '..oUUUUUUUUUUo', '..oUUUUUUUUUUo', '.oUUUEEUUEEUUUo', '.oUUUEEUUEEUUUo', 'oUUUUUUUUUUUUUUo', 'oUUUUUUUUUUUUUUo', 'oUUEEUUEEUUEEUUo', 'oUEUUEEUUEEUUEUo', 'oUUUUUUUUUUUUUUo', 'oUUUUUUUUUUUUUUo', 'oUUUUoUUUUoUUUUo', '.oUUo.oUUo.oUUo', '..oo...oo...oo'],
];

// a little house for the property space, w = the window
const HOUSE = ['......o......', '.....oGo.....', '....oGggo....', '...oGggggo...', '..oGggggggo..', '.oGggggggggo.', 'ooooooooooooo', '.oGggwwggddo.', '.oGggwwggddo.', '.oGggggggddo.', '.oGggggggddo.'];

const Secrets = {
  found: new Set(), art: null,
  cracks: 0, ride: 0, flap: 0, away: null, // the duck
  rook: 0, from: 0, slid: 0, open: false, // the chess piece
  hole: false, // the bomb
  billed: false, // the rent
  ghost: null, // { x, y, dir, gone }

  reset() {
    const { rook: [home, spot], bridge: [bx, by, bw], bomber: [hx, hw] } = LEVEL.secrets, put = (x, y, k) => k ? solid.set(x + ',' + y, k) : solid.delete(x + ',' + y);
    Object.assign(this, { cracks: 0, ride: 0, flap: 0, away: null, rook: home, from: home, slid: 0, open: false, hole: false, billed: false, ghost: { x: LEVEL.secrets.ghost[1] * T, y: LEVEL.secrets.ghost[2] * T, dir: -1, gone: 0 } });
    this.found.clear();
    for (let x = home; x < spot + 2; x++) for (let y = 1; y <= 3; y++) put(x, GROUND - y, x < home + 2 && 'piece');
    for (let i = 0; i < bw; i++) put(bx + i, by);
    const [sx, sy, sw] = LEVEL.secrets.street;
    for (let i = 0; i < sw; i++) put(sx + i, sy, 'plank');
    for (let i = 0; i < hw; i++) { put(hx + i, GROUND, 'ground'); put(hx + i, GROUND + 1, 'ground'); put(hx + i, GROUND + 2); }
    mobs.push({ x: (hx + 1) * T, y: GROUND * T - 16, vx: -0.4, dead: 0, hops: false, fruit: 0, vy: 0, wait: 0, bomb: true, tall: 6, range: [hx * T, (hx + hw - 1) * T] });
    this.art ??= {
      ghosts: GHOST.map(g => toSprite(g, 16, 16, GHOST_COLORS)), eyes: toSprite(GHOST[0], 16, 16, { E: GHOST_COLORS.E, U: GHOST_COLORS.U }),
      duck: toSprite(DUCK, 28, 19), wings: WINGS.map(w => toSprite(w, 9, 8)), egg: toSprite(EGG, 14, 16), bomber: [...BOMBER.map(b => toSprite(b, 24, 24, BOMBER_COLORS)), toSprite(BOMBER[0], 24, 24, { o: '#000000', L: '#ffffff', G: '#dcecc8' })],
      prizes: { duck: toSprite(GIFT, 16, 16, GOLD), rook: toSprite(CROWN, 13, 8), bomb: toSprite(GOLD_DIE, 13, 13) },
      cloud: toSprite(CLOUDS[1], 40, 14, { 1: '#ffffff', 2: '#ffdce8', 3: '#d9a3c4' }),
      rook: (() => { const cv = makeCanvas(32, 48), x = cv.getContext('2d'); drawRook((...a) => rect(x, ...a), 0, 0, '#4a3a5e'); return cv; })(),
    };
  },
  // where each prize is, in pixels
  spot(id) { if (id === 'ghost') return [this.ghost.x + 8, this.ghost.y + 8]; const [x, y] = LEVEL.secrets.prizes[id]; return [x * T + 8, y * T + 8]; },
  ready(id) { return { duck: this.ride, rook: this.open, bomb: this.hole }[id] && !this.found.has(id); },
  find(id) {
    const [x, y] = this.spot(id);
    if (id === 'duck') this.ride = Math.min(this.ride, 240);
    this.found.add(id); score(SECRET_POINTS, x, y);
    floats.push({ x: x - 12, y: y - 11, text: SECRET_SECONDS + ' SEC OFF', life: 45 });
    burst(x, y, ['#ffd23f', '#ffffff', '#f08a24', '#ff6fa3'], 30); Sound.play('win'); Fun.hit(6); Fun.buzz(40); Game.onSecret(id, this.found.size);
  },

  // ---- one bump from the left, walking or jumping, and the rook slides all the way to its spot ----
  push(want) {
    const [home, to] = LEVEL.secrets.rook, side = home * T - P.x - P.w;
    if (want <= 0 || this.open || P.y + P.h <= (GROUND - 3) * T || Math.abs(side) > 3) return;
    for (let y = 1; y <= 3; y++) { for (const x of [home, home + 1]) solid.delete(x + ',' + (GROUND - y)); for (const x of [to, to + 1]) solid.set(x + ',' + (GROUND - y), 'piece'); }
    this.from = home; this.rook = to; this.slid = SLIDE;
    Sound.play('push'); Fun.dust(home * T, GROUND * T, 6, -1);
    const inside = (x, w) => x + w > to * T && x < (to + 2) * T;
    for (const c of mobs) if (!c.dead && inside(c.x + 2, 12)) Fun.mob(c, c.x + 8, c.y); // the rook takes the fruit
    pellets = pellets.filter(p => !inside(p.x, 1) || p.y < (GROUND - 3) * T);
    for (const b of Fun.balloons) if (!b.gone && inside(b.x, 14)) { b.gone = Infinity; Sound.play('pop'); burst(b.x + 8, b.y + 6, [BALLOON_COLORS[b.color], '#ffffff'], 10); }
    this.open = true;
    const [bx, by, bw] = LEVEL.secrets.bridge;
    for (let i = 0; i < bw; i++) solid.set(bx + i + ',' + by, 'plank');
    burst((bx + bw / 2) * T, by * T, ['#ffd23f', '#ffffff', '#a56be8'], 24); Sound.play('gift'); Game.onBridge();
  },

  // ---- the duck: tap or hold jump to go up ----
  fly(k) {
    if (P.buffer === 7) { P.vy = Math.min(P.vy, -1.6); this.flap = 0; }
    P.buffer = 0;
    P.vy = Math.max(-2.4, Math.min(1.3, P.vy + (k.jump ? -0.17 : this.ride > DUCK_TIME - 70 ? 0.04 : 0.1))); // hovers for a moment at first
    if (P.vy < 0 && this.flap++ % 14 === 0) Sound.play('flap');
  },
  hatch() {
    const { egg, prizes: { duck: [x1, y1] } } = LEVEL.secrets, x0 = egg + 2, y0 = GROUND - 3;
    this.ride = DUCK_TIME; P.vy = -2.4;
    burst(egg * T + 8, GROUND * T - 10, ['#fff0d0', '#ffffff', '#ff6fa3', '#58d0e0'], 24); Fun.hit(6); Fun.buzz(30); Sound.play('quack'); Game.onDuck();
    // pearls show the way up
    for (let i = 0; i < 16; i++) { const t = i / 16; pellets.push({ x: Math.round((x0 + (x1 - x0) * t) * T), y: Math.round((y0 + (y1 - y0) * Math.sin(t * Math.PI / 2)) * T) + 8 }); }
  },
  dismount() {
    this.ride = 0; P.vy = -2.5; P.boost = false; Sound.play('quack');
    this.away = { x: P.x + 5, y: P.y + P.h, dir: P.dir, t: 0 };
  },
  boom(c) {
    const [hx, hw] = LEVEL.secrets.bomber, x = (hx + hw / 2) * T;
    this.hole = true;
    for (let i = 0; i < hw; i++) { solid.delete(hx + i + ',' + GROUND); solid.delete(hx + i + ',' + (GROUND + 1)); solid.set(hx + i + ',' + (GROUND + 2), 'ground'); }
    burst(c.x + 8, c.y + 4, ['#ffffff', '#90b35b', '#40962f', '#ffd23f'], 34); burst(x, GROUND * T, ['#12605a', '#0d4a4a', '#d5ecd2', '#24102f'], 26);
    Sound.play('boom'); Fun.hit(8); Fun.buzz(90); Game.onBoom();
  },

  // it drifts back and forth and hurts, also from above. In disco mode it's scared of you, and one touch is enough
  haunt() {
    const g = this.ghost, [from, to, row] = LEVEL.secrets.ghost, dx = g.x + 8 - P.x - 5;
    if (g.gone) { g.gone++; return; }
    const scared = Fun.disco && Math.abs(dx) < 110;
    if (scared) g.dir = dx < 0 ? -1 : 1; else if (g.x <= from * T) g.dir = 1; else if (g.x >= to * T) g.dir = -1;
    g.x = Math.max(from * T, Math.min(to * T, g.x + g.dir * (scared ? 0.8 : 0.45)));
    g.y = row * T + Math.sin(Game.time / 28) * 7;
    if (Math.abs(dx) > 12 || P.y + P.h < g.y + 2 || P.y > g.y + 14) return;
    if (Fun.disco) { g.gone = 1; this.find('ghost'); }
    else if (!P.hurt) { P.hurt = 80; P.vy = Math.max(P.vy, 1); P.vx = dx > 0 ? -3 : 3; Sound.play('hurt'); Fun.hit(6); Fun.buzz(60); if (!loseLife()) Game.onBoo(); }
  },

  // the first time you land on the property space, Game.onRent stops the game and asks. pay() is its only way out
  landlord() {
    const [x, y, w] = LEVEL.secrets.street;
    if (this.billed || !P.ground || P.y + P.h !== y * T || P.x + P.w <= x * T || P.x >= (x + w) * T) return;
    this.billed = true; P.vx = 0; Sound.play('bump'); Game.onRent();
  },
  pay() { const [x, y] = this.spot('rent'); burst(x, y, ['#8fdc7c', '#3fae5a', '#ffd23f'], 24); this.find('rent'); },

  // once per step while playing, after the player has moved
  step() {
    if (this.slid) this.slid--;
    if (this.away && ++this.away.t > 120) this.away = null;
    const ex = LEVEL.secrets.egg * T + 8, ey = GROUND * T - 16, feet = P.y + P.h;
    if (this.cracks < 3 && P.vy > 0 && Math.abs(P.x + 5 - ex) < 11 && feet > ey && feet < ey + 11) {
      this.cracks++; P.vy = -3; P.boost = false; P.ground = false; P.coyote = 0;
      if (this.cracks === 3) this.hatch(); else { Sound.play('crack', this.cracks); Fun.hit(3); Fun.buzz(15); burst(ex, ey + 4, ['#fff0d0', '#ffffff'], 8); }
    }
    if (this.ride) {
      if (P.y < 14) { P.y = 14; P.vy = Math.max(0, P.vy); }
      const over = at(Math.floor((P.x + 5) / T), GROUND);
      if (!over && P.y + P.h > GROUND * T - 4) P.vy = -2; // it won't let you drop into a gap
      if (this.ride > 1) this.ride--;
      if (over && (this.ride === 1 || P.x > (BOOTH_X - 3) * T)) this.dismount();
    }
    for (const id of ['duck', 'rook', 'bomb']) if (this.ready(id)) { const [x, y] = this.spot(id); if (Math.abs(x - P.x - 5) < 15 && Math.abs(y - P.y - P.h / 2) < 18) this.find(id); }
    for (const c of mobs) if (c.bomb && !this.hole && c.dead > 22) this.boom(c);
    this.haunt();
    this.landlord();
  },

  drawPrize(id, c, oy) {
    const [x, y] = this.spot(id), s = this.art.prizes[id], t = Game.time, bob = reducedMotion ? 0 : Math.round(Math.sin(t / 14));
    ctx.drawImage(sprites.warm, x - 11 - c, oy + y - 11);
    ctx.drawImage(s, x - (s.width >> 1) - c, oy + y - (s.height >> 1) + bob);
    if (!reducedMotion && t % 50 < 16) star(x - c + 6, oy + y - 5, t % 50 >> 3 & 1 ? 2 : 1);
  },
  draw(c, oy) {
    const { egg, rook: [home, spot], bridge: [bx, by, bw], bomber: [hx, hw] } = LEVEL.secrets, top = oy + GROUND * T, INK = '#24102f', t = Game.time;
    // a strip of chessboard, the square on the right blinks until the rook is on it
    for (let x = home; x < spot + 2; x++) rect(ctx, x >= spot && !this.open && (reducedMotion || t >> 5 & 1) ? '#ffd23f' : x % 2 ? '#fff0d0' : '#7a3fc0', x * T - c, top + 1, T, 4);
    ctx.drawImage(this.art.rook, Math.round((this.rook + (this.from - this.rook) * (this.slid / SLIDE) ** 2) * T) - c, top - 48);
    const [hox, hoy, how] = LEVEL.secrets.street, px = hox * T - c, py = oy + hoy * T, wide = how * T;
    for (let i = 0; i < how; i++) paint(ctx, HOUSE, px + 2 + i * 15, py - 11, { o: INK, G: '#8fdc7c', g: '#3fae5a', d: '#24793f', w: this.found.has('rent') ? '#ffd23f' : INK });
    rect(ctx, INK, px, py, wide, 15); rect(ctx, '#ff6fa3', px + 1, py + 1, wide - 2, 3); rect(ctx, '#ffb7d1', px + 1, py + 1, wide - 2, 1); rect(ctx, '#d5ecd2', px + 1, py + 5, wide - 2, 9); rect(ctx, '#a9cdb0', px + 1, py + 13, wide - 2, 1);
    pixelText(ctx, 'RENT', px + (wide - textWidth('RENT') >> 1), py + 7, INK);
    if (this.open) for (let i = 0; i < bw * 2; i++) {
      const x = bx * T + i * 8 - c, y = oy + by * T, k = i % 2;
      rect(ctx, INK, x - (i ? 0 : 1), y, i && i < bw * 2 - 1 ? 8 : 9, 10); rect(ctx, k ? '#fff0d0' : '#7a3fc0', x, y + 1, 8, 8); rect(ctx, k ? '#ffffff' : '#a56be8', x, y + 1, 8, 1); rect(ctx, k ? '#e3c48f' : '#4a2560', x, y + 7, 8, 2);
    }
    if (this.hole) {
      const x = hx * T - c, w = hw * T;
      rect(ctx, INK, x, top, w, 32); rect(ctx, '#072e33', x + 2, top, w - 4, 30); rect(ctx, '#0a3c40', x + 5, top + 6, w - 10, 24);
      for (let i = 0; i < 8; i++) { const h = [5, 3, 7, 2, 4, 8, 3, 6][i]; rect(ctx, i % 2 ? '#12605a' : '#0d4a4a', x + 1, top + i * 4, h, 3); rect(ctx, i % 2 ? '#0d4a4a' : '#12605a', x + w - 1 - (9 - h), top + i * 4, 9 - h, 3); }
      for (const [a, b, q] of [[8, 27, 4], [15, 28, 3], [31, 28, 3], [37, 26, 4]]) { rect(ctx, '#1b746c', x + a, top + b, q, 30 - b); rect(ctx, '#2b9a83', x + a, top + b, q - 1, 1); }
    }
    if (this.cracks < 3) {
      const x = egg * T + 1 - c, wobble = !reducedMotion && t % 170 < 24 ? (t >> 2 & 1 ? 1 : -1) : 0; // something in there is awake
      ctx.drawImage(this.art.egg, x, top - 16);
      if (wobble) { ctx.drawImage(this.art.egg, 0, 0, 14, 12, x + wobble, top - 16, 14, 12); }
      if (this.cracks) paint(ctx, CRACKS[this.cracks - 1], x + wobble, top - 16);
    }
    const [gx, gy] = this.spot('duck'), sx = gx - c, sy = oy + gy; // an ordinary cloud, until the duck hatches
    if (!this.ride && !this.found.has('duck')) { ctx.globalAlpha = 0.85; ctx.drawImage(this.art.cloud, sx - 20, sy - 8); ctx.globalAlpha = 1; }
    if (this.ready('duck')) {
      ctx.drawImage(sprites.glow, sx - 26, sy - 26); ctx.drawImage(sprites.glow, sx - 26, sy - 26);
      for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6 + (reducedMotion ? 0 : t / 60), far = i % 2 ? 18 : 22; rect(ctx, i % 2 ? '#ffffff' : '#ffd23f', Math.round(sx + Math.cos(a) * far) - 1, Math.round(sy + Math.sin(a) * far) - 1, 2, 2); }
      this.drawPrize('duck', c, oy);
      const left = sx < 4, right = sx > VW - 4; // out of sight: an arrow at the edge of the screen
      if (left || right) { const x = right ? VW - 16 : 6, y = Math.max(8, sy - 4), push = reducedMotion ? 0 : t >> 4 & 1; ctx.save(); ctx.translate(x + (right ? push : 10 - push), y); if (left) ctx.scale(-1, 1); for (const [a, b] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) paint(ctx, ARROW, a, b, { W: '#24102f' }); paint(ctx, ARROW, 0, 0, { W: '#ffd23f' }); ctx.restore(); }
    }
    for (const id of ['rook', 'bomb']) if (this.ready(id)) this.drawPrize(id, c, oy);
    this.drawGhost(c, oy);
    if (this.away) { const { x, y, dir, t: n } = this.away; this.drawDuck(x + dir * n * 2 - c, oy + y - n * 1.6, dir < 0, n >> 2 & 1); }
  },
  drawGhost(c, oy) {
    const g = this.ghost, x = Math.round(g.x) - c, y = oy + Math.round(g.y), blink = Fun.disco < 90 && !reducedMotion && Fun.disco >> 3 & 1;
    if (g.gone > 70 || x < -20 || x > VW + 4) return;
    ctx.save(); ctx.translate(x, y); if (g.dir < 0) { ctx.translate(16, 0); ctx.scale(-1, 1); }
    if (g.gone) ctx.drawImage(this.art.eyes, 0, -g.gone); // only the eyes get away
    else {
      if (!Fun.disco) ctx.globalAlpha = Math.abs(g.x - P.x) < 64 ? 0.8 : 0.3; // easy to miss, until you're close
      ctx.drawImage(this.art.ghosts[Fun.disco && !blink ? 1 : 0], 0, 0);
    }
    ctx.restore();
  },
  drawBomber(k, x, y) { // stomped: it stands still and flashes white until it goes off
    ctx.save(); ctx.translate(x - 4, y - 8); if (k.vx < 0) { ctx.translate(24, 0); ctx.scale(-1, 1); }
    ctx.drawImage(this.art.bomber[k.dead ? k.dead >> 2 & 1 ? 2 : 0 : Game.time >> 3 & 1], 0, 0); ctx.restore();
  },
  drawDuck(x, y, flip, wing) { // x is the middle, y the feet
    ctx.save(); ctx.translate(Math.round(x), Math.round(y) - 19); if (flip) ctx.scale(-1, 1);
    ctx.drawImage(this.art.duck, -12, 0); ctx.drawImage(this.art.wings[wing], -6, wing ? 9 : 3); ctx.restore();
  },
  drawRide(x, y) {
    const beat = !P.ground && P.vy < 0 && !reducedMotion ? Game.time >> 2 & 1 : 1;
    person(Game.costume, 'idle', x - (P.dir < 0 ? -1 : 1), y - 5, P.dir < 0);
    if (this.ride > 90 || this.ride >> 3 & 1) this.drawDuck(x, y, P.dir < 0, beat);
  },
};
const DUCK_TIME = 900; // steps, 60 a second. Once you have the gift the duck stays 4 more seconds
