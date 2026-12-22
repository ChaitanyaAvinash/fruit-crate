// Music for each art style, made on the phone: no recordings. Every instrument is worked out once as
// a short sample, then played at different pitches. All tunes are original.
const Band = (() => {
const RATE = 24000, TWO = Math.PI*2, chance = n => () => (n = (n*16807) % 2147483647)/2147483647;

/* ---------- instruments: each gives { d: samples, f: the pitch they were made at } ---------- */
function level(d, fade) { let m = 0; for (const v of d) m = Math.max(m, Math.abs(v)); const e = (fade || .05)*RATE; for (let i = 0; i < d.length; i++) d[i] *= Math.min(1, (d.length - i)/e)/(m || 1); return d }
function pluck(f, sec, o) { // a string: a burst of noise going round a loop that dulls it a little each time
  const R = chance(o.seed || 7), S = o.dull, N = Math.round(RATE/f - S), d = new Float32Array(sec*RATE | 0), g = Math.pow(10, -3*N/RATE/o.ring), x = new Float32Array(N); let p = 0;
  for (let i = 0; i < N; i++) { p += ((R()*2 - 1) - p)*o.bright; x[i] = p } const at = N*(o.at || .2) | 0, y = x.map((v, i) => v - .9*x[(i + at) % N]), mean = y.reduce((a, b) => a + b, 0)/N;
  for (let i = 0; i < d.length; i++) { d[i] = i < N ? y[i] - mean : g*((1 - S)*d[i - N] + S*(i > N ? d[i - N - 1] : 0)); if (o.buzz && i >= N && d[i] > 0) d[i] *= 1 - o.buzz*d[i] }
  return { d: level(d, .15), f: RATE/(N + S) };
}
function bar(f, sec, parts, click) { // struck wood or metal: a few pure tones that die away at their own speed
  const d = new Float32Array(sec*RATE | 0), R = chance(5);
  for (const [k, a, t] of parts) { const w = TWO*f*k/RATE, q = Math.exp(-3/RATE/t), c = 2*q*Math.cos(w), qq = q*q; let y0 = 0, y1 = a*q*Math.sin(w); for (let i = 1; i < d.length; i++) { d[i] += y1; const y2 = c*y1 - qq*y0; y0 = y1; y1 = y2 } }
  for (let i = 0; i < d.length; i++) d[i] = d[i]*Math.min(1, i/30) + (i < 900 && click ? click*(R()*2 - 1)*Math.exp(-i/90) : 0); return { d: level(d), f };
}
function air(f, sec, o) { // anything held: bow, flute, voice. One wave is drawn, then read over and over with a little wobble
  const d = new Float32Array(sec*RATE | 0), R = chance(11), many = o.voices || 1, N = 2048, wave = new Float32Array(N + 1); let n1 = 0, n2 = 0;
  o.harm.forEach((a, h) => { for (let i = 0; i <= N; i++) wave[i] += a*Math.sin(TWO*i*(h + 1)/N) });
  for (let v = 0; v < many; v++) { const base = N*f*(1 + (v - (many - 1)/2)*.006)/RATE; let ph = v*500, inc = base;
    for (let i = 0; i < d.length; i++) { if (i % 64 === 0) { const t = i/RATE; inc = base*(1 + o.vib*Math.min(1, Math.max(0, t - .18)*3)*Math.sin(TWO*(o.rate || 5.2)*t + v*2)) } ph += inc; if (ph >= N) ph -= N; const k = ph | 0; d[i] += wave[k] + (wave[k + 1] - wave[k])*(ph - k) } }
  const b = (o.breath || 0)*many; for (let i = 0; i < d.length; i++) { const t = i/RATE; if (b) { n1 += ((R()*2 - 1) - n1)*.35; n2 += (n1 - n2)*.1; d[i] += b*(n1 - n2)*(t < .4 ? 1 + 2*Math.exp(-t*18) : 1) } if (t < o.rise) d[i] *= t/o.rise } return { d: level(d, .2), f };
}
function drum(f0, f1, dec, o = {}) { // a skin: a tone that drops in pitch, with some noise for the hand
  const d = new Float32Array(dec*1.6*RATE | 0), R = chance(o.seed || 3); let ph = 0, lp = 0;
  for (let i = 0; i < d.length; i++) { const t = i/RATE; ph += TWO*(f1 + (f0 - f1)*Math.exp(-t/(o.drop || .03)))/RATE; const n = R()*2 - 1; lp += (n - lp)*(o.tone || .3);
    d[i] = ((o.body ?? 1)*(Math.sin(ph) + (o.over || 0)*Math.sin(ph*2.01))*Math.exp(-t/dec*4) + (o.noise || 0)*(o.high ? n - lp : lp)*Math.exp(-t/(o.nd || .03)))*Math.min(1, i/20) } return { d: level(d, .02), f: f1 };
}
const tanpura = () => pluck(147, 4, { ring: 6, dull: .16, bright: .5, buzz: .05, at: .07 }), rattle = () => drum(200, 200, .06, { body: 0, noise: 1, high: true, tone: .5, nd: .028 });

/* ---------- tunes ----------
   A tune is written one step at a time: a number is a note of the scale (0 is the home note), _ holds it, . is silence, ~ slides up into it.
   step: seconds. bars: how many a phrase lasts. form: the order of phrases, - leaving room for the rest of the band. */
const read = txt => { const out = []; txt.replace(/\|/g, ' ').trim().split(/\s+/).forEach((w, s) => { if (w === '_') { if (out.length) out[out.length - 1].len++ } else if (w !== '.') out.push({ s, n: +w.replace('~', ''), len: 1, bend: w[0] === '~' }) }); return out };
const beat = (p, inst, txt, vol) => txt.split(' ').forEach((w, s) => { if (w !== '.') p(inst[w] || w, s, 0, vol) });
const MAJOR = [0, 2, 4, 5, 7, 9, 11], FIVE = [0, 2, 4, 7, 9];
const SONGS = {
  glowgrove: { step: .375, steps: 8, bars: 4, root: 62, scale: MAJOR, hit: 'kalimba', keys: FIVE, thud: 'soft', wet: .42, gain: .67, form: 'A-BA-B',
    make: { kalimba: () => bar(440, 1.6, [[1, 1, 1.5], [2.02, .12, .7], [5.4, .2, .12], [8.9, .08, .05]], .12), soft: () => drum(150, 74, .2, { noise: .2 }), pad: () => air(294, 3.6, { harm: [1, .35, .16, .06], vib: .0025, rise: .9, voices: 3 }), glass: () => bar(880, 1.8, [[1, 1, 1.7], [2.76, .22, .5], [5.4, .06, .15]]), bass: () => air(147, 3, { harm: [1, .18], vib: 0, rise: .05 }) },
    lead: ['glass', .3], phrases: { A: '9 _ _ 8 _ 7 . . | 5 _ _ _ . . 7 _ | 7 _ 8 _ 9 _ 11 _ | 8 _ _ _ . . . .', B: '11 _ _ 9 _ 8 _ _ | 9 _ _ 7 _ _ . . | 10 _ 9 _ 7 _ 5 _ | 7 _ 8 _ _ _ . .' },
    band(p, b) { const c = [[0, 2, 4, 6], [5, 7, 9, 11], [3, 5, 7, 9], [4, 7, 8, 10]][b % 4]; [0, 2, 1, 3, 2, 1, 3, 2].forEach((k, s) => { if (s % 2 === 0 || b % 8 > 1) p('kalimba', s, c[k], s ? .26 : .36) }); c.slice(0, 3).forEach(n => p('pad', 0, n - 7, .11, 8.5)); p('bass', 0, c[0] - (c[0] > 3 ? 14 : 7), .3, 3.4); p('bass', 5, c[0] - (c[0] > 3 ? 14 : 7), .2, 2.4) } },
  kalamkari: { step: .19, steps: 16, bars: 2, root: 50, scale: FIVE, hit: 'veena', keys: FIVE, up: 12, thud: 'T', wet: .2, gain: 1.45, form: 'AAB-CBA-',
    make: { veena: () => pluck(196, 2.6, { ring: 3.4, dull: .3, bright: .55, buzz: .1, at: .12 }), T: () => drum(108, 73.4, .42, { noise: .35, over: .15 }), tanpura, n: () => drum(300, 294, .26, { over: .5, noise: .3, high: true, nd: .012 }), d: () => drum(200, 147, .3, { over: .3, noise: .2 }), t: () => drum(460, 440, .06, { noise: .9, nd: .02, tone: .6 }) },
    lead: ['veena', .62], phrases: { A: '5 _ _ 6 7 _ ~8 _ 7 _ 6 _ 5 _ _ _ | 7 _ 8 _ 9 _ ~10 _ 9 _ 8 _ 7 _ _ _', B: '10 _ _ _ 9 8 ~9 _ 8 7 8 _ 7 6 7 _ | 6 _ 5 _ 3 _ 4 _ ~5 _ _ _ _ _ . .', C: '5 6 7 8 7 6 5 _ 6 7 8 9 8 7 6 _ | 7 8 9 10 9 8 7 8 6 _ ~5 _ _ _ . .' },
    band(p, b, solo) { [-2, 5, 5, 0].forEach((n, i) => p('tanpura', i*4, n, .2)); beat(p, {}, solo && b % 2 ? 'T t n t d . n t T T n . t t n d' : 'T . n . t . n t T . n . d . t t', solo ? .42 : .3) } },
  kagenashi: { step: .3, steps: 8, bars: 4, root: 60, scale: MAJOR, hit: 'glock', keys: FIVE, thud: 'kick', wet: .22, gain: .72, form: 'ABAB-BA-',
    make: { glock: () => bar(523, 1.3, [[1, 1, 1.1], [2.76, .3, .3], [5.4, .12, .1]], .05), kick: () => drum(130, 58, .22, { noise: .1 }), keys: () => bar(262, 2, [[1, 1, 1.8], [2, .3, 1], [3, .1, .6], [14, .05, .08]]), whistle: () => air(523, 1.6, { harm: [1, .08, .03], vib: .006, rise: .04, breath: .22 }), bass: () => pluck(98, 1.6, { ring: 1.6, dull: .5, bright: .22 }), brush: () => drum(200, 200, .08, { body: 0, noise: 1, high: true, tone: .4, nd: .035 }) },
    lead: ['whistle', .3], phrases: { A: '9 _ 8 7 _ 8 _ _ | 8 _ 6 _ _ . . . | 7 _ 6 4 _ 6 _ 7 | 5 _ _ _ . . . .', B: '8 _ 9 8 _ 7 5 _ | 6 _ 8 _ 10 _ 8 _ | 9 _ _ _ 7 8 9 11 | 9 _ _ _ . . . .' },
    band(p, b) { const c = [[3, 5, 7, 9], [4, 6, 8, 9], [2, 4, 6, 8], [5, 7, 9, 11], [1, 3, 5, 7], [4, 6, 8, 10], [0, 2, 4, 6], [0, 2, 4, 5]][b % 8]; for (const [s, v] of [[0, .24], [3, .17], [6, .15]]) c.forEach(n => p('keys', s, n > 8 ? n - 7 : n, v, 2.6)); for (const [s, n] of [[0, 0], [3, 0], [4, 2], [7, 0]]) p('bass', s, c[n] - 14, .5, 2.5); for (let s = 1; s < 8; s += 2) p('brush', s, 0, s % 4 === 3 ? .15 : .08); p('kick', 0, 0, .4); p('kick', 5, 0, .25) } },
  kerala: { step: .4, steps: 8, bars: 4, root: 60, scale: [0, 2, 5, 7, 10], hit: 'edakka', keys: [0, 2, 5, 7, 10], thud: 'chenda', wet: .4, gain: .66, form: 'A-BA-B',
    make: { edakka: () => bar(262, .7, [[1, 1, .6], [1.99, .35, .3], [3.02, .2, .16]], .25), chenda: () => drum(260, 170, .16, { noise: .6, nd: .015, over: .3 }), tanpura, gong: () => bar(330, 2.6, [[1, 1, 2.4], [1.52, .55, 1.8], [2.43, .4, 1.1], [3.6, .2, .5]]), flute: () => air(440, 3.4, { harm: [1, .32, .1, .04], vib: .009, rate: 4.8, rise: .09, breath: .2 }) },
    lead: ['flute', .42], phrases: { A: '5 _ _ _ 6 _ ~7 _ | _ _ 6 _ 5 _ _ . | 7 _ 8 _ 7 _ 6 _ | ~5 _ _ _ _ _ . .', B: '8 _ _ 7 8 _ ~10 _ | 9 _ 8 _ 7 _ _ _ | 8 _ 7 _ 6 _ 7 6 | 5 _ _ _ _ _ . .' },
    band(p, b, solo) { p('gong', 0, 0, .15); p('gong', 4, 0, .08); p('tanpura', 0, -5, .22); p('tanpura', 2, -2, .15); p('tanpura', 5, 0, .15); const e = [[0, 0], [2, 2], [3, 1], [5, 2], [6, 3], [6.5, 2]]; e.forEach(([s, n], i) => { if (solo || i % 2 === 0) p('edakka', s, n - 5, solo ? .36 : .22, 0, true) }); if (solo) for (const s of [0, 1.5, 3, 4, 4.5, 6, 7, 7.5]) p('chenda', s, 0, s % 4 ? .14 : .26) } },
  shuimo: { step: .46, steps: 8, bars: 4, root: 62, scale: [0, 2, 5, 7, 9], hit: 'zheng', keys: [0, 2, 5, 7, 9], thud: 'wood', wet: .5, gain: 1.3, form: 'A-BA-B',
    make: { zheng: () => pluck(294, 3, { ring: 3.6, dull: .2, bright: .8, at: .1 }), wood: () => drum(330, 240, .1, { noise: .3, nd: .01 }), xiao: () => air(330, 4, { harm: [1, .16, .1, .02], vib: .007, rate: 4.4, rise: .16, breath: .34 }), low: () => drum(90, 62, .7, { noise: .1 }) },
    lead: ['zheng', .56], phrases: { A: '5 _ 7 _ ~8 _ _ _ | 7 6 5 _ 3 _ _ _ | 5 _ _ 6 ~7 _ _ _ | _ _ . . . . . .', B: '10 _ 9 8 7 _ _ _ | 8 _ ~9 _ 8 7 5 _ | 6 _ 5 _ 3 _ 5 _ | ~5 _ _ _ . . . .' },
    band(p, b, solo, k) { p('zheng', 0, [-5, -2, -5, -2][k] , .3); p('zheng', 1, [0, 1, 0, 0][k], .2); p('zheng', 4, [3, 3, 3, 2][k] - 5, .18); if (k === 0) p('low', 0, 0, .22); if (solo) read('8 _ _ _ _ 9 8 _ | 7 _ _ _ 5 _ _ . | 6 _ _ 7 _ _ 8 _ | 7 _ _ _ _ _ . .').filter(n => n.s >> 3 === k).forEach(n => p('xiao', n.s % 8, n.n, .34, n.len, n.bend)); else if (k === 3) for (let i = 0; i < 9; i++) p('zheng', 4 + i*.16, 10 - i, .09 + i*.008) } },
  gothic: { step: .29, steps: 6, bars: 4, root: 50, scale: [0, 2, 3, 5, 7, 9, 10], hit: 'harp', keys: [0, 3, 5, 7, 10], up: 12, thud: 'tabor', wet: .62, gain: .92, form: 'AB-AB-',
    make: { harp: () => pluck(294, 2.4, { ring: 2.4, dull: .36, bright: .5, at: .4 }), tabor: () => drum(140, 96, .22, { noise: .4 }), choir: () => air(196, 7.4, { harm: [1, .7, .5, .22, .12, .08, .05], vib: .004, rise: .5, voices: 3 }), vielle: () => air(392, 1.8, { harm: [1, .55, .42, .28, .16, .12, .06], vib: .004, rise: .07, breath: .06 }), bell: () => bar(294, 4, [[.5, .3, 4], [1, 1, 3.4], [1.19, .45, 2.6], [1.5, .3, 2], [2, .45, 1.8], [2.74, .2, 1]]) },
    lead: ['vielle', .24], phrases: { A: '7 _ 8 9 _ 8 | 7 _ 6 7 _ _ | 9 _ 10 11 _ 9 | 8 _ 7 8 _ _', B: '11 _ 10 9 _ 10 | 11 _ 12 11 _ _ | 10 _ 9 8 _ 9 | 7 _ _ _ _ .' },
    band(p, b, solo, k, ph) { const t = { A: [0, -1], B: [2, 0], '-': [0, 3] }[ph]; if (k % 2 === 0) for (const [n, v] of [[0, .26], [4, .2], [7, .12]]) p('choir', 0, t[k/2] + n, v, 12.3); const c = t[k >> 1]; [[0, 0], [2, 4], [3, 7], [5, 4]].forEach(([s, n]) => p('harp', s, c + n, s ? .2 : .3)); if (solo && k % 2 === 0) p('bell', 0, 7, .13); p('tabor', 0, 0, .13); p('tabor', 3, 0, .07) } },
  ndebele: { step: .262, steps: 8, bars: 4, root: 55, scale: MAJOR, hit: 'guitar', keys: FIVE, up: 12, thud: 'drum', wet: .2, gain: 1.42, form: '-ABAB-',
    make: { guitar: () => pluck(247, 1.8, { ring: 1.7, dull: .3, bright: .75, at: .16 }), drum: () => drum(150, 84, .26, { noise: .25 }), rattle, clap: () => drum(300, 300, .1, { body: 0, noise: 1, tone: .75, nd: .045 }), voice: () => air(330, 2.2, { harm: [1, .8, .34, .3, .1, .05], vib: .008, rate: 5.4, rise: .06, voices: 3 }) },
    lead: ['voice', .3], phrases: { A: '9 _ 9 8 7 _ _ . | 10 _ 9 8 7 _ _ . | 9 _ _ 8 _ 7 _ 5 | 8 _ _ _ . . . .', B: '7 _ 7 8 9 _ _ . | 10 _ 10 9 10 _ _ . | 11 _ _ 9 _ 8 _ 7 | 8 _ 6 _ 8 _ . .' }, under: { B: -2 },
    band(p, b, solo, k) { const c = [[0, 2, 4], [3, 5, 7], [0, 2, 4], [4, 6, 8]][k]; [0, 2, 8, 2, 7, 2, 8, 1].forEach((n, s) => p('guitar', s, n > 6 ? c[n - 7] + 7 : c[n], s % 4 ? .24 : .36)); p('guitar', 0, c[0] - 7, .4); p('guitar', 4, c[0] - 7, .28); for (let s = 0; s < 8; s++) p('rattle', s, 0, s % 2 ? .06 : .13); p('clap', 2, 0, .2); p('clap', 6, 0, .2); if (solo) p('clap', 7, 0, .12); p('drum', 0, 0, .36); p('drum', 3, 0, .2); p('drum', 4, 0, .3) } },
  tenango: { step: .2, steps: 6, bars: 8, root: 55, scale: MAJOR, hit: 'jarana', keys: FIVE, up: 12, thud: 'heel', wet: .2, gain: 1.28, form: 'AB-ABA-',
    make: { jarana: () => pluck(330, 1.2, { ring: 1.1, dull: .32, bright: .8, at: .14 }), heel: () => drum(210, 130, .1, { noise: .8, nd: .02, tone: .5 }), huapanguera: () => pluck(110, 1.5, { ring: 1.5, dull: .42, bright: .4 }), violin: () => air(440, 1.8, { harm: [1, .62, .5, .4, .22, .18, .12, .08], vib: .007, rate: 5.8, rise: .05, breath: .05 }), slap: () => drum(260, 240, .05, { noise: 1, nd: .025, tone: .6 }) },
    lead: ['violin', .25], phrases: { A: '9 _ 10 11 _ 9 | 7 _ 9 11 _ _ | 10 _ 8 6 _ 8 | 10 _ _ 11 _ . | 11 10 9 8 _ 10 | 8 _ 6 4 _ 6 | 7 _ 9 8 _ 7 | 7 _ _ _ _ .', B: '14 _ _ 13 12 11 | 12 _ 11 9 _ _ | 10 11 10 8 _ 6 | 8 _ _ 10 _ _ | 13 _ 12 11 _ 10 | 8 9 10 11 10 8 | 9 _ 8 7 _ 9 | 7 _ _ _ . .' },
    band(p, b, solo, k) { const home = k < 2 || k > 5, c = home ? [2, 4, 7] : [3, 4, 6]; for (const [s, v, up] of [[0, .24], [2, .15, 1], [4, .22], [5, .14, 1]]) (up ? c.slice().reverse() : c).forEach((n, i) => p('jarana', s + i*.07, n, v, 1.6)); p('slap', 3, 0, .16); const lo = home ? [0, -3, 0] : [-3, 1, -3]; (k % 2 ? [0, 2, 4] : [0, 3]).forEach((s, i) => p('huapanguera', s, lo[i], .46, 2.2)); if (solo) (k === 7 ? [0, 1, 2, 3] : [0, 2, 3, 5]).forEach(s => p('heel', s, 0, s % 3 ? .2 : .34)) } }
};
for (const id in SONGS) { const s = SONGS[id]; for (const k in s.phrases) s.phrases[k] = read(s.phrases[k]) }

/* ---------- the player ---------- */
return function (ac, out) {
  const kit = {}, hall = ac.createConvolver(), tail = ac.createBuffer(2, ac.sampleRate*1.2 | 0, ac.sampleRate), R = chance(99);
  for (let c = 0; c < 2; c++) { const d = tail.getChannelData(c); let lp = 0; for (let i = 0; i < d.length; i++) { lp += ((R()*2 - 1) - lp)*(.6 - .45*i/d.length); d[i] = lp*Math.pow(1 - i/d.length, 3) } } hall.buffer = tail;
  const tunes = ac.createGain(), fx = ac.createGain(), send = ac.createGain(), LOUD = .62; tunes.gain.value = LOUD; tunes.connect(out); fx.connect(out); hall.connect(out); send.connect(hall); fx.connect(send); tunes.connect(send);
  let id = null, song = null, ready = null, on = false, low = false, bus = null, at = 0, n = 0, timer = 0, turn = 0;
  const hz = (midi, scale, k) => 440*Math.pow(2, (midi - 69 + scale[(k % scale.length + scale.length) % scale.length] + 12*Math.floor(k/scale.length))/12);
  function sound(inst, f, t, vol, len, bend, to) {
    const s = ac.createBufferSource(), g = ac.createGain(), rate = f ? f/inst.f : 1; s.buffer = inst.b; s.playbackRate.setValueAtTime(bend ? rate*.89 : rate, t); if (bend) s.playbackRate.linearRampToValueAtTime(rate, t + .13);
    g.gain.setValueAtTime(vol, t); if (len) g.gain.setTargetAtTime(0, t + len, .07); s.connect(g); g.connect(to); s.start(t); if (len) s.stop(t + len + .5);
  }
  function build(which, done) { // one instrument at a time, so the game never stutters
    if (kit[which]) return done(); const made = {}, todo = Object.entries(SONGS[which].make);
    (function next() { const e = todo.shift(); if (!e) { kit[which] = made; return done() } const v = e[1](), b = ac.createBuffer(1, v.d.length, RATE); b.copyToChannel(v.d, 0); made[e[0]] = { b, f: v.f }; ac.startRendering ? next() : setTimeout(next, 12) })();
  }
  function play(b) { // write out one bar
    const per = song.bars, ph = song.form[Math.floor(b/per) % song.form.length], k = b % per, solo = ph === '-', tuned = name => !/^(T|t|n|d|soft|kick|brush|chenda|wood|low|tabor|rattle|clap|drum|heel|slap)$/.test(name);
    const p = (name, s, note, vol, len, bend) => sound(ready[name], tuned(name) ? hz(song.root, song.scale, note) : 0, Math.max(ac.currentTime, at + s*song.step + (ac.startRendering ? 0 : Math.random()*.008)), vol*song.gain*(.92 + Math.random()*.16), len ? len*song.step : 0, bend, bus);
    song.band(p, b, solo, k, ph);
    if (!solo) for (const m of song.phrases[ph]) if (Math.floor(m.s/song.steps) === k) { const held = /flute|xiao|violin|vielle|voice|whistle/.test(song.lead[0]), len = held ? m.len*.94 : 0; p(song.lead[0], m.s % song.steps, m.n, song.lead[1], len, m.bend); const u = song.under && song.under[ph]; if (u) p(song.lead[0], m.s % song.steps, m.n + u, song.lead[1]*.7, len) }
  }
  function fill(ahead) { if (!on || !ready) return; const now = ac.currentTime; if (at < now - .5) at = now + .1; while (at < now + ahead) { play(n++); at += song.step*song.steps } }
  function stop() { if (bus) { const old = bus; old.gain.setTargetAtTime(0, ac.currentTime, .12); setTimeout(() => old.disconnect(), 1500); bus = null } clearInterval(timer); timer = 0 }
  function begin() { stop(); if (!on || !ready) return; bus = ac.createGain(); bus.connect(tunes); at = ac.currentTime + .25; n = 0; fill(.7); if (!ac.startRendering) timer = setInterval(() => fill(.7), 150) }
  return {
    songs: SONGS, fill, kit, hz,
    style(which) { if (which === id) return; id = which; const mine = ++turn; stop(); ready = null; build(which, () => { if (mine !== turn) return; song = SONGS[which]; ready = kit[which]; send.gain.setTargetAtTime(song.wet, ac.currentTime, .05); begin() }) },
    play(yes) { if (on === yes) return; on = yes; yes ? begin() : stop() },
    duck(yes) { if (low === yes) return; low = yes; tunes.gain.setTargetAtTime(yes ? LOUD*.4 : LOUD, ac.currentTime, .15) },
    chime(step, vol, delay) { if (ready) sound(ready[song.hit], hz(song.root + (song.up || 0), song.keys, step), ac.currentTime + (delay || 0), vol*.62, 0, false, fx) },
    thump(hard, delay) { if (ready) sound(ready[song.thud], 0, ac.currentTime + (delay || 0), hard*.42, 0, false, fx) }
  };
};
})();
