// One icon set for the whole site. Drawn as text like the sprites: a letter is a colour from
// PAL, 'X' is the colour of the text around it. One letter = one pixel of the game's art.
//   In HTML: <i data-pic="calendar"></i>      In JS: element.append(icon('calendar'))
// Pictures (about 12 x 12) go with text on any background. Glyphs (8 high, like the letters) go in buttons.
const ICONS = (() => {
  const flip = rows => { const w = Math.max(...rows.map(r => r.length)); return rows.map(r => [...r.padEnd(w, '.')].reverse().join('')); };
  const turn = rows => Array.from({ length: Math.max(...rows.map(r => r.length)) }, (_, x) => rows.map(r => r[x] || '.').join(''));
  const DIGITS = [['.o.', 'oo.', '.o.', '.o.', 'ooo'], ['oo.', '..o', '.o.', 'o..', 'ooo'], ['oo.', '..o', '.o.', '..o', 'oo.']];
  const medal = (n, light, dark) => ['..ooooo', `.o${light.repeat(5)}o`, ...DIGITS[n].map(d => `o${light}${light}${d}${dark}${dark}o`.replaceAll('.', light)), `.o${light}${light}${dark.repeat(3)}o`, '..ooooo'];
  const GLYPH_RIGHT = ['....XX', '....XXX', 'XXXXXXXX', 'XXXXXXXX', '....XXX', '....XX'];
  return {
    // ---- pictures ----
    calendar: ['..o.....o', '.oSoooooSo', 'oRoRRRRRoRo', 'oRRRRRRRRRo', 'oWWWWWWWWWo', 'oWRRRWRRRWo', 'oWWWRWWWRWo', 'oWRRRWWRWWo', 'oWRWWWWRWWo', 'oWRRRWWRWWo', 'oWWWWWWWWSo', 'ooooooooooo'],
    house: ['.....oo', '....oRRooo', '...oRRRRoBo', '..oRRRRRRoo', '.oRRRRRRRRo', 'oRRRRRRRRRRo', 'oooooooooooo', '.owwwwwwwdo', '.owCCwwBBdo', '.owCCwwBBdo', '.owwwwwBBdo', '.oooooooooo'],
    mask: ['.ooo....ooo', 'oVVVooooVVPo', 'oVVVVVVVVVPo', 'oVWWVVVVWWPo', 'oVWoVVVVoWPo', 'oVVVVPPVVVPo', '.oPPPooPPPo', '..ooo..ooo'],
    shirt: ['..ooo..ooo', '.oMMMooMMmo', 'oMMMMMMMMMmo', 'oMMoMYYMommo', '.oooYYYYooo', '...oMYYMo', '...oMMMMo', '...oMMMmo', '...oooooo'],
    candle: ['...o', '..oYo', '.oYWYo', '.oOWOo', '..ooo', '.ooooo', 'oMMWWeo', 'oMWWMmo', 'oWWMMmo', 'oWMMWeo', 'oMMWWeo', '.ooooo'],
    stopwatch: ['...oooo', '...oYYo', '....oo', '..oooooo', '.oWWWWWWo', 'oWWWoWWWSo', 'oWWWoWWWSo', 'oWWWoooWSo', 'oWWWWWWWSo', '.oWWWWSSo', '..oooooo'],
    star: ['.....o', '....oYo', '....oYo', 'ooooYYYoooo', 'oYYYWYYYYyo', '.oYYWYYYyo', '..oYYYYyo', '..oYYYYyo', '.oYYyoyYyo', '.oyoo.ooyo', '..o.....o'],
    trophy: ['.oooooooooo', 'oooYWYYYyooo', 'oYoYWYYYyoyo', 'oyoYWYYYyoyo', '.ooYYYYYyoo', '...oYYYyo', '....oYyo', '.....oo', '....oYyo', '..ooyyyyoo', '..oBBBBBBo', '..oooooooo'],
    first: medal(0, 'Y', 'y'), second: medal(1, 'W', 'S'), third: medal(2, 'b', 'B'),
    heart: ['..oo...oo', '.oaRo.oRRo', 'oaWWRoRRRro', 'oaWRRRRRRro', 'oRRRRRRRRro', '.oRRRRRRro', '..oRRRRro', '...oRRro', '....oro', '.....o'],
    heartbreak: ['..oo....oo', '.oaRo..oRRo', 'oaWRo..oRRro', 'oaWRRo..oRro', 'oRRRo..oRRro', '.oRRRo..oro', '..oRo..oro', '...oRo.oo', '....oo'],
    bubble: ['.oooooooooo', 'oWWWWWWWWWWo', 'oWWWWWWWWWWo', 'oWooWooWooWo', 'oWooWooWooWo', 'oWWWWWWWWWSo', 'oSSSSSSSSSSo', '.ooWSoooooo', '..oWSo', '..oSo', '..oo'],
    cup: ['......ooo', '.....oMWo', '.....oWo', 'ooooooMooo', 'oWWWWWWWSo', 'oooooooooo', '.oaRRRRro', '.oWWWWWSo', '..oRRRro', '..oRRRro', '..oooooo'],
    egg: ['....ooo', '..oowwwoo', '.owWwwwwwo', '.owwMMwwwo', 'owwwMMwwwdo', 'owCCwwwwwdo', 'owCCwwMMwdo', 'owwwwwMMddo', '.owwCCwwdo', '..oddddoo', '...oooo'],
    duck: ['....oooo', '...oYwYYo', '...oYYoYooo', '...oYYYYOOOo', 'o..oYYYYooo', 'YoooYYYYo', 'oYYYYYYYyo', 'oYwwYYYYyo', '.oYYYYYyyo', '..oyyyyyo', '...ooooo'],
    crown: ['.o...o...o', 'oYo.oYo.oYo', 'oYYoYYYoYYo', 'oYYYYwYYYYo', 'oYRYYCYYRyo', 'oyyyyyyyyyo', '.ooooooooo'],
    bomb: ['oooooooooo', 'oLLLGLLGLo', 'oLooLLooLo', 'oLooLLooLo', 'oGLLooLGLo', 'oLooooooLo', 'oLooooooGo', 'oLooLGooLo', 'oGLLGLLLLo', 'oooooooooo'], // the head of Mathijs's exploding enemy
    ghost: ['....oooo', '..ooOOOOoo', '.oOOOOOOOOo', '.oOWWOOWWOo', 'oOOWCOOWCOOo', 'oOOOOOOOOOOo', 'oOOOOOOOOOOo', 'oOOOOOOOOOOo', 'oOOoOOOOoOOo', '.oo.oooo.oo'],
    gift: ['..ooo.ooo', '.oyYYoYYyo', 'ooooYYYoooo', 'oaRRoYoRRro', 'oaRRoYoRRro', 'ooooooooooo', '.oaRoYoRro', '.oaRoYoRro', '.oaRoYoRro', '.oRroyorro', '.ooooooooo'],
    cake: ['...o....o', '..oYo..oYo', '..oOo..oOo', '..oMo..oCo', '.oooooooooo', 'okkkkkkkkkko', 'okkBkkkBkBko', 'oBkBBkBBBBBo', 'owwwwwwwwwdo', 'oBBBBBBBBBBo', '.oooooooooo'],
    scroll: ['.o........o', 'oboooooooobo', 'obwwwwwwwwbo', 'obwRRRRRRwbo', 'obwwwwwwwwbo', 'obwBBBBBBwbo', 'obwwwwwwwwbo', 'obwBBBBwwwbo', 'obddddddddbo', 'oboooooooobo', '.o........o'],
    disco: ['....ooooo', '..ooWWSCSoo', '.oWWDSWDCSDo', '.oWWDSSDMSDo', 'oDDDDDDDDDDDo', 'oWSDCWDSSDSDo', 'oWCDSSDWMDDDo', 'oDDDDDDDDDDDo', 'oSSDMSDSCDDDo', '.oSDSCDDSDDo', '.oDDDDDDDDDo', '..ooDSDDDoo', '....ooooo'],
    snake: ['...oooo', '..oLGGgo', '.oLGGGGGo', 'oLWoGGWoGo', 'oGWoGGWoGo', 'oGGGGGGGgo', '.oGoooogo', '..oggrgo', '...ooroo', '....oro', '....r.r'],
    flag: ['oo', 'oSooooooooo', 'oSoWWooWWoo', 'oSoWWooWWoo', 'oSooWWooWWo', 'oSooWWooWWo', 'oSoWWooWWoo', 'oSooooooooo', 'oSo', 'oSo', 'oSo', 'ooo'],
  
    // ---- glyphs, in the colour of the text ----
    check: ['.......X', '......XX', 'X....XXX', 'XX..XXX', 'XXXXXX', '.XXXX', '..XX'],
    cross: ['XX...XX', 'XXX.XXX', '.XXXXX', '..XXX', '.XXXXX', 'XXX.XXX', 'XX...XX'],
    question: ['.XXXX', 'XX..XX', '....XX', '..XXX', '..XX', '', '..XX'],
    right: GLYPH_RIGHT, left: flip(GLYPH_RIGHT), down: turn(GLYPH_RIGHT), up: turn(flip(GLYPH_RIGHT)),
    play: ['XX', 'XXXX', 'XXXXXX', 'XXXXXXX', 'XXXXXX', 'XXXX', 'XX'],
    skip: ['XX...XX', 'XXX..XX', 'XXXX.XX', 'XXXXXXX', 'XXXX.XX', 'XXX..XX', 'XX...XX'],
    retry: ['..XXXX.X', '.XX..XXX', 'XX...XXX', 'XX', 'XX.....X', 'XX....XX', '.XX..XX', '..XXXX'],
    sound: ['...XX..X', '..XXX...X', 'XXXXX.X.X', 'XXXXX.X.X', 'XXXXX.X.X', 'XXXXX.X.X', '..XXX...X', '...XX..X'],
    mute: ['...XX', '..XXX', 'XXXXX.X..X', 'XXXXX..XX', 'XXXXX..XX', 'XXXXX.X..X', '..XXX', '...XX'],
    pencil: ['.....XX', '....XXXX', '...X.XXX', '..XXX.X', '.XXXXX', 'X.XXX', 'X..X', 'XXX'],
    mail: ['XXXXXXXXXX', '.XXXXXXXX', 'X.XXXXXX.X', 'XX.XXXX.XX', 'XXX.XX.XXX', 'XXXX..XXXX', 'XXXXXXXXXX'],
    podium: ['...XXX', '...XXX', 'XXXXXX', 'XXXXXX', 'XXXXXXXXX', 'XXXXXXXXX', 'XXXXXXXXX'],
    person: ['..XXX', '..XXX', '..XXX', '', '.XXXXX', 'XXXXXXX', 'XXXXXXX'],
  };
})();

// An svg, so 'X' can follow the text colour. Decorative: screen readers skip it.
function icon(name) {
  const rows = ICONS[name], w = Math.max(...rows.map(r => r.length)), h = rows.length, paths = {}, NS = 'http://www.w3.org/2000/svg';
  rows.forEach((row, y) => { for (const run of row.matchAll(/([^.])\1*/g)) paths[run[1]] = (paths[run[1]] || '') + `M${run.index} ${y}h${run[0].length}v1h-${run[0].length}z`; });
  const svg = document.createElementNS(NS, 'svg');
  for (const [k, v] of Object.entries({ viewBox: `0 0 ${w} ${h}`, 'shape-rendering': 'crispEdges', 'aria-hidden': 'true', class: 'icon', 'data-name': name })) svg.setAttribute(k, v);
  svg.style.cssText = `width:calc(${w}*var(--px));height:calc(${h}*var(--px));flex:none;pointer-events:none`;
  for (const [c, d] of Object.entries(paths)) { const p = document.createElementNS(NS, 'path'); p.setAttribute('fill', c === 'X' ? 'currentColor' : PAL[c]); p.setAttribute('d', d); if (c === 'o') p.setAttribute('class', 'line'); svg.append(p); }
  return svg;
}
document.querySelectorAll('[data-pic]').forEach(i => i.replaceWith(icon(i.dataset.pic)));
