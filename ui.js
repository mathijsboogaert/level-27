// Screens around the game: welcome, scroll, dressing room, name, RSVP. Talks to the guest list.
{
  const $ = id => document.getElementById(id);
  const store = { get: k => { try { return JSON.parse(localStorage.getItem('party27:' + k)); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem('party27:' + k, JSON.stringify(v)); } catch {} } };
  const el = (tag, textContent) => Object.assign(document.createElement(tag), { textContent });
  // numbers as tiles: [icon, value, what it is]
  const stats = (id, list) => $(id).replaceChildren(...list.map(([name, value, what]) => { const d = document.createElement('div'); d.setAttribute('role', 'img'); d.setAttribute('aria-label', `${what}: ${value}`); d.append(icon(name), el('span', String(value))); return d; }));
  const plain = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[\s-]+/g, ' ').trim();
  const starts = (name, typed) => { const n = plain(name), t = plain(typed); return !!t && (n.startsWith(t) || n.split(' ').some(w => w.startsWith(t))); };
  let guest = null; // { name, rsvp, reply, time, points, host, solo }. solo = the host, without a row in the guest list

  // ---- guest list: the Google Sheet, or this device while there is none ----
  const localBoard = () => {
    try { return Object.keys(localStorage).filter(k => k.startsWith('party27:guest:')).map(k => JSON.parse(localStorage[k])).filter(g => g.time).map(({ name, time, points, goingAs, rsvp, drawing }) => ({ name, time, points, drawing, goingAs: !rsvp ? goingAs : rsvp.coming === 'yes' ? rsvp.goingAs : '' })); } catch { return []; }
  };
  async function ask(body) {
    if (!PARTY.api) {
      const key = plain(body.name), saved = store.get('guest:' + key) || {};
      if (body.action === 'enter') {
        const listed = (PARTY.previewGuests || [body.name.trim()]).find(n => plain(n) === key);
        return listed ? { ok: true, ...saved, name: listed } : { ok: false, reason: 'unknown' };
      }
      if (body.action === 'names') return { ok: true, names: (PARTY.previewGuests || []).filter(n => starts(n, body.letter)) };
      if (body.action === 'board') return { ok: true, board: localBoard() };
      const { time, points } = body.run || {}, best = time ? { time: Math.min(saved.time || time, time), points: Math.max(saved.points || 0, points) } : {};
      store.set('guest:' + key, { ...saved, name: body.name, ...best, ...(body.goingAs && { goingAs: body.goingAs }), ...(body.rsvp && { rsvp: body.rsvp }) });
      return { ok: true, board: localBoard() };
    }
    // text/plain keeps the browser from sending a preflight, which Apps Script can't answer
    const res = await fetch(PARTY.api, { method: 'POST', body: JSON.stringify(body), signal: AbortSignal.timeout(20000) });
    if (!res.ok) throw new Error(res.status);
    return res.json();
  }

  // ---- screens ----
  const panels = ['title', 'scroll', 'menu', 'over', 'booth', 'who', 'rsvp', 'home', 'rent'];
  function show(panel, mode) {
    panels.forEach(p => { $(p).hidden = p !== panel; });
    Game.mode = mode; document.body.dataset.mode = mode;
    $('hud').hidden = mode !== 'play' && mode !== 'rent'; // the clock stays in view, standing still
    $('toast').classList.remove('show');
    Game.keys = {};
    measure();
    if (panel && panel !== 'title') { $(panel).scrollTop = 0; $(panel).querySelector('[tabindex="-1"]')?.focus({ preventScroll: true }); }
    else document.activeElement?.blur();
  }
  // centred things can land on half an art pixel: move them onto the grid
  function snap(e) {
    if (!e) return;
    e.style.translate = '';
    const r = e.getBoundingClientRect(), off = v => { const d = v / Game.px - Math.floor(v / Game.px + 0.01); return -Math.max(0, d) * Game.px; };
    // panels at the bottom go down instead of up, so nothing shows underneath
    const x = off(r.left), y = off(r.top); e.style.translate = `${x}px ${e.matches('.low') && y < -0.01 ? y + Game.px : y}px`;
  }
  // panels along the bottom push the scene up instead of covering it. The rent leaves it where it is, you're in the middle of a run
  function measure() {
    const p = Game.mode !== 'rent' && document.querySelector('.panel.low:not([hidden]), .panel.clear:not([hidden])');
    Game.lift = p ? Math.ceil((innerHeight - p.getBoundingClientRect().top) / Game.px) - (p.classList.contains('clear') ? 24 : 26) : 0;
    snap(document.querySelector('.panel:not([hidden])')); document.querySelectorAll('#title h1, #title button').forEach(snap);
  }
  // keep bottom panels above the on-screen keyboard
  self.visualViewport?.addEventListener('resize', () => {
    const v = visualViewport, covered = innerHeight - v.height * v.scale;
    document.documentElement.style.setProperty('--keyboard', (covered > 80 ? Math.round(covered) : 0) + 'px'); measure();
  });
  addEventListener('resize', measure);
  document.fonts?.ready.then(measure);

  function play() {
    if (!guest) return who('play');
    Sound.unlock(); Sound.music('walk');
    Game.hasScroll ||= !!(guest.time || guest.rsvp); // been here before: they know the invite
    Fun.ghost = store.get('ghost:' + plain(guest.name));
    reset();
    if (outfit.trim() || store.get(lookKey())) Game.dressed = true; // been in the dressing room
    count(); lives(); show(null, 'play');
    toast(guest.time ? `Time to beat: ${clock(guest.time)}` : Game.hasScroll ? '27 candles. Get them all!' : `Hi ${guest.name}! Go find your invite!`, guest.time ? 'stopwatch' : Game.hasScroll ? 'candle' : 'scroll');
    setTimeout(rival, 1200);
  }
  // the next one up on the leaderboard, so there's always someone to chase
  async function rival() {
    if (!guest.time) return;
    const me = plain(guest.name), run = Fun.rec;
    try {
      const rows = ((await ask({ action: 'board', name: guest.name })).board || []).filter(x => plain(x.name) !== me && x.time < guest.time).sort((a, b) => b.time - a.time);
      if (rows[0] && Fun.rec === run && Game.mode === 'play') toast(`Next victim: ${called(rows[0])}, ${clock(rows[0].time)}`, 'trophy');
    } catch {}
  }
  $('play').addEventListener('click', play);
  $('again').addEventListener('click', play);
  $('retry').addEventListener('click', play);
  $('overHome').addEventListener('click', () => home(welcome()));
  $('stage').addEventListener('click', () => { if (Game.mode === 'title' && !$('title').hidden) play(); });

  // ---- score: best time and most points, on this device at once and in the guest list right after ----
  const PENALTY = 5; // seconds per candle you left behind
  const clock = sec => { const t = Math.round(sec * 10); return `${Math.floor(t / 600)}:${String(Math.floor(t / 10) % 60).padStart(2, '0')}.${t % 10}`; };
  const scoreKey = () => 'score:' + plain(guest.name);
  // Runs wait on this device until the guest list has them. It checks each one (see guest-list.gs) and only the
  // guest list knows the real best: a score that's deleted there stays deleted.
  const sending = {};
  function sendScore() {
    if (guest.solo) return Promise.resolve({ board: null });
    const key = scoreKey();
    return sending[key] ??= deliver(guest, key, outfit.trim()).finally(() => { delete sending[key]; });
  }
  async function deliver(me, key, goingAs) {
    const saved = () => store.get(key) || {};
    let refused = false;
    for (let run; (run = saved().runs?.[0]);) {
      const r = await ask({ action: 'score', name: me.name, run, goingAs });
      if (!r.ok && r.reason !== 'unlikely') throw new Error(r.reason);
      store.set(key, { ...saved(), runs: saved().runs.slice(1), wear: !r.ok && !!goingAs });
      if (!r.ok) { refused = true; me.time = r.time; me.points = r.points; store.set('ghost:' + plain(me.name), null); }
    }
    const wear = saved().wear, r = await ask(wear ? { action: 'wear', name: me.name, goingAs } : { action: 'board', name: me.name });
    if (!r.ok) throw new Error(r.reason);
    if (wear) store.set(key, { ...saved(), wear: false });
    return { ...r, refused };
  }
  // on the leaderboard people go by their costume, until they have one it's just their name
  const called = x => x.goingAs || x.name;
  // hand-made drawings of costumes, see outfits/README.md. Resolves to a canvas without the empty edges, or null
  const drawings = {};
  const drawing = file => {
    const name = String(file || '').trim().toLowerCase().replace(/\.png$/, '');
    if (!/^[a-z0-9 _-]+$/.test(name)) return Promise.resolve(null);
    return drawings[name] ??= new Promise(done => {
      const img = new Image();
      img.onerror = () => { delete drawings[name]; done(null); };
      img.onload = () => {
        const cv = makeCanvas(img.width, img.height), c = cv.getContext('2d'); c.drawImage(img, 0, 0);
        const px = c.getImageData(0, 0, cv.width, cv.height).data, xs = [], ys = [];
        for (let i = 3; i < px.length; i += 4) if (px[i]) { xs.push((i >> 2) % cv.width); ys.push(Math.floor((i >> 2) / cv.width)); }
        const min = a => a.reduce((m, v) => Math.min(m, v), Infinity), max = a => a.reduce((m, v) => Math.max(m, v), 0);
        const x = min(xs), y = min(ys), w = max(xs) - x + 1, h = max(ys) - y + 1;
        if (!xs.length || w > 32 || h > 40) { console.warn(`outfits/${name}.png is ${w} x ${h} pixels, 32 x 40 is the most that fits`); return done(null); }
        const cut = makeCanvas(w, h); cut.getContext('2d').drawImage(cv, -x, -y); done(cut);
      };
      img.src = `outfits/${encodeURIComponent(name)}.png`;
    });
  };
  // fastest first: the top three and you, or everyone
  let everyone = false;
  $('allScores').addEventListener('click', () => { everyone = true; board(); });
  async function board() {
    if (!$('board').tBodies[0].rows.length) { $('board').hidden = true; $('boardNote').textContent = 'Counting the scores'; }
    const mine = { name: guest.name, time: guest.time, points: guest.points, goingAs: guest.rsvp?.coming === 'no' ? '' : outfit.trim() };
    let rows;
    try {
      const sent = await sendScore();
      rows = sent.board || (await ask({ action: 'board', name: guest.name })).board || [];
      mine.time = guest.time; mine.points = guest.points;
      $('boardNote').textContent = sent.refused ? `The referee doesn't believe that score. Was it real? Ask ${PARTY.host}.` : ''; $('boardSmall').textContent = PARTY.api ? '' : 'Preview: this device only.';
    } catch { rows = []; $('boardNote').textContent = "Can't reach the leaderboard. Your score is safe here and gets sent next time."; }
    if (mine.time && !rows.some(x => plain(x.name) === plain(mine.name))) rows.push(mine);
    rows.sort((a, b) => a.time - b.time);
    const at = rows.findIndex(x => plain(x.name) === plain(mine.name));
    if (at >= 0) { rows[at] = { ...rows[at], goingAs: mine.goingAs || rows[at].goingAs }; guest.drawing = rows[at].drawing; showDrawing(); }
    const shown = rows.map((x, i) => ({ ...x, place: i + 1 })).filter((x, i) => everyone || i < 3 || i === at);
    $('allScores').hidden = shown.length === rows.length;
    $('board').tBodies[0].replaceChildren(...shown.map(x => {
      const tr = document.createElement('tr'); tr.className = x.place === at + 1 ? 'me' : '';
      const name = el('span'); name.className = 'called'; name.append(el('b', called(x))); if (x.goingAs) name.append(el('small', x.name));
      const who = document.createElement('td'), points = document.createElement('td'), line = document.createElement('div'), place = ['first', 'second', 'third'][x.place - 1];
      line.append(place ? icon(place) : el('span', String(x.place)), name); who.append(line);
      drawing(x.drawing).then(d => { if (d) { const cv = makeCanvas(16, 16); cv.getContext('2d').drawImage(d, 8 - (d.width >> 1), Math.max(0, 16 - d.height)); cv.className = 'bust'; line.append(cv); } }); points.className = 'small'; points.textContent = x.points;
      tr.append(who, el('td', clock(x.time)), points);
      return tr;
    }));
    if (at > 0) $('boardNote').textContent = `${(Math.ceil((rows[at].time - rows[at - 1].time) * 10) / 10 + 0.1).toFixed(1)} s faster and ${called(rows[at - 1])} is toast. ` + $('boardNote').textContent;
    $('board').hidden = !rows.length;
    if (!rows.length && !$('boardNote').textContent) $('boardNote').textContent = 'Nobody has finished yet. Be the first!';
    measure();
  }
  function finish() {
    const missed = 27 - Game.candles, secrets = Secrets.found.size, time = Math.round(Math.max(11, Game.ticks / 60 + missed * PENALTY - secrets * SECRET_SECONDS) * 10) / 10, before = guest.time, pointsBefore = guest.points;
    if (!before || time < before || !Fun.ghost) store.set('ghost:' + plain(guest.name), { path: Fun.rec, splits: Fun.splits }); // race this run next time
    guest.time = before ? Math.min(before, time) : time;
    guest.points = Math.max(guest.points || 0, Game.points);
    guest.candles = Math.max(guest.candles || 0, Game.candles);
    const old = store.get(scoreKey()) || {}, better = !before || time < before || Game.points > (pointsBefore || 0);
    const run = { time, points: Game.points, ticks: Game.ticks, candles: [...Game.taken], secrets: [...Secrets.found], path: Fun.rec, ...(guest.host && { counts: !guest.solo }) };
    store.set(scoreKey(), { ...old, candles: guest.candles, wear: !!outfit.trim(), runs: better ? [...(old.runs || []), run].slice(-4) : old.runs });
    home({ icon: 'trophy', title: !missed ? 'You beat the game!' : before && time < before ? 'New best time!' : 'You made it!', stats: [['stopwatch', clock(time), 'Time'], ['star', Game.points, 'Points']],
      text: (missed ? `+${missed * PENALTY} s for ${missed} missed ${missed === 1 ? 'candle' : 'candles'}.` : 'Not a single candle missed. Show-off.') + (secrets ? ` -${secrets * SECRET_SECONDS} s for ${secrets} ${secrets === 1 ? 'secret' : 'secrets'}.` : '') + (fresh ? ' Your dressing room has something new.' : '') });
    fresh = false;
  }
  setInterval(() => { if (Game.mode === 'play') { $('clock').textContent = clock(Game.ticks / 60).slice(0, -2); $('points').textContent = Game.points; } }, 100);

  // ---- how to play: in the sky, the first time on this device ----
  let cue = '';
  function hint() {
    const x = P.x + 5, goal = LEVEL.scroll[0] * T + 8, past = x > goal + 4 * T;
    if (Game.mode === 'play' && past && Game.hasScroll) store.set('knows', true);
    const now = Game.mode === 'play' && Secrets.ready('duck') ? 'fly' : Game.mode !== 'play' || store.get('knows') ? '' : Math.abs(x - goal) < 2.5 * T ? 'jump' : x < goal ? 'right' : 'left';
    if (now === 'fly') $('hint').style.top = Math.round(Math.min(Game.oy + GROUND * T + 25, VH - 24)) * Game.px + 'px'; // on the ground, the gift needs the sky
    else if (now) $('hint').style.top = Math.round(Math.max(Game.oy + 2 * T, ($('toast').offsetTop + $('toast').offsetHeight) / Game.px + 6)) * Game.px + 'px';
    if (now === cue) return;
    cue = now; $('hint').hidden = !now;
    document.querySelectorAll('#pad [data-key]').forEach(b => b.classList.toggle('cue', b.dataset.key === (now === 'fly' ? 'jump' : now)));
    if (!now) return;
    const key = Object.assign(el('kbd'), { className: now }); key.append(icon({ jump: 'up', fly: 'up' }[now] || now)); key.setAttribute('aria-label', now === 'right' || now === 'left' ? now + ' arrow' : 'up arrow');
    $('hint').className = now;
    $('hint').replaceChildren(now === 'fly' ? 'Hold ' : 'Press ', key, now === 'fly' ? ' to fly to the gift' : now === 'jump' ? ' to jump' : ` to go ${now}`);
  }
  setInterval(hint, 100);

  // ---- during play ----
  const count = () => { $('count').textContent = `${Game.candles}/27`; $('count').setAttribute('aria-label', `${Game.candles} of 27 candles`); };
  let toastTimer;
  function toast(text, name, ms = 2600) {
    $('toast').replaceChildren(...(name ? [icon(name)] : []), el('span', text)); $('toast').classList.add('show');
    // the box hugs the longest line, also when the text wraps
    const span = $('toast').lastChild, r = document.createRange(); r.selectNodeContents(span); span.style.width = Math.ceil(r.getBoundingClientRect().width / Game.px) * Game.px + 'px';
    clearTimeout(toastTimer); toastTimer = setTimeout(() => $('toast').classList.remove('show'), ms);
  }
  Game.onCandle = () => { count(); if (Game.candles === 27) toast('All 27! Now run to the party!', 'cake'); };
  function lives() {
    $('lives').replaceChildren(...Array.from({ length: Game.lives }, () => { const c = makeCanvas(11, 10); paint(c.getContext('2d'), HEART, 0, 0); return c; }));
    $('lives').setAttribute('aria-label', `${Game.lives} lives`);
  }
  Game.onLives = change => { lives(); if (change > 0) toast('Extra life! Spend it wisely.', 'heart'); };
  Game.onOver = () => {
    Sound.music('');
    stats('overStats', [['candle', `${Game.candles}/27`, 'Candles'], ['star', Game.points, 'Points']]);
    $('overText').textContent = `Try again, or just tell ${PARTY.host} you're coming.`;
    Game.candles = 0;
    setTimeout(() => { if (Game.mode === 'over') show('over', 'over'); }, 700);
  };
  Game.onNearBooth = () => {
    const n = 27 - Game.candles;
    if (n) toast(`You missed ${n} ${n === 1 ? 'candle' : 'candles'}! Go back?`, 'candle'); else if (!Game.dressed) toast('Now, what to wear?', 'shirt');
  };
  Game.onDisco = () => toast('Disco mode! Make a smoothie!', 'disco');
  Game.onSplit = diff => toast(Math.abs(diff) < 0.05 ? 'Neck and neck with yourself!' : `${Math.abs(diff).toFixed(1)} s ${diff < 0 ? 'ahead of' : 'behind'} your best`, 'flag');
  Game.onFall = () => toast(['Mind the gap!', 'Gravity 1, you 0', 'The party is up here!'][Math.floor(Math.random() * 3)], 'heartbreak');
  Game.onDuck = () => $('toast').classList.remove('show'); // the gift shows where to go, hint() how
  Game.onBridge = () => toast('Rook takes pawn! A secret bridge!', 'crown');
  Game.onBoom = () => toast('Boom! What was under there?', 'bomb');
  Game.onBoo = () => toast('Boo! Only disco can stop it!', 'ghost');
  // the first time a secret is found, its hat and suit go into the dressing room
  let fresh = false;
  Game.onSecret = id => {
    const found = `${{ duck: 'The golden gift!', rook: 'Checkmate!', bomb: 'The golden die!', ghost: 'You got the ghost!', rent: 'Rent paid!', swamp: 'Get out of my swamp!' }[id]}`, sets = unlocked();
    if (!sets.includes(id)) store.set(setsKey(), [...sets, id]);
    const set = [HATS.find(h => h.id === SETS[id].hat), SHIRTS.find(t => t.id === SETS[id].shirt)].filter(Boolean).map(p => p.name).join(' and ');
    if (sets.includes(id) || !set) return toast(found, 'egg');
    fresh = true; toast(`${found} Unlocked: ${set}!`, 'shirt', 4500);
  };
  Game.onLadder = () => toast('Up you go!');
  Game.onSnake = () => toast('Sssorry! Down you go!', 'snake');
  Game.onMissed = () => toast('You missed your invite! Jump!', 'scroll');
  Game.onScroll = () => { store.set('knows', true); Sound.music(''); setTimeout(() => { if (Game.mode === 'scroll') openScroll('play'); }, 800); };
  // ---- the rent: everything waits until you pay ----
  let billedAt = 0;
  Game.onRent = () => { billedAt = performance.now(); show('rent', 'rent'); };
  function payRent() {
    if (Game.mode !== 'rent' || performance.now() - billedAt < 400) return; // not by the thumb or key that was still jumping
    show(null, 'play'); Secrets.pay();
  }
  $('pay').addEventListener('click', payRent);
  addEventListener('keydown', e => { if (Game.mode === 'rent' && (e.code === 'Enter' || e.code === 'Space')) { e.preventDefault(); e.stopImmediatePropagation(); if (!e.repeat) payRent(); } }); // paying isn't also a jump

  // ---- pause menu ----
  function pause() {
    if (Game.mode !== 'play') return;
    $('menuNote').textContent = ''; $('menuRsvp').hidden = !!guest.host;
    Sound.hush(); show('menu', 'pause'); $('resume').focus({ preventScroll: true });
  }
  function resume() { show(null, 'play'); Sound.music(); }
  $('pause').addEventListener('click', pause);
  $('resume').addEventListener('click', resume);
  $('restart').addEventListener('click', play);
  $('menuHome').addEventListener('click', () => home(welcome()));
  $('menuRsvp').addEventListener('click', rsvp); // and back here, the run waits
  $('menuInvite').addEventListener('click', () => openScroll(Game.hasScroll ? 'menu' : 'play')); // also the way past the first jump
  addEventListener('keydown', e => { if (e.code !== 'Escape' && e.code !== 'KeyP') return; if (Game.mode === 'play') pause(); else if (!$('menu').hidden) resume(); });
  // music and sound effects apart, remembered on this device
  function soundKeys() {
    for (const [id, on, name, icons] of [['musicKey', Sound.musicOn, 'Music', ['music', 'music']], ['soundKey', Sound.on, 'Sound', ['sound', 'mute']]]) {
      $(id).textContent = `${name} ${on ? 'on' : 'off'}`; $(id).dataset.icon = icons[on ? 0 : 1]; $(id).setAttribute('aria-pressed', on);
    }
    store.set('sound', { music: Sound.musicOn, sound: Sound.on });
  }
  const heard = store.get('sound'); if (heard) { Sound.musicOn = heard.music; Sound.on = heard.sound; }
  soundKeys();
  $('musicKey').addEventListener('click', () => { Sound.musicOn = !Sound.musicOn; soundKeys(); });
  $('soundKey').addEventListener('click', () => { Sound.on = !Sound.on; soundKeys(); Sound.play('candle'); });

  // ---- the scroll ----
  let afterScroll = 'play'; // carry on playing, or back to the RSVP or home
  function openScroll(next) {
    afterScroll = next;
    $('intro').textContent = PARTY.intro; $('tip').textContent = PARTY.gameTip;
    $('rules').replaceChildren(...PARTY.gameRules.map(([name, text]) => { const li = document.createElement('li'); li.append(icon(name), el('p', text)); return li; }));
    turnPage(1);
    // icon, label, the fact itself and a quieter second line
    $('facts').replaceChildren(...[['calendar', 'When', PARTY.when, PARTY.time || 'Time still loading'], ['house', 'Where', PARTY.where, PARTY.whereNote], ['mask', 'Dress code', PARTY.dress, PARTY.dressNote]].map(([name, label, fact, more]) => {
      const row = document.createElement('div'); row.append(icon(name), el('dt', label), el('dd', fact));
      if (more) row.append(Object.assign(el('dd', more), { className: 'quiet' }));
      if (name === 'calendar') { const dd = el('dd'); dd.className = 'cals'; dd.append(calendarLink()); row.append(dd); }
      return row;
    }));
    show('scroll', next === 'play' ? 'scroll' : Game.mode);
    $('scroll').classList.remove('open'); void $('scroll').offsetWidth; $('scroll').classList.add('open');
  }
  // One standard calendar file, like in an invitation email: it opens in whatever calendar the guest uses.
  // Some hosts (like the preview) send it as plain text. Then the link says so, instead of showing the code.
  let opensIcs = true;
  fetch('party.ics', { method: 'HEAD' }).then(r => { opensIcs = r.ok && /^text\/calendar/.test(r.headers.get('content-type')); }).catch(() => { opensIcs = false; });
  function calendarLink() {
    const link = Object.assign(el('a', 'Add to calendar'), { className: 'cal', href: 'party.ics' });
    link.addEventListener('click', e => { if (opensIcs) return; e.preventDefault(); link.textContent = 'Works once the site is live'; });
    return link;
  }
  // page 1 is the invite, page 2 explains the game
  function turnPage(n) {
    $('continue').querySelector('.blink').hidden = afterScroll !== 'play';
    $('page1').hidden = n !== 1; $('page2').hidden = n !== 2;
    $('continueText').textContent = afterScroll !== 'play' ? 'Back' : n === 1 ? 'Continue' : "Let's go";
    if (n === 2) $('page2').querySelector('h2').focus();
    measure();
  }
  $('continue').addEventListener('click', () => {
    if (afterScroll === 'rsvp') return rsvp();
    if (afterScroll === 'home') return home();
    if (afterScroll === 'menu') return show('menu', 'pause');
    if (!$('page1').hidden) return turnPage(2);
    Game.hasScroll = true; Sound.unlock(); Sound.music('walk'); show(null, 'play'); toast('27 candles. Get them all!', 'candle');
  });

  // ---- dressing room: the sign above the door shows what they type ----
  let outfit = '';
  const setOutfit = text => { outfit = text; Game.sign = text; };
  let changing = false; // here from the home screen, not from the street
  // what they play as: { who, hat, shirt }, only on this device. Their own drawing goes first, unless they picked the Birthday Boy over it
  const lookKey = () => 'look:' + plain(guest.name);
  // the secrets they found, in any run
  const setsKey = () => 'sets:' + plain(guest.name), unlocked = () => (store.get(setsKey()) || []).filter(id => SETS[id]);
  const has = (kind, id) => (kind === 'hat' ? HATS : SHIRTS).some((p, i) => p.id === id && (!i || p.free)) || unlocked().some(s => SETS[s][kind] === id);
  const mine = (kind, look) => look?.[kind] && has(kind, look[kind]) ? look[kind] : (kind === 'hat' ? HATS : SHIRTS)[0].id;
  const lookOf = look => [look?.who || 'me', mine('hat', look), mine('shirt', look)].join(' ');
  const wearLook = () => { Game.costume = lookOf(store.get(lookKey())); };
  const picked = name => document.querySelector(`#boothForm input[name=${name}]:checked`)?.value;
  // small pictures to pick from: a hat without a head, a shirt without a body
  const trimmed = (w, h, draw) => { const cv = makeCanvas(w, h); draw(cv.getContext('2d')); return cv; };
  const pick = (kind, { id, name }, cv) => {
    const label = document.createElement('label'), input = Object.assign(document.createElement('input'), { type: 'radio', name: kind, value: id }), box = el('span');
    input.setAttribute('aria-label', name); cv.style.width = `calc(${cv.width} * var(--px))`; box.append(cv); label.append(input, box); return label;
  };
  // each set in its own column, what has no partner comes last
  const inRow = (list, kind) => { const sets = Object.values(SETS).map(s => list.find(p => p.id === s[kind])).filter(Boolean); return [list[0], ...sets, ...list.slice(1).filter(p => !sets.includes(p))]; };
  $('hats').append(...inRow(HATS, 'hat').map(h => pick('hat', h, trimmed(20, 14, c => { if (!h.art) return paint(c, h.head || HEAD, 3, 0, ME); const rows = h.art[2], w = Math.max(...rows.map(r => r.length)); paint(c, rows, (20 - w) >> 1, (14 - rows.length) >> 1, { ...PAL, o: ME.o, ...h.colors }); }))));
  $('shirts').append(...inRow(SHIRTS, 'shirt').map(t => pick('shirt', t, trimmed(20, 14, c => c.drawImage(heroSprite('boy bald ' + t.id), 6, 31, 20, 9, 0, 2, 20, 9)))));
  $('wardrobe').style.setProperty('--sets', Math.max(HATS.length, SHIRTS.length));
  // the big ones, standing on the same line
  function showBig(canvas, sprite, tint) {
    // the same picture, every pixel 3 x 3: the only place where pixels get bigger, on Mathijs's request
    const c = canvas.getContext('2d'), k = Math.max(1, Math.min(3, Math.floor(canvas.width / sprite.width), Math.floor(canvas.height / sprite.height))), w = sprite.width * k, h = sprite.height * k;
    c.clearRect(0, 0, canvas.width, canvas.height); c.imageSmoothingEnabled = false; c.drawImage(sprite, (canvas.width - w) >> 1, canvas.height - h, w, h);
    if (tint) { c.globalCompositeOperation = 'source-in'; c.fillStyle = tint; c.fillRect(0, 0, canvas.width, canvas.height); c.globalCompositeOperation = 'source-over'; }
  }
  const cut = look => { const cv = makeCanvas(26, 31); cv.getContext('2d').drawImage(heroSprite(look), -3, -9); return cv; };
  function dress() {
    const who = picked('who'), hat = picked('hat'), shirt = picked('shirt'), soon = !Game.drawing;
    $('hatName').textContent = HATS.find(h => h.id === hat).name; $('shirtName').textContent = SHIRTS.find(t => t.id === shirt).name;
    showBig($('boyBig'), cut(`boy ${hat} ${shirt}`));
    showBig($('meBig'), Game.drawing || cut('boy bald duck'), soon && '#7d5593');
    if (soon) { const c = $('meBig').getContext('2d'); c.fillStyle = '#ffffff'; ['.##.', '#..#', '...#', '..#.', '..#.', '....', '..#.'].forEach((r, y) => [...r].forEach((p, x) => { if (p === '#') c.fillRect(31 + x * 4, 34 + y * 4, 4, 4); })); }
    $('meName').textContent = soon ? 'Coming Soon' : 'You';
    $('wardrobe').hidden = who === 'me'; $('meNote').hidden = who !== 'me';
    $('meNote').textContent = soon ? `Your own character is still being drawn. Until then you play as the Birthday Boy.` : "That's you! Made by hand, so no hats on this one.";
    if (changing) Game.costume = lookOf({ who, hat, shirt });
    measure();
  }
  function booth(fromHome) {
    changing = fromHome;
    const look = store.get(lookKey()) || {}, set = (name, value) => { document.querySelector(`#boothForm input[name=${name}][value=${value}]`).checked = true; };
    set('who', look.who || (Game.drawing ? 'me' : 'boy')); set('hat', mine('hat', look)); set('shirt', mine('shirt', look));
    // only what they unlocked shows
    document.querySelectorAll('#wardrobe input').forEach(i => { i.closest('label').hidden = !has(i.name, i.value); });
    // one thing is nothing to choose from
    document.querySelectorAll('#wardrobe fieldset').forEach(f => { f.hidden = f.querySelectorAll('label:not([hidden])').length < 2; });
    // how many there are stays a secret too
    $('setsNote').textContent = unlocked().length < Object.keys(SETS).length ? 'Unlock suits by finding secrets' : 'You found every secret!';
    $('later').hidden = !fromHome;
    $('outfit').value = outfit; dress(); show('booth', fromHome ? 'party' : 'booth');
  }
  Game.onBooth = () => booth(false);
  $('boothForm').addEventListener('change', e => { if (e.target.type === 'radio') dress(); });
  $('outfit').addEventListener('input', () => { if (!changing) setOutfit($('outfit').value); });
  $('boothForm').addEventListener('submit', e => {
    e.preventDefault();
    // without a drawing there is nothing to choose yet, so theirs still goes first once it's there
    store.set(lookKey(), { who: Game.drawing ? picked('who') : '', hat: picked('hat'), shirt: picked('shirt') }); wearLook();
    setOutfit($('outfit').value); if (changing) return wear();
    getDressed(); show(null, 'play'); toast('Suits you! To the party!', 'mask');
  });
  $('later').addEventListener('click', () => home());
  // a new outfit also goes into an answer that's already on the guest list
  async function wear() {
    const btn = $('boothForm').querySelector('.go'), name = outfit.trim();
    let sent = true;
    if (guest.rsvp?.coming === 'yes' && guest.rsvp.goingAs !== name) {
      const a = { ...guest.rsvp, goingAs: name };
      btn.disabled = true; btn.textContent = 'Saving';
      try { sent = (await ask({ action: 'save', name: guest.name, rsvp: a })).ok; if (sent) guest.rsvp = a; } catch { sent = false; }
      btn.disabled = false; btn.textContent = 'Wear it';
    } else if (!guest.solo) {
      store.set(draftKey(), { ...(store.get(draftKey()) || guest.rsvp), goingAs: name });
      if (guest.time) store.set(scoreKey(), { ...store.get(scoreKey()), wear: true }); // no RSVP yet, but the leaderboard shows it
    }
    home({ icon: 'shirt', title: `Suits you, ${guest.name}!`, text: sent ? '' : "Your new outfit didn't reach the guest list. Check your internet and wear it again." });
  }

  // ---- at the door ----
  Game.onDoor = () => { Sound.music(''); setTimeout(finish, 1500); };

  // ---- who are you: the first thing we ask ----
  let afterName = 'play';
  function who(next) {
    afterName = next;
    $('nameError').textContent = ''; $('whoTitle').textContent = next === 'play' ? 'Player 1, who are you?' : 'Who goes there?';
    if (!$('name').value) $('name').value = store.get('last') || '';
    guest = null; Game.guestName = ''; show('who', 'title'); $('name').focus();
  }
  $('toName').addEventListener('click', () => who('rsvp'));
  $('whoBack').addEventListener('click', () => show('title', 'title'));
  function enter(g) {
    everyone = false; $('board').tBodies[0].replaceChildren();
    const key = 'score:' + plain(g.name), here = store.get(key) || {};
    // the host's test runs, from before they were on the guest list, don't count
    if (g.host && !g.solo && here.runs) store.set(key, { ...here, runs: here.runs = here.runs.filter(r => r.counts) });
    const runs = here.runs || [], times = [g.time, ...runs.map(r => r.time)].filter(Boolean);
    guest = { ...g, time: times.length ? Math.min(...times) : 0, points: Math.max(g.points || 0, ...runs.map(r => r.points)), candles: here.candles || 0 };
    store.set('last', guest.name);
    Game.guestName = guest.name;
    setOutfit(store.get(draftKey())?.goingAs || guest.rsvp?.goingAs || guest.goingAs || '');
    Game.candles = guest.candles; wearLook(); showDrawing();
    if (runs.length || here.wear) sendScore().catch(() => {});
    if (guest.time || guest.rsvp) home(welcome()); else if (afterName === 'play') play(); else if (guest.host) home(welcome()); else rsvp();
  }
  // the guest list helps while you type. The names come from the Sheet, one letter at a time, never the whole list
  const known = {}; // first letter -> promise of names
  const closeNames = () => { $('names').hidden = true; $('names').replaceChildren(); $('name').setAttribute('aria-expanded', 'false'); $('name').removeAttribute('aria-activedescendant'); };
  function pickName(name) { $('name').value = name; closeNames(); $('name').focus(); }
  async function suggest() {
    const typed = $('name').value, letter = plain(typed)[0];
    if (!letter) return closeNames();
    known[letter] ??= ask({ action: 'names', letter }).then(r => r.names || []).catch(() => { delete known[letter]; return []; });
    const names = await known[letter];
    if ($('name').value !== typed || $('who').hidden) return;
    const match = names.filter(n => starts(n, typed)).sort((a, b) => a.localeCompare(b));
    if (!match.length || (match.length === 1 && plain(match[0]) === plain(typed))) return closeNames();
    $('names').replaceChildren(...match.map((n, i) => { const li = Object.assign(el('li', n), { id: 'name' + i }); li.setAttribute('role', 'option'); li.setAttribute('aria-selected', 'false'); return li; }));
    $('names').hidden = false; $('name').setAttribute('aria-expanded', 'true'); $('name').removeAttribute('aria-activedescendant');
    $('names').style.setProperty('--room', Math.max(60, $('name').getBoundingClientRect().top - 4 * Game.px) + 'px');
  }
  $('name').addEventListener('input', suggest);
  $('name').addEventListener('blur', closeNames);
  $('names').addEventListener('pointerdown', e => e.preventDefault()); // keeps the field, and the keyboard, in place
  $('names').addEventListener('click', e => { const li = e.target.closest('li'); if (li) pickName(li.textContent); });
  $('name').addEventListener('keydown', e => {
    const all = [...$('names').children], at = all.findIndex(li => li.getAttribute('aria-selected') === 'true');
    if (!all.length) return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      const next = (at + (e.key === 'ArrowDown' ? 1 : at < 0 ? 0 : -1) + all.length) % all.length;
      all.forEach((li, i) => li.setAttribute('aria-selected', String(i === next))); all[next].scrollIntoView({ block: 'nearest' }); $('name').setAttribute('aria-activedescendant', all[next].id);
    } else if (e.key === 'Enter' && at >= 0) { e.preventDefault(); pickName(all[at].textContent); } else if (e.key === 'Escape') closeNames();
  });
  $('nameForm').addEventListener('submit', async e => {
    e.preventDefault();
    const name = $('name').value.trim(), btn = $('nameForm').querySelector('.go');
    if (!name) return;
    $('nameError').textContent = ''; closeNames();
    const host = plain(name) === plain(PARTY.host); // always gets in, on the list or not
    btn.disabled = true; btn.textContent = 'Checking';
    try {
      const r = await ask({ action: 'enter', name });
      if (r.ok) enter(host ? { ...r, host } : r);
      else if (host) enter({ name: PARTY.host, host, solo: r.reason === 'unknown' });
      else $('nameError').textContent = r.reason === 'unknown' ? `The bouncer can't find "${name}". Check the spelling, or ask ${PARTY.host}.` : 'The guest list has the hiccups. Try again in a minute.';
    } catch { if (host) enter({ name: PARTY.host, host }); else $('nameError').textContent = "Can't reach the bouncer. Check your internet and try again."; }
    btn.disabled = false; btn.textContent = 'Enter';
  });

  // ---- RSVP ----
  const draftKey = () => 'draft:' + plain(guest.name);
  const coming = () => document.querySelector('input[name=coming]:checked')?.value || '';
  const fields = ['goingAs', 'bringing', 'message'];
  const values = () => ({ coming: coming(), ...Object.fromEntries(fields.map(f => [f, $(f).value])) });
  const saveDraft = () => store.set(draftKey(), values());
  function rsvp() {
    const paused = Game.mode === 'pause'; $('menuNote').textContent = '';
    if (!paused) Sound.music('');
    const r = guest.rsvp, d = { ...(store.get(draftKey()) || r) };
    if (outfit.trim()) d.goingAs = outfit; // fresh from the dressing room
    $('hello').textContent = `Hi ${guest.name}!`;
    $('status').textContent = !r ? '' : r.coming === 'yes' ? `You're in${r.goingAs ? ` as ${r.goingAs}` : ''}! New plan? Change it below.` : "You can't make it, and that's okay. Plans changed? Change it below.";
    $('reply').textContent = guest.reply ? `${PARTY.host}: ${guest.reply}` : '';
    document.querySelectorAll('input[name=coming]').forEach(i => { i.checked = i.value === d.coming; });
    fields.forEach(f => { $(f).value = d[f] || ''; });
    $('ifYes').hidden = d.coming !== 'yes'; $('sendError').textContent = '';
    const known = paused || Game.mode === 'party'; // came from the pause menu or home
    $('back').textContent = known ? 'Back' : 'See invite'; $('back').dataset.icon = known ? 'left' : 'note';
    show('rsvp', Game.mode);
  }
  $('back').addEventListener('click', () => Game.mode === 'pause' ? show('menu', 'pause') : Game.mode === 'party' ? home() : openScroll('rsvp'));
  $('rsvpForm').addEventListener('input', () => { $('ifYes').hidden = coming() !== 'yes'; setOutfit($('goingAs').value); saveDraft(); });
  $('rsvpForm').addEventListener('submit', async e => {
    e.preventDefault();
    const a = values(), btn = $('send');
    fields.forEach(f => { a[f] = a[f].trim(); });
    if (a.coming !== 'yes') a.goingAs = a.bringing = '';
    btn.disabled = true; btn.textContent = 'Sending'; $('sendError').textContent = '';
    try {
      const r = await ask({ action: 'save', name: guest.name, rsvp: a });
      if (!r.ok) throw new Error(r.reason);
      guest.rsvp = a; setOutfit(a.goingAs); store.set(draftKey(), null);
      if (Game.mode === 'pause') { $('menuNote').textContent = a.coming === 'yes' ? `See you there, ${guest.name}! Now finish your run.` : `Too bad, ${guest.name}! You can still finish your run.`; show('menu', 'pause'); }
      else home(a.coming === 'yes' ? { icon: 'cake', title: `See you there, ${guest.name}!`, text: Game.candles === 27 ? 'All 27 candles lit. Now go practise blowing them out.' : Game.candles ? `You lit ${Game.candles} of 27 candles. It's still a bit dark in here.` : 'The cake is still dark. Play to light all 27 candles.' }
        : { icon: 'bubble', title: `Too bad, ${guest.name}!`, text: 'A bit sad, but totally fine. Plans changed? Just change your RSVP.' });
    } catch { $('sendError').textContent = "That didn't send. Check your internet and try again."; }
    btn.disabled = false; btn.textContent = 'Send';
  });

  // ---- home: scores, outfit, RSVP and invite in one place ----
  const welcome = () => guest.host ? { icon: 'cake', title: `Happy birthday, ${guest.name}!` }
    : { icon: 'cake', title: guest.time || guest.rsvp ? `Welcome back, ${guest.name}!` : `Hi ${guest.name}!`, text: guest.time ? '' : 'No time yet. Reach the front door to get on the list.' };
  let head = {}; // what the top of the screen says. home() without a new one keeps it
  function home(top = head) {
    head = top;
    $('homeIcon').replaceChildren(icon(top.icon)); $('homeTitle').textContent = top.title; $('homeText').textContent = top.text || '';
    stats('homeStats', top.stats || []);
    $('homeReply').textContent = guest.reply ? `${PARTY.host}: ${guest.reply}` : '';
    $('myOutfit').textContent = outfit.trim() || 'No clue yet';
    $('myRsvp').textContent = !guest.rsvp ? 'Not yet' : guest.rsvp.coming === 'yes' ? "I'm in" : "I can't";
    // the big button is the RSVP until there is one
    const answered = guest.host || !!guest.rsvp;
    $('goRsvp').hidden = !guest.rsvp; $('switch').hidden = !!top.stats; $('homeRsvp').hidden = answered; $('again').classList.toggle('go', answered);
    $('again').textContent = guest.time ? 'Play again' : 'Play';
    wearLook();
    Sound.unlock(); if (Game.mode !== 'party') Sound.music('birthday');
    showDrawing(); show('home', 'party'); board();
  }
  // on the dance floor your own drawing takes over from Mathijs
  const showDrawing = () => { const me = guest; Game.drawing = null; drawing(me.drawing).then(d => { if (guest === me) Game.drawing = d; }); };
  $('goOutfit').addEventListener('click', () => booth(true));
  $('goRsvp').addEventListener('click', rsvp);
  $('homeRsvp').addEventListener('click', rsvp);
  $('homeInvite').addEventListener('click', () => openScroll('home'));
  $('switch').addEventListener('click', () => { Sound.music(''); who('play'); $('name').select(); });

  // ---- controls ----
  const keyMap = { ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', Space: 'jump', ArrowUp: 'jump', KeyW: 'jump' };
  const press = (k, down) => { if (k === 'jump' && down && !Game.keys.jump) Game.keys.jumpHit = true; Game.keys[k] = down; };
  addEventListener('keydown', e => { if ((e.code === 'Space' || e.code === 'Enter') && !$('title').hidden && document.activeElement === document.body) { e.preventDefault(); return play(); } const k = keyMap[e.code]; if (!k || Game.mode !== 'play' || (e.code === 'Space' && e.target.closest?.('button'))) return; e.preventDefault(); press(k, true); });
  addEventListener('keyup', e => { const k = keyMap[e.code]; if (k) press(k, false); });
  addEventListener('blur', () => { Game.keys = {}; });
  // leaving the page pauses the run
  document.addEventListener('visibilitychange', () => { Game.paused = document.hidden; if (document.hidden) { pause(); Sound.hush(); } else if (Game.mode !== 'pause') Sound.music(); });
  // follow every finger, so a thumb can slide from left to right
  const pad = $('pad'), fingers = new Map();
  const update = () => {
    const held = new Set(fingers.values());
    pad.querySelectorAll('[data-key]').forEach(b => { const k = b.dataset.key, on = held.has(k); if (on !== !!Game.keys[k]) press(k, on); b.classList.toggle('down', on); });
  };
  const track = e => { fingers.set(e.pointerId, document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-key]')?.dataset.key); update(); };
  pad.addEventListener('pointerdown', e => { e.preventDefault(); e.target.releasePointerCapture?.(e.pointerId); track(e); });
  addEventListener('pointermove', e => { if (fingers.has(e.pointerId)) track(e); });
  for (const t of ['pointerup', 'pointercancel']) addEventListener(t, e => { if (fingers.delete(e.pointerId)) update(); });
  pad.addEventListener('contextmenu', e => e.preventDefault());
  // phones take a long press for selecting text or zooming: not in a game. Typing fields keep working
  const typing = e => e.target.closest?.('input, textarea');
  document.addEventListener('selectstart', e => { if (!typing(e)) e.preventDefault(); });
  document.addEventListener('touchstart', e => { if (Game.mode === 'play' && !typing(e) && !e.target.closest?.('#pause')) e.preventDefault(); }, { passive: false });

  // the shared link works for everyone; one ending in #name also fills in that name
  const fromHash = () => { try { const n = decodeURIComponent(location.hash.slice(1)).replace(/-/g, ' '); if (n && !guest) $('name').value = n.replace(/(^|\s)\S/g, c => c.toUpperCase()); } catch {} };
  addEventListener('hashchange', fromHash); fromHash();
  requestAnimationFrame(loop);
}
