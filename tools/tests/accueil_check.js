// Écran de démarrage, accueil (classe, matière), Mon espace, et navigation entre les écrans.
const { withPage, SHOTS } = require('./lib');
(async () => {
  let bad = 0; const chk = (ok, m) => { console.log(ok ? '  ok' : '  ✘ ÉCHEC', m); if (!ok) bad++; };
  const NOM = require('../../src/manifest.json').nom.replace('|', '');
  for (const [w, h] of [[390, 844], [360, 600], [1000, 700]]) await withPage({ page: 'index_test.html', viewport: { width: w, height: h }, splash: true }, async page => {
    await page.waitForTimeout(3000);
    const r = await page.evaluate(() => { const c = document.querySelector('.splash-card'), b = document.getElementById('splash-start-btn').getBoundingClientRect();
      return { nom: document.querySelector('.splash-title').textContent, titre: document.title, syms: document.querySelectorAll('#splash-bg span').length, vu: b.top >= 0 && b.bottom <= innerHeight, scroll: c.scrollHeight - c.clientHeight }; });
    chk(r.nom === NOM && r.titre === NOM && r.syms >= 18 && r.vu && r.scroll <= 1, `démarrage ${w}×${h} : « ${r.nom} », bouton visible sans défiler`);
    if (w === 390) await page.screenshot({ path: SHOTS + 'demarrage.png' });
  });
  await withPage({ page: 'index_test.html', depart: true, accueil: true, viewport: { width: 390, height: 780 } }, async page => {
    const ev = c => page.evaluate(x => window.__t.__eval(x), c), ecran = () => ev('ecranCourant()');
    chk(await ecran() === 'home', 'après « Commencer à jouer » : l\'accueil');
    chk(await page.$$eval('.acc-classe', l => l.map(b => b.textContent).join()) === 'CP,CE1,CE2,CM1,CM2' && await page.$$eval('.monde', l => l.length) === 4, 'cinq classes, quatre matières');
    chk(await page.$eval('.acc-classe[aria-pressed="true"]', b => b.textContent) === 'CE1' && await page.$$eval('.monde', l => l.length) === 4, 'au départ : CE1, et les quatre matières');
    await page.click('.acc-classe:nth-child(5)'); await page.click('.monde-francais'); await page.waitForFunction(() => window.__t && window.__t.__eval('PARCOURS') === 'francais-cm2'); await page.waitForTimeout(300); chk(await ecran() === 'practice' && await page.$eval('#practice-exercise', e => e.offsetHeight > 100), 'Français CM2 : il s\'ouvre sur sa Séance du jour');
    await page.click('#home-btn'); await page.click('.acc-classe:nth-child(3)'); chk(await page.evaluate(() => localStorage.getItem('geo_classe')) === 'ce2', 'CE2 : la classe est retenue');
    await page.reload(); await page.waitForTimeout(300); await page.click('#splash-start-btn'); await page.waitForTimeout(450);
    chk(await page.$eval('.acc-classe[aria-pressed="true"]', b => b.textContent) === 'CE2', 'classe retrouvée au lancement suivant'); await page.click('.acc-classe:nth-child(2)');
    await page.click('.monde-maths'); await page.waitForFunction(() => window.__t && window.__t.__eval('PARCOURS') === 'maths-ce1'); await page.waitForTimeout(300); chk(await ecran() === 'practice' && await ev('practiceMode') === 'seance' && await page.$eval('#practice-exercise', e => e.offsetHeight > 100), 'Maths CE1 : la Séance du jour');
    // la figure est dessinée à la bonne taille même si la question a été préparée écran caché
    await page.click('#home-btn'); chk(await ecran() === 'home', '🏠 ramène à l\'accueil');
    await page.click('#stars-btn'); await page.click('#tab-shop [data-back]'); chk(await ecran() === 'home', 'Boutique ouverte depuis l\'accueil : Retour y revient');
    await page.click('.monde-maths'); await page.bataille(); await page.bataille(); chk(await ecran() === 'practice', 'Bataille ouverte depuis les exercices : on y revient');
    await page.click('#home-btn'); await page.click('#acc-jeux'); await page.click('.jeu-tuile.large'); chk(await ecran() === 'battle', 'la bataille est dans les jeux'); await page.click('#tab-battle [data-back]'); chk(await ecran() === 'jeux', 'et on revient aux jeux');
    await page.click('#home-btn'); const g1 = await page.$eval('.monde-maths img', i => i.src); await page.click('#theme-toggle'); chk(await page.$eval('.monde-maths img', i => i.src) !== g1, 'changer de clan change les guides des matières');

    console.log('— Mon espace');
    await ev(`(function(){ progEvents = []; for(var i=0;i<20;i++) progEvents.push([Date.now(), 'calcul', 'qcm', 'calc', 1, i % 5 ? 1 : 0]); nivChoisir('calcul', 1); nivChoisir('temps', 2); })()`);
    await page.click('#acc-espace');
    chk(await page.$$eval('.esp-case', l => l.length) === 20 && await page.$eval('.esp-case[aria-current]', b => b.dataset.parcours) === 'maths-ce1', 'une grille de 4 matières × 5 classes, vingt cases, celle du moment est marquée');
    const th = await page.$$eval('.esp-theme', l => l.map(b => [b.dataset.theme, b.querySelector('.esp-points').textContent, Math.round(parseFloat(b.querySelector('i').style.width))]));
    chk(th.length === 12 && th.find(t => t[0] === 'calcul')[1] === '●●○' && th.find(t => t[0] === 'calcul')[2] === Math.round(100 * (1 + 1 / await ev("unitesMonNiveau().filter(function(u){ return unitDomain(u) === 'calcul'; }).length")) / 3) && th.find(t => t[0] === 'temps')[1] === '●●●' && th.find(t => t[0] === 'temps')[2] === 67, 'douze thèmes avec leur niveau et leur avancement (calcul : Moyen, une activité acquise)');
    chk(await page.$eval('.esp-case[aria-current]', b => parseInt(b.textContent)) === Math.round(await ev('bilanThemes().reduce(function(s, x){ return s + x.part; }, 0) / DOMAINS.length * 100')), 'la case donne la moyenne des thèmes');
    await page.click('.esp-theme[data-theme="calcul"]'); chk(/20 réponses, dont 80 %.*1 activité acquise sur/.test(await page.textContent('#info-body')), 'un thème touché : où il en est');
    await page.click('#esp-niveau .level-btn:nth-child(3)'); await page.check('#esp-fixe'); await page.keyboard.press('Escape');
    chk(await ev("domLevel('calcul')") === 2 && /●●● 🔒/.test(await page.textContent('.esp-theme[data-theme="calcul"]')), 'niveau changé et gardé');
    await ev("for(var i=0;i<8;i++) nivNoter('calcul', 2, false)"); chk(await ev("domLevel('calcul')") === 2, 'niveau gardé : huit erreurs ne le font pas bouger');
    await page.reload(); await page.waitForTimeout(300); chk(await ev("domLevels.calcul.lv === 2 && domLevels.calcul.fixe === 1"), 'et il est toujours gardé après un rechargement');
    await page.click('#splash-start-btn'); await page.waitForTimeout(450); await page.click('#acc-espace'); await page.click('.esp-theme[data-theme="calcul"]'); await page.uncheck('#esp-fixe'); await page.keyboard.press('Escape'); await ev("for(var i=0;i<4;i++) nivNoter('calcul', 2, false)"); chk(await ev("domLevel('calcul')") === 1, 'plus gardé : il redescend quand c\'est trop dur');
    await page.click('.esp-theme[data-theme="mesures"]'); await page.click('#esp-go'); chk(await ecran() === 'practice' && await ev('mission !== null') && await page.$$eval('#mission-pas i', l => l.length) === 5, '« 5 questions sur ce thème »');
    chk(await ev("unitDomain({ key:currentFamily, type:currentFamily === 'qcm' ? m4Current.typeId : null })") === 'mesures', 'elles portent bien sur ce thème');
    for (const [i, e] of [[1, 'shop'], [3, 'jeu'], [5, 'jeu']]) { await page.click('#home-btn').catch(() => {}); await ev("showTab('espace')"); await page.click(`.esp-carte:nth-child(${i})`); if (await ecran() !== e) chk(false, 'résumé, carte ' + i); }
    chk(true, 'le résumé mène à la boutique, aux diplômes et à la tour');
    await ev("showTab('espace')"); await page.evaluate(() => { window.__ancien = 1; }); await page.click('.esp-case[data-parcours="francais-cp"]'); await page.waitForFunction(() => !window.__ancien && window.__t); await page.waitForTimeout(300);
    chk(await ecran() === 'espace' && /Français CP/.test(await page.textContent('#esp-titre')) && await page.$$eval('.esp-theme', l => l.length) === 7, 'toucher une autre case ouvre cette matière et ses thèmes : ' + await page.textContent('#esp-titre'));
  });
  console.log(bad ? 'ÉCHEC (' + bad + ')' : 'accueil_check OK'); process.exitCode = bad ? 1 : 0;
})();
