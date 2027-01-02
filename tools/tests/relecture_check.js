// Défauts trouvés en relisant un lot de 848 questions (HISTORIQUE § 105) : ils ne doivent pas revenir.
const { withPage } = require('./lib');
withPage({ page: 'index_test.html', viewport: { width: 390, height: 844 } }, async (page) => {
  let bad = 0; const chk = (ok, m) => { console.log(ok ? '  ok' : '  ✘ ÉCHEC', m); if (!ok) bad++; };
  const J = async c => JSON.parse(await page.evaluate(x => window.__t.__eval(x), 'JSON.stringify(' + c + ')'));
  const tirer = (id, n) => J(`(function(){ var d = quizTypeById('${id}'), l = []; for(var i=0;i<${n};i++){ var q = d.generate(d.defaultLevels[i % d.defaultLevels.length]); l.push({ q:q.question, s:q.sub, e:q.explain, f:q.figure && q.figure.d.texte || '', ok:q.choices.filter(function(c){ return c.ok; })[0].label }); } return l; })()`);
  const aucun = async (id, re, m, n = 400) => { const ko = (await tirer(id, n)).filter(x => re.test(x.q + ' # ' + x.e)); chk(!ko.length, m + (ko[0] ? ' — ' + JSON.stringify(ko[0]) : '')); };
  const chasse = (await tirer('chasse', 300)).filter(x => /rectangles/.test(x.q));
  chk(chasse.length > 30 && chasse.every(x => !/carré/.test(x.f)), 'chasse : aucun carré affiché quand on compte les rectangles (un carré en est un)');
  const so = await J(`(function(){ var l = []; for(var a=10;a<=999;a+=7) for(var b=1;b<a;b+=13) l.push([a, b, subExplain(a, b)]); return l; })()`);
  const faux = so.filter(([a, b, t]) => {
    const calc = t.split('Résultat')[0].split(' ; ').map(p => p.replace(/\([^)]*\)/g, '').match(/: ([\d -]+) = (\d+)/));
    return calc.some(m => !m || m[1].split('-').map(Number).reduce((x, y) => x - y) !== +m[2]) || calc.map(m => m[2]).reverse().join('').replace(/^0+(?=\d)/, '') !== String(a - b);
  });
  chk(!faux.length, 'soustraction posée : ' + so.length + ' explications justes, colonne par colonne' + (faux[0] ? ' — ' + faux[0] : ''));
  chk(await J('subExplain(52, 17)') === "unités : 12 - 7 = 5 (on emprunte 1) ; dizaines : 5 - 1 (l'emprunt) - 1 = 3. Résultat : 35.", 'même méthode que l\'exemple de la leçon (52 − 17)');
  await aucun('calc', /\bx\b/, 'calcul : « ? » pour le nombre qui manque, pas x');
  await aucun('tables', /ajoute un zéro/, 'tables : × 10, chaque unité devient une dizaine');
  await aucun('fraction', /(\d+\/\d+) = \1\./, 'fractions : pas de « 1/2 = 1/2 »');
  await aucun('masses', /(?<!× 1 000 g = )(?<!× )\b(\d+ g) = \1(?!\d)/, 'masses : pas de « 500 g = 500 g »');
  await aucun('contenances', /(?<!× )\b(\d+ cL) = \1/, 'contenances : pas de « 50 cL = 50 cL »');
  await aucun('duree', / (commence|part) à [0-7] h|cela dure.*bus part|dépasse 60/, 'durées : rien ne commence avant 8 h');
  await aucun('probleme2', /gomme|règle|stylo|cahier/, 'problèmes : pas de gomme à 20 €');
  const vie = await tirer('vie', 300);
  chk(vie.filter(x => /coûte/.test(x.q)).every(x => /^\d+ €$/.test(x.ok)) && vie.filter(x => /crayon/.test(x.q)).every(x => /^\d+ cm$/.test(x.ok)), 'maths de la vie : les réponses ont leur unité');
  console.log(bad ? 'ÉCHEC ' + bad : 'OK'); if (bad) process.exitCode = 1;
}).then(e => { if (e.length) process.exitCode = 1; });
