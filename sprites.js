// Pixel art as text: every letter is a colour, '.' is see-through.
const PAL = { o:'#24102f', W:'#ffffff', K:'#33263d', R:'#e5344e', Y:'#ffd23f', O:'#f08a24', G:'#3fae5a', g:'#24793f',
  P:'#7a3fc0', V:'#a56be8', M:'#ff6fa3', S:'#c9d3dc', D:'#7f8b99', B:'#9a5a2c', b:'#c98a4b', C:'#58d0e0', w:'#fff0d0', d:'#e3c48f',
  m:'#c93f7c', r:'#a81c3c', a:'#ff8a94', y:'#d98f1c', n:'#4a2560', e:'#d9cfe6', L:'#8fdc7c', k:'#54291b', I:'#18521c', i:'#1fa127' };

// ---- the player: Mathijs's own drawing, facing right ----
const ME = { ...PAL, o: '#000000', s: '#fad7d7', t: '#484496', p: '#87530b', g: '#6e6765', h: '#e0d89f', Y: '#ffbb00', m: '#cc8a76', e: '#deb6b6' };
const HEAD = ['....oooooo', '..oossssssoo', '.osssssssssso', 'osssssssssssso', 'osssssssssssso', 'ossggssssggsso', 'osgWoggggWogso', 'osgWogssgWogso',
  'ossggssssggsso', 'opsssppppssspo', 'oppppmpppppppo', '.oppppmmppppo', '..oppppppppo', '...oooooooo'];
const TORSO = ['otttttttto', 'ottWWWttto', 'ottoWottto', 'ottYYYYtto', 'oottttttoo'];

// Every pose is the same head and torso with other arms and legs. A limb is a path;
// head and body are how far those parts move. Frames are 32 x 40, feet on the last row.
const stand = { head: [0, 0], body: 0, arms: [[[11, 33], [11, 35]], [[20, 33], [20, 35]]], legs: [[[13, 36], [13, 37]], [[17, 36], [17, 37]]], shoes: [[13, 38, 2, 1], [17, 38, 2, 1]] };
// classic four-step walk: step, pass, step, pass, one pixel higher on the pass
const step1 = { head: [0, 0], body: 0, legs: [[[13, 36], [12, 37]], [[17, 36], [18, 37]]], shoes: [[11, 38, 2, 1], [18, 38, 3, 1]] };
const pass1 = { head: [0, -1], body: -1, arms: [[[11, 32], [11, 34]], [[20, 32], [20, 34]]] };
const WALK = [
  { ...step1, arms: [[[11, 33], [10, 35]], [[20, 33], [19, 35]]] },
  { ...pass1, legs: [[[16, 35], [16, 35]], [[14, 35], [14, 37]]], shoes: [[16, 37, 3, 1], [14, 38, 3, 1]] },
  { ...step1, arms: [[[11, 33], [12, 35]], [[20, 33], [21, 35]]] },
  { ...pass1, legs: [[[13, 35], [13, 35]], [[16, 35], [16, 37]]], shoes: [[12, 37, 3, 1], [16, 38, 3, 1]] },
];
const POSES = {
  idle: stand,
  breathe: { ...stand, head: [0, 1] },
  wave1: { ...stand, arms: [stand.arms[0], [[20, 33], [23, 32], [23, 29]]] },
  wave2: { ...stand, arms: [stand.arms[0], [[20, 33], [23, 32], [25, 29]]] },
  jump: { head: [0, 0], body: 0, arms: [[[11, 33], [9, 35]], [[20, 33], [23, 32], [23, 29]]], legs: [[[13, 36], [12, 37]], [[17, 35], [19, 35]]], shoes: [[10, 38, 3, 1], [19, 37, 3, 1]] },
  fall: { head: [0, 0], body: 0, arms: [[[11, 33], [8, 32]], [[20, 33], [23, 32]]], legs: [[[13, 36], [12, 37]], [[17, 36], [18, 37]]], shoes: [[11, 38, 3, 1], [18, 38, 3, 1]] },
  land: { ...stand, head: [0, 1], arms: [[[11, 33], [9, 35]], [[20, 33], [22, 35]]] },
};
WALK.forEach((pose, i) => { POSES['walk' + i] = pose; });

// ---- the dressing room: a hat and a shirt for the Birthday Boy ----
// The first of each is Mathijs as drawn. A hat hangs on the head: [x, y, rows], from its top left corner.
// A shirt can replace the torso, recolour the sleeves (t), hands (s), trousers (h) and shoes (g), and add a skirt, a cane or its own head.
const HATS = [
  { id: 'bald', name: 'Bald' },
  { id: 'party', name: 'Birthday hat', free: true, art: [3, -8, ['...oo', '..oWWo', '..oWWo', '..oMMo', '.oMMMMo', '.oCCMMo', 'oMMCCMMo', 'oMMMMCCo', 'oYYYYYYo', 'oooooooo']] },
  { id: 'cake', name: 'Cake', art: [1, -9, ['.....oo', '....oYYo', '....oOOo', '....oCWo', '.ooooWCoooo', 'okkkkkkkkkko', 'okBkkBBkkBko', 'oBBBBBBBBBBo', 'owwwwwwwwwwo', 'oBBBBBBBBBBo', '.oooooooooo']] },
  { id: 'duck', name: 'Duck', art: [1, -8, ['.....oooo', '....oYYYYo', '....oYYoYooo', '....oYYYYOOOo', '.oo.oYYYYooo', 'oYYooYYYYo', 'oYYYYYYYYYo', 'oYyyYYYYYYo', '.oyyyyyyyo', '..ooooooo']] },
  { id: 'crown', name: 'Crown', art: [1, -4, ['.o...oo...o', 'oYo.oYYo.oYo', 'oYYoYYYYoYYo', 'oYRYYCCYYRYo', 'oyyyyyyyyyyo', '.oooooooooo']] },
  { id: 'top', name: 'Top hat', colors: { T: '#1f1b1b', L: '#575050', l: '#6e6765' }, art: [0, -7, ['...oooooooo', '..oLTTTTTTTo', '..oLTTTTTTTo', '..oLTTTTTTTo', '..ollllllllo', '.oooooooooooo', 'oLTTTTTTTTTTTo', '.oooooooooooo']] },
  // drawn by Mathijs
  { id: 'ogre', name: 'Shrek ears', art: [-2, -1, ['.oo............oo', 'oIIo..........oIIo', 'oIiio........oiiIo', '.oooio......oiooo', '....o........o']] },
  // drawn by Mathijs, a whole new head
  { id: 'creeper', name: 'Creeper head', head: ['.oooooooooooo', 'osssssssssssso', 'osssssssssssso', 'osssssssssssso', 'osssssssssssso', 'ossggssssggsso', 'osgoWggggoWgso', 'osgoWgssgoWgso', 'ossggssssggsso', 'opsssppppssspo', 'opppppppmppppo', 'opppppmmpppppo', 'oppppppppppppo', '.oooooooooooo'] },
];
const SHIRTS = [
  { id: 'duck', name: 'Duck shirt' },
  { id: 'duckling', name: 'Duck suit', colors: { t: '#ffd23f', s: '#d98f1c', h: '#f08a24', g: '#f08a24' }, torso: ['oYYYYYYYYo', 'oYYwwwwYYo', 'oYYwwwwYYo', 'oYYwwwwYYo', 'ooYYwwYYoo'] },
  { id: 'rainbow', name: 'Rainbow shirt', colors: { t: '#a56be8' }, torso: ['oRRRRRRRRo', 'oOOOOOOOOo', 'oYYYYYYYYo', 'oGGGGGGGGo', 'ooCCCCCCoo'] },
  // drawn by Mathijs
  { id: 'ogre', name: 'Shrek suit', colors: { t: '#faf2d7', s: '#1fa127', h: '#422e13', g: '#87530b' }, torso: ['otggttggto', 'otggttggto', 'otggttggto', 'otttttttto', 'oottttttoo'] },
  { id: 'dress', name: 'Red dress', colors: { t: '#e5344e' }, torso: ['oRssssssRo', 'oRRRRRRRRo', 'oRRRRRRRRo', 'oorrrrrroo', 'oRRRRRRRRo'], skirt: ['.oRRRRRRRRRRo', 'oRRaRRRRRRaRRo', 'oooooooooooooo'] },
  // drawn by Mathijs, with a monocle, a moustache and a cane in the front hand
  { id: 'banker', name: 'Banker suit', colors: { t: '#1f1b1b', h: '#575050' }, cane: true, torso: ['otttWWttto', 'ottttWttto', 'otttttttto', 'otttttttto', 'oohhhhhhoo'],
    face: ['', '', '', '', '', '.........gg', '........g..g', '........g..g', '.........gg', '....W.WWWW.W', '.....WWWWWW'], // the monocle and moustache by themselves, for the guests' own heads
    smallEye: ['', '', '', '', '', '........ggg', '.......gW.Wg', '.......gW.Wg', '........ggg', '....W.WWWW.W', '.....WWWWWW'], // the same around an eye of one pixel wide, without white
    head: ['....oooooo', '..oossssssoo', '.osssssssssso', 'osssssssssssso', 'osssssssssssso', 'ossssssssggsso', 'ossWosssgWogso', 'ossWosssgWogso', 'oeseeeeeeggseo', 'opeWeWWWWeWepo', 'opppWWWWWWpppo', '.oppppmmppppo', '..oppppppppo', '...oooooooo'] },
  // drawn by Mathijs: no arms, and feet that move by themselves
  { id: 'creeper', name: 'Creeper suit', colors: { D: '#1d5e1f', d: '#368739', l: '#41a644' }, body: ['oDdDdlDo', 'odDlDddo', 'odldDddo'], feet: [['oodDl', 'odddd', 'odldo', 'oDdlo', 'ooooo'], ['ddDoo', 'dDldo', 'oddlo', 'oDdDo', 'ooooo']] },
];
// Bald, the duck shirt and what's marked free are always there. Every secret unlocks a hat and a suit: change the pairs here.
const SETS = {
  duck: { hat: 'duck', shirt: 'duckling' },
  rook: { hat: 'crown', shirt: 'dress' },
  bomb: { hat: 'creeper', shirt: 'creeper' },
  ghost: { hat: 'cake', shirt: 'rainbow' },
  rent: { hat: 'top', shirt: 'banker' },
  swamp: { hat: 'ogre', shirt: 'ogre' },
};

// ---- the mobs: fruit with legs and a bad mood ----
// 12 rows of fruit, a face on top, then two steps of the walk
const GRUMPY = ['oo....oo', '.oo..oo.', 'WWo..oWW', 'WWo..oWW', '..oooo..', '.o....o.'];
const LEGS = [['....oo....oo', '....oo....oo', '..oWWo..oWWo', '..oooo..oooo'], ['.....oo..oo', '......oooo', '....oWWoWWo', '....ooooooo']];
const FRUIT = [
  { id: 'apple', X: '#e5344e', x: '#a81c3c', face: [4, 5], body: ['.......oo.ooo', '.......oBoGGgo', '...oooooBoogoo', '..oRRRRooooRRRo', '.oRaaRRRRRRRRRro', '.oRaRRRRRRRRRRro', '.oRRRRRRRRRRRRro', '.oRRRRRRRRRRRRro', '.oRRRRRRRRRRRRro', '..oRRRRRRRRRRro', '..orRRRRRRRRrro', '...oorrroorroo'] },
  { id: 'orange', X: '#f08a24', x: '#d98f1c', face: [4, 5], body: ['.......oo.oo', '......oGGoGGo', '....ooooGGgoo', '...oOOOOooOOOo', '..oOwwOOOOOOOyo', '.oOwOOOOOOOOOOyo', '.oOOOOOOOOOOOOyo', '.oOOOOOOOOOOOOyo', '.oOOOOOOOOOOOyyo', '..oOOOOOOOOOyyo', '...oyOOOOOyyyo', '....ooyyyyyoo'] },
  { id: 'strawberry', X: '#ff6fa3', x: '#c93f7c', face: [4, 4], body: ['.......oGGo', '...ooooGGoooo', '..oGGgGGGGgGGo', '.oMgMMggggMMgMo', '.oMMMMMMMMMMMMmo', '.oMYMMMMMMMMYMmo', '.oMMMMMMMMMMMMmo', '..oMMMMMMMMMMmo', '..oMYMMMMMMYmmo', '...oMMMMMMMMmo', '....oMMYMMmmo', '.....oommmoo'] },
  { id: 'pear', X: '#8fdc7c', x: '#3fae5a', face: [4, 5], body: ['........oo.oo', '.......oBooGGo', '.....ooooBoGoo', '....oLwLLLLo', '....oLLLLLLGo', '...oLLLLLLLLGo', '..oLwLLLLLLLLGo', '.oLwLLLLLLLLLLGo', '.oLLLLLLLLLLLLGo', '.oLLLLLLLLLLLLGo', '..oGLLLLLLLLGGo', '...ooGGGGGGGoo'] },
  // this one hops
  { id: 'melon', X: '#e5344e', x: '#3fae5a', face: [4, 3], body: ['', 'oooooooooooooooo', 'oGwaRRRRRRRRRwGo', 'oGwRRRRRRRRRRwGo', 'oGwRRRRRRRRRowGo', 'oGwRRRRRRRRRRwGo', 'oGwoRRRRRRRRRwGo', '.oGwRRRRRRRRwGo', '.oGwwRRRRRRwwGo', '..oGGwwwwwwGGo', '...ooGGGGGGoo', '.....oooooo'] },
].map(f => ({ ...f, walk: LEGS.map(legs => [...f.body, ...legs]), flat: [...Array(9).fill(''), '....oooooooo', '..ooXXXXXXXXoo', '.oXWoXXXXXXWoXo', '.oXXXXooooXXXXo', 'oxXXXXXXXXXXXXxo', 'oxxxxxxxxxxxxxxo', '.oooooooooooooo'] }));
const candleArt = flame => [...flame, '.ooooo', 'oMMWWeo', 'oMWWMmo', 'oWWMMmo', 'oWMMWeo', 'oMMWWeo', 'oMWWMmo', 'oWWMMmo', 'oWMMWeo', '.ooooo'];
const CANDLES = [candleArt(['...o', '..oYo', '..oYYo', '.oYWYo', '.oOWOo', '..ooo']), candleArt(['....o', '...oYo', '..oYYo', '..oYWYo', '..oOWOo', '...oo'])];
const SCROLL = [
  '..........oo....oo',
  '.........oRRo..oRRo',
  '.oo......oRRRooRRRo......oo',
  'obboooooooRRRRRRRRooooooobbo',
  'obwwwwwwwoRRRRRRRRowwwwwwwbo',
  'obwwwwwwwwoooRRooowwwwwwwwbo',
  'obwwwwwwwwwoRRRRowwwwwwwwwbo',
  'obwwwwwwwwwoRooRowwwwwwwwwbo',
  'obdddddddddoRooRodddddddddbo',
  'obboooooooooRooRooooooooobbo',
  '.oo.......oRo..oRo.......oo',
  '..........oo....oo',
  '',
];
const SCROLL_LOOSE = [
  '',
  '',
  '.oo......................oo',
  'obboooooooooooooooooooooobbo',
  'obwwwwwwwwwwwwwwwwwwwwwwwwbo',
  'obwwwwwwwwwwwwwwwwwwwwwwwwbo',
  'obwwwwwwwwwwwwwwwwwwwwwwwwbo',
  'obwwwwwwwwwwwwwwwwwwwwwwwwbo',
  'obddddddddddddddddddddddddbo',
  'obboooooooooooooooooooooobbo',
  '.oo......................oo',
  '',
  '',
];
// board game pawn, X takes the player colour
// X colour, l light side, x dark side: the shading follows the shape
const shaded = rows => rows.map(r => r.replace(/X{1,2}(?=o\.*$)/, m => 'x'.repeat(m.length)).replace('X', 'l'));
const PAWN = shaded(['....oooo', '...oXXXXo', '..oXWXXXXo', '..oXWXXXXo', '..oXXXXXXo', '...oXXXXo', '..oooooooo', '..oXXXXXXo', '...oXXXXo', '...oXXXXo', '..oXXXXXXo', '.oXXXXXXXXo', '.oXXXXXXXXo', '.oooooooooo']);
const KNIGHT = shaded(['......o..o', '.....oXooXo', '....oXXXXXoo', '...oXXXXXXXXo', '..oXXoXXXXXXo', '.oXXXXXXXXXoXo', '.oXXXXXXXXXXXo', '.oXXooXXXXXoXXo', '..oo.oXXXXXXXXo', '....oXXXXXXoXo', '....oXXXXXXXXo', '...oXXXXXXXXo', '...oXXXXXXXXo', '....oXXXXXXo', '..ooooooooooo', '..oXXXXXXXXXo', '.ooooooooooooo', '.oXXXXXXXXXXXo', '.oXXXXXXXXXXXo', '.ooooooooooooo']);
const HEART = ['..oo...oo', '.oaRo.oRRo', 'oaWWRoRRRro', 'oaWRRRRRRro', 'oRRRRRRRRro', '.oRRRRRRro', '..oRRRRro', '...oRRro', '....oro', '.....o'];
const mirrored = rows => rows.map(r => r + [...r].reverse().join(''));
const SNAKE_HEAD = mirrored(['..oooo....', '.oWWWWo...', '.oWWooWooo', '.oWWooWoLL', '.ooWWWoLLL', 'oLGoooLGGG', 'oLGGGGGGGG', 'oGGGGoGGGG', 'oGGGGGGGGG', 'oGoooooooo', 'oGoWorrrrr', 'oGooorrrMM', '.oggorrMMM', '..oggooMMm', '...ooooMMm', '......oMmo', '.......oo.']);
// toys lost in the soil: 1 face, 2 light, 3 shadow
const BURIED = [
  ['...2222222222', '..211111111113', '.21131111111113', '.21333111131113', '.21131111311113', '.21111331111113', '.2111333333113', '.211133..33113', '..333......33'],
  ['.2222222222', '211111111113', '213311113313', '213311113313', '211111111113', '211113311113', '211113311113', '211111111113', '213311113313', '213311113313', '211111111113', '.3333333333'],
  ['...2222', '..211113', '.21133113', '2113113113', '2113113113', '2113113113', '2113113113', '.21133113', '..211113', '...3333'],
  ['.222......222', '21113....21113', '211113..211113', '.2111222211113', '..21111111113', '.2111333311113', '211113..311113', '21113....31113', '.333......333'],
  ['..2222', '.211113', '21133113', '21133113', '.211113', '..2113', '..2113', '..211133', '..2113', '..211133', '..2133', '...33'],
];
// two clouds and a wisp, lit from above: 1 light, 2 middle, 3 shade
const CLOUDS = [[58, 20, [[12, 14, 7], [23, 9, 9], [36, 11, 8], [47, 15, 6]]], [40, 14, [[9, 10, 5], [18, 7, 7], [29, 10, 5]]], [30, 7, [[8, 5, 3], [16, 4, 4], [23, 5, 3]]]].map(([w, h, blobs]) => {
  const inside = (x, y) => y >= 0 && y < h - 1 && blobs.some(([a, b, r]) => (x - a) ** 2 + (y - b) ** 2 < r * r + 1);
  return Array.from({ length: h }, (_, y) => Array.from({ length: w }, (_, x) => !inside(x, y) ? '.' : !inside(x + 1, y - 2) || !inside(x, y - 2) ? '1' : y > h - 5 || (y > h - 7 && (x + y) % 2) ? '3' : '2').join(''));
});
// the sign on the way to the swamp, as Mathijs drew it: a green, b red, c shadow, d white
const OGRE_SIGN = ['.................bb', '.bbbb...b....b...b.b.bb', '..b.b.bb.b...b...bb..b', '..bb..b..b.b.b.b.b.b.bb', '..b.b.bb..b.b.b.b..b.b', '..b.b.b.......bbb....bbb', '.bbb..bb.....b...b', '', '...........aaaaaa', '..........aaaaaaaaa', '..a......aaaaaaaaaaa', '.aaa....aacccaaaccca...aa', 'accaaaaaacdddcacdbdda..aca', 'ccaaaaaaacbbcaaddbddaaaacc', '.a....aaaccccaaaaaaaaaaaac', '......aaaaaaacaaaaaaaaa..a', '.....aaaaaaacaaaaaaaaaa', '....caadddddaccaadddddaa', '...ccabbbbdddbdbdbbbbbaa', '...caabbbbbdbdbdbbbbbbaaa', '...caadddddacccaadddddaaa', '...caaccccccaaaccccaaaaaa', '...ccaaaaaaacaaaaaaaaaaaa', '...ccaaaaaaacaaaaaaaaaaac', '....ccaaaaaaacaaaaaaaaac', '....ccccaaaaaaaaaaaaaac', '......ccccccaaaaaaaaaa', '.........ccccccccaa'];
const SUITS = {
  heart: ['.aR.RR', 'aRRRRRr', 'RRRRRRr', 'RRRRRRr', '.RRRRr', '..RRr', '...r'],
  spade: ['...o', '..ooo', '.ooooo', 'ooooooo', 'ooooooo', '.o.o.o', '..ooo'],
  diamond: ['...a', '..aRR', '.aRRRR', 'aRRRRRr', '.RRRRr', '..RRr', '...r'],
  club: ['..ooo', '..ooo', 'oo.o.oo', 'ooooooo', 'oo.o.oo', '...o', '..ooo'],
};
const ARROW = ['...WW', '..WWW', '.WWWWWWWWW', 'WWWWWWWWWW', 'WWWWWWWWWW', '.WWWWWWWWW', '..WWW', '...WW'];

const makeCanvas = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });

function paint(ctx, rows, x, y, pal = PAL) {
  rows.forEach((row, j) => [...row].forEach((ch, i) => {
    if (!pal[ch]) return;
    ctx.fillStyle = pal[ch];
    ctx.fillRect(x + i, y + j, 1, 1);
  }));
}
// 4 x 4 dither: true for a share t of the pixels, evenly spread
const DITHER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const dither = (x, y, t) => DITHER[(y & 3) * 4 + (x & 3)] < t * 16;
// a round glow in hard steps, no blur
function haloSprite(r, color) {
  const cv = makeCanvas(r * 2, r * 2), x = cv.getContext('2d'); x.fillStyle = color; x.globalAlpha = 0.16;
  for (const q of [r, Math.round(r * 0.6)]) for (let j = 0; j < q * 2; j++) { const w = Math.round(Math.sqrt(q * q - (j - q + 0.5) ** 2)); x.fillRect(r - w, r - q + j, w * 2, 1); }
  return cv;
}
// the same, made of loose pixels
function glowSprite(r, color, strength = 0.6) {
  const cv = makeCanvas(r * 2, r * 2), x = cv.getContext('2d'); x.fillStyle = color;
  for (let j = 0; j < r * 2; j++) for (let i = 0; i < r * 2; i++) if (dither(i, j, (1 - Math.hypot(i - r + 0.5, j - r + 0.5) / r) * strength)) x.fillRect(i, j, 1, 1);
  return cv;
}
function toSprite(rows, w, h, pal) {
  const c = makeCanvas(w, h);
  paint(c.getContext('2d'), rows, 0, 0, pal);
  return c;
}

const heroCache = {};
// look is 'who hat shirt'. who is 'boy', or 'me:costume:head' with an id from costumes.js and one from heads.js. Either can be left out: 'me::curls'
function heroSprite(look, pose = 'idle') {
  const key = look + ',' + pose;
  if (heroCache[key]) return heroCache[key];
  const [who, hatId, shirtId] = look.split(' '), [, costume, headId] = who.split(':'), own = COSTUMES.find(c => c.id === costume), guest = HEADS.find(h => h.id === headId);
  const hat = HATS.slice(1).find(h => h.id === hatId) || own?.hat || HATS[0], shirt = SHIRTS.slice(1).find(t => t.id === shirtId) || own?.shirt || SHIRTS[0];
  const skin = { ...ME, ...own?.colors, ...(guest?.colors.s && { s: guest.colors.s }) }, pal = { ...skin, ...shirt.colors }, bright = { ...PAL, o: ME.o, s: skin.s, t: ME.t, ...shirt.colors };
  const c = makeCanvas(32, 40), x = c.getContext('2d'), p = POSES[pose] || POSES.idle;
  const block = (color, a, b, w, h) => { x.fillStyle = pal[color]; x.fillRect(a, b, w, h); };
  // outline first, then the colour on top
  const limb = (path, size, colors) => {
    const dots = [];
    path.slice(1).forEach(([bx, by], i) => {
      const [ax, ay] = path[i], n = Math.max(Math.abs(bx - ax), Math.abs(by - ay), 1);
      for (let k = i ? 1 : 0; k <= n; k++) dots.push([Math.round(ax + (bx - ax) * k / n), Math.round(ay + (by - ay) * k / n)]);
    });
    dots.forEach(([a, b]) => { block('o', a - 1, b, size + 2, size); block('o', a, b - 1, size, size + 2); });
    dots.forEach(([a, b], i) => block(colors[+(i >= dots.length - 2)], a, b, size, size));
  };
  // a guest's head is painted twice: all the hair behind the body, then the face in front of it
  const [hx, hy] = p.head, face = { ...skin, ...guest?.colors }, block14 = guest && hat.id === 'creeper';
  const guestHead = front => guest.rows.forEach((row, j) => { const [a, b] = guest.at, y = b + j; if (front && y > 13) return;
    paint(x, [front ? [...row].map((ch, i) => a + i < 0 || a + i > 13 ? '.' : ch).join('') : row], 9 + hx + a, 18 + hy + y, face); });
  if (guest && !block14) guestHead(false);
  if (!shirt.feet) p.legs.forEach((leg, i) => {
    limb(leg, 2, ['h', 'h']);
    const [a, b, w, h] = p.shoes[i];
    block('o', a - 1, b, w + 2, h); block('o', a, b - 1, w, h + 2); block('g', a, b, w, h);
    if (h === 1) block('h', a, b - 1, 2, 1);
  });
  if (shirt.skirt) { paint(x, shirt.skirt, 9, 36 + p.body, bright); p.shoes.forEach(([a, b, w, h]) => block('g', a, b, w, h)); }
  if (shirt.feet) { // apart on a step, one up on a pass
    const wide = /walk[02]|fall|jump/.test(pose), up = { walk1: 0, walk3: 1, jump: 1 }[pose];
    if (p.body) paint(x, shirt.body.slice(-1), 12, 34, bright);
    paint(x, shirt.body, 12, 32 + p.body, bright);
    shirt.feet.forEach((foot, i) => paint(x, foot, 11 + i * 5 + (wide ? i * 2 - 1 : 0), 35 - (up === i), bright));
    if (wide) paint(x, ['dd', 'dd', 'oo'], 15, 35, bright);
  } else if (shirt.torso) paint(x, shirt.torso, 11, 32 + p.body, bright); else paint(x, TORSO, 11, 32 + p.body, pal);
  if (!shirt.feet) p.arms.forEach(arm => limb(arm, 1, ['t', 's']));
  if (shirt.cane) { const [a, b] = p.arms[1].at(-1); block('t', a + 2, b, 2, 1); }
  if (pose === 'head') { x.clearRect(0, 0, 32, 40); if (guest && !block14) guestHead(false); } // only the head, with all its hair
  if (guest) {
    if (block14) paint(x, blockHead(guest), 9 + hx, 18 + hy, face); else guestHead(true);
    if (shirt.face && !block14) paint(x, guest.rows[6 - guest.at[1]][9 - guest.at[0]] === 'o' ? shirt.smallEye : shirt.face, 9 + hx, 18 + hy, face);
  } else paint(x, hat.head || own?.head || shirt.head || HEAD, 9 + hx, 18 + hy, skin);
  if (hat.art) { const [ox, oy, rows] = hat.art; paint(x, rows, 9 + hx + ox, 18 + hy + oy, { ...bright, ...hat.colors }); }
  return heroCache[key] = c;
}

// Small bitmap lettering for signs inside the world.
const FONT = Object.fromEntries(`A 010 101 111 101 101|B 110 101 110 101 110|C 011 100 100 100 011|D 110 101 101 101 110|E 111 100 110 100 111|F 111 100 110 100 100|G 011 100 101 101 011|H 101 101 111 101 101|I 111 010 010 010 111|J 001 001 001 101 010|K 101 101 110 101 101|L 100 100 100 100 111|M 10001 11011 10101 10001 10001|N 1001 1101 1011 1001 1001|O 010 101 101 101 010|P 110 101 110 100 100|Q 010 101 101 111 011|R 110 101 110 101 101|S 011 100 010 001 110|T 111 010 010 010 010|U 101 101 101 101 111|V 101 101 101 101 010|W 10001 10001 10101 11011 10001|X 101 101 010 101 101|Y 101 101 010 010 010|Z 111 001 010 100 111|0 111 101 101 101 111|1 010 110 010 010 111|2 111 001 111 100 111|3 111 001 011 001 111|4 101 101 111 001 001|5 111 100 111 001 111|6 111 100 111 101 111|7 111 001 010 010 010|8 111 101 111 101 111|9 111 101 111 001 111|! 1 1 1 0 1|. 0 0 0 0 1`
  .split('|').map(g => { const [k, ...rows] = g.split(' '); return [k, rows]; }));
function pixelText(ctx, text, x, y, color, size = 1) {
  ctx.fillStyle = color;
  for (const ch of Emojis.split(text.toUpperCase())) {
    const g = FONT[ch], emoji = Emojis.art.get(ch);
    if (emoji) { ctx.drawImage(Emojis.picture(ch), x, y + 2 - (emoji.length >> 1)); x += Emojis.width(ch) + 1; continue; } // always one pixel per pixel
    if (!g) { x += 3 * size; continue; }
    g.forEach((row, j) => [...row].forEach((b, i) => { if (b === '1') ctx.fillRect(x + i * size, y + j * size, size, size); }));
    x += (g[0].length + 1) * size;
  }
  return x;
}
const textWidth = text => Emojis.split(text.toUpperCase()).reduce((w, ch) => w + (FONT[ch] ? FONT[ch][0].length + 1 : Emojis.art.has(ch) ? Emojis.width(ch) + 1 : 3), -1);
