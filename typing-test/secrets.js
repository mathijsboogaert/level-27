// The Easter eggs. Each secret is worth points and takes seconds off your time:
//   1. stomp the egg until a duck hatches, fly it to the golden gift in the sky
//   2. the rook slides on when you walk into it. Bump it back from the right and it takes the white pawn: a chess bridge appears with a crown on it
//   3. stomp the green one that walks three squares, it blows a hole in the street with a golden die inside. Climb in and the die hops off: catch it before the gap, there's one chance a run
//   4. a see-through ghost above the domino bridge. Untouchable, until disco mode turns it blue
//   5. one space of the street is the Kalverstraat, under the orange bricks: set foot on it and the rent is due. The whole game waits.
//      Paying finds the secret, not paying puts you a few spaces back, in jail
//   6. jump over the front door, past the end of the street: a pool of mud with a cave under it. A ladder leads back up
// Positions are in LEVEL.secrets (game.js). game.js calls these functions.
const RENT = 1500, SECRET_POINTS = 1000, SECRET_SECONDS = 3, SLIDE = 20; // SLIDE = steps the rook takes per square

const DUCK = ['..................oooo', '.................oYYYYo', '................oYwYYYYo', '................oYwYoWYo', '................oYYYooYooo', '.o..............oYYYYYYOOOo', 'oYo.............oYYYYYOOOOOo', 'oYYoo..........ooYYYYYyoooo', 'oYYYYoooooooooooYYYYYYyo', 'oYYYYYYYYYYYYYYYYYYYYYyo', '.oYYYYYYYYYYYYYYYYYYYYyo', '.oYYYYYYYYYYYYYYYYYYYyyo', '..oYYYYYYYYYYYYYYYYYyyo', '...oyYYYYYYYYYYYYYyyyo', '....ooyyyyyyyyyyyyyoo', '......ooooooooooooo', '.......oOo....oOo', '.......oOOo...oOOo', '........oo.....oo'];
const WINGS = [ // up, down
  ['..ooo', '.owwYo', '.owYYYo', 'owYYYYyo', 'oYYYYYyo', 'oYYYYyyo', '.oYYyyo', '..oooo'],
  ['.ooooooo', 'owwYYYYYo', 'oYYYYYYyo', '.oYYYYyyo', '..oYYyyo', '...oyyo', '....oo'],
];
const EGG = ['.....oooo', '....owWWwo', '...owWWwwwo', '..owWMMwwwwo', '..owwMMwwwdo', '.owwwwwwwwddo', '.owCCwwwwMMdo', '.owCCwwwwMMdo', '.owwwwwwwwwdo', '.owwwMMwwwddo', '..owwMMwCCdo', '..owwwwwCCdo', '.oboddddddobo', 'obBbbooooobBbo', 'oBbBbBbBbBbBbo', '.oooooooooooo'];
const CRACKS = [['', '', '', '', '', '......o', '.....o.o', '....o...o'], ['', '', '', '', '...o', '..o.o..o', '.....oo.o.o', '....o...o..o', '...o...o', '........o']];
const GOLD = { ...PAL, R: '#ffd23f', a: '#fff8d0', r: '#d98f1c', M: '#ffe680', m: '#f08a24', Y: '#ff6fa3', y: '#c93f7c' }; // colours that turn a present gold, with a pink bow
const CROWN = ['.o....o....o', 'oYo..oYo..oYo', 'oYYooYYYooYYo', 'oYYYYYwYYYYYo', 'oYwYYYYYYYyyo', 'oYYRYYCYYRyyo', 'oyyyyyyyyyyyo', '.ooooooooooo'];
// the white pawn, as solid as the rook: how wide it is per row, light from the left
const PAWN_ROWS = [6, 10, 12, 14, 14, 14, 14, 12, 10, 16, 18, 16, 8, 8, 8, 10, 10, 12, 18, 20, 20, 22, 22, 22];
const CHESS_PAWN = PAWN_ROWS.map((w, y) => {
  const edge = Math.max(1, ...[PAWN_ROWS[y - 1] ?? 0, PAWN_ROWS[y + 1] ?? 0].map(n => (w - n) / 2)), row = Array.from({ length: w }, (_, x) => x < edge || x >= w - edge ? 'o' : x < edge + 2 ? 'W' : x === w - edge - 1 ? 'b' : x >= w - edge - 3 ? 'd' : 'w');
  return '.'.repeat((22 - w) / 2) + row.join('');
});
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

const DIE = { speed: 1.2, rest: 16 }; // how the golden die hops away: pixels a step in the air, steps on the ground
const Secrets = {
  found: new Set(), art: null,
  cracks: 0, ride: 0, flap: 0, away: null, // the duck
  rook: 0, from: 0, slid: 0, slide0: 1, open: false, pawn: null, // the chess piece, and the pawn once it's taken
  hole: false, die: null, missed: false, // the bomb, and the golden die: { x, y, vy, run, rest }. Missed: it got away this run
  billed: false, // the rent
  ghost: null, // { x, y, dir, gone }
  under: false, rise: 0, fade: 0, muddy: false, cave: new Map(), // the swamp

  reset() {
    const { rook: [home, right, left], bridge: [bx, by, bw], bomber: [hx, hw] } = LEVEL.secrets, put = (x, y, k) => k ? solid.set(x + ',' + y, k) : solid.delete(x + ',' + y);
    Object.assign(this, { cracks: 0, ride: 0, flap: 0, away: null, rook: home, from: home, slid: 0, slide0: 1, open: false, pawn: null, hole: false, die: null, missed: false, billed: false, ghost: { x: LEVEL.secrets.ghost[1] * T, y: LEVEL.secrets.ghost[2] * T, dir: -1, gone: 0 } });
    this.found.clear();
    Object.assign(this, { under: false, rise: 0, fade: 0, muddy: false }); world = solid; this.digCave();
    for (let x = left; x < right + 2; x++) for (let y = 1; y <= 3; y++) put(x, GROUND - y, (x === home || x === home + 1) && 'piece');
    for (let i = 0; i < bw; i++) put(bx + i, by);
    for (let i = 0; i < hw; i++) { put(hx + i, GROUND, 'ground'); put(hx + i, GROUND + 1, 'ground'); put(hx + i, GROUND + 2); }
    mobs.push({ x: (hx + 1) * T, y: GROUND * T - 16, vx: -0.4, dead: 0, hops: false, fruit: 0, vy: 0, wait: 0, bomb: true, tall: 6, range: [hx * T, (hx + hw - 1) * T] });
    this.art ??= {
      ghosts: GHOST.map(g => toSprite(g, 16, 16, GHOST_COLORS)), eyes: toSprite(GHOST[0], 16, 16, { E: GHOST_COLORS.E, U: GHOST_COLORS.U }),
      duck: toSprite(DUCK, 28, 19), wings: WINGS.map(w => toSprite(w, 9, 8)), egg: toSprite(EGG, 14, 16), bomber: [...BOMBER.map(b => toSprite(b, 24, 24, BOMBER_COLORS)), toSprite(BOMBER[0], 24, 24, { o: '#000000', L: '#ffffff', G: '#dcecc8' })],
      prizes: { duck: toSprite(GIFT, 16, 16, GOLD), rook: toSprite(CROWN, 13, 8), bomb: toSprite(GOLD_DIE, 13, 13), swamp: (() => { const cv = makeCanvas(20, 16), x = cv.getContext('2d'); x.drawImage(heroSprite('boy bald ogre'), 6, 31, 20, 8, 0, 8, 20, 8); const ears = HATS.find(h => h.id === 'ogre'); paint(x, ears.art[2], 1, 1, { ...PAL, o: ME.o }); return cv; })() },
      cloud: toSprite(CLOUDS[1], 40, 14, { 1: '#ffffff', 2: '#ffdce8', 3: '#d9a3c4' }),
      pawn: toSprite(CHESS_PAWN, 22, 24, { W: '#ffffff', w: '#fff0d0', d: '#e3c48f', b: '#c98a4b' }),
      rook: (() => { const cv = makeCanvas(32, 48), x = cv.getContext('2d'); drawRook((...a) => rect(x, ...a), 0, 0, '#4a3a5e'); return cv; })(),
    };
  },
  // where each prize is, in pixels
  spot(id) { if (id === 'ghost') return [this.ghost.x + 8, this.ghost.y + 8]; if (id === 'bomb' && this.die) return [Math.round(this.die.x), Math.round(this.die.y)]; const [x, y] = LEVEL.secrets.prizes[id]; return [x * T + 8, y * T + 8]; },
  ready(id) { return { duck: this.ride, rook: this.open, bomb: this.hole && !this.missed, swamp: this.under }[id] && !this.found.has(id); },
  find(id) {
    const [x, y] = this.spot(id);
    this.found.add(id); score(SECRET_POINTS, x, y);
    floats.push({ x: x - 12, y: y - 11, text: SECRET_SECONDS + ' SEC OFF', life: 45 });
    burst(x, y, ['#ffd23f', '#ffffff', '#f08a24', '#ff6fa3'], 30); Sound.play('win'); Fun.hit(6); Fun.buzz(40); Game.onSecret(id, this.found.size);
  },

  // ---- one bump, walking or jumping, slides the rook one square on. Bump it back from the right and it goes all the way to the pawn and takes it ----
  push(want) {
    const [, right, pawn] = LEVEL.secrets.rook, at = this.rook;
    if (this.open || this.slid || P.y + P.h <= (GROUND - 3) * T) return;
    if (want > 0 && at !== right && Math.abs(at * T - P.x - P.w) <= 3) this.slide(right, -1);
    if (want < 0 && Math.abs(P.x - (at + 2) * T) <= 3) this.slide(pawn, 1);
  },
  slide(to, side) {
    const from = this.rook, inside = (x, w) => x + w > Math.min(from, to) * T && x < (Math.max(from, to) + 2) * T;
    for (let y = 1; y <= 3; y++) { for (const x of [from, from + 1]) solid.delete(x + ',' + (GROUND - y)); for (const x of [to, to + 1]) solid.set(x + ',' + (GROUND - y), 'piece'); }
    this.from = from; this.rook = to; this.slid = this.slide0 = SLIDE * Math.abs(to - from) / 2;
    Sound.play('push'); Fun.dust((side < 0 ? from : from + 2) * T, GROUND * T, 6, side);
    for (const c of mobs) if (!c.dead && inside(c.x + 2, 12)) Fun.mob(c, c.x + 8, c.y); // the rook takes the fruit
    pellets = pellets.filter(p => !inside(p.x, 1) || p.y < (GROUND - 3) * T);
  },
  take() {
    const [, , x] = LEVEL.secrets.rook, [bx, by, bw] = LEVEL.secrets.bridge;
    this.pawn = { x: x * T + 5, y: GROUND * T - 24, vx: -1.2, vy: -4.5 }; Sound.play('stomp'); burst((x + 1) * T, GROUND * T - 14, ['#ffffff', '#fff0d0', '#ffd23f'], 14);
    this.open = true;
    for (let i = 0; i < bw; i++) solid.set(bx + i + ',' + by, 'plank');
    burst((bx + bw / 2) * T, by * T, ['#ffd23f', '#ffffff', '#a56be8'], 24); Sound.play('gift'); Game.onBridge();
  },

  // ---- the duck: every tap on jump is one flap, holding does nothing ----
  fly() {
    this.flap++;
    if (P.buffer > 0) { P.vy = -2.7; this.flap = 0; Sound.play('flap'); }
    else P.vy = Math.min(1.9, P.vy + (this.ride > DUCK_TIME - 70 && P.vy > -1 ? 0.04 : 0.12)); // hovers for a moment at first
    P.buffer = 0;
  },
  hatch() {
    const { egg, prizes: { duck: [x1, y1] } } = LEVEL.secrets, x0 = egg + 2, y0 = GROUND - 3;
    this.ride = DUCK_TIME; this.flap = 0; P.buffer = 0; P.vy = -2.4;
    burst(egg * T + 8, GROUND * T - 10, ['#fff0d0', '#ffffff', '#ff6fa3', '#58d0e0'], 24); Fun.hit(6); Fun.buzz(30); Sound.play('quack'); Game.onDuck();
    for (let i = 0; i < 4; i++) pellets.push({ x: (129 - i) * T + 4, y: (1.2 - i) * T | 0 }); // and a few that go somewhere else
    // pearls show the way up
    for (let i = 0; i < 16; i++) { const t = i / 16; pellets.push({ x: Math.round((x0 + (x1 - x0) * t) * T), y: Math.round((y0 + (y1 - y0) * Math.sin(t * Math.PI / 2)) * T) + 8 }); }
  },
  dismount() {
    this.ride = 0; P.vy = -2.5; P.boost = false; Sound.play('quack');
    this.away = { x: P.x + 5, y: P.y + P.h, dir: P.dir, t: 0 };
  },
  boom(c) {
    const [hx, hw] = LEVEL.secrets.bomber, x = (hx + hw / 2) * T;
    this.hole = true; this.layDie();
    for (let i = 0; i < hw; i++) { solid.delete(hx + i + ',' + GROUND); solid.delete(hx + i + ',' + (GROUND + 1)); solid.set(hx + i + ',' + (GROUND + 2), 'ground'); }
    burst(c.x + 8, c.y + 4, ['#ffffff', '#90b35b', '#40962f', '#ffd23f'], 34); burst(x, GROUND * T, ['#12605a', '#0d4a4a', '#d5ecd2', '#24102f'], 26);
    Sound.play('boom'); Fun.hit(8); Fun.buzz(90); Game.onBoom();
  },

  // the golden die won't be picked up just like that: once you're in the hole it hops off down the street, back the way you came.
  // It's slower than you and waits a moment on the ground after every hop, longer when you're far behind. Into the gap means gone, until the next run
  layDie() { const [x, y] = LEVEL.secrets.prizes.bomb; this.die = { x: x * T + 8, y: y * T + 9, vy: 0, run: 0, rest: 0, out: false }; },
  chase() {
    const d = this.die, [hx, hw] = LEVEL.secrets.bomber, dx = Math.abs(d.x - P.x - 5), dy = Math.abs(d.y - P.y - P.h / 2);
    if (!d.run) {
      d.y = Math.min(LEVEL.secrets.prizes.bomb[1] * T + 9, d.y + 4);
      if (P.ground && P.y > GROUND * T - 8 && P.x > hx * T - 4 && P.x < (hx + hw) * T) { d.run = 1; d.vy = -6.4; Sound.play('jump'); Fun.dust(d.x, d.y + 7, 5); Game.onDie(true); }
      return;
    }
    d.run++;
    if (d.rest) { if (dx < 90) d.rest--; if (!d.rest) { d.vy = -4.1; Sound.play('bump'); } }
    else {
      d.vy += 0.28; d.y += d.vy; d.x -= d.out ? DIE.speed : d.run < 8 ? 0 : 2.6;
      const x = Math.floor(d.x / T), floor = at(x, GROUND - 2) === 'piece' ? GROUND - 2 : GROUND;
      if (d.vy > 0 && at(x, floor) && d.y + 7 >= floor * T && d.y < floor * T + 4) { d.y = floor * T - 7; d.rest = DIE.rest; d.out = true; Fun.dust(d.x, floor * T, 3); }
      if (d.y > (ROWS + 1) * T) { this.missed = true; Sound.play('fall'); return Game.onDie(false); }
    }
    if (d.out && dx < 11 && dy < 15) this.find('bomb');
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

  // on the property space Game.onRent stops the game and asks. pay() or jail() goes on from there
  landlord() {
    if (this.billed || this.die?.run && this.ready('bomb') || !P.ground || P.y + P.h !== GROUND * T || !(Math.abs(P.x + 5 - (LEVEL.secrets.street + 1) * T) <= T)) return;
    P.vx = 0; Sound.play('bump'); Game.onRent();
  },
  pay() {
    const [x, y] = this.spot('rent'); this.billed = true; Game.points -= RENT;
    burst(x, y, ['#6f86dc', '#2a3f9e', '#ffd23f'], 24); this.find('rent');
  },
  jail() { Object.assign(P, { x: LEVEL.secrets.jail * T + 11, y: GROUND * T - P.h, vx: 0, vy: 0, dir: 1, ground: true, hurt: 60 }); Sound.play('hurt'); Fun.dust(P.x + 5, GROUND * T, 8); },

  // once per step while playing, after the player has moved
  step() {
    if (this.slid) this.slid--;
    if (!this.open && this.rook === LEVEL.secrets.rook[2] && this.slid < 12) this.take();
    if (this.pawn) { const p = this.pawn; p.x += p.vx; p.y += p.vy; p.vy += 0.25; if (p.y > (ROWS + 4) * T) this.pawn = null; }
    if (this.away && ++this.away.t > 120) this.away = null;
    const ex = LEVEL.secrets.egg * T + 8, ey = GROUND * T - 16, feet = P.y + P.h;
    if (this.cracks < 3 && P.vy > 0 && Math.abs(P.x + 5 - ex) < 11 && feet > ey && feet < ey + 11) {
      this.cracks++; P.vy = -3; P.boost = false; P.ground = false; P.coyote = 0;
      if (this.cracks === 3) this.hatch(); else { Sound.play('crack', this.cracks); Fun.hit(3); Fun.buzz(15); burst(ex, ey + 4, ['#fff0d0', '#ffffff'], 8); }
    }
    if (this.ride) {
      const top = P.x < 133.5 * T ? -82 : 14; // not much higher than the gift, so you can't miss it from above. Further back the sky is open
      if (P.y < top) { P.y = Math.min(top, P.y + 1.5); P.vy = Math.max(0, P.vy); }
      const over = at(Math.floor((P.x + 5) / T), GROUND);
      if (!over && P.y + P.h > GROUND * T - 4) P.vy = -2; // it won't let you drop into a gap
      if (this.ride > 1) this.ride--;
      if (this.ride === 1 ? over : P.x < DUCK_ROOM[0] * T || P.x > DUCK_ROOM[1] * T) this.dismount();
    }
    for (const id of ['duck', 'rook', 'swamp']) if (this.ready(id)) { const [x, y] = this.spot(id); if (Math.abs(x - P.x - 5) < 15 && Math.abs(y - P.y - P.h / 2) < 18) this.find(id); }
    for (const c of mobs) if (c.bomb && !this.hole && c.dead > 22) this.boom(c);
    if (this.ready('bomb')) this.chase();
    this.swamp();
    if (this.under) return;
    this.haunt();
    this.landlord();
  },

  // ---- past the exit: mud, and what's under it ----
  digCave() {
    const { cave: [from, to, roof], mud: [mx, mw] } = LEVEL.secrets, put = (x, y) => this.cave.set(x + ',' + y, 'ground');
    for (let x = from - 2; x < to + 2; x++) {
      put(x, GROUND); put(x, GROUND + 1);
      if (x < from || x >= to) for (let y = roof; y < GROUND; y++) put(x, y);
      if (x < mx || x >= mx + mw) for (let y = -8; y < roof; y++) put(x, y);
    }
  },
  swamp() {
    const { mud: [mx, mw], cave: [, , , lx] } = LEVEL.secrets, mid = P.x + 5;
    if (this.fade) this.fade--;
    if (this.under) {
      if (P.ground && Math.abs(mid - lx * T - 8) < 7) { this.rise = 1; P.vx = P.vy = 0; P.ground = false; }
      return;
    }
    if (mid < mx * T || mid > (mx + mw) * T || P.y + P.h < GROUND * T + 5) return void (this.muddy = false);
    if (!this.muddy) { this.muddy = true; Sound.play('mud'); burst(mid, GROUND * T + 4, ['#6b4226', '#8a5a34', '#4a2c1a'], 16); }
    P.vx = 0; P.vy = 0.2; P.buffer = P.coyote = 0; // no way back
    if (P.y > GROUND * T + 7) { this.under = true; this.muddy = false; this.fade = 24; world = this.cave; P.y = -70; P.vy = 1; Sound.play('fall'); }
  },
  up() { // the ladder in the cave ends in the hollow stump
    const x = LEVEL.secrets.cave[3] * T + 3;
    if (this.rise++ % 8 === 1) Sound.play('pellet', this.rise >> 3);
    P.x += Math.max(-1, Math.min(1, x - P.x)); P.y -= 2;
    if (P.y > -30) return;
    Object.assign(this, { under: false, rise: 0, fade: 24 }); world = solid;
    P.y = GROUND * T - 14 - P.h; P.vy = -3.5; P.dir = -1; Sound.play('jump'); burst(P.x + 5, GROUND * T - 14, ['#6b4226', '#8a5a34', '#8fdc7c'], 12);
  },
  drawMud(x, y, w) {
    const t = reducedMotion ? 0 : Game.time;
    for (let i = 0; i < w; i++) { const up = Math.round(Math.sin((i + t / 5) / 6)); rect(ctx, '#24102f', x + i, y + up, 1, 1); rect(ctx, '#8a5a34', x + i, y + up + 1, 1, 2); rect(ctx, '#6b4226', x + i, y + up + 3, 1, 6); rect(ctx, '#4a2c1a', x + i, y + up + 9, 1, VH); }
    for (const [a, n] of [[9, 0], [27, 50], [46, 95]]) { const k = (t + n) % 140; if (k < 40 && a < w - 6) { const r = k < 14 ? 2 : 4; rect(ctx, '#24102f', x + a - 1, y - r, r + 2, r); rect(ctx, '#8a5a34', x + a, y - r + 1, r, r); rect(ctx, '#c98a4b', x + a, y - r + 1, 1, 1); } }
  },
  // over the player: the mud closes above your head, and the dark before and after the cave
  drawFront(c, oy) {
    const [mx, mw] = LEVEL.secrets.mud, x = mx * T - c;
    if (!this.under && x < VW && x + mw * T > 0) { Polder.hide(x, oy + GROUND * T + 4, mw * T, VH); this.drawMud(x, oy + GROUND * T + 3, mw * T); }
    if (this.fade) { Polder.cast(() => { ctx.globalAlpha = Math.min(1, Math.ceil(this.fade / 5) / 4); rect(ctx, '#24102f', 0, 0, VW, VH); ctx.globalAlpha = 1; }); }
  },
  drawCave(c, oy) {
    const { cave: [from, to, roof, lx], mud: [mx, mw] } = LEVEL.secrets, t = reducedMotion ? 0 : Game.time, INK = '#24102f', n = i => (i * 7919 + (i * i * 31) % 977) % 101;
    const x0 = from * T - c, x1 = to * T - c, y0 = oy + roof * T, y1 = oy + GROUND * T, hole = mx * T - c;
    rect(ctx, '#0a3c40', 0, 0, VW, VH);
    for (let i = Math.floor(c / 12); i <= (c + VW) / 12; i++) for (let j = 0; j < VH / 14; j++) { const k = n(i * 13 + j); if (k % 3 === 0) { rect(ctx, '#0d4a4a', i * 12 - c + k % 7, j * 14 + k % 5, 4, 1); rect(ctx, '#072e33', i * 12 - c + k % 7, j * 14 + k % 5 + 1, 4, 1); } }
    // the room, and the shafts to the pool and to the stump
    const shafts = [[hole, mw * T], [lx * T - c, T]];
    for (const [x, w] of shafts) { rect(ctx, INK, x - 1, 0, w + 2, y0 + 2); rect(ctx, '#12302a', x, 0, w, y0 + 2); }
    rect(ctx, INK, x0 - 1, y0 - 1, x1 - x0 + 2, y1 - y0 + 2); rect(ctx, '#12302a', x0, y0, x1 - x0, y1 - y0);
    for (const [x, w] of shafts) rect(ctx, '#12302a', x, y0 - 2, w, 3);
    rect(ctx, '#1a4335', x0, y0 + 46, x1 - x0, y1 - y0 - 46); rect(ctx, '#23573f', x0, y0 + 88, x1 - x0, y1 - y0 - 88);
    for (let i = 0; i < (x1 - x0) / 2; i++) { rect(ctx, '#1a4335', x0 + i * 2, y0 + 45 - i % 2, 1, 1); rect(ctx, '#23573f', x0 + i * 2, y0 + 87 - i % 2, 1, 1); }
    // roots and drips under the pool
    for (let i = 0; i < 9; i++) { const x = hole + 3 + i * 7, h = 8 + n(i + 3) % 22; rect(ctx, '#54291b', x, y0 - 6, 2, h); rect(ctx, '#9a5a2c', x, y0 - 6, 1, h - 3); }
    for (let i = 0; i < 3; i++) { const k = (t + i * 47) % 130, y = y0 + 12 + k * k / 60; if (k < 80 && y < y1 - 3) rect(ctx, '#8a5a34', hole + 12 + i * 19, Math.round(y), 2, 3); }
    // stones hanging from the ceiling
    for (const a of [30, 46, 158, 172, 193]) { const x = x0 + a, h = 7 + n(a) % 9; if (a < x1 - x0 - 8) for (let j = 0; j < h; j++) { const w = Math.max(1, Math.round((h - j) / 2)); rect(ctx, INK, x - (w >> 1) - 1, y0 + j, w + 2, 1); rect(ctx, '#0d4a4a', x - (w >> 1), y0 + j, w, 1); } }
    // ladder
    const l = lx * T - c + 1; for (let y = y1 - 4; y > -8; y -= 8) { rect(ctx, INK, l, y - 1, 14, 4); rect(ctx, '#c98a4b', l + 1, y, 12, 2); } for (const a of [0, 11]) { rect(ctx, INK, l + a - 1, 0, 4, y1); rect(ctx, '#ffd23f', l + a, 0, 2, y1); rect(ctx, '#d98f1c', l + a + 1, 0, 1, y1); }
    // muddy floor
    rect(ctx, INK, 0, y1, VW, 1); rect(ctx, '#8a5a34', 0, y1 + 1, VW, 2); rect(ctx, '#6b4226', 0, y1 + 3, VW, 9); rect(ctx, '#4a2c1a', 0, y1 + 12, VW, VH);
    rect(ctx, '#0a3c40', 0, y1, Math.max(0, x0 - 1), VH); if (x1 + 1 < VW) rect(ctx, '#0a3c40', x1 + 1, y1, VW, VH);
    for (let i = 0; i < 30; i++) { const x = x0 + n(i) * 2 + i % 5; if (x < x1 - 5) rect(ctx, i % 2 ? '#8a5a34' : '#3a1c12', x, y1 + 6 + n(i + 40) % 26, 4, 1); }
    // toadstools
    for (const [a, k] of [[62, '#e5344e'], [72, '#e5344e'], [150, '#58d0e0'], [198, '#58d0e0']]) { const x = x0 + a, h = 5 + a % 4; rect(ctx, INK, x + 2, y1 - h, 4, h); rect(ctx, '#fff0d0', x + 3, y1 - h, 2, h); rect(ctx, INK, x - 1, y1 - h - 4, 10, 5); rect(ctx, INK, x, y1 - h - 5, 8, 1); rect(ctx, k, x, y1 - h - 4, 8, 3); rect(ctx, '#ffffff', x + 1, y1 - h - 3, 2, 1); rect(ctx, '#ffffff', x + 5, y1 - h - 4, 2, 1); }
    for (let i = 0; i < 7; i++) { const k = (t + i * 31) % 160; if (k < 90) rect(ctx, k > 20 && k < 70 ? '#d8f08a' : '#8fdc7c', Math.round(x0 + 14 + i * 28 + Math.sin(t / 50 + i) * 8), Math.round(y0 + 24 + i * 23 % 70 + Math.cos(t / 40 + i) * 5), 1, 1); } // fireflies
    if (this.ready('swamp')) { const [x, y] = this.spot('swamp'); ctx.drawImage(sprites.glow, x - c - 26, oy + y - 26); this.drawPrize('swamp', c, oy); }
  },

  drawPrize(id, c, oy) {
    const [x, y] = this.spot(id), s = this.art.prizes[id], t = Game.time, bob = reducedMotion ? 0 : Math.round(Math.sin(t / 14));
    ctx.drawImage(sprites.warm, x - 11 - c, oy + y - 11);
    ctx.drawImage(s, x - (s.width >> 1) - c, oy + y - (s.height >> 1) + bob);
    if (!reducedMotion && t % 50 < 16) star(x - c + 6, oy + y - 5, t % 50 >> 3 & 1 ? 2 : 1);
  },
  draw(c, oy) {
    const { egg, rook: [, right, left], bridge: [bx, by, bw], bomber: [hx, hw] } = LEVEL.secrets, top = oy + GROUND * T, INK = '#24102f', t = Game.time;
    // a strip of chessboard
    for (let x = left; x < right + 2; x++) rect(ctx, x >> 1 & 1 ? '#fff0d0' : '#7a3fc0', x * T - c, top + 1, T, 4);
    ctx.drawImage(this.art.rook, Math.round((this.rook + (this.from - this.rook) * (this.slid / this.slide0) ** 2) * T) - c, top - 48);
    if (this.pawn) ctx.drawImage(this.art.pawn, Math.round(this.pawn.x) - c, oy + Math.round(this.pawn.y)); else if (!this.open) ctx.drawImage(this.art.pawn, left * T + 5 - c, top - 24);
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
      if (left || right) { const x = right ? VW - 16 : 6, y = Math.max(8, sy - 4), push = reducedMotion ? 0 : t >> 4 & 1; ctx.save(); ctx.translate(x + (right ? 10 + push : -push), y); if (right) ctx.scale(-1, 1); for (const [a, b] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) paint(ctx, ARROW, a, b, { W: '#24102f' }); paint(ctx, ARROW, 0, 0, { W: '#ffd23f' }); ctx.restore(); }
    }
    for (const id of ['rook', 'bomb']) if (this.ready(id)) this.drawPrize(id, c, oy);
    this.drawGhost(c, oy);
    if (this.away) { const { x, y, dir, t: n } = this.away; this.drawDuck(x + dir * n * 2 - c, oy + y - n * 1.6, dir < 0, n >> 2 & 1); }
  },
  drawGhost(c, oy) { Polder.cast(() => this.paintGhost(c, oy)); },
  paintGhost(c, oy) {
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
  drawDuck(...where) { Polder.cast(() => this.paintDuck(...where)); },
  paintDuck(x, y, flip, wing) { // x is the middle, y the feet
    ctx.save(); ctx.translate(Math.round(x), Math.round(y) - 19); if (flip) ctx.scale(-1, 1);
    ctx.drawImage(this.art.duck, -12, 0); ctx.drawImage(this.art.wings[wing], -6, wing ? 9 : 3); ctx.restore();
  },
  drawRide(x, y) {
    const beat = this.flap < 7 && !reducedMotion ? 0 : 1; // wings up at every flap
    person(Game.costume, 'idle', x - (P.dir < 0 ? -1 : 1), y - 5, P.dir < 0);
    if (this.ride > 90 || this.ride >> 3 & 1) this.drawDuck(x, y, P.dir < 0, beat);
  },
};
const DUCK_ROOM = [112, 142]; // how far it flies from its egg
const DUCK_TIME = 420; // steps, 60 a second: one timer for the whole ride, whatever you go for first
