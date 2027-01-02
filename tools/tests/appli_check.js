// La page de l'application (tools/build.py --app) avec un faux téléphone : pas d'outils de test, aucune connexion, copie dans
// la mémoire du téléphone et remise en place, partage de la sauvegarde, bouton Retour d'Android.
const http = require('http'), fs = require('fs'), path = require('path');
const { execFileSync } = require('child_process'); const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '../..'), WWW = path.join(ROOT, 'app/www');
let bad = 0; const chk = (ok, msg) => { console.log(ok ? '  ok' : '  ✘ ÉCHEC', msg); if (!ok) bad++; };
const TYPES = { html: 'text/html; charset=utf-8', webp: 'image/webp', woff2: 'font/woff2', png: 'image/png' };
(async () => {
  const lire = (...o) => { execFileSync('python3', [path.join(ROOT, 'tools/build.py'), '--app', ...o]); return fs.readFileSync(path.join(WWW, 'index.html'), 'utf8'); };
  chk(!/débogage|DEBUG_CODE|unlock-all/.test(lire('--magasin')), 'version magasin : aucun outil de test');
  const html = lire();
  chk(/unlock-all-btn/.test(html) && !/serviceWorker|manifest\.webmanifest|googleapis/.test(html), 'version familiale : « Tout débloquer » derrière son code ; ni service worker, ni police d\'Internet');
  const srv = http.createServer((q, r) => { const f = path.join(WWW, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html')); fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'Content-Type': TYPES[f.split('.').pop()] || 'application/octet-stream' }); r.end(d); }); });
  await new Promise(r => srv.listen(0, r)); const url = 'http://localhost:' + srv.address().port + '/';
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }), ctx = await b.newContext({ viewport: { width: 393, height: 780 } });
  // faux téléphone : la « mémoire du téléphone » vit dans le test, pas dans la page
  let pref = null; const partage = [];
  await ctx.exposeFunction('__pref', v => { if (v !== undefined && v !== null) pref = v; return pref; });
  await ctx.exposeFunction('__partage', v => { partage.push(v); });
  await ctx.addInitScript(() => {
    window.__app = { reduit: 0 };
    window.Capacitor = { isNativePlatform: () => true, Plugins: {
      Preferences: { set: o => window.__pref(o.value), get: () => window.__pref().then(v => ({ value: v })) },
      Filesystem: { writeFile: o => window.__partage(o).then(() => ({ uri: 'file://' + o.path })) },
      Share: { share: o => window.__partage(o) },
      App: { addListener: (n, f) => { if (n === 'backButton') window.__app.retour = f; }, minimizeApp: () => { window.__app.reduit++; } } } };
    try { localStorage.getItem('geo_guides') === null && localStorage.setItem('geo_guides', '{"accueil":1,"boutique":1,"bataille":1,"serie":1}'); } catch (e) {}
  });
  // hasard fixé : sinon, plusieurs questions sans choix de suite, et l'attente entre deux « Nouvelle activité » épuisait les essais
  await ctx.addInitScript(() => { let g = 11; Math.random = () => (g = g*16807 % 2147483647)/2147483647; });
  const page = await ctx.newPage(), errs = [], dehors = [];
  page.on('pageerror', e => errs.push(e.message)); page.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  page.on('response', r => { if (r.status() >= 400) errs.push(r.status() + ' ' + r.url()); });
  page.on('request', q => { if (!q.url().startsWith(url) && !/^(data|blob):/.test(q.url())) dehors.push(q.url()); });
  await page.goto(url); await page.waitForTimeout(500); await page.click('#splash-start-btn'); await page.waitForTimeout(400); await page.click('.monde-maths'); await page.waitForTimeout(150);
  // répondre jusqu'à gagner une étoile
  for (let i = 0; i < 400 && await page.textContent('#starCount') === '0'; i++) {
    await page.evaluate(() => { const f = [...document.querySelectorAll('#practice-exercise > [id^=fam-]')].find(x => !x.hidden), c = [...f.querySelectorAll('.choice-btn')]; const g = c.find(x => x._ok) || c[0]; if (g) g.click(); const fb = f.querySelector('.feedback.tappable'); if (fb) fb.click(); else { const n = f.querySelector('[id$="-next"],[id$="-new"]'); if (n) { n.disabled = false; n.click(); } } });
    await page.waitForTimeout(150);
  }
  const etoiles = await page.textContent('#starCount'); await page.waitForTimeout(2400);
  chk(+etoiles > 0 && pref && JSON.parse(pref).brut.geo_stars === etoiles, 'la progression est recopiée dans la mémoire du téléphone (' + etoiles + ' ⭐)');
  const avant = pref; await page.waitForTimeout(2600); chk(pref === avant, 'pas de copie en boucle quand rien ne change');
  // le système a vidé la mémoire de la page
  await page.evaluate(() => { Storage.prototype.setItem = () => {}; localStorage.clear(); }); await page.goto(url); await page.waitForTimeout(1200);
  chk(await page.textContent('#starCount') === etoiles, 'mémoire de la page vidée : la progression revient');
  await page.click('#splash-start-btn'); await page.waitForTimeout(300);
  // sauvegarde : feuille de partage
  await page.click('#settings-btn'); chk(/version 0|version 1/.test(await page.evaluate(() => { const d = document.getElementById('about-more'); d.open = true; return d.innerText; })), 'À propos : version et confidentialité');
  await page.click('#open-save-btn'); await page.click('#save-file'); await page.waitForTimeout(200);
  chk(partage.length === 2 && JSON.parse(partage[0].data).commun.geo_stars === etoiles && partage[1].files[0].endsWith('.json') && /Copie envoyée/.test(await page.textContent('#save-msg')), 'copie envoyée par la feuille de partage');
  // bouton Retour
  const retour = async () => { await page.evaluate(() => window.__app.retour()); await page.waitForTimeout(150); };
  await retour(); chk(await page.evaluate(() => document.getElementById('info-overlay').hidden), 'Retour ferme la fenêtre ouverte');
  const ecran = () => page.evaluate(() => document.body.dataset.ecran);
  await page.click('#stars-btn'); await retour(); chk(await ecran() === 'home', 'Retour quitte la Boutique pour l\'écran d\'avant');
  await page.click('.monde-maths'); await page.click('#menu-btn'); await retour(); chk(await page.evaluate(() => document.getElementById('main-nav').hidden) && await ecran() === 'practice', 'Retour ferme le menu');
  await retour(); chk(await ecran() === 'home', 'Retour depuis les exercices : l\'accueil');
  await page.click('#acc-jeux'); await page.click('[data-jeu="tour"]'); await retour(); const e1 = await ecran(); await retour(); chk(e1 === 'jeux' && await ecran() === 'home' && await page.evaluate(() => window.__app.reduit) === 0, 'Retour depuis un jeu : la liste des jeux, puis l\'accueil');
  await retour(); chk(await page.evaluate(() => window.__app.reduit) === 1, 'Retour depuis l\'accueil : l\'application se met de côté');
  chk(!dehors.length, 'aucune connexion vers l\'extérieur ' + dehors.slice(0, 3).join(' ')); chk(!errs.length, 'aucune erreur ' + [...new Set(errs)].slice(0, 3).join(' | '));
  await b.close(); srv.close(); console.log(bad ? 'ÉCHEC (' + bad + ')' : 'appli_check OK'); process.exit(bad ? 1 : 0);
})();
