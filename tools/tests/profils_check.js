// Profils (Mon espace) : prénom demandé à la première visite, ajouter, changer, renommer, effacer ; chacun garde sa partie,
// et rien ne se mélange. La partie d'avant les profils devient celle du premier prénom, sans rien perdre.
const { withPage, SHOTS } = require('./lib');
const AVANT = { geo_stars: '42', geo_owned_cats: '["cat01","postou"]', geo_dom_levels: '{"calcul":{"lv":2,"n":0}}' };
withPage({ page: 'index_test.html', accueil: true, depart: true, profil: null, init: `if(!sessionStorage.pose){ sessionStorage.pose = 1; var d = ${JSON.stringify(AVANT)}; for(var k in d) localStorage.setItem(k, d[k]); }` }, async page => {
  let bad = 0; const chk = (ok, m) => { console.log(ok ? '  ok' : '  ✘ ÉCHEC', m); if (!ok) bad++; };
  const ev = c => page.evaluate(x => window.__t.__eval(x), c);
  const ecran = () => page.evaluate(() => document.body.dataset.ecran);
  const titre = async () => (await page.$('#info-overlay:not([hidden])')) ? page.textContent('#info-title') : '';
  const toast = () => page.evaluate(() => [...document.querySelectorAll('.auto-advance-toast')].map(t => t.textContent).join());
  const recharge = async (fn) => { await page.evaluate(() => { window.__ancien = 1; }); await fn(); await page.waitForFunction(() => !window.__ancien && window.__t, null, { timeout: 8000 }); await page.waitForTimeout(350); };

  console.log('— Première visite');
  await page.click('#acc-espace'); await page.waitForTimeout(400);
  chk(/Qui joue/.test(await titre()), 'Mon espace demande qui joue');
  await page.screenshot({ path: SHOTS + 'profils_1_premiere.png' });
  await page.click('#info-body button[type="submit"]'); chk(/Écris un prénom/.test(await page.textContent('#info-body .save-error')), 'prénom vide : refusé, avec un mot');
  await page.keyboard.press('Escape'); await page.click('#tab-espace [data-back], #home-btn'); await page.click('#acc-espace'); await page.waitForTimeout(400);
  chk(/Qui joue/.test(await titre()), 'fermé sans répondre : redemandé à la visite suivante');
  await page.fill('#profil-nom', '  Léa   Rose '); await page.keyboard.press('Enter'); await page.waitForTimeout(150);
  chk(await titre() === '' && /Léa Rose/.test(await page.textContent('#esp-profil')) && /Bonjour Léa Rose/.test(await toast()), 'prénom enregistré (espaces nettoyés), affiché dans Mon espace');
  chk(await ev('stars') === 42 && await ev("!!ownedCats.postou"), 'la partie déjà commencée est gardée');
  chk(await page.evaluate(() => JSON.parse(localStorage.getItem('kvb_profils')).liste[0].nom) === 'Léa Rose' && await page.evaluate(() => localStorage.getItem('geo_stars')) === '42', 'le premier profil garde ses clés d\'origine');

  console.log('— Ajouter');
  await page.click('#esp-profil'); await page.waitForTimeout(150);
  chk(await page.$$eval('.profil', l => l.length) === 1 && (await page.textContent('.profil')).includes('Joue maintenant · 42 ⭐ · ' + await ev('Object.keys(ownedCats).length + Object.keys(ownedBrain).length') + ' personnages'), 'la liste : Léa Rose, ses étoiles et ses personnages');
  await page.click('#profil-ajouter'); await page.fill('#profil-nom', 'léa rose'); await page.keyboard.press('Enter');
  chk(/déjà pris/.test(await page.textContent('#info-body .save-error')), 'deux fois le même prénom : refusé');
  await page.fill('#profil-nom', 'Tom'); await recharge(() => page.keyboard.press('Enter'));
  chk(await ecran() === 'home' && await ev('profilNom()') === 'Tom', 'nouveau profil : le jeu se recharge sur l\'accueil, sans l\'écran de démarrage');
  chk(await ev('stars') === 0 && !(await ev('!!ownedCats.postou')) && await ev("domLevel('calcul')") === 0, 'Tom commence de zéro');
  await ev('addStar(7); nivChoisir("calcul", 1)');
  await recharge(() => ev("parcoursOuvrir('francais-cp', 'practice')").catch(() => {}));
  chk(await ev('PARCOURS') === 'francais-cp' && await ev('profilNom()') === 'Tom' && await ev('stars') === 7, 'Tom ouvre le français du CP : toujours Tom, mêmes étoiles');
  await ev("progNoter('sons', 'qcm', 'alphabet', 0, true); progSave(); addStar(1)");

  console.log('— Changer');
  await ev("showTab('espace')"); await page.click('#esp-profil'); await page.waitForTimeout(150);
  chk(await page.$$eval('.profil-choix', l => l.map(b => b.getAttribute('aria-pressed')).join()) === 'false,true', 'deux profils, Tom est ouvert');
  await page.screenshot({ path: SHOTS + 'profils_2_liste.png' });
  await recharge(() => page.click('.profil-choix[data-profil="1"]'));
  chk(await ecran() === 'espace' && /Léa Rose/.test(await page.textContent('#esp-profil')), 'changer de profil : on revient dans Mon espace');
  chk(await ev('stars') === 42 && await ev('PARCOURS') === 'maths-ce1' && await ev("domLevel('calcul')") === 2 && await ev('progEvents.length') === 0, 'Léa Rose retrouve ses étoiles, sa matière et ses niveaux ; rien de Tom');
  await page.reload(); await page.waitForTimeout(400);
  chk(await ev('profilNom()') === 'Léa Rose', 'au lancement suivant : le dernier profil ouvert');
  const s = await page.$('#splash-start-btn'); if (s && await s.isVisible()) { await s.click(); await page.waitForTimeout(350); }

  console.log('— Sauvegarder, renommer, effacer');
  const copie = JSON.parse(await ev('JSON.stringify(saveObjet(stockObjet(), new Date()))'));
  chk(copie.profil === 'Léa Rose' && !JSON.stringify(copie).includes('Tom'), 'la copie porte le prénom, et ne contient que sa partie');
  await ev("showTab('espace')"); await page.click('#esp-profil'); await page.waitForTimeout(150);
  await page.click('.profil:nth-child(1) .profil-plus'); chk(!(await page.$('#profil-effacer')), 'on n\'efface pas le profil ouvert');
  await page.fill('#profil-nom', 'Léa'); await page.keyboard.press('Enter'); await page.waitForTimeout(150);
  chk(/^Léa$/.test(await page.textContent('.profil:nth-child(1) b')) && /Léa/.test(await page.textContent('#esp-profil')), 'renommé');
  await page.click('.profil:nth-child(2) .profil-plus'); await page.click('#profil-effacer');
  chk(/Effacer Tom pour toujours/.test(await page.textContent('#info-body')) && await page.evaluate(() => document.activeElement.textContent) === 'Non, le garder', 'effacer demande confirmation ; « Non » a le focus');
  await page.click('#profil-effacer-oui'); await page.waitForTimeout(150);
  chk(await page.$$eval('.profil', l => l.length) === 1 && await page.evaluate(() => Object.keys(localStorage).filter(k => /^p2:/.test(k)).length) === 0, 'Tom est effacé, et toute sa partie');
  chk(await ev('stars') === 42, 'Léa n\'a rien perdu');
  await ev("for(var i=0;i<5;i++){ PROFILS.liste.push({ id:PROFILS.suite++, nom:'N' + i }); } closeInfoDialog(); profilsDialogue()"); await page.waitForTimeout(150);
  chk(!(await page.$('#profil-ajouter')) && await page.evaluate(() => { const p = document.querySelector('#info-overlay .settings-panel').getBoundingClientRect(); return p.bottom <= innerHeight + 1; }), 'six profils au plus, et la liste tient dans l\'écran');
  chk(await ev('PROFILS.liste.every(function(p){ return p.id !== 2; })'), 'le numéro d\'un profil effacé ne resert jamais');
  console.log(bad ? 'ÉCHEC ' + bad : 'OK'); if (bad) process.exitCode = 1;
}).then(e => { if (e.length) process.exitCode = 1; });
