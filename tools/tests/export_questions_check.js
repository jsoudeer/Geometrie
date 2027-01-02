// Exporter des questions à faire vérifier par une autre IA (export-questions.js) et comparer les réponses (tools/verifier_questions.js).
const fs = require('fs');
const { withPage, SHOTS } = require('./lib');
const { comparer, verifier, rapport, relire, rapportRelecture } = require('../verifier_questions');
withPage({ page: 'index_test.html', viewport: { width: 390, height: 844 } }, async (page) => {
  let bad = 0; const chk = (ok, m) => { console.log(ok ? '  ok' : '  ✘ ÉCHEC', m); if (!ok) bad++; };
  const ev = c => page.evaluate(x => window.__t.__eval(x), c), J = async c => JSON.parse(await ev('JSON.stringify(' + c + ')'));
  const TOUS = '[PARCOURS]';

  // 1. toutes les scènes sont décrites (ou déclarées trop visuelles)
  const sans = await J('Object.keys(SCENES).filter(function(k){ return !(k in EXP_FIGURES); })');
  chk(!sans.length, 'chaque scène a sa description' + (sans.length ? ' — manquent : ' + sans : ''));
  // 2. un gros lot : tout sort, sauf les horloges et les activités tactiles
  const avant = await ev('JSON.stringify(stockTout())');
  const r = await J(`expQuestions(${TOUS}, 30, 7)`), quiz = await J('QCM_TYPE_DEFS.map(function(d){ return (d.contenu ? "ce1-" : "") + d.id; })');
  const sortis = new Set(r.qs.map(q => q.id.replace(/-\d+$/, ''))), manque = quiz.filter(t => !sortis.has(t));
  chk(manque.join() === 'heure,horlogeChoix', 'seules les horloges sont écartées des questions à choix : ' + manque.join(', '));
  chk(r.exclues.every(x => x.raison === 'figure trop visuelle (clock)' || /doigt/.test(x.raison)), 'raisons des activités écartées');
  chk(new Set(r.qs.map(q => q.id)).size === r.qs.length, r.qs.length + ' questions, numéros uniques');
  const faux = r.qs.filter(q => (q.format === 'choisir' && q.choix.filter(c => c === q.reponse).length !== 1) || /undefined|NaN|\[object|\{|null/.test([q.question, q.figure, q.aide, String(q.reponse)].filter(Boolean).join(' ')));
  chk(!faux.length, 'réponse présente une fois dans les choix, aucun texte cassé' + (faux[0] ? ' — ' + JSON.stringify(faux[0]) : ''));
  chk(r.qs.filter(q => /^coord-/.test(q.id)).every(q => !q.figure.includes(q.reponse)) && r.qs.filter(q => /^(name|solideNom)-/.test(q.id)).every(q => !q.figure.toLowerCase().includes(q.reponse)),
    'la description ne donne pas la réponse (coordonnées, noms des formes et des solides)');
  // la description suffit : on retrouve la réponse à partir du texte seul
  const nb = t => (t.match(/\d+/g) || []).map(Number), som = a => a.reduce((x, y) => x + y, 0);
  const resoudre = { monnaie: q => som(nb(q.figure)) + ' €', coord: q => 'ABCDE'[+q.figure.match(/(\d)r?e colonne, /)[1] - 1] + q.figure.match(/, (\d)r?e ligne/)[1],
    blocs1000: q => { const n = nb(q.figure); return String(n[0] * 100 + n[2] * 10 + n[4]); }, sides: q => String(/ronde/.test(q.figure) ? 0 : q.figure.match(/bords : ([^;]*)/)[1].split(',').length),
    angle: q => /angles droits/.test(q.question) ? String((q.figure.match(/\b90°/g) || []).length) : null };
  Object.keys(resoudre).forEach(t => {
    const l = r.qs.filter(q => q.id.replace(/-\d+$/, '') === t), ko = l.filter(q => { const x = resoudre[t](q); return x !== null && x !== q.reponse; });
    chk(l.length && !ko.length, t + ' : réponse retrouvée avec la description seule' + (ko[0] ? ' — ' + JSON.stringify(ko[0]) : ''));
  });
  chk(await ev('JSON.stringify(stockTout())') === avant, 'rien ne change dans la mémoire de l\'appareil');
  chk(await ev(`JSON.stringify(expQuestions(${TOUS}, 2, 5)) === JSON.stringify(expQuestions(${TOUS}, 2, 5))`), 'même graine, même lot');

  // 3. les trois fichiers
  const [rel, qcm, lib, rep] = (await J(`expFichiers('essai', expQuestions(${TOUS}, 30, 7), {})`)).map(f => f.o);
  chk([qcm.questions, rep.reponses].every(l => l.map(q => q.id).join() === lib.questions.map(q => q.id).join()), 'mêmes numéros dans les trois fichiers');
  chk(qcm.questions.every(q => q.format !== 'choisir' || q.choix.length > 1) && lib.questions.filter(q => q.choix).length < lib.questions.length / 4, 'choix : partout en QCM, seulement si indispensables en réponse libre (' + lib.questions.filter(q => q.choix).length + ')');
  chk([lib, qcm].every(f => !/"reponse-jeu|"explication"|"ok":/.test(JSON.stringify(f)) && f.consignes.role && f.modele_de_reponse.lot === 'essai'), 'fichiers de questions : consignes et modèle, aucune réponse du jeu');
  chk(rel.type === 'relecture' && rel.questions.length === rep.reponses.length && rel.questions.every((q, i) => JSON.stringify(q.reponse) === JSON.stringify(rep.reponses[i].reponse) && q.explication) && rel.modele_de_reponse.type === 'relecture-ia', 'fichier à relire : tout est dedans');
  chk(Object.keys(qcm).indexOf('consignes') < Object.keys(qcm).indexOf('questions'), 'consignes au début');

  // 4. comparer
  const paires = [['12 cm', '12', 'egal'], ['12 cm', '12 cm', 'egal'], ['3000', '3 000 m', 'proche'], ['entre 80 et 90', '80 et 90', 'egal'], ['2/4', '1/2', 'proche'], ['carré', 'Un carré', 'egal'], ['3€', '3 euros', 'egal'],
    ['12 cm', '13 cm', 'different'], ['12 cm', '12 m', 'different'], ['carré', 'rectangle', 'different'], ['⬅ ⬆', '⬅⬆', 'egal'], ['<', '>', 'different'], ['1 h 30', '1h30', 'egal'], ['étoile', 'etoile', 'egal'], ['Non, pas alignés', 'non', 'egal'], ['Non, pas alignés', 'oui', 'different'], ['🐼 panda', '🐼', 'egal'], ['🐼 panda', 'le panda', 'egal'], ['🐼 panda', '🐻', 'different'], ['Aucune forme', 'aucune', 'egal'], ['triangle', 'triangle équilatéral', 'proche'], ['prisme hexagonal', 'prisme', 'different'], ['1 € 10 c', '1 € 20 c', 'different']];
  const ratees = paires.filter(p => comparer(p[0], p[1]) !== p[2]);
  chk(!ratees.length, 'comparaison de ' + paires.length + ' réponses' + (ratees.length ? ' — ' + ratees.map(p => p.concat(comparer(p[0], p[1])).join(' / ')).join(' ; ') : ''));
  const ia = { type: 'reponses-ia', lot: 'essai', mode: 'qcm', ia: 'test', reponses: rep.reponses.map(x => ({ id: x.id, reponse: x.reponse, etat: 'ok' })) };
  chk(verifier([ia, rep, qcm]).egales === rep.reponses.length, 'mêmes réponses : tout est identique');
  ia.reponses[0].reponse = '99'; ia.reponses[1].etat = 'doute'; ia.reponses[1].commentaire = 'Ambigu.'; ia.reponses[2].reponse = null; ia.reponses.pop();
  const v = verifier([qcm, rep, ia]);
  chk(v.differentes.length === 1 && v.signalees.length === 2 && v.sans_reponse.length === 1 && /Ambigu\./.test(rapport(v)), 'différence, doute, question sans réponse et oubli sont signalés');
  let refus = ''; try { verifier([qcm, rep, { ...ia, lot: 'autre' }]); } catch (e) { refus = e.message; }
  chk(/même lot/.test(refus), 'lots différents : refusé');

  // 4 bis. les autres matières : listes, rangements, et pas de fichier « libre » inutile
  const fr = (await J(`expFichiers('fr', expQuestions(['francais-cp', 'decouverte-ce1/espace', 'anglais-ce1'], 2, 9), {})`)).map(f => f.o);
  chk(fr.map(f => f.type + (f.mode || '')).join() === 'relecture,questionsqcm,reponses-jeu', 'sans maths : trois fichiers');
  chk(fr[0].parcours.join() === 'francais-cp,decouverte-ce1,anglais-ce1' && Object.keys(fr[0].consignes.public).join() === 'programme,cp,ce1', 'parcours et public annoncés');
  const memes = { type: 'reponses-ia', lot: 'fr', mode: 'qcm', ia: 'test', reponses: fr[2].reponses.map(x => ({ id: x.id, reponse: x.reponse, etat: 'ok' })) };
  chk(verifier([fr[1], fr[2], memes]).egales === fr[2].reponses.length, 'listes et rangements comparés');
  chk(comparer(['a', 'b'], ['b', 'a'], 'toucher') === 'egal' && comparer(['a', 'b'], ['b', 'a'], 'ordonner') === 'different' && comparer({ 'un chat': 'vivant' }, { 'Un chat': 'vivant' }) === 'egal'
    && comparer({ a: 'x', b: 'y' }, { a: 'y', b: 'x' }) === 'different' && comparer(['5 €', '5 €', '1 €'], ['5 €', '1 €', '1 €'], 'toucher') === 'different', 'l\'ordre compte seulement quand il faut');
  const avis = { type: 'relecture-ia', lot: 'fr', ia: 'test', relu_jusqu_a: 'x', remarques: [{ id: fr[0].questions[0].id, gravite: 'style', probleme: 'Lourd.' }, { id: fr[0].questions[1].id, gravite: 'erreur', probleme: 'Faux.', proposition: 'Corriger.' }, { id: 'zz-1', gravite: 'style', probleme: '?' }] };
  const lu = relire([avis, fr[0]]);
  chk(lu.lignes.length === 2 && lu.lignes[0].l[0].gravite === 'erreur' && lu.inconnues.length === 1 && /Faux\. → Corriger\./.test(rapportRelecture(lu)), 'remarques d\'une relecture : les erreurs d\'abord');

  // 5. l'écran
  await page.click('#settings-btn'); await page.click('#debug-open-btn'); await page.fill('#debug-code', '0303'); await page.keyboard.press('Enter');
  await page.click('#export-questions-btn'); await page.waitForTimeout(200);
  await page.screenshot({ path: SHOTS + 'export_choix.png' });
  await page.fill('#exp-n', '2');
  chk(await page.locator('.exp-parcours input').count() === 20 && await page.locator('.exp-parcours input:checked').count() === 1, 'vingt parcours proposés, maths du CE1 coché');
  await page.click('.exp-details summary'); await page.screenshot({ path: SHOTS + 'export_themes.png' });
  for (const c of await page.$$('.exp-details input:visible')) if (await c.getAttribute('value') !== 'maths/logique') await c.uncheck();
  chk(/Jusqu'à 12 questions : 6 activités × 2\./.test(await page.textContent('#info-body')), 'nombre de questions annoncé');
  await page.click('#exp-go');
  chk(await page.locator('.exp-fichier').count() === 4, 'quatre fichiers proposés');
  const noms = [];
  for (let i = 0; i < 4; i++) {
    const [dl] = await Promise.all([page.waitForEvent('download'), page.locator('.exp-fichier').nth(i).locator('button').first().click()]);
    const o = JSON.parse(fs.readFileSync(await dl.path(), 'utf8')); noms.push(dl.suggestedFilename());
    chk((o.questions || o.reponses).length === 12 && dl.suggestedFilename().includes(o.lot), 'téléchargé : ' + dl.suggestedFilename());
  }
  await page.locator('.exp-fichier').last().scrollIntoViewIfNeeded(); await page.screenshot({ path: SHOTS + 'export_fichiers.png' });
  chk(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'rien ne dépasse en largeur');
  await page.uncheck('.exp-parcours input[value=maths-ce1]'); await page.check('.exp-parcours input[value=francais-cp]'); await page.check('.exp-parcours input[value=anglais-cp]');
  chk(await page.locator('.exp-details fieldset:visible').count() === 2 && /Jusqu'à 96 questions/.test(await page.textContent('#info-body')), 'deux matières à la fois : ' + (await page.textContent('#info-body')).match(/Jusqu'à[^.]*/)[0]);
  await page.click('#exp-go'); chk(await page.locator('.exp-fichier').count() === 3, 'lot de deux matières prêt');

  // 6. tout sélectionner : d'un bouton, ou matière par matière ; l'écart entre l'annonce et le lot est expliqué
  const coches = () => page.locator('.exp-parcours input:checked').count(), info = () => page.textContent('#info-body').then(t => t.replace(/\u00a0/g, ' '));
  chk(await page.textContent('#exp-tout') === 'Tout sélectionner', 'bouton « Tout sélectionner »');
  await page.click('#exp-tout'); chk(await coches() === 20 && await page.textContent('#exp-tout') === 'Tout désélectionner', 'tout est coché, le bouton propose l\'inverse');
  await page.screenshot({ path: SHOTS + 'export_tout.png' });
  await page.click('#exp-tout'); chk(await coches() === 0 && await page.locator('#exp-go').isDisabled() && /Coche au moins une case/.test(await info()), 'tout est décoché : rien à préparer');
  await page.locator('.exp-matiere').nth(1).click(); chk(await coches() === 5 && await page.locator('.exp-parcours input[value^=francais]:checked').count() === 5, 'le titre d\'une matière coche ses cinq classes');
  await page.locator('.exp-matiere').nth(1).click(); chk(await coches() === 0, 'un deuxième toucher les décoche');
  await page.check('.exp-parcours input[value=anglais-cp]'); await page.fill('#exp-n', '20'); await page.click('#exp-go');
  const dit = await info(), m = [/Jusqu'à (\d+) questions/, /✔ (\d+) questions? prête/, /Il en manque (\d+) : .* n'ont? pas 20 questions différentes \(aucune n'est donnée deux fois\)/].map(r => +(dit.match(r) || [])[1]);
  chk(m[0] - m[1] === m[2] && m[2] > 0, 'l\'écart est expliqué : ' + m[0] + ' − ' + m[1] + ' = ' + m[2]);
  await page.locator('.exp-manque').scrollIntoViewIfNeeded(); await page.screenshot({ path: SHOTS + 'export_manque.png' });
  // un niveau épuisé n'arrête pas les autres : toutes les questions possibles sont trouvées
  chk(await ev(`(function(){ var k = 0; return withSeed(1, function(){ return expActivite({ parcours:'maths-cp', niveaux:[0, 1], gen:function(lv){ return { format:'choisir', question:lv ? 'q' + (k++) : 'toujours la même' }; } }, 60).length; }); })()`) === 60, 'un niveau épuisé laisse les autres continuer');
  chk(await ev(`JSON.stringify([expNombres({ format:'ecrire', question:'12000 + 5', reponse:'12005', explication:'12000 + 5 = 12005.' }, 'maths-cm1'), expNombres({ format:'choisir', question:'En 1789', choix:['1789'] }, 'decouverte-cm1')])`) === JSON.stringify([{ format: 'ecrire', question: '12\u00a0000 + 5', reponse: '12005', explication: '12\u00a0000 + 5 = 12\u00a0005.' }, { format: 'choisir', question: 'En 1789', choix: ['1789'] }]), 'grands nombres avec une espace, années laissées');
  // une autre IA a répondu à partir du fichier « relecture » : la comparaison marche aussi
  chk(verifier([rel, { type: 'reponses-ia', lot: 'essai', ia: 'test', reponses: rep.reponses.map(x => ({ id: x.id, reponse: x.reponse, etat: 'ok' })) }]).egales === rep.reponses.length, 'fichier « relecture » + réponses : comparés');
  console.log(bad ? 'ÉCHEC ' + bad : 'OK'); if (bad) process.exitCode = 1;
}).then(e => { if (e.length) process.exitCode = 1; });
