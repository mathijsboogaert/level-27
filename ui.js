// Screens around the game: welcome, scroll, dressing room, name, RSVP. Talks to the guest list.
{
  const $ = id => document.getElementById(id);
  const store = { get: k => { try { return JSON.parse(localStorage.getItem('party27:' + k)); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem('party27:' + k, JSON.stringify(v)); } catch {} } };
  const el = (tag, textContent) => Object.assign(document.createElement(tag), { textContent });
  // numbers as tiles: [icon, value, what it is]
  // a time with its decimals in small letters
  const timed = text => { const s = document.createElement('span'), d = document.createElement('span'), at = text.indexOf('.'); d.className = 'dec'; d.textContent = text.slice(at); s.append(text.slice(0, at), d); return s; };
  const stats = (id, list) => $(id).replaceChildren(...list.map(([name, value, what]) => { const d = document.createElement('div'); d.setAttribute('role', 'img'); d.setAttribute('aria-label', `${what}: ${value}`); d.append(icon(name), name === 'stopwatch' ? timed(value) : el('span', String(value))); return d; }));
  const plain = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[\s-]+/g, ' ').trim();
  const starts = (name, typed) => { const n = plain(name), t = plain(typed); return !!t && (n.startsWith(t) || n.split(' ').some(w => w.startsWith(t))); };
  let guest = null; // { name, rsvp, reply, time, points, host, solo }. solo = the host, without a row in the guest list

  // ---- guest list: the Google Sheet, or this device while there is none ----
  const localBoard = () => {
    try { return Object.keys(localStorage).filter(k => k.startsWith('party27:guest:')).map(k => JSON.parse(localStorage[k])).filter(g => g.time).map(({ name, time, points, goingAs, rsvp, look }) => ({ name, time, points, look, head: PARTY.previewHeads?.[name], out: rsvp?.coming === 'no', goingAs: !rsvp ? goingAs : rsvp.coming === 'yes' ? rsvp.goingAs : '' })); } catch { return []; }
  };
  async function ask(body) {
    if (!PARTY.api) {
      const key = plain(body.name), saved = store.get('guest:' + key) || {};
      if (body.action === 'enter') {
        const listed = (PARTY.previewGuests ? [...PARTY.previewGuests, PARTY.host] : [body.name.trim()]).find(n => plain(n) === key);
        return listed ? { ok: true, ...saved, name: listed, head: PARTY.previewHeads?.[listed], ...(plain(listed) === plain(PARTY.host) && PARTY.previewHeads && { dancers: Object.values(PARTY.previewHeads).map((head, i) => ({ head, look: ['', 'me cake rainbow', '', 'me crown dress', 'me duck duckling', '', 'me top banker', 'me party duck'][i % 8] })) }) } : { ok: false, reason: 'unknown' };
      }
      if (body.action === 'names') return { ok: true, names: (PARTY.previewGuests || []).filter(n => starts(n, body.letter)) };
      if (body.action === 'board') return { ok: true, board: localBoard() };
      const { time, points } = body.run || {}, best = time ? { time: Math.min(saved.time || time, time), points: Math.max(saved.points || 0, points) } : {};
      store.set('guest:' + key, { ...saved, name: body.name, ...best, ...(body.look && { look: body.look }), ...(body.goingAs && { goingAs: body.goingAs }), ...(body.rsvp && { rsvp: body.rsvp }) });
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
    undock();
    panels.forEach(p => { $(p).hidden = p !== panel; });
    Game.mode = mode; document.body.dataset.mode = mode;
    $('hud').hidden = mode !== 'play' && mode !== 'rent'; // the clock stays in view, standing still
    $('toast').classList.remove('show'); $('unlocked').classList.remove('show');
    Game.keys = {};
    measure();
    guardBack(panel);
    if (panel && panel !== 'title') { $(panel).scrollTop = 0; $(panel).querySelector('[tabindex="-1"]')?.focus({ preventScroll: true }); }
    else document.activeElement?.blur();
  }
  // ---- the phone's back button: one step back in the game, instead of leaving it halfway a run ----
  // Everything you can step back from adds a page to the browser's history, going back takes it off again
  let guarded = !!history.state?.party;
  function guardBack(panel) {
    if (guarded || ['title', 'who', 'home', 'over'].includes(panel) || panel === 'menu' && Game.mode === 'pause') return;
    try { history.pushState({ party: true }, ''); guarded = true; } catch {} // not allowed in some previews
  }
  addEventListener('popstate', e => {
    guarded = !!e.state?.party;
    if (guarded) return; // forward again
    const mode = Game.mode, open = panels.find(p => !$(p).hidden);
    if (mode === 'play') return pause();
    if (mode === 'pause' && open !== 'menu') { wearLook(); return openMenu('pause'); }
    if (mode === 'party' && open !== 'home') return home();
    if (mode === 'scroll' && open || mode === 'booth') { show(null, 'play'); return pause(); }
    if (mode === 'title' && ['rsvp', 'scroll'].includes(open)) return show('title', 'title');
    if (['scroll', 'door', 'rent'].includes(mode)) return guardBack(); // almost there, or first the rent
    history.back(); // nothing to step back to: leave
  });
  // centred things can land on half an art pixel: move them onto the grid
  function snap(e) {
    if (!e) return;
    e.style.translate = '';
    const r = e.getBoundingClientRect(), off = v => { const d = v / Game.px - Math.floor(v / Game.px + 0.01); return -Math.max(0, d) * Game.px; };
    // panels at the bottom go down instead of up, so nothing shows underneath
    const x = off(r.left), y = off(r.top); e.style.translate = `${x}px ${e.matches('.low') && y < -0.01 ? y + Game.px : y}px`;
  }
  // the invite and the leaderboard show an arrow while there's more to read below
  const more = page => page.classList.toggle('more', page.scrollHeight - page.clientHeight - page.scrollTop > 2 * Game.px);
  document.querySelectorAll('.page').forEach(page => page.addEventListener('scroll', () => more(page)));
  $('list').addEventListener('scroll', () => more($('list')));
  const unrolled = new ResizeObserver(all => all.forEach(e => more(e.target))); // it grows while the scroll unrolls
  document.querySelectorAll('.page').forEach(page => unrolled.observe(page));
  // panels along the bottom push the scene up instead of covering it
  function measure() {
    document.documentElement.style.setProperty('--crowd', Game.crowd.length ? crowdPlan().extra : 0);
    const h = $('home'); h.classList.remove('tight', 'tall'); if (!h.hidden && $('homeTitle').getBoundingClientRect().top < 0) h.classList.add('tall'); // a title of two lines
    // too much to say to keep the cake in view: then the whole screen is for the panel
    if (!h.hidden && h.scrollHeight > h.clientHeight + 1) h.classList.add('tight');
    const p = document.querySelector('.panel.low:not([hidden]), .panel.clear:not([hidden])');
    // the world stays where it is while someone types
    if (!docked && glide?.playState !== 'running') Game.lift = p ? Math.ceil((pageBox().height - p.getBoundingClientRect().top) / Game.px) - (p.classList.contains('clear') ? 24 : 26) : 0;
    // the rent hangs in the game's own screen, under the top bar and above your head where it fits. The controls are where thumbs are, not eyes
    if (!$('rent').hidden) { const top = $('hud').getBoundingClientRect().bottom, room = Math.min($('stage').getBoundingClientRect().bottom, (Game.oy + P.y - 6) * Game.px); $('rent').style.setProperty('--card', Math.round(Math.max(Math.min(top + 4 * Game.px, pageBox().height - $('rent').offsetHeight), (top + room - $('rent').offsetHeight) / 2)) + 'px'); }
    document.querySelectorAll('.page').forEach(more);
    snap(document.querySelector('.panel:not([hidden])')); snap($('homeTitle')); document.querySelectorAll('#title h1, #title button').forEach(snap);
  }
  // While someone types. An iPhone slides the whole page up by itself, so that the field stays in view, and tells us late:
  // first that the keyboard is there, and only when the slide is over how far it went. Moving the panel in between makes it jump.
  // So wait for the slide to end, and only then close the last bit between the panel and the keyboard, if there's anything left to do
  let docked = false, settle = 0, glide = null;
  const isField = e => !!e?.matches?.('input:not([type=radio]), textarea');
  const covered = () => pageBox().height - visualViewport.height * visualViewport.scale; // by the keyboard, in css pixels
  function undock() {
    clearTimeout(settle); glide?.cancel(); glide = null;
    docked = false; document.documentElement.classList.remove('keyboard'); document.documentElement.style.setProperty('--keyboard', '0px');
  }
  // from where it was to where it is now, in one go
  function glideFrom(panel, dy, duration) {
    if (Math.abs(dy) < 1 || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const at = getComputedStyle(panel).transform, rest = at === 'none' ? '' : at;
    glide = panel.animate([{ transform: `translateY(${dy}px) ${rest}` }, { transform: rest || 'none' }], { duration, easing: 'ease-out' });
  }
  // scrolls the panel itself, no more than needed
  function reveal(field, panel) {
    const f = field.getBoundingClientRect(), p = panel.getBoundingClientRect(), room = 16 * Game.px; // room for the label above it
    const row = [...panel.querySelectorAll('.row, .go')].find(e => getComputedStyle(e).position === 'sticky'), end = row ? row.getBoundingClientRect().top : p.bottom; // buttons that stay in view
    if (f.top - room < p.top) panel.scrollTop -= p.top - f.top + room;
    else if (f.bottom + room / 4 > end) panel.scrollTop += f.bottom + room / 4 - end;
  }
  function dock() {
    const v = visualViewport, root = document.documentElement, field = document.activeElement, panel = isField(field) && field.closest('.panel');
    if (!panel || covered() <= 80) return;
    const seen = Math.floor(v.height), top = v.offsetTop, rows = [...panel.querySelectorAll('.row, .go')], last = Math.max(0, ...rows.map(e => e.getBoundingClientRect().bottom));
    if (!docked && panel.getBoundingClientRect().top >= top && last <= top + seen) return; // all in view already
    const before = field.getBoundingClientRect().top;
    glide?.cancel(); docked = true;
    root.classList.add('keyboard');
    root.style.setProperty('--keyboard', Math.max(0, Math.round(covered() - top)) + 'px');
    root.style.setProperty('--seen', seen + 'px');
    measure();
    // a long panel gets shorter: scroll it so the field stays where it was, but always in view
    panel.scrollTop += field.getBoundingClientRect().top - before;
    reveal(field, panel);
    glideFrom(panel, before - field.getBoundingClientRect().top, 180);
  }
  function keyboard(wait) {
    clearTimeout(settle);
    if (covered() > 80) { settle = setTimeout(dock, wait || (visualViewport.offsetTop > 1 ? 80 : 600)); return; } // still at 0: the slide may not be over yet
    if (!docked) return;
    const panel = document.querySelector('.panel:not([hidden])'), before = panel?.getBoundingClientRect().top;
    undock(); measure();
    if (panel) glideFrom(panel, before - panel.getBoundingClientRect().top, 300); // while the page slides back down
  }
  if (self.visualViewport) {
    for (const e of ['resize', 'scroll']) visualViewport.addEventListener(e, () => keyboard());
    document.addEventListener('focusin', e => {
      if (!isField(e.target)) return;
      if (docked && e.target.closest('.panel')) reveal(e.target, e.target.closest('.panel')); // on to the next field: in view right away, then the phone has nothing to slide
      keyboard(600);
    });
  }
  addEventListener('resize', measure);
  document.fonts?.ready.then(measure);

  function play() {
    if (!guest) return who('play');
    Sound.unlock(); Sound.music('walk');
    Game.hasScroll ||= !!(guest.time || guest.rsvp); // been here before: they know the invite
    const run = store.get('ghost:' + plain(guest.name)); Fun.ghost = Array.isArray(run?.path) && Array.isArray(run.splits) ? run : null;
    reset();
    if (outfit.trim() || store.get(lookKey())) Game.dressed = true; // been in the dressing room
    count(); lives(); pawnTags(); show(null, 'play');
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
  const FINE = 11.5; // below this the top of the board is so close that it gets two decimals
  const clock = sec => { const d = Math.round(sec * 100) < FINE * 100 ? 2 : 1, t = Math.round(sec * 10 ** d), s = Math.floor(t / 10 ** d); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}.${String(t % 10 ** d).padStart(d, '0')}`; };
  const scoreKey = () => 'score:' + plain(guest.name);
  // Runs wait on this device until the guest list has them. It checks each one (see guest-list.gs) and only the
  // guest list knows the real best: a score that's deleted there stays deleted.
  const sending = {};
  function sendScore() {
    if (guest.solo) return Promise.resolve({ board: null });
    shareUnlocks();
    const key = scoreKey();
    return sending[key] ??= deliver(guest, key, { goingAs: outfit.trim(), look: lookText() }).finally(() => { delete sending[key]; });
  }
  async function deliver(me, key, wearing) {
    const saved = () => store.get(key) || {};
    let refused = false;
    for (let run; (run = saved().runs?.[0]);) {
      const r = await ask({ action: 'score', name: me.name, run, ...wearing });
      if (!r.ok && r.reason !== 'unlikely') throw new Error(r.reason);
      store.set(key, { ...saved(), runs: saved().runs.slice(1), wear: !r.ok });
      if (!r.ok) { refused = true; me.time = r.time; me.points = r.points; store.set('ghost:' + plain(me.name), null); }
    }
    const wear = saved().wear, r = await ask(wear ? { action: 'wear', name: me.name, ...wearing } : { action: 'board', name: me.name });
    if (!r.ok) throw new Error(r.reason);
    if (wear) store.set(key, { ...saved(), wear: false });
    return { ...r, refused };
  }
  // on the leaderboard people go by their costume, until they have one it's just their name
  const called = x => Emojis.tidy(x.goingAs) || Emojis.tidy(x.name);
  // the character someone plays with, hat and all
  function figure(x) {
    const s = heroSprite(dressed(lookFrom(x.look), costumeOf(x.goingAs), x.head)), px = s.getContext('2d').getImageData(0, 0, 32, 40).data, top = px.findIndex((v, i) => i % 4 === 3 && v) / 128 | 0;
    const cv = makeCanvas(20, 40 - top); cv.getContext('2d').drawImage(s, -6, -top); cv.className = 'figure'; return cv;
  }
  // everyone, in a list that scrolls by itself and opens at your own row. By time or by points: tap the clock or the star
  async function board() {
    if (!$('board').tBodies[0].rows.length) { $('board').hidden = true; $('boardNote').textContent = 'Counting the scores'; }
    const mine = { name: guest.name, time: guest.time, points: guest.points, out: guest.rsvp?.coming === 'no', goingAs: guest.rsvp?.coming === 'no' ? '' : outfit.trim(), look: lookText(), head: guest.head };
    let rows;
    const me = guest;
    try {
      const sent = await sendScore();
      rows = sent.board || (await ask({ action: 'board', name: me.name })).board || [];
      if (guest !== me) return; // someone else is playing by now
      mine.time = guest.time; mine.points = guest.points;
      $('boardNote').textContent = sent.refused ? `The referee doesn't believe that score. Was it real? Ask ${PARTY.host}.` : ''; $('boardSmall').textContent = PARTY.api ? '' : 'Preview: this device only.';
    } catch { if (guest !== me) return; rows = []; $('boardNote').textContent = "Can't reach the leaderboard. Your score is safe here and gets sent next time."; }
    if (mine.time && !rows.some(x => plain(x.name) === plain(mine.name))) rows.push(mine);
    const at = rows.findIndex(x => plain(x.name) === plain(mine.name));
    if (at >= 0) rows[at] = { ...rows[at], out: mine.out, goingAs: mine.goingAs || rows[at].goingAs, look: store.get(lookKey()) ? mine.look : rows[at].look };
    scores = rows; says = $('boardNote').textContent;
    showBoard();
  }
  let scores = [], says = '', byPoints = false;
  function showBoard() {
    const rows = [...scores].sort((a, b) => byPoints ? b.points - a.points || a.time - b.time : a.time - b.time || b.points - a.points), at = rows.findIndex(x => plain(x.name) === plain(guest.name));
    $('boardTitle').textContent = byPoints ? 'Most points' : 'Fastest';
    $('byTime').setAttribute('aria-pressed', !byPoints); $('byPoints').setAttribute('aria-pressed', byPoints);
    const shown = rows.map((x, i) => ({ ...x, place: i + 1 }));
    $('board').tBodies[0].replaceChildren(...shown.map(x => {
      const tr = document.createElement('tr'); tr.className = x.place === at + 1 ? 'me' : '';
      const name = el('span'); name.className = x.out ? 'called out' : 'called'; name.append(el('b', called(x))); if (x.goingAs) name.append(el('small', Emojis.tidy(x.name)));
      if (x.out) name.append(Object.assign(el('span', ', not coming'), { className: 'hide' })); // the grey, for who can't see it
      const who = document.createElement('td'), line = document.createElement('div'), place = ['first', 'second', 'third'][x.place - 1];
      line.append(place ? icon(place) : el('span', String(x.place)), figure(x), name); who.append(line);
      const time = el('td'); time.append(timed(clock(x.time)));
      tr.append(who, time, Object.assign(el('td', x.points), { className: 'small' }));
      return tr;
    }));
    const next = rows[at - 1], ahead = next && (byPoints ? `${next.points - rows[at].points + 1} points more` : `${next.time < FINE ? (rows[at].time - next.time + 0.01).toFixed(2) : (Math.ceil((rows[at].time - next.time) * 10) / 10 + 0.1).toFixed(1)} s faster`);
    $('boardNote').textContent = (next ? `${ahead} and ${called(next)} is toast. ` : '') + (says || (rows.length ? '' : 'Nobody has finished yet. Be the first!'));
    $('board').hidden = !rows.length;
    measure();
    const row = $('board').querySelector('.me'), list = $('list'), top = $('board').tHead.offsetHeight; // the head stays in view above the rows
    list.scrollTop = row && row.offsetTop + row.offsetHeight > list.clientHeight ? Math.round((row.offsetTop - top - (list.clientHeight - top - row.offsetHeight) / 2) / Game.px) * Game.px : 0;
    more(list);
  }
  for (const [id, points] of [['byTime', false], ['byPoints', true]]) $(id).addEventListener('click', () => { byPoints = points; showBoard(); });
  function finish() {
    const missed = 27 - Game.candles, secrets = Secrets.found.size, time = Math.round(Math.max(1, Game.ticks / 60 + missed * PENALTY - secrets * SECRET_SECONDS) * 100) / 100, before = guest.time, pointsBefore = guest.points;
    if (!before || time < before || !Fun.ghost) store.set('ghost:' + plain(guest.name), { path: Fun.rec, splits: Fun.splits }); // race this run next time
    guest.time = before ? Math.min(before, time) : time;
    guest.points = Math.max(guest.points || 0, Game.points);
    guest.candles = Math.max(guest.candles || 0, Game.candles);
    const old = store.get(scoreKey()) || {}, better = !before || time < before || Game.points > (pointsBefore || 0);
    const run = { time, points: Game.points, ticks: Game.ticks, candles: [...Game.taken], secrets: [...Secrets.found], path: Fun.rec, ...(guest.host && { counts: !guest.solo }) };
    if (!missed && !isMe()) { unlockMe(); shareUnlocks(); }
    store.set(scoreKey(), { ...old, candles: guest.candles, wear: true, runs: better ? [...(old.runs || []), run].slice(-4) : old.runs });
    home({ title: !missed ? 'You beat the game!' : before && time < before ? 'New best time!' : 'You made it!', stats: [['stopwatch', clock(time), 'Time'], ['star', Game.points, 'Points']],
      text: (missed ? `+${missed * PENALTY} s for ${missed} missed ${missed === 1 ? 'candle' : 'candles'}.` : '') + (secrets ? ` -${secrets * SECRET_SECONDS} s for ${secrets} ${secrets === 1 ? 'secret' : 'secrets'}.` : '') });
  }
  setInterval(() => { if (Game.mode === 'play') { $('clock').textContent = clock(Game.ticks / 60).split('.')[0]; $('points').textContent = Game.points; } }, 100);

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
    $('hint').replaceChildren(now === 'fly' ? 'Keep tapping ' : 'Press ', key, now === 'fly' ? ' to fly' : now === 'jump' ? ' to jump' : ` to go ${now}`);
  }
  setInterval(hint, 100);

  // ---- during play ----
  const count = () => { $('count').textContent = `${Game.candles}/27`; $('count').setAttribute('aria-label', `${Game.candles} of 27 candles`); };
  let toastTimer;
  function toast(text, name, ms = 2600, title = '') {
    $('toast').replaceChildren(...(name ? [typeof name === 'string' ? icon(name) : name] : []), el('span', text)); $('toast').classList.add('show'); $('toast').classList.toggle('news', !!title);
    // the box hugs the longest line, also when the text wraps
    const span = $('toast').lastChild, r = document.createRange(); r.selectNodeContents(span); if (title) span.prepend(el('b', title)); span.style.width = Math.ceil(r.getBoundingClientRect().width / Game.px) * Game.px + 'px';
    clearTimeout(toastTimer); toastTimer = setTimeout(() => $('toast').classList.remove('show'), ms);
  }
  Game.onCandle = () => { count(); if (Game.candles === 27) toast('All 27! Now run to the party!', 'cake'); };
  function lives() {
    $('lives').replaceChildren(...Array.from({ length: Game.lives }, () => { const c = makeCanvas(11, 10); paint(c.getContext('2d'), HEART, 0, 0); return Polder.recolor(c); }));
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
  Game.onSecret = id => {
    const found = `${{ duck: 'The golden gift!', rook: 'Checkmate!', bomb: 'The golden die!', ghost: 'You got the ghost!', rent: 'Rent paid!', swamp: 'Get out of my swamp!' }[id]}`, sets = unlocked();
    if (!sets.includes(id)) { store.set(setsKey(), [...kit(), id]); shareUnlocks(); }
    const set = [HATS.find(h => h.id === SETS[id].hat), SHIRTS.find(t => t.id === SETS[id].shirt)].filter(Boolean).map(p => p.name).join(' and ');
    // had it already: then it's about the time it saves
    if (sets.includes(id) || !set) return toast(`${found} -${SECRET_SECONDS} seconds!`, 'stopwatch');
    store.set(newKey(), id); toast(`${set}. Try it on in the dressing room!`, pixels(cut(`${Game.costume.split(' ')[0]} ${SETS[id].hat || 'bald'} ${SETS[id].shirt || 'duck'}`)), 5000, 'New suit!');
  };
  // your own head in the hat of that secret
  const wearing = id => portrait(`${Game.costume.split(' ')[0]} ${SETS[id].hat || 'bald'} duck`);
  function portrait(look) {
    const s = heroSprite(look, 'head'), h = s.height, data = s.getContext('2d').getImageData(0, 0, s.width, h).data, xs = [], ys = [];
    for (let i = 3; i < data.length; i += 4) if (data[i]) { xs.push((i >> 2) % s.width); ys.push(Math.floor((i >> 2) / s.width)); }
    const x = Math.min(...xs), y = Math.min(...ys), c = makeCanvas(Math.max(...xs) - x + 1, Math.max(...ys) - y + 1); c.getContext('2d').drawImage(s, -x, -y); return pixels(c);
  }
  const pixels = c => { c.style.cssText = `width:calc(${c.width}*var(--px));height:calc(${c.height}*var(--px));flex:none`; c.setAttribute('aria-hidden', 'true'); return c; };
  Game.onDie = away => away ? toast('Hey! Catch it before the gap!', 'bomb') : toast('It got away! Next run, new chance.', 'bomb');

  // ---- the four pawns, and Polderen mode ----
  const polderKey = () => 'polder:' + plain(guest.name);
  const pawnTags = () => {
    $('pawns').hidden = !Polder.got.size; document.body.classList.toggle('pawned', !!Polder.got.size);
    $('pawns').setAttribute('aria-label', `${Polder.got.size} of 4 pawns`);
    $('pawns').replaceChildren(...Object.keys(PAWNS).map(id => pixels(Polder.mini(id, Polder.got.has(id)))));
  };
  Game.onPawn = (id, n) => {
    pawnTags();
    if (n < 4) return toast(n === 1 ? `A ${PAWNS[id].name} pawn! It's not alone.` : `The ${PAWNS[id].name}!`, pixels(Polder.big(id)));
    if (store.get(polderKey()) !== null) return toast('All four pawns!', pixels(Polder.big(id)));
    store.set(polderKey(), true); shareUnlocks(); Polder.turn(true, true); lives(); Sound.play('win'); $('toast').classList.remove('show');
    const corners = [0, 1, 2, 3].map(i => { const c = pixels(Polder.corner()); c.className = 'corner c' + i; return c; });
    $('unlocked').replaceChildren(...corners, pixels(Polder.logo()), el('span', 'Polderen mode unlocked')); $('unlocked').classList.add('show');
    setTimeout(() => $('unlocked').classList.remove('show'), 6000);
  };
  function polderSwitch() {
    const on = store.get(polderKey());
    $('polderKey').hidden = on === null; $('polderKey').textContent = `Polderen mode ${on ? 'on' : 'off'}`; $('polderKey').setAttribute('aria-pressed', !!on);
  }
  $('polderKey').addEventListener('click', () => { const on = !store.get(polderKey()); store.set(polderKey(), on); Polder.turn(on, true); polderSwitch(); lives(); });
  Game.onLadder = () => toast('Up you go!');
  Game.onSnake = () => toast('Sssorry! Down you go!', 'snake');
  Game.onMissed = () => toast('You missed your invite! Jump!', 'scroll');
  Game.onScroll = () => { store.set('knows', true); Sound.music(''); setTimeout(() => { if (Game.mode === 'scroll') openScroll('play'); }, 800); };
  // ---- the rent: everything waits until you pay, or don't ----
  let billedAt = 0;
  const JAIL = ['ooooooooooo', 'oSoSSoSSoSo', 'oSoSSoSSoSo', 'oSoSSoSSoSo', 'oSoSSoSSoSo', 'oSoSSoSSoSo', 'oSoSSoSSoSo', 'oSoSSoSSoSo', 'ooooooooooo'];
  Game.onRent = () => {
    billedAt = performance.now(); const poor = Game.points < RENT;
    $('rentDue').textContent = `${RENT} XP`; $('rentHave').textContent = `${Game.points} XP`;
    $('pay').disabled = poor; show('rent', 'rent');
  };
  function rent(pay) {
    if (Game.mode !== 'rent' || performance.now() - billedAt < 400) return; // not by the thumb or key that was still jumping
    show(null, 'play'); if (pay) return Secrets.pay();
    Secrets.jail(); toast('Go to jail!', pixels(toSprite(JAIL, 11, 9)));
  }
  $('pay').addEventListener('click', () => rent(true));
  $('noPay').addEventListener('click', () => rent(false));
  // the key that says yes isn't also a jump
  addEventListener('keydown', e => { if (Game.mode === 'rent' && (e.code === 'Enter' || e.code === 'Space')) { e.preventDefault(); e.stopImmediatePropagation(); if (!e.repeat) rent(!$('pay').disabled && document.activeElement !== $('noPay')); } });

  // ---- pause menu ----
  function pause() {
    if (Game.mode !== 'play') return;
    $('menuNote').textContent = '';
    Sound.hush(); openMenu('pause'); $('resume').focus({ preventScroll: true });
  }
  // the same screen from two sides: a run on hold, or the options from home
  function openMenu(mode) {
    const paused = mode === 'pause';
    $('menuIcon').replaceChildren(icon(paused ? 'stopwatch' : 'disco')); $('menuTitle').textContent = paused ? 'Paused' : 'Options';
    $('paused').hidden = !paused; $('options').hidden = paused; $('switch').textContent = `Not ${guest.name}?`;
    navKeys(); polderSwitch(); show('menu', mode);
  }
  // Dress up, RSVP and Invite: the same keys in the same order. The last one is Options at home, and Home in the pause menu
  function navKeys() {
    const r = guest.rsvp, skin = Game.me && store.get(skinKey()), suit = !skin && store.get(newKey());
    for (const id of ['menuRsvp', 'goRsvp']) { $(id).replaceChildren('RSVP', ...(r ? [icon(r.coming === 'yes' ? 'check' : 'cross')] : [])); $(id).classList.toggle('no', r?.coming === 'no'); $(id).setAttribute('aria-label', !r ? 'RSVP' : r.coming === 'yes' ? "RSVP: I'm in" : "RSVP: I can't"); }
    $('menuRsvp').hidden = !!guest.host; $('goRsvp').hidden = !r || !!guest.host || !!(r.coming === 'yes' && store.get(quickKey())); // at home the big yellow button is the RSVP until there is one
    document.querySelectorAll('.dress').forEach(b => { b.classList.toggle('new', !!(skin || suit)); b.firstElementChild.replaceChildren(SETS[suit] ? wearing(suit) : portrait(skin ? Game.me : Game.costume)); b.lastElementChild.textContent = skin ? 'New skin!' : suit ? 'New suit!' : 'Dress up'; });
  }
  $('menuDress').addEventListener('click', () => booth('pause'));
  $('homeOptions').addEventListener('click', () => { $('menuNote').textContent = ''; openMenu('party'); });
  $('optionsBack').addEventListener('click', () => home());
  function resume() { Sound.unlock(); show(null, 'play'); Sound.music(); }
  $('pause').addEventListener('click', pause);
  $('resume').addEventListener('click', resume);
  $('restart').addEventListener('click', play);
  $('menuHome').addEventListener('click', () => home(welcome()));
  $('menuRsvp').addEventListener('click', rsvp); // and back here, the run waits
  $('menuInvite').addEventListener('click', () => openScroll(Game.hasScroll ? 'menu' : 'play')); // also the way past the first jump
  addEventListener('keydown', e => { if (e.code !== 'Escape' && e.code !== 'KeyP') return; if (Game.mode === 'play') pause(); else if (!$('menu').hidden) Game.mode === 'pause' ? resume() : home(); });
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
  let asking = false; // the first time, the invite asks right away if they're coming
  function openScroll(next) {
    afterScroll = next;
    asking = next === 'play' && !guest.host && !guest.rsvp;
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
    $('quick').hidden = !asking || n !== 1; $('continue').hidden = !$('quick').hidden;
    $('continueText').textContent = afterScroll !== 'play' ? 'Back' : n === 1 ? 'Continue' : "Let's go";
    if (n === 2) $('page2').querySelector('h2').focus();
    measure();
  }
  $('continue').addEventListener('click', () => {
    if (afterScroll === 'rsvp') return rsvp();
    if (afterScroll === 'home') return home();
    if (afterScroll === 'menu') return openMenu('pause');
    if (!$('page1').hidden) return turnPage(2);
    Game.hasScroll = true; Sound.unlock(); Sound.music('walk'); show(null, 'play'); late ? toast(late, 'scroll', 4000) : toast('27 candles. Get them all!', 'candle'); late = '';
  });
  // one tap on the invite is an RSVP, in case they don't finish the game. Costume and message come at the end.
  // Not sure yet sends nothing, then the RSVP just stays open
  const quickKey = () => 'quick:' + plain(guest.name);
  let late = ''; // it didn't send while they were still reading
  $('quick').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    const to = b.dataset.answer; late = '';
    if (to) { $('tip').textContent = to === 'yes' ? 'See you there! For now, enjoy the pre-party.' : 'Too bad! You can still enjoy the pre-party.'; quickSend(to); }
    turnPage(2);
  });
  async function quickSend(to) {
    const me = guest, a = { coming: to, goingAs: to === 'yes' ? outfit.trim() : '', bringing: '', message: '' };
    let sent = false;
    try { sent = (await ask({ action: 'save', name: me.name, rsvp: a })).ok; } catch {}
    if (guest !== me) return;
    const d = draft();
    if (sent) { me.rsvp = a; store.set(quickKey(), to === 'yes'); }
    if (d || !sent) keepDraft({ ...a, ...d, coming: to }); // what they typed before stays, and so does an answer that didn't send
    if (sent) return Game.mode === 'pause' && navKeys();
    const text = "Your RSVP didn't send! Try again in the menu.";
    if (Game.mode === 'scroll') late = text; else meanwhile(me, text);
  }

  // ---- dressing room: the sign above the door shows what they type ----
  let outfit = '';
  const setOutfit = text => { outfit = text; Game.sign = text; if (guest) wearLook(); };
  let changing = false; // here from the home screen, not from the street
  // what they play as: { who, hat, shirt }. Their own character goes first, unless they picked the Birthday Boy over it
  const lookKey = () => 'look:' + plain(guest.name);
  // What they unlocked also goes to the guest list, so it's there on their other devices, or after a phone cleaned up.
  // Both sides only add. An older guest list doesn't send `unlocked`: then it all stays on this device
  const kept = () => [...kit(), ...(store.get(polderKey()) !== null ? ['polder'] : [])];
  function takeUnlocks({ unlocked: there, look }) {
    if (!Array.isArray(there)) return;
    store.set(setsKey(), [...new Set([...kit(), ...there.filter(id => id !== 'polder')])]);
    if (there.includes('polder') && store.get(polderKey()) === null) store.set(polderKey(), true);
    if (look && !store.get(lookKey())) { const l = lookFrom(look); store.set(lookKey(), { ...l, who: l.who === 'any' ? '' : l.who }); }
  }
  async function shareUnlocks() {
    const me = guest, all = kept();
    if (!me.unlocked || all.every(id => me.unlocked.includes(id))) return;
    try { const r = await ask({ action: 'unlock', name: me.name, unlocked: all }); if (r.ok) me.unlocked = r.unlocked; } catch {} // next time then
  }
  // 'candles' between the secrets: they reached the party with all 27, so their own character is theirs. Until then everyone is the Birthday Boy,
  // next to a question mark
  const isMe = () => kit().includes('candles'), drawn = () => costumeOf(outfit) || theirHead(guest.head);
  function unlockMe() {
    store.set(setsKey(), [...kit(), 'candles']);
    if (store.get(lookKey())) store.set(lookKey(), { ...store.get(lookKey()), who: '' }); // theirs goes first in the dressing room
  }
  // a suit they found and haven't seen in the dressing room yet
  const newKey = () => 'newsuit:' + plain(guest.name);
  // the same for their own character, after it came out of the cake
  const skinKey = () => 'newskin:' + plain(guest.name);
  // the secrets they found, in any run
  const setsKey = () => 'sets:' + plain(guest.name), kit = () => { const s = store.get(setsKey()); return Array.isArray(s) ? s : []; }, unlocked = () => kit().filter(id => SETS[id]);
  const has = (kind, id) => (kind === 'hat' ? HATS : SHIRTS).some((p, i) => p.id === id && (!i || p.free)) || unlocked().some(s => SETS[s][kind] === id);
  const mine = (kind, look) => look?.[kind] && has(kind, look[kind]) ? look[kind] : (kind === 'hat' ? HATS : SHIRTS)[0].id;
  // Their own character is their costume, their own head (which one is in the guest list), or both.
  // No who: picked when theirs wasn't drawn yet. A costume still comes as it was drawn, a head waits until they pick it in the dressing room
  const theirHead = id => HEADS.some(h => h.id === id) ? id : '';
  function dressed({ who, hat, shirt }, own, head) {
    if (who === 'boy' || !(own || (who === 'me' && theirHead(head)))) return `boy ${hat} ${shirt}`;
    return `me:${own?.id || ''}:${theirHead(head)} ${who === 'me' ? `${hat} ${shirt}` : 'bald duck'}`;
  }
  const lookOf = (look, own = costumeOf(outfit)) => dressed({ who: isMe() ? look?.who : 'boy', hat: mine('hat', look), shirt: mine('shirt', look) }, own, guest.head);
  // the same in three words, for the guest list: 'me cake rainbow'. 'any' is who picked before theirs was drawn
  const lookText = () => { const look = store.get(lookKey()); return `${isMe() ? look?.who || 'any' : 'boy'} ${mine('hat', look)} ${mine('shirt', look)}`; };
  const lookFrom = text => { const [who, hat, shirt] = /^\w+ \w+ \w+$/.test(text) ? text.split(' ') : ['any', 'bald', 'duck']; return { who, hat, shirt }; };
  const wearLook = () => {
    Game.costume = lookOf(store.get(lookKey()));
    Game.me = isMe() && drawn() ? dressed({ who: '', hat: 'bald', shirt: 'duck' }, costumeOf(outfit) || {}, guest.head) : ''; // who dances next to the cake
  };
  const picked = name => document.querySelector(`#boothForm input[name=${name}]:checked`)?.value;
  // small pictures to pick from: a hat without a head, a shirt without a body
  const trimmed = (w, h, draw) => { const cv = makeCanvas(w, h); draw(cv.getContext('2d')); return cv; };
  const pick = (kind, { id, name }, cv) => {
    const label = document.createElement('label'), input = Object.assign(document.createElement('input'), { type: 'radio', name: kind, value: id }), box = el('span');
    input.setAttribute('aria-label', name); cv.style.width = `calc(${cv.width} * var(--px))`; box.append(cv); label.append(input, box); return label;
  };
  // each set in its own column, what has no partner comes last
  const inRow = (list, kind) => { const sets = Object.values(SETS).map(s => list.find(p => p.id === s[kind])).filter(Boolean); return [list[0], ...sets, ...list.slice(1).filter(p => !sets.includes(p))]; };
  // a guest's head keeps all its hair. The widest goes over the edge of the button: there its outline runs on, so the edge doesn't peek through the curls
  const wholeHead = ({ rows, colors }) => trimmed(20, rows.length, c => {
    paint(c, rows, (20 - rows[0].length) >> 1, 0, { ...ME, ...colors }); if (rows[0].length < 20) return;
    for (const x of [0, 19]) { const hair = rows.map((r, y) => r[x] === '.' ? -1 : y).filter(y => y >= 0); c.fillStyle = ME.o; rows.forEach((r, y) => { if (r[x] === '.' && y > hair[0] && y < hair.at(-1)) c.fillRect(x, y, 1, 1); }); }
  });
  const hatPicture = (h, own, head) => !h.art && !h.head && head ? wholeHead(head) : trimmed(20, 14, c => {
    if (h.head && head) return paint(c, blockHead(head), 3, 0, { ...ME, ...head.colors });
    if (!h.art) return paint(c, h.head || own?.head || HEAD, 3, 0, { ...ME, ...own?.colors }); const rows = h.art[2], w = Math.max(...rows.map(r => r.length)); paint(c, rows, (20 - w) >> 1, (14 - rows.length) >> 1, { ...PAL, o: ME.o, ...h.colors }); });
  const shirtPicture = (id, who = 'boy') => trimmed(20, 14, c => c.drawImage(heroSprite(`${who} bald ${id}`), 6, 31, 20, 9, 0, 2, 20, 9));
  $('hats').append(...inRow(HATS, 'hat').map(h => pick('hat', h, hatPicture(h))));
  $('shirts').append(...inRow(SHIRTS, 'shirt').map(t => pick('shirt', t, shirtPicture(t.id))));
  // the first of each row is how your player was drawn: Mathijs's bald head and duck shirt, or your own head and costume.
  // The creeper head is a whole head, so that one changes along
  function firstPicks(own, head) {
    const creeper = HATS.find(h => h.id === 'creeper');
    for (const [row, id, name, cv] of [['hats', 'bald', own?.hat?.name || (head ? 'No hat' : HATS[0].name), hatPicture(own?.hat || HATS[0], own, head)], ['hats', 'creeper', creeper.name, hatPicture(creeper, null, head)],
      ['shirts', 'duck', own?.shirt?.name || SHIRTS[0].name, shirtPicture('duck', own && 'me:' + own.id)]]) {
      const input = $(row).querySelector(`input[value=${id}]`), c = input.closest('label').querySelector('canvas').getContext('2d');
      input.setAttribute('aria-label', name); c.canvas.height = cv.height; c.drawImage(cv, 0, 0);
    }
  }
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
    const who = picked('who'), hat = picked('hat'), shirt = picked('shirt'), theirs = costumeOf($('outfit').value), head = theirHead(guest.head), soon = !theirs && !head, closed = soon || !isMe(), own = who === 'me' && !closed, label = kind => document.querySelector(`[name=${kind}]:checked`).getAttribute('aria-label');
    firstPicks(own ? theirs : null, own ? HEADS.find(h => h.id === head) : null);
    $('hatName').textContent = label('hat'); $('shirtName').textContent = label('shirt');
    showBig($('boyBig'), cut(own ? 'boy bald duck' : `boy ${hat} ${shirt}`));
    showBig($('meBig'), cut(soon ? 'boy bald duck' : `me:${theirs?.id || ''}:${head} ${own ? `${hat} ${shirt}` : 'bald duck'}`), (closed || veiled) && '#7d5593');
    if (closed) { const c = $('meBig').getContext('2d'); c.fillStyle = '#ffffff'; ['.##.', '#..#', '...#', '..#.', '..#.', '....', '..#.'].forEach((r, y) => [...r].forEach((p, x) => { if (p === '#') c.fillRect(31 + x * 4, 34 + y * 4, 4, 4); })); }
    $('meName').textContent = soon ? 'Coming Soon' : closed ? '27 candles' : 'You';
    $('wardrobe').hidden = who === 'me' && closed; $('meNote').hidden = !(who === 'me' && closed);
    $('meNote').textContent = soon ? 'Your own character is still being drawn. Until then you play as the Birthday Boy.' : changing !== 'party' && Game.candles === 27 ? 'You got all 27! Now run to the party.' : 'Get all 27 candles in one run to unlock yourself. Until then you play as the Birthday Boy.';
    if (changing) Game.costume = lookOf({ who, hat, shirt }, theirs);
    measure();
  }
  // the first look at their own character: a shadow, a few blinks, and there they are
  let veiled = false;
  function unveil() {
    veiled = true;
    [450, 530, 610, 690, 770].forEach((ms, i) => setTimeout(() => { veiled = i % 2 > 0; if ($('booth').hidden) return; dress(); if (!i) Sound.play('win'); }, ms));
  }
  // from: 'party' at home, 'pause' with a run on hold, nothing on the street
  function booth(from) {
    const skin = isMe() && store.get(skinKey()); changing = from; store.set(newKey(), null); store.set(skinKey(), null);
    const look = { ...store.get(lookKey()), ...(skin && { who: '' }) }, // a new skin goes first
      set = (name, value) => { document.querySelector(`#boothForm input[name=${name}][value=${value}]`).checked = true; };
    const own = isMe() && costumeOf(outfit), first = own && !look.who; // the costume is new: as it was drawn
    set('who', !isMe() ? 'boy' : look.who || (own || theirHead(guest.head) ? 'me' : 'boy')); set('hat', first ? 'bald' : mine('hat', look)); set('shirt', first ? 'duck' : mine('shirt', look));
    // only what they unlocked shows
    document.querySelectorAll('#wardrobe input').forEach(i => { i.closest('label').hidden = !has(i.name, i.value); });
    // one thing is nothing to choose from
    document.querySelectorAll('#wardrobe fieldset').forEach(f => { f.hidden = f.querySelectorAll('label:not([hidden])').length < 2; });
    // how many there are stays a secret too
    $('setsNote').textContent = unlocked().length < Object.keys(SETS).length ? 'Unlock suits by finding secrets' : 'You collected all the suits!';
    $('later').hidden = !from;
    $('outfit').value = outfit; if (skin && picked('who') === 'me' && !reducedMotion) unveil(); dress(); show('booth', from || 'booth');
  }
  Game.onBooth = () => booth('');
  $('boothForm').addEventListener('change', e => { if (e.target.type === 'radio') dress(); });
  $('outfit').addEventListener('input', () => { if (!changing) setOutfit($('outfit').value); dress(); });
  $('boothForm').addEventListener('submit', e => {
    e.preventDefault();
    // while theirs isn't drawn or unlocked there is nothing to choose yet, so it still goes first once it's there
    store.set(lookKey(), { who: isMe() && (costumeOf($('outfit').value) || theirHead(guest.head)) ? picked('who') : '', hat: picked('hat'), shirt: picked('shirt') });
    setOutfit($('outfit').value); if (changing) return wear();
    getDressed(); show(null, 'play'); toast('Suits you! To the party!', 'mask');
  });
  $('later').addEventListener('click', () => { if (changing === 'party') return home(); wearLook(); openMenu('pause'); });
  // a new outfit also goes into an answer that's already on the guest list
  async function wear() {
    const btn = $('boothForm').querySelector('.go'), name = outfit.trim(), me = guest, from = changing;
    let sent = true;
    if (guest.rsvp?.coming === 'yes' && guest.rsvp.goingAs !== name) {
      const a = { ...guest.rsvp, goingAs: name };
      btn.disabled = true; btn.textContent = 'Saving';
      try { sent = (await ask({ action: 'save', name: guest.name, rsvp: a })).ok; if (sent) me.rsvp = a; } catch { sent = false; }
      btn.disabled = false; btn.textContent = 'Wear it';
      if (guest !== me || $('booth').hidden) return; // already somewhere else
    } else if (!guest.solo) {
      keepDraft({ ...(draft() || guest.rsvp), goingAs: name });
    }
    if (guest.time && !guest.solo) store.set(scoreKey(), { ...store.get(scoreKey()), wear: true }); // the leaderboard shows what they wear, also without an RSVP
    if (from === 'pause') { Game.dressed = true; $('menuNote').textContent = sent ? 'Suits you! Now finish your run.' : "Your new outfit didn't reach the guest list. Check your internet and wear it again."; return openMenu('pause'); }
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
    Polder.turn(false); guest = null; Game.guestName = ''; Game.crowd = []; show('who', 'title'); $('name').focus();
  }
  $('toName').addEventListener('click', () => who('rsvp'));
  $('whoBack').addEventListener('click', () => show('title', 'title'));
  function enter(g) {
    $('board').tBodies[0].replaceChildren();
    const key = 'score:' + plain(g.name), here = store.get(key) || {};
    // the host's test runs, from before they were on the guest list, don't count
    if (g.host && !g.solo && here.runs) store.set(key, { ...here, runs: here.runs = here.runs.filter(r => r.counts) });
    const runs = here.runs || [], times = [g.time, ...runs.map(r => r.time)].filter(Boolean);
    guest = { ...g, time: times.length ? Math.min(...times) : 0, points: Math.max(g.points || 0, ...runs.map(r => r.points)), candles: here.candles || 0 };
    takeUnlocks(g); if (here.candles === 27 && !isMe()) unlockMe(); shareUnlocks();
    Polder.turn(!!store.get(polderKey()));
    store.set('last', guest.name);
    Game.guestName = guest.name;
    // who said yes, only for the host. Always as their own character. '' is someone whose character isn't drawn yet
    Game.crowd = !g.host || !Array.isArray(g.dancers) ? [] : g.dancers.map(d => costumeOf(d.goingAs) || theirHead(d.head) ? dressed({ ...lookFrom(d.look), who: 'me' }, costumeOf(d.goingAs), d.head) : '');
    setOutfit(draft()?.goingAs || guest.rsvp?.goingAs || guest.goingAs || '');
    Game.candles = guest.candles; wearLook();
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
    $('names').style.setProperty('--room', Math.max(60, $('name').getBoundingClientRect().top - (self.visualViewport?.offsetTop || 0) - 4 * Game.px) + 'px');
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
    const name = Emojis.strip($('name').value) || $('name').value.trim(), btn = $('nameForm').querySelector('.go');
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
  // An answer that isn't sent yet stays on this device, with the sent answer it was meant to change (base).
  // Was there a newer answer since, from another phone? Then that one counts and the draft is gone.
  const answer = r => r ? JSON.stringify([r.coming, ...fields.map(f => r[f] || '')]) : '';
  function draft() {
    const d = store.get(draftKey());
    if (d && (d.base || '') !== answer(guest.rsvp)) { store.set(draftKey(), null); return null; }
    return d;
  }
  const keepDraft = d => store.set(draftKey(), { ...d, base: answer(guest.rsvp) });
  const saveDraft = () => keepDraft(values());
  function rsvp() {
    const paused = Game.mode === 'pause'; $('menuNote').textContent = '';
    if (!paused) Sound.music('');
    const r = guest.rsvp, d = { ...(draft() || r) };
    $('rsvpWhen').lastElementChild.textContent = `${PARTY.when}${PARTY.time ? ', ' + PARTY.time : ''}. ${PARTY.where}`;
    if (outfit.trim()) d.goingAs = outfit; // fresh from the dressing room
    $('hello').textContent = `Hi ${guest.name}!`;
    $('status').textContent = !r ? '' : r.coming === 'yes' && store.get(quickKey()) ? "You're in! Anything to add?" : r.coming === 'yes' ? `You're in${r.goingAs ? ` as ${Emojis.tidy(r.goingAs)}` : ''}! New plan? Change it below.` : "You can't make it, and that's okay. Plans changed? Change it below.";
    $('reply').textContent = guest.reply ? `${PARTY.host}: ${Emojis.tidy(guest.reply)}` : '';
    document.querySelectorAll('input[name=coming]').forEach(i => { i.checked = i.value === d.coming; });
    fields.forEach(f => { $(f).value = d[f] || ''; });
    $('ifYes').hidden = d.coming !== 'yes'; $('sendError').textContent = '';
    const known = paused || Game.mode === 'party'; // came from the pause menu or home
    $('back').textContent = known ? 'Back' : 'See invite'; $('back').dataset.icon = known ? 'left' : 'note';
    show('rsvp', Game.mode);
  }
  $('back').addEventListener('click', () => Game.mode === 'pause' ? openMenu('pause') : Game.mode === 'party' ? home() : openScroll('rsvp'));
  $('rsvpForm').addEventListener('input', () => { $('ifYes').hidden = coming() !== 'yes'; setOutfit($('goingAs').value); saveDraft(); });
  // the answer came through, or didn't, while they already went on: say so without interrupting
  function meanwhile(me, text) {
    if (guest !== me) return;
    if (Game.mode === 'play') toast(text, 'scroll', 4000); else if (!$('menu').hidden) $('menuNote').textContent = text; else if (!$('home').hidden) home({ ...head, text });
  }
  $('rsvpForm').addEventListener('submit', async e => {
    e.preventDefault();
    const a = values(), btn = $('send'), me = guest, key = draftKey(), here = () => guest === me && !$('rsvp').hidden; // they can walk away while it's sending
    fields.forEach(f => { a[f] = a[f].trim(); });
    if (a.coming !== 'yes') a.goingAs = '';
    btn.disabled = true; btn.textContent = 'Sending'; $('sendError').textContent = '';
    try {
      const r = await ask({ action: 'save', name: me.name, rsvp: a });
      if (!r.ok) throw new Error(r.reason);
      me.rsvp = a; store.set(key, null); store.set('quick:' + plain(me.name), null);
      if (guest === me) setOutfit(a.goingAs);
      const done = a.coming === 'yes' ? `See you there, ${me.name}!` : `Too bad, ${me.name}!`;
      if (!here()) meanwhile(me, `RSVP sent! ${done}`);
      else if (Game.mode === 'pause') { $('menuNote').textContent = a.coming === 'yes' ? `${done} Now finish your run.` : `${done} You can still finish your run.`; openMenu('pause'); }
      else home(a.coming === 'yes' ? { title: done, text: Game.candles === 27 ? 'All 27 candles lit. Now go practise blowing them out.' : Game.candles ? `You lit ${Game.candles} of 27 candles. It's still a bit dark in here.` : 'The cake is still dark. Play to light all 27 candles.' }
        : { title: done, text: 'A bit sad, but totally fine. Plans changed? Just change your RSVP.' });
    } catch { $('sendError').textContent = "That didn't send. Check your internet and try again."; if (!here()) meanwhile(me, "Your RSVP didn't send! Try again."); }
    btn.disabled = false; btn.textContent = 'Send';
  });

  // ---- home: scores, outfit, RSVP and invite in one place ----
  const welcome = () => guest.host ? { title: `Happy birthday, ${guest.name}!` }
    : { title: guest.time || guest.rsvp ? `Welcome back, ${guest.name}!` : `Hi ${guest.name}!`, text: guest.time ? '' : 'No time yet. Reach the front door to get on the list.' };
  let head = {}; // what the top of the screen says. home() without a new one keeps it
  function home(top = head) {
    head = top;
    $('homeTitle').textContent = top.title; $('homeText').textContent = top.text || '';
    stats('homeStats', top.stats || []);
    $('homeReply').textContent = guest.reply ? `${PARTY.host}: ${Emojis.tidy(guest.reply)}` : '';
    // the big button is the RSVP until there is one
    const quick = guest.rsvp?.coming === 'yes' && store.get(quickKey()), answered = guest.host || !!guest.rsvp && !quick; // said yes on the invite: costume and message are still open
    $('homeRsvp').hidden = answered; $('homeRsvp').textContent = quick ? 'Finish RSVP' : 'RSVP'; $('again').classList.toggle('go', answered);
    $('again').textContent = top.stats ? 'Play again' : 'Play'; $('again').dataset.icon = top.stats ? 'retry' : 'play';
    wearLook(); navKeys();
    Sound.unlock(); if (Game.mode !== 'party') Sound.music('birthday');
    show('home', 'party'); board();
    if (Game.me && !store.get(metKey())) meet();
  }
  // the first time their own character is there, it jumps out of the cake. The panel waits for that
  const metKey = () => 'met:' + plain(guest.name);
  function meet() {
    store.set(metKey(), true); store.set(skinKey(), true); navKeys();
    if (reducedMotion) return;
    const me = guest, later = (ticks, f) => setTimeout(() => { if (guest === me && Game.mode === 'party') f(); }, ticks * 1000 / 60);
    $('home').classList.add('wait'); Game.pop = Game.time;
    for (const t of [16, 34, 52]) later(t, () => Sound.play('bump'));
    later(POP.out, () => Sound.play('win'));
    setTimeout(() => { $('home').classList.remove('wait'); Game.pop = null; if (!$('home').hidden) $('home').querySelector('h2').focus({ preventScroll: true }); }, POP.done * 1000 / 60);
  }
  $('goOutfit').addEventListener('click', () => booth('party'));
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
  for (const t of ['pointerup', 'touchend', 'keydown']) addEventListener(t, () => Sound.wake(), true);
  // leaving the page pauses the run
  document.addEventListener('visibilitychange', () => { Game.paused = document.hidden; if (document.hidden) { pause(); Sound.hush(); } else { Sound.wake(); if (Game.mode !== 'pause') Sound.music(); } });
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
