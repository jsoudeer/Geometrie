// Team Kawaii : dans l'équipe réelle, chaque personnage a toutes ses images ; le clan s'appelle « Team Kawaii ».
const { withPage } = require('./lib');
withPage({ page: 'index_test.html', equipe: null, viewport: { width: 390, height: 780 } }, async (page) => {
  let bad = 0; const chk = (ok, msg) => { console.log(ok ? '  ok' : '  ✘ ÉCHEC', msg); if (!ok) bad++; };
  const ev = c => page.evaluate(x => window.__t.__eval(x), c);
  // l'équipe réelle : le nombre et les raretés suivent les réglages, rien n'est figé ici
  const all = JSON.parse(await ev(`JSON.stringify(CAT_SPRITES.concat(BRAINROT_SPRITES).map(function(s){ var e = CUSTOM_IMG[s.id] || {}; return [s.id, s.name, !!(e.f && e.u && e.e1 && e.e2)]; }))`));
  chk(all.length > 0 && all.every(a => a[2]), 'les ' + all.length + ' personnages gardés ont visage, image en pied, Évolué et Ultime : ' + all.filter(a => !a[2]).map(a => a[0]).join(','));
  chk(new Set(all.map(a => a[1])).size === all.length, 'aucun nom en double');
  await ev("unlockAllSprites(); 0");
  await page.click('#stars-btn'); await page.waitForTimeout(500);
  const shop = await page.evaluate(() => { const c = [...document.querySelectorAll('#shop-grid .sprite-card')]; return { tag: document.getElementById('shop-clan-tag').textContent, n: c.length, imgs: c.filter(x => x.querySelector('img.sp-custom-img')).length }; });
  chk(/Team Kawaii/.test(shop.tag), 'boutique : clan « ' + shop.tag + ' »');
  chk(shop.n > 0 && shop.imgs === shop.n, 'boutique : les ' + shop.n + ' cartes ont leur image');
  await page.click('#battle-btn'); await page.waitForTimeout(300);
  chk(/Team Kawaii/.test(await page.evaluate(() => document.getElementById('bt-intro').textContent)), 'bataille : « Tu joues avec la Team Kawaii »');
  chk(!/Chats kawaii|Chats Kawaii/.test(await page.evaluate(() => document.body.innerText)), 'plus de « Chats kawaii » à l\'écran');
  // Repli : sans image en pied, l'écran Admirer montre le grand visage (pas le corps de chat générique)
  await ev(`delete CUSTOM_IMG[CAT_SPRITES[0].id].u; delete CUSTOM_IMG[CAT_SPRITES[0].id].e1; delete CUSTOM_IMG[CAT_SPRITES[0].id].e2; showAdmire(CAT_SPRITES[0]); 0`); await page.waitForTimeout(700);
  chk(await page.evaluate(() => !!document.querySelector('.adm-art img.sp-face-as-full') && !document.querySelector('.adm-art .fullbody-compose')), 'Admirer : grand visage arrondi au lieu du corps générique');
  await page.keyboard.press('Escape');
  console.log(bad ? 'ÉCHEC' : 'kawaii_check OK'); process.exit(bad ? 1 : 0);
});
