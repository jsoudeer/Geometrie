// « À mon niveau » (niveaux.js) : un niveau par thème, mémorisé, qui monte (4 bonnes d'affilée) et descend (3 fausses sur 5) ;
// Facile / Moyen / Difficile imposent le même niveau partout ; le chrono a son propre choix de niveau.
const { withPage } = require('./lib');
withPage({ page: 'index_test.html', depart: true }, async (page) => {
  let bad = 0; const chk = (ok, msg) => { console.log(ok ? '  ok' : '  ✘ ÉCHEC', msg); if (!ok) bad++; };
  const ev = c => page.evaluate(x => window.__t.__eval(x), c);
  const J = async c => JSON.parse(await ev('JSON.stringify(' + c + ')'));
  const lv = () => J('Object.keys(domLevels).reduce(function(o,k){ o[k]=domLevels[k].lv; return o; }, {})');
  await ev('practiceModeButton("free").click(); 0');
  chk(Object.values(await lv()).every(v => v === 0) && Object.keys(await lv()).length === 9, 'nouvel enfant : 9 thèmes en Facile');
  // répond à une question d'un thème donné
  const rep = (type, ok) => ev(`currentFamily='qcm'; m4Current=Object.assign(quizTypeById('${type}').generate(0), {typeId:'${type}', domain:quizDomainId(quizTypeById('${type}'))}); globalLevel=levelFor({key:'qcm',type:'${type}'}); onPracticeAnswered(${ok}); 0`);
  for (let i = 0; i < 3; i++) await rep('calc', true);
  chk((await lv()).calcul === 0, '3 bonnes en Calcul : pas encore');
  await rep('calc', true);
  let l = await lv();
  chk(l.calcul === 1 && Object.entries(l).filter(([k, v]) => k !== 'calcul' && v !== 0).length === 0, '4 bonnes d\'affilée : Calcul passe en Moyen, les autres thèmes ne bougent pas');
  await ev('nextPracticeQuestion(); 0');
  chk(/Calcul : tu passes en Moyen/.test(await page.evaluate(() => (document.querySelector('.auto-advance-toast') || {}).textContent || '')), 'annonce avec la question suivante');
  // une question de Calcul est posée en Moyen, une de Mesures en Facile
  const r = await J(`(function(){ var o={}; for(var i=0;i<140;i++){ nextPracticeQuestion(); var d=unitDomain({key:currentFamily, type:currentFamily==='qcm'?m4Current.typeId:null}); (o[d]=o[d]||{})[globalLevel]=1; } return o; })()`);
  chk(Object.keys(r.calcul).join() === '1' && Object.keys(r.mesures).join() === '0' && Object.keys(r).length === 9, 'questions posées : Calcul en Moyen, Mesures en Facile ' + JSON.stringify(r));
  chk(await page.evaluate(() => /^[●○]{3}$/.test(document.getElementById('level-pill').textContent) && !document.getElementById('level-pill').hidden), 'pastille ●○○ à côté du nom de l\'activité');
  // descend, sans passer sous Facile
  for (const ok of [true, false, false, true]) await rep('calc', ok);
  chk((await lv()).calcul === 1, '2 fausses sur 4 : on reste');
  await rep('calc', false);
  chk((await lv()).calcul === 0, '3 fausses sur 5 : Calcul redescend en Facile');
  for (let i = 0; i < 6; i++) await rep('calc', false);
  chk((await lv()).calcul === 0, 'jamais sous Facile');
  for (let i = 0; i < 12; i++) await rep('sides', true);
  chk((await lv()).formes === 2, 'Formes monte jusqu\'à Difficile, pas au-delà');
  // la série sans faute continue à travers les niveaux
  await ev('freeStreak=0; 0'); for (let i = 0; i < 9; i++) await rep('calc', true);
  chk(await ev('freeStreak') === 9, 'la série sans faute n\'est pas coupée par un changement de niveau');
  // mémorisé
  const before = JSON.stringify(await lv()); await page.reload(); await page.waitForFunction(() => window.__t);
  await page.click('#splash-start-btn'); await page.waitForTimeout(500);
  chk(JSON.stringify(await lv()) === before, 'niveaux mémorisés après fermeture : ' + before);
  // niveau imposé
  await ev('practiceModeButton("free").click(); showTab("difficile"); 0');
  chk(await ev('levelUnits().every(function(u){ return u.lv===2; }) && levelMode==="fixed"') === true, 'menu Difficile : tout en Difficile');
  for (let i = 0; i < 6; i++) await ev('onPracticeAnswered(false); nextPracticeQuestion(); 0');
  chk(await ev('globalLevel') === 2 && JSON.stringify(await lv()) === before, 'niveau imposé : il ne bouge pas, les niveaux par thème non plus');
  chk(await page.evaluate(() => document.getElementById('level-pill').hidden), 'pas de pastille : le menu affiche déjà le niveau');
  // chrono : niveau choisi sur son écran, puis retour au niveau d'avant
  await ev('practiceModeButton("countdown").click(); 0');
  chk(await page.evaluate(() => document.querySelector('#countdown-level-row .active').textContent) === 'Difficile', 'chrono : le niveau du menu est proposé');
  await page.evaluate(() => document.querySelectorAll('#countdown-level-row .level-btn')[0].click());
  await page.click('#countdown-start-btn');
  chk(await ev('countdownLevel') === 0 && await ev('globalLevel') === 0, 'chrono lancé au niveau choisi (Facile)');
  await ev('endCountdown(); practiceModeButton("free").click(); 0');
  chk(await ev('globalLevel') === 2, 'après le chrono, on retrouve Difficile');
  await ev('showTab("auto"); practiceModeButton("countdown").click(); 0');
  chk(await page.evaluate(() => !!document.querySelector('#countdown-level-row .active')), 'à mon niveau : le chrono propose le niveau du milieu (' + await page.evaluate(() => document.querySelector('#countdown-level-row .active').textContent) + ')');
  // premier passage avec un historique existant
  const init = await J(`(function(){ progEvents=[]; for(var i=0;i<12;i++){ progEvents.push([1,${'DOMAINS.map(function(d){return d.id;}).indexOf("calcul")'},'qcm','calc',1,i%6?1:0]); progEvents.push([1,DOMAINS.map(function(d){return d.id;}).indexOf("mesures"),'measure','',1,i%2]); } nivReset(); return { c:domLevels.calcul.lv, m:domLevels.mesures.lv, f:domLevels.formes.lv }; })()`);
  chk(init.c === 2 && init.m === 0 && init.f === 0, 'premier passage : 83 % en Moyen → Difficile ; 50 % en Moyen → Facile ' + JSON.stringify(init));
  console.log(bad ? 'ÉCHEC' : 'niveau_theme_check OK'); process.exit(bad ? 1 : 0);
});
