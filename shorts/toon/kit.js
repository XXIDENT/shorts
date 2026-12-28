// 굵은 선 만화체 그림 도구: 외곽선+셀 음영, 모니, 사장님, 쌀국수, 하노이 거리
const W = 1080, H = 1920, INK = '#1b1424';
let g = null;
const P = (s) => new Path2D(s);
const lerp = (a, b, k) => a + (b - a) * k, clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const eo = (k) => 1 - Math.pow(1 - clamp(k), 3), eio = (k) => { k = clamp(k); return k * k * (3 - 2 * k); };
const back = (k) => { k = clamp(k); const c = 2.2; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); };
const rnd = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
function on(ctx, f) { const o = g; g = ctx; f(); g = o; }
function at(x, y, s, r, f, sy) { g.save(); g.translate(x, y); g.rotate(r || 0); g.scale(s, sy === undefined ? s : sy); f(); g.restore(); }
function rr(x, y, w, h, r) { const p = new Path2D(); p.roundRect(x, y, w, h, r); return p; }
function el(x, y, a, b, r = 0) { const p = new Path2D(); p.ellipse(x, y, a, b, r, 0, 7); return p; }
function ink(p, w = 12, c = INK) { g.lineJoin = g.lineCap = 'round'; g.lineWidth = w; g.strokeStyle = c; g.stroke(p); }
// 채우기 + 한쪽 그림자 + 굵은 외곽선
function cel(p, fill, shade, w = 12, dx = -18, dy = -22) {
  g.fillStyle = fill; g.fill(p);
  if (shade) {
    g.save(); g.clip(p); const q = new Path2D(); q.rect(-4000, -4000, 8000, 8000);
    q.addPath(p, new DOMMatrix([1, 0, 0, 1, dx, dy])); g.fillStyle = shade; g.fill(q, 'evenodd'); g.restore();
  }
  if (w) ink(p, w);
}
function limb(p, w, c, o = 11) { ink(p, w + o * 2); ink(p, w, c); }
function word(s, x, y, size, fill = '#fff', o = {}) {
  g.save(); g.translate(x, y); g.rotate(o.r || 0); g.scale(o.s || 1, o.s || 1);
  g.font = `${size}px ${o.font || 'Black'}`; g.textAlign = o.align || 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  const w = o.w === undefined ? size * 0.2 : o.w;
  if (w) { g.lineWidth = w; g.strokeStyle = o.ink || INK; g.strokeText(s, 0, size * 0.06); g.strokeText(s, 0, 0); }
  g.fillStyle = fill; g.fillText(s, 0, 0); g.restore();
}
function burst(cx, cy, a, b, n, t) {
  g.fillStyle = a; g.fillRect(-300, -300, W + 600, H + 600); g.fillStyle = b;
  for (let i = 0; i < n; i++) { const u = (i / n) * 6.2832 + t * 0.25, v = u + 3.1416 / n; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + 2400 * Math.cos(u), cy + 2400 * Math.sin(u)); g.lineTo(cx + 2400 * Math.cos(v), cy + 2400 * Math.sin(v)); g.fill(); }
  const r = g.createRadialGradient(cx, cy, 50, cx, cy, 1200); r.addColorStop(0, 'rgba(255,255,255,.35)'); r.addColorStop(1, 'rgba(40,0,40,.35)');
  g.fillStyle = r; g.fillRect(-300, -300, W + 600, H + 600);
}

// ───── 모니: 원점은 발바닥 가운데, 키 약 760
function moni(x, y, s, o = {}) {
  const t = o.t || 0, hd = { x: 0, y: -520, r: 0, ...(o.head || {}) }, bob = Math.sin(t * 7) * 5;
  const CR = '#fff1d0', CS = '#e6bf8c', TL = '#19b5a5', TS = '#0d8781';
  at(x, y, s, o.r || 0, () => {
    if (o.shadow !== 0) { g.fillStyle = 'rgba(40,10,50,.35)'; g.fill(el(0, 4, 210, 34)); }
    if (o.legs !== 0) for (const k of [-1, 1]) {
      const fx = 62 * k + (o.step ? Math.sin(t * 14 + k * 1.57) * 60 : 0), fy = o.step ? -Math.max(0, Math.cos(t * 14 + k * 1.57)) * 40 : 0;
      limb(P(`M${50 * k} -130 L${fx} ${fy - 30}`), 34, CS); cel(P(`M${fx - 52} ${fy} q0 -58 52 -58 q52 0 52 58 z`), '#ff5a45', '#c9352f');
    }
    const arm = (h, k) => { const [hx, hy] = h, sx = 96 * k, sy = -268, mx = (sx + hx) / 2 + 46 * k, my = (sy + hy) / 2 + 50; limb(P(`M${sx} ${sy} Q${mx} ${my} ${hx} ${hy}`), 32, CS); cel(el(hx, hy, 46, 44), CR, CS, 11, -10, -12); };
    const L = o.L || [-190, -170 + bob], R = o.R || [190, -170 + bob];
    if (o.behind) { arm(L, -1); arm(R, 1); }
    const b = o.belly || 0;
    cel(P(`M-88 -330 L88 -330 Q${128 + b} -250 ${118 + b} -130 Q${110 + b * .6} -92 0 -92 Q${-110 - b * .6} -92 ${-118 - b} -130 Q${-128 - b} -250 -88 -330 Z`), TL, TS);
    cel(rr(-44, -262, 88, 74, 16), '#ffd23c', '#e59a1c', 9, -8, -8);
    if (!o.behind) { arm(L, -1); arm(R, 1); }
    at(hd.x, hd.y + bob, 1, hd.r, () => {
      const hw = 236, hh = 186;
      ink(P(`M0 ${-hh} Q10 ${-hh - 60} ${26 + Math.sin(t * 9) * 12} ${-hh - 92}`), 16); cel(el(28 + Math.sin(t * 9) * 12, -hh - 104, 32, 32), '#ff5a45', '#c9352f', 11, -8, -8);
      for (const k of [-1, 1]) cel(rr(k * hw - 28, -56, 56, 112, 20), '#ffb52e', '#d97f1a', 11, -8, -8);
      cel(rr(-hw, -hh, hw * 2, hh * 2, 78), CR, CS, 14, -22, -26);
      const scr = rr(-hw + 40, -hh + 38, hw * 2 - 80, hh * 2 - 84, 50); cel(scr, '#232a5c', '#171b42', 11, 14, 18);
      g.save(); g.clip(scr); g.fillStyle = 'rgba(255,255,255,.10)'; g.fill(P(`M-150 -200 L-60 -200 L-190 200 L-300 200 Z M-30 -200 L0 -200 L-130 200 L-160 200 Z`));
      face(o.eyes || 'round', o.mouth || 'smile', t, o); g.restore();
      if (o.crack) { g.lineJoin = 'miter'; g.lineWidth = 9; g.strokeStyle = '#cfe9ff'; g.stroke(P('M196 -148 L140 -96 L168 -70 L104 -34 M140 -96 L96 -112 M168 -70 L196 -40')); }
      if (o.sweat) for (let i = 0; i < 3; i++) { const q = (t * 1.6 + i / 3) % 1; at((i % 2 ? 1 : -1) * (250 + q * 110), -150 - Math.sin(q * 3.1) * 90 + q * 130, 1 - q * .3, (i % 2 ? -1 : 1) * .6, () => cel(P('M0 -44 Q34 6 0 26 Q-34 6 0 -44 Z'), '#8fe3ff', '#44b3ea', 9, -6, -6)); }
    });
  });
}
function face(eyes, mouth, t, o) {
  const M = '#7dffd9', lx = o.look || 0, blink = ((t + 1.2) % 2.7) < .1 && !['happy', 'shut'].includes(eyes);
  for (const k of [-1, 1]) at(k * 92 + lx, -34, 1, 0, () => {
    if (eyes === 'happy' || blink) return ink(P('M-42 16 Q0 -52 42 16'), 22, M);
    if (eyes === 'shut') return ink(P(k < 0 ? 'M-34 -30 L30 4 L-34 36' : 'M34 -30 L-30 4 L34 36'), 20, M);
    if (eyes === 'dot') { g.fillStyle = '#fff'; g.fill(el(0, 0, 62, 66)); g.fillStyle = '#232a5c'; g.fill(el(Math.sin(t * 60) * 3, 0, 13, 14)); return; }
    const s = eyes === 'wide' ? 1.25 : 1; g.fillStyle = M; g.fill(el(0, 0, 46 * s, 54 * s)); g.fillStyle = '#123'; g.fill(el(lx * .3, 4, 25 * s, 31 * s)); g.fillStyle = '#fff'; g.fill(el(-10, -14, 12 * s, 13 * s));
    if (eyes === 'sad') { ink(P(`M${50 * k} -52 L${-50 * k} -82`), 16, M); }
    if (eyes === 'hmm') { ink(P(k < 0 ? 'M-46 -76 L44 -72' : 'M-46 -92 L44 -104'), 16, M); }
  });
  if (o.blush) { g.fillStyle = 'rgba(255,110,130,.75)'; g.fill(el(-158 + lx, 34, 28, 17)); g.fill(el(158 + lx, 34, 28, 17)); }
  at(lx, 66, 1, 0, () => {
    if (mouth === 'smile') ink(P('M-40 -8 Q0 34 40 -8'), 16, M);
    if (mouth === 'wavy') ink(P('M-70 8 q17 -34 35 0 t35 0 t35 0 t35 0'), 16, M);
    if (mouth === 'flat') ink(P('M-34 6 L38 -4'), 16, M);
    if (mouth === 'scream' || mouth === 'laugh' || mouth === 'talk') {
      const h = mouth === 'talk' ? 14 + 34 * Math.abs(Math.sin(t * 13)) : 62 + 5 * Math.sin(t * 40), p = mouth === 'scream' ? el(0, 6, 66, h) : P(`M-84 -30 Q0 -14 84 -30 Q76 ${h} 0 ${h} Q-76 ${h} -84 -30 Z`);
      g.fillStyle = '#d42a3c'; g.fill(p); g.save(); g.clip(p); g.fillStyle = '#ff8b94'; g.fill(el(0, h + 2, 50, 34)); g.fillStyle = '#fff'; if (mouth !== 'scream') g.fillRect(-90, -40, 180, 26); g.restore(); ink(p, 10, M);
    }
    if (mouth === 'slurp') { g.fillStyle = '#d42a3c'; g.fill(el(0, 4, 26, 24)); ink(el(0, 4, 26, 24), 11, M); }
  });
}

// ───── 쌀국수 그릇: 원점은 그릇 윗면 가운데, 폭 약 940
function steam(x, y, s, t, n = 4) {
  for (let i = 0; i < n; i++) { const q = (t * .45 + i / n) % 1; g.save(); g.globalAlpha = Math.sin(q * 3.14) * .75; const sx = x + (i - (n - 1) / 2) * 170 * s, yy = y - q * 420 * s; ink(P(`M${sx} ${yy} q${50 * s} ${-60 * s} 0 ${-120 * s} t0 ${-120 * s}`), 34 * s, '#fff'); g.restore(); }
}
function bowl(x, y, s, o = {}) {
  const t = o.t || 0;
  at(x, y, s, o.r || 0, () => {
    cel(P('M-470 0 Q-440 380 -170 430 L-170 480 L170 480 L170 430 Q440 380 470 0 Z'), '#fdfdf6', '#bcd0e6', 16, -40, -30);
    g.save(); g.clip(P('M-470 0 Q-440 380 -170 430 L170 430 Q440 380 470 0 Z'));
    for (let i = -5; i < 6; i++) { const cx = i * 92; ink(P(`M${cx - 40} 218 q0 -44 40 -44 q40 0 40 44 q0 30 -26 30 q-24 0 -20 -24`), 13, '#2a62c9'); }
    ink(P('M-480 128 Q0 210 480 128'), 13, '#2a62c9'); ink(P('M-480 262 Q0 350 480 262'), 13, '#2a62c9'); g.restore();
    const rim = el(0, 0, 470, 128); cel(rim, '#fdfdf6', null, 16);
    const inn = el(0, 6, 424, 102); g.fillStyle = o.empty ? '#dfe8f0' : '#e8953a'; g.fill(inn);
    g.save(); g.clip(inn);
    if (o.empty) { g.fillStyle = '#c3d1e0'; g.fill(el(-30, -26, 400, 80)); g.fillStyle = '#e8953a'; g.fill(el(10, 66, 160, 34)); }
    else {
      g.fillStyle = '#f7b552'; g.fill(el(-30, 28, 380, 72));
      for (let i = 0; i < 9; i++) { const yy = 30 + (i % 3) * 20, a = -330 + i * 62; ink(P(`M${a} ${yy} q60 -54 130 -6 t130 0`), 27, '#c98f3f'); ink(P(`M${a} ${yy} q60 -54 130 -6 t130 0`), 18, '#fff6df'); }
    }
    g.restore(); ink(inn, 10);
    if (!o.empty) {
      const beef = (bx, by, r) => at(bx, by, 1, r, () => { const p = P('M-108 6 Q-96 -52 -10 -52 Q92 -54 112 -2 Q96 46 6 42 Q-86 50 -108 6 Z'); cel(p, '#c4574a', '#94352f', 11, -10, -14); g.save(); g.clip(p); ink(P('M-70 -20 Q-10 -4 60 -30 M-60 16 Q10 26 84 6'), 9, '#f3b3a0'); g.restore(); });
      beef(-205, -12, -.18); beef(-70, -34, .1); beef(70, -22, -.08); beef(-130, 34, .12);
      const leaf = (lx, ly, r, c) => at(lx, ly, 1, r, () => { cel(P('M-66 0 Q-14 -50 66 0 Q-14 46 -66 0 Z'), c, '#1e8a45', 10, -4, -14); ink(P('M-44 0 L46 0'), 6, '#1e8a45'); });
      leaf(180, -44, -.5, '#48c95f'); leaf(232, -14, .25, '#6fdc6a'); leaf(150, 8, .5, '#48c95f');
      at(300, 26, 1, .2, () => { cel(el(0, 0, 70, 42), '#7bd84e', '#4aa634', 11, -6, -8); g.fillStyle = '#eaffb8'; g.fill(el(0, -4, 50, 27)); ink(P('M-44 -4 L44 -4 M-22 -26 L22 18 M22 -26 L-22 18'), 5, '#7bd84e'); });
      for (const [a, b] of [[-20, 40], [40, 52], [-300, 20], [90, 44]]) { g.lineWidth = 7; g.strokeStyle = '#2fae4c'; g.stroke(el(a, b, 17, 9)); }
      for (const [a, b] of [[-240, 44], [10, 62], [214, 50]]) cel(el(a, b, 21, 11), '#ff4130', null, 7);
    }
    if (o.sticks) { for (const k of [0, 1]) limb(P(`M${250 + k * 40} ${-20 + k * 14} L${560 + k * 30} ${-330 + k * 40}`), 18, '#b4432f', 9); }
  });
}
// ───── 오토바이
function moto(x, y, s, c, t, load) {
  at(x, y + Math.sin(t * 22 + x) * 4, s, 0, () => {
    g.fillStyle = 'rgba(40,10,50,.3)'; g.fill(el(0, 66, 240, 22));
    for (const k of [-150, 150]) { cel(el(k, 0, 66, 66), '#2b2638', null, 12); cel(el(k, 0, 32, 32), '#cfd6e4', null, 9); ink(P(`M${k - 26 * Math.cos(t * 20)} ${-26 * Math.sin(t * 20)} L${k + 26 * Math.cos(t * 20)} ${26 * Math.sin(t * 20)}`), 7); }
    limb(P('M150 0 L112 -170 M70 -178 L132 -186'), 14, '#cfd6e4', 9);
    cel(P('M-214 -92 Q-120 -150 -20 -96 L20 -44 L86 -126 L128 -96 L70 0 L-90 0 Q-190 -20 -214 -92 Z'), c[0], c[1], 13);
    cel(rr(-180, -138, 176, 40, 20), '#3a2a3c', null, 11); cel(el(140, -126, 24, 24), '#ffe88a', null, 10);
    if (load) for (let i = 0; i < 3; i++) cel(rr(-228, -226 - i * 78, 116, 76, 12), ['#e8b36a', '#7ccfd0', '#f28f5c'][i], ['#bd8440', '#4aa0a5', '#c2623a'][i], 11, -8, -8);
    limb(P('M-60 -138 Q30 -120 40 -40'), 44, '#38519e'); cel(P('M-112 -140 Q-116 -262 -56 -272 Q8 -266 0 -140 Z'), c[2], c[3], 12); limb(P('M-40 -240 Q40 -200 92 -186'), 28, c[2]);
    cel(el(-44, -330, 58, 58), '#f0bd8c', '#cf8f60', 11, -8, -8); cel(P('M-108 -326 Q-110 -406 -44 -406 Q22 -404 20 -332 Z'), c[0], c[1], 12, -8, -10); g.fillStyle = INK; g.fill(el(-10, -318, 7, 10)); ink(P('M-24 -292 Q-8 -284 4 -294'), 7);
  });
}
// ───── 사장님
function boss(x, y, s, o = {}) {
  const t = o.t || 0, j = o.laugh ? Math.abs(Math.sin(t * 13)) * 18 : 0, SK = '#f2bd8b', SS = '#d08e5e';
  at(x, y - j, s, (o.r || 0) + (o.laugh ? Math.sin(t * 6.5) * .035 : 0), () => {
    cel(P('M-250 40 Q-250 -300 -110 -350 L110 -350 Q250 -300 250 40 Z'), '#b14fc0', '#81308f', 15, -26, -20);
    cel(P('M-130 40 L-120 -230 Q0 -190 120 -230 L130 40 Z'), '#fff', '#cfd6ea', 12); word('PHỞ', 0, -84, 78, '#e8382f', { w: 0, font: 'Bungee' });
    limb(P('M-200 -260 Q-370 -170 -214 -60'), 62, '#b14fc0', 13); cel(el(-196, -58, 46, 42), SK, SS, 12, -8, -8);
    if (o.point) { limb(P('M200 -260 Q330 -300 350 -470'), 62, '#b14fc0', 13); cel(el(352, -490, 48, 46), SK, SS, 12, -8, -8); limb(P('M352 -520 L356 -590'), 20, SK, 10); }
    else { limb(P('M200 -260 Q370 -170 214 -60'), 62, '#b14fc0', 13); cel(el(196, -58, 46, 42), SK, SS, 12, -8, -8); }
    cel(P('M-40 -390 L40 -390 L46 -330 Q0 -300 -46 -330 Z'), SS, null, 11);
    cel(P('M-176 -590 Q-190 -380 0 -368 Q190 -380 176 -590 Z'), SK, SS, 15, -14, -10);
    g.fillStyle = 'rgba(240,90,90,.55)'; g.fill(el(-112, -462, 34, 22)); g.fill(el(112, -462, 34, 22));
    if (o.laugh) { ink(P('M-112 -508 Q-72 -556 -34 -508'), 14); ink(P('M34 -508 Q72 -556 112 -508'), 14); const p = P(`M-78 -474 Q0 -458 78 -474 Q74 ${-388 + j * .6} 0 ${-388 + j * .6} Q-74 ${-388 + j * .6} -78 -474 Z`); g.fillStyle = '#a81f33'; g.fill(p); g.save(); g.clip(p); g.fillStyle = '#fff'; g.fillRect(-90, -484, 180, 32); g.fillStyle = '#ff8b94'; g.fill(el(0, -384, 48, 30)); g.restore(); ink(p, 11);
      for (const k of [-1, 1]) at(k * 172, -530 + j, 1, k * -.6, () => cel(P('M0 -30 Q24 4 0 20 Q-24 4 0 -30 Z'), '#8fe3ff', null, 8)); }
    else { g.fillStyle = INK; g.fill(el(-70, -512, 14, 20)); g.fill(el(70, -512, 14, 20)); ink(P('M-40 -450 Q0 -420 40 -450'), 12); }
    cel(P('M-184 -500 Q-200 -640 0 -650 Q200 -640 184 -500 Q150 -580 0 -584 Q-150 -580 -184 -500 Z'), '#3a2433', null, 12); g.translate(0, -30); const hat = P('M0 -860 Q30 -850 60 -810 L330 -578 Q0 -500 -330 -578 L-60 -810 Q-30 -850 0 -860 Z'); cel(hat, '#ffe2a0', '#dba655', 16, -34, -16); g.save(); g.clip(hat); for (let i = 1; i < 5; i++) ink(P(`M${-80 * i} ${-850 + i * 72} Q0 ${-800 + i * 84} ${80 * i} ${-850 + i * 72}`), 6, '#c48a3c'); g.restore();
  });
}
// ───── 하노이 거리(미리 그려 두는 배경)
function layer(w, h, f) { const c = new OffscreenCanvas(w, h); on(c.getContext('2d'), f); return c; }
const BG = {};
function house(x, w, h, c, k) {
  const y = 1500 - h; cel(rr(x, y, w, h + 60, 6), c[0], c[1], 13, -26, 0);
  cel(P(`M${x - 18} ${y} L${x + w + 18} ${y} L${x + w + 4} ${y - 44} L${x - 4} ${y - 44} Z`), c[2], null, 12);
  if (k % 2) cel(P(`M${x + 20} ${y - 44} L${x + w / 2} ${y - 150} L${x + w - 20} ${y - 44} Z`), '#d9573c', '#a83a2c', 12);
  for (let yy = y + 60, n = 0; yy < 1080; yy += 250, n++) {
    const ww = (w - 100) / 2;
    for (const i of [0, 1]) { const wx = x + 36 + i * (ww + 28); cel(P(`M${wx} ${yy + 150} V${yy + 40} Q${wx + ww / 2} ${yy - 14} ${wx + ww} ${yy + 40} V${yy + 150} Z`), (n + i + k) % 3 ? '#ffd877' : '#3d3566', null, 10); cel(rr(wx - 16, yy + 36, 24, 114, 4), c[2], null, 7); cel(rr(wx + ww - 8, yy + 36, 24, 114, 4), c[2], null, 7); }
    ink(P(`M${x + 14} ${yy + 168} H${x + w - 14}`), 13); for (let b = x + 26; b < x + w - 14; b += 26) ink(P(`M${b} ${yy + 126} V${yy + 168}`), 5); ink(P(`M${x + 14} ${yy + 126} H${x + w - 14}`), 8);
    if ((n + k) % 2 === 0) for (let i = 0; i < 4; i++) cel(el(x + 50 + i * 34, yy + 122, 28, 20), '#4bbf63', '#2c8d4a', 8, -4, -5);
  }
}
function awning(x, y, w, a, b) { const n = Math.round(w / 70), u = w / n; for (let i = 0; i < n; i++) cel(P(`M${x + i * u + 14} ${y} H${x + (i + 1) * u + 14 * (i === n - 1 ? -1 : 1)} L${x + (i + 1) * u} ${y + 90} q${-u / 2} 44 ${-u} 0 Z`), i % 2 ? a : b, null, 10); }
function buildBG() {
  BG.sky = layer(1500, H, () => {
    const s = g.createLinearGradient(0, 0, 0, 1400); s.addColorStop(0, '#e8483f'); s.addColorStop(.45, '#ff8a3c'); s.addColorStop(1, '#ffd36b'); g.fillStyle = s; g.fillRect(0, 0, 1500, H);
    g.fillStyle = 'rgba(255,240,170,.35)'; g.fill(el(750, 620, 380, 380)); g.fillStyle = '#ffe66b'; g.fill(el(750, 620, 290, 290)); g.fillStyle = '#fff3a8'; g.fill(el(730, 600, 230, 230));
    g.fillStyle = '#ffb765'; for (const [x, y, k] of [[180, 330, 1], [1220, 420, 1.2], [420, 850, .8], [1060, 900, .9]]) { g.fill(rr(x - 170 * k, y, 340 * k, 46, 23)); g.fill(rr(x - 90 * k, y - 38, 210 * k, 60, 30)); }
    g.fillStyle = '#c8494f'; for (let i = 0; i < 16; i++) g.fillRect(i * 100, 980 - rnd(i) * 200, 104, 900); g.fill(P('M700 860 L750 640 L800 860 Z')); });
  BG.street = layer(2100, H, () => {
    const q = g.createLinearGradient(0, 1440, 0, H); q.addColorStop(0, '#a8587a'); q.addColorStop(1, '#5e3468'); g.fillStyle = q; g.fillRect(0, 1480, 2100, 500);
    house(-40, 330, 1130, ['#ffc93d', '#e2952a', '#1d8f8a'], 1); house(290, 290, 860, ['#2fb9ac', '#1a8a88', '#fff0c8'], 2); 
    house(1090, 270, 780, ['#ff9a76', '#d9654f', '#2b6cae'], 3); house(1360, 340, 1040, ['#ffd65a', '#e2a02f', '#c9443c'], 4); house(1700, 420, 1200, ['#46c4b4', '#22938c', '#ffe7ad'], 5);
    for (const [x, w, a, sg] of [[-20, 300, '#e8382f', 'PHỞ BÒ'], [300, 270, '#2b6cae', 'CÀ PHÊ'], [1100, 250, '#1d8f8a', 'BÁNH MÌ'], [1380, 300, '#e8382f', 'PHỞ'], [1730, 360, '#d98a1f', 'BIA HƠI']]) {
      cel(rr(x + 26, 1230, w - 52, 280, 6), '#4a2747', null, 12); g.fillStyle = '#ffb84d'; g.fillRect(x + 40, 1244, w - 80, 120); awning(x, 1160, w, a, '#fff3d6'); cel(rr(x + 20, 1060, w - 40, 92, 14), '#fff3d6', '#ecc98d', 11, -6, -8); word(sg, x + w / 2, 1106, 52, a, { w: 0, font: 'Bungee' }); }
    g.strokeStyle = 'rgba(255,220,180,.35)'; g.lineWidth = 8; for (let i = 0; i < 12; i++) g.stroke(P(`M${i * 190} 1560 h110 M${i * 190 - 60} 1700 h150`));
    cel(P('M-20 1500 H2120 V1540 H-20 Z'), '#e6b79a', null, 12); });
  BG.wall = layer(1500, H, () => {
    g.fillStyle = '#ffc64a'; g.fillRect(0, 0, 1500, H); g.fillStyle = '#f0a536'; for (let i = 0; i < 26; i++) g.fill(rr(rnd(i) * 1400, rnd(i + 50) * 1300, 60 + rnd(i + 9) * 120, 16, 8));
    g.fillStyle = '#1d8f8a'; g.fillRect(0, 1250, 1500, 700); g.fillStyle = '#167471'; for (let i = 0; i < 12; i++) g.fillRect(i * 130, 1270, 10, 700); ink(P('M0 1250 H1500'), 18);
    awning(-20, -10, 1560, '#e8382f', '#fff3d6');
    for (const [x, y] of [[90, 260], [1310, 300]]) cel(rr(x, y, 130, 170, 10), '#fff', '#ddd', 12); });
}
function lanterns(t, y = 210, dy = 0) {
  ink(P(`M-60 ${y - 60} Q540 ${y + 130} 1140 ${y - 60}`), 9);
  for (let i = 0; i < 5; i++) { const u = (i + .5) / 5, x = -60 + 1200 * u, yy = y - 60 + 190 * 2 * u * (1 - u); at(x, yy + dy, .9, Math.sin(t * 2 + i) * .1, () => { ink(P('M0 0 V26 M0 150 V200'), 9); g.fillStyle = 'rgba(255,210,90,.35)'; g.fill(el(0, 90, 120, 110)); cel(el(0, 90, 76, 64), i % 2 ? '#ffb52e' : '#f0352f', i % 2 ? '#e07d17' : '#b21d2b', 12, -14, -10); ink(P('M-28 34 Q-44 90 -28 146 M28 34 Q44 90 28 146'), 6); cel(rr(-34, 18, 68, 18, 6), '#ffd23c', null, 8); cel(rr(-34, 144, 68, 18, 6), '#ffd23c', null, 8); }); }
}
function street(px, t) { g.drawImage(BG.sky, -210 + px * .25, 0); g.drawImage(BG.street, -510 + px, 0); const f = g.createLinearGradient(0, 700, 0, 1500); f.addColorStop(0, 'rgba(255,190,110,.12)'); f.addColorStop(1, 'rgba(255,150,110,.42)'); g.fillStyle = f; g.fillRect(-300, -100, 1700, 1600); }
// ───── 지폐·지갑·동전
function note(x, y, s, r) { at(x, y, s, r, () => { cel(rr(-430, -210, 860, 420, 26), '#ff9fb0', '#e06a86', 16, -14, -16); ink(rr(-396, -176, 792, 352, 16), 8, '#b43d62'); g.fillStyle = '#ffd3d8'; g.fill(el(-215, 4, 138, 138)); for (let i = -2; i < 3; i++) at(-215, 74, 1, i * .5, () => cel(P('M0 -150 Q44 -70 0 0 Q-44 -70 0 -150 Z'), '#fff0f4', '#ff7f9f', 9, -8, 0)); word('50.000', 130, -40, 158, '#8d1f49', { w: 0 }); word('ĐỒNG', 130, 84, 84, '#8d1f49', { w: 0, font: 'Bungee' }); }); }
function coin(x, y, s, r, l = '₩') { at(x, y, s, 0, () => { g.scale(Math.max(.12, Math.abs(Math.cos(r))), 1); cel(el(0, 0, 60, 60), '#ffd23c', '#e5961c', 12, -8, -8); word(l, 0, 0, 66, '#b9670f', { w: 0, font: 'sans-serif' }); }); }
