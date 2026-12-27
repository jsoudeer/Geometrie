// Montée de niveau en mode Manuel : 5 bonnes réponses d'affilée → niveau suivant, appliqué à la question SUIVANTE seulement.
// Avec un niveau choisi dans le menu (Facile / Moyen / Difficile) et en Chrono, le niveau ne bouge jamais tout seul.
// (« À mon niveau », un niveau par thème : niveau_theme_check.js)
const { withPage } = require('./lib');
const assert = require('assert');
withPage({ page: 'index_test.html', viewport: { width: 390, height: 900 } }, async (page) => {
  const ev = c => page.evaluate(x => window.__t.__eval(x), c);
  const lvl = () => ev('globalLevel');
  const good = async n => { for (let i = 0; i < n; i++) await page.evaluate(() => window.__t.onPracticeAnswered(true)); };
  // niveau choisi dans le menu : il reste où on l'a mis
  await page.click('#menu-btn'); await page.click('.tab-btn[data-tab="moyen"]');
  await good(12); await ev('nextPracticeQuestion()');
  assert.equal(await lvl(), 1, 'Moyen choisi dans le menu : on y reste après 12 bonnes réponses');
  assert.equal(await page.evaluate(() => window.__t.getStreak()), 12, 'la série sans faute, elle, continue');
  // mode Manuel
  await page.click('#menu-btn'); await page.click('.tab-btn[data-tab="manuel"]');
  await page.evaluate(() => [...document.querySelectorAll('#manual-domain-row .level-btn')].find(x => x.textContent.includes('Mesures')).click());
  await page.evaluate(() => [...document.querySelectorAll('#manual-unit-row .level-btn')].find(x => x.textContent.trim() === 'Mesurer').click());
  await page.evaluate(() => document.querySelectorAll('#manual-level-row .level-btn')[0].click());
  await good(4); await ev('nextPracticeQuestion()'); assert.equal(await lvl(), 0, '4 bonnes réponses : pas encore');
  await page.evaluate(() => window.__t.onPracticeAnswered(false)); await good(4);
  await ev('nextPracticeQuestion()'); assert.equal(await lvl(), 0, 'erreur puis 4 bonnes : toujours Facile');
  await good(1);
  const q = await ev('questionSignature(currentFamily)'); await page.waitForTimeout(1200);
  assert.equal(await lvl(), 0, '5 d\'affilée : rien ne change tant que l\'enfant n\'a pas demandé la question suivante');
  assert.equal(await ev('questionSignature(currentFamily)'), q, 'la question affichée n\'est pas remplacée sous ses doigts');
  await ev('nextPracticeQuestion()'); assert.equal(await lvl(), 1, 'question suivante : Moyen');
  await good(5); await ev('nextPracticeQuestion()'); assert.equal(await lvl(), 2, 'puis Difficile');
  await good(12); await ev('nextPracticeQuestion()'); assert.equal(await lvl(), 2, 'Difficile est le dernier niveau');
  // chrono : jamais
  await page.click('#menu-btn'); await page.click('.tab-btn[data-tab="facile"]');
  await page.evaluate(() => [...document.querySelectorAll('#practice-mode .level-btn')].find(x => x.textContent.includes('Chrono')).click());
  await page.click('#countdown-start-btn');
  await good(8); await page.waitForTimeout(600);
  assert.equal(await lvl(), 0, 'pas de montée en chrono');
  console.log('avance_check OK');
});
