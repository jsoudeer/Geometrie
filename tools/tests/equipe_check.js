// L'équipe (src/js/personnages/equipe.js) : l'équipe réelle est valide et jouable ; une équipe modifiée (personnages retirés, ordre, rôle,
// défi du boost, personnage offert, défi sans récompense) est bien suivie par la Boutique, la Bataille, la mascotte et la sauvegarde.
const { withPage } = require('./lib');
const { execFileSync } = require('child_process');
const path = require('path');
let bad = 0; const chk = (ok, m) => { console.log(ok ? '  ok' : '  ✘ ÉCHEC', m); if (!ok) bad++; };
(async () => {
  chk(/valide/.test(execFileSync('python3', [path.join(__dirname, '../equipe.py'), 'verifier'], { encoding: 'utf8' })), 'src/js/personnages/equipe.js passe le contrôle');
  let e = await withPage({ page: 'index_test.html', equipe: null }, async page => {
    const J = async c => JSON.parse(await page.evaluate(x => window.__t.__eval('JSON.stringify(' + x + ')'), c));
    const r = await J(`{ sans: CAT_SPRITES.concat(BRAINROT_SPRITES).filter(function(s){ return !CUSTOM_IMG[s.id]; }).map(function(s){ return s.id; }),
      trop: Object.keys(CUSTOM_IMG).filter(function(id){ return !findAnySprite(id); }), ordre: CAT_SPRITES.map(function(s){ return s.id; }), on: EQUIPE.cats.filter(function(d){ return d.on; }).map(function(d){ return d.id; }) }`);
    chk(!r.sans.length && !r.trop.length, 'images embarquées = personnages gardés ' + r.sans + r.trop);
    chk(r.ordre.join() === r.on.join(), 'l\'ordre du jeu est celui du fichier');
    await page.evaluate(() => window.__t.__eval("unlockAllSprites(); showTab && 0; 0"));
    await page.bataille(); await page.waitForTimeout(300);
    chk(await page.evaluate(() => ['classic', 'support', 'archer'].every(r => document.querySelectorAll('#bt-grid-' + r + ' .sprite-card').length >= 3)), 'Bataille : au moins 3 cartes par rôle');
  });
  bad += e.length;
  const q = JSON.parse(JSON.stringify(require('./equipe_reference.json'))), c = id => q.cats.find(s => s.id === id);
  c('cat01').on = false; c('cat01').depart = false; c('cat36').depart = true;            // l'offert change
  c('cat02').role = 'archer'; c('cat02').skill = 'monnaie'; c('cat02').name = 'Rosette';
  c('cat21').on = false;                                                                  // récompense du défi 0
  q.cats = [c('cat47'), ...q.cats.filter(s => s.id !== 'cat47')];
  e = await withPage({ page: 'index_test.html', equipe: q, init: () => {
    localStorage.setItem('geo_owned_cats', '["cat01","cat02","cat03","cat21"]'); localStorage.setItem('geo_owned_brain', '["br01"]');
    localStorage.setItem('geo_mascot_cats', 'cat01'); localStorage.setItem('geo_bt_team_cats', '{"classic":["cat01","cat02","cat03"],"support":[],"archer":[]}');
  } }, async page => {
    const ev = x => page.evaluate(x => window.__t.__eval(x), x), J = async x => JSON.parse(await ev('JSON.stringify(' + x + ')'));
    chk(await ev("CAT_SPRITES[0].id==='cat47' && !findAnySprite('cat01') && CAT_SPRITES.length===57"), 'retirés absents, ordre suivi');
    chk(await ev("!!ownedCats.cat36 && mascotIds.cats==='cat36'"), 'le nouveau personnage offert est donné, et remplace la mascotte retirée');
    chk(await ev("btOwnedCount('cats')") === 3, 'le compte des personnages débloqués ignore les retirés');
    await page.click('#stars-btn'); await page.waitForTimeout(300);
    const t = await page.textContent('#shop-grid');
    chk(/Rosette/.test(t) && !/Lavandou|Flocon/.test(t) && t.indexOf('Capyjama') < t.indexOf('Rosette'), 'Boutique : nom modifié, retirés invisibles');
    chk((await page.textContent('#shop-collection-count')).startsWith('3 / 57'), 'compteur : ' + await page.textContent('#shop-collection-count'));
    await page.bataille(); await page.waitForTimeout(300);
    const s = await J('btSel.cats');
    chk(s.classic.join() === 'cat03' && !/Rosette/.test(await page.textContent('#bt-grid-classic')) && /Rosette/.test(await page.textContent('#bt-grid-archer')), 'équipe gardée : ni retiré, ni rôle changé : ' + JSON.stringify(s));
    chk(await ev("skillFor(findAnySprite('cat02'),0).id") === 'monnaie', 'le défi du boost est celui choisi');
    chk(await ev("isChallengeDone(0) && completeChallenge(0).length===0 && !isChallengeDone(1) && completeChallenge(1).length===1"), 'défi sans récompense : rien d\'annoncé ; les autres marchent');
    chk(await ev("JSON.parse(localStorage.getItem('geo_owned_cats')).indexOf('cat01')!==-1"), 'un personnage gagné puis retiré reste dans la sauvegarde');
    chk(await ev("evoArt(findAnySprite('cat36'),2).exact && evoArt(findAnySprite('cat36'),2).rec.t===1"), 'nouveaux : image Ultime détourée');
    await ev('resetProgress(); 0');
    chk(await ev("Object.keys(ownedCats).join()==='cat36'"), 'effacer la progression garde le personnage offert');
  });
  bad += e.length;
  console.log(bad ? 'ÉCHEC' : 'equipe_check OK'); process.exit(bad ? 1 : 0);
})();
