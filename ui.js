// The controls, painted in the same hand as the art style: a sign for the score, a tray for the
// power-ups, and the pieces that sit in it. Uses the drawing helpers in styles.js.

/* Corner shapes, as points running from the left edge (0,c) round to the top edge (c,0) */
const bend = (x, y, r, a, b) => Array.from({ length: 9 }, (_, i) => { const k = (a + (b - a)*i/8)*DEG; return [x + Math.cos(k)*r, y + Math.sin(k)*r] });
const CORNER = {
  round: c => bend(c, c, c, 180, 270),
  scoop: c => bend(0, 0, c, 90, 0),
  plaque: c => [[0, c], [c*.32, c], ...bend(c, c, c*.68, 180, 270), [c, c*.32], [c, 0]],
  step: c => [[0, c], [c/2, c], [c/2, c/2], [c, c/2], [c, 0]],
  square: () => [[0, 0]]
};
function rim(w, h, inset, kind, c) { // the outline of a board, pulled in by inset
  const q = CORNER[kind](c), W = w - inset*2, H = h - inset*2;
  return [...q, ...q.map(([x, y]) => [W - y, x]), ...q.map(([x, y]) => [W - x, H - y]), ...q.map(([x, y]) => [y, H - x])].map(([x, y]) => [x + inset, y + inset]);
}
function along(p, gap, fn) { // walk round the outline and stop every so often
  const L = p.map((a, i) => { const b = p[(i + 1) % p.length]; return Math.hypot(b[0] - a[0], b[1] - a[1]) }), all = L.reduce((a, b) => a + b, 0), n = Math.max(1, Math.round(all/gap));
  let i = 0, past = 0; for (let k = 0; k < n; k++) { const at = (k + .5)*all/n; while (past + L[i] < at) past += L[i++]; const a = p[i], b = p[(i + 1) % p.length], f = (at - past)/(L[i] || 1); fn(a[0] + (b[0] - a[0])*f, a[1] + (b[1] - a[1])*f, Math.atan2(b[1] - a[1], b[0] - a[0]), k) }
}
const trace = (g, p) => { g.beginPath(); for (const [x, y] of p) g.lineTo(x, y); g.closePath() };

function board(g, w, h, st, cords) {
  const u = UI[st.id], b = u.band, line = u.line, out = rim(w, h, 1, u.corner, u.c); g.save(); g.lineJoin = 'miter'; g.lineCap = 'round';
  if (cords) for (const x of [w*.16, w*.84]) { g.strokeStyle = st.game.rope; g.lineWidth = 2.4; g.beginPath(); g.moveTo(x, -cords); g.lineTo(x, 5); g.stroke() }
  g.save(); g.translate(0, 3); trace(g, out); g.fillStyle = u.shade || 'rgba(40,20,20,.28)'; g.fill(); g.restore();
  trace(g, out); g.fillStyle = st.css.paper; g.fill();
  if (u.grain) { g.save(); trace(g, out); g.clip(); u.grain(g, w, h); g.restore() }
  if (b) {
    const mid = rim(w, h, 1 + b/2, u.corner, u.c); trace(g, mid); g.strokeStyle = u.fill; g.lineWidth = b; g.stroke();
    if (u.motif) along(mid, u.gap, (x, y, a, i) => { g.save(); g.translate(x, y); g.rotate(a); u.motif(g, i); g.restore() });
    trace(g, rim(w, h, 1 + b, u.corner, u.c)); g.strokeStyle = line; g.lineWidth = 1.5; g.stroke();
  }
  if (line) { trace(g, out); g.strokeStyle = line; g.lineWidth = 2; g.stroke() }
  if (u.over) u.over(g, w, h, cords);
  g.restore();
}

/* Signs on the power-ups, on a 24-unit grid. f fills, s strokes, d is a detail in the dark colour */
const ICON = {
  shake: [['f', 'M8 4.500h8v15H8z'], ['d', 'M8 9.500h8M8 14.500h8', 1.500], ['s', 'M4.300 7.500c-1.700 3-1.700 6 0 9M19.700 7.500c1.700 3 1.700 6 0 9', 2.300]],
  pluck: [['f', 'M12 2.200l5.400 6h-3.300v5.600H9.900V8.200H6.600z'], ['f', 'M4 13.200h3.400a4.600 4.600 0 0 0 9.200 0H20a8 8 0 0 1-16 0z']],
  ripen: [['f', 'M12 6.800a7.200 7.200 0 1 0 .01 0z'], ['f', 'M12.400 6.300c0-3 2-4.700 5.200-4.600 0 3.200-2 4.900-5.200 4.600z'], ['d', 'M12 10.600v6.800M8.600 14h6.800', 2.300]],
  star: [['f', 'M12 2.400l2.900 6.300 6.900.8-5.100 4.700 1.400 6.800-6.100-3.400L5.900 21l1.400-6.800L2.200 9.500l6.900-.8z']],
  sweep: [['s', 'M19.800 3.600l-6.600 7.600', 2.700], ['f', 'M9.600 9.400l5.400 5c-1.500 4.200-5.600 6.700-11.700 6.400.3-5.800 2.400-9.800 6.300-11.400z'], ['d', 'M10 13l-3.600 5.200M12.800 15.600l-3 3.600', 1.300]],
  undo: [['s', 'M8.500 9h6a4.900 4.900 0 0 1 0 9.800H8', 3], ['f', 'M10 3.200v11.600L3 9z']]
};
const cache = {}, path2 = d => cache[d] || (cache[d] = new Path2D(d));
function icon(g, id, size, light, dark) {
  g.save(); g.scale(size/24, size/24); g.translate(-12, -12); g.lineCap = g.lineJoin = 'round';
  g.strokeStyle = g.fillStyle = dark; for (const [k, d, w] of ICON[id]) if (k !== 'd') { g.lineWidth = (k === 's' ? w : 0) + 3; g.stroke(path2(d)) }
  for (const [k, d, w] of ICON[id]) { g.strokeStyle = k === 'd' ? dark : light; g.fillStyle = light; if (k === 'f') g.fill(path2(d)); else { g.lineWidth = w; g.stroke(path2(d)) } }
  g.restore();
}
const COLOUR = { shake: 5, pluck: 8, ripen: 2, star: 4, sweep: 0, undo: 3 }; // each piece borrows a fruit's colours
function token(g, id, x, y, r, st) { const f = st.pal[COLOUR[id]], u = UI[st.id]; g.save(); g.translate(x, y); g.lineJoin = 'round'; u.token(g, r, f); icon(g, id, r*1.22, u.light || '#ffffff', u.dark || st.css.ink); g.restore() }
const ring = (g, r, n, fn) => { for (let i = 0; i < n; i++) { const a = i/n*TAU; fn(Math.cos(a)*r, Math.sin(a)*r, a, i) } };
const lobes = (g, r, n, deep) => { g.beginPath(); for (let i = 0; i <= 96; i++) { const a = i/96*TAU, k = r*(1 - deep + deep*Math.abs(Math.cos(a*n/2))); g.lineTo(Math.cos(a)*k, Math.sin(a)*k) } g.closePath() };

/* font: lettering for numbers and titles, dy: how far the score sits down to look centred. r: corners of ordinary buttons. band, fill, line, motif, gap: the edging, matching the crate */
const UI = {
  glowgrove: { font: 'Galindo', dy: 4, r: 24, corner: 'round', c: 20, band: 9, fill: '#1b2763', line: '#86aef0', gap: 15, dark: '#1a1038', shade: 'rgba(4,6,24,.55)',
    motif(g, i) { if (i % 3 === 0) { const c = ['#ffd27a', '#ff9ad1', '#8ff0d0'][i/3 % 3]; halo(g, 0, 0, 10, c); disc(g, 0, 0, 2.7, c) } else { petal(g, -5, 0, 11, 3.2, i % 2 ? .4 : -.4); g.fillStyle = '#2f8f92'; g.fill() } },
    token(g, r, f) { halo(g, 0, 0, r*1.25, f.c, '88'); const q = g.createRadialGradient(-r*.3, -r*.4, r*.1, 0, 0, r); q.addColorStop(0, f.h); q.addColorStop(.5, f.c); q.addColorStop(1, f.a); g.beginPath(); g.arc(0, 0, r - 2, 0, TAU); fillLine(g, q, f.l, 1.8); g.save(); g.globalAlpha = .75; g.rotate(-.7); g.beginPath(); g.ellipse(0, -r*.68, r*.3, r*.12, 0, 0, TAU); g.fillStyle = '#fff'; g.fill(); g.restore() } },
  kalamkari: { font: 'Ravi Prakash', dy: 4, r: 12, corner: 'plaque', c: 16, band: 9, fill: '#2f4d78', line: '#35201a', gap: 12, light: '#fbf1d6',
    motif(g, i) { if (i % 2) flower(g, 0, 0, 4.3, 6, i % 4 === 1 ? KM.cloth : KM.mustard, KM.madder, null, 0, .4); else disc(g, 0, 0, 1.4, KM.cloth) },
    token(g, r, f) { lobes(g, r, 10, .13); fillLine(g, f.c, f.l, 1.8); ring(g, r*.76, 20, (x, y) => disc(g, x, y, 1, KM.cloth)) } },
  kagenashi: { font: 'Mochiy Pop One', r: 12, corner: 'round', c: 9, band: 7, fill: '#eeb878', line: '#8a5230',
    over(g, w, h) { for (const x of [4.6, w - 4.6]) for (const y of [4.6, h - 4.6]) disc(g, x, y, 1.5, '#8a5230') },
    token(g, r, f) { g.beginPath(); g.arc(0, 0, r - 1.5, 0, TAU); g.fillStyle = f.a; g.fill(); g.save(); g.clip(); disc(g, -1, -3, r - 2, f.c); g.restore(); g.beginPath(); g.arc(0, 0, r - 1.5, 0, TAU); g.strokeStyle = f.l; g.lineWidth = 1.8; g.stroke(); g.strokeStyle = f.h; g.lineWidth = 2.6; g.lineCap = 'round'; g.beginPath(); g.arc(0, 0, r - 5, Math.PI*1.08, Math.PI*1.3); g.stroke() } },
  kerala: { font: 'Baloo Chettan 2', r: 8, corner: 'square', c: 0, band: 9, fill: '#b5342a', line: '#2a1a17', gap: 10, light: '#fffaf0',
    motif(g, i) { disc(g, 0, 0, 3.3, '#2a1a17'); disc(g, 0, 0, 2.3, i % 3 ? '#f8ecd2' : '#e3a43a') },
    over(g, w, h) { for (const x of [5.5, w - 5.5]) for (const y of [5.5, h - 5.5]) { disc(g, x, y, 6.6, '#2a1a17'); disc(g, x, y, 5.4, '#e3a43a'); flower(g, x, y, 4.6, 6, '#f8ecd2', '#b5342a', null, 0, .4) } },
    token(g, r, f) { g.beginPath(); g.arc(0, 0, r - 1.5, 0, TAU); fillLine(g, f.a, '#2a1a17', 2); g.beginPath(); g.arc(0, 0, r*.7, 0, TAU); fillLine(g, f.c, '#2a1a17', 1.2); ring(g, r*.81, 18, (x, y) => disc(g, x, y, 1.35, '#f8ecd2')) } },
  shuimo: { font: 'Ma Shan Zheng', r: 5, corner: 'square', c: 0, band: 0, light: '#fdf8ea', shade: 'rgba(30,30,30,.2)',
    grain(g, w, h) { const R = rng(41); for (let i = 0; i < w*h/900; i++) { g.globalAlpha = .1; g.strokeStyle = '#8a7650'; g.lineWidth = .8; const x = R()*w, y = R()*h; g.beginPath(); g.moveTo(x, y); g.lineTo(x + R()*12 - 6, y + R()*4 - 2); g.stroke() } g.globalAlpha = 1 },
    over(g, w, h) { for (const y of [2, h - 3]) { brush(g, [-3, y, w/2, y + 1.5, w + 3, y], 7, '#2b2826') } brush(g, [2, 0, 3, h/2, 2, h], 2.6, '#4a4a3a'); brush(g, [w - 2, h, w - 3, h/2, w - 2, 0], 2.6, '#4a4a3a') },
    token(g, r, f) { const k = r*.86, edge = () => { g.beginPath(); g.moveTo(-k*.94, -k*.9); g.quadraticCurveTo(0, -k*1.06, k*.96, -k*.94); g.quadraticCurveTo(k*1.06, 0, k*.92, k*.95); g.quadraticCurveTo(0, k*1.04, -k*.97, k*.92); g.quadraticCurveTo(-k*1.05, 0, -k*.94, -k*.9); g.closePath() }; edge(); g.fillStyle = f.c; g.fill(); g.save(); g.clip(); g.globalAlpha = .5; disc(g, k*.5, k*.7, k*.8, f.a); g.globalAlpha = .35; disc(g, -k*.6, -k*.6, k*.6, f.h); g.restore(); edge(); g.strokeStyle = f.l; g.lineWidth = 1.4; g.stroke() } },
  gothic: { font: 'Grenze Gotisch', r: 4, corner: 'scoop', c: 13, band: 8, fill: '#a8a196', line: '#3a3742', gap: 21, light: '#fffdf2',
    motif(g, i) { if (i % 2) { g.strokeStyle = '#6d6770'; g.lineWidth = 1.3; g.beginPath(); g.moveTo(0, -4); g.lineTo(0, 4); g.stroke() } else { poly(g, [-3.6, 0, 0, -3, 3.6, 0, 0, 3]); fillLine(g, ['#b8142f', '#2e63c9', '#f2b632'][i/2 % 3], '#3a3742', 1.1) } },
    token(g, r, f) { const k = r*.54; for (const [c, e] of [[LEAD, 0], [f.a, 2.4]]) ring(g, r*.42, 4, (x, y) => disc(g, x, y, k - e, c)); disc(g, 0, 0, r*.72, LEAD); const q = g.createRadialGradient(0, 0, 1, 0, 0, r*.68); q.addColorStop(0, f.h); q.addColorStop(1, f.c); disc(g, 0, 0, r*.66, q) } },
  ndebele: { font: 'Bowlby One', dy: 3, r: 0, corner: 'step', c: 12, band: 9, fill: '#ffffff', line: '#141414', gap: 10, shade: 'rgba(0,0,0,.35)',
    motif(g, i) { poly(g, [-4.6, 4, 0, -4, 4.6, 4]); fillLine(g, NB[i % 6], '#141414', 1.2) },
    token(g, r, f) { const k = r*.88; g.beginPath(); g.rect(-k, -k, k*2, k*2); fillLine(g, f.c, '#141414', 2.6); [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([a, b], i) => { poly(g, [a*k, b*k, a*k, b*k*.42, a*k*.42, b*k]); fillLine(g, [f.a, '#ffffff'][i % 2], '#141414', 1.5) }) } },
  tenango: { font: 'Lilita One', dy: 2, r: 14, corner: 'round', c: 14, band: 9, fill: '#5a3fa6', line: '#3c2478', gap: 11, light: '#fffdf4',
    motif(g, i) { petal(g, -4.5, 0, 9, 3.6, 0); g.fillStyle = ['#ffd257', '#ff7fae', '#7fe0c0'][i % 3]; g.fill() },
    grain(g, w, h) { g.fillStyle = 'rgba(150,110,60,.09)'; for (let y = 0; y < h; y += 4) g.fillRect(0, y, w, 1); for (let x = 0; x < w; x += 4) g.fillRect(x, 0, 1, h) },
    token(g, r, f) { g.strokeStyle = f.l; g.lineWidth = 2; ring(g, r - 2, 40, (x, y, a) => { g.beginPath(); g.moveTo(x*.82, y*.82); g.lineTo(x*1.04, y*1.04); g.stroke() }); g.save(); g.beginPath(); g.arc(0, 0, r*.88, 0, TAU); g.fillStyle = f.c; g.fill(); g.clip(); satin(g, -.5, f.c, f.a2, 3, r); g.restore(); g.setLineDash([3, 2.4]); g.strokeStyle = f.a; g.lineWidth = 1.6; g.beginPath(); g.arc(0, 0, r*.76, 0, TAU); g.stroke(); g.setLineDash([]) } }
};
