// Langue et vraisemblance des questions : 200 tirages par type de Quizz et par niveau. Les autres tests vérifient les
// calculs ; celui-ci relit les phrases : accords (« 1 cube », « 0 côté »), élisions (« d'arêtes », « l'étoile »), pas de
// « un(e) », billets qui existent, rectangles plus longs que larges, masses possibles, pas de réponse déjà citée dans la question.
const { withPage } = require('./lib');
withPage({ page: 'index_test.html' }, async (page) => {
  let bad = 0; const chk = (ok, msg) => { console.log(ok ? '  ok' : '  ✘ ÉCHEC', msg); if (!ok) bad++; };
  const ev = c => page.evaluate(x => window.__t.__eval(x), c);
  const L = JSON.parse(await ev(`(function(){ var r=[]; QCM_TYPE_DEFS.forEach(function(t){ for(var l=0;l<3;l++){ if(t.defaultLevels.indexOf(l)===-1) continue; for(var i=0;i<200;i++){ var q=t.generate(l); r.push([t.id,l,q.question,q.sub||'',q.explain||'',q.choices.map(function(c){return c.label;})]); } } }); return JSON.stringify(r); })()`));
  const bills = [5, 10, 20, 50, 100];
  const V = 'aàâeéèêëiîïoôuûyœAÀÂEÉÈÊËIÎÏOÔUÛYŒ';
  const rules = {
    'pas de « un(e) » ni de parenthèse d\'accord': t => /\b(un\(e\)|\w+\((s|e|es)\))/.test(t),
    '0 et 1 : le nom reste au singulier': t => /(^|[^\d,.  ])[  ]?\b[01] (?!fois|mois|plus|dans|des|cas|pas|heures? |bras|sous|puis|vers|sans)[a-zéèêç]{3,}[sx]\b/.test(t.replace(/\d[  ]\d{3}/g, '9999')),
    'élision devant une voyelle (d\'arêtes, l\'étoile)': t => new RegExp('(^|[^\\wÀ-ÿ-])(de|le|la|que|je|ne) ([' + V + '])', '').test(t.replace(/\b(de|le|la|que) (un|une) (à|sur)\b/g, '').replace(/le « /g, '').replace(/de (A|B|C|D|E)\b/g, '').replace(/la (1re|onze)/g, '')),
    '« juste avant 66 », pas « juste avant de 66 »': t => /juste (avant|après) de \d/.test(t),
    'accord de « quels »': t => /quels (dizaines|centaines|unités|formes)/.test(t),
    'pas d\'espace ou de ponctuation en double': t => / {2,}|\.\.(?!\.)|,,| ,/.test(t),
  };
  for (const name in rules) { const hit = L.filter(r => [r[2], r[3], r[4]].some(rules[name])); chk(hit.length === 0, name + (hit.length ? ' : ' + hit.length + ' — ' + [...new Set(hit.map(r => r[0]))].join(', ') + ' — ' + [hit[0][2], hit[0][3], hit[0][4]].filter(rules[name])[0].slice(0, 260) : '')); }
  const facts = {
    'billets : seulement ceux qui existent': r => { const m = /billet de (\d+)/.exec(r[2]); return m && !bills.includes(+m[1]); },
    'rectangle : la longueur dépasse la largeur': r => { const m = /(\d+) cm de long et (\d+) cm de large/.exec(r[2]); return m && +m[1] <= +m[2]; },
    'aucune explication ne répète deux fois la même chose': r => { const p = r[4].split(/[.:!?] /).map(x => x.trim().replace(/^(Un|Le|L')\s*/, '')).filter(x => x.length > 12); return new Set(p).size !== p.length; },
    'situer : les réponses ne citent pas un animal de la question': r => r[0] === 'situer' && r[5].some(c => r[2].includes(c.split(' ')[0])),
  };
  for (const name in facts) { const hit = L.filter(facts[name]); chk(hit.length === 0, name + (hit.length ? ' : ' + hit.length + ' — ' + hit[0].slice(2, 5).join(' | ').slice(0, 200) : '')); }
  // masses : le total de la balance reste dans l'intervalle plausible de l'objet
  const m = JSON.parse(await ev(`(function(){ var bad=[]; for(var i=0;i<1500;i++){ var b=TEMPLATE_FNS.balance(i%3), o=null; ['kg','g','kgg'].forEach(function(k){ MASSE_OBJ[k].forEach(function(x){ if(x[1]===b.nom && (k==='kg')===(b.unit==='kg')) o=x; }); }); if(!o || b.tot<o[2] || b.tot>o[3]) bad.push(b.nom+' '+b.tot+' '+b.unit); } return JSON.stringify(bad.slice(0,5)); })()`));
  chk(m.length === 0, 'masses : toujours possibles pour l\'objet ' + m.join(', '));
  chk(await ev(`milliers('1000 m, 12500 g, 999 cm, 3,1416')`) === '1\u00a0000 m, 12\u00a0500 g, 999 cm, 3,1416', 'milliers séparés par un espace');
  console.log(L.length + ' questions relues'); console.log(bad ? 'ÉCHEC' : 'langue_check OK'); process.exit(bad ? 1 : 0);
});
