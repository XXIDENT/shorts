// node render.cjs job.json : 캔버스 프레임을 ffmpeg로 보낸다
const { chromium } = require('playwright'), { spawn } = require('child_process'), fs = require('fs');
(async () => {
  const j = JSON.parse(fs.readFileSync(process.argv[2])), b64 = (f) => fs.readFileSync(f).toString('base64');
  const b = await chromium.launch(), pg = await b.newPage(); pg.on('pageerror', (e) => console.log('JS', e.message));
  await pg.setContent('<canvas id=c width=1080 height=1920></canvas>');
  for (const n in j.fonts) await pg.evaluate(async ([n, d]) => { const x = new FontFace(n, `url(data:font/ttf;base64,${d})`); document.fonts.add(await x.load()); }, [n, b64(j.fonts[n])]);
  await pg.addScriptTag({ content: j.js.map((f) => fs.readFileSync(f, 'utf8')).join('\n') + '\nwindow.go=(c,e)=>{g=document.getElementById("c").getContext("2d",{willReadFrequently:true});CUES=c;END=e;buildBG();return plan()};window.shot=(t)=>{draw(t);return document.getElementById("c").toDataURL("image/jpeg",.93).slice(23)};window.IMG={};window.load=async(n,d)=>{const i=new Image();i.src=d;await i.decode();IMG[n]=await createImageBitmap(i)}' });
  for (const n in j.images || {}) await pg.evaluate(([n, d]) => load(n, d), [n, `data:image/${/png$/.test(j.images[n]) ? 'png' : 'jpeg'};base64,` + b64(j.images[n])]);
  const cuts = await pg.evaluate(([c, e]) => go(c, e), [j.cues, j.end]); fs.writeFileSync(j.out + '.cuts.json', JSON.stringify(cuts)); console.log('길이', j.end, '컷', cuts.join(' '));
  if (j.frames) for (const t of j.frames) fs.writeFileSync(`${j.dir}/f${t.toFixed(2).padStart(5, '0')}.jpg`, Buffer.from(await pg.evaluate((t) => shot(t), t), 'base64'));
  else {
    const f = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-c:v', 'mjpeg', '-r', '30', '-i', '-', '-c:v', 'libx264', '-crf', '19', '-preset', 'medium', '-pix_fmt', 'yuv420p', j.out], { stdio: ['pipe', 'inherit', 'inherit'] });
    for (let i = 0; i < Math.floor(j.end * 30); i++) if (!f.stdin.write(Buffer.from(await pg.evaluate((t) => shot(t), i / 30), 'base64'))) await new Promise((r) => f.stdin.once('drain', r));
    f.stdin.end(); await new Promise((r) => f.on('close', r));
  }
  await b.close();
})().catch((e) => { console.error(e); process.exit(1); });
