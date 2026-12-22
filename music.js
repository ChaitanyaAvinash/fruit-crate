// Music for each art style. All tunes are original; each borrows the instruments, scale, rhythm and form of
// the tradition its art comes from (see README). The sounds are in sounds/<style>.js, made by tools/build-sounds.py.
const Band = (() => {
/* ---------- writing tunes ----------
   A line is written one step at a time: a number is a note of the scale (0 is the home note), _ holds it, . is silence.
   In front of a number: ~ slides up from the note below, ^ rocks towards the note above, ' flicks down from the note above, * plays it as a fast tremolo.
   step: seconds. steps: how many in a bar. form: the order of the phrases. mix: loudness and place (left -1, right 1) of each instrument, and for some drums how far to retune the recording to fit the key.
   band(p, hit, k, ph, bars) adds the accompaniment for bar k of phrase ph: p(instrument, step, note, loudness, length, how), hit(instrument, step, loudness). */
const read = txt => { const out = []; txt.replace(/\|/g, ' ').trim().split(/\s+/).forEach((w, s) => { if (w === '_') { if (out.length) out[out.length - 1].len++ } else if (w !== '.') { const m = w.match(/^([~^'*]?)(-?\d+)$/); out.push({ s, n: +m[2], len: 1, how: m[1] }) } }); return out };
const size = txt => txt.replace(/\|/g, ' ').trim().split(/\s+/).length;
const beat = (hit, names, txt, vol) => txt.split(' ').forEach((w, s) => { if (w !== '.') hit(names[w.toLowerCase()], s, w === w.toLowerCase() ? vol : vol*1.5) }); // capitals are louder
const MAJOR = [0, 2, 4, 5, 7, 9, 11], FIVE = [0, 2, 4, 7, 9], YO = [0, 2, 5, 7, 9], MADHYAMAVATI = [0, 2, 5, 7, 10], YU = [0, 3, 5, 7, 10], DORIAN = [0, 2, 3, 5, 7, 9, 10];

// Stained glass is an estampie: every verse is played twice, first with an open ending, then with a closed one
const VERSE = ['7 _ 8 9 _ 8 | 9 _ 10 11 _ _ | 11 _ 10 9 _ 10 | 8 _ 9 7 _ _ |', '11 _ 12 11 _ 10 | 11 _ 9 7 _ _ | 9 _ 10 11 _ 12 | 11 _ 10 9 _ _ |', '14 _ 13 12 _ 11 | 12 _ 13 11 _ _ | 11 _ 12 11 10 9 | 10 _ 8 9 _ _ |'];
const OPEN = "8 _ 9 10 _ 9 | '8 _ _ _ _ .", SHUT = "8 _ 9 8 _ 6 | '7 _ _ _ _ .";

const SONGS = {
  glowgrove: { step: .36, steps: 8, root: 62, scale: MAJOR, hit: 'kalimba', keys: FIVE, up: 0, thud: 'soft', wet: .4, gain: 1.7, form: 'IABCAB',
    mix: { kalimba: [.85, -.25], chime: [1, .2], harp: [.85, 0], glass: [.34, 0], seeds: [.3, .4], soft: [.5, 0] },
    phrases: { I: { bars: 2 }, A: { chime: '9 _ _ 8 _ 7 . . | 5 _ _ _ . . 7 _ | 7 _ 8 _ 9 _ 11 _ | 8 _ _ _ . . . .' }, B: { chime: '11 _ _ 9 _ 8 _ _ | 9 _ _ 7 _ _ . . | 10 _ 9 _ 7 _ 5 _ | 7 _ 8 _ _ _ . .' },
      C: { kalimba: '9 8 7 _ 5 _ _ . | 7 8 9 _ 11 _ 9 _ | 10 _ 9 8 7 _ 5 _ | 8 _ _ _ 7 _ . .', chime: '. . . . . . 11 _ | . . . . . . . . | . . . . . . 12 _ | . . . . . . 14 _' } },
    band(p, hit, k, ph) { const c = [[0, 2, 4, 6], [5, 7, 9, 11], [3, 5, 7, 9], [4, 7, 8, 10]][k % 4], low = c[0] > 3 ? c[0] - 14 : c[0] - 7;
      if (ph !== 'C') [0, 2, 1, 3, 2, 1, 3, 2].forEach((n, s) => { if (ph !== 'I' || s % 3 === 0) p('kalimba', s, c[n], s % 3 ? .5 : .75) }); else [2, 4, 5, 7].forEach((s, i) => p('harp', s, c[i] - 7, .5));
      p('harp', 0, low, 1); p('harp', 3, low + 4, .6); p('harp', 6, low + 7, .5); c.slice(0, 3).forEach(n => p('glass', 0, n + (n < 2 ? 7 : 0), .8, 8.2)); if (ph === 'B' || ph === 'C') for (const s of [2, 3, 6, 7]) hit('seeds', s, s % 2 ? .5 : 1); if (ph !== 'I') hit('soft', 0, .7) } },

  kalamkari: { step: .17, steps: 16, root: 50, scale: FIVE, hit: 'veena', keys: FIVE, up: 12, thud: 'thom', wet: .16, gain: 1.55, form: 'IABACM',
    mix: { veena: [1, -.1], violin: [.52, .3], tanpura: [.3, 0], thom: [.62, .1], dheem: [.45, .15], nam: [.42, .15], chapu: [.46, .15], ta: [.34, .15], pot: [.36, -.35], clay: [.22, -.35] },
    phrases: { I: { veena: '~5 _ _ _ _ _ _ _ 3 _ ^4 _ _ _ _ _ | ~5 _ _ _ _ _ _ _ _ _ . . . . . .' },
      A: { veena: "^7 _ _ 6 5 _ 6 _ 7 _ ~8 _ _ _ 7 6 | ^7 _ _ _ '6 5 6 _ ~5 _ _ _ . . 5 6 | ^7 _ 8 _ ^9 _ 8 _ 10 _ _ 9 ~9 8 7 _ | 8 7 6 _ 7 6 5 _ ~5 _ _ _ . . . .", violin: '. . . . . . . . . . . . . . . . | . . . . . . . . 5 _ _ _ _ _ _ . | 7 _ _ _ 9 _ _ _ 10 _ _ _ 9 _ 7 _ | 6 _ _ _ _ _ 5 _ _ _ _ _ . . . .' },
      B: { veena: "8 _ _ 8 ^9 _ 8 9 ~10 _ _ _ _ _ 9 8 | 10 _ 11 _ ~12 _ 11 10 '9 _ 10 _ _ _ _ _ | 12 _ 11 10 11 _ 10 9 10 _ 9 8 ^9 _ 8 _ | 9 8 7 _ 8 7 6 _ '6 _ 5 _ _ _ . .", violin: '8 _ _ _ ^9 _ _ _ ~10 _ _ _ _ _ _ _ | 10 _ _ _ ~12 _ _ _ 9 _ 10 _ _ _ _ _ | 12 _ _ _ 11 _ _ _ 10 _ _ _ ^9 _ _ _ | 8 _ 7 _ 8 _ 6 _ 5 _ _ _ _ _ . .' },
      C: { veena: '5 6 7 8 7 6 5 _ 6 7 8 9 8 7 6 _ | . . . . . . . . . . . . . . . . | 9 10 11 12 11 10 9 _ 8 9 10 11 10 9 8 _ | 9 8 7 6 8 7 6 5 7 6 5 3 ~5 _ _ _', violin: '. . . . . . . . . . . . . . . . | 7 8 9 10 9 8 7 _ 8 9 10 11 10 9 8 _ | . . . . . . . . . . . . . . . . | 9 8 7 6 8 7 6 5 7 6 5 3 ~5 _ _ _' }, M: { bars: 4 } },
    band(p, hit, k, ph) { const m = { t: 'thom', d: 'dheem', n: 'nam', c: 'chapu', k: 'ta' }; [-2, 5, 5, 0].forEach((n, i) => p('tanpura', i*4, n, 1)); if (ph === 'I') { if (k) beat(hit, m, '. . . . . . . . . . . . n k d k', .7); return }
      if (ph !== 'M') { beat(hit, m, ['T . n k d . n . t k n k d . n .', 'T . n k d k n . t . c k d . c k'][k % 2], .62); if (ph !== 'A') { for (const s of [0, 8]) hit('pot', s, .7); for (const s of [2, 4, 6, 10, 12, 14, 15]) hit('clay', s, s % 4 ? .5 : .9) } }
      else { beat(hit, m, ['T . n k D . n k t k n k D . c .', 'T k n k d k n k t . c . D . c .', 'T k k n k k D k k n k k t k n k', 'D n k T . . D n k T . . D n k T'][k], .9); if (k < 3) for (let s = 0; s < 16; s += 2) hit(s % 8 ? 'clay' : 'pot', s, s % 4 ? .6 : 1); else for (const s of [0, 3, 6, 9, 12, 15]) hit('clay', s, 1) } } }, // the last bar says one figure three times and lands on the next first beat

  kagenashi: { step: .15, steps: 16, root: 62, scale: YO, hit: 'koto', keys: YO, up: 0, thud: 'odaiko', wet: .24, gain: 1.75, form: 'IABCABD',
    mix: { koto: [.55, -.3], shamisen: [.42, .35], fue: [.72, .05], odaiko: [.7, 0, 1.25], shime: [.34, .25], cymbal: [.2, -.4], furin: [.3, .5] },
    phrases: { I: { bars: 2 },
      A: { fue: "'7 _ _ _ 8 _ 7 _ 6 _ _ _ 5 _ 6 _ | '7 _ _ _ _ _ 8 _ 9 _ _ _ _ _ . . | '10 _ _ 9 8 _ 9 _ 8 _ 7 _ 6 _ 7 _ | '5 _ _ _ _ _ _ _ _ _ . . . . . ." },
      B: { fue: "10 _ _ _ '10 _ 11 _ 10 _ 9 _ 8 _ _ _ | 9 _ _ _ '9 _ 10 _ 9 _ 8 _ 7 _ _ _ | 8 _ 9 _ 8 _ 7 _ 6 _ 7 _ 8 _ 6 _ | '7 _ _ _ _ _ _ _ _ _ _ _ . . . ." },
      C: { koto: '5 . 7 8 9 . 8 7 8 . 7 6 7 . 5 . | 5 . 7 8 9 . 10 9 8 . 9 8 ~7 _ _ _ | 10 . 9 8 9 . 8 7 8 . 7 6 7 . 6 . | 5 . 6 . ~7 _ _ _ . . . . . . . .', shamisen: "0 . . 2 . . 2 . 3 . . 2 . . 0 . | 0 . . 2 . . 2 . 3 . . 4 . . 2 . | 2 . . 4 . . 4 . 3 . . 2 . . 1 . | '2 . 2 . 2 . 2 2 2 2 2 2 2 _ _ _" }, D: { bars: 2 } },
    band(p, hit, k, ph) { const c = [[0, 2, 3, 5], [2, 4, 5, 7], [1, 3, 4, 6], [0, 2, 3, 5]][k % 4], m = { o: 'odaiko', s: 'shime' };
      if (ph === 'D') { beat(hit, m, k ? 'O . . o O . . o O . O . O . . .' : 'O . . . O . . o O . o . O . . .', .8); if (k) for (let i = 0, s = 0; s < 12; i++) { hit('shime', s, .35 + s*.06); s += 2.2*Math.pow(.86, i) + .45 } else beat(hit, m, 's . s s s . s s s . s s s s s s', .6); hit('cymbal', 0, 1); return }
      if (ph !== 'C') { [[0, 0], [3, 2], [6, 3], [8, 1], [11, 2], [14, 3]].forEach(([s, n]) => p('koto', s, c[n], s ? .6 : .85)); if (ph !== 'I') for (const s of [4, 7, 12, 15]) { p('shamisen', s, c[1], s % 4 ? .5 : .9, 1.5); if (s % 4 === 0) p('shamisen', s, c[2], .7, 1.5) } } if (k === 3) p('koto', 8, 5, .8, 0, '*', 7);
      if (ph === 'I') { hit('odaiko', 0, .6); hit('furin', k ? 6 : 2, 1); return } beat(hit, m, ph === 'C' ? 'o . . . . . . . o . . . . . . .' : 'O . . . . . o . O . . . . . . .', .5); beat(hit, m, ph === 'B' ? 's . s s S . s s s . s s S . s s' : '. . s . S . s . . . s . S . s s', .5); if (ph === 'B') { hit('cymbal', 4, .8); hit('cymbal', 12, .8) } if (k === 1) hit('furin', 10, .7) } },

  kerala: { step: .27, steps: 14, root: 60, scale: MADHYAMAVATI, hit: 'edakka', keys: MADHYAMAVATI, up: 0, thud: 'maddalam', wet: .34, gain: 2, form: 'IABPQ', // seven beats: three, two and two
    mix: { flute: [1.1, 0], kuzhal: [.8, .1], edakka: [.5, .3], tanpura: [.36, 0], chengila: [.22, -.3], chenda: [.62, -.3], low: [.85, -.2], maddalam: [.66, .2], toppi: [.42, .25], ilathalam: [.2, 0] },
    phrases: { I: { bars: 1 },
      A: { flute: "5 _ _ _ ~6 _ 7 _ _ _ '6 _ _ _ | ~7 _ _ 8 7 _ 6 _ '5 _ _ _ . . | 4 _ 5 _ 6 _ ^7 _ _ _ 6 7 6 _ | ~5 _ _ _ _ _ _ _ _ _ . . . .", edakka: '. . . . . . . . . . . . 1 2 | . . . . . . . . . . 3 2 1 2 | . . . . . . . . . . . . . . | . . . . 0 1 2 1 2 3 2 1 0 .' },
      B: { flute: "8 _ _ _ 7 _ ~8 _ _ _ _ _ 7 _ | ^9 _ _ _ 8 _ 7 _ '8 _ _ _ . . | 8 _ 9 _ ~10 _ _ _ 9 _ 8 _ 7 _ | '8 _ 7 _ 6 _ ~5 _ _ _ _ _ . .", edakka: '3 . . 2 3 . 3 . . 2 3 . 2 . | 4 . . 4 3 . 2 . 3 . 3 2 3 . | 3 . 4 . 5 . 5 5 4 . 3 . 2 . | 3 . 2 . 1 . 0 . 0 1 2 1 0 .' },
      P: { kuzhal: "~5 _ 5 _ 6 _ '7 _ _ _ 6 _ 5 _ | 7 _ 7 _ 8 _ '7 _ _ _ 6 _ 5 _ | 8 _ 8 _ 7 _ 8 _ ^9 _ 8 _ 7 _ | '8 _ 7 _ 6 _ ~5 _ _ _ _ _ . ." }, Q: { kuzhal: "~8 _ _ _ _ _ '9 _ _ _ 8 _ _ _ | ~8 _ _ _ 7 _ 8 _ 7 _ 6 _ 5 _ | ~8 _ _ _ _ _ '9 _ _ _ 8 _ 7 _ | 6 _ 7 _ 6 _ ~5 _ _ _ _ _ . ." } },
    band(p, hit, k, ph) { [[0, -2], [3, 5], [6, 5], [10, 0]].forEach(([s, n]) => p('tanpura', s, n, ph > 'M' ? .5 : 1)); if (ph === 'I') { hit('chengila', 0, 1); hit('chengila', 6, .6); [0, 0, 1, 2, 1, 2, 3, 2].forEach((n, i) => p('edakka', 6 + i, n, .5 + i*.05)); return }
      if (ph < 'M') { for (const s of [0, 6, 10]) hit('chengila', s, s ? .6 : 1); if (ph === 'B') { hit('maddalam', 0, .7); hit('toppi', 6, .6); hit('toppi', 10, .6) } return }
      const fast = ph === 'Q', end = k === 3; for (const s of [0, 6, 10]) hit('maddalam', s, s ? .7 : 1); for (const s of [2, 4, 8, 12, 13]) hit('toppi', s, s % 4 ? .5 : .8); for (let s = 0; s < 14; s += fast ? 1 : 2) hit('ilathalam', s, s === 0 || s === 6 || s === 10 ? 1 : .5);
      for (let s = 0; s < 14; s += fast ? .5 : 1) { const big = s === 0 || s === 6 || s === 10; if (!fast && s % 2 && !end) continue; hit('chenda', s, big ? 1 : s % 1 ? .3 : .5) } for (const s of fast ? [0, 3, 6, 8, 10, 12] : [0, 6, 10]) hit('low', s, s ? .7 : 1) } },

  shuimo: { step: .42, steps: 8, root: 56, scale: YU, hit: 'zheng', keys: YU, up: 12, thud: 'block', wet: .46, gain: 2.4, form: 'IABACB', // the zither's own sweeps are in this key
    mix: { zheng: [.95, -.2], sweepup: [.9, -.2], sweepdown: [.34, -.2], xiao: [.72, .15], erhu: [.85, .25], yangqin: [.4, -.4], block: [.5, .4] },
    phrases: { I: { bars: 1 },
      A: { zheng: "5 _ 7 _ ~8 _ _ _ | 7 6 5 _ ~3 _ _ _ | 5 _ 6 7 ^8 _ _ _ | '7 _ _ _ . . . .", xiao: '. . . . . . . . | . . . . . . . . | . . . . 8 _ _ _ | _ _ 7 _ _ _ . .' },
      B: { xiao: "10 _ _ 9 '8 _ _ _ | 7 _ 8 _ _ _ 6 5 | ~7 _ _ _ '6 _ 5 _ | ~3 _ _ _ _ _ . .", zheng: '. . 10 9 8 . 8 9 | 7 . 8 . 10 . 6 5 | 7 . 8 7 6 . 5 . | ~3 _ _ _ 5 _ 3 _' },
      C: { erhu: "5 _ _ 6 ~8 _ _ _ | 10 _ 9 8 ~7 _ _ _ | '8 _ _ 7 6 _ 5 _ | ~5 _ _ _ _ _ . .", yangqin: '*5 _ _ _ *3 _ _ _ | *5 _ _ _ *2 _ _ _ | *3 _ _ _ *1 _ _ _ | *0 _ _ _ _ _ . .' } },
    band(p, hit, k, ph) { if (ph === 'I') { hit('sweepdown', 0, 1); return } p('zheng', 0, [-5, -2, -4, -5][k], .75); p('zheng', 1, [0, 2, 1, 0][k], .42); if (ph !== 'B') p('zheng', 3, [2, 3, 3, 2][k], .36); if (k === 3 && ph !== 'C') hit(ph === 'A' ? 'sweepup' : 'sweepdown', 4, .7); if (ph === 'C') { p('zheng', 5, [3, 5, 3, 3][k], .34); p('zheng', 6, [5, 7, 5, 5][k], .34) } if (k % 2 === 0) hit('block', 0, .6); if (ph !== 'A' && k === 1) { hit('block', 6, .4); hit('block', 7, .25) } } },

  gothic: { step: .21, steps: 6, root: 50, scale: DORIAN, hit: 'harp', keys: [0, 3, 5, 7, 10], up: 12, thud: 'tabor', wet: .56, gain: 1.75, form: 'IabcdefV',
    mix: { vielle: [1, .2], recorder: [.75, -.25], psaltery: [.7, .4], harp: [.7, -.3], organ: [.28, 0], choir: [.56, 0], tabor: [.42, .1, .9], bell: [.38, 0] },
    phrases: { I: { bars: 2 }, a: { vielle: VERSE[0] + OPEN }, b: { vielle: VERSE[0] + SHUT, recorder: VERSE[0] + SHUT }, c: { recorder: VERSE[1] + OPEN, psaltery: '11 . . 11 . . | 11 . 9 7 . . | 9 . . 11 . . | 11 . 10 9 . . | 8 . . 10 . . | 8 . . . . .' }, d: { recorder: VERSE[1] + SHUT, vielle: VERSE[1] + SHUT },
      e: { psaltery: VERSE[2] + OPEN, vielle: '7 _ _ _ _ _ | 5 _ _ 4 _ _ | 4 _ _ _ _ _ | 3 _ _ 5 _ _ | 4 _ _ 3 _ _ | 4 _ _ _ _ .' }, f: { psaltery: VERSE[2] + SHUT, recorder: VERSE[2] + SHUT, vielle: '7 _ _ _ _ _ | 5 _ _ 4 _ _ | 4 _ _ _ _ _ | 3 _ _ 5 _ _ | 4 _ _ 3 _ _ | 7 _ _ _ _ .' },
      V: { choir: '7 _ _ _ _ _ | 8 _ _ 9 _ _ | 8 _ _ _ _ _ | 6 _ _ _ _ _ | 7 _ _ 8 _ _ | 7 _ _ _ _ _', choir2: '4 _ _ _ _ _ | 5 _ _ 6 _ _ | 5 _ _ _ _ _ | 3 _ _ _ _ _ | 4 _ _ 5 _ _ | 4 _ _ _ _ _' } },
    band(p, hit, k, ph) { if (k % 2 === 0) for (const [n, v] of [[0, 1], [4, .7], [7, .5]]) p('organ', 0, n, ph === 'V' ? v*.8 : v, 12.2); if (k === 0 && ph !== 'I') hit('bell', 0, ph === 'V' || ph === 'a' ? 1 : .45); if (ph === 'I') { [0, 4, 7, 9, 11, 14].forEach((n, i) => k && p('harp', i, n, .6)); return }
      const c = [0, 0, 0, 0, -1, 0][k]; if (ph === 'V') { [0, 4, 7, 9, 7, 4].forEach((n, s) => p('harp', s, c + n, s ? .5 : .7)); return } p('harp', 0, c, .85); p('harp', 0, c + 4, .5); if (ph > 'b') { p('harp', 3, c + 7, .5); p('harp', 5, c + 4, .4) }
      if (ph > 'a') { hit('tabor', 0, .9); hit('tabor', 3, .5); if (ph > 'c') hit('tabor', 5, .4); if (k === 5) { hit('tabor', 4, .4); hit('tabor', 5, .5) } } } },

  ndebele: { step: .25, steps: 8, root: 55, scale: MAJOR, hit: 'guitar', keys: FIVE, up: 12, thud: 'drum', wet: .18, gain: 1.2, form: 'IABDAB',
    mix: { guitar: [.8, -.25], bass: [.8, 0], voices: [.44, .1], caller: [.75, 0], concertina: [.85, .35], claps: [.5, .2], rattles: [.17, -.45], clappers: [.2, .45], drum: [.44, 0, 1.07], drumhigh: [.28, .1, 1.195] },
    phrases: { I: { bars: 4 },
      A: { caller: '9 _ 9 8 7 _ _ . | . . . . . . . . | 9 _ 9 8 _ 7 5 _ | . . . . . . . .', voices: '. . . . . . . . | 10 _ 10 9 10 _ _ . | . . . . . . . . | 8 _ 8 9 8 _ _ .', voices2: '. . . . . . . . | 7 _ 7 7 7 _ _ . | . . . . . . . . | 6 _ 6 6 6 _ _ .', voices3: '. . . . . . . . | 5 _ 5 5 5 _ _ . | . . . . . . . . | 4 _ 4 4 4 _ _ .' },
      B: { caller: '11 _ _ 9 _ 7 _ . | . . . . . . 9 10 | 11 _ 12 11 9 _ 7 . | . . . . . . . .', voices: '. . . . 9 _ 9 _ | 10 _ _ 10 9 _ 10 . | . . . . 9 _ 9 _ | 8 _ 9 8 _ _ _ .', voices2: '. . . . 7 _ 7 _ | 7 _ _ 7 7 _ 7 . | . . . . 7 _ 7 _ | 6 _ 6 6 _ _ _ .', voices3: '. . . . 4 _ 4 _ | 5 _ _ 5 5 _ 5 . | . . . . 4 _ 4 _ | 4 _ 4 4 _ _ _ .', concertina: '. . . . . . . . | . . . . . . . . | . . . . . . . . | . . . . 11 9 8 7' },
      D: { concertina: "'9 _ 9 10 9 _ 7 . | '10 _ 10 12 10 _ 7 . | '9 _ 9 11 9 _ 7 . | '8 _ 8 9 8 _ _ .", voices: '7 . . . 7 . . . | 7 . . . 7 . . . | 7 . . . 7 . . . | 6 . . . 6 _ _ .', voices2: '4 . . . 4 . . . | 5 . . . 5 . . . | 4 . . . 4 . . . | 4 . . . 4 _ _ .' } },
    band(p, hit, k, ph) { const c = [[0, 2, 4], [3, 5, 7], [0, 2, 4], [4, 6, 8]][k]; [0, 2, 8, 2, 7, 2, 8, 1].forEach((n, s) => p('guitar', s, n > 6 ? c[n - 7] + 7 : c[n], s % 4 ? .55 : .8)); [[0, 0], [3, 0], [4, 2], [6, 0]].forEach(([s, n]) => p('bass', s, (k === 1 && n ? 0 : c[n]) - 14, s ? .65 : 1, 1.8));
      if (ph === 'I') { if (k > 1) for (let s = 0; s < 8; s++) hit('rattles', s, s % 2 ? .5 : 1); return } for (let s = 0; s < 8; s++) hit('rattles', s, s % 2 ? .5 : 1); hit('claps', 2, .9); hit('claps', 6, 1); if (ph !== 'A') for (const s of [0, 3, 6]) hit('clappers', s, .8); if (ph === 'D') { hit('claps', 3, .6); hit('claps', 7, .6) }
      hit('drum', 0, 1); hit('drum', 4, .8); for (const s of ph === 'D' ? [2, 3, 6, 7, 7.5] : [3, 7]) hit('drumhigh', s, .7) } },

  tenango: { step: .19, steps: 6, root: 55, scale: MAJOR, hit: 'jarana', keys: FIVE, up: 12, thud: 'heel', wet: .18, gain: 1.75, form: 'IABZAB',
    mix: { violin: [.7, .15], jarana: [.42, .4], huapanguera: [.72, -.35], heel: [.66, 0, .93], toe: [.56, .1, .93], azote: [.24, .4] },
    phrases: { I: { bars: 4, violin: '. . . . . . | . . . . . . | 4 5 6 7 8 9 | 10 _ 8 6 _ .' },
      A: { violin: "'9 _ 10 11 _ 9 | 7 _ 9 11 _ _ | '10 _ 8 6 _ 8 | 10 _ _ 11 _ . | 11 10 9 8 _ 10 | 8 _ 6 4 _ 6 | 7 _ 9 '8 _ 7 | ~7 _ _ _ _ ." }, B: { violin: "~14 _ _ 13 12 11 | '12 _ 11 9 _ _ | 10 11 10 8 _ 6 | 8 _ _ 10 _ _ | ~13 _ 12 11 _ 10 | 8 9 10 11 10 8 | 9 _ 8 7 _ 9 | ~7 _ _ _ _ .", violin2: '11 _ _ _ _ _ | 9 _ _ 7 _ _ | 8 _ _ 6 _ _ | 6 _ _ 8 _ _ | 10 _ _ 8 _ _ | 6 _ _ 8 _ _ | 7 _ _ 4 _ _ | 2 _ _ _ _ .' },
      Z: { huapanguera: '0 . 2 4 . 2 | 0 . 2 4 5 4 | 3 . 1 -1 . 1 | 3 . 4 3 1 -1 | 3 4 3 1 . 3 | 1 . -1 -3 . -1 | 0 . 2 1 . 0 | 0 _ _ _ _ .', violin: '. . . . . . | . . . 11 9 7 | . . . . . . | . . . 10 8 6 | . . . . . . | . . . 8 9 10 | 11 _ 9 8 _ 6 | 7 _ _ _ _ .' } },
    band(p, hit, k, ph, bars) { const home = bars === 4 ? k < 2 : k < 2 || k > 5, c = home ? [0, 2, 4, 7, 9] : [1, 3, 4, 6, 8], strum = (s, v, up) => (up ? c.slice().reverse() : c).forEach((n, i) => p('jarana', s + i*.055, n, v*(1 - i*.06), 1.5));
      strum(0, .8); strum(2, .5, true); hit('azote', 3, 1); strum(4, .7); strum(5, .45, true); if (ph !== 'Z') { const lo = home ? [-7, -3, 0] : [-3, 1, -3]; (k % 2 ? [0, 2, 4] : [0, 3]).forEach((s, i) => p('huapanguera', s, lo[i], s ? .8 : 1, 2)) } // three beats against two
      if (ph === 'I' || ph === 'Z') beat(hit, { h: 'heel', t: 'toe' }, bars === 4 && k < 2 ? 'h . . h . .' : k === bars - 1 ? 'H . H . H .' : ['H . t h t h', 'H t h . h t'][k % 2], .65) } }
};
for (const s of Object.values(SONGS)) { s.bars = {}; for (const [ph, lines] of Object.entries(s.phrases)) { const n = lines.bars || Math.max(...Object.values(lines).map(size))/s.steps; delete lines.bars; for (const k in lines) lines[k] = read(lines[k]); s.bars[ph] = n } s.order = [...s.form].flatMap(ph => Array.from({ length: s.bars[ph] }, (_, k) => [ph, k])) }

/* ---------- fetching the sounds ---------- */
const packs = {}, waiting = {};
window.SOUNDS = (id, notes, data) => { packs[id] = { notes, data } };
function load(id) { // each style's file is a script, so it works from the offline copy too
  if (packs[id]) return Promise.resolve(packs[id]);
  return waiting[id] = waiting[id] || new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'sounds/' + id + '.js'; s.onload = () => { s.remove(); delete waiting[id]; packs[id] ? ok(packs[id]) : no() }; s.onerror = () => { s.remove(); delete waiting[id]; no() }; document.head.appendChild(s) });
}

/* ---------- the player ---------- */
function Player(ac, out) {
  const kit = {}, hall = ac.createConvolver(), tail = ac.createBuffer(2, ac.sampleRate*1.6 | 0, ac.sampleRate), still = !!ac.startRendering;
  for (let c = 0; c < 2; c++) { const d = tail.getChannelData(c); let lp = 0; for (let i = 0; i < d.length; i++) { lp += ((Math.random()*2 - 1) - lp)*(.6 - .48*i/d.length); d[i] = lp*Math.pow(1 - i/d.length, 3.2) } } hall.buffer = tail;
  const tunes = ac.createGain(), fx = ac.createGain(), send = ac.createGain(), LOUD = .62; tunes.gain.value = LOUD; tunes.connect(out); fx.connect(out); hall.connect(out); send.connect(hall); fx.connect(send); tunes.connect(send);
  let id = null, song = null, ready = null, on = false, low = false, bus = null, desk = {}, at = 0, n = 0, timer = 0, turn = 0;
  const midi = (root, scale, k) => root + scale[(k % scale.length + scale.length) % scale.length] + 12*Math.floor(k/scale.length), hz = (root, scale, k) => 440*Math.pow(2, (midi(root, scale, k) - 69)/12);
  async function open(which) { // unpack a style's sounds; only the last two styles are kept, to go easy on memory
    if (kit[which]) return kit[which]; const pack = await load(which), raw = atob(pack.data), bytes = new Uint8Array(raw.length); for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i);
    const b = await new Promise((ok, no) => { const r = ac.decodeAudioData(bytes.buffer, ok, no); if (r && r.catch) r.catch(no) }), d = b.getChannelData(0); let i = 0; while (i < b.sampleRate*.5 && Math.abs(d[i]) < .4) i++;
    if (i >= b.sampleRate*.5) throw 0; const shift = i/b.sampleRate - .12; // a blip at .12 s shows how far this phone's decoder moved everything
    delete packs[which]; const keep = Object.keys(kit).filter(k => k !== id); while (keep.length > 1) delete kit[keep.shift()];
    return kit[which] = { b, notes: pack.notes, shift };
  }
  let last = null;
  function sound(name, note, t, vol, len, how, next, to) { // note: null for a plain hit
    const all = ready.notes[name], pick = note === null ? all[all.length > 1 && all[0] === last ? 1 + Math.floor(Math.random()*(all.length - 1)) : 0] : all.reduce((a, z) => Math.abs(z[0] - note) < Math.abs(a[0] - note) ? z : a); if (note === null) last = pick;
    const [own, from, dur, a, z] = pick, s = ac.createBufferSource(), g = ac.createGain(), start = from + ready.shift, rate = m => Math.pow(2, (m - own)/12), r = s.playbackRate, held = a !== undefined; s.buffer = ready.b; if (held && !len) len = .8;
    if (note !== null) { const R = rate(note); r.setValueAtTime(R, t);
      if (how === '~') { r.setValueAtTime(rate(next[0]), t); r.setValueAtTime(rate(next[0]), t + .05); r.linearRampToValueAtTime(R, t + .15) } else if (how === "'") { r.setValueAtTime(rate(next[1]), t); r.setValueAtTime(rate(next[1]), t + .06); r.linearRampToValueAtTime(R, t + .085) }
      else if (how === '^') { const top = rate(note + (next[1] - note)*.5), k = Math.min(3, Math.floor((len || .7)/.24)); r.setValueAtTime(R, t + .1); for (let i = 0; i < k; i++) { r.linearRampToValueAtTime(top, t + .17 + i*.23); r.linearRampToValueAtTime(R, t + .3 + i*.23) } } } else r.setValueAtTime((song.mix[name][2] || 1)*(.99 + Math.random()*.02), t);
    if (held) { g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .03) } else g.gain.setValueAtTime(vol, t); if (len) g.gain.setTargetAtTime(0, t + len, held ? .06 : .09); s.connect(g); g.connect(to);
    if (held) { s.loop = true; s.loopStart = start + a; s.loopEnd = start + z; s.start(t, start) } else s.start(t, start, dur); if (len) s.stop(t + len + .6);
  }
  function strip(name) { if (desk[name]) return desk[name]; const [vol, side] = song.mix[name], g = ac.createGain(); g.gain.value = vol*song.gain; if (ac.createStereoPanner) { const p = ac.createStereoPanner(); p.pan.value = side; g.connect(p); p.connect(bus) } else g.connect(bus); return desk[name] = g }
  function play(b) { // write out one bar
    const [ph, k] = song.order[b % song.order.length], S = song.step, when = s => Math.max(ac.currentTime, at + s*S + (still ? 0 : Math.random()*.007)), touch = () => .9 + Math.random()*.2;
    const hit = (name, s, vol) => sound(name, null, when(s), vol*touch(), 0, '', null, strip(name));
    const p = (name, s, note, vol, len, how, room) => { const m = midi(song.root, song.scale, note), next = [midi(song.root, song.scale, note - 1), midi(song.root, song.scale, note + 1)]; if (how !== '*') return sound(name, m, when(s), vol*touch(), len ? len*S : 0, how, next, strip(name)); const gap = .095, many = Math.max(2, Math.round((room || len || 2)*S/gap)); for (let i = 0; i < many; i++) sound(name, m, when(s) + i*gap, vol*touch()*(.45 + .4*Math.sin(Math.PI*(i + .5)/many)), 0, '', next, strip(name)) };
    song.band(p, hit, k, ph, song.bars[ph]);
    for (const [name, line] of Object.entries(song.phrases[ph])) for (const m of line) if (Math.floor(m.s/song.steps) === k) { const inst = name.replace(/\d$/, ''), held = ready.notes[inst][0].length > 3; p(inst, m.s % song.steps, m.n, m.s % song.steps ? .9 : 1, held || m.how === '^' || m.how === '*' ? m.len*(held ? .95 : 1) + (held ? 0 : 3) : 0, m.how, m.len) }
  }
  function fill(ahead) { if (!on || !ready) return; const now = ac.currentTime; if (at < now - .5) at = now + .1; while (at < now + ahead) { play(n++); at += song.step*song.steps } }
  function stop() { if (bus) { const old = bus; old.gain.setTargetAtTime(0, ac.currentTime, .12); setTimeout(() => old.disconnect(), 1500); bus = null; desk = {} } clearInterval(timer); timer = 0 }
  function begin() { stop(); if (!on || !ready) return; bus = ac.createGain(); bus.connect(tunes); at = ac.currentTime + .25; n = 0; fill(.7); if (!still) timer = setInterval(() => fill(.7), 150) }
  function ping(f, t, vol) { const o = ac.createOscillator(), g = ac.createGain(); o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + .5); o.connect(g); g.connect(fx); o.start(t); o.stop(t + .55) } // stands in until the sounds are unpacked
  return {
    songs: SONGS, fill, kit, hz,
    style(which) { if (which === id && (ready || waiting[which])) return; id = which; const mine = ++turn; stop(); ready = null; song = SONGS[which]; return open(which).then(k => { if (mine !== turn) return; ready = k; send.gain.setTargetAtTime(song.wet, ac.currentTime, .05); begin() }).catch(() => { if (mine !== turn) return; id = null; if (!still) setTimeout(() => { if (mine === turn) this.style(which) }, 5000) }) },
    play(yes) { if (on === yes) return; on = yes; yes ? begin() : stop() },
    duck(yes) { if (low === yes) return; low = yes; tunes.gain.setTargetAtTime(yes ? LOUD*.4 : LOUD, ac.currentTime, .15) },
    chime(step, vol, delay) { if (!song) return; const t = ac.currentTime + (delay || 0), root = song.root + song.up; ready ? sound(song.hit, midi(root, song.keys, step), t, vol*1.4, 0, '', null, fx) : ping(hz(root, song.keys, step), t, vol*.3) },
    thump(hard, delay) { if (ready) sound(song.thud, null, ac.currentTime + (delay || 0), hard*.5, .3, '', null, fx) }
  };
}
Player.songs = SONGS; Player.load = id => load(id).catch(() => {});
return Player;
})();
