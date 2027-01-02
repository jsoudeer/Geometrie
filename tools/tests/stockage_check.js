// Mémoire de l'appareil (stockage.js) : données abîmées, ancienne version, copies automatiques, mémoire pleine ;
// et passage d'une copie d'un jeu de la série à un autre (sauvegarde.js, SAUVEGARDE.md).
const { withPage } = require('./lib');
let bad = 0; const chk = (ok, msg) => { console.log(ok ? '  ok' : '  ✘ ÉCHEC', msg); if (!ok) bad++; };
const ABIME = ['', '{', 'null', '[]', '{}', '42', '-5', 'NaN', '"x"', '[null,1,"a"]', '{"a":null}', '[[1,2,3,4,5,6]]', '[[1,99,"zz","zz",9,1],{}]', '{"calcul":{"lv":9},"cats":{},"day":1,"cur":{"plan":[null],"res":[]},"focus":[null],"classic":[1],"qcm|tables":7}', '{"cur":{"plan":[{"id":"x","key":"zz"}],"res":[1],"i":0},"classic":"a","support":null,"cats":"x","day":' + Math.floor((Date.now() - new Date().getTimezoneOffset() * 60000) / 86400000) + '}'];
(async () => {
  const errs = await withPage({ page: 'index_test.html' }, async page => {
    const ev = c => page.evaluate(x => window.__t.__eval(x), c);
    const recharge = async q => { await page.goto(page.url().split('?')[0] + (q || '')); await page.waitForFunction(() => window.__t); await page.click('#splash-start-btn'); await page.waitForTimeout(120); };
    const cles = JSON.parse(await ev('JSON.stringify(Object.keys(STOCK_CLES))'));
    chk(await ev(`Object.keys(localStorage).filter(function(k){ return /^geo_/.test(k) && k !== 'geo_schema' && !STOCK_CLES[k]; }).length === 0`), cles.length + ' clés, toutes déclarées');
    // 1) toutes les clés abîmées à la fois, de quinze façons : le jeu démarre, pose une question, et chaque écran s'ouvre
    for (const v of ABIME) {
      await ev('saveLocked = true; 0').catch(() => {});
      await page.evaluate(([ks, v]) => { localStorage.clear(); ks.forEach(k => localStorage.setItem(k, v)); localStorage.setItem('geo_schema', '2'); }, [cles, v]);
      let r = '';
      try {
        await recharge('?depart');
        if (await ev('ecranCourant()') !== 'home' || await page.$$eval('.monde', l => l.length) !== 4) r = 'pas d\'accueil';
        await ev(`showTab('espace'); showTab('jeux'); JEUX.forEach(function(j){ jeuOuvrir(j.id); }); showTab('home')`); await page.click('.monde').catch(() => page.evaluate(() => { document.querySelector('.acc-classe:nth-child(2)').click(); document.querySelector('.monde-maths').click(); }));
        r = r || await page.evaluate(() => [...document.querySelectorAll('#practice-exercise > [id^=fam-]')].some(x => !x.hidden && x.offsetParent) ? '' : 'pas de question');
        await ev(`renderShop(); renderBtSetup(); document.getElementById('open-progress-btn').click(); document.getElementById('progress-close').click(); document.getElementById('open-save-btn').click(); closeInfoDialog(); addStar(1); 0`);
      } catch (e) { r = String(e).slice(0, 160); }
      chk(!r, 'données abîmées « ' + v.slice(0, 40) + ' » : le jeu démarre ' + r);
    }
    // 2) une clé abîmée est reprise dans la copie automatique
    await ev('saveLocked = true; 0');
    await page.evaluate(() => { localStorage.clear(); localStorage.setItem('geo_schema', '2'); localStorage.setItem('geo_stars', '88'); localStorage.setItem('geo_history', JSON.stringify([[1, 'calcul', 'qcm', 'calc', 0, 1]])); });
    await recharge();
    chk(await ev(`JSON.parse(localStorage.getItem('kvb_auto')).commun.geo_stars === '88' && localStorage.getItem('kvb_auto_avant') === null`), 'première ouverture du jour : une copie automatique');
    await page.evaluate(() => { localStorage.setItem('geo_stars', '9'); }); await recharge();
    chk(await ev(`JSON.parse(localStorage.getItem('kvb_auto')).commun.geo_stars === '88'`), 'une seule copie par jour');
    await ev('saveLocked = true; 0');
    await page.evaluate(() => { localStorage.setItem('geo_stars', 'xx'); localStorage.setItem('geo_history', '[[1,'); }); await recharge();
    chk(await ev('stars') === 88 && await ev('progEvents.length') === 1, 'étoiles et historique abîmés : repris dans la copie');
    await page.evaluate(() => { const c = JSON.parse(localStorage.getItem('kvb_auto')); c.date = new Date(Date.now() - 86400000).toISOString(); localStorage.setItem('kvb_auto', JSON.stringify(c)); localStorage.setItem('geo_stars', '120'); }); await recharge();
    chk(await ev(`JSON.parse(localStorage.getItem('kvb_auto')).commun.geo_stars === '120' && JSON.parse(localStorage.getItem('kvb_auto_avant')).commun.geo_stars === '88'`), 'le lendemain : nouvelle copie, celle d\'hier est gardée');
    await page.click('#settings-btn'); await page.click('#open-save-btn'); await page.click('#save-auto-1'); await page.waitForSelector('#save-yes');
    await Promise.all([page.waitForNavigation(), page.click('#save-yes')]); await page.waitForFunction(() => window.__t);
    chk(await ev('stars') === 88, 'Réglages : retour à la copie automatique d\'hier');
    // 3) ancienne version (schéma 1) : thèmes par leur nom, mascotte dans son clan, réglages disparus effacés
    await ev('saveLocked = true; 0');      // (le jeu en cours n'écrit plus rien en se fermant)
    await page.evaluate(() => { localStorage.clear(); localStorage.setItem('geo_history', JSON.stringify([[1, 7, 'qcm', 'calc', 0, 1], [2, 3, 'net', '', 2, 0], [3, 0, 'deform', '', 1, 1]])); localStorage.setItem('geo_mascot_id', 'br07'); localStorage.setItem('geo_fighter_display', 'full'); });
    await recharge();
    chk(await ev(`progEvents.map(function(e){ return e[1]; }).join() === 'calcul,solides,formes' && mascotIds.brainrot === 'br07' && localStorage.getItem('geo_schema') === '4' && !localStorage.getItem('geo_mascot_id') && !localStorage.getItem('geo_fighter_display')`), 'données de la version 1 mises à jour');
    chk(await ev(`progSkillStats().filter(function(s){ return s.n; }).map(function(s){ return s.skill.id; }).join() === 'formes,solides,calcul'`), 'la Progression les compte dans le bon thème');
    // 4) copie faite par un autre jeu de la série : étoiles et personnages repris, le travail en maths ne bouge pas, rien n'est perdu
    const autre = { app: 'kawaii-vs-brainrot', v: 2, date: '2027-02-01T10:00:00Z', commun: { geo_stars: '55', geo_owned_cats: '["cat01","cat05"]' }, parcours: { 'francais-6e': { fr_historique: '[1,2,3]' } } };
    await page.click('#settings-btn'); await page.click('#open-save-btn'); await page.fill('#save-code', JSON.stringify(autre)); await page.click('#save-read'); await page.waitForSelector('#save-yes');
    chk(/autre jeu de la série/.test(await page.evaluate(() => document.getElementById('save-confirm').innerText)), 'copie d\'un autre jeu : la fenêtre le dit');
    await Promise.all([page.waitForNavigation(), page.click('#save-yes')]); await page.waitForFunction(() => window.__t);
    chk(await ev(`stars === 55 && !!ownedCats.cat05 && progEvents.length === 3`), 'étoiles et personnages repris, 3 réponses de maths gardées');
    chk(await ev(`(function(){ var o = saveBuild(); return o.parcours['francais-6e'].fr_historique === '[1,2,3]' && JSON.parse(o.parcours['maths-ce1'].geo_history).length === 3 && o.commun.geo_stars === '55' && !o.commun.geo_history; })()`), 'la copie suivante contient les deux parcours');
    // 4 bis) schéma 2 : les parcours gardés de côté (kvb_autres) et qui sont maintenant dans le jeu y prennent leur place ; anciennes copies lisibles
    await ev('saveLocked = true; 0');
    await page.evaluate(() => { const h = JSON.stringify([[1, 'sons', 'qcm', 'alphabet', 0, 1]]); localStorage.clear(); localStorage.setItem('geo_schema', '2'); localStorage.setItem('geo_stars', '55'); localStorage.setItem('geo_owned_cats', '["cat01","cat05"]'); localStorage.setItem('geo_history', JSON.stringify([1, 2, 3].map(i => [i, 'calcul', 'qcm', 'calc', 0, 1])));
      localStorage.setItem('kvb_autres', JSON.stringify({ 'francais-cp': { geo_history: h, intrus: 'x' }, 'francais-6e': { fr_historique: '[1]' } })); localStorage.setItem('kvb_auto', JSON.stringify({ v: 2, date: new Date(Date.now() - 86400000).toISOString(), data: { geo_stars: '31', geo_history: h } })); });
    await recharge();
    chk(await ev(`localStorage.getItem('geo_schema') === '4' && JSON.parse(localStorage.getItem('geo_history@francais-cp')).length === 1 && !('intrus@francais-cp' in localStorage) && Object.keys(JSON.parse(localStorage.getItem('kvb_autres'))).join() === 'francais-6e'`), 'schéma 2 : le français du CP mis de côté est repris, le reste reste de côté');
    chk(await ev(`stockCopies().map(function(c){ return c.commun.geo_stars; }).join() === '55,31' && saveParse(JSON.stringify(Object.assign(saveObjet(stockCopies()[1], ''), { v:2 }))).complet`), 'une copie automatique d\'avant les parcours se lit encore');
    chk(await ev(`(function(){ var t = stockObjet(); return Object.keys(t.parcours).sort().join() === 'francais-cp,maths-ce1' && stockLire('geo_history', 'francais-cp') !== stockLire('geo_history'); })()`), 'chaque parcours a son historique');
    // 4 ter) schéma 3 : en maths, « Nombres » et « Calcul » sont partagés ; les réponses suivent leur activité, le niveau atteint est gardé
    await ev('saveLocked = true; 0');
    await page.evaluate(() => { const avant = { ...localStorage }; window.name = JSON.stringify(avant); localStorage.clear(); localStorage.setItem('geo_schema', '3');
      localStorage.setItem('geo_history', JSON.stringify([[1, 'calcul', 'qcm', 'tables', 0, 1], [2, 'calcul', 'qcm', 'calc', 1, 0], [3, 'nombres', 'atelier-fraction', '', 1, 1], [4, 'calcul', 'qcm', 'payer', 1, 1], [5, 'temps', 'qcm', 'duree', 1, 1], [6, 'calcul', 'qcm', 'disparue', 1, 1]]));
      localStorage.setItem('geo_dom_levels', JSON.stringify({ nombres:{ lv:1, last:[1] }, calcul:{ lv:2, last:[1, 1], fixe:1 } })); localStorage.setItem('geo_history@maths-cm2', JSON.stringify([[1, 'nombres', 'qcm', 'decRanger', 2, 1]])); localStorage.setItem('geo_dom_levels@maths-cm2', '{abîmé'); localStorage.setItem('geo_history@francais-ce1', JSON.stringify([[1, 'mots', 'qcm', 'tables', 0, 1]])); });
    await recharge();
    chk(await ev(`progEvents.map(function(e){ return e[1]; }).join() === 'tables,calcul,fractions,problemes,temps,calcul' && ['nombres','fractions','calcul','tables','problemes','temps'].map(domLevel).join() === '1,1,2,2,2,0' && !!domLevels.problemes.fixe && JSON.parse(localStorage.getItem('geo_history@maths-cm2'))[0][1] === 'fractions' && JSON.parse(localStorage.getItem('geo_history@francais-ce1'))[0][1] === 'mots'`), 'schéma 3 : les réponses et les niveaux passent dans les nouveaux thèmes de maths, les autres matières ne bougent pas');
    chk(await ev(`progEvents.filter(function(e){ return e[2] === 'qcm' && e[3] !== 'disparue'; }).every(function(e){ return quizDomainId(quizTypeById(e[3])) === e[1]; })`), 'et c\'est bien le thème de chaque activité');
    await ev('saveLocked = true; 0'); await page.evaluate(() => { const a = JSON.parse(window.name); localStorage.clear(); Object.keys(a).forEach(k => localStorage.setItem(k, a[k])); }); await recharge();
    // 5) mémoire pleine : prévenu une fois, le jeu continue, une restauration ratée ne perd rien
    await page.click('#splash-start-btn').catch(() => {});
    await page.evaluate(() => { window.__set = Storage.prototype.setItem; Storage.prototype.setItem = function () { throw new DOMException('plein', 'QuotaExceededError'); }; });
    await ev('addStar(1); addStar(1); 0');
    chk(await page.evaluate(() => [...document.querySelectorAll('.auto-advance-toast')].filter(t => /n'enregistre plus/.test(t.textContent)).length) === 1 && await ev('stars') === 57, 'mémoire pleine : un seul avertissement, le jeu continue');
    await page.evaluate(() => { let n = 0; Storage.prototype.setItem = function (k, v) { if (k === 'geo_history' && n++ === 0) throw new DOMException('plein', 'QuotaExceededError'); return window.__set.call(this, k, v); }; });
    const r = await ev(`(function(){ try{ stockRemplacer({ commun:{ geo_stars:'1' }, parcours:{ 'maths-ce1':{ geo_history:'[]' } } }, 3); return 'passé'; }catch(e){ return JSON.stringify([stockLire('geo_stars'), JSON.parse(stockLire('geo_history')).length, saveLocked]); } })()`);
    chk(r === '["55",3,false]', 'restauration interrompue : tout est remis comme avant ' + r);
  });
  if (errs.length) { chk(false, 'erreurs dans la page : ' + [...new Set(errs)].slice(0, 4).join(' | ')); }
  console.log(bad ? 'ÉCHEC (' + bad + ')' : 'stockage_check OK'); process.exit(bad ? 1 : 0);
})();
