// 베트남 편 장면. CUES = [{s,e,words:[[시작,길이,글자]...]}], END = 전체 길이
let CUES = [], END = 20;
function cam(z, cx, cy, f, r = 0) { g.save(); g.translate(W / 2, H / 2); g.rotate(r); g.scale(z, z); g.translate(-cx, -cy); f(); g.restore(); }
const shake = (t, a) => [Math.sin(t * 71) * a, Math.cos(t * 83) * a];
const S = [
  { line: 0, from: 0, draw(u, d, t) { // 첫 화면: 놀란 모니와 화면 가득한 쌀국수
    const k = eio(u / d); cam(1.02 + .1 * k, 540, 960 + 20 * k, () => {
      street(-40 * k, t); lanterns(t, 400); 
      moni(540, 1450, 1.12, { t, eyes: 'wide', mouth: 'scream', legs: 0, shadow: 0, L: [-330, -600 + Math.sin(t * 16) * 26], R: [330, -600 - Math.sin(t * 16) * 26], head: { x: 0, y: -540, r: Math.sin(t * 5) * .03 } });
      bowl(540, 1270, 1.17, { sticks: 1 }); steam(540, 1180, 1, t, 3); });
    word('얼마?!', 540, 250, 300, '#fff', { s: 1 + .06 * Math.sin(t * 9) * Math.exp(-u * 1.5) + .04, r: -.05, w: 64 }); } },
  { line: 1, from: 0, draw(u, d, t) { // 가격표로 돌진
    const k = eio(u / (d * .85)); cam(lerp(1, 1.36, k), 540, lerp(960, 850, k), () => {
      g.drawImage(BG.wall, -210, 0); 
      at(540, 330, 1, Math.sin(t * 3) * .02, () => { ink(P('M-250 0 V130 M250 0 V130'), 14); cel(rr(-400, 120, 800, 620, 30), '#2d4a3e', '#1c332b', 20, -16, -16); ink(rr(-372, 148, 744, 564, 18), 12, '#b9793c'); word('PHỞ BÒ', 0, 262, 128, '#ffe9a8', { w: 0, font: 'Bungee' }); word('소고기 쌀국수', 0, 390, 84, '#ffffff', { w: 0, font: 'Jua' }); word('50.000', 0, 560, 232, '#ff5a45', { w: 26, ink: '#fff' }); });
      moni(540, 1900, 1.0, { t, eyes: 'round', mouth: 'flat', legs: 0, shadow: 0, L: [-190, -240], R: [190, -240], head: { x: 0, y: -520, r: .05 } }); }); } },
  { line: 1, word: '오만', draw(u, d, t) { // 화면이 깨질 만큼 놀람
    const [a, b] = shake(t, 9 * Math.exp(-u * 1.2)); cam(1 + .16 * eo(u / .25) + .05 * u, 540 + a, 960 + b, () => { burst(540, 900, '#ff3d3d', '#ffb02e', 18, t);
      moni(540, 2060, 2.0, { t, eyes: 'dot', mouth: 'scream', crack: u > .25, legs: 0, shadow: 0, sweat: 1, L: [-262, -470], R: [262, -470], head: { x: 0, y: -520 } }); });
    word('50,000원?!', 540, 300, 190, '#ffe14a', { s: back(u / .25), r: -.06, w: 48 }); } },
  { line: 2, from: 0, draw(u, d, t) { // 지갑 털기, 뒤로 오토바이
    cam(1.12, 540 + 40 * eio(u / d), 1010, () => { street(-60 - 90 * u, t); 
      moto(-300 + 1150 * u, 1510, .82, ['#2b6cae', '#1c4c86', '#fff', '#cdd3e6'], t, 1); moto(1500 - 900 * u, 1500, .74, ['#e8382f', '#ad2027', '#ffd23c', '#dd9b1f'], t);
      const j = Math.sin(t * 24) * 26; moni(540, 1680, 1.18, { t, eyes: 'sad', mouth: 'wavy', L: [-190, -760 + j], R: [190, -760 + j], head: { x: 0, y: -450, r: Math.sin(t * 12) * .03 }, behind: 1, sweat: 1 });
      at(540, 850 + j * 1.2, 1.3, Math.sin(t * 24) * .06, () => { cel(P('M-190 -10 L190 -10 L170 -190 L-170 -190 Z'), '#a5623a', '#78401f', 15, -14, 10); cel(P('M-190 -10 L-160 60 L160 60 L190 -10 Z'), '#7a4122', null, 14); ink(P('M-150 -166 H150'), 6, '#ffd9a0'); });
      const q = clamp((u - .15) / .75); coin(540 + 330 * q, 900 - 260 * q + 1050 * q * q, .95, t * 12);
      at(270 + Math.sin(t * 5) * 60, 860 - 420 * clamp(u / d), 1, Math.sin(t * 4) * .3, () => { const f = Math.abs(Math.sin(t * 26)); for (const m of [-1, 1]) { g.save(); g.scale(m * (.35 + .65 * f), 1); cel(P('M0 0 Q70 -80 100 -16 Q96 34 0 14 Z'), '#e8dcc4', '#bda88a', 9); g.restore(); } cel(el(0, 4, 14, 32), '#8b7355', null, 8); }); }); } },
  { line: 3, from: 0, draw(u, d, t) { // 사장님 폭소
    cam(1.0 + .12 * eio(u / d), 540, 900, () => { g.drawImage(BG.wall, -260 + 40 * u, 0); boss(560, 1560, 1.38, { t, laugh: 1, point: 0 });
      cel(P('M-100 1500 H1200 V2000 H-100 Z'), '#c97a43', '#9c5427', 18, 0, -40); bowl(230, 1500, .36, { t }); bowl(860, 1510, .36, { t }); steam(230, 1470, .5, t, 2); steam(860, 1480, .5, t + .3, 2); });
    [[210, 420, -.25], [890, 520, .2], [250, 830, -.12]].forEach(([x, y, r], i) => u > i * .16 && word('하하!', x, y + Math.sin(t * 14 + i) * 12, 130 - i * 8, ['#fff', '#ffe14a', '#fff'][i], { r, s: back((u - i * .16) / .2) })); } },
  { line: 4, from: 0, draw(u, d, t) { // 원이 아니다
    cam(1.0 + .05 * u, 540, 960, () => { burst(540, 760, '#5b3fb8', '#6f52d1', 16, t); word('원', 540, 500, 520, '#fff', { w: 80, r: Math.sin(t * 4) * .03 });
      moni(540, 1850, 1.35, { t, eyes: 'hmm', mouth: 'flat', legs: 0, shadow: 0, L: [-210, -230], R: [205, -330], head: { x: 0, y: -520, r: .12 } }); });
    const k = clamp((u - .55) / .12), m = clamp((u - .7) / .12); if (k > 0) ink(P(`M260 230 L${lerp(260, 820, k)} ${lerp(230, 770, k)}`), 96); if (m > 0) ink(P(`M820 230 L${lerp(820, 260, m)} ${lerp(230, 770, m)}`), 96);
    if (k > 0) ink(P(`M260 230 L${lerp(260, 820, k)} ${lerp(230, 770, k)}`), 62, '#ff3d3d'); if (m > 0) ink(P(`M820 230 L${lerp(820, 260, m)} ${lerp(230, 770, m)}`), 62, '#ff3d3d'); } },
  { line: 4, word: '베트남', draw(u, d, t) { // 5만 동 지폐
    cam(1.02 + .05 * u, 540, 960, () => { street(-120 - 40 * u, t); const k = back(u / .3); 
      moni(540, 1700, 1.3, { t, eyes: 'wide', mouth: 'talk', legs: 0, shadow: 0, L: [-300, -690], R: [300, -690], behind: 1, head: { x: 0, y: -430, r: Math.sin(t * 5) * .03 } });
      note(540, lerp(-300, 520, k), 1.08, -.05 + Math.sin(t * 4) * .02); for (const i of [-1, 1]) cel(el(540 + i * 390, 790, 62, 58), '#fff1d0', '#e6bf8c', 13, -10, -12); }); } },
  { line: 5, from: 0, draw(u, d, t) { // 정답
    cam(1.0 + .04 * u, 540, 960, () => { burst(540, 760, '#12b3a2', '#2fd0b8', 20, t);
      for (let i = 0; i < 14; i++) { const q = (t * .55 + rnd(i)) % 1; coin(60 + rnd(i + 20) * 960, -120 + q * 2200, .8 + rnd(i + 3) * .5, t * 7 + i); }
      const j = Math.abs(Math.sin(t * 9)) * 60; moni(540, 1420 - j, 1.12, { t, eyes: 'happy', mouth: 'laugh', blush: 1, legs: 0, shadow: 0, L: [-320, -640], R: [320, -640], head: { x: 0, y: -500, r: Math.sin(t * 9) * .07 } });
      bowl(540, 1330 - j * .25, 1.05, { sticks: 1 }); });
    word('5만 동 =', 540, 200, 110, '#fff', { font: 'Jua', s: back(u / .2) }); const w = CUES[5].words.find((x) => /이천|2/.test(x[2])), r = u - (w ? w[0] - CUES[5].s : .8); 
    if (r > 0) word('약 2,800원', 540, 400, 212, '#ffe14a', { s: back(r / .28), r: -.04, w: 54 }); else word('???', 540, 400, 230, '#fff', { s: 1 + .05 * Math.sin(t * 20), w: 54 }); } },
  { line: 6, from: 0, draw(u, d, t) { // 후루룩, 면이 점점 올라감
    const k = u / d; cam(1.1 + .12 * eio(k), 540, 930, () => { street(60 + 20 * u, t); lanterns(t, 330);
      const done = k > .62, y = 1310; moni(540, 1650, 1.4, { t, eyes: done ? 'happy' : 'shut', mouth: done ? 'laugh' : 'slurp', blush: 1, legs: 0, shadow: 0, L: [-300, -230], R: [300, done ? -560 : -300], head: { x: 0, y: -520, r: Math.sin(t * 10) * .02 } });
      if (!done) for (let i = -2; i < 3; i++) { const p = P(`M${540 + i * 8} 1016 Q${540 + i * 44 + Math.sin(t * 28 + i) * 20} 1160 ${540 + i * 62} ${y + 20}`); ink(p, 42); ink(p, 26, '#fff6df'); }
      bowl(540, y, 1.02, { empty: done }); if (done) for (let i = 0; i < 5; i++) at([170, 890, 120, 950, 850][i], [560, 500, 850, 800, 330][i], .8 + .4 * Math.sin(t * 12 + i * 2), t + i, () => cel(P('M0 -60 L16 -16 L60 0 L16 16 L0 60 L-16 16 L-60 0 L-16 -16 Z'), '#fff3a8', null, 10)); }); } },
  { line: 7, from: 0, draw(u, d, t) { // 빈 그릇 탑
    cam(lerp(1.35, 1.0, eo(u / 1.2)) + .14 * eio((u - 1.2) / 3), 540, lerp(1200, 960, eo(u / 1.2)) + 40 * eio((u - 1.2) / 3), () => { street(20 - 20 * u, t); lanterns(t, 300);
      cel(P('M-100 1500 H1200 V2000 H-100 Z'), '#c97a43', '#9c5427', 18, 0, -40);
      const n = Math.min(6, 1 + Math.floor(u / .22)); for (let i = 0; i < n; i++) bowl(805 + Math.sin(t * 3 + i) * i * 3.2, 1420 - i * 92 - (i === n - 1 ? (1 - back((u - (i - 1) * .22 - .22) / .2)) * 160 : 0), .46, { empty: 1 });
      moni(360, 1560, 1.12, { t, eyes: 'happy', mouth: 'talk', blush: 1, belly: 60, legs: 0, shadow: 0, L: [-150, -200], R: [250, -440 + Math.sin(t * 9) * 26], head: { x: 0, y: -500, r: -.06 } }); });
    word('몇 그릇?', 540, 240, 220, '#ffe14a', { r: -.04, s: back(u / .25), w: 54 });
    const w = CUES[7].words.find((x) => /구독/.test(x[2])), r = u - (w ? w[0] - CUES[7].s : 2.4); if (r > 0) at(540, 1290, back(r / .22) * (1 + .04 * Math.sin(t * 14)), -.03, () => { cel(rr(-230, -86, 460, 172, 60), '#ff2f3a', '#c01628', 18, -8, -14); word('구독', 0, 0, 128, '#fff', { w: 0 }); }); } },
];
function plan() { S.forEach((s) => { const c = CUES[s.line]; const w = s.word && c.words.find((x) => x[2].startsWith(s.word)); s.t0 = s.word ? (w ? w[0] - .05 : (c.s + c.e) / 2) : (s.line ? c.s - .08 : 0); }); S.forEach((s, i) => { s.t1 = i + 1 < S.length ? S[i + 1].t0 : END; }); return S.map((s) => +s.t0.toFixed(2)); }
function draw(t) {
  const s = S.find((x) => t < x.t1) || S[S.length - 1]; g.setTransform(1, 0, 0, 1, 0, 0); g.save(); s.draw(t - s.t0, s.t1 - s.t0, t); g.restore();
  const u = t - s.t0; if (s.t0 > 0 && u < .067) { g.fillStyle = `rgba(255,255,255,${.5 - u * 7})`; g.fillRect(0, 0, W, H); }
  for (const c of CUES) for (let i = 0; i < c.chunks.length; i++) { const [a, b, x] = c.chunks[i]; if (t >= a && t < b) word(x, 540, 1480, x.length > 9 ? 96 : 118, '#fff', { font: 'Jua', w: 34, s: lerp(.8, 1, eo((t - a) / .1)) }); }
}
