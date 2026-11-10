// Leçons (bouton « ? » à droite de « Nouvelle activité ») :
// - chaque activité (écran ou type de Quizz) a une leçon, aux 3 niveaux, sans texte cassé (undefined, NaN, {…}) ;
// - le bouton est juste à droite de « Nouvelle activité », visible, et ouvre la leçon de l'activité affichée ;
// - il est caché en Chronométré ; la fenêtre tient dans un écran de téléphone.
const { withPage } = require('./lib');
withPage({ page: 'index_test.html' }, async (page) => {
  let bad = 0; const chk = (ok, msg) => { if (!ok) { console.log('  ✘ ÉCHEC', msg); bad++; } };
  const ev = c => page.evaluate(x => window.__t.__eval(x), c);
  const units = JSON.parse(await ev(`(function(){ var u=[]; FAMILIES.forEach(function(f){ if(f.key!=='qcm') u.push(f.key); }); QCM_TYPE_DEFS.forEach(function(t){ u.push('qcm|'+t.id); }); return JSON.stringify(u); })()`));
  console.log(units.length, 'activités');
  const titles = {};
  let tested = 0;
  for (const u of units) for (let lv = 0; lv < 3; lv++) {
    // un type de Quizz n'existe qu'aux niveaux où il est proposé
    if (u.indexOf('qcm|') === 0 && !(await ev(`M4_LEVELS[${lv}].types.indexOf('${u.slice(4)}') !== -1`))) continue;
    tested++;
    const ok = await ev(`(function(){ globalLevel=${lv}; var u='${u}';
      if(u.indexOf('qcm|')===0){ forcedQcmType=u.slice(4); generateFamilyQuestion('qcm'); forcedQcmType=null; } else generateFamilyQuestion(u);
      updateLessonButtons(); return lessonUnitNow()===u; })()`);
    chk(ok, u + ' : activité affichée');
    const key = u.indexOf('qcm|') === 0 ? 'qcm' : u;
    const btn = page.locator('#fam-' + key + ' .lesson-btn');
    chk(await btn.isVisible(), u + ' niveau ' + lv + ' : bouton « ? » visible');
    // juste à droite de « Nouvelle activité »
    const order = await page.evaluate(k => { const b = document.querySelector('#fam-' + k + ' .lesson-btn'); const p = b.previousElementSibling; return p && /-(next|new)$/.test(p.id); }, key);
    chk(order, u + ' : « ? » juste après « Nouvelle activité »');
    await btn.click();
    const r = await page.evaluate(() => ({ open: !document.getElementById('info-overlay').hidden, title: document.getElementById('info-title').textContent,
      text: document.getElementById('info-body').textContent, svg: document.querySelectorAll('#info-body svg').length,
      fits: (() => { const p = document.querySelector('#info-overlay .settings-panel').getBoundingClientRect(); return p.bottom <= innerHeight + 1 && p.right <= innerWidth + 1; })() }));
    chk(r.open, u + ' : la leçon s\'ouvre');
    chk(/^❓ /.test(r.title) && r.text.length > 60, u + ' niveau ' + lv + ' : leçon non vide');
    chk(!/undefined|NaN|\{|\}|\*\*/.test(r.text), u + ' niveau ' + lv + ' : texte propre — ' + r.text.slice(0, 120));
    chk(r.fits, u + ' : la fenêtre tient dans l\'écran');
    titles[r.title] = (titles[r.title] || 0) + 1;
    if (lv === 1 && ['clock-lire', 'qcm|droite', 'atelier-sym', 'qcm|perimetre', 'qcm|blocs1000', 'qcm|angle'].includes(u)) await page.screenshot({ path: '/tmp/geo_tests/lecon_' + u.replace('|', '_') + '.png' });
    await page.keyboard.press('Escape');
    chk(await page.evaluate(() => document.getElementById('info-overlay').hidden), u + ' : Échap ferme la leçon');
  }
  console.log(tested, 'activités × niveaux testés,', Object.keys(titles).length, 'leçons différentes');
  // l'horloge : 3, 6, 9 et 12 sur les bords, minutes 15 / 30 / 45
  await ev(`globalLevel=0; generateFamilyQuestion('clock-lire'); updateLessonButtons(); 0`);
  await page.click('#fam-clock-lire .lesson-btn');
  const clock = await page.evaluate(() => document.getElementById('info-body').textContent);
  chk(/12, 3, 6 et 9/.test(clock) && /3 = 15 min/.test(clock) && /6 = 30 min/.test(clock) && /9 = 45 min/.test(clock), 'leçon de l\'heure : repères 3/6/9 et minutes');
  await page.keyboard.press('Escape');
  // caché en Chronométré
  await page.evaluate(() => document.querySelectorAll('#practice-mode .level-btn')[2].click());
  await ev('startCountdown(); 0');
  chk(await page.evaluate(() => [...document.querySelectorAll('.lesson-btn')].every(b => b.hidden)), 'Chronométré : pas de bouton « ? »');
  await ev('endCountdown(); 0');
  console.log(bad ? 'ÉCHEC' : 'lecons_check OK'); process.exit(bad ? 1 : 0);
});
