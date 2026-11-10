// Animations d'explication (Réglages → Animations : oui / non pour chacune) et pliage de symétrie à la correction :
// - Compléter la symétrie : réussi → la moitié se plie et toutes les cases sont entourées en vert ; raté pour de bon →
//   pliage sur SA figure (cases en trop / oubliées en rouge), puis la figure complétée s'affiche ;
// - Axes de symétrie, Quizz « vrai axe ? » et « choisir le dessin complété » : pliage + verdict après la réponse ;
// - animation « symétrie » désactivée : aucun pliage, solution tout de suite ; « patron » désactivée : solide plié aussitôt.
const { withPage } = require('./lib');
withPage({ page: 'index_test.html' }, async (page) => {
  let bad = 0; const chk = (ok, msg) => { console.log(ok ? '  ok' : '  ✘ ÉCHEC', msg); if (!ok) bad++; };
  const ev = c => page.evaluate(x => window.__t.__eval(x), c);
  const n = sel => page.evaluate(s => document.querySelectorAll(s).length, sel);
  // 1. Réglages : une rangée Oui / Non par animation, mémorisée
  await page.click('#settings-btn');
  chk(await n('#anim-settings .level-row') === 3, 'Réglages : 3 animations réglables (patrons, symétrie, déformer)');
  await page.evaluate(() => document.querySelectorAll('#anim-row-patron .level-btn')[1].click());
  chk(await ev('animOn("patron")') === false && JSON.parse(await page.evaluate(() => localStorage.getItem('geo_anims'))).patron === false, 'Non : patron désactivé et mémorisé');
  chk(await ev('animOn("symetrie")') === true, 'les autres restent activées');
  await page.click('#settings-close');
  // 2. Compléter la symétrie, réussi
  await ev(`globalLevel=1; generateFamilyQuestion('atelier-sym'); atSym.mine = atSym.solution.map(function(r){ return r.slice(); }); atSymDraw(false); 0`);
  const need = await ev('atSym.solution.reduce(function(s,r){ return s + r.filter(Boolean).length; }, 0)');
  await page.click('#at-atelier-sym-check');
  await page.waitForTimeout(500);
  chk(await n('#at-atelier-sym-svg .sym-fold') === 1, 'symétrie réussie : la moitié se plie');
  await page.screenshot({ path: '/tmp/geo_tests/sym_pliage_milieu.png' });
  await page.waitForTimeout(1300);
  chk(await n('#at-atelier-sym-svg .sym-mark.sym-ok') === need && await n('#at-atelier-sym-svg .sym-bad') === 0, 'symétrie réussie : ' + need + ' cases entourées en vert');
  await page.screenshot({ path: '/tmp/geo_tests/sym_pliage_fin.png' });
  // 3. Compléter la symétrie, raté pour de bon
  await ev(`generateFamilyQuestion('atelier-sym'); 0`);
  for (let i = 0; i < 3; i++) {
    await ev(`atSym.mine = atSym.solution.map(function(r){ return r.map(function(v){ return !v; }); }); atSymDraw(false); 0`);
    await page.click('#at-atelier-sym-check'); await page.waitForTimeout(150);
  }
  await page.waitForTimeout(1600);
  chk(await n('#at-atelier-sym-svg .sym-bad') > 0, 'symétrie ratée : pliage sur sa figure, erreurs en rouge');
  await page.screenshot({ path: '/tmp/geo_tests/sym_pliage_rate.png' });
  await page.waitForTimeout(2200);
  chk(await ev('JSON.stringify(atSym.mine)===JSON.stringify(atSym.solution)') && await n('#at-atelier-sym-svg .sym-fold') === 0, 'puis la figure complétée s\'affiche');
  // 4. Axes de symétrie, réussi
  await ev(`globalLevel=0; generateFamilyQuestion('atelier-axe'); atAxe.truth.forEach(function(a){ atAxe.sel[a]=true; }); atAxeDraw(null); 0`);
  await page.click('#at-atelier-axe-check'); await page.waitForTimeout(1800);
  chk(await n('#at-atelier-axe-svg .sym-fold') === 1 && await n('#at-atelier-axe-svg .sym-ok') > 0 && await n('#at-atelier-axe-svg .sym-bad') === 0, 'axes : pliage sur le vrai axe, cases en vert');
  chk(/superposent/.test(await page.evaluate(() => (document.querySelector('#at-atelier-axe-svg .sym-verdict') || {}).textContent || '')), 'axes : verdict « les deux moitiés se superposent »');
  await page.screenshot({ path: '/tmp/geo_tests/sym_axe.png' });
  // 5. Quizz « vrai axe ? » et « choisir le dessin complété »
  for (const t of ['symVrai', 'symVisuel']) {
    await ev(`globalLevel=2; forcedQcmType='${t}'; generateFamilyQuestion('qcm'); forcedQcmType=null; 0`);
    await page.evaluate(() => { const b = [...document.querySelectorAll('#m4-choices .choice-btn')].find(x => x._ok); b.click(); });
    await page.waitForTimeout(1800);
    chk(await n('#m4Svg .sym-fold') === 1 && await n('#m4Svg .sym-verdict') === 1, t + ' : pliage et verdict après la réponse');
    await page.screenshot({ path: '/tmp/geo_tests/sym_' + t + '.png' });
  }
  // 6. symétrie désactivée : pas de pliage, solution tout de suite
  await ev('setAnimOn("symetrie", false); 0');
  await ev(`globalLevel=1; generateFamilyQuestion('atelier-sym'); 0`);
  for (let i = 0; i < 3; i++) {
    await ev(`atSym.mine = atSym.solution.map(function(r){ return r.map(function(v){ return !v; }); }); atSymDraw(false); 0`);
    await page.click('#at-atelier-sym-check'); await page.waitForTimeout(100);
  }
  chk(await n('#at-atelier-sym-svg .sym-fold') === 0 && await ev('JSON.stringify(atSym.mine)===JSON.stringify(atSym.solution)'), 'symétrie désactivée : solution tout de suite, sans pliage');
  await ev(`forcedQcmType='symVrai'; globalLevel=2; generateFamilyQuestion('qcm'); forcedQcmType=null; 0`);
  await page.evaluate(() => document.querySelector('#m4-choices .choice-btn').click());
  await page.waitForTimeout(600);
  chk(await n('#m4Svg .sym-fold') === 0, 'symétrie désactivée : pas de pliage dans le Quizz');
  // 7. patron désactivé : le solide est plié aussitôt
  await ev(`generateFamilyQuestion('net'); 0`);
  await page.evaluate(() => document.querySelector('#m3-choices .choice-btn').click());
  await page.waitForTimeout(400);
  chk(await page.evaluate(() => !document.getElementById('m3-replay').hidden), 'patron désactivé : solide plié tout de suite');
  console.log(bad ? 'ÉCHEC' : 'pedagogie_check OK'); process.exit(bad ? 1 : 0);
});
