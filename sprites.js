// Pixel art as text: every letter is a colour, '.' is see-through.
const PAL = { o:'#24102f', W:'#ffffff', K:'#33263d', R:'#e5344e', Y:'#ffd23f', O:'#f08a24', G:'#3fae5a', g:'#24793f',
  P:'#7a3fc0', V:'#a56be8', M:'#ff6fa3', S:'#c9d3dc', D:'#7f8b99', B:'#9a5a2c', b:'#c98a4b', C:'#58d0e0', w:'#fff0d0', d:'#e3c48f',
  m:'#c93f7c', r:'#a81c3c', a:'#ff8a94', y:'#d98f1c', n:'#4a2560', e:'#d9cfe6', L:'#8fdc7c', k:'#54291b' };

// ---- the player: Mathijs's own drawing, facing right ----
const ME = { ...PAL, o: '#000000', s: '#fad7d7', t: '#484496', p: '#87530b', g: '#6e6765', h: '#e0d89f', Y: '#ffbb00', m: '#cc8a76' };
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

// ---- outfits ----
// Guests type anything in the dressing room; if a word matches, the player wears it.
// Anything else becomes the mystery box. The face and the duck always stay visible.
// t and h recolour shirt and trousers. art hangs on the head: [x, y, rows], from its top left corner.
const hood = (c, dome) => [...(dome || Array(4).fill(c.repeat(12))).map(r => `o${r}o`), ...Array(8).fill(`o${c}..........${c}o`), `oo${c}........${c}oo`];
const HORIZON = Array(9).fill('oWWS..........SWWo');
const COSTUMES = [
  // cards go first, so a queen of hearts is a card and a chess queen gets a crown
  { id: 'card', words: 'hearts harten spades schoppen clubs klaveren diamonds ruiten card cards kaart kaarten ace aas poker solitaire patience', col: { t: '#ffffff', h: '#e5344e' }, art: [0, -1, ['.oooooooooooo', ...hood('W', ['WWWRRWWRRWWW', 'WWWRRRRRRWWW', 'WWWWRRRRWWWW', 'WWWWWRRWWWWW'])]] },
  { id: 'pirate', words: 'pirate piraat jack', col: { t: '#e5344e', h: '#33263d' }, art: [-2, -6, ['......oooooo', '....ooKKKKKKoo', '...oKKKKWWKKKKo', '..oKKKKKWWKKKKKo', '.oKKKKKKKKKKKKKKo', 'oKKKKKKKKKKKKKKKKo', 'oooooooooooooooooo', '..oRRRRRRRRRRRRo', '..oRWRRWRRWRRWRo', '..oRRRRRRRRRRRRo']] },
  { id: 'wizard', words: 'wizard tovenaar gandalf merlin magician witch heks dumbledore', col: { t: '#7a3fc0', h: '#7a3fc0' }, art: [-2, -10, ['..........ooo', '........ooVVo', '.......oPPPoo', '......oPPPPo', '......oPPPPo', '.....oPPYPPPo', '.....oPYYYPPo', '....oPPPYPPPPo', '....oPPPPPPPPo', '...oPPPPPPPPPPo', '...oYYYYYYYYYYo', '..oPPPPPPPPPPPPo', 'ooPPPPPPPPPPPPPPoo', 'oooooooooooooooooo']] },
  { id: 'astronaut', words: 'astronaut spaceman space cosmonaut buzz', col: { t: '#f08a24', h: '#ffffff' }, art: [-2, -2, ['.....oooooooo', '...ooWWWWWWWWoo', '..oWWWWWWWWWWWWo', '.oWWWSSSSSSSSWWWo', ...HORIZON, '.oWWWS......SWWWo', '..oWWSSSSSSSSWWo', '...oooooooooooo']] },
  { id: 'knight', words: 'knight ridder', col: { t: '#7f8b99', h: '#7f8b99' }, art: [-2, -6, ['....ooooo', '..ooRRRRRoo', '.oRRRRRRRRRo', '.oRRRooooRRRo', '.oRRo.oSSoRRo', '.oRo.oSSSSSSoo', '..oSSSSSSSSSSSSo', '..oSSSSSSSSSSSSo', '..oSSSSSSSSSSSSo', '..oDDDDDDDDDDDDo', ...Array(8).fill('..oS..........So'), '..ooS........Soo']] },
  { id: 'cat', words: 'cat kat poes garfield', col: { t: '#f08a24', h: '#f08a24' }, art: [0, -4, ['oo..........oo', 'oOoo......ooOo', 'oOMOo....oOMOo', 'oOMOOooooOOMOo', ...hood('O', ['OOOOOOOOOOOO', 'OOBOOBBOOBOO', 'OOBOOBBOOBOO', 'OOOOOOOOOOOO'])]] },
  { id: 'vampire', words: 'vampire vampier dracula', col: { t: '#33263d', h: '#33263d' }, art: [-2, 0, ['.....oooooooo', '...oooooooooooo', '..oooooooooooooo', '..oooo.oooo.oooo', '..ooo...oo...ooo', '', '', '', '', '', '', 'oo..............oo', 'oRo............oRo', 'oRRo..........oRRo', '.oRRo........oRRo']] },
  { id: 'robot', words: 'robot android cyborg', col: { t: '#7f8b99', h: '#7f8b99' }, art: [-2, -5, ['........RR', '........RR', '........oo', '..oooooooooooooo', '..oSSSSSSSSSSSSo', '..oSSSSSSSSSSSSo', '..oSCCSSSSSSRRSo', '..oSCCSSSSSSRRSo', '..oSSSSSSSSSSSSo', ...Array(8).fill('.ooS..........Soo'), '..oSS........SSo', '..oooooooooooooo']] },
  { id: 'ghost', words: 'ghost spook geest boo', col: { t: '#ffffff', h: '#ffffff' }, art: [-2, -1, ['.....oooooooo', '...ooWWWWWWWWoo', '..oWWWWWWWWWWWWo', '.oWWWWWWWWWWWWWWo', '.oWWWWWWWWWWWWWWo', ...Array(9).fill('.oW............Wo'), '.oWWWWWWWWWWWWWWo', 'oWWWWWWWWWWWWWWWWo', 'oWWWWWoWoWWWWWWWWo', 'oWWWWWYYYYWWWWWSWo', 'oWSWWWSWWWSWWWSWWo', '.oooWWoooWWoooWoo']] },
  { id: 'cactus', words: 'cactus plant', col: { t: '#3fae5a', h: '#24793f' }, art: [0, -4, ['.....oMMo', '....oMYYMo', '.....oMMo', '..oooooooooo', ...hood('G', ['GGgGGGGGGgGG', 'GWgGGWGGGgWG', 'GGgGGGGGGgGG', 'GGgWGGGWGgGG'])]] },
  { id: 'banana', words: 'banana banaan', col: { t: '#ffd23f', h: '#ffd23f' }, art: [0, -7, ['......oBBo', '......oBBo', '.....oYYYo', '....oYYYYYo', '...oYYYOYYYo', '..oYYYYOYYYYo', '.oYYYYYOYYYYYo', ...hood('Y', ['YYYYYYOYYYYY', 'YYYYYYOYYYYY', 'YYYYYYYYYYYY', 'YYYYYYYYYYYY'])]] },
  { id: 'disco', words: 'disco discobal discoball', col: { t: '#ff6fa3', h: '#33263d' }, art: [-1, -5, ['.......oo', '.......oo', '....oooooooo', '..ooSWMWSCSWoo', '.oWSCSWSWMSWSDo', 'oSWMWSCSWSWSDSWo', 'oCSWSWMWSCSWSDSo', 'oWSCSWSWMSWSCSDo', 'oSWMWSCSWSWSDSWo', ...Array(4).fill(['oWS..........SDo', 'oCW..........DSo']).flat(), 'ooWS........SDoo']] },
  { id: 'royal', words: 'king queen koning koningin prince princess prins prinses royal', col: { t: '#7a3fc0', h: '#ffffff' }, art: [-2, -4, ['...o....oo....o', '..oYo..oYYo..oYo', '..oYYooYYYYooYYo', '..oYYYYYRRYYYYYo', '..oYCYYYRRYYYCYo', '..oYYYYYYYYYYYYo', '..oooooooooooooo']] },
  // straight from the games cupboard, for the dress code
  { id: 'joker', words: 'joker jester nar harlequin clown', col: { t: '#7a3fc0', h: '#e5344e' }, art: [-3, -6, ['.oYYo..........oYYo', '.oYYo...oooo...oYYo', '..ooo.ooRRPPoo.ooo', '..oRRoRRRRPPPPoPPo', '..oRRRRRRRPPPPPPPo', '...oRRRRRRPPPPPPo', '...oRRRRRRPPPPPPo', '...oYYYYYYYYYYYYo', '...oooooooooooooo']] },
  { id: 'dice', words: 'dice die dobbelsteen dobbelstenen yahtzee', col: { t: '#ffffff', h: '#ffffff' }, art: [0, -1, ['.oooooooooooo', ...hood('W', ['WRRWWWWWWRRW', 'WRRWWRRWWRRW', 'WWWWWRRWWWWW', 'WRRWWWWWWRRW'])]] },
  { id: 'rook', words: 'rook toren castle kasteel tower', col: { t: '#fff0d0', h: '#e3c48f' }, art: [0, -4, ['oooo.oooo.oooo', 'owwo.owwo.owwo', 'owwooowwooowwo', 'owwwwwwwwwwwwo', ...hood('w', ['dddddddddddd', 'wwwwwwwwwwww', 'wwwwwwwwwwww', 'wwwwwwwwwwww'])]] },
  { id: 'pawn', words: 'pawn pawns pion pionnen chess schaak schaken schaakstuk ludo mens', col: { t: '#e5344e', h: '#e5344e' }, art: [0, -6, ['....oooooo', '...oRRRRRRo', '...oaaRRRRo', '...oaRRRRRo', '....oRRRRo', '..oooooooooo', ...hood('R', ['aRRRRRRRRRRr', 'aRRRRRRRRRRr', 'aRRRRRRRRRRr', 'aRRRRRRRRRRr'])]] },
  { id: 'goose', words: 'goose gans ganzenbord duck eend', col: { t: '#ffffff', h: '#f08a24' }, art: [0, -1, ['...oooooooo', ...hood('W', ['WWWWWWWWWWWW', 'WWooWWWWooWW', 'WWooOOOOooWW', 'WWWOOOOOOWWW'])]] },
  { id: 'tycoon', words: 'monopoly tycoon banker millionaire miljonair hat hoed', col: { t: '#33263d', h: '#7f8b99' }, art: [-1, -8, ['...oooooooooo', ...Array(5).fill('...oKKKKKKKKo'), '...oRRRRRRRRo', '...oRRRRRRRRo', 'oooooooooooooooo', 'oKKKKKKKKKKKKKKo', 'oooooooooooooooo']] },
  { id: 'blocks', words: 'tetris tetromino block blocks blok blokken', col: { t: '#7a3fc0', h: '#7a3fc0' }, art: [0, -4, ['....oooooo', '....oVVVVo', '....oVPPPo', '....oVPPPo', ...hood('P', ['oooooooooooo', 'VVVoVVVVoVVV', 'VPPoVPPPoVPP', 'VPPoVPPPoVPP'])]] },
  { id: 'domino', words: 'domino dominoes dominosteen', col: { t: '#33263d', h: '#33263d' }, art: [0, -1, ['.oooooooooooo', ...hood('K', ['KWWKKSKKKWWK', 'KWWKKSKKKWWK', 'KKKKKSKKKKKK', 'KWWKKSKKKWWK'])]] },
  { id: 'letter', words: 'scrabble letter letters wordfeud', col: { t: '#e3c48f', h: '#c98a4b' }, art: [0, -1, ['.oooooooooooo', ...hood('w', ['wwwwwoowwwww', 'wwwwowwowwww', 'wwwwoooowwww', 'wwwwowwowwww'])]] },
  { id: 'snake', words: 'snake snakes slang slangen', col: { t: '#3fae5a', h: '#24793f' }, art: [0, -1, ['...oooooooo', ...hood('G', ['GGGGGGGGGGGG', 'GWoGGGGGGWoG', 'GWoGGGGGGWoG', 'GGGGGRRGGGGG'])]] },
  { id: 'chomper', words: 'chomper pacman pac monster', col: { t: '#7a3fc0', h: '#7a3fc0' }, art: [0, -3, ['.oo........oo', 'oVVo......oVVo', '.oVoooooooooVo', ...hood('V', ['VVVVWWWVVVVV', 'VVVVWooVVVVV', 'VVVVVVVVVVVV', 'WoWoWoWoWoWo'])]] },
  { id: 'plumber', words: 'plumber loodgieter mario luigi', col: { t: '#e5344e', h: '#3a62b8' }, art: [-1, -3, ['....oooooooo', '..ooRRRRRRRRoo', '.oRRRRRRRRRRRRo', '.oRRRRRRRRRRRRRo', '.orrrrrrrrrrrrooooo', '.ooooooooooRRRRRRRo', '...........oooooooo']] },
  { id: 'mystery', words: '', col: { t: '#c98a4b', h: '#9a5a2c' }, art: [-3, -5, ['oooooooooooooooooooo', 'obbbbbbbbbbbbbbbbbBo', 'obbbbbbbbWWWbbbbbbBo', 'obbbbbbbWbbbWbbbbbBo', 'obbbbbbbbbbbWbbbbbBo', 'obbbbbbbbbWWbbbbbbBo', 'obbbbbbbbbbbbbbbbbBo', 'obbbbbbbbbWbbbbbbbBo', 'obbbbbbbbbbbbbbbbbBo', ...Array(8).fill('obbb............bbBo'), 'oooo............oooo']] },
];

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
function heroSprite(costumeId, pose = 'idle') {
  const key = costumeId + ',' + pose;
  if (heroCache[key]) return heroCache[key];
  const costume = COSTUMES.find(c => c.id === costumeId), pal = { ...ME, ...costume?.col };
  const c = makeCanvas(32, 40), x = c.getContext('2d'), p = POSES[pose];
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
  p.legs.forEach((leg, i) => {
    limb(leg, 2, ['h', 'h']);
    const [a, b, w, h] = p.shoes[i];
    block('o', a - 1, b, w + 2, h); block('o', a, b - 1, w, h + 2); block('g', a, b, w, h);
    if (h === 1) block('h', a, b - 1, 2, 1);
  });
  const [hx, hy] = p.head;
  paint(x, TORSO, 11, 32 + p.body, pal);
  p.arms.forEach(arm => limb(arm, 1, ['t', 's']));
  paint(x, HEAD, 9 + hx, 18 + hy, pal);
  if (costume) { const [ox, oy, rows] = costume.art; paint(x, rows, 9 + hx + ox, 18 + hy + oy, { ...PAL }); }
  return heroCache[key] = c;
}

function costumeFor(text) {
  const words = text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().split(/[^a-z]+/).filter(Boolean);
  if (!words.length) return '';
  return COSTUMES.find(c => c.words.split(' ').some(w => w && words.includes(w)))?.id || 'mystery';
}

// Small bitmap lettering for signs inside the world.
const FONT = Object.fromEntries(`A 010 101 111 101 101|B 110 101 110 101 110|C 011 100 100 100 011|D 110 101 101 101 110|E 111 100 110 100 111|F 111 100 110 100 100|G 011 100 101 101 011|H 101 101 111 101 101|I 111 010 010 010 111|J 001 001 001 101 010|K 101 101 110 101 101|L 100 100 100 100 111|M 10001 11011 10101 10001 10001|N 1001 1101 1011 1001 1001|O 010 101 101 101 010|P 110 101 110 100 100|Q 010 101 101 111 011|R 110 101 110 101 101|S 011 100 010 001 110|T 111 010 010 010 010|U 101 101 101 101 111|V 101 101 101 101 010|W 10001 10001 10101 11011 10001|X 101 101 010 101 101|Y 101 101 010 010 010|Z 111 001 010 100 111|0 111 101 101 101 111|1 010 110 010 010 111|2 111 001 111 100 111|3 111 001 011 001 111|4 101 101 111 001 001|5 111 100 111 001 111|6 111 100 111 101 111|7 111 001 010 010 010|8 111 101 111 101 111|9 111 101 111 001 111|! 1 1 1 0 1|. 0 0 0 0 1`
  .split('|').map(g => { const [k, ...rows] = g.split(' '); return [k, rows]; }));
function pixelText(ctx, text, x, y, color, size = 1) {
  ctx.fillStyle = color;
  for (const ch of text.toUpperCase()) {
    const g = FONT[ch];
    if (!g) { x += 3 * size; continue; }
    g.forEach((row, j) => [...row].forEach((b, i) => { if (b === '1') ctx.fillRect(x + i * size, y + j * size, size, size); }));
    x += (g[0].length + 1) * size;
  }
  return x;
}
const textWidth = text => [...text.toUpperCase()].reduce((w, ch) => w + (FONT[ch] ? FONT[ch][0].length + 1 : 3), -1);
