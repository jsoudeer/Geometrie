// Arène de la Bataille (arene.js) : plein écran, personnages en pied, tout visible sans défiler dans tous les formats,
// décor animé qui s'arrête à la fermeture, clavier et lecteur d'écran limités à l'arène.
const { withPage } = require('./lib');
(async () => {
  let bad = 0; const chk = (ok, m) => { console.log(ok ? '  ok' : '  ✘ ÉCHEC', m); if (!ok) bad++; };
  for (const [w, h, brainrot] of [[360, 640], [390, 844, true], [740, 360], [667, 375, true], [820, 1180], [1280, 800, true]]) {
    const err = await withPage({ page: 'index_test.html', equipe: null, viewport: { width: w, height: h } }, async page => {
      const ev = c => page.evaluate(x => window.__t.__eval(x), c), T = w + 'x' + h + ' : ';
      await ev("BT_SPEED = 0.05; unlockAllSprites(); evoCats.cat36 = 2; evoCats.cat01 = 1; 0");
      if (brainrot) await page.click('#theme-toggle');
      await page.click('#battle-btn'); await page.click('#bt-auto-random'); await page.click('#bt-start'); await page.waitForTimeout(700);
      const vu = () => page.evaluate(() => {
        const hors = []; const dans = (e, n) => { const r = e.getBoundingClientRect(); if (r.width < 1 || r.left < -1 || r.top < -1 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1) hors.push(n); };
        document.querySelectorAll('#bt-arena .bcard').forEach(c => { dans(c, c.getAttribute('aria-label')); dans(c.querySelector('.bcard-plate'), 'points'); });
        document.querySelectorAll('#bt-status, #bt-enemy-title, #bt-quit').forEach(e => dans(e, e.id));
        const s = document.getElementById('bt-stage').getBoundingClientRect();
        return { hors, plein: s.width === innerWidth && s.height === innerHeight, n: document.querySelectorAll('.bcard-art > .sp-full-img').length, larg: document.documentElement.scrollWidth <= innerWidth };
      });
      const a = await vu();
      chk(a.plein && a.larg && a.n === 6 && !a.hors.length, T + 'plein écran, 6 personnages en pied, tout est visible ' + a.hors.join(', '));
      // la question d'une compétence tient à l'écran, et l'on voit quel personnage attaque
      await ev("(function(){ var u = bt.pl.field[0]; u.skill = u.skill || SKILLS[Object.keys(SKILLS)[0]]; bt.proc = btMakeProc(u); bt.selected = u; bt.phase = 'pick-skill'; btRender(); })()"); await page.waitForTimeout(450);
      chk(await page.evaluate(() => { const r = document.getElementById('bt-skill').getBoundingClientRect(); return r.height > 60 && r.top >= 0 && r.left >= 0 && r.right <= innerWidth && r.bottom <= innerHeight; }), T + 'la question tient à l\'écran');
      await page.click('#bt-skill-none');
      await page.click('#bt-enemy-field .bcard >> nth=0'); await page.waitForTimeout(500);
      chk(await ev("bt && bt.phase !== 'pick-skill'"), T + 'on attaque en touchant un adversaire');
      if (w === 360) {
        chk(await page.evaluate(() => document.querySelector('.topbar').inert), 'ce qui est derrière l\'arène est inactif');
        const t = await ev('btDecorTime'); await page.waitForTimeout(300); chk(await ev('btDecorTime') > t, 'le décor est animé');
        await page.click('#bt-quit'); await page.waitForTimeout(150);
        const t2 = await ev('btDecorTime'); await page.waitForTimeout(250);
        chk(await ev('btDecorTime') === t2 && await page.evaluate(() => document.getElementById('bt-stage').hidden && !document.querySelector('.topbar').inert && !document.getElementById('bt-setup').hidden), 'Abandonner : arène fermée, décor arrêté, retour au choix de l\'équipe');
        await ev("btMode='adv'; btAdv.cats=1; btStart(); 0"); const d1 = await ev('btDecor.name + btDecor.light'); await ev("btAdv.cats=11; btStart(); 0"); const d2 = await ev('btDecor.name + btDecor.light'); await ev("btAdv.cats=20; btStart(); 0"); const d3 = await ev('btDecor.name + btDecor.light');
        chk(d1 === 'prairie1' && d2 === 'ocean1' && d3 === 'ocean2', 'Aventure : le décor change à chaque palier, de nuit au combat de palier (' + [d1, d2, d3] + ')');
      }
    });
    bad += err.length;
  }
  console.log(bad ? 'ÉCHEC' : 'arene_check OK'); process.exit(bad ? 1 : 0);
})();
