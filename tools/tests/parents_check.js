// Réglages → Pour les parents : chaque activité a son objectif et un exemple par niveau ; le compte rendu dit vrai sur un
// historique connu ; les deux documents s'affichent, s'impriment et se partagent ; rien n'est écrit dans la mémoire.
const fs = require('fs'), { withPage } = require('./lib');
let bad = 0; const chk = (ok, msg) => { console.log(ok ? '  ok' : '  ✘ ÉCHEC', msg); if (!ok) bad++; };
(async () => {
  await withPage({ page: 'index_test.html' }, async page => {
    const ev = c => page.evaluate(x => window.__t.__eval(x), c), js = async c => JSON.parse(await ev(`JSON.stringify((function(){ ${c} })())`));
    const memoire = () => page.evaluate(() => JSON.stringify(Object.entries(localStorage).sort()));

    // 1) les textes : tout est couvert, rien en trop
    const T = await js(`var o = { sans:[], conseil:[], ex:[], n:0, vus:{} }, tous = {};
      PARCOURS_PRETS.forEach(function(p){ var m = p.split('-')[0];
        activitesDe(p).forEach(function(a){ (tous[m + '/' + a.id] = tous[m + '/' + a.id] || []).push(p.split('-')[1]); if(!objectifDe(p, a.id)) o.sans.push(p + ' ' + a.id); if(!a.nom || !a.theme) o.sans.push('nom ou thème : ' + p + ' ' + a.id);
          if(!a.gen){ if(p === 'maths-ce1') a.niveaux.forEach(function(lv){ if(!niveauDit(a, lv)) o.ex.push('sans explication : ' + a.id + ' ' + lv); }); return; }
          a.niveaux.forEach(function(lv){ o.n++; try{ var x = guideExemple(p, a, lv), s = x.question + ' → ' + x.reponse; if(!x.question || !x.reponse || /undefined|NaN|null|\\[object/.test(s) || s.length > 320) o.ex.push(p + ' ' + a.id + ' ' + lv + ' ' + s.slice(0, 80)); if(JSON.stringify(x) !== JSON.stringify(guideExemple(p, a, lv))) o.ex.push('change à chaque fois : ' + p + ' ' + a.id); }catch(e){ o.ex.push(p + ' ' + a.id + ' ' + e); } }); });
        themesDe(p).forEach(function(d){ if(!PARENTS_CONSEIL[m + '/' + d.id]) o.conseil.push(p + ' ' + d.id); }); });
      o.trop = Object.keys(PARENTS_OBJ).filter(function(k){ return !tous[k] || Object.keys(PARENTS_OBJ[k]).some(function(c){ return c !== 'tous' && tous[k].indexOf(c) === -1; }); }).concat(Object.keys(PARENTS_DITS).filter(function(k){ return !tous['maths/' + k] || tous['maths/' + k].indexOf('ce1') === -1; }));
      o.trop = o.trop.concat(Object.keys(PARENTS_CONSEIL).filter(function(k){ return !PARCOURS_PRETS.some(function(p){ return themesDe(p).some(function(d){ return p.split('-')[0] + '/' + d.id === k; }); }); }));
      o.longs = Object.keys(PARENTS_OBJ).filter(function(k){ return PARENTS_OBJ[k].tous.length > 110 || /[.]$/.test(PARENTS_OBJ[k].tous); }); return o;`);
    chk(!T.sans.length, 'chaque activité a son objectif ' + T.sans.slice(0, 6)); chk(!T.conseil.length, 'chaque thème a son idée pour la maison ' + T.conseil); chk(!T.trop.length, 'aucun objectif sans activité ni classe ' + T.trop); chk(!T.longs.length, 'objectifs courts, sans point final ' + T.longs);
    chk(!T.ex.length && T.n > 2400, `un exemple lisible, toujours le même, pour ${T.n} activités × niveaux ` + T.ex.slice(0, 6).join(' ; '));

    // 2) trop peu de réponses : on le dit, sans chiffres ni bouton d'impression
    await ev('progEvents = []'); await ev('parentsOuvrir(0)');
    chk(/Pas encore de réponses/.test(await page.textContent('#parents-body')) && !await page.$('#parents-bas button') && !await page.$('.pa-bref'), 'sans réponses : une phrase, pas de chiffres');
    await page.keyboard.press('Escape'); chk(await page.$eval('#parents-overlay', e => e.hidden), 'Échap ferme la fenêtre');

    // 3) un historique connu. a : su ; b : en progrès ; c, d : ratés ; une autre matière ; de vieilles réponses.
    const noms = await js(`var maintenant = new Date(2027, 0, 20, 18, 0, 0).getTime(), J = 86400000, a = activitesDe('maths-ce1').filter(function(x){ return x.gen; }), f = activitesDe('francais-ce1');
      function serie(x, jour, t, lv){ return t.split('').map(function(c, i){ return [maintenant - jour*J - 3600000 + i*20000, x.theme, 'qcm', x.id, lv || 0, +c]; }); }
      var par = {}; a.forEach(function(x){ (par[x.theme] = par[x.theme] || []).push(x); }); var t = Object.keys(par), A = par[t[0]][0], B = par[t[1]][0], C = par[t[2]][0], D = par[t[3]][0], V = par[t[4]][0], F = f[0];
      progEvents = [].concat(serie(V, 60, '11111'), serie(B, 10, '00100'), serie(A, 8, '11111', 1), serie(C, 5, '0010'), serie(D, 3, '01001'), serie(B, 1, '11111'));
      stockEcrire('geo_history', JSON.stringify(progEvents.filter(function(e){ return 1; }))); localStorage.setItem('geo_history@francais-ce1', JSON.stringify(serie(F, 2, '000')));
      return { maintenant:maintenant, A:A, B:B, C:C, D:D, V:V, F:F };`);
    const lireF = await ev(`(stockLire('geo_history', 'francais-ce1') || '').length`); chk(lireF > 10, 'le français de l\'essai est lisible');
    const R = async j => js(`var r = rapportDonnees(${j}, ${noms.maintenant}); function s(l){ return l.map(function(a){ return a.parcours + ' ' + a.id; }); } return { n:r.n, jours:r.joursActifs, taux:r.taux, temps:r.temps, sait:s(r.sait), progres:s(r.progres), efforts:s(r.efforts), rythme:r.rythme, semaine:r.semaine.map(function(d){ return d.n; }), parcours:r.parcours.map(function(p){ return [p.id, p.n, p.themes.filter(function(t){ return t.n; }).length]; }) };`);
    const r30 = await R(30), m = x => 'maths-ce1 ' + x.id;
    chk(r30.n === 27 && r30.jours === 6, `30 jours : 27 réponses, 6 jours (${r30.n}, ${r30.jours})`);
    chk(Math.abs(r30.taux - 14/27) < .001, 'réussite : 14 sur 24 en maths et 0 sur 3 en français, ' + r30.taux.toFixed(3));
    chk(r30.temps === 6*30000 + (4 + 4 + 3 + 4 + 4 + 2)*20000, 'temps : les pauses ne comptent pas (' + r30.temps/1000 + ' s)');
    chk(r30.sait.join() === [m(noms.A), m(noms.B)].join(), 'ce qui est su : ' + r30.sait); chk(r30.progres.join() === m(noms.B), 'ce qui progresse : ' + r30.progres);
    chk(r30.efforts.join() === ['francais-ce1 ' + noms.F.id, m(noms.C), m(noms.D)].join(), 'efforts, du moins réussi au mieux réussi, toutes matières : ' + r30.efforts);
    chk(r30.semaine.length === 14 && r30.semaine[13] === 0 && r30.semaine[12] === 5 && r30.semaine[11] === 3 && r30.semaine.reduce((a, b) => a + b) === 27, 'les 14 jours : ' + r30.semaine);
    chk(JSON.stringify(r30.parcours) === JSON.stringify([['maths-ce1', 24, 4], ['francais-ce1', 3, 1]]), 'matière par matière ' + JSON.stringify(r30.parcours)); chk(r30.rythme === 'rare', 'moins de trois jours par semaine : régularité conseillée');
    const r0 = await R(0), r7 = await R(7); chk(r0.n === 32 && r0.sait.includes(m(noms.V)), 'depuis le début : les vieilles réponses comptent'); chk(r7.n === 17 && !r7.sait.includes(m(noms.A)) && r7.progres.join() === m(noms.B), '7 jours : seulement cette semaine, comparée à avant');

    // 4) à l'écran
    await ev(`(function(){ var d = Date.now() - ${noms.maintenant}; progEvents.forEach(function(e){ e[0] += d; }); localStorage.setItem('geo_history@francais-ce1', JSON.stringify(JSON.parse(localStorage.getItem('geo_history@francais-ce1')).map(function(e){ e[0] += d; return e; }))); })()`);
    const avant = await memoire();
    await page.click('#settings-btn'); await page.click('#open-rapport-btn'); let t = await page.innerText('#parents-body');
    chk(/Compte rendu de Zoé/.test(t) && /Ce que Zoé sait faire/.test(t) && /Les efforts à continuer/.test(t) && /À lui dire/.test(t) && /Maths CE1/.test(t) && /Français CE1/.test(t), 'le compte rendu a toutes ses parties');
    chk(!/undefined|NaN|null|\[object|Infinity/.test(t), 'aucun mot technique'); chk((t.match(/À apprendre/g) || []).length === 3 && /À la maison/.test(t) && /Mon espace/.test(t), 'chaque effort dit quoi apprendre et quoi faire');
    chk(await page.$eval('#settings-overlay', e => e.hidden) && await page.evaluate(() => document.activeElement.id) === 'parents-close', 'Réglages refermés, clavier dans la fenêtre');
    await page.selectOption('#parents-choix select', '7'); chk(/^\s*17\s/m.test(await page.innerText('.pa-bref')) && await page.evaluate(() => document.activeElement.tagName) === 'SELECT', 'changer la période recalcule, le clavier reste en place');
    await page.click('#parents-tabs button:nth-child(2)'); t = await page.innerText('#parents-body'); chk(/Ce que l'enfant apprend/.test(t) && /91 activités/.test(t) && /Comment le jeu fait apprendre/.test(t), 'les objectifs des maths du CE1');
    await page.selectOption('#parents-choix label:nth-child(1) select', 'cm2'); await page.selectOption('#parents-choix label:nth-child(2) select', 'anglais'); chk(/Anglais CM2/.test(await page.innerText('.pa-entete')), 'une autre classe, une autre matière');
    await page.click('.pa-act summary'); const d = await page.innerText('.pa-act[open]'); chk(/Facile/.test(d) && /Difficile/.test(d) && /→/.test(d), 'une activité ouverte montre ses niveaux : ' + d.replace(/\s+/g, ' ').slice(0, 120));
    chk(await page.evaluate(() => { const p = document.querySelector('.parents-panel'); return p.scrollWidth <= p.clientWidth; }), 'rien ne dépasse en largeur');

    // 5) imprimer, partager
    await page.evaluate(() => { window.imprime = 0; window.print = () => { window.imprime++; }; document.querySelectorAll('.pa-act').forEach(x => x.open = false); });
    await page.click('#parents-bas button:has-text("Imprimer")'); chk(await page.evaluate(() => window.imprime === 1 && ![...document.querySelectorAll('#parents-body details')].some(x => !x.open)), 'imprimer ouvre tout d\'abord');
    await page.emulateMedia({ media: 'print' }); const vus = await page.evaluate(() => [...document.body.querySelectorAll('*')].filter(e => e.offsetWidth && !e.closest('#parents-body') && !e.querySelector('#parents-body')).map(e => e.id || e.className || e.tagName));
    chk(!vus.length && await page.isVisible('.pa-entete'), 'sur le papier : le document seul ' + vus.slice(0, 5)); await page.emulateMedia({ media: 'screen' });
    for (const [onglet, attendu, nom] of [[1, 'Anglais CM2', /^objectifs-anglais-cm2-.*\.html$/], [0, 'Compte rendu de Zoé', /^compte-rendu-zoe-.*\.html$/]]) {
      if (!onglet) await page.click('#parents-tabs button:nth-child(1)');
      const [dl] = await Promise.all([page.waitForEvent('download'), page.click('#parents-bas button:has-text("Partager")')]), html = fs.readFileSync(await dl.path(), 'utf8');
      const p2 = await page.context().newPage(); await p2.setContent(html); const s = await p2.innerText('body');
      chk(nom.test(dl.suggestedFilename()) && s.includes(attendu) && !/<script|http/.test(html) && !/var\(--(?!text|surface|border|accent|good|bad|control)/.test(html), 'document partagé : ' + dl.suggestedFilename() + ', ' + Math.round(html.length/1000) + ' Ko, lisible seul'); await p2.screenshot({ path: '/tmp/geo_tests/parents_partage_' + onglet + '.png' }); await p2.close();
    }
    await page.click('#parents-close'); chk(await page.$eval('#parents-overlay', e => e.hidden), 'le bouton ✕ ferme'); chk(await memoire() === avant, 'rien n\'est écrit dans la mémoire de l\'appareil');
  });
  console.log(bad ? `ÉCHEC (${bad})` : 'parents_check OK'); process.exitCode = bad ? 1 : 0;
})();
