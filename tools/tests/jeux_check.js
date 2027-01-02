// Les dix jeux (src/js/jeux/jeux*.js) : chacun est joué jusqu'au bout, avec ses règles, ses récompenses et sa mémoire.
const { withPage } = require('./lib');
withPage({ page: 'index_test.html', equipe: null, accueil: true }, async (page) => {
  let bad = 0; const chk = (ok, m) => { console.log(ok ? '  ok' : '  ✘ ÉCHEC', m); if (!ok) bad++; };
  const ev = c => page.evaluate(x => window.__t.__eval(x), c);
  const jour = n => ev(`(function(){ var d = ${n}; dayNumber = function(){ return d; }; return d; })()`);
  const fin = () => page.evaluate(() => { const f = document.querySelector('.jeu-fin'); return f ? { titre: f.querySelector('h3').textContent, txt: f.textContent } : null; });
  // répond juste (ou faux) à la question posée sur l'écran d'exercices ; activités à choix seulement
  const repondre = async ok => { await page.evaluate(o => { const f = [...document.querySelectorAll('#practice-exercise > [id^=fam-]')].find(x => !x.hidden); [...f.querySelectorAll('.choice-btn')].find(b => !!b._ok === o && !b.disabled).click(); }, ok); await page.waitForTimeout(20); };
  const suite = async () => { await page.evaluate(() => { const f = [...document.querySelectorAll('#practice-exercise > [id^=fam-]')].find(x => !x.hidden); f.querySelector('.feedback.tappable').click(); }); await page.waitForTimeout(30); };
  const debloquer = n => ev(`(function(){ CAT_SPRITES.slice(0, ${n}).forEach(function(s){ ownedCats[s.id] = true; }); BRAINROT_SPRITES.slice(0, ${n}).forEach(function(s){ ownedBrain[s.id] = true; }); saveOwned(); })()`);

  console.log('— la liste');
  await ev("showTab('jeux')");
  chk(await ev('JEUX.length') === 10 && await page.$$eval('.jeu-tuile', l => l.length) === 11, 'dix jeux, et la bataille en tête');
  chk(await page.$$eval('.jeu-tuile.ferme', l => l.map(x => x.dataset.jeu).sort().join()) === 'duel,quiest', 'avec 2 personnages : seuls Duel et Qui est-ce ? sont fermés');
  await page.click('[data-jeu="quiest"]'); chk(await ev('ecranCourant()') === 'jeux', 'un jeu fermé ne s\'ouvre pas, il dit combien il manque');
  await debloquer(14); await ev("showTab('jeux')");
  chk(await page.$$eval('.jeu-tuile.ferme', l => l.length) === 0, 'avec 28 personnages : tout est ouvert');
  for (const id of await ev('JEUX.map(function(j){ return j.id; })')) { await ev("showTab('jeux')"); await page.click(`[data-jeu="${id}"]`); const o = await page.evaluate(() => ({ e: document.body.dataset.ecran, n: document.getElementById('jeu-zone').children.length, t: document.getElementById('jeu-titre').textContent })); await page.click('#jeu-aide'); const r = await page.$$eval('#info-body li', l => l.length); await page.keyboard.press('Escape'); await page.click('#jeu-retour'); if (o.e !== 'jeu' || !o.n || !o.t || r < 3 || await ev('ecranCourant()') !== 'jeux') chk(false, id + ' : ouverture, règles, retour ' + JSON.stringify(o)); }
  chk(true, 'chaque jeu s\'ouvre, a ses règles derrière « ? » et se referme');

  console.log('— 1. équipe du jour');
  await jour(21000); await ev('jeuxMem = {}');
  const eq = await ev('equipeDuJour().map(function(s){ return [s.id, s.role]; })');
  chk(eq.length === 3 && new Set(eq.map(x => x[1])).size === 3, 'trois personnages, un par rôle : ' + eq.join(' '));
  chk(JSON.stringify(await ev('equipeDuJour().map(function(s){ return s.id; })')) === JSON.stringify(eq.map(x => x[0])), 'la même équipe toute la journée');
  const vus = new Set(eq.map(x => x[0])); for (let j = 1; j < 14; j++) { await jour(21000 + j); (await ev('equipeDuJour().map(function(s){ return s.id; })')).forEach(x => vus.add(x)); }
  chk(vus.size >= 26, 'en deux semaines, ' + vus.size + ' personnages sur 28 sont venus');
  await ev("seance = null; seanceInfo.doneDay = 0; jeuOuvrir('equipe')"); await page.click('.jeu-zone .btn.primary');
  chk(await page.$$eval('#equipe-aides .aide', l => l.length) === 3 && await ev('practiceMode') === 'seance', 'pendant la Séance : trois visages');
  await ev(`(function(){ seance.plan[seance.i] = { id:'qcm|calc', key:'qcm', type:'calc', why:'' }; seance.answered = false; showTab('auto'); })()`);
  await page.click('#equipe-aides .aide:nth-of-type(1)'); chk(await page.$$eval('.aide-bulle', l => l.length) === 1 && /Touche encore pour lancer/.test(await page.textContent('.aide-bulle')) && await ev("Object.keys(jeuMem('equipe').util).length") === 0, 'premier toucher : la bulle explique le pouvoir, rien n\'est dépensé');
  await page.screenshot({ path: '/tmp/geo_tests/aide_bulle.png' });
  await page.click('.coach-bubble >> visible=true'); chk(!(await page.$('.aide-bulle')), 'toucher ailleurs ferme la bulle');
  const aide = async role => { await ev(`(function(){ seance.plan[seance.i] = { id:'qcm|calc', key:'qcm', type:'calc', why:'' }; seance.answered = false; showTab('auto'); })()`); for (let fois = 0; fois < 2; fois++) await page.evaluate(i => document.querySelectorAll('#equipe-aides .aide')[i].click(), await ev(`equipeDuJour().map(function(s){ return s.role; }).indexOf('${role}')`)); };
  await aide('archer');
  chk(await page.$$eval('#m4-choices .choice-btn', l => l.filter(b => b.disabled && !b._ok).length === 2 && l.filter(b => b._ok && !b.disabled).length === 1), '🏹 Œil perçant : deux mauvaises réponses retirées, jamais la bonne');
  const et0 = await ev('stars'); await aide('classic'); await repondre(true);
  chk(await ev('stars') === et0 + 3, '⚔️ Pari : la bonne réponse vaut 3 ⭐');
  await aide('support'); await repondre(false);
  chk(await ev('m4Flow.closed') === false && /Deuxième chance/.test(await page.textContent('#m4-feedback')), '💖 Deuxième chance : la question reste ouverte');
  const r0 = await ev('progEvents.length'); await repondre(true);
  chk(await ev('m4Flow.closed') === true && await ev('progEvents.length') === r0 + 1 && await ev('progEvents[progEvents.length-1][5]') === 1, 'puis la bonne réponse compte comme juste, une seule fois');
  await ev("showTab('auto')"); await page.click('#equipe-aides .aide'); chk(/Déjà utilisé aujourd'hui/.test(await page.textContent('.aide-bulle')), 'une aide déjà utilisée le dit'); await page.keyboard.press('Escape'); chk(!(await page.$('.aide-bulle')), 'Échap ferme la bulle');
  await ev("showTab('auto')"); chk(await page.$$eval('#equipe-aides .aide.finie', l => l.length) === 3, 'chaque aide ne sert qu\'une fois');
  await ev("practiceModeButton('free').click()"); chk(await page.evaluate(() => document.getElementById('equipe-aides').hidden), 'pas d\'aides en dehors de la Séance');
  await ev(`(function(){ seance = null; m4Flow.start(); })()`); chk(await ev('m4Flow.maxTries') === 1 && !await ev('m4Flow.bonus'), 'question suivante : sans aide');

  console.log('— 2. diplômes');
  const actes = await ev(`(function(){ CAT_SPRITES.forEach(function(s){ ownedCats[s.id] = true; }); BRAINROT_SPRITES.forEach(function(s){ ownedBrain[s.id] = true; }); return CAT_SPRITES.concat(BRAINROT_SPRITES).map(function(s){ return diplomeActivite(s).id; }); })()`);
  const toutes = await ev("(function(){ var l = []; DOMAINS.forEach(function(d){ domainUnits(d.id).forEach(function(u){ l.push(u.type ? 'qcm|' + u.type : u.key); }); }); return l; })()");
  chk(new Set(actes).size === actes.length && actes.length === 80 && actes.every(a => toutes.includes(a)), '80 personnages, 80 activités différentes ; sans parrain : ' + toutes.filter(a => !actes.includes(a)).join());
  await jour(21100);
  const S = await ev("CAT_SPRITES.filter(function(s){ return diplomeActivite(s).id === 'qcm|complement' || diplomeActivite(s).id === 'qcm|calc'; })[0].id");
  const serie = async (bonnes) => { await ev(`diplomeFiche(jxParId('${S}'))`); await page.click('.jeu-zone .btn.primary'); for (let i = 0; i < 5; i++) { await repondre(i < bonnes); await suite(); } await page.waitForTimeout(50); };
  await ev("showTab('jeu')"); await serie(3);
  chk(/Presque/.test((await fin()).titre) && await ev(`tampons('${S}').length`) === 0, '3 sur 5 : pas de tampon, on peut réessayer');
  await serie(5); chk(/Tampon/.test((await fin()).titre) && await ev(`tampons('${S}').length`) === 1, '5 sur 5 : un tampon');
  await ev(`diplomeFiche(jxParId('${S}'))`); chk(!(await page.$('.jeu-zone .btn.primary')), 'un seul tampon par jour');
  await jour(21101); await serie(4); await jour(21105); const et1 = await ev('stars'); await serie(5);
  chk(/diplômée !/.test((await fin()).titre) && await ev(`diplome('${S}')`) && await ev('stars') === et1 + 5 + 5, 'trois jours différents : diplômée, +5 ⭐');
  chk(await ev(`(equipeDuJour(), aidesRestantes(jxParId('${S}')))`) === 2, 'une diplômée aide deux fois dans l\'équipe du jour');
  chk(await ev('mission') === null && await ev('ecranCourant()') === 'jeu' && !await page.evaluate(() => document.body.classList.contains('en-mission')), 'la mission est refermée');

  console.log('— 3. le professeur');
  const phr = await ev("(function(){ var l = []; for(var i=0;i<400;i++) l.push(questionCourte(46).text); return l; })()");
  chk(new Set(phr).size > 150 && !phr.some(t => /\bces\b|parmi/.test(t) || t.length > 46), 'énoncés courts, variés et compréhensibles seuls (' + new Set(phr).size + ' différents)');
  await jour(21200); await ev("jeuOuvrir('professeur')"); const n0 = await ev('progEvents.length'), fausses = await ev('profPartie.copies.reduce(function(s, c){ return s + c.lignes.filter(function(l){ return l.faux; }).length; }, 0)');
  chk(await ev('profPartie.copies.every(function(c){ return c.lignes.every(function(l){ var o = l.q.options.filter(function(x){ return x.label === l.dit; })[0]; return o && o.ok === !l.faux; }); })'), 'une ligne fausse porte bien une mauvaise réponse, une juste la bonne');
  for (let i = 0; i < 9; i++) {
    const faux = await ev('profPartie.copies[profPartie.c].lignes[profPartie.l].faux');
    await page.click(faux ? '.prof-faux' : '.prof-juste');
    if (faux) await page.click(`.prof-bas .choice-btn >> text="${await ev("milliers(profPartie.copies[profPartie.c].lignes[profPartie.l].q.options.filter(function(o){ return o.ok; })[0].label)")}"`);
    await page.click('.prof-bas .btn.primary');
  }
  chk(/parfait/.test((await fin()).titre) && /\+3/.test((await fin()).txt), 'neuf lignes bien corrigées : 3 ⭐');
  chk(await ev('progEvents.length') === n0 + fausses, 'seules les ' + fausses + ' erreurs corrigées comptent dans la Progression');

  console.log('— 4. l\'expédition');
  await ev("nivChoisir('calcul', 0); jeuOuvrir('expedition')");
  const voyage = async (lieu) => { await ev(`expeEquipe(lieuDe('${lieu}'))`); for (let i = 1; i <= 3; i++) await page.click(`.jx-perso:nth-child(${i})`); await page.click('.jx-go'); };
  await voyage('calcul'); const c0 = await ev("jeuMem('expedition').cours");
  chk(c0.prov >= 4 && c0.pas === 0 && (await ev("jeuRepos('expedition')")).length === 3, 'départ : ' + c0.prov + ' provisions (compétences utiles), les trois ne repartiront pas aujourd\'hui');
  const bonneRoute = async (dur, ok) => { await page.click(dur ? '.expe-route.dur' : '.expe-route'); for (let k = 0; k < 12 && !(await page.evaluate(() => { const f = [...document.querySelectorAll('#practice-exercise > [id^=fam-]')].find(x => !x.hidden); return [...f.querySelectorAll('.choice-btn')].some(b => b._ok); })); k++) await ev('missionSuite()'); const lv = await ev('globalLevel'), d = await ev('m4Current.domain'); await repondre(ok); await suite(); return [lv, d]; };
  const s1 = await bonneRoute(false, true); chk(s1[0] === 0 && s1[1] === 'calcul' && await ev("jeuMem('expedition').cours.pas") === 1, 'sentier juste : une question de calcul à son niveau, 1 pas');
  const s2 = await bonneRoute(true, true); chk(s2[0] === 1 && await ev("jeuMem('expedition').cours.pas") === 3, 'raccourci juste : un niveau au-dessus, 2 pas');
  const p0 = await ev("jeuMem('expedition').cours.prov"); await bonneRoute(true, false); chk(await ev("jeuMem('expedition').cours.prov") === p0 - 2, 'raccourci faux : 2 provisions en moins');
  await page.click('.expe-route'); await page.click('#home-btn'); chk(await ev('mission') === null && await ev('ecranCourant()') === 'home', 'quitter au milieu d\'une question : accueil');
  await ev("showTab('auto')"); chk(await page.evaluate(() => !document.getElementById('practice-mode').hidden && document.getElementById('mission-hud').hidden) && await ev('practiceMode') !== 'mission', 'les exercices sont revenus à la normale');
  await ev("jeuOuvrir('expedition')"); chk(await ev("jeuMem('expedition').cours.pas") === 3 && await page.$('.expe-chemin') !== null, 'le voyage reprend où il en était');
  const roles = await ev("jeuMem('expedition').cours.eq.map(function(id){ return jxParId(id).role; })"); const av = await ev("jeuMem('expedition').cours");
  await page.click('.expe-perso:nth-child(1)'); chk(/Touche encore pour lancer/.test(await page.textContent('.expe-mot')) && await ev("jeuMem('expedition').cours.util.length") === 0, 'expédition : le premier toucher explique le pouvoir, sans le lancer');
  await page.click('.expe-perso:nth-child(1)');
  for (let i = 2; i <= 3; i++) for (let fois = 0; fois < 2; fois++) await page.click(`.expe-perso:nth-child(${i})`);
  const ap = await ev("jeuMem('expedition').cours"); chk(ap.prov === av.prov + 2 * roles.filter(r => r === 'support').length && (!roles.includes('classic') || ap.plus === 1) && (!roles.includes('archer') || ap.doux === 1) && await page.$$eval('.expe-perso:disabled', l => l.length) === 3, 'chaque personnage aide une fois (' + roles.join(', ') + ')');
  const et2 = await ev('stars'); while (await page.$('.expe-route')) await bonneRoute(false, true);
  chk(/Souvenir/.test((await fin()).titre) && await ev('expeSouvenirs().length') === 1 && await ev("jeuMem('expedition').cours") === null, 'arrivée : un souvenir, ' + (await ev('stars') - et2) + ' ⭐ avec les réponses');
  await ev("jeuOuvrir('expedition')"); await voyage('nombres'); await ev("jeuMem('expedition').cours.prov = 1"); await bonneRoute(false, false); chk(/Plus de provisions/.test((await fin()).titre) && await ev('expeSouvenirs().length') === 1, 'plus de provisions : on rentre, on garde tout');
  chk(await ev("LIEUX.every(function(l){ return DOMAINS.some(function(d){ return d.id === l.id; }) && l.pouvoirs.every(function(p){ return SKILLS[p]; }); }) && DOMAINS.every(function(d){ return LIEUX.filter(function(l){ return (LIEU_THEMES[l.id] || [l.id]).indexOf(d.id) !== -1; }).length === 1; }) && [0,1,2,3].map(function(n){ return lieuTheme(lieuDe('calcul'), n); }).join() === 'calcul,tables,problemes,calcul'"), 'chaque thème a son lieu (le Volcan du Calcul en réunit trois, tour à tour), des compétences qui existent');

  console.log('— 5. la tour');
  const H = async ok => { await page.click('.expe-route'); await page.evaluate(o => [...document.querySelectorAll('.jx-reponses button')].find(b => !!b._ok === o).click(), ok); await page.click('.jx-retour .btn'); };
  await ev("jeuOuvrir('tour')"); const h1 = await page.$eval('.jx-perso', b => b.dataset.id); await page.click('.jx-perso'); await H(false); await H(false); await H(false);
  chk(/se reposer/.test((await fin()).titre) && await ev('tourEtage()') === 1 && (await ev("jeuRepos('tour')")).includes(h1), 'trois erreurs : il se repose, l\'étage reste');
  await ev('tourPied()'); chk(await page.$$eval('.jx-perso:not([disabled])', (l, id) => !l.some(b => b.dataset.id === id), h1), 'il ne peut plus combattre aujourd\'hui');
  await ev("jeuMem('tour').g = { e:1, pv:5 }; tourPied()"); chk(/5 \/ 21/.test(await page.textContent('.tour-barre')), 'le gardien garde ses blessures');
  await page.click('.jx-perso:not([disabled])'); await H(true); chk(await ev('tourEtage()') === 2 && /Étage 2/.test((await fin()).titre), 'gardien battu : étage 2');
  await jour(21201); chk((await ev("jeuRepos('tour')")).length === 0 && await ev('tourEtage()') === 2, 'le lendemain : tout le monde est reposé, on ne redescend pas');
  chk(await ev("(function(){ for(var i=0;i<300;i++) Object.keys(SKILLS).forEach(function(k){ [0,1,2].forEach(function(l){ var q = skillQuestion(k, l); if(q.options.filter(function(o){ return o.ok; }).length !== 1) throw new Error(k); }); }); return true; })()"), 'toutes les compétences donnent une question avec une seule bonne réponse');

  console.log('— 6. l\'orchestre');
  const sons = await page.evaluate(() => window.__t.__eval(`(function(){ orch = orch || {}; return Promise.all(CAT_SPRITES.concat(BRAINROT_SPRITES).map(function(s){ var c = new OfflineAudioContext(1, 22050, 44100); orchSon(c, s, 0.01); return c.startRendering().then(function(b){ var d = b.getChannelData(0), m = 0; for(var i=0;i<d.length;i++) m = Math.max(m, Math.abs(d[i])); return [s.id, orchTimbre(s), orchNote(s), m]; }); })); })()`));
  chk(sons.length === 80 && sons.every(x => x[3] > 0.02 && x[3] <= 1.05), '80 personnages, 80 sons audibles sans saturer (de ' + Math.min(...sons.map(x => x[3])).toFixed(2) + ' à ' + Math.max(...sons.map(x => x[3])).toFixed(2) + ')');
  chk(new Set(sons.map(x => x[1])).size >= 12, new Set(sons.map(x => x[1])).size + ' timbres différents');
  await ev("jeuOuvrir('orchestre')"); await page.click('.orch-case[data-t="0"]'); await page.click('.orch-case[data-t="3"]'); await page.click('#orch-jouer'); chk(/Stop/.test(await page.textContent('#orch-jouer')), 'la musique tourne');
  await page.click('#stars-btn'); chk(await ev('orch.joue') === null, 'ouvrir la boutique arrête la musique'); await page.click('#stars-btn');
  chk(await ev('ecranCourant()') === 'jeu' && await page.$$eval('.orch-case[aria-pressed="true"]', l => l.length) === 2, 'au retour, la composition est là');
  await ev('orchDefi(); orchArreter()'); await page.click('.orch-boutons .jx-large'); chk(!(await fin()), 'défi : grille vide, ce n\'est pas ça');
  await ev('orch.grille = orch.defi.modele.map(function(l){ return l.slice(); })'); await page.click('.orch-boutons .jx-large'); chk(/Même rythme/.test((await fin()).titre) && await ev("jeuMem('orchestre').defi") === 2, 'le bon rythme : défi suivant');
  await ev("jeuOuvrir('orchestre')"); chk(await page.$$eval('.orch-case[aria-pressed="true"]', l => l.length) === 2, 'le défi n\'a pas effacé la composition');

  console.log('— 7. qui est-ce ?');
  await ev("jeuOuvrir('quiest')"); chk(await ev('QUI.tous.length') === 16 && await ev('QUI.props.length') === 4, '16 cartes, 4 questions au choix');
  chk(await ev("(function(){ for(var k=0;k<200;k++){ quiNouvelle(); quiQuestions().forEach(function(q){ if(!q[2] || !q[3]) throw new Error(q[0]); }); if(QUI.tous.indexOf(QUI.secret) === -1) return false; } return true; })()"), 'le personnage caché est toujours dans la grille');
  await page.click('.qui-questions .btn'); const sec = await ev('QUI.secret.id');
  await ev("quiToucher(QUI.secret)"); await page.click('.qui-bas .btn.primary'); chk(/encore possible/.test(await page.textContent('.qui-bas')) && await ev('!QUI.bas[QUI.secret.id]'), 'retourner le bon personnage : le jeu le signale');
  await page.click('.qui-bas .btn.primary'); chk(/à retourner/.test(await page.textContent('.qui-bas')), 'en oublier : le jeu dit combien il en reste');
  const juste = () => ev("QUI.tous.forEach(function(s){ if(!QUI.bas[s.id] && QUI.reponse.f(s) !== QUI.reponse.oui) quiToucher(s); })");
  await juste(); await page.click('.qui-bas .btn.primary'); let tours = 1;
  while (await page.$('.qui-questions .btn') && tours < 12) { await page.click('.qui-questions .btn'); await juste(); await page.click('.qui-bas .btn.primary'); tours++; }
  // parfois, deux personnages répondent pareil à toutes les questions : le jeu le dit, et on devine
  chk(await ev('quiRestent().length') === 1 ? await ev('QUI.vise') : /aucune question ne les sépare/.test(await page.textContent('.qui-bas')), 'un seul reste, ou plus rien ne les sépare, après ' + tours + ' questions');
  if (!await ev('QUI.vise')) await page.click('.qui-bas .btn.primary');
  await ev('quiToucher(QUI.secret)'); chk((await fin()).titre.includes(await ev(`jxParId('${sec}').name`)), 'trouvé !');

  await ev(`(function(){ quiNouvelle(); var a = BRAINROT_SPRITES[0]; QUI.tous = [a, Object.assign({}, a, { id:'jumeau' })]; QUI.secret = a; QUI.props = null; quiRendre(); })()`);
  chk(/aucune question ne les sépare/.test(await page.textContent('.qui-bas')) && !await page.$('.qui-questions .btn'), 'deux personnages impossibles à séparer : le jeu propose de deviner');

  console.log('— 8. le marché');
  chk(await ev(`(function(){ for(var lv=0;lv<3;lv++){ nivChoisir('problemes', lv); for(var k=0;k<250;k++){ marcheNouveau(); if(!(MA.total > 0 && MA.total < MA.N.billet) || MA.cmd.some(function(c){ return !(c.n >= 1); }) || MA.total !== MA.cmd.reduce(function(s, c){ return s + c.n * MA.etal[c.i].prix; }, 0)) return false; } } return true; })()`), '750 clients : le prix tient toujours dans le billet');
  await ev("nivChoisir('problemes', 1); jeuOuvrir('marche')");
  const taper = async n => { for (const c of String(n)) await page.click(`.pave-t >> text="${c}"`); await page.click('.pave-t.ok'); };
  for (let c = 0; c < 3; c++) {
    if (c === 1) { await page.click('.ma-bas .primary'); chk(/Il me faut/.test(await page.textContent('.expe-mot')), 'commande incomplète : le client le dit'); }
    for (const x of await ev('MA.cmd')) for (let i = 0; i < x.n; i++) await page.click(`.ma-produit:nth-child(${x.i + 1})`);
    await page.click('.ma-bas .primary'); const t = await ev('MA.total');
    if (c === 2) { await taper(1); await taper(1); chk(await ev('MA.etape') === 2 && /Ça faisait/.test(await page.textContent('.expe-mot')), 'deux prix faux : la solution est montrée, on continue'); } else await taper(t);
    let r = await ev('MA.N.billet') - t; for (const p of [10, 5, 2, 1]) while (r >= p) { await page.click(`.ma-tiroir .piece >> text="${p} €"`); r -= p; }
    await page.click('.jeu-zone > .jx-large'); await page.click('.jeu-zone > .jx-large');
  }
  chk(/1 client servi/.test((await fin()).txt), 'un client sans erreur sur trois : ' + (await fin()).txt.slice(0, 60));

  console.log('— 9. le duel');
  await ev("DUEL_COMPTE = 5; DUEL_ATTENTE = 120; DUEL_GEL = 10; jeuOuvrir('duel')"); await page.click('.jeu-zone .jx-large'); await page.waitForTimeout(120);
  chk(await page.$$eval('.duel-camp', l => l.length) === 2 && await ev('DU.j[0].eq.concat(DU.j[1].eq).length') === 6, 'deux camps, trois personnages chacun');
  const duel = (i, ok) => page.evaluate(([i, ok]) => { const j = window.__t.__eval('DU && DU.j[' + i + ']'); if (!j || !j.q) return; const bon = j.q.options.find(o => o.ok).label; const b = [...j.el.rep.querySelectorAll('button')].filter(x => !x.disabled).find(x => (x.textContent.replace(/\u00a0/g, '') === String(bon).replace(/\u00a0/g, '')) === ok); if (b) b.click(); }, [i, ok]);
  await duel(1, false); chk(await page.$eval('.camp1', e => e.classList.contains('gele')), 'une erreur : il attend'); await page.waitForTimeout(160); chk(await page.$eval('.camp1', e => !e.classList.contains('gele')), 'puis il peut rejouer');
  const ev0 = await ev('progEvents.length'); for (let k = 0; k < 40 && await ev('!!DU'); k++) { await duel(0, true); await page.waitForTimeout(700); }
  chk(/joueur du bas gagne/.test((await fin()).titre) && await ev('progEvents.length') === ev0, 'le joueur du bas gagne ; rien n\'est noté dans la Progression');
  chk(await ev("(function(){ for(var k=0;k<600;k++){ var q = duelQuestion(k % 4), b = q.options.filter(function(o){ return o.ok; }); if(b.length !== 1 || q.options.length !== 3 || q.options.some(function(o){ return /NaN|undefined/.test(o.label); })) return false; } return true; })()"), 'questions des quatre niveaux valides');

  console.log('— 10. le carnet');
  const pbs = await ev(`(function(){ var pb = []; Object.keys(HISTOIRES).forEach(function(id){ var h = HISTOIRES[id], s = jxParId(id); if(!s) pb.push(id + ' inconnu');
    if(h[1].length > 360) pb.push(id + ' trop long'); if(h[2].length !== 3) pb.push(id + ' questions'); h[2].forEach(function(q){ if(q.length !== 4 || q.slice(1).filter(function(x, i, a){ return a.indexOf(x) === i; }).length !== 3) pb.push(id + ' : ' + q[0]); }); if(!h[3] || /[.!?]$/.test(h[3])) pb.push(id + ' suite');
    var nom = s && s.name.split(' ')[0]; if(nom && h[1].indexOf(nom) === -1) pb.push(id + ' ne parle pas de ' + nom);
    if(s && (spriteSide(s) === 'cats' ? /\\best un (chat|lapin|chien)\\b/.test(h[1]) : false)) pb.push(id + ' accord'); }); return pb; })()`);
  chk(!pbs.length && await ev('Object.keys(HISTOIRES).length') >= 24, await ev('Object.keys(HISTOIRES).length') + ' histoires complètes, pour des personnages du jeu ' + pbs.join(' | '));
  await ev("jeuOuvrir('carnet')"); await page.click('.jx-perso'); await page.click('.jeu-zone .btn.primary');
  for (let i = 0; i < 3; i++) { if (i === 1) { await page.click('.car-relire'); await page.click('.jeu-zone .btn.primary'); } await page.evaluate(() => [...document.querySelectorAll('.jx-reponses button')].find(b => b._ok).click()); await page.click('.jx-retour .btn'); }
  chk(/Tout compris/.test((await fin()).titre) && await ev('carnetLus()') === 1, 'trois bonnes réponses, même en relisant l\'histoire');
  await page.click('.jeu-fin-boutons .btn'); await page.click('.jeu-zone .btn.primary'); chk(!(await fin()), 'une suite vide n\'est pas gardée');
  await page.fill('#car-suite', 'Le train part sans elle et elle rit.'); await page.click('.jeu-zone .btn.primary'); chk(/gardée/.test((await fin()).titre), 'la suite est gardée');
  chk(/Le train part sans elle/.test(await ev('JSON.stringify(saveBuild().commun)')), 'elle part aussi dans la sauvegarde');

  console.log('— règles communes');
  await jour(21300); const et3 = await ev('stars'); await ev("for(var i=0;i<6;i++) jeuEtoiles('marche', 3)"); chk(await ev('stars') === et3 + 9, 'au plus trois parties récompensées par jour et par jeu');
  await ev("themeSerie(DOMAINS[7])"); await page.click('#mission-stop'); chk(await ev('ecranCourant()') === 'espace', 'une série lancée depuis Mon espace y revient');
  await ev('resetProgress()'); chk(await ev('JSON.stringify(jeuxMem)') === '{}' && await page.evaluate(() => localStorage.getItem('geo_jeux')) === null, '« Effacer ma progression » efface aussi les jeux');
  await page.evaluate(() => localStorage.setItem('geo_jeux', '{"equipe":5,"diplomes":{"cat01":3},"expedition":{"cours":{"lieu":"x","eq":[]}},"tour":{"etage":"a"},"orchestre":{"g":3,"ids":9,"vit":77},"carnet":[1]}'));
  await page.reload(); await page.waitForTimeout(300); await page.click('#splash-start-btn'); await page.waitForTimeout(500);
  let casse = ''; for (const id of ['equipe', 'diplomes', 'expedition', 'tour', 'orchestre', 'carnet']) { try { await ev(`jeuOuvrir('${id}')`); } catch (e) { casse += id + ' : ' + e.message.split('\n')[0]; } }
  chk(!casse, 'une mémoire abîmée n\'empêche aucun jeu de s\'ouvrir ' + casse);
  console.log(bad ? 'ÉCHEC (' + bad + ')' : 'jeux_check OK'); process.exitCode = bad ? 1 : 0;
});
