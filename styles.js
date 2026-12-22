// Fruit Crate art styles. The first is the game's own; the rest are each an homage to a real tradition: its palette, line and ornament.
// Fruit is drawn at radius 100 around 0,0. `f` holds that fruit's colours: c fill, l line, a accent, h light.
const TAU = Math.PI*2;
let K = {}; // colours of stems and leaves in the style being drawn
function shape(g, pts) { g.beginPath(); g.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 6) g.bezierCurveTo(pts[i], pts[i+1], pts[i+2], pts[i+3], pts[i+4], pts[i+5]); g.closePath() }
function fillLine(g, fill, line, lw) { g.fillStyle = fill; g.fill(); g.strokeStyle = line; g.lineWidth = lw; g.stroke() }
function curve(g, p, col, lw) { g.beginPath(); g.moveTo(p[0], p[1]); g.quadraticCurveTo(p[2], p[3], p[4], p[5]); g.strokeStyle = col; g.lineWidth = lw; g.stroke() }
function twig(g, p, lw, w) { curve(g, p, K.twigL, w + lw * 1.6); curve(g, p, K.twig, w) }
function leaf(g, x, y, len, ang, lw) {
  g.save(); g.translate(x, y); g.rotate(ang);
  g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(len*.2, -len*.36, len*.7, -len*.34, len, 0); g.bezierCurveTo(len*.65, len*.2, len*.25, len*.22, 0, 0); g.closePath();
  fillLine(g, K.leaf, K.leafL, lw); curve(g, [len*.08, 0, len*.45, -len*.1, len*.78, -len*.02], K.leafL, lw*.6); g.restore();
}
const round = g => { g.beginPath(); g.arc(0, 0, 100, 0, TAU) };
const PATH = [
  round,
  g => shape(g, [0,-86, 34,-112, 104,-88, 100,2, 98,64, 48,100, 0,100, -48,100, -98,64, -100,2, -104,-88, -34,-112, 0,-86]),
  g => shape(g, [0,-108, 14,-100, 26,-99, 40,-94, 82,-78, 102,-38, 100,4, 98,62, 54,101, 0,101, -54,101, -98,62, -100,4, -102,-38, -82,-78, -40,-94, -26,-99, -14,-100, 0,-108]),
  g => shape(g, [-6,-90, 28,-110, 104,-84, 101,4, 99,64, 50,101, 0,101, -52,101, -101,60, -101,0, -101,-72, -42,-110, -6,-90]),
  g => shape(g, [-110,0, -103,-10, -98,-22, -90,-42, -70,-84, -34,-99, 0,-99, 34,-99, 70,-84, 90,-42, 98,-22, 103,-10, 110,0, 103,10, 98,22, 90,42, 70,84, 34,99, 0,99, -34,99, -70,84, -90,42, -98,22, -103,10, -110,0]),
  round,
  g => shape(g, [12,-100, 68,-100, 103,-48, 100,8, 97,66, 48,102, -4,100, -60,98, -104,52, -99,-6, -94,-64, -46,-100, 12,-100]),
  round, round,
  g => { g.beginPath(); g.ellipse(0, 0, 101.5, 98.5, 0, 0, TAU) },
  g => { const v = i => { const a = (i*36 - 90)*Math.PI/180, d = i % 2 ? 66 : 128; return [Math.cos(a)*d, Math.sin(a)*d] }; g.beginPath(); for (let i = 0; i <= 10; i++) { const [x, y] = v(i), [p, q] = v(i + 1); if (i) g.quadraticCurveTo(x, y, (x + p)/2, (y + q)/2); else g.moveTo((x + p)/2, (y + q)/2) } g.closePath() } // star fruit
];
const UNDER = {
  8(g, lw, f) { // leafy scales around the rim, sweeping upward
    for (const [a, len, w] of [[-90,46,17],[-68,40,16],[-112,40,16],[-40,28,15],[-140,28,15],[-10,22,14],[190,22,14],[22,18,13],[158,18,13],[56,14,12],[124,14,12]]) {
      const t = a * Math.PI / 180, lean = a < -90 || a > 90 ? 1 : a === -90 ? 0 : -1;
      g.save(); g.rotate(t); g.beginPath(); g.moveTo(84, -w); g.quadraticCurveTo(100 + len*.5, -w*.8 + lean*4, 100 + len, lean*8); g.quadraticCurveTo(100 + len*.4, w + lean*3, 84, w); g.closePath();
      fillLine(g, f.c, f.l, lw); g.clip(); g.beginPath(); g.arc(104 + len, lean*8, len*.62 + 5, 0, TAU); g.fillStyle = K.tip; g.fill(); g.restore();
    }
  }
};
const DETAIL = { // clipped to the fruit
  10(g, lw, f) { for (let i = 0; i < 5; i++) { const a = (i*72 - 90)*Math.PI/180; curve(g, [Math.cos(a)*62, Math.sin(a)*62, Math.cos(a)*76, Math.sin(a)*76, Math.cos(a)*92, Math.sin(a)*92], f.h, lw*1.5) } },
  2(g, lw, f) { g.fillStyle = f.h; for (const [x, y] of [[-62,34],[-40,66],[52,60],[70,22],[58,-48],[-2,80],[22,-74]]) { g.beginPath(); g.ellipse(x, y, 4, 3, 0, 0, TAU); g.fill() } },
  3(g, lw, f) { curve(g, [-6,-90, 58,-66, 74,4], f.a, lw*1.3) },
  4(g, lw, f) { g.fillStyle = f.a; for (const [x, y] of [[-70,28],[-46,60],[-8,76],[44,64],[72,26],[62,-36],[24,-72]]) { g.beginPath(); g.arc(x, y, 3, 0, TAU); g.fill() } },
  5(g, lw, f) { g.fillStyle = f.a; for (const [x, y] of [[-72,34],[-50,62],[-18,80],[26,78],[58,56],[78,20],[70,-30],[46,-66],[-20,-76],[-82,-8]]) { g.beginPath(); g.arc(x, y, 3.2, 0, TAU); g.fill() } },
  6(g, lw, f) { g.fillStyle = f.a; shape(g, [0,-130, 10,-80, 40,-62, 66,-40, 84,-22, 90,2, 130,20, 150,-60, 90,-140, 0,-130]); g.fill(); g.fillStyle = '#a7d65a'; shape(g, [-130,30, -96,34, -76,54, -58,74, -44,90, -40,104, -44,130, -110,130, -140,90, -130,30]); g.fill() },
  7(g, lw, f) { // husk fibres along the lower rim
    for (const a of [-4,10,24,38,52,66,80,94,108,122,136,150,164,178]) { const t = a*Math.PI/180, r1 = 92, r2 = a % 4 ? 72 : 64; curve(g, [Math.cos(t)*r1, Math.sin(t)*r1, Math.cos(t+.1)*82, Math.sin(t+.1)*82, Math.cos(t+.06)*r2, Math.sin(t+.06)*r2], f.a, lw*1.2) }
  },
  8(g, lw, f) { for (const [x, y, s] of [[0,-76,1],[-58,-54,1],[58,-54,1],[-78,22,1],[78,22,1],[-44,70,1],[44,70,1],[0,84,1]]) { curve(g, [x-11, y-5, x, y+13*s, x+11, y-5], f.a, lw*1.4) } },
  9(g, lw, f) { g.strokeStyle = f.a; g.lineWidth = lw*1.3; for (const k of [36, 74]) { g.beginPath(); g.ellipse(0, 0, k, 102, 0, 0, TAU); g.stroke() } }
};
const OVER = {
  0(g, lw, f) { shape(g, [-30,-76, -32,-86, -30,-96, -28,-106, -20,-102, -14,-98, -11,-92, -8,-98, -4,-106, 0,-112, 4,-106, 8,-98, 11,-92, 14,-98, 20,-102, 28,-106, 30,-96, 32,-86, 30,-76, 14,-64, -14,-64, -30,-76]); fillLine(g, f.a, f.l, lw) },
  1(g, lw) { twig(g, [0,-84, 4,-142, 44,-174], lw, 7); leaf(g, 42, -172, 70, .25, lw) },
  2(g, lw, f) { g.beginPath(); g.ellipse(0, -100, 13, 7, 0, 0, TAU); fillLine(g, f.a, f.l, lw*.8) },
  3(g, lw) { twig(g, [-6,-88, -4,-108, 8,-122], lw, 7) },
  5(g, lw) { leaf(g, 4, -96, 62, -.42, lw); g.beginPath(); for (let i = 0; i < 10; i++) { const a = i*Math.PI/5 - .3, d = i % 2 ? 6 : 14; g.lineTo(Math.cos(a)*d, -94 + Math.sin(a)*d*.62) } g.closePath(); fillLine(g, K.leaf, K.leafL, lw*.7) },
  6(g, lw) { twig(g, [14,-96, 12,-110, 4,-122], lw, 8); leaf(g, 8, -116, 66, -.2, lw) },
  7(g, lw, f) { // opened for drinking, with a straw
    g.beginPath(); g.moveTo(16, -84); g.lineTo(38, -140); g.strokeStyle = K.strawL; g.lineWidth = 13 + lw*1.4; g.lineCap = 'butt'; g.stroke(); g.strokeStyle = K.straw; g.lineWidth = 13; g.stroke();
    g.setLineDash([9, 9]); g.strokeStyle = K.flesh; g.stroke(); g.setLineDash([]); g.lineCap = 'round';
    g.beginPath(); g.ellipse(0, -80, 58, 17, 0, 0, TAU); fillLine(g, K.flesh, f.l, lw);
    g.beginPath(); g.ellipse(0, -77, 42, 10, 0, 0, TAU); g.fillStyle = K.water; g.fill();
    g.beginPath(); g.moveTo(16, -80); g.lineTo(22, -96); g.strokeStyle = K.straw; g.lineWidth = 13; g.lineCap = 'butt'; g.stroke(); g.lineCap = 'round' },
  9(g, lw) { shape(g, [-14,-94, -10,-108, -12,-118, -20,-130, -8,-136, 6,-136, 12,-132, 8,-118, 12,-107, 18,-94, 8,-88, -6,-88, -14,-94]); fillLine(g, K.stem, K.stemL, lw);
    g.beginPath(); g.moveTo(14, -98); g.bezierCurveTo(44, -126, 66, -112, 54, -100); g.bezierCurveTo(44, -92, 38, -110, 56, -116); g.strokeStyle = K.stemL; g.lineWidth = lw*1.1; g.stroke(); leaf(g, -10, -96, 52, Math.PI + .35, lw) }
};
// mood: 0 calm, 1 worried, 2 joyful. lx, ly: where the eyes look, -1..1
function animeFace(g, t, f, r, mood, blink, lx, ly) {
  const small = r < 26, lw = small ? 8 : 5.5, dark = '#33202c', ex = 30, ey = 2 + ly*4;
  g.lineCap = g.lineJoin = 'round';
  const line = (pts, w) => { g.beginPath(); g.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 4) g.quadraticCurveTo(pts[i], pts[i+1], pts[i+2], pts[i+3]); g.strokeStyle = dark; g.lineWidth = w || lw; g.stroke() };
  const open = (w, h) => { g.beginPath(); g.moveTo(-w, 24); g.quadraticCurveTo(0, 28, w, 24); g.bezierCurveTo(w*.9, 24 + h, -w*.9, 24 + h, -w, 24); g.closePath(); g.fillStyle = '#7c1f36'; g.fill(); g.strokeStyle = dark; g.lineWidth = lw*1.5; g.stroke(); g.save(); g.clip(); g.beginPath(); g.ellipse(0, 26 + h*.75, w*.6, h*.4, 0, 0, TAU); g.fillStyle = '#ff8d95'; g.fill(); g.restore() };
  // blush: two flat pen strokes on each cheek
  g.strokeStyle = t === 1 || t === 8 ? '#a81f45' : '#f2607a'; g.lineWidth = lw*.75;
  for (const s of [-1, 1]) for (const k of small ? [0] : [-5, 5]) { g.beginPath(); g.moveTo(s*54 + k + 3, 20); g.lineTo(s*54 + k - 3, 29); g.stroke() }

  const cool7 = t === 7 && mood !== 2;
  for (const s of [-1, 1]) {
    const x = s*ex + lx*5;
    if (mood === 2) { line([x - 11, ey + 4, x, ey - 14, x + 11, ey + 4]); continue }
    if (cool7 && mood === 0) continue;
    if (blink || (t === 9 && mood === 0)) { line([x - 11, ey, x, ey + 10, x + 11, ey]); continue }
    const rx = mood === 1 ? 9 : 10.5, ry = mood === 1 ? 12 : 14.5;
    const lid = t === 6 && mood === 0; if (lid) { g.save(); g.beginPath(); g.rect(x - 16, ey - 6, 32, 30); g.clip() } // mango is half-lidded
    g.beginPath(); g.ellipse(x, ey, rx, ry, 0, 0, TAU); g.fillStyle = dark; g.fill();
    if (!small) { g.beginPath(); g.ellipse(x, ey + 7, rx*.58, ry*.32, 0, 0, TAU); g.fillStyle = f.a; g.fill() }
    g.beginPath(); g.arc(x - 3.5, ey - (lid ? 1 : 5.5), small ? 4.5 : 3.8, 0, TAU); g.fillStyle = '#fff'; g.fill();
    if (lid) { g.restore(); line([x - 13, ey - 6, x, ey - 8, x + 13, ey - 6]) }
    if (mood === 0) {
      if (t === 3) { line([x + s*8, ey - 9, x + s*14, ey - 11, x + s*17, ey - 16], lw*.8) }                       // lashes
      if (t === 4 || t === 8) line([x - s*12, ey - 18, x, ey - 23, x + s*12, ey - 26]);                             // bold brows
    }
  }
  if (cool7) { // coconut wears shades, and drops them when worried
    const y = mood === 1 ? 26 : 0; g.fillStyle = dark; g.strokeStyle = dark; g.lineWidth = 6;
    g.beginPath(); g.moveTo(-60, y - 10); g.lineTo(60, y - 10); g.stroke();
    for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s*8, y - 11); g.lineTo(s*56, y - 11); g.quadraticCurveTo(s*56, y + 17, s*32, y + 17); g.quadraticCurveTo(s*11, y + 17, s*8, y - 11); g.closePath(); g.fill(); g.beginPath(); g.moveTo(s*32 - 10, y + 6); g.lineTo(s*32 + 2, y - 6); g.strokeStyle = '#8fd3ea'; g.lineWidth = 5; g.stroke(); g.strokeStyle = dark; g.lineWidth = 6 }
  }
  if (mood === 2) open(17, 26);
  else if (mood === 1) {
    if (!cool7) line([-14, 32, -7, 24, 0, 31, 7, 38, 14, 30]); else line([-9, 56, 0, 50, 9, 56]);
    g.beginPath(); g.moveTo(70, -52); g.quadraticCurveTo(86, -28, 71, -24); g.quadraticCurveTo(56, -28, 70, -52); fillLine(g, '#a5dcf5', '#3a7fa8', lw*.6);
  }
  else if (t === 0) line([-7, 25, 0, 32, 7, 25]);
  else if (t === 1 || t === 5) open(13, 17);
  else if (t === 2) line([-14, 28, -7, 21, 0, 28, 7, 35, 14, 28]);
  else if (t === 4) line([-9, 24, 6, 24, 0, 30, 8, 32, -7, 38]);
  else if (t === 6) line([-10, 30, 6, 34, 16, 23]);
  else if (t === 7) line([-10, 36, 4, 43, 14, 33]);
  else if (t === 8) { line([-16, 25, 0, 38, 16, 25]); g.beginPath(); g.moveTo(5, 31); g.lineTo(9, 41); g.lineTo(13, 28); g.closePath(); g.fillStyle = '#fff'; g.fill(); g.strokeStyle = dark; g.lineWidth = 2.5; g.stroke() }
  else if (t === 9) line([-22, 24, 0, 44, 22, 24]);
  else line([-12, 25, -6, 33, 0, 26, 6, 33, 12, 25]);
}
const TIMES = {
  morning: {sky:['#7fc3ea','#a5d7ef','#cfe9ea','#fdebc8'], cloud:'#fffdf6', cloud2:'#ffe3cd', far:'#a3c9cf', hill:'#8ec58d', near:'#69ad70', tree:'#4c9560', line:'#5b7f86', veil:'rgba(255,251,240,.74)'},
  day:     {sky:['#2f8ee0','#4ba3ea','#78bff2','#b0def8'], cloud:'#ffffff', cloud2:'#d3eaf8', far:'#86bccb', hill:'#76bd72', near:'#4fa35e', tree:'#378750', line:'#3d5f7d', veil:'rgba(255,251,240,.74)'},
  evening: {sky:['#6a559f','#b8639a','#f28870','#ffc57d'], cloud:'#ffdcb8', cloud2:'#f0997f', far:'#93608f', hill:'#77527f', near:'#5d4270', tree:'#4b365f', line:'#4a2f56', veil:'rgba(255,243,226,.77)'},
  night:   {sky:['#18214f','#212f66','#30457f','#4a659c'], cloud:'#7189bd', cloud2:'#51699f', far:'#33477c', hill:'#283b6b', near:'#20305a', tree:'#19264b', line:'#131c3c', veil:'rgba(228,233,250,.80)'}
};
function timeName() { const h = new Date().getHours(); return h < 5 || h >= 19 ? 'night' : h < 9 ? 'morning' : h < 16 ? 'day' : 'evening' }
let tod = TIMES[timeName()], todName = timeName();
function cloud(g, x, y, s, puffs) {
  for (const pass of [0, 1]) { g.fillStyle = pass ? tod.cloud : tod.cloud2; g.beginPath(); for (const [px, py, pr] of puffs) { const cx0 = x + px*s - (pass ? s*.05 : 0), cy0 = y + py*s - (pass ? s*.08 : 0), r = pr*s*(pass ? .93 : 1); g.moveTo(cx0 + r, cy0); g.arc(cx0, cy0, r, 0, TAU) } g.fill() }
}
const TOWER = [[0,0,.42],[.45,-.05,.36],[-.45,.02,.34],[.85,.08,.26],[-.85,.12,.24],[.12,-.42,.38],[-.3,-.36,.3],[.45,-.42,.28],[.05,-.85,.32],[.34,-.8,.22],[-.24,-.78,.22],[.12,-1.18,.22]];
const PUFF = [[0,0,.3],[.36,.05,.24],[-.36,.06,.22],[.12,-.2,.24],[.66,.12,.15]];
function countryside(g, w, h, top, table) {
  todName = timeName(); tod = TIMES[todName];
  const hz = table*.74, u = Math.max(w, 420);
  // sky in flat bands with a soft wavy edge
  g.fillStyle = tod.sky[0]; g.fillRect(0, 0, w, h);
  tod.sky.slice(1).forEach((c, i) => { const y = hz*[.2, .46, .72][i]; g.fillStyle = c; g.beginPath(); g.moveTo(0, h); g.lineTo(0, y); g.bezierCurveTo(w*.3, y - 14, w*.6, y + 16, w, y - 4); g.lineTo(w, h); g.fill() });
  if (todName === 'night') { g.fillStyle = '#f4f1d6'; for (let i = 0; i < 70; i++) { const x = (i*137.5) % w, y = (i*i*7.3 + i*41) % (hz*.75), s = i % 9 ? 1.1 : 2; g.beginPath(); g.arc(x, y, s, 0, TAU); g.fill() } g.beginPath(); g.arc(w*.2, hz*.33, 30, 0, TAU); g.fill() }
  if (todName === 'evening') { g.fillStyle = '#fff0c4'; g.beginPath(); g.arc(w*.3, hz*.82, 38, 0, TAU); g.fill() }
  cloud(g, w*.74, hz*.86, u*.36, TOWER); cloud(g, w*.14, hz*.62, u*.2, PUFF); cloud(g, w*.42, hz*.2, u*.16, PUFF);
  // hills
  const hill = (y, amp, c, ph) => { g.fillStyle = c; g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w + 12; x += 12) g.lineTo(x, y - Math.sin(x/u*4.2 + ph)*amp - Math.sin(x/u*9 + ph*2)*amp*.3); g.lineTo(w, h); g.fill() };
  hill(hz, 26, tod.far, .6); hill(hz + 34, 18, tod.hill, 2.4);
  // orchard rows
  for (let row = 0; row < 3; row++) { const y = hz + 48 + row*26, s = 11 + row*6; for (let x = -10 + row*9; x < w + 30; x += s*2.7) { g.fillStyle = tod.tree; g.beginPath(); g.arc(x, y, s, 0, TAU); g.arc(x + s*.8, y + s*.3, s*.8, 0, TAU); g.fill(); g.fillStyle = todName === 'night' ? '#6a6a9a' : '#ff9d3b'; for (const [dx, dy] of [[-.4,-.1],[.3,-.4],[.7,.3]]) { g.beginPath(); g.arc(x + dx*s, y + dy*s, s*.13, 0, TAU); g.fill() } } }
  hill(hz + 128, 10, tod.near, 4);
  // power lines, the classic anime summer
  g.strokeStyle = g.fillStyle = tod.line; g.lineWidth = 1.4; const px = w*.9;
  for (const k of [0, 13, 34]) { const y = hz*.3 + k; g.beginPath(); g.moveTo(px, y); g.quadraticCurveTo(w*.42, y + 58, -20, y - 34); g.moveTo(px, y); g.quadraticCurveTo(w*.97, y + 10, w + 30, y - 4); g.stroke() }
  g.fillRect(px - 3, hz*.27, 6, hz); g.fillRect(px - 19, hz*.3 - 2, 38, 4); g.fillRect(px - 15, hz*.3 + 32, 30, 4);
  // market table
  g.fillStyle = '#e0a566'; g.fillRect(0, table, w, h - table); g.strokeStyle = '#8a5230'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, table); g.lineTo(w, table); g.stroke();
  g.lineWidth = 1.2; for (let y = table + 24; y < h; y += 24) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke() }
  // striped market awning
  for (let i = 0; i*30 < w; i++) { g.beginPath(); g.moveTo(i*30, 0); g.lineTo(i*30, top); g.arc(i*30 + 15, top, 15, Math.PI, 0, true); g.lineTo(i*30 + 30, 0); fillLine(g, i % 2 ? '#fffaf0' : '#ff7a66', '#4a2b3a', 1.4) }
}

/* ============================== tools shared by the other styles ============================== */
const rng = n => () => (n = (n*16807) % 2147483647)/2147483647;
const DEG = Math.PI/180;
const disc = (g, x, y, r, c) => { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fillStyle = c; g.fill() };
const poly = (g, p) => { g.beginPath(); for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i+1]); g.closePath() };
const inside = (g, t, fn) => { g.save(); PATH[t](g); g.clip(); fn(); g.restore() };
const outline = (g, t, c, lw) => { PATH[t](g); g.strokeStyle = c; g.lineWidth = lw; g.stroke() };
function petal(g, x, y, len, wid, ang) { g.save(); g.translate(x, y); g.rotate(ang); g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(len*.2, -wid, len*.7, -wid*.9, len, 0); g.bezierCurveTo(len*.7, wid*.9, len*.2, wid, 0, 0); g.closePath(); g.restore() }
function flower(g, x, y, r, n, c, mid, line, lw, wid) { for (let i = 0; i < n; i++) { petal(g, x, y, r, r*(wid || .32), i/n*TAU); line ? fillLine(g, c, line, lw) : (g.fillStyle = c, g.fill()) } g.beginPath(); g.arc(x, y, r*.24, 0, TAU); line ? fillLine(g, mid, line, lw) : (g.fillStyle = mid, g.fill()) }
function lotus(g, x, y, s, c, c2, line, lw) {
  for (const [a, l] of [[-82,.85],[82,.85],[-58,1],[58,1]]) { petal(g, x, y, s*l, s*.24, (a - 90)*DEG); fillLine(g, c2, line, lw) }
  for (const [a, l] of [[-32,1.08],[32,1.08],[0,1.15]]) { petal(g, x, y, s*l, s*.28, (a - 90)*DEG); fillLine(g, c, line, lw) }
}
function scroll(g, x, y, r, dir, c, lw) { g.beginPath(); for (let i = 0; i <= 40; i++) { const a = i/40*TAU*1.4, k = r*(1 - i/46); g.lineTo(x + Math.cos(a)*k*dir, y + Math.sin(a)*k) } g.strokeStyle = c; g.lineWidth = lw; g.stroke() }
// the three sides of the crate as rectangles, for styles that decorate them
function sides(W, H, T) { return [[0, 0, T, H + T, true], [W + T, 0, T, H + T, true], [0, H, W + 2*T, T, false]] }
function framed(fill, line, deco) { return (g, W, H, T) => { for (const [x, y, w, h, up] of sides(W, H, T)) { g.beginPath(); g.rect(x, y, w, h); g.fillStyle = fill; g.fill(); g.save(); g.clip(); const n = Math.round((up ? h : w)/T); for (let i = 0; i < n; i++) deco(g, up ? x : x + i*w/n, up ? y + i*h/n : y, up ? w : w/n, up ? h/n : h, i, up); g.restore(); g.strokeStyle = line; g.lineWidth = 2; g.strokeRect(x + 1, y + 1, w - 2, h - 2) } } }

// One set of expressions for the other styles; `o` says how eyes, brows and lips are drawn.
function styledFace(o) {
  return (g, t, f, r, mood, blink, lx, ly) => {
    const small = r < 26, lw = (small ? 8 : 5)*(o.lw || 1), ex = o.ex || 30, ey = 0; g.lineCap = o.cap || 'round'; g.lineJoin = 'round';
    const line = (p, w, c) => { g.beginPath(); g.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 4) g.quadraticCurveTo(p[i], p[i+1], p[i+2], p[i+3]); g.strokeStyle = c || o.dark; g.lineWidth = w || lw; g.stroke() };
    if (o.blush && !small) for (const s of [-1, 1]) o.blush(g, s*52, 26, s, f);
    for (const s of [-1, 1]) {
      const x = s*ex;
      if (o.brow && !small) line(mood === 1 ? [x - s*15, ey - 29, x, ey - 32, x + s*17, ey - 20] : [x - s*15, ey - 20, x + s*3, ey - 36, x + s*21, ey - 20], lw*o.brow);
      if (mood === 2) line([x - 13, ey + 5, x, ey - 16, x + 13, ey + 5]);
      else if (blink) line([x - 13, ey, x, ey + 10, x + 13, ey]);
      else o.eye(g, x + lx*2, ey + ly*2, s, mood === 1, lx, ly, lw, f, small);
    }
    if (mood === 2) { g.beginPath(); g.moveTo(-19, 24); g.quadraticCurveTo(0, 30, 19, 24); g.bezierCurveTo(16, 54, -16, 54, -19, 24); g.closePath(); fillLine(g, o.mouth || '#7c1f36', o.dark, lw*.9); g.save(); g.clip(); disc(g, 0, 52, 13, o.lip || '#ff8d95'); g.restore() }
    else if (mood === 1) { line([-14, 34, -7, 26, 0, 33, 7, 40, 14, 32]); g.beginPath(); g.moveTo(70, -52); g.quadraticCurveTo(87, -27, 71, -23); g.quadraticCurveTo(55, -27, 70, -52); fillLine(g, o.tear || '#a5dcf5', o.dark, lw*.5) }
    else if (o.lips && !small) { g.beginPath(); g.moveTo(-22, 27); g.quadraticCurveTo(-8, 22, 0, 26); g.quadraticCurveTo(8, 22, 22, 27); g.quadraticCurveTo(0, 46, -22, 27); g.closePath(); fillLine(g, o.lip, o.dark, lw*.55); line([-20, 28, 0, 34, 20, 28], lw*.45) }
    else if (o.smile) o.smile(g, t, line, lw, f);
    else line([[-13, 26, 0, 38, 13, 26], [-9, 27, 0, 35, 9, 27], [-12, 25, -6, 33, 0, 26, 6, 33, 12, 25], [-10, 30, 6, 35, 15, 24]][t % 4]);
  };
}
const almond = (g, x, y, s, k) => { g.beginPath(); g.moveTo(x - s*15*k, y + 3); g.quadraticCurveTo(x - s*2, y - 19*k, x + s*22*k, y - 4); g.quadraticCurveTo(x + s*2, y + 17*k, x - s*15*k, y + 3); g.closePath() };
const stems = (g, t, lw, f) => { if (OVER[t]) OVER[t](g, lw, f) };
const scales = (g, t, lw, f) => { if (UNDER[t]) UNDER[t](g, lw, f) };

/* ============================== Glowgrove ==============================
   Fruit Crate's own look: a garden at midnight, where fruit is lit from inside and you can see its flesh. */
const NIGHT = '#0a0f2c', halo = (g, x, y, r, c, a) => { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, c + (a || 'cc')); q.addColorStop(1, c + '00'); g.fillStyle = q; g.fillRect(x - r, y - r, 2*r, 2*r) };
function glowBody(g, t, lw, f, r) {
  const ha = g.createRadialGradient(0, 0, 84, 0, 0, 126); ha.addColorStop(0, f.c + '88'); ha.addColorStop(1, f.c + '00'); g.fillStyle = ha; g.fillRect(-126, -126, 252, 252);
  scales(g, t, lw*.7, { ...f, c: f.a }); const q = g.createRadialGradient(0, 8, 6, 0, 0, 108); q.addColorStop(0, f.h); q.addColorStop(.48, f.c); q.addColorStop(1, f.a); PATH[t](g); g.fillStyle = q; g.fill();
  inside(g, t, () => {
    const seg = { 2: 8, 4: 10, 5: 10 }[t], R = rng(t*31 + 7);
    if (seg) for (let i = 0; i < seg; i++) { petal(g, 0, 0, 87, seg > 8 ? 29 : 36, (i + .5)/seg*TAU); g.globalAlpha = .34; g.fillStyle = f.h; g.fill(); g.globalAlpha = .55; g.strokeStyle = f.l; g.lineWidth = 2; g.stroke() }
    g.globalAlpha = .6; if (t === 1 || t === 3) for (const s of [-1, 1]) for (const k of [34, 70, 98]) curve(g, [0, -88, s*k*1.25, -30, s*k*.62, 92], f.h, lw*.55);
    if (t === 6) { DETAIL[6](g, lw, f); for (const k of [-60, -30, 30, 60]) curve(g, [k*.4, -92, k*1.5, 0, k*.4, 94], f.h, lw*.8) }
    if (t === 7) DETAIL[7](g, lw, { ...f, a: f.h });
    if (t === 8) { g.globalAlpha = .85; for (let i = 0; i < 46; i++) { const a = i*2.4, d = 52 + (i*17 % 42); g.save(); g.translate(Math.cos(a)*d, Math.sin(a)*d); g.rotate(a); g.beginPath(); g.ellipse(0, 0, 4, 2.4, 0, 0, TAU); g.fillStyle = '#4a0f5c'; g.fill(); g.restore() } }
    if (t === 9) { g.globalAlpha = .8; DETAIL[9](g, lw*1.3, f); g.globalAlpha = .45; g.strokeStyle = f.h; g.lineWidth = 5; for (const k of [55, 90]) { g.beginPath(); g.ellipse(0, 0, k, 102, 0, 0, TAU); g.stroke() } }
    if (t === 10) DETAIL[10](g, lw, f);
    g.globalAlpha = 1; halo(g, 0, 10, 70, f.h, 'f0');
    if (r > 30) for (let i = 0; i < 9; i++) { const a = R()*TAU, d = 62 + R()*26; g.globalAlpha = .5; disc(g, Math.cos(a)*d, Math.sin(a)*d, 1.6 + R()*2.6, '#ffffff') } // motes drifting in the juice
    g.globalAlpha = .3; PATH[t](g); g.strokeStyle = f.l; g.lineWidth = 20; g.stroke(); g.globalAlpha = .6; g.lineWidth = 6; g.beginPath(); g.arc(0, 0, 87, .2*Math.PI, .62*Math.PI); g.stroke();
    g.globalAlpha = .85; g.save(); g.translate(-46, -58); g.rotate(-.75); g.beginPath(); g.ellipse(0, 0, 20, 8, 0, 0, TAU); g.fillStyle = '#ffffff'; g.fill(); g.restore(); disc(g, -70, -32, 4.5, '#ffffff'); g.globalAlpha = 1;
  });
  outline(g, t, f.l, lw*.8); stems(g, t, lw*.8, { ...f, c: f.a });
}
function mushroom(g, x, y, s, c, c2) {
  halo(g, x, y - s*1.1, s*2.2, c, '66'); g.beginPath(); g.moveTo(x - s*.2, y - s); g.quadraticCurveTo(x - s*.12, y - s*.4, x - s*.28, y); g.lineTo(x + s*.28, y); g.quadraticCurveTo(x + s*.12, y - s*.4, x + s*.2, y - s); g.closePath(); g.fillStyle = '#b9cdf5'; g.fill();
  const q = g.createLinearGradient(0, y - s*1.8, 0, y - s*.8); q.addColorStop(0, c2); q.addColorStop(1, c); g.beginPath(); g.moveTo(x - s*.85, y - s*.92); g.bezierCurveTo(x - s*.8, y - s*2, x + s*.8, y - s*2, x + s*.85, y - s*.92); g.quadraticCurveTo(x, y - s*.72, x - s*.85, y - s*.92); g.closePath(); g.fillStyle = q; g.fill();
  g.globalAlpha = .75; for (const [dx, dy, r] of [[-.4, -1.2, .09], [0, -1.45, .12], [.38, -1.18, .1], [.05, -1.08, .07]]) disc(g, x + dx*s, y + dy*s, r*s, '#ffffff'); g.globalAlpha = 1;
}
function frond(g, x, y, len, lean, c, tip) { // a fern whose leaf tips glow
  const n = 11, at = k => [x + lean*k*k, y - len*k]; g.beginPath(); for (let i = 0; i <= 12; i++) g.lineTo(...at(i/12)); g.strokeStyle = c; g.lineWidth = 3.4; g.stroke();
  for (let i = 1; i <= n; i++) { const k = i/n, [px, py] = at(k), l = len*.36*(1.05 - k); for (const s of [-1, 1]) { const a = -Math.PI/2 + s*(1.15 - k*.4) + lean/len*k; petal(g, px, py, l, l*.17, a); g.fillStyle = c; g.fill(); disc(g, px + Math.cos(a)*l, py + Math.sin(a)*l, 1.8, tip) } }
}
function glowScene(g, w, h, top, table) {
  const sky = g.createLinearGradient(0, 0, 0, table); [['#0a0e33', 0], ['#17215e', .38], ['#23407f', .68], ['#2a7488', 1]].forEach(([c, p]) => sky.addColorStop(p, c)); g.fillStyle = sky; g.fillRect(0, 0, w, h); const R = rng(17);
  for (let i = 0; i < w/6; i++) { g.globalAlpha = .35 + R()*.6; disc(g, R()*w, R()*table*.55, .7 + R()*1.1, '#dfe9ff') } g.globalAlpha = 1;
  const mx = w*.76, my = top + 112; halo(g, mx, my, 150, '#bcd6ff', '77'); disc(g, mx, my, 42, '#f3f0dc'); for (const [x, y, r] of [[-14, -8, 9], [12, 10, 12], [14, -18, 5], [-8, 20, 5]]) disc(g, mx + x, my + y, r, '#dfdcc8');
  // round treetops, darker as they come closer
  [['#2a5a86', .62, 46], ['#1f4470', .74, 58], ['#163057', .87, 66]].forEach(([c, k, s], row) => { g.fillStyle = c; g.beginPath(); for (let x = -s + row*23; x < w + s; x += s*1.05) { const y = table*k - R()*34, q = s*(.75 + R()*.4); g.moveTo(x + q, y); g.arc(x, y, q, 0, TAU) } g.fill(); g.fillRect(0, table*k, w, h); for (let x = R()*30; x < w; x += 34 + R()*40) { const y = table*k + R()*30, col = ['#ff9ad1', '#ffd27a', '#8ff0d0'][R()*3 | 0]; halo(g, x, y, 9, col); disc(g, x, y, 2.6, col) } });
  const e = Math.min(w*.3, 150); for (const [x, len, lean] of [[e*.1, 190, 60], [e*.45, 140, -34], [w - e*.1, 210, -64], [w - e*.5, 130, 30], [w*.5, 96, 20]]) frond(g, x, table + 6, len, lean, '#1f7a7a', '#a8ffe0');
  for (const [x, s, c, c2] of [[e*.32, 42, '#ff7fc0', '#7a3fd0'], [e*.78, 26, '#ffb46a', '#e0457a'], [w - e*.35, 48, '#6fe8e0', '#2f6fe0'], [w - e*.85, 28, '#ff7fc0', '#7a3fd0'], [w*.42, 20, '#6fe8e0', '#2f6fe0'], [w*.6, 24, '#ffb46a', '#e0457a']]) mushroom(g, x, table + 4, s, c, c2);
  // hanging vines with seed lanterns
  for (let i = 0, n = Math.ceil(w/34); i <= n; i++) { const x = i*w/n, L = top + 14 + (i*47 % 5)*15, c = ['#ffd27a', '#ff9ad1', '#8ff0d0', '#a9c4ff'][i % 4]; curve(g, [x, 0, x + (i % 2 ? 7 : -7), L*.5, x, L], '#2b8a7a', 2); for (let y = 12; y < L - 8; y += 14) { petal(g, x, y, 10, 3.4, y % 28 ? .5 : 2.6); g.fillStyle = '#39a58c'; g.fill() } halo(g, x, L + 5, 20, c); disc(g, x, L + 5, 5.5, c); disc(g, x - 1.5, L + 3.5, 1.8, '#ffffff') }
  for (let i = 0; i < w/13; i++) { const x = R()*w, y = top + 90 + R()*(table - top - 100), s = 5 + R()*8; halo(g, x, y, s, '#fff0a0'); disc(g, x, y, 1.6, '#fffbe0') }
  const m = g.createLinearGradient(0, table, 0, h); m.addColorStop(0, '#164a58'); m.addColorStop(1, '#0a1c38'); g.fillStyle = m; g.fillRect(0, table, w, h); g.strokeStyle = '#3aa890'; g.lineWidth = 2; for (let x = 0; x < w; x += 7) curve(g, [x, table + 4, x + 2, table - 4, x + R()*10 - 5, table - 7 - R()*8], i7(x), 2);
  for (let i = 0; i < w/9; i++) disc(g, R()*w, table + 10 + R()*(h - table), 1 + R()*1.2, '#8ff0d0');
}
const i7 = x => x % 3 ? '#2b8a7a' : '#3fb898';

/* ============================== Kalamkari ==============================
   Srikalahasti cloth: every line drawn with a bamboo pen, then filled with plant dyes on undyed cotton. */
const KM = { cloth:'#f2e2bd', ink:'#35201a', madder:'#a83c2c', indigo:'#2f4d78', mustard:'#d6a03a', olive:'#74803c', rose:'#cf7a62' };
function buta(g, x, y, s, ang, c, c2, c3, flip) { // the curled mango shape
  g.save(); g.translate(x, y); g.rotate(ang); g.scale(flip ? -s : s, s); const p = k => { g.beginPath(); g.moveTo(0, 14*k); g.bezierCurveTo(-15*k, 14*k, -15*k, -6*k, -5*k, -13*k); g.bezierCurveTo(0, -19*k, 8*k, -22*k, 13*k, -17*k); g.bezierCurveTo(6*k, -16*k, 6*k, -10*k, 9*k, -4*k); g.bezierCurveTo(15*k, 6*k, 9*k, 14*k, 0, 14*k); g.closePath() };
  p(1); fillLine(g, c, KM.ink, 1.4/s + .5); p(.64); fillLine(g, c2, KM.ink, 1/s + .2); flower(g, -1, 2, 6, 6, c3, KM.ink, null, 0, .34); g.restore();
}
function kalamBody(g, t, lw, f, r) {
  const big = r > 45, mid = r > 28; scales(g, t, lw*.8, { ...f, l: KM.ink }); PATH[t](g); g.fillStyle = f.c; g.fill();
  inside(g, t, () => {
    const R = rng(t*53 + 5); g.globalAlpha = .16; for (let i = 0; i < 26; i++) { g.fillStyle = i % 2 ? f.a : '#fff4d8'; g.fillRect(-110 + R()*200, -110, 3 + R()*9, 220) } g.globalAlpha = 1; // dye takes unevenly
    if (t === 6) DETAIL[6](g, lw, { ...f, a: KM.madder }); if (t === 9) DETAIL[9](g, lw, { ...f, a: KM.ink });
    const m = mid ? 65 : 72; g.beginPath(); g.arc(0, 2, m, 0, TAU); fillLine(g, f.h, KM.ink, lw*.6); if (mid) { g.beginPath(); g.arc(0, 2, m - 5, 0, TAU); g.strokeStyle = KM.ink; g.lineWidth = lw*.3; g.stroke() }
    if (mid) { // a creeper runs around the dyed band
      const n = big ? 9 : 7, wave = a => 84 + Math.sin(a*n)*6; g.beginPath(); for (let i = 0; i <= 120; i++) { const a = i/120*TAU, d = wave(a); g.lineTo(Math.cos(a)*d, 2 + Math.sin(a)*d) } g.strokeStyle = KM.cloth; g.lineWidth = 3; g.stroke();
      for (let i = 0; i < n*2; i++) { const a = (i + .5)/(n*2)*TAU, up = i % 2, d = up ? 78 : 90, x = Math.cos(a)*d, y = 2 + Math.sin(a)*d; if (up || !big) { petal(g, x, y, 12, 4.4, a + (up ? 2.4 : -.8)); fillLine(g, KM.cloth, KM.ink, lw*.24) } else { flower(g, x, y, 10.5, 6, KM.cloth, i % 4 ? KM.madder : KM.mustard, KM.ink, lw*.24, .4) } }
    }
    g.strokeStyle = KM.ink; g.lineWidth = lw*.3; for (let i = 0; i < (mid ? 26 : 14); i++) { const a = (.12 + i/(mid ? 26 : 14)*.5)*Math.PI; g.beginPath(); g.moveTo(Math.cos(a)*102, Math.sin(a)*102); g.lineTo(Math.cos(a + .05)*(mid ? 93 : 82), Math.sin(a + .05)*(mid ? 93 : 82)); g.stroke() }
  });
  outline(g, t, KM.ink, lw*1.05); stems(g, t, lw*.85, f);
}
function peacock(g, x, y, s, flip) {
  g.save(); g.translate(x, y); g.scale(flip ? -s : s, s); g.lineJoin = 'round';
  for (let i = 6; i >= 0; i--) { const a = (152 + i*11)*DEG, l = 92 - Math.abs(i - 2)*7; petal(g, -8, 2, l, 11, a); fillLine(g, i % 2 ? KM.olive : KM.indigo, KM.ink, 1.6); const ex = -8 + Math.cos(a)*l*.72, ey = 2 + Math.sin(a)*l*.72; disc(g, ex, ey, 6.4, KM.mustard); disc(g, ex, ey, 3.8, KM.madder); disc(g, ex, ey, 1.6, KM.cloth) }
  shape(g, [-22,2, -14,-16, 6,-18, 14,-30, 18,-40, 12,-56, 24,-62, 36,-64, 38,-50, 32,-42, 28,-30, 34,-14, 24,2, 14,18, -12,18, -22,2]); fillLine(g, KM.indigo, KM.ink, 1.8);
  petal(g, -14, 0, 32, 11, -.05); fillLine(g, KM.mustard, KM.ink, 1.5); for (let i = 0; i < 4; i++) curve(g, [-6 + i*6, -5, -3 + i*6, 0, -6 + i*6, 5], KM.ink, 1.1);
  poly(g, [35, -56, 47, -51, 34, -49]); fillLine(g, KM.mustard, KM.ink, 1.3); disc(g, 28, -54, 3.4, KM.cloth); disc(g, 28.6, -54, 1.7, KM.ink); for (const a of [-1.9, -1.55, -1.2]) { curve(g, [24, -62, 24 + Math.cos(a)*8, -62 + Math.sin(a)*8, 24 + Math.cos(a)*16, -62 + Math.sin(a)*16], KM.ink, 1.4); disc(g, 24 + Math.cos(a)*17, -62 + Math.sin(a)*17, 2.6, KM.madder) }
  for (const k of [-2, 8]) curve(g, [k, 16, k + 2, 24, k, 32], KM.ink, 2.2); g.restore();
}
function kalamScene(g, w, h, top, table) {
  const { cloth, ink, madder, indigo, mustard, olive, rose } = KM, R = rng(29), cx0 = w/2, dye = [madder, indigo, mustard, rose]; g.fillStyle = cloth; g.fillRect(0, 0, w, h);
  g.fillStyle = 'rgba(120,80,40,.07)'; for (let i = 0; i < h/3; i++) g.fillRect(0, i*3, w, 1); for (let i = 0; i < w/3; i++) g.fillRect(i*3, 0, 1, h);
  // tree of flowers: trunk, curling boughs, then leaves and blooms on top
  const hgt = table - top, u = Math.min(w, 620), buds = [], bough = (x, y, a, len, wd, depth) => { const x2 = x + Math.cos(a)*len, y2 = y + Math.sin(a)*len, bend = (depth % 2 ? 1 : -1)*len*.22, mx = (x + x2)/2 - Math.sin(a)*bend, my = (y + y2)/2 + Math.cos(a)*bend; curve(g, [x, y, mx, my, x2, y2], ink, wd + 3); curve(g, [x, y, mx, my, x2, y2], '#8a5a34', wd); buds.push([x2, y2, a], [mx, my, a + 1.2]); if (depth) { bough(x2, y2, a - .5 - R()*.25, len*.76, wd*.66, depth - 1); bough(x2, y2, a + .5 + R()*.25, len*.76, wd*.66, depth - 1) } };
  g.lineCap = 'round'; bough(cx0, table, -Math.PI/2, hgt*.3, 17, 0); buds.length = 0; for (const [k, a, l] of [[.28, -2.5, .24], [.28, -.64, .24], [.3, -1.95, .3], [.3, -1.2, .3]]) bough(cx0, table - hgt*k, a, Math.min(u*l*1.35, hgt*l*.8), 11, 2);
  for (let y = top + 34, row = 0; y < top + hgt*.3; y += 44, row++) for (let x = row % 2*24; x < w + 24; x += 48) buds.push([x, y, R()*6]);
  buds.forEach(([x, y, a], i) => { for (const d of [-.9, .2, 1.3]) { petal(g, x, y, 25, 7.5, a + d); fillLine(g, (i + (d > 1)) % 3 ? olive : '#98a04e', ink, 1.3); curve(g, [x, y, x + Math.cos(a + d)*10, y + Math.sin(a + d)*10, x + Math.cos(a + d)*20, y + Math.sin(a + d)*20], ink, .8) } });
  buds.forEach(([x, y], i) => { const c = dye[i % 4]; if (i % 5 === 4) return buta(g, x, y, .9, R()*2 - 1, c, cloth, dye[(i + 1) % 4], i % 2); flower(g, x, y, 17, 8, c, cloth, ink, 1.2, .34); flower(g, x, y, 9.5, 8, i % 2 ? cloth : mustard, dye[(i + 1) % 4], ink, .9, .36) });
  const s = clamp01(u/430); for (const f of [false, true]) peacock(g, f ? w - 62*s : 62*s, table - 32*s, s, f);
  for (let i = 0; i*30 < w; i++) { const x = i*30 + 12; petal(g, x, table, 16, 4.5, -1.2); fillLine(g, olive, ink, 1.1); petal(g, x, table, 16, 4.5, -1.95); fillLine(g, olive, ink, 1.1) }
  // borders: a creeper on madder between rows of pointed teeth
  const border = (y, H, down) => { g.fillStyle = madder; g.fillRect(0, y, w, H); const my = y + H/2, n = Math.max(6, Math.round(w/44)), cw = w/n; if (H > 16) { g.beginPath(); for (let x = 0; x <= w; x += 4) g.lineTo(x, my + Math.sin(x/cw*Math.PI)*H*.2); g.strokeStyle = cloth; g.lineWidth = 2; g.stroke(); for (let i = 0; i < n; i++) flower(g, (i + .5)*cw, my, H*.32, 7, i % 2 ? mustard : cloth, indigo, ink, .9, .36) }
    const e = down ? y + H : y, d = down ? 1 : -1; for (let i = 0, m = Math.round(w/14), k = w/m; i < m; i++) { poly(g, [i*k, e, (i + 1)*k, e, (i + .5)*k, e + d*11]); fillLine(g, i % 2 ? indigo : mustard, ink, 1.1) } g.strokeStyle = ink; g.lineWidth = 2.2; g.beginPath(); g.moveTo(0, e); g.lineTo(w, e); g.stroke() };
  border(0, top + 5, true); g.fillStyle = indigo; g.fillRect(0, table, w, h - table); border(table, 26, false); g.strokeStyle = ink; g.beginPath(); g.moveTo(0, table + 26); g.lineTo(w, table + 26); g.stroke();
  for (let y = table + 48, row = 0; y < h + 20; y += 30, row++) for (let x = row % 2*24; x < w + 24; x += 48) buta(g, x, y, .62, .2, cloth, madder, cloth, row % 2);
}
const clamp01 = v => Math.min(1, v);

/* ============================== Kerala mural ==============================
   Five earth colours, dark contours, hatched edges, pearl garlands, lotus, and very wide eyes. */
const KR = { red:'#b5342a', ochre:'#e3a43a', green:'#3f7f55', white:'#f8ecd2', black:'#2a1a17' };
function keralaBody(g, t, lw, f, r) {
  scales(g, t, lw*1.2, f); PATH[t](g); g.fillStyle = f.c; g.fill();
  inside(g, t, () => {
    PATH[t](g); g.strokeStyle = f.a; g.lineWidth = 46; g.stroke();
    if (DETAIL[t] && t !== 4 && t !== 5 && t !== 8) DETAIL[t](g, lw, { ...f, a: t === 6 ? KR.red : f.l });
    g.strokeStyle = f.l; g.lineWidth = lw*.42; for (let i = 0; i < 60; i++) { const a = i/60*TAU, k = i % 2 ? 86 : 90; g.beginPath(); g.moveTo(Math.cos(a)*108, Math.sin(a)*108); g.lineTo(Math.cos(a)*k, Math.sin(a)*k); g.stroke() }
    if (r > 28) { const n = r > 55 ? 30 : 20; for (let i = 0; i < n; i++) { const a = i/n*TAU; disc(g, Math.cos(a)*77, Math.sin(a)*77, r > 55 ? 4.6 : 6, f.l); disc(g, Math.cos(a)*77, Math.sin(a)*77, r > 55 ? 3.2 : 4.4, KR.white) } }
    if (r > 45) lotus(g, 0, 90, 30, KR.white, f.h, f.l, lw*.5);
  });
  outline(g, t, KR.black, lw*1.45); stems(g, t, lw*1.1, f);
}
function bananaLeaf(g, x, y, len, ang, c, c2) { g.save(); g.translate(x, y); g.rotate(ang); g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(len*.2, -len*.24, len*.8, -len*.22, len, 0); g.bezierCurveTo(len*.8, len*.16, len*.2, len*.16, 0, 0); fillLine(g, c, KR.black, 2.4); g.save(); g.clip(); for (let i = 1; i < 14; i++) curve(g, [len*i/14, 0, len*(i + .7)/14, -len*.12, len*(i + 1.6)/14, -len*.26], c2, 1.6), curve(g, [len*i/14, 0, len*(i + .7)/14, len*.1, len*(i + 1.6)/14, len*.2], c2, 1.6); g.restore(); curve(g, [0, 0, len/2, -4, len, 0], KR.white, 3); g.restore() }
function keralaScene(g, w, h, top, table) {
  g.fillStyle = KR.ochre; g.fillRect(0, 0, w, h); const hz = table*.66, cx0 = w/2;
  disc(g, cx0, hz*.62, Math.min(w, 460)*.36, '#d2662c'); for (let i = 0; i < 40; i++) { const a = i/40*TAU, R = Math.min(w, 460)*.36; petal(g, cx0 + Math.cos(a)*R, hz*.62 + Math.sin(a)*R, 26, 8, a); fillLine(g, i % 2 ? KR.red : KR.white, KR.black, 1.4) }
  // curling clouds
  for (let i = 0; i*74 < w + 74; i++) { const x = i*74, y = top + 66 + (i % 2)*22; for (const [dx, dy, r, d] of [[0, 0, 26, 1], [30, 8, 20, -1], [-26, 12, 17, -1]]) { disc(g, x + dx, y + dy, r, KR.white); g.beginPath(); g.arc(x + dx, y + dy, r, 0, TAU); g.strokeStyle = KR.black; g.lineWidth = 2; g.stroke(); scroll(g, x + dx, y + dy, r*.7, d, KR.green, 2.4) } }
  for (const s of [-1, 1]) for (const [a, l] of [[-100, .5], [-128, .46], [-72, .42], [-150, .36]]) bananaLeaf(g, cx0 + s*(w/2 - 14), hz + 30, l*Math.max(w, 440)*.8, s > 0 ? a*DEG : (-180 - a)*DEG, KR.green, '#2c5f40');
  g.fillStyle = '#2f6b50'; g.fillRect(0, hz + 20, w, h); g.strokeStyle = '#7fae7a'; g.lineWidth = 1.8; for (let y = hz + 32; y < table; y += 13) { g.beginPath(); for (let x = -20; x < w + 20; x += 26) g.arc(x + (y | 0) % 2*13, y, 13, .15*Math.PI, .85*Math.PI); g.stroke() }
  const R = rng(5); for (let i = 0; i < w/34 + 4; i++) { const x = i*38 + R()*12 - 10, y = hz + 50 + R()*(table - hz - 70); g.beginPath(); g.ellipse(x + 26, y + 10, 34, 11, 0, 0, TAU); fillLine(g, KR.green, KR.black, 2); lotus(g, x, y + 8, 28 + R()*12, i % 2 ? KR.white : '#e08b7a', i % 2 ? '#e9b9a0' : KR.red, KR.black, 1.6) }
  const band = (y, H, flip) => { g.fillStyle = KR.red; g.fillRect(0, y, w, H); const n = Math.ceil(w/22); for (let i = 0; i <= n; i++) { petal(g, i*w/n, flip ? y : y + H, H*.8, 9, flip ? Math.PI/2 : -Math.PI/2); fillLine(g, i % 2 ? KR.ochre : KR.green, KR.black, 1.6) } for (let i = 0; i*9 < w; i++) disc(g, i*9 + 4, flip ? y + H - 3 : y + 4, 2.4, KR.white); g.strokeStyle = KR.black; g.lineWidth = 2.4; g.beginPath(); g.moveTo(0, flip ? y + H : y); g.lineTo(w, flip ? y + H : y); g.stroke() };
  band(0, top + 14, true); g.fillStyle = KR.red; g.fillRect(0, table, w, h - table); band(table, 30, false);
  g.fillStyle = '#8f2620'; g.fillRect(0, table + 30, w, h);
}

/* ============================== Shuimo and mogu ==============================
   Ink in many strengths and "boneless" colour washes on bare paper. */
function brush(g, pts, wide, c) { // a stroke that swells and thins
  g.fillStyle = c; const L = [], Rr = [], n = 26, [x0, y0, x1, y1, x2, y2] = pts; for (let i = 0; i <= n; i++) { const t = i/n, u = 1 - t, x = u*u*x0 + 2*u*t*x1 + t*t*x2, y = u*u*y0 + 2*u*t*y1 + t*t*y2, dx = 2*u*(x1 - x0) + 2*t*(x2 - x1), dy = 2*u*(y1 - y0) + 2*t*(y2 - y1), d = Math.hypot(dx, dy) || 1, k = wide*(.25 + .75*Math.sin(Math.PI*Math.min(1, t*1.15 + .1)))*(1 - t*.35); L.push(x - dy/d*k/2, y + dx/d*k/2); Rr.unshift(x + dy/d*k/2, y - dx/d*k/2) }
  const all = L; for (let i = 0; i < Rr.length; i += 2) all.push(Rr[i], Rr[i+1]); poly(g, all); g.fill();
}
function inkBody(g, t, lw, f, r) {
  const R = rng(t*97 + 11); scales(g, t, lw*.5, f); PATH[t](g); g.fillStyle = '#f7f0df'; g.fill();
  inside(g, t, () => {
    g.fillStyle = f.c; g.globalAlpha = .78; g.fillRect(-120, -120, 240, 240);
    for (let i = 0; i < 9; i++) { const a = R()*TAU, d = 30 + R()*60, q = g.createRadialGradient(Math.cos(a)*d, Math.sin(a)*d, 2, Math.cos(a)*d, Math.sin(a)*d, 34 + R()*26); q.addColorStop(0, i % 3 ? f.a : f.h); q.addColorStop(1, 'rgba(255,255,255,0)'); g.globalAlpha = .34; g.fillStyle = q; g.fillRect(-120, -120, 240, 240) }
    g.globalAlpha = .75; const q = g.createRadialGradient(-34, -44, 4, -34, -44, 62); q.addColorStop(0, f.h); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(-120, -120, 240, 240);
    // pigment gathers at the wet edge
    for (const [w, a] of [[34, .2], [20, .3], [8, .55]]) { g.globalAlpha = a; PATH[t](g); g.strokeStyle = f.l; g.lineWidth = w; g.stroke() }
    g.globalAlpha = .6; if (DETAIL[t] && (t === 3 || t > 5)) DETAIL[t](g, lw*.9, { ...f, a: t === 6 ? f.a : f.l });
  }); g.globalAlpha = 1;
  if (t !== 10) g.globalAlpha = .82, brush(g, [92, 34, 74, 92, 6, 101], 7 + lw*.6, '#2b2826'), brush(g, [-99, -18, -96, 34, -66, 74], 4 + lw*.4, '#2b2826'); g.globalAlpha = 1;
  stems(g, t, lw*.7, f);
}
function seal(g, x, y, s) { g.save(); g.translate(x, y); g.beginPath(); g.roundRect ? g.roundRect(0, 0, s, s, s*.12) : g.rect(0, 0, s, s); g.fillStyle = '#b5372c'; g.fill(); g.strokeStyle = '#fbeedd'; g.lineWidth = s*.07; g.lineCap = 'round'; g.beginPath(); // the character for fruit
  const p = (...a) => { g.moveTo(a[0]*s, a[1]*s); for (let i = 2; i < a.length; i += 2) g.lineTo(a[i]*s, a[i+1]*s) }; p(.3, .16, .7, .16, .7, .46, .3, .46, .3, .16); p(.3, .31, .7, .31); p(.5, .16, .5, .86); p(.18, .58, .82, .58); p(.48, .6, .2, .82); p(.52, .6, .8, .82); g.stroke(); g.restore() }
function inkScene(g, w, h, top, table) {
  g.fillStyle = '#f3ead6'; g.fillRect(0, 0, w, h); const R = rng(9), u = Math.max(w, 420); g.fillStyle = 'rgba(120,95,60,.05)'; for (let i = 0; i < 260; i++) g.fillRect(R()*w, R()*h, 14 + R()*30, .8);
  disc(g, w*.27, top + 104, 23, '#c4503c');
  const ridge = (y, amp, a, seed, k) => { const q = g.createLinearGradient(0, y - amp, 0, y + amp*1.5); q.addColorStop(0, `rgba(52,58,62,${a})`); q.addColorStop(1, 'rgba(52,58,62,0)'); g.fillStyle = q; g.beginPath(); g.moveTo(0, y + amp*1.6); for (let x = 0; x <= w + 8; x += 8) { const v = x/u; g.lineTo(x, y - amp*(.5*Math.sin(v*k + seed) + .3*Math.sin(v*k*2.3 + seed*2) + .13*Math.sin(v*k*6 + seed) + .05*Math.sin(v*41 + seed)) ) } g.lineTo(w, y + amp*1.6); g.fill() };
  ridge(table*.4, 130, .2, 1.2, 6); ridge(table*.52, 120, .34, 4, 7); ridge(table*.66, 110, .52, 2.3, 6.4); ridge(table*.8, 70, .72, 5.2, 7.5);
  g.strokeStyle = 'rgba(52,58,62,.35)'; g.lineWidth = 1.4; for (let i = 0; i < 12; i++) { const x = R()*w, y = table*(.88 + R()*.1); g.beginPath(); g.moveTo(x, y); g.lineTo(x + 40 + R()*60, y); g.stroke() }
  for (const [x, y, s] of [[.45, 78, 9], [.52, 92, 7], [.4, 98, 6]]) { brush(g, [w*x - s*1.6, top + y - s*.4, w*x - s*.7, top + y - s, w*x, top + y], 2.4, '#2b2826'); brush(g, [w*x, top + y, w*x + s*.8, top + y - s*1.1, w*x + s*1.8, top + y - s*.2], 2.4, '#2b2826') }
  // bamboo leaning in from the right
  for (const [x, lean, a, wd] of [[w - 8, 26, .85, 9], [w - 34, -16, .45, 6]]) { g.globalAlpha = a; for (let y = table; y > top + 40; y -= 74) { const x1 = x - lean*(table - y)/table, x2 = x - lean*(table - y + 68)/table; g.strokeStyle = '#3a4238'; g.lineWidth = wd; g.lineCap = 'butt'; g.beginPath(); g.moveTo(x1, y); g.lineTo(x2, y - 68); g.stroke(); g.lineWidth = 2; g.beginPath(); g.moveTo(x2 - wd*.8, y - 71); g.lineTo(x2 + wd*.8, y - 71); g.stroke() } } g.globalAlpha = 1;
  for (let i = 0; i < 17; i++) { const x = w - 10 - R()*96, y = top + 52 + R()*88, l = 34 + R()*26, a = (110 + R()*70)*DEG; g.globalAlpha = .5 + R()*.45; brush(g, [x, y, x + Math.cos(a)*l*.5 - 4, y + Math.sin(a)*l*.5 - 6, x + Math.cos(a)*l, y + Math.sin(a)*l], 9, '#2f3a30') } g.globalAlpha = 1;
  // hanging-scroll mount: silk and rollers
  const silk = (y, H) => { g.fillStyle = '#7f8f86'; g.fillRect(0, y, w, H); g.strokeStyle = 'rgba(243,234,214,.5)'; g.lineWidth = 1; for (let x = 0; x < w; x += 16) { g.beginPath(); g.arc(x + 8, y + H/2, 5, 0, TAU); g.stroke() } }; silk(0, top + 6); g.fillStyle = '#3b2a22'; g.fillRect(0, top + 6, w, 7);
  g.fillStyle = '#efe4cc'; g.fillRect(0, table, w, h - table); g.fillStyle = '#3b2a22'; g.fillRect(0, table, w, 6);
}

/* ============================== Gothic stained glass ==============================
   Jewel-coloured pieces held in dark lead, lit from behind. */
const LEAD = '#1d1b25';
function glassBody(g, t, lw, f, r) {
  scales(g, t, lw*1.5, { ...f, l: LEAD }); PATH[t](g); g.fillStyle = f.c; g.fill(); const n = [6, 5, 8, 6, 8, 10, 8, 12, 12, 10, 5][t], tones = [f.c, f.a, f.h], cut = Math.max(3.6, lw*1.05);
  inside(g, t, () => {
    if (t === 9) for (const [k, c] of [[102, f.a], [84, f.c], [66, f.h], [58, f.a]]) { g.beginPath(); g.ellipse(0, 0, k, 108, 0, 0, TAU); fillLine(g, c, LEAD, cut) } // pumpkin is cut along its ribs
    else for (let i = 0; i < n; i++) { const a = i/n*TAU - Math.PI/2, b = (i + 1)/n*TAU - Math.PI/2, m = (a + b)/2; g.beginPath(); g.moveTo(Math.cos(a)*56, Math.sin(a)*56); g.lineTo(Math.cos(a)*125, Math.sin(a)*125); g.lineTo(Math.cos(m)*135, Math.sin(m)*135); g.lineTo(Math.cos(b)*125, Math.sin(b)*125); g.lineTo(Math.cos(b)*56, Math.sin(b)*56); g.closePath(); fillLine(g, tones[n % 3 ? i % 2 : i % 3], LEAD, cut);
      if (r > 45) { if (t % 2) { g.beginPath(); g.arc(Math.cos(m)*100, Math.sin(m)*100, 118/n*1.4, 0, TAU) } else poly(g, [Math.cos(m)*66, Math.sin(m)*66, Math.cos(m + 1.1/n)*84, Math.sin(m + 1.1/n)*84, Math.cos(m)*104, Math.sin(m)*104, Math.cos(m - 1.1/n)*84, Math.sin(m - 1.1/n)*84]); fillLine(g, tones[(i + 2) % 3], LEAD, cut*.8) } }
    g.beginPath(); g.arc(0, 4, 64, 0, TAU); const q = g.createRadialGradient(0, 0, 6, 0, 4, 64); q.addColorStop(0, f.h); q.addColorStop(1, f.c); fillLine(g, q, LEAD, cut);
    const li = g.createRadialGradient(-30, -44, 4, -10, -10, 120); li.addColorStop(0, 'rgba(255,255,255,.42)'); li.addColorStop(.6, 'rgba(255,255,255,0)'); li.addColorStop(1, 'rgba(10,8,40,.24)'); g.fillStyle = li; g.fillRect(-130, -130, 260, 260);
  });
  outline(g, t, LEAD, lw*2.1); g.save(); g.globalAlpha = .55; outline(g, t, '#77748a', lw*.4); g.restore(); stems(g, t, lw*1.3, { ...f, l: LEAD });
}
function rose(g, x, y, R, n, cut) {
  disc(g, x, y, R*1.06, LEAD); const seg = (r0, r1, k, cols, off) => { for (let i = 0; i < k; i++) { const a = (i + off)/k*TAU, b = (i + 1 + off)/k*TAU; g.beginPath(); g.arc(x, y, r1, a, b); g.arc(x, y, r0, b, a, true); g.closePath(); fillLine(g, cols[i % cols.length], LEAD, cut) } };
  seg(R*.84, R, n*3, ['#b8142f', '#f2b632', '#1f6fc4'], 0); for (let i = 0; i < n; i++) { const a = i/n*TAU; petal(g, x + Math.cos(a)*R*.24, y + Math.sin(a)*R*.24, R*.6, R*.15, a); fillLine(g, i % 2 ? '#d02440' : '#2e63c9', LEAD, cut); disc(g, x + Math.cos(a)*R*.62, y + Math.sin(a)*R*.62, R*.055, '#ffd866'); const b = (i + .5)/n*TAU; g.beginPath(); g.arc(x + Math.cos(b)*R*.72, y + Math.sin(b)*R*.72, R*.09, 0, TAU); fillLine(g, '#2f9a68', LEAD, cut) } seg(R*.1, R*.24, n, ['#f2b632', '#d02440'], .5); disc(g, x, y, R*.12, '#fff0b0');
}
function glassScene(g, w, h, top, table) {
  g.fillStyle = '#1b2c70'; g.fillRect(0, 0, w, h); const R = rng(3), a = 30, b = 22, tint = ['#22398f', '#2b4fb0', '#1c5fa0', '#3466c4', '#25307e', '#2f7ab8'];
  for (let row = 0, y = 0; y < table + b; y += b, row++) for (let x = row % 2 ? 0 : a/2; x < w + a; x += a) { poly(g, [x, y - b, x + a/2, y, x, y + b, x - a/2, y]); fillLine(g, R() < .05 ? '#8e2a8a' : tint[R()*6 | 0], LEAD, 1.8) }
  rose(g, w/2, table*.47, Math.min(w*.44, table*.36), 12, 2.4);
  const glow = g.createLinearGradient(0, 0, w*.6, table); glow.addColorStop(0, 'rgba(255,244,200,.34)'); glow.addColorStop(.6, 'rgba(255,244,200,0)'); g.fillStyle = glow; g.fillRect(0, 0, w, table);
  for (let y = top, i = 0; y < table; y += 22, i++) for (const x of [0, w - 7]) { g.beginPath(); g.rect(x, y, 7, 22); fillLine(g, ['#b8142f', '#f2b632', '#2f9a68'][i % 3], LEAD, 2) }
  // stone tracery above, sill below
  const n = Math.max(6, Math.round(w/56)), s = w/n; g.fillStyle = '#b3aca0'; g.beginPath(); g.moveTo(0, 0); g.lineTo(w, 0); for (let i = n; i > 0; i--) { g.lineTo(i*s, top + 16); g.quadraticCurveTo(i*s - 3, top + 1, (i - .5)*s, top - 4); g.quadraticCurveTo((i - 1)*s + 3, top + 1, (i - 1)*s, top + 16) } g.closePath(); fillLine(g, '#b3aca0', '#4b4750', 2);
  g.fillStyle = '#b3aca0'; g.fillRect(0, table, w, h - table); g.strokeStyle = '#6d6770'; g.lineWidth = 1.6; for (let y = table, k = 0; y < h; y += 26, k++) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); for (let x = k % 2*34; x < w; x += 68) { g.moveTo(x, y); g.lineTo(x, y + 26) } g.stroke() }
}

/* ============================== Ndebele ==============================
   Flat bright shapes, black outlines, white ground, strict left-right symmetry. */
const NB = ['#e4263b', '#ffc91f', '#2f9fe0', '#2fa65a', '#f27bb0', '#2456b8'];
function ndebelePattern(g, kind, x, y, w, h, cols, lw) { // mirrored around the middle of the box
  const cx0 = x + w/2, B = '#141414', put = (p, c) => { poly(g, p); fillLine(g, c, B, lw); poly(g, p.map((v, i) => i % 2 ? v : 2*cx0 - v)); fillLine(g, c, B, lw) };
  if (kind === 0) for (let i = 0, s = w/6; i < 3; i++) { put([cx0 - s*(i + 1), y, cx0 - s*i, y, cx0 - s*(i + .5), y + h], cols[i % 3]); put([cx0 - s*(i + 1), y + h, cx0 - s*(i + .5), y, cx0 - s*(i + 1), y - 0], '#fff') }
  if (kind === 1) for (let i = 3; i >= 0; i--) { const s = w/2*(i + 1)/4; put([cx0 - s, y, cx0, y + h*(i + 1)/4, cx0, y], i % 2 ? '#fff' : cols[i/2 | 0]) }
  if (kind === 2) for (let i = 0; i < 4; i++) { const s = w/2*(4 - i)/4; put([cx0 - s, y + h*i/4, cx0, y + h*i/4, cx0, y + h*(i + 1)/4, cx0 - s, y + h*(i + 1)/4], i % 2 ? '#fff' : cols[i/2 | 0]) }
  if (kind === 3) for (let i = 0; i < 5; i++) { const s = w/10; put([cx0 - s*(i + 1), y, cx0 - s*i, y, cx0 - s*i, y + h, cx0 - s*(i + 1), y + h], [cols[0], '#fff', cols[1], '#fff', cols[2]][i]) }
  if (kind === 4) for (let i = 2; i >= 0; i--) { const k = (i + 1)/3; put([cx0 - w/2*k, y + h/2, cx0, y + h/2 - h/2*k, cx0, y + h/2 + h/2*k], [cols[1], '#fff', cols[0]][i]) }
}
function ndebeleBody(g, t, lw, f, r) {
  const B = '#141414', cols = [f.a, f.h, NB[(t*2 + 2) % 6]]; scales(g, t, lw*1.3, { ...f, l: B }); PATH[t](g); g.fillStyle = f.c; g.fill();
  inside(g, t, () => {
    if (r > 28) { const k = [0, 1, 2, 3, 4, 0, 2, 1, 4, 2, 0][t], e = Math.max(3.2, lw*.8); g.fillStyle = '#fff'; g.fillRect(-120, 50, 240, 70); g.fillRect(-120, -120, 240, 62); ndebelePattern(g, k, -84, 53, 168, 46, cols, e); g.save(); g.scale(1, -1); ndebelePattern(g, k, -84, 61, 168, 38, cols, e); g.restore(); g.strokeStyle = B; g.lineWidth = e*1.4; for (const y of [50, -58]) { g.beginPath(); g.moveTo(-120, y); g.lineTo(120, y); g.stroke() } }
    if (t === 6) { DETAIL[6](g, lw, { ...f, a: NB[0] }); g.strokeStyle = B; g.lineWidth = lw; g.stroke() } if (t === 9) DETAIL[9](g, lw*1.1, { ...f, a: B });
    outline(g, t, B, lw*4.6); outline(g, t, '#fff', lw*3.3);
  });
  outline(g, t, B, lw*1.9); stems(g, t, lw*1.3, { ...f, l: B });
}
function ndebeleScene(g, w, h, top, table) {
  const B = '#141414'; g.fillStyle = '#5bbcec'; g.fillRect(0, 0, w, h); disc(g, w*.5, top + 58, 34, '#ffc91f');
  // stepped gable of the house, then painted panels in mirrored rows
  const cx0 = w/2, y0 = top + 60, st = 7, p = []; for (let i = 0; i <= st; i++) p.push(cx0 - w/2*(1 - i*.09) - 4, y0 + 74 - i*13, cx0 - w/2*(1 - (i + 1)*.09) - 4, y0 + 74 - i*13); const m = p.slice(); for (let i = p.length - 2; i >= 0; i -= 2) m.push(2*cx0 - p[i], p[i+1]); m.push(w + 4, h, -4, h); g.lineJoin = 'miter'; poly(g, m); fillLine(g, '#fff', B, 5);
  let y = y0 + 88, row = 0; while (y < table) { const n = [3, 5, 1, 3][row % 4], H = [92, 58, 112, 76][row % 4], cw = (w - 16)/n; for (let i = 0; i < n; i++) { const k = Math.min(i, n - 1 - i); g.beginPath(); g.rect(8 + i*cw, y, cw, H); fillLine(g, '#fff', B, 4); ndebelePattern(g, (row + k*2) % 5, 14 + i*cw, y + 7, cw - 12, H - 14, [NB[(row + k) % 6], NB[(row + k + 2) % 6], NB[(row + k + 4) % 6]], 3) } y += H + 7; row++ }
  const strip = (y, H, k) => { g.fillStyle = '#fff'; g.fillRect(0, y, w, H); const n = Math.max(3, Math.round(w/78)) | 1, cw = w/n; for (let i = 0; i < n; i++) { const q = Math.min(i, n - 1 - i); ndebelePattern(g, k, i*cw + 2, y + 3, cw - 4, H - 6, [NB[q % 6], NB[(q + 1) % 6], NB[(q + 3) % 6]], 2.2) } g.strokeStyle = B; g.lineWidth = 3.4; g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.moveTo(0, y + H); g.lineTo(w, y + H); g.stroke() };
  g.fillStyle = '#fff'; g.fillRect(0, 0, w, top); strip(top - 9, 22, 3); g.fillStyle = '#c4572f'; g.fillRect(0, table, w, h - table); strip(table, 24, 4);
}

/* ============================== Tenango embroidery ==============================
   Dense satin stitch in bright thread on plain cloth, crowded with plants and dreamt-up animals. */
const TH = ['#d81f5e', '#1c8f8a', '#f28a1c', '#5a3fa6', '#2f9e4f', '#e2392f', '#1f6fc0', '#e8b21c'];
function satin(g, ang, c, c2, step, ext) { g.save(); g.rotate(ang); g.lineCap = 'butt'; for (let y = -ext, i = 0; y < ext; y += step, i++) { g.strokeStyle = i % 2 ? c : c2; g.lineWidth = step*.86; g.beginPath(); g.moveTo(-ext, y); g.lineTo(ext, y); g.stroke() } g.restore() }
function tenangoBody(g, t, lw, f, r) {
  scales(g, t, lw*.8, f); PATH[t](g); g.fillStyle = f.a; g.fill();
  inside(g, t, () => {
    const step = r < 40 ? 11 : 7; satin(g, (t*37 % 90 - 20)*DEG, f.c, f.h2 || f.a2, step, 125);
    if (t === 9 || t === 3) DETAIL[t](g, lw, { ...f, a: f.l }); if (t === 6) { g.globalAlpha = .82; DETAIL[6](g, lw, { ...f, a: '#e03048' }); g.globalAlpha = 1 }
    if (r > 45) { for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const a = (90 - s*(26 + i*17))*DEG; petal(g, Math.cos(a)*78, Math.sin(a)*78, 19, 6.5, a + s*1.9); g.fillStyle = i % 2 ? f.h : '#fff6e2'; g.fill() } flower(g, 0, 76, 17, 7, f.h, f.l, null, 0, .26) }
  });
  PATH[t](g); g.lineCap = 'butt'; g.strokeStyle = f.l; g.lineWidth = lw*2.1; g.globalAlpha = .8; g.stroke(); g.globalAlpha = 1; g.setLineDash([lw*.75, lw*.4]); g.lineWidth = lw*2.7; g.stroke(); g.setLineDash([]); g.lineCap = 'round'; stems(g, t, lw, f);
}
// little creatures and plants, each worked in one or two threads
function critter(g, kind, x, y, s, c, c2, flip) {
  g.save(); g.translate(x, y); g.scale(flip ? -s : s, s); g.fillStyle = c; g.strokeStyle = c; g.lineCap = 'round'; g.lineWidth = 3.4;
  const blob = (x, y, a, b, r) => { g.beginPath(); g.ellipse(x, y, a, b, r || 0, 0, TAU); g.fill() }, legs = (...p) => { g.beginPath(); for (let i = 0; i < p.length; i += 4) { g.moveTo(p[i], p[i+1]); g.lineTo(p[i+2], p[i+3]) } g.stroke() };
  if (kind === 0) { blob(0, 0, 17, 10, -.2); blob(17, -11, 7, 6.5); poly(g, [23, -13, 32, -10, 23, -8]); g.fill(); for (const a of [2.7, 3.05, 3.4]) { petal(g, -12, 2, 28, 5, a); g.fill() } petal(g, -2, -4, 22, 7, -2.2); g.fill(); legs(-2, 9, -4, 18, 5, 9, 5, 18) }
  if (kind === 1) { blob(0, 0, 18, 10); blob(20, -13, 7.5, 6); legs(12, -5, 18, -12, -11, 7, -14, 21, -5, 8, -5, 21, 8, 8, 8, 21, 14, 6, 17, 20, -17, -3, -24, -10); g.lineWidth = 2.6; legs(18, -18, 13, -32, 15, -26, 8, -30, 23, -18, 28, -32, 26, -26, 33, -29) }
  if (kind === 2) { flower(g, 0, -6, 17, 8, c, c2, null, 0, .28); g.strokeStyle = '#2f9e4f'; legs(0, 8, 0, 25); g.fillStyle = '#2f9e4f'; petal(g, 0, 20, 15, 5, -.5); g.fill(); petal(g, 0, 20, 15, 5, Math.PI + .5); g.fill() }
  if (kind === 3) { blob(0, 2, 15, 11); blob(15, -7, 8, 7.5); petal(g, 13, -12, 20, 4.4, -1.9); g.fill(); petal(g, 17, -12, 20, 4.4, -1.45); g.fill(); blob(-16, -1, 4.5, 4.5); legs(-7, 11, -11, 17, 7, 11, 11, 17) }
  if (kind === 4) { g.lineWidth = 3; g.beginPath(); g.moveTo(0, 24); g.quadraticCurveTo(8, 0, 0, -26); g.stroke(); for (let i = 0; i < 5; i++) for (const d of [-1, 1]) { petal(g, 3*Math.sin((i + 1)/6*3), 18 - i*9, 14, 4.4, d > 0 ? -.55 : Math.PI + .55); g.fill() } }
  g.fillStyle = g.strokeStyle = c2; g.lineWidth = 2; if (kind === 0 || kind === 1 || kind === 3) { legs(-9, -4, -9, 5, -3, -5, -3, 6, 3, -5, 3, 6, 9, -4, 9, 5); const [ex, ey] = [[18, -12], , , [17, -8]][kind] || [21, -14]; disc(g, ex, ey, 1.9, '#fff6e2') }
  g.restore();
}
function tenangoScene(g, w, h, top, table) {
  g.fillStyle = '#fbf3e2'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(150,120,80,.13)'; g.lineWidth = 1; g.beginPath(); for (let x = 0; x < w; x += 4) { g.moveTo(x + .5, 0); g.lineTo(x + .5, h) } for (let y = 0; y < h; y += 4) { g.moveTo(0, y + .5); g.lineTo(w, y + .5) } g.stroke();
  const R = rng(21), n = Math.max(6, Math.round(w/62)), cw = w/n; for (let row = 0, y = top + 48; y < table + 10; y += 56, row++) for (let i = 0; i < n; i++) { const m = Math.min(i, n - 1 - i), k = (row*3 + m*2) % 5, c = TH[(row*3 + m*5) % 8]; critter(g, k, (i + .5)*cw + (row % 2 ? 6 : -6)*(i < n/2 ? 1 : -1), y + (m % 2)*12, .98, c, TH[(row + m*3 + 4) % 8], i >= n/2); const fx = i*cw; flower(g, fx, y + 26, 7, 6, TH[(row + m + 2) % 8], '#fff6e2', null, 0, .3) }
  const hem = (y, H, c, d) => { g.fillStyle = c; g.fillRect(0, y, w, H); g.lineCap = 'butt'; g.setLineDash([3, 2]); g.strokeStyle = d; g.lineWidth = 7; g.beginPath(); g.moveTo(0, y + (H > 40 ? 4 : H - 4)); g.lineTo(w, y + (H > 40 ? 4 : H - 4)); g.stroke(); g.setLineDash([]) }; hem(0, top + 10, '#d81f5e', '#f7c33a'); for (let x = 14; x < w; x += 28) flower(g, x, top + 11, 9, 7, TH[(x/28 | 0)*3 % 8], '#fff6e2', '#fbf3e2', 1, .3);
  hem(table, h - table, '#1c7f86', '#f7c33a');
}

/* ============================== the list ============================== */
const P = rows => rows.map(([c, l, a, h, a2]) => ({ c, l, a, h, a2: a2 || a }));
const CLASSIC = P([['#6d86ee','#2c3a8f','#4a5fce','#a3b4fa'],['#f5475b','#8a1530','#c92a45','#ff8d95'],['#a5dc58','#3f7324','#79b83a','#d0f192'],['#a56ad6','#4f2a7d','#7d47b0','#cb9ff0'],['#ffe052','#a3700c','#efb91e','#fff3a6'],['#ff9d3b','#a34a10','#ec7a1b','#ffc583'],['#ffc93f','#a04a1c','#ff7a55','#ffe796'],['#a87650','#573120','#855637','#c89a72'],['#f9609f','#8d1f57','#dd3c80','#ffa0c6'],['#ff9436','#96420f','#e4731c','#ffbf7c'],['#f4f27a','#7a7a14','#d3cf3c','#ffffd8']]);
const PLANT = { twigL:'#5d3b22', twig:'#a5794a', leaf:'#6fbf4b', leafL:'#2f6b2c', tip:'#9ad45c', strawL:'#8a2b36', straw:'#ff7a66', flesh:'#fffaf0', water:'#cfeaf2', stem:'#8aa544', stemL:'#46602a' };
const STYLES = [
  { id:'glowgrove', name:'Glowgrove', place:'Fruit Crate original',
    pal:P([['#4a78ff','#bcd2ff','#2333b0','#a9c8ff'],['#ff3d6e','#ffc2d0','#a60f4c','#ffa0b4'],['#74dc48','#deffc4','#1a8050','#d6ff9c'],['#a855ff','#e8ccff','#5520ac','#dcb0ff'],['#ffdc34','#fffbcc','#cf8410','#fff9ac'],['#ff8626','#ffe2bc','#c2360f','#ffd294'],['#ffb42c','#fff0bc','#e8403c','#ffec94'],['#bd8c68','#f6e4d0','#5c372e','#f6dac0'],['#ff4bae','#ffd2ee','#94147e','#ffbce6'],['#ff741a','#ffdcac','#aa260c','#ffd47c'],['#d8f7a0','#ffffff','#58c89c','#ffffff']]),
    plant:{ ...PLANT, twigL:'#c9a98a', twig:'#7a5546', leaf:'#2fb48a', leafL:'#b4ffe0', tip:'#8ff0b0', strawL:'#ffd2ee', straw:'#ff5fae', flesh:'#fff8ea', water:'#a8f0ff', stem:'#3fa878', stemL:'#b4ffe0' },
    css:{ ink:'#c4d8ff', paper:'#161d4c', coral:'#ffb45e', on:'#2a1235', deep:'#ffd27a', press:'#2c387a', page:'#0a0e33' }, veil:'rgba(12,18,56,.62)', game:{ line:'#ff8fb0', rope:'#8fb4e8', clip:'#ffb45e', spark:'#ffe07a', edge:NIGHT, text:'#ffffff' },
    body:glowBody, scene:glowScene, frame:framed('#1b2763', '#86aef0', (g, x, y, w, h, i, up) => { const X = x + w/2, Y = y + h/2; if (i % 4 === 0) { const c = ['#ffd27a', '#ff9ad1', '#8ff0d0'][i/4 % 3]; halo(g, X, Y, 11, c); disc(g, X, Y, 3.2, c) } else { petal(g, X - (up ? 0 : 6), Y + (up ? 6 : 0), 12, 3.6, up ? -Math.PI/2 + (i % 2 ? .5 : -.5) : i % 2 ? .5 : -.5); g.fillStyle = '#2f8f92'; g.fill() } }),
    face:styledFace({ dark:'#1a1038', mouth:'#7a1340', lip:'#ff8fb0', tear:'#c8f4ff', blush:(g, x, y) => { g.globalAlpha = .38; g.beginPath(); g.ellipse(x, y, 11, 7, 0, 0, TAU); g.fillStyle = '#ff3f7a'; g.fill(); g.globalAlpha = 1 }, eye(g, x, y, s, w, lx, ly, lw, f, small) { x += lx*3; y += ly*3; g.beginPath(); g.ellipse(x, y, w ? 9.5 : 11.5, w ? 12 : 15, 0, 0, TAU); g.fillStyle = '#1a1038'; g.fill(); if (!small) { g.beginPath(); g.ellipse(x, y + 7, 6.5, 4.6, 0, 0, TAU); g.fillStyle = f.c; g.fill() } disc(g, x - 3.4, y - 5, small ? 5 : 4.6, '#ffffff'); disc(g, x + 4, y + 2, 2, '#ffffff') } }) },
  { id:'kalamkari', name:'Kalamkari', place:'Andhra Pradesh, India',
    pal:P([['#3c5f94','#35201a','#28446e','#b9c8d4'],['#b23c2c','#35201a','#8a2a20','#eab8a0'],['#8a9a42','#35201a','#66752c','#dfe2a8'],['#7a4062','#35201a','#5a2c48','#dcb8c0'],['#e0b040','#35201a','#b88a24','#f8e6a6'],['#cc6a30','#35201a','#a24e20','#f4cb9c'],['#dc9838','#35201a','#b4742a','#f8dc9e'],['#855838','#35201a','#643e26','#dcbf9c'],['#c4545c','#35201a','#983c46','#f2c0b4'],['#c67a2e','#35201a','#9c5a1e','#f4d09a'],['#e8d880','#35201a','#b8a03c','#fbf4cc']]),
    plant:{ ...PLANT, twigL:KM.ink, twig:'#8a5a34', leaf:'#7c8a40', leafL:KM.ink, tip:'#a8ae5a', strawL:KM.ink, straw:KM.madder, flesh:'#f8edcf', water:'#a8bcc4', stem:'#74803c', stemL:KM.ink },
    css:{ ink:'#35201a', paper:'#faf0d4', coral:'#a83c2c', on:'#fff3d8', deep:'#9a3224', press:'#eed9a8', page:'#a83c2c' }, veil:'rgba(250,240,212,.84)', game:{ line:'#a83c2c', rope:'#35201a', clip:'#2f4d78', spark:'#f0c050' },
    body:kalamBody, scene:kalamScene, frame:framed(KM.indigo, KM.ink, (g, x, y, w, h, i) => { if (i % 2) flower(g, x + w/2, y + h/2, 5.6, 6, i % 4 === 1 ? KM.cloth : KM.mustard, KM.madder, null, 0, .4); else disc(g, x + w/2, y + h/2, 1.7, KM.cloth) }),
    face:styledFace({ dark:'#35201a', lw:.8, brow:.9, mouth:'#6a2018', lip:'#d8745e', tear:'#bcd0d8', eye(g, x, y, s, w, lx, ly, lw, f, small) { // fish-shaped, with the line running on past the corner
      const k = w ? 1.12 : 1; g.beginPath(); g.moveTo(x - s*17, y + 3); g.quadraticCurveTo(x - s*2, y - 17*k, x + s*18, y - 2); g.quadraticCurveTo(x, y + 13*k, x - s*17, y + 3); g.closePath(); fillLine(g, '#fff8e4', '#35201a', lw*(small ? .7 : 1)); disc(g, x + lx*4, y - 2 + ly*2, w ? 5 : 7, '#35201a'); if (!small) { disc(g, x + lx*4 + 1.6, y - 4 + ly*2, 1.8, '#fff8e4'); curve(g, [x + s*17, y - 2, x + s*22, y - 4, x + s*26, y - 9], '#35201a', lw*.9) } },
      smile(g, t, line, lw) { if (t === 7 || t === 9) for (const s of [-1, 1]) { g.beginPath(); g.moveTo(0, 22); g.bezierCurveTo(s*8, 16, s*20, 32, s*30, 18); g.bezierCurveTo(s*24, 40, s*8, 34, 0, 27); g.closePath(); g.fillStyle = '#35201a'; g.fill() } line(t === 7 || t === 9 ? [-7, 36, 0, 42, 7, 36] : [[-12, 27, 0, 38, 12, 27], [-8, 29, 0, 36, 8, 29], [-12, 27, 2, 38, 15, 24]][t % 3]) } }) },
  { id:'kagenashi', name:'Kagenashi', place:'Japan', pal:CLASSIC, plant:PLANT,
    css:{ ink:'#4a2b3a', paper:'#fffaf0', coral:'#ff7a66', on:'#3a1420', deep:'#c93f3a', press:'#ffe6c9', page:'#7cc0f2' }, get veil() { return tod.veil }, game:{ line:'#e88a6a', rope:'#8a5230', clip:'#ff7a66', spark:'#ffe052' },
    body(g, t, lw, f) { // flat fills and thin lines in a dark version of each fruit's own colour
      scales(g, t, lw, f); g.save(); g.translate(1.5, 2.5); PATH[t](g); g.fillStyle = f.l; g.fill(); g.restore(); PATH[t](g); g.fillStyle = f.c; g.fill();
      if (DETAIL[t]) inside(g, t, () => DETAIL[t](g, lw, f)); g.strokeStyle = f.h; g.lineWidth = 9; g.beginPath(); g.arc(0, 0, 80, Math.PI*1.07, Math.PI*1.2); g.stroke(); outline(g, t, f.l, lw); stems(g, t, lw, f) },
    face:animeFace, scene:countryside, frame:(g, W, H, T) => { for (const [x, y, w, h] of sides(W, H, T)) { g.beginPath(); g.rect(x + 1, y + 1, w - 2, h - 2); fillLine(g, '#eeb878', '#8a5230', 2) } for (const x of [T/2, W + T*1.5]) for (const y of [12, H + T/2]) disc(g, x, y, 2, '#8a5230') } },
  { id:'kerala', name:'Kerala mural', place:'South India',
    pal:P([['#3d7a72','#16302e','#2c5f5a','#8dbfae'],['#c23a2e','#4a1210','#962820','#e98a6e'],['#8fae4a','#2c3d18','#6d8c33','#cddb8c'],['#7e3040','#2e0f18','#5f2030','#bd7480'],['#f0cd58','#5e4210','#dcaa34','#fbeaa6'],['#e2822f','#5a260c','#c26420','#f6bd78'],['#eab03c','#6a2c12','#cf7f2a','#f9de94'],['#94593a','#331a10','#74402a','#c9946c'],['#d4544a','#4c1216','#ad3a34','#f1a08c'],['#e39a34','#5c2c0e','#c4741f','#f7cd82'],['#e9e08a','#4a4a14','#c2b848','#fdf8d0']]),
    plant:{ ...PLANT, twigL:'#2a1a17', twig:'#94593a', leaf:'#4c8c5c', leafL:'#1c3324', tip:'#8fae4a', strawL:'#2a1a17', straw:'#c23a2e', flesh:'#f8ecd2', water:'#8dbfae', stem:'#5f8f4c', stemL:'#1c3324' },
    css:{ ink:'#2a1a17', paper:'#f8ecd2', coral:'#b5342a', on:'#fff3d8', deep:'#9c2a22', press:'#efd9a8', page:'#b5342a' }, veil:'rgba(250,239,212,.82)', game:{ line:'#b5342a', rope:'#2a1a17', clip:'#3f7f55', spark:'#f0cd58' },
    body:keralaBody, scene:keralaScene, frame:framed('#b5342a', '#2a1a17', (g, x, y, w, h, i) => { disc(g, x + w/2, y + h/2, 4.6, '#2a1a17'); disc(g, x + w/2, y + h/2, 3.4, i % 3 ? '#f8ecd2' : '#e3a43a') }),
    face:styledFace({ dark:'#2a1a17', brow:1, lips:true, lip:'#c23a2e', mouth:'#5a1614', tear:'#d7eadf', eye(g, x, y, s, w, lx, ly, lw, f, small) { almond(g, x, y, s, w ? 1.08 : 1); fillLine(g, '#fffaf0', '#2a1a17', lw*(small ? .7 : 1)); disc(g, x + s*2 + lx*4, y - 1 + ly*2, w ? 5 : 7.2, '#2a1a17') } }) },
  { id:'shuimo', name:'Shuimo ink wash', place:'China',
    pal:P([['#5f7196','#2b3654','#465878','#a7b5cf'],['#cf4a3c','#7a1e1a','#a93028','#eda08e'],['#92a862','#4a5a30','#718748','#ccd8a2'],['#84648e','#432e4e','#644870','#bda4c4'],['#e8c860','#94721c','#cda238','#f7e8ae'],['#e08a48','#8c441a','#c26a2a','#f5c494'],['#ebb458','#9c5a22','#d97c44','#f9dfa4'],['#8d7460','#43342a','#6b5545','#bfa892'],['#d8708c','#7e2e48','#b84e6c','#f0b0c0'],['#dd9046','#84421a','#bd6c28','#f4c892'],['#e6e29a','#7a7630','#c8c060','#faf8d8']]),
    plant:{ ...PLANT, twigL:'#2b2826', twig:'#5a4c40', leaf:'#4f6049', leafL:'#2e3a2c', tip:'#7f9560', strawL:'#2b2826', straw:'#cf4a3c', flesh:'#f7f0df', water:'#c9d4d2', stem:'#5f6f48', stemL:'#2e3a2c' },
    css:{ ink:'#2b2826', paper:'#fbf5e6', coral:'#b5402f', on:'#fff6e6', deep:'#a5372a', press:'#ebdfc4', page:'#7f8f86' }, veil:'rgba(250,244,230,.6)', game:{ line:'#b5402f', rope:'#2b2826', clip:'#b5402f', spark:'#f7f0df' },
    body:inkBody, scene:inkScene, frame:(g, W, H, T) => { for (const [x, y, w, h, up] of sides(W, H, T)) { g.beginPath(); g.rect(x, y, w, h); g.fillStyle = '#d8c69c'; g.fill(); if (up) { brush(g, [x + 3, 0, x + 4, h/2, x + 3, h], 6, '#4a4a3a'); brush(g, [x + w - 3, h, x + w - 4, h/2, x + w - 3, 0], 5, '#4a4a3a'); for (let i = 1; i < 7; i++) brush(g, [x, h*i/7, x + w/2, h*i/7 - 3, x + w, h*i/7], 5, '#2b2826') } else { brush(g, [0, y + 3, w/2, y + 4, w, y + 3], 6, '#2b2826'); brush(g, [w, y + h - 2, w/2, y + h - 3, 0, y + h - 2], 5, '#4a4a3a') } } seal(g, W + T - 36, H - 34, 26) },
    face:styledFace({ dark:'#241f1e', lw:.95, mouth:'#5a1f1c', lip:'#e08478', tear:'#c3d3d6', blush:(g, x, y) => { g.globalAlpha = .22; disc(g, x, y, 11, '#c4362c'); g.globalAlpha = 1 }, eye(g, x, y, s, w, lx, ly) { g.save(); g.translate(x + lx*3, y + ly*3); g.rotate(s*.2); g.beginPath(); g.ellipse(0, 0, w ? 6 : 7.5, w ? 9 : 11, 0, 0, TAU); g.fillStyle = '#241f1e'; g.fill(); g.restore(); disc(g, x + lx*3 - 2, y + ly*3 - 4, 2.4, '#f7f0df') } }) },
  { id:'gothic', name:'Stained glass', place:'Gothic Europe',
    pal:P([['#3d6fe0','#1d1b25','#2448ac','#8fb4ff'],['#e02a48','#1d1b25','#a8122e','#ff8a92'],['#6cc24a','#1d1b25','#358a34','#c4f08c'],['#9a4fd0','#1d1b25','#66289a','#d3a0f6'],['#ffd83e','#1d1b25','#e8a510','#fff3a0'],['#ff8c2c','#1d1b25','#d65c0e','#ffc780'],['#ffb930','#1d1b25','#ee6a3a','#ffe78e'],['#a87044','#1d1b25','#74431f','#dcae7e'],['#ee4c96','#1d1b25','#ae1f66','#ffa6cc'],['#f9862a','#1d1b25','#c2460f','#ffc46c'],['#fbf79a','#1d1b25','#d8d84a','#ffffff']]),
    plant:{ ...PLANT, twigL:LEAD, twig:'#8a6238', leaf:'#3ea655', leafL:LEAD, tip:'#8edb5a', strawL:LEAD, straw:'#e02a48', stem:'#5da23c', stemL:LEAD },
    css:{ ink:'#1d1b25', paper:'#f3eee2', coral:'#b8142f', on:'#fff4e4', deep:'#a3122a', press:'#e0d6bf', page:'#8d877f' }, veil:'rgba(236,241,255,.80)', game:{ line:'#b8142f', rope:'#1d1b25', clip:'#f2b632', spark:'#ffd866' },
    body:glassBody, scene:glassScene, frame:framed('#a8a196', '#3a3742', (g, x, y, w, h, i, up) => { if (i % 3 === 0) { g.strokeStyle = '#6d6770'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(x, y); g.lineTo(up ? x + w : x, up ? y : y + h); g.stroke() } else if (i % 3 === 1) { g.beginPath(); g.arc(x + (up ? w/2 : w), y + (up ? h : h/2), 3.4, 0, TAU); fillLine(g, ['#b8142f', '#2e63c9', '#f2b632'][(i/3 | 0) % 3], '#3a3742', 1.4) } }),
    face:styledFace({ dark:LEAD, lw:1.05, mouth:'#5c0f24', lip:'#ff7a86', eye(g, x, y, s, w, lx, ly, lw) { g.beginPath(); g.ellipse(x, y, 12, w ? 15 : 13, 0, 0, TAU); fillLine(g, '#fffdf2', LEAD, lw*.85); disc(g, x + lx*4, y + ly*4, w ? 4.6 : 6.6, LEAD) } }) },
  { id:'ndebele', name:'Ndebele', place:'South Africa',
    pal:P([['#2f6fd6','#141414','#ffc91f','#8fc7f5'],['#e4263b','#141414','#2f9fe0','#ffc91f'],['#5cc046','#141414','#e4263b','#ffe15a'],['#9450c0','#141414','#ffc91f','#f27bb0'],['#ffd92e','#141414','#e4263b','#2f9fe0'],['#ff8a24','#141414','#2456b8','#ffe15a'],['#ffb81f','#141414','#2fa65a','#e4263b'],['#a5663a','#141414','#ffc91f','#5bbcec'],['#f0559c','#141414','#2f9fe0','#ffe15a'],['#f9702a','#141414','#2fa65a','#ffc91f'],['#fff04a','#141414','#f27bb0','#ffffff']]),
    plant:{ ...PLANT, twigL:'#141414', twig:'#a5663a', leaf:'#2fa65a', leafL:'#141414', tip:'#5cc046', strawL:'#141414', straw:'#e4263b', flesh:'#ffffff', water:'#8fd3f2', stem:'#2fa65a', stemL:'#141414' },
    css:{ ink:'#141414', paper:'#ffffff', coral:'#ffc91f', on:'#141414', deep:'#d01f34', press:'#ffe99a', page:'#ffffff' }, veil:'rgba(255,255,255,.86)', game:{ line:'#e4263b', rope:'#141414', clip:'#e4263b', spark:'#ffc91f' },
    body:ndebeleBody, scene:ndebeleScene, frame:framed('#ffffff', '#141414', (g, x, y, w, h, i, up) => { poly(g, up ? [x, y, x + w, y + h/2, x, y + h] : [x, y + h, x + w/2, y, x + w, y + h]); fillLine(g, NB[i % 6], '#141414', 1.8) }),
    face:styledFace({ dark:'#141414', lw:1.1, cap:'butt', mouth:'#141414', lip:'#e4263b', eye(g, x, y, s, w, lx, ly) { disc(g, x, y, w ? 16 : 14.5, '#141414'); disc(g, x, y, w ? 12 : 10, '#fff'); disc(g, x + lx*4, y + ly*4, 5.6, '#141414') }, smile(g, t) { const p = [[-15, 25, 15, 25, 0, 40], [-14, 26, 14, 26, 14, 33, -14, 33], [-15, 26, 15, 26, 9, 37, -9, 37], [-10, 30, 0, 23, 10, 30, 0, 37]][t % 4]; poly(g, p); fillLine(g, '#fff', '#141414', 4.6) } }) },
  { id:'tenango', name:'Tenango stitch', place:'Mexico',
    pal:P([['#3f68c8','#1c3580','#2f52a8','#ffd257','#5a82dc'],['#e03048','#8a1028','#b81c36','#ffd257','#ee5264'],['#7cc046','#2f7024','#5a9e30','#fff08a','#94d25e'],['#8c4cb4','#4a1f70','#6e3496','#ffb3d2','#a266ca'],['#f8ce34','#b0760c','#dba81c','#e8437c','#ffdf64'],['#f48628','#a8480a','#d0660f','#fff08a','#ff9f4c'],['#fbb02e','#b04e16','#df8a14','#e03048','#ffc456'],['#9c6540','#54301a','#7c4c2c','#ffd257','#b27c56'],['#e84488','#931b54','#c22a6a','#a4e06a','#f5669f'],['#f0762a','#9c3c0c','#cc5a14','#ffe25e','#fb9048'],['#f2ec5a','#8a7a0c','#cfc432','#e84488','#fbf78a']]),
    plant:{ ...PLANT, twigL:'#54301a', twig:'#a87246', leaf:'#3fa552', leafL:'#1f6a34', tip:'#94d25e', stem:'#6a9e3a', stemL:'#2f5a1e', straw:'#1c8f8a', strawL:'#0f5552' },
    css:{ ink:'#4a1838', paper:'#fff8e8', coral:'#f0a01c', on:'#3c1028', deep:'#c0185a', press:'#fbe4b0', page:'#d81f5e' }, veil:'rgba(255,248,232,.84)', game:{ line:'#d81f5e', rope:'#5a3fa6', clip:'#1c8f8a', spark:'#ffd257' },
    body:tenangoBody, scene:tenangoScene, frame:framed('#5a3fa6', '#3c2478', (g, x, y, w, h, i, up) => { g.fillStyle = ['#ffd257', '#ff7fae', '#7fe0c0'][i % 3]; petal(g, up ? x + 1 : x + w/2, up ? y + h/2 : y + 1, 12, 5, up ? 0 : Math.PI/2); g.fill() }),
    face:styledFace({ dark:'#3a1230', lw:.95, mouth:'#6e0f34', lip:'#ff9ab8', blush:(g, x, y, s, f) => { g.globalAlpha = .8; flower(g, x, y, 9, 5, '#ff8fb0', '#fff6e2', null, 0, .4); g.globalAlpha = 1 }, eye(g, x, y, s, w, lx, ly, lw, f, small) { disc(g, x, y, 14, '#fff6e2'); g.beginPath(); g.arc(x, y, 12, 0, TAU); if (!small) g.setLineDash([5, 2.6]); g.lineCap = 'butt'; g.strokeStyle = '#3a1230'; g.lineWidth = 4.6; g.stroke(); g.setLineDash([]); disc(g, x + lx*3, y + ly*3, w ? 4.4 : 6, '#3a1230'); g.lineCap = 'round' } }) }
];
