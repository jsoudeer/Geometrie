// Images du jeu (fichiers à part, docs/img) : secours si une image manque, et image arrivée en retard sur un écran déjà redessiné.
const { withPage } = require('./lib');
withPage({ page: 'index_test.html' }, async (page) => {
  const ev = c => page.evaluate(x => window.__t.__eval(x), c);
  let bad = 0; const chk = (ok, m) => { console.log(ok ? '  ok' : '  ✘', m); if (!ok) bad++; };
  const boite = "document.getElementById('essai')";
  await page.evaluate(() => { const d = document.createElement('div'); d.id = 'essai'; document.body.appendChild(d); });
  // image introuvable (hors ligne avant la fin du téléchargement) : le dessin de secours apparaît
  await page.route('**/docs/img/cat03-*', r => r.abort());
  await ev(`renderSpriteVisual(${boite}, findAnySprite('cat03'), 0)`); await page.waitForTimeout(400);
  chk(await page.evaluate(() => { const s = document.querySelector('#essai > svg'); return !document.querySelector('#essai img') && getComputedStyle(s).visibility === 'visible' && s.childNodes.length > 0; }), 'visage introuvable : dessin de secours');
  await ev(`renderCreatureVisual(${boite}, findAnySprite('cat03'), 'full', 0)`); await page.waitForTimeout(500);
  chk(await page.evaluate(() => !!document.querySelector('#essai .fullbody-compose')), 'en pied introuvable : personnage composé');
  // réseau lent : le conteneur montre un autre personnage entre-temps, la première image ne doit pas s'ajouter
  await page.route('**/docs/img/cat01-*', async r => { await new Promise(f => setTimeout(f, 700)); await r.continue(); });
  for (const mode of ['full', 'head']) {
    await ev(`renderCreatureVisual(${boite}, findAnySprite('cat01'), '${mode}', 0, 0); renderCreatureVisual(${boite}, findAnySprite('cat05'), '${mode}', 0, 0)`);
    await page.waitForTimeout(1300);
    const L = await page.evaluate(() => [...document.querySelectorAll('#essai img')].map(i => i.src.split('/').pop()));
    chk(L.length === 1 && /^cat05-/.test(L[0]), 'image en retard ignorée (' + mode + ') : ' + L.join());
  }
  console.log(bad ? 'ÉCHEC' : 'OK');
});
