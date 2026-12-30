// Mode débogage : « Tout débloquer » et « +50 étoiles » cachés derrière le code 0303, à ressaisir à chaque session.
const { withPage, SHOTS } = require('./lib');
withPage({ page: 'index_test.html', viewport: { width: 390, height: 844 } }, async (page) => {
  const ev = c => page.evaluate(x => window.__t.__eval(x), c);
  let bad = 0; const chk = (ok, m) => { console.log(ok ? '  ok' : '  ✘', m); if (!ok) bad++; };
  const vis = sel => page.evaluate(s => { const e = document.querySelector(s); if (!e) return false; const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== 'hidden'; }, sel);
  chk(!(await page.evaluate(() => !!document.getElementById('shop-plus50'))), 'plus de bouton « +50 ⭐ » dans la Boutique');
  await page.click('#settings-btn'); await page.waitForTimeout(300);
  chk(!(await vis('#unlock-all-btn')) && !(await vis('#debug-plus50-btn')) && !(await vis('#debug-code')), 'au départ : ni « Tout débloquer », ni « +50 », ni champ de code');
  await page.evaluate(() => document.getElementById('debug-open-btn').scrollIntoView());
  await page.click('#debug-open-btn');
  chk(await vis('#debug-code') && !(await vis('#unlock-all-btn')), 'le bouton « Mode débogage » demande un code');
  chk(await page.evaluate(() => document.getElementById('debug-code').type === 'password' && document.activeElement.id === 'debug-code'), 'champ masqué, focus dedans');
  await page.screenshot({ path: SHOTS + 'debug_code.png' });
  await page.fill('#debug-code', '1234'); await page.keyboard.press('Enter');
  chk(await vis('#debug-error') && !(await vis('#unlock-all-btn')) && await page.inputValue('#debug-code') === '', 'mauvais code : message, outils toujours cachés, champ vidé');
  const before = await ev('stars');
  await page.fill('#debug-code', '0303'); await page.keyboard.press('Enter');
  chk(await vis('#unlock-all-btn') && await vis('#debug-plus50-btn') && !(await vis('#debug-code')), 'bon code : outils visibles');
  await page.screenshot({ path: SHOTS + 'debug_tools.png' });
  await page.click('#debug-plus50-btn'); await page.click('#debug-plus50-btn');
  chk(await ev('stars') === before + 100 && await page.evaluate(() => localStorage.getItem('geo_stars')) === String(before + 100) && await page.evaluate(() => +document.getElementById('starCount').textContent) === before + 100, '+50 deux fois : étoiles ' + before + ' → ' + (before + 100) + ' (compteur et stockage)');
  await page.click('#unlock-all-btn');
  chk(await ev(`Object.keys(ownedCats).length === CAT_SPRITES.length && Object.keys(ownedBrain).length === BRAINROT_SPRITES.length`), 'tout débloquer fonctionne');
  // choisir le montant (y compris en retirer)
  await page.fill('#debug-stars', '37'); await page.keyboard.press('Enter');
  chk(await ev('stars') === 37 && await page.evaluate(() => localStorage.getItem('geo_stars') + document.getElementById('starCount').textContent) === '3737', 'montant choisi : 37 étoiles (compteur et stockage)');
  await page.fill('#debug-stars', '-5'); await page.keyboard.press('Enter');
  chk(await ev('stars') === 37, 'un montant négatif est refusé');
  // perdre un personnage : Évolué, mascotte et dans l'équipe de bataille
  const id = await ev(`(function(){ var s=CAT_SPRITES.filter(function(x){return !x.starter})[0]; evoCats[s.id]=1; saveEvo(); setMascot(s); btSel.cats[s.role]=[s.id]; return s.id; })()`);
  const lists = await page.evaluate(() => [...document.querySelectorAll('#debug-lose option')].map(o => o.value));
  chk(lists.length === await ev('CAT_SPRITES.length+BRAINROT_SPRITES.length-2') && !lists.includes(await ev('CAT_SPRITES.filter(function(s){return s.starter})[0].id')), 'liste : tous les possédés, sauf les deux offerts');
  await page.selectOption('#debug-lose', id); await page.click('#debug-lose-btn');
  chk(await ev(`!!ownedCats['${id}']`) && await vis('#debug-lose-yes'), 'une confirmation est demandée');
  await page.screenshot({ path: SHOTS + 'debug_perdre.png' });
  await page.click('#debug-lose-no'); chk(await ev(`!!ownedCats['${id}']`), 'annuler ne retire rien');
  await page.click('#debug-lose-btn'); await page.click('#debug-lose-yes');
  chk(await ev(`!ownedCats['${id}'] && !evoCats['${id}'] && mascotIds.cats===CAT_SPRITES.filter(function(s){return s.starter})[0].id && JSON.stringify(btSel).indexOf('"${id}"')<0`), 'retiré : possession, évolution, mascotte et équipe');
  chk(await page.evaluate(i => !['geo_owned_cats', 'geo_evo_cats', 'geo_bt_team_cats', 'geo_mascot_cats'].some(k => (localStorage.getItem(k) || '').includes('"' + i + '"') || localStorage.getItem(k) === i), id), 'retiré aussi du stockage');
  chk(await ev('stars') === 37 && !(await page.evaluate(i => [...document.querySelectorAll('#debug-lose option')].some(o => o.value === i), id)), 'étoiles inchangées, plus dans la liste');
  await page.click('#debug-off-btn');
  chk(!(await vis('#unlock-all-btn')) && !(await vis('#debug-panel')), 'quitter le mode débogage cache les outils');
  await page.click('#debug-open-btn');
  chk(await vis('#debug-code') && !(await vis('#unlock-all-btn')), 'après avoir quitté, le code est redemandé');
  // une nouvelle session (rechargement) : le code est redemandé même si le stockage persiste
  await page.fill('#debug-code', '0303'); await page.keyboard.press('Enter');
  await page.reload(); await page.waitForTimeout(800);
  const startBtn = await page.$('#splash-start-btn');
  if (startBtn) { await startBtn.click(); await page.waitForTimeout(600); }
  await page.click('#settings-btn'); await page.waitForTimeout(300);
  await page.click('#debug-open-btn');
  chk(await vis('#debug-code') && !(await vis('#unlock-all-btn')) && !(await vis('#debug-plus50-btn')), 'après rechargement : code redemandé (rien n\'est mémorisé)');
  console.log(bad ? 'ÉCHEC' : 'OK');
});
