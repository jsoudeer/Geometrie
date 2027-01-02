// Sauvegarder / restaurer (sauvegarde.js) : fichier et code complets, restauration sur un autre appareil après accord, annulation,
// refus des fichiers qui ne sont pas des sauvegardes, rien d'écrasé par le jeu au rechargement.
const fs = require('fs');
const { withPage } = require('./lib');
let bad = 0; const chk = (ok, msg) => { console.log(ok ? '  ok' : '  ✘ ÉCHEC', msg); if (!ok) bad++; };
let copy = null, state = null;
const snap = page => page.evaluate(x => window.__t.__eval(x), `JSON.stringify({ stars:stars, cats:Object.keys(ownedCats).sort(), evo:evoCats, n:progEvents.length, lv:domLevels.calcul.lv, memo:memo, adv:btAdv.cats })`);
const openDlg = async page => { await page.click('#settings-btn'); await page.click('#open-save-btn'); await page.waitForTimeout(100); };
withPage({ page: 'index_test.html' }, async (page) => {
  const ev = c => page.evaluate(x => window.__t.__eval(x), c);
  await ev(`addStar(137); ownedCats.cat02=true; ownedCats.cat05=true; saveOwned(); evoCats.cat02=1; saveEvo(); btAdv.cats=12; btSaveAdv(); domLevel('calcul'); domLevels.calcul.lv=2; nivSave(); memo['qcm|tables']={due:dayNumber()+1,step:0}; memoSave(); for(var i=0;i<50;i++) progEvents.push([Date.now(),8,'qcm','calc',1,1]); 0`);
  state = await snap(page);
  await openDlg(page);
  const txt = await page.evaluate(() => document.getElementById('info-body').innerText);
  chk(/137 ⭐, 4 personnages, 50 réponses/.test(txt) && /Dernière copie : jamais/.test(txt), 'la fenêtre dit ce qui sera sauvegardé');
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('#save-file')]);
  copy = fs.readFileSync(await dl.path(), 'utf8');
  chk(/^kawaii-vs-brainrot-\d{4}-\d\d-\d\d\.json$/.test(dl.suggestedFilename()), 'fichier : ' + dl.suggestedFilename());
  const o = JSON.parse(copy);
  chk(o.app === 'kawaii-vs-brainrot' && o.v === 4 && o.version && o.commun.geo_stars === '137' && JSON.parse(o.parcours['maths-ce1'].geo_history).length === 50, 'copie complète, en deux parts (' + Object.keys(o.commun).length + ' + ' + Object.keys(o.parcours['maths-ce1']).length + ' éléments, ' + Math.round(copy.length / 1024) + ' Ko)');
  await page.screenshot({ path: '/tmp/geo_tests/sauvegarde.png' });
}).then(() => withPage({ page: 'index_test.html' }, async (page) => {
  // autre appareil, avec sa propre petite progression
  const ev = c => page.evaluate(x => window.__t.__eval(x), c);
  await ev('addStar(3); 0'); const mine = await snap(page);
  await openDlg(page);
  for (const [name, t] of [['texte quelconque', 'bonjour'], ['autre fichier JSON', '{"a":1}'], ['copie coupée', copy.slice(0, 200)], ['version future', JSON.stringify({ app: 'kawaii-vs-brainrot', v: 99, data: { geo_stars: '1' } })], ['vide', JSON.stringify({ app: 'kawaii-vs-brainrot', v: 1, data: { autre: 'x' } })]]) {
    await page.fill('#save-code', t); await page.click('#save-read');
    chk(await page.evaluate(() => !!document.querySelector('#save-confirm .save-error') && !document.getElementById('save-yes')), 'refusé : ' + name + ' — ' + await page.evaluate(() => document.getElementById('save-confirm').textContent));
  }
  await page.setInputFiles('#save-input', { name: 'copie.json', mimeType: 'application/json', buffer: Buffer.from(copy) }); await page.waitForSelector('#save-yes');
  const q = await page.evaluate(() => document.getElementById('save-confirm').innerText);
  chk(/137 ⭐, 4 personnages, 50 réponses/.test(q) && /remplace tout/.test(q), 'demande l\'accord avec le contenu : ' + q.replace(/\s+/g, ' ').slice(0, 170));
  await page.click('#save-no'); chk(await snap(page) === mine, '« Non » : rien ne change');
  await page.fill('#save-code', copy); await page.click('#save-read');
  await Promise.all([page.waitForNavigation(), page.click('#save-yes')]); await page.waitForFunction(() => window.__t); await page.waitForTimeout(300);
  await ev("domLevel('calcul'); 0");
  chk(await snap(page) === state, 'restauré à l\'identique : étoiles, personnages, évolutions, réponses, niveaux, mémoire, Aventure');
  await page.click('#splash-start-btn'); await page.waitForTimeout(500);
  await openDlg(page); await page.click('#save-undo'); await page.waitForSelector('#save-yes');
  await Promise.all([page.waitForNavigation(), page.click('#save-yes')]); await page.waitForFunction(() => window.__t); await page.waitForTimeout(300); await ev("domLevel('calcul'); 0");
  chk(await ev('stars') === 3 && await ev('progEvents.length') === 0, 'annuler la restauration : l\'état d\'avant revient');
  // clés étrangères ignorées
  chk(await ev(`Object.keys(saveParse(JSON.stringify({app:'kawaii-vs-brainrot',v:1,data:{geo_stars:'5',__proto__x:'1',autre:'2',geo_x:3}})).commun).join()`) === 'geo_stars', 'seules les données du jeu sont reprises');
  // jeu affiché dans le cadre d'un autre site (version Claude) : téléchargement bloqué, donc seulement le code à copier
  await page.evaluate(() => new Promise(r => { const f = document.createElement('iframe'); f.id = 'cadre'; f.src = location.pathname; f.style.cssText = 'width:390px;height:700px'; f.onload = r; document.body.appendChild(f); }));
  const fr = page.frames().find(f => f !== page.mainFrame()); await fr.waitForFunction(() => window.__t);
  const btns = await fr.evaluate(() => { document.getElementById('open-save-btn').click(); return [!!document.getElementById('save-file'), document.getElementById('save-copy').className]; });
  chk(!btns[0] && /primary/.test(btns[1]), 'dans un cadre : pas de faux « Fichier prêt », seulement « Copier le code »');
  console.log(bad ? 'ÉCHEC' : 'sauvegarde_check OK'); process.exit(bad ? 1 : 0);
}));
