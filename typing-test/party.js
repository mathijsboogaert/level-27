// Everything you'd want to change about the party lives in this file.
// This file is public: no address, no guest names. Guests live in the Google Sheet.
const PARTY = {
  host: 'Mathijs',
  age: 27,

  intro: 'Turning 27 on the 27th+1',
  // Second page of the invite: how the game works.
  gameTip: 'For now, enjoy the pre-party.',
  // [icon, rule]. Icons are in icons.js.
  gameRules: [
    ['candle', 'Collect all 27 birthday candles to beat the game!'],
    ['stopwatch', 'The clock runs from START to the flag at the door. Every candle you miss costs 5 seconds.'],
    ['gift', 'Stomp the disgusting fruit for a boost, bounce on balloons and headbutt the presents.'],
  ],
  when: 'Saturday 27 February 2027',
  // for the calendar link. After a change here, also run tools/make-ics.py
  date: '2027-02-27',
  starts: '', // for example '20:00'. Empty is an all-day event
  event: 'Mathijs turns 27: the party',
  eventNote: 'Dress code: games! Go as something or someone from a classic video or board game. Need the address? Ask Mathijs.',
  time: '', // for example 'from 20:00'. Empty shows "time still loading".
  where: "Mathijs's place.",
  whereNote: 'Secret address. Ask Mathijs.',
  dress: 'Games!',
  dressNote: "Go as something or someone from a classic video or board game. If grandma knows it, it's perfect.",

  // Web app address of the guest list (see guest-list.gs).
  // Empty = preview: any name gets in and answers stay on that one device.
  api: 'https://script.google.com/macros/s/AKfycbziprGmcfkPzkI33HRV0T3OYn-lHpXKZiDu7aUuyqKw8FUkVEMMx5Hu0k0hFHao53Bkpg/exec',
};
// On your own computer: no real guest list, so trying things out can't change someone's answer
if (['localhost', '127.0.0.1'].includes(location.hostname)) PARTY.api = '';
// test page: not connected to the guest list, answers stay on this phone
PARTY.api = '';
