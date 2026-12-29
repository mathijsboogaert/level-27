// Icons on the buttons and in the top bar. Give any element data-icon="name" and it gets that
// icon in front of its text, also when the text changes. The drawings come from icons.js;
// below are the few only the buttons need. X is the button's own text colour.
{
  const flip = rows => rows.map(r => [...r].reverse().join(''));
  const turn = rows => Array.from({ length: rows[0].length }, (_, x) => rows.map(r => r[x]).join(''));
  const left = ['.....XX', '....XXX', '...XXXX', '..XXXXXXXXXX', '.XXXXXXXXXXX', 'XXXXXXXXXXXX', '.XXXXXXXXXXX', '..XXXXXXXXXX', '...XXXX', '....XXX', '.....XX'].map(r => r.padEnd(12, '.'));
  const BUTTON_ICONS = {
    ...ICONS,
    bigLeft: left, bigRight: flip(left), bigUp: turn(left),
    note: ['.XXXXXXXX', 'XXXXXXXXXX', '.X......X', '.X.XXXX.X', '.X......X', '.X.XXX..X', '.X......X', 'XXXXXXXXXX', '.XXXXXXXX'],
    home: ['...XX', '..XXXX', '.XXXXXX', 'XXXXXXXX', '.XXXXXX', '.XX..XX', '.XX..XX', '.XX..XX'],
    options: ['......XXX', 'XXXXX.XXX.XX', '......XXX', '', '..XXX', 'X.XXX.XXXXXX', '..XXX'],
    pause: ['XXX..XXX', 'XXX..XXX', 'XXX..XXX', 'XXX..XXX', 'XXX..XXX', 'XXX..XXX', 'XXX..XXX', 'XXX..XXX'],
    music: ['..XXXXXX', '..XXXXXX', '..X....X', '..X....X', '..X....X', 'XXX..XXX', 'XXX..XXX', '.X....X'],
    send: ['XX', 'XXXXX', '.XXXXXXX', '.....XXXXX', '.XXXXXXX', 'XXXXX', 'XX'],
    tee: ['..XX...XX', '.XXXXXXXXX', 'XXXXXXXXXXX', 'XX.XXXXX.XX', '...XXXXX', '...XXXXX', '...XXXXX', '...XXXXX'],
    mill: ['X.......X', '.X.....X', '..X...X', '...XXX', '...XXX', '..XXXXX', '.X.XXX.X', 'X..XXX..X', '..XXXXX', '..XXXXX'],
    party: ['..X.X.X', '..X.X.X', '.XXXXXXX', '.XXXXXXX', '', 'XXXXXXXXX', 'XXXXXXXXX', 'XXXXXXXXX'],
    wait: ['XXXXXXX', '.X...X', '.XXXXX', '..XXX', '...X', '..X.X', '.X.X.X', '.XXXXX', 'XXXXXXX'],
    // small enough for the 8 pixel numbers in the top bar
    barCandle: ['..O', '.OYO', '.OYO', '..O', '.MMW', '.MWM', '.WMM', '.MMW', '.MWM'].map(r => r.slice(1)),
    barStar: ['....Y', '....Y', '...YYY', 'YYYYYYYYY', '.YYYYYYY', '..YYYYY', '..YYYYY', '.YYY.YYY', '.YY...YY'],
    barClock: ['..WWWWW', '.W.....W', 'W...Y...W', 'W...Y...W', 'W...YYY.W', 'W.......W', 'W.......W', '.W.....W', '..WWWWW'],
  };
  const used = new Set(['wait', 'mute', 'party', ...[...document.querySelectorAll('[data-icon]')].map(e => e.dataset.icon)]);
  const css = [...used].filter(name => BUTTON_ICONS[name]).map(name => {
    const rows = BUTTON_ICONS[name], w = Math.max(...rows.map(r => r.length)), h = rows.length;
    // one svg box per run of pixels: sharp at every pixel size
    const art = X => `background-image:url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" shape-rendering="crispEdges">` +
      rows.flatMap((r, y) => [...r.matchAll(/([^.])\1*/g)].map(m => `<path fill="${m[1] === 'X' ? X : PAL[m[1]]}" d="M${m.index} ${y}h${m[0].length}v1h-${m[0].length}z"/>`)).join('') + '</svg>')}")`;
    const light = art(PAL.W), dark = art(PAL.o), size = `width:calc(${w}*var(--px));height:calc(${h}*var(--px))`;
    return name === 'wait' ? `button:disabled[data-icon]::before{${size};${light}}.go:disabled[data-icon]::before{${dark}}` // while sending
      : `[data-icon=${name}]::before{${size};${light}}:is(.go,[data-key=jump],input:checked+span)[data-icon=${name}]::before,.go [data-icon=${name}]::before{${dark}}`;
  });
  document.head.append(Object.assign(document.createElement('style'), { textContent: css.reverse().join('\n') })); // wait goes last, it replaces the others
}
