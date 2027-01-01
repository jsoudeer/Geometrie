// Images de l'interface (IMAGES_INTERFACE.md, assets/ui/) : chaque nom écrit dans la liste s'affiche quelque part dans le jeu, et
// l'emoji reste tant que l'image n'existe pas.
const fs = require('fs'), path = require('path'); const { withPage, SHOTS } = require('./lib');
const doc = fs.readFileSync(path.join(__dirname, '../../IMAGES_INTERFACE.md'), 'utf8');
const noms = [...new Set([...doc.matchAll(/`((?:fond|monde|jeu|lieu|souvenir|decor|produit|histoire)-[a-z0-9-]+)`/g)].map(m => m[1]))];
withPage({ page: 'index_test.html', equipe: null, accueil: true, viewport: { width: 390, height: 780 } }, async page => {
  let bad = 0; const chk = (ok, m) => { console.log(ok ? '  ok' : '  ✘ ÉCHEC', m); if (!ok) bad++; };
  const ev = c => page.evaluate(x => window.__t.__eval(x), c);
  const nomsPresents = fs.existsSync(path.join(__dirname, '../../assets/ui')) ? fs.readdirSync(path.join(__dirname, '../../assets/ui')).filter(f => /\.png$/.test(f)).map(f => f.slice(0, -4)) : [];
  chk(nomsPresents.every(n => noms.includes(n)), 'les fichiers de assets/ui/ portent un nom de la liste ' + nomsPresents.filter(n => !noms.includes(n)).join());
  chk(JSON.stringify((await ev('Object.keys(UI_IMG)')).sort()) === JSON.stringify(nomsPresents.sort()), 'le jeu contient exactement les images déposées (' + nomsPresents.length + ')');
  await ev('UI_IMG = {}'); await ev("CAT_SPRITES.concat(BRAINROT_SPRITES).forEach(function(s){ (spriteSide(s) === 'cats' ? ownedCats : ownedBrain)[s.id] = true; }); showTab('jeux')");
  chk(await page.$$eval('.jeu-tuile .ui-picto', l => l.length === 11 && l.every(e => e.tagName === 'SPAN' && e.textContent.trim())), 'sans image : les emojis');
  // une petite image, reconnaissable par son nom
  await page.evaluate(l => { const c = document.createElement('canvas'); c.width = c.height = 40; const x = c.getContext('2d'), m = {}; l.forEach((n, i) => { x.fillStyle = `hsl(${i * 37 % 360} 70% 60%)`; x.fillRect(0, 0, 40, 40); m[n] = c.toDataURL() + '#' + n; }); window.__m = m; }, noms);
  await ev('UI_IMG = window.__m; 1');
  const vus = new Set(); const voir = async () => (await page.evaluate(() => { const r = [...document.querySelectorAll('img.ui-vraie')].filter(e => e.offsetParent).map(e => e.src); [document.body, document.getElementById('jeu-zone')].forEach(e => { const b = getComputedStyle(e).backgroundImage; if (/#/.test(b)) r.push(...b.match(/#[a-z0-9-]+(?="?\))/g) || []); }); return r.map(s => decodeURIComponent(s.split('#').pop())); })).forEach(n => vus.add(n));
  for (const t of ['brainrot', 'cats']) { await ev(`applyTheme('${t}'); showTab('home')`); await voir(); }
  await page.screenshot({ path: SHOTS + 'ui_accueil.png' });
  await ev("showTab('jeux')"); await voir(); await page.screenshot({ path: SHOTS + 'ui_jeux.png' });
  for (const j of ['tour', 'orchestre', 'expedition', 'carnet', 'marche']) { await ev(`jeuOuvrir('${j}')`); await voir(); }
  for (const k of [0, 6]) { await ev(`MA.etal = MARCHE_PRODUITS.slice(${k}, ${k + 6}).map(function(p){ return { p:p, prix:2 }; }); MA.cmd = [{ i:0, n:1 }]; marcheRendre()`); await voir(); }
  await page.screenshot({ path: SHOTS + 'ui_marche.png' });
  await ev("LIEUX.forEach(function(l){ l.sou.forEach(function(s){ expeSouvenirs().push(l.id + '-' + s[0]); }); }); jeuOuvrir('expedition'); expeAlbum()"); await voir(); await page.screenshot({ path: SHOTS + 'ui_album.png' });
  for (const n of noms.filter(x => /^histoire/.test(x))) { await ev(`jeuOuvrir('carnet'); carnetLire(jxParId('${n.slice(9)}'), 0)`); await voir(); }
  const jamais = noms.filter(n => !vus.has(n));
  chk(noms.length > 60 && !jamais.length, noms.length + ' noms dans la liste, tous affichés par le jeu ' + jamais.join(', '));
  chk(await ev("LIEUX.every(function(l){ return l.sou.every(function(s){ return !!UI_IMG['souvenir-' + l.id + '-' + s[0]]; }) && !!UI_IMG['lieu-' + l.id]; }) && JEUX.every(function(j){ return !!UI_IMG['jeu-' + j.id]; })"), 'rien d\'oublié dans la liste : tous les jeux, lieux et souvenirs y sont');
  console.log(bad ? 'ÉCHEC (' + bad + ')' : 'images_interface_check OK'); process.exitCode = bad ? 1 : 0;
});
