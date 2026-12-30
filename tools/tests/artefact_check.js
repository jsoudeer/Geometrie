// Version Claude (build.py --page) : page + 6 paquets d'images, ouverte dans un cadre isolé comme sur claude.ai.
const http = require('http'), fs = require('fs'), os = require('os'), path = require('path');
const { execFileSync } = require('child_process');
const { chromium } = require('playwright');
(async () => {
  let bad = 0; const chk = (ok, m) => { console.log(ok ? '  ok' : '  ✘', m); if (!ok) bad++; };
  const D = fs.mkdtempSync(path.join(os.tmpdir(), 'artefact-'));
  execFileSync('python3', [path.resolve(__dirname, '../build.py'), '--page', D]);
  const files = fs.readdirSync(D);
  chk(files.length === 7 && files.every(f => fs.statSync(path.join(D, f)).size < 8e6), 'une page et 6 paquets, chacun loin des 16 Mo : ' + files.map(f => f + ' ' + Math.round(fs.statSync(path.join(D, f)).size / 1000) + ' Ko').join(', '));
  const srv = http.createServer((q, r) => {
    if (q.url === '/') { r.setHeader('Content-Type', 'text/html'); return r.end('<iframe sandbox="allow-scripts allow-same-origin allow-forms" src="/index.html" style="border:0;width:390px;height:780px"></iframe>'); }
    const f = path.join(D, path.basename(q.url)); if (!fs.existsSync(f)) { r.statusCode = 404; return r.end(); }
    r.setHeader('Content-Type', f.endsWith('.js') ? 'text/javascript; charset=utf-8' : 'text/html; charset=utf-8'); r.end(fs.readFileSync(f));
  });
  await new Promise(r => srv.listen(0, r));
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }), p = await b.newPage({ viewport: { width: 406, height: 800 } }), errs = [];
  p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:' + srv.address().port + '/');
  const f = p.frames()[1]; await f.waitForSelector('#splash-start-btn');
  await f.waitForSelector('.sp-split', { timeout: 8000 }).catch(() => {});
  chk(await f.evaluate(() => !!document.querySelector('.sp-split')), "image d'accueil affichée");
  await f.click('#splash-start-btn');
  const page = fs.readFileSync(D + '/index.html', 'utf8'), noms = [...new Set([...page.matchAll(/KVB_IMG\["([^"]+)"\]/g)].map(m => m[1]))];
  const vues = await f.evaluate(async L => (await Promise.all(L.map(n => new Promise(r => { const i = new Image(); i.onload = () => r(1); i.onerror = () => r(0); i.src = KVB_IMG[n] || ''; if (!KVB_IMG[n]) r(0); })))).reduce((a, x) => a + x, 0), noms);
  chk(noms.length > 200 && vues === noms.length, 'les ' + vues + ' images du jeu sont dans les paquets et lisibles');
  chk(!/IMG_BASE\+/.test(page), 'aucune adresse vers le dossier du dépôt');
  chk(errs.length === 0, 'PAGE ERRORS: ' + errs.length);
  await b.close(); srv.close(); fs.rmSync(D, { recursive: true });
  console.log(bad ? 'ÉCHEC' : 'OK'); process.exit(bad ? 1 : 0);
})();
