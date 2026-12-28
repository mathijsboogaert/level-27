// The guests' own characters: one for every costume people come up with, drawn as soon as they pick it.
// This file is public, so a costume is named after what it is, never after who wears it.
//
// { id: 'chess-queen',                       one word, or words with dashes
//   names: ['Chess queen', 'Schaakkoningin'], everything people may call it. Small typos, capitals and "a" or "the" don't matter
//   head: [...], colors: {...},               its own face, same size as HEAD in sprites.js. Optional, just like its colours
//   hat: {...}, shirt: {...} }                the same kind of parts as HATS and SHIRTS in sprites.js
//
// The hat and shirt take the place of the bald head and the duck shirt, so every outfit from the secrets fits over it.
const COSTUMES = [
];

// which of them is this? Null while it isn't drawn yet
const costumeOf = (() => {
  const SMALL = ['a', 'an', 'the', 'de', 'het', 'een', 'as', 'als', 'of', 'van', 'from', 'uit', 'my', 'mijn'];
  const words = s => String(s || '').normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/['’]/g, '').split(/[^\p{L}\p{N}]+/u).filter(w => w && !SMALL.includes(w));
  // how many letters to add, drop or change
  const typos = (a, b) => {
    let row = [...Array(b.length + 1).keys()];
    for (let i = 1; i <= a.length; i++) row = row.reduce((next, up, j) => [...next, j ? Math.min(up + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] !== b[j - 1])) : i], []);
    return row[b.length];
  };
  const digits = s => s.replace(/\D/g, '');
  // the same first letter and the same numbers, or it's something else: Mario isn't Wario, player 1 isn't player 2
  const off = (a, b) => a === b ? 0 : a[0] === b[0] && digits(a) === digits(b) && typos(a, b) <= (b.length < 6 ? 0 : b.length < 9 ? 1 : 2) ? typos(a, b) : Infinity;
  return text => {
    const typed = words(text); if (!typed.length) return null;
    let best = null, least = Infinity;
    for (const c of COSTUMES) for (const name of c.names) {
      const known = words(name), d = Math.min(off(typed.join(''), known.join('')), off([...typed].sort().join(''), [...known].sort().join('')));
      if (d < least) { best = c; least = d; }
    }
    return best;
  };
})();
