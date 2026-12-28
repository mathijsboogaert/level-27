// The fun stuff: presents to bump, balloons to bounce on, disco mode, combos, the ghost of your
// best run, dust and fireworks. game.js calls these; the positions are in its LEVEL list.
const GIFT = ['...oooo..oooo', '..oyYYYooYYYyo', '..oYooWYYYooYo', 'ooooooyYYyoooooo', 'oWMMMMoWYoMMMMmo', 'ommmmmoYyommmmmo', 'oooooooooooooooo', '.oaRRRoWYoRRRro', '.oaRWRoYYoRWRro', '.oaRRRoYYoRRRro', '.oaRRRoYYoRRRro', '.oaRWRoYYoRWRro', '.oaRRRoYYoRRRro', '.oRRRRoYyoRRRro', '.orrrroyyorrrro', '.oooooooooooooo'];
const GIFT_OPEN = ['', '', '', '', '', '', 'oooooooooooooooo', '.onnnnnnnnnnnno', '.orrrroyyorrrro', '.oaRRRoYYoRRRro', '.oaRWRoYYoRWRro', '.oaRRRoYYoRRRro', '.oaRRRoYYoRRRro', '.oRRRRoYyoRRRro', '.orrrroyyorrrro', '.oooooooooooooo'];
const BALLOON = ['....oooooo', '..oolXXXXXoo', '.olXXXXXXXXXo', '.olWWXXXXXXxo', 'olWWWXXXXXXXxo', 'olWWXXXXXXXXxo', 'olXXXXXXXXXXxo', 'oXXXXXXXXXXXxo', '.oXXXXXXXXXxo', '.oXXXXXXXXxxo', '..oXXXXXXxxo', '...oxXXXxxo', '....ooxxoo', '.....olxo', '.....oooo', '......o', '.......o', '......o'];
const MIRROR_BALL = ['....ooooo', '..ooWWSCSoo', '.oWWDSWDCSDo', '.oWWDSSDMSDo', 'oDDDDDDDDDDDo', 'oWSDCWDSSDSDo', 'oWCDSSDWMDDDo', 'oDDDDDDDDDDDo', 'oSSDMSDSCDDDo', '.oSDSCDDSDDo', '.oDDDDDDDDDo', '..ooDSDDDoo', '....ooooo'];
const BALLOON_COLORS = ['#ff6fa3', '#58d0e0', '#ffd23f', '#3fae5a'];

const DISCO_TIME = 420; // steps, 60 a second
const Fun = {
  disco: 0, freeze: 0, chain: 0, run: 0, pelletRun: 0, pelletAt: 0, candleRun: 0, candleAt: -999, finale: 0,
  opened: new Set(), balloons: [], trail: [], rec: [], splits: [], ghost: null,
  art: null,

  reset() {
    Object.assign(this, { disco: 0, freeze: 0, chain: 0, run: 0, pelletRun: 0, finale: 0, trail: [], rec: [], splits: [] });
    this.opened.clear();
    this.balloons = LEVEL.balloons.map(([x, y], i) => ({ x: x * T, y: y * T, gone: 0, color: i % 4 }));
    this.art ??= { gift: toSprite(GIFT, 16, 16), open: toSprite(GIFT_OPEN, 16, 16), ball: toSprite(MIRROR_BALL, 13, 13), balloons: BALLOON_COLORS.map(X => toSprite(BALLOON, 14, 18, { ...PAL, X, x: mix(X, '#24102f', 0.3), l: mix(X, '#ffffff', 0.45) })) };
  },
  buzz(ms) { try { navigator.vibrate?.(ms); } catch {} },
  hit(freeze) { if (!reducedMotion) this.freeze = freeze; },
  dust(x, y, n, dir = 0) { for (let i = 0; i < n; i++) bits.push({ x, y: y - 2, vx: (i % 2 ? 0.5 : -0.5) * (1 + i % 3 * 0.4) - dir * 0.6, vy: -0.3 - i % 3 * 0.25, g: 0.02, life: 12 + i % 5, c: i % 3 ? '#fff0d0' : '#e3c48f' }); },

  // keep running the same way and you get faster, stop or turn and it's gone
  topSpeed(want) {
    if (!want || want * P.vx < 0 || (P.ground && Math.abs(P.vx) < 1)) this.run = 0; else if (P.ground) this.run++;
    if (P.ground && this.run > 45 && Game.time % 9 === 0) this.dust(P.x + 5 - want * 5, P.y + P.h, 2, want);
    return 1.75 + Math.min(0.5, Math.max(0, this.run - 20) * 0.02) + (this.disco ? 0.35 : 0);
  },
  // every mob you hit before touching the ground again is worth more: 200, 400, 600...
  mob(c, x, y) {
    this.chain++; c.dead = 1; c.y = GROUND * T - 16;
    if (!c.paid) score(200 * Math.min(this.chain, 5), x, y);
    c.paid = true;
    if (this.chain > 1) floats.push({ x: x - 10, y: y - 9, text: 'COMBO X' + this.chain, life: 45 });
    Sound.play('stomp', this.chain - 1); this.hit(4); this.buzz(15);
  },
  open(i, j) {
    const key = i + ',' + j;
    if (this.opened.has(key)) return Sound.play('bump');
    this.opened.add(key);
    const x = i * T + 8, y = j * T, what = LEVEL.gifts.find(g => g[0] === i && g[1] === j)[2];
    burst(x, y, bulbs, 16); this.hit(3); this.buzz(20);
    if (what === 'life') { Game.lives++; Sound.play('win'); Game.onLives(1); }
    else if (what === 'disco') { this.disco = DISCO_TIME; Sound.play('candle'); Sound.music('disco'); Game.onDisco(); }
    else { score(500, x, y); Sound.play('gift'); }
  },
  record() {
    if (Game.ticks % 6 === 1) this.rec.push(Math.round(P.x), Math.round(P.y));
    const n = this.splits.length, cp = LEVEL.splits[n];
    if (cp && P.x > cp * T) { this.splits.push(Game.ticks); if (this.ghost?.splits[n]) Game.onSplit((Game.ticks - this.ghost.splits[n]) / 60); }
  },

  // candles in quick succession climb in pitch
  streak() { this.candleRun = Game.time - this.candleAt < 150 ? this.candleRun + 1 : 0; this.candleAt = Game.time; return Math.min(this.candleRun, 9); },

  // once per step while playing, after the player has moved
  step() {
    if (P.ground && this.chain) this.chain = 0;
    if (this.disco) {
      if (--this.disco === 0) Sound.music('walk');
      if (Game.time % 4 === 0) { this.trail.unshift([P.x, P.y, P.dir]); this.trail.length = Math.min(this.trail.length, 3); }
    } else this.trail = [];
    for (const b of this.balloons) {
      if (b.gone) { b.gone--; continue; }
      if (Secrets.ride || P.vy <= 0 || Math.abs(b.x + 8 - P.x - 5) > 13 || P.y + P.h < b.y || P.y + P.h > b.y + 13) continue;
      b.gone = 150; P.vy = -6.2; P.boost = true; P.ground = false; P.coyote = 0;
      Sound.play('pop'); this.buzz(10); burst(b.x + 8, b.y + 6, [BALLOON_COLORS[b.color], '#ffffff'], 10);
    }
  },
  // jumping into the corner of a block slides you past it instead of stopping you
  nudge(ny) {
    for (const d of [1, 2, 3, 4, 5]) for (const s of [d, -d]) if (!blocked(P.x + s, ny, P.w, P.h)) { P.x += s; return true; }
    return false;
  },
  fireworks() {
    if (!this.finale) return;
    if (--this.finale % 14 === 0) {
      const n = this.finale / 14;
      burst(cam + VW * (0.2 + (n * 0.37) % 0.65), GROUND * T - 110 - (n * 29) % 50, [bulbs[n % 4], '#ffffff', bulbs[(n + 1) % 4]], 22); Sound.play('pop');
    }
  },

  drawFloor(c, oy) { // the street becomes a dance floor
    if (!this.disco) return;
    const beat = reducedMotion ? 0 : Game.time >> 4;
    ctx.globalAlpha = this.disco < 90 && !reducedMotion && this.disco >> 3 & 1 ? 0.2 : 0.6;
    for (let x = Math.floor(c / T); x <= (c + VW) / T; x++) if (at(x, GROUND)) rect(ctx, bulbs[(x + beat) % 4], x * T - c + 1, oy + GROUND * T + 1, T - 2, T);
    ctx.globalAlpha = 1;
  },
  drawThings(c, oy) {
    const t = Game.time, bob = n => reducedMotion ? 0 : Math.round(Math.sin(t / 18 + n));
    for (const [x, y] of LEVEL.gifts) ctx.drawImage(this.opened.has(x + ',' + y) ? this.art.open : this.art.gift, x * T - c, oy + y * T);
    this.balloons.forEach((b, i) => { if (!b.gone) ctx.drawImage(this.art.balloons[b.color], b.x - c + 1, oy + b.y + bob(i)); });
    const g = this.ghost?.path, n = Math.floor(Game.ticks / 6) * 2;
    if (Game.mode === 'play' && g && Game.ticks && n + 3 < g.length) {
      const f = Game.ticks % 6 / 6, x = g[n] + (g[n + 2] - g[n]) * f, y = g[n + 1] + (g[n + 3] - g[n + 1]) * f, dx = g[n + 2] - g[n], dy = g[n + 3] - g[n + 1];
      ctx.globalAlpha = 0.4;
      person('ghost', dy ? (dy < 0 ? 'jump' : 'fall') : dx ? 'walk' + (Math.floor(x / 9) % 4 + 4) % 4 : 'idle', Math.round(x) + 5 - c, oy + Math.round(y) + P.h, dx < 0);
      ctx.globalAlpha = 1;
    }
    if (this.disco && Game.mode === 'play') {
      this.trail.forEach(([x, y, d], i) => { ctx.globalAlpha = 0.45 - i * 0.12; person(Game.costume, P.ground ? 'walk' + (Math.floor(x / 9) % 4 + 4) % 4 : 'jump', Math.round(x) + 5 - c, oy + Math.round(y) + P.h, d < 0); });
      ctx.globalAlpha = 1;
      if (this.disco > 90 || this.disco >> 3 & 1) { // the mirror ball hangs over you
        const x = Math.round(P.x) + 5 - c, y = Math.round(oy + P.y) - 38;
        rect(ctx, '#24102f', x, 0, 1, Math.max(0, y)); ctx.drawImage(this.art.ball, x - 6, y);
        if (!reducedMotion) for (let i = 0; i < 6; i++) { const a = t / 20 + i * 1.05; rect(ctx, bulbs[i % 4], Math.round(x + Math.cos(a) * 26), Math.round(y + 6 + Math.sin(a) * 14), 2, 2); }
      }
    }
  },
};
