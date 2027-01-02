// Le contenu des cinq classes, toutes matières (contenu*.js) : chaque activité × classe × niveau donne des questions complètes, avec une seule bonne réponse.
const { withPage } = require('./lib');
withPage({ page: 'index_test.html' }, async (page) => {
  let bad = 0; const chk = (ok, m) => { console.log(ok ? '  ok' : '  ✘ ÉCHEC', m); if (!ok) bad++; };
  const J = async c => JSON.parse(await page.evaluate(x => window.__t.__eval(x), 'JSON.stringify(' + c + ')'));

  // 1. la liste des activités
  const acts = await J('CONTENUS.map(function(c){ return { id:c.id, matiere:c.matiere, theme:c.theme, nom:c.nom, themes:MATIERE_THEMES[c.matiere].map(function(t){ return t.id; }) }; })');
  const doubles = acts.filter((a, i) => acts.findIndex(b => b.id === a.id) !== i).map(a => a.id);
  chk(!doubles.length, acts.length + ' activités, identifiants uniques' + (doubles.length ? ' — ' + doubles : ''));
  chk(acts.every(a => a.nom && a.themes.includes(a.theme)), 'un nom et un thème connu');
  const vides = await J('expParcours().map(function(p){ return [p, themesDe(p).filter(function(t){ return !expActivites(p).some(function(a){ return a.theme === t.id; }); }).map(function(t){ return t.id; })]; })');
  chk(vides.length === 20 && vides.every(v => !v[1].length), 'vingt parcours, aucun thème vide ' + vides.filter(v => v[1].length).map(v => v[0] + ' (' + v[1] + ')').join(', '));

  const sans = await J(`[].concat.apply([], expParcours().map(function(p){ return TYPES_PAR_PARCOURS[p].filter(function(d){ return !LESSONS['qcm|' + d.id]; }).map(function(d){ return p + ' ' + d.id; }); }))`);
  chk(!sans.length, 'chaque activité des vingt parcours a sa leçon' + (sans.length ? ' — ' + sans.join(', ') : ''));
  const lecons = await J(`(function(){ var avant = PARCOURS, l = []; LECON_CLASSES.forEach(function(c){ PARCOURS = 'maths-' + c; Object.keys(LECON_TEXTES).forEach(function(id){ l.push([c + ' ' + id, leconTexte(id)]); }); }); PARCOURS = avant; return l; })()`);
  const mal = lecons.filter(x => !x[1] || x[1].length < 60 || /undefined|NaN|\[object/.test(x[1]) || (x[1].match(/\*\*/g) || []).length % 2);
  chk(lecons.length > 1000 && !mal.length, lecons.length + ' leçons × classes : texte propre' + (mal.length ? ' — ' + JSON.stringify(mal[0]) : ''));
  const noms = await J(`expParcours().map(function(p){ var l = TYPES_PAR_PARCOURS[p].map(function(d){ return d.label; }); return [p, l.length, l.filter(function(t, i){ return l.indexOf(t) !== i; })]; })`);
  chk(noms.every(x => x[1] >= 13 && !x[2].length), 'pas deux activités du même nom dans un parcours : ' + noms.map(x => x[0] + ' ' + x[1]).join(', '));

  // 2. beaucoup de questions : bien formées, une seule bonne réponse
  const tout = await J(`withSeed(41, function(){ var l = []; expParcours().forEach(function(p){ expActivites(p).forEach(function(a){ if(!/^(cp|ce1|ce2|cm1|cm2)-/.test(a.id)) return; a.niveaux.forEach(function(lv){ for(var i=0;i<40;i++){ var q; try{ q = a.gen(lv); }catch(e){ if(/trop visuelle/.test(e.message)) return; q = { erreur:e.message }; } q.id = a.id; q.lv = lv; q.p = p; l.push(q); } }); }); }); return l; })`);
  const meme = (a, b) => [...a].sort().join('|') === [...b].sort().join('|'), unique = l => new Set(l).size === l.length;
  const CHAMPS = ['format', 'question', 'choix', 'reponse', 'explication', 'resume', 'aide', 'texte', 'entendu', 'ecoute', 'masque', 'langue', 'figure', 'eclair', 'virgule', 'etiquettes', 'colonnes', 'gauche', 'droite', 'id', 'lv', 'p'];
  const net = m => m.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  function defaut(q) {
    if (q.erreur) return q.erreur;
    if (/undefined|NaN|\[object|\bnull\b/.test(JSON.stringify(q))) return 'texte cassé';
    const k = Object.keys(q).find(x => !CHAMPS.includes(x)); if (k) return 'champ inconnu : ' + k;
    if (!q.question || !q.explication || q.explication.length < 4) return 'question ou explication vide';
    const t = [q.question, q.aide, q.texte, q.explication].filter(Boolean).join(' ');
    if (q.format === 'ordonner' && net(q.explication) === net(q.reponse.join(', ') + '.')) return 'l\'explication répète la réponse';
    if (/ {2}|(^|[^.])\.\.($|[^.])|\.\s?\.\s|^ | ,| \.(?!\.)/.test(t)) return 'espaces ou ponctuation';
    const el = t.replace(/«[^»]*»/g, '').match(/(?<![\p{L}-])(de|que|je|ne|se|me|te|le|la|jusque) (?!onz|oui|[IVX]+e)[aeéèêiouAEÉI]\p{L}/u); if (el) return 'élision : ' + el[0];
    if (/à voix haute|répète (après|le|la)|prononce /i.test(t)) return 'réponse à dire à voix haute';
    if (q.p.startsWith('anglais') && (q.entendu || q.ecoute) && q.langue !== 'en') return 'langue de la voix';
    if (q.ecoute && !/^(choix|etiquettes)$/.test(q.ecoute)) return 'ecoute';
    switch (q.format) {
      case 'choisir': return q.choix.length < 2 || !unique(q.choix) || !q.choix.includes(q.reponse) ? 'choix' : '';
      case 'toucher': return !q.reponse.length || q.reponse.length >= q.choix.length || q.reponse.some(x => !q.choix.includes(x)) ? 'choix à toucher' : '';
      case 'ordonner': return q.reponse.length < 2 || q.reponse.some(x => !q.etiquettes.includes(x)) || (unique(q.etiquettes) && q.etiquettes.join('|') === q.reponse.join('|')) ? 'étiquettes' : '';
      case 'trier': return !meme(Object.keys(q.reponse), q.etiquettes) || !unique(q.etiquettes) || !meme(new Set(Object.values(q.reponse)), q.colonnes) ? 'colonnes' : '';
      case 'relier': return !meme(Object.keys(q.reponse), q.gauche) || !meme(Object.values(q.reponse), q.droite) || !unique(q.gauche) || !unique(q.droite) ? 'paires' : '';
      case 'ecrire': return typeof q.reponse !== 'string' || !q.reponse ? 'réponse' : '';
      default: return 'format ' + q.format;
    }
  }
  const ko = tout.map(q => [defaut(q), q]).filter(x => x[0]);
  chk(!ko.length, tout.length + ' questions bien formées' + (ko.length ? ' — ' + ko.length + ' défauts : ' + [...new Set(ko.map(x => x[1].id + ' : ' + x[0]))].slice(0, 12).join(' / ') + ' — ' + JSON.stringify(ko[0][1]) : ''));
  const de = id => tout.filter(q => q.id === id || q.id === 'cp-' + id || q.id === 'ce1-' + id);
  const tous = (id, f, m) => { const l = de(id), x = l.find(q => !f(q)); chk(l.length && !x, m + ' (' + l.length + ')' + (x ? ' — ' + JSON.stringify(x) : '')); };

  // 3. on refait les réponses autrement
  const calc = tout.filter(q => q.format === 'ecrire' && /^[\d\s+×?=-]+$/.test(q.question.replace(/Pose et calcule : /, '')));
  const juste = q => { let [g, d] = q.question.replace('Pose et calcule : ', '').split('='); const v = s => s.replace('?', q.reponse).replace(/×/g, '*'); return eval(v(g)) === (d === undefined || d.trim() === '?' ? +q.reponse : eval(v(d))); };
  chk(calc.length > 300 && calc.every(juste), calc.length + ' calculs refaits' + (calc.find(q => !juste(q)) ? ' — ' + JSON.stringify(calc.find(q => !juste(q))) : ''));
  tous('payer', q => { const v = q.choix.map(x => parseInt(x, 10)), s = +q.question.match(/(\d+) €/)[1], f = new Set(); for (let m = 1; m < 1 << v.length; m++) { const l = v.filter((x, i) => m >> i & 1); if (l.reduce((a, b) => a + b) === s) f.add(l.sort().join()); } return f.size === 1; }, 'payer : une seule façon');
  const robot = q => { const [, c, l, s] = q.figure.match(/en ([A-E])(\d) et regarde vers (le haut|la droite|le bas|la gauche)/); return { x: 'ABCDE'.indexOf(c), y: l - 1, s: ['le haut', 'la droite', 'le bas', 'la gauche'].indexOf(s) }; };
  const suit = (r, p) => { let { x, y, s } = r; p.replace(/avance de (\d)/g, (m, n) => Array(+n).fill('avance').join(', ')).split(', ').forEach(o => { if (/droite/.test(o)) s = (s + 1) % 4; else if (/gauche/.test(o)) s = (s + 3) % 4; else { x += [0, 1, 0, -1][s]; y += [-1, 0, 1, 0][s]; } }); return 'ABCDE'[x] + (y + 1); };
  tous('robot', q => suit(robot(q), q.question.match(/ordres : (.*)\. Où/)[1]) === q.reponse, 'robot : arrivée refaite');
  tous('programmer', q => { const but = q.question.match(/en ([A-E]\d)/)[1]; return q.choix.filter(c => suit(robot(q), c) === but).join('|') === q.reponse; }, 'robot : un seul programme arrive au but');
  tous('lireCalendrier', q => { const J = ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche']; const n = +q.figure.match(/: (\d+) jours/)[1], d = J.indexOf(q.figure.match(/un (\w+)\.$/)[1]), dates = j => Array.from({ length: n }, (x, i) => i + 1).filter(k => J[(d + k - 1) % 7] === j); let m; if ((m = q.question.match(/Combien y a-t-il de (\w+)s dans/))) return dates(m[1]).length === +q.reponse; if ((m = q.question.match(/date du (\d)e (\w+) d/))) return dates(m[2])[m[1] - 1] === +q.reponse; if (q.format === 'ecrire') return +q.reponse <= n; return J[(J.indexOf(q.figure.match(/un (\w+)\.$/)[1]) + +q.question.match(/le (\d+)/)[1] - 1) % 7] === q.reponse; }, 'calendrier : jour refait');
  tous('alphabet', q => q.format === 'choisir' || q.reponse.every((m, i) => !i || net(q.reponse[i - 1]) < net(m)), 'ordre alphabétique');
  tous('dictionnaire', q => { const m = q.question.match(/« ([^»]+) » à « ([^»]+) »/); return !m || q.choix.filter(c => net(c) >= net(m[1]) && net(c) <= net(m[2])).length === 1; }, 'dictionnaire : un seul mot dans la page');
  tous('motifs', q => { if (/ième|e forme/.test(q.question)) { const f = [...new Intl.Segmenter().segment(q.figure.replace(/^[^:]*: |\.$/g, '').replace(/ /g, ''))].map(x => x.segment), n = +q.question.match(/(\d+)e/)[1], u = q.explication.match(/a (\d) formes/)[1]; return f[(n - 1) % u] === q.reponse; } const f = q.figure.replace(/^[^:]*: |\.$/g, ''); return q.choix.filter(c => f.split(c).length > 3 && !f.split(c).join('').trim()).join() === q.reponse; }, 'motifs : un seul choix reconstruit la frise');
  tous('syllabesAssembler', q => q.reponse.join('') === q.figure.match(/\((.*)\)/)[1], 'syllabes : elles forment le mot');
  tous('peser', q => q.reponse.reduce((s, x) => s + parseInt(x, 10), 0) === +q.question.match(/(\d+) g/)[1], 'masses');
  // CE2, CM1, CM2
  const toutes = id => tout.filter(q => q.id.replace(/^\w+-/, '') === id), tous2 = (id, f, m) => { const l = toutes(id), x = l.find(q => !f(q)); chk(l.length && !x, m + ' (' + l.length + ')' + (x ? ' — ' + JSON.stringify(x) : '')); };
  const rom = r => { const V = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 }; return [...r].reduce((t, c, i) => t + (V[c] < (V[r[i + 1]] || 0) ? -V[c] : V[c]), 0); };
  tous2('romains', q => { const a = q.question.match(/s'écrit ([IVXLCDM]+) en/); return a ? rom(a[1]) === +q.reponse : q.choix.filter(c => rom(c) === +q.question.match(/écrit-on (\d+)/)[1]).join() === q.reponse; }, 'chiffres romains relus');
  tout.filter(q => /^(ce2|cm1|cm2)-siecles$/.test(q.id) && /En quel siècle/.test(q.question)).forEach(q => { const a = +q.question.match(/\d+/)[0], k = rom(q.reponse.match(/[IVXL]+/)[0]); if (!(a > (k - 1) * 100 && a <= k * 100)) chk(false, 'siècle : ' + q.question + ' ' + q.reponse); });
  const EN1 = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty'.split(' '), EN10 = { twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90 };
  const en = t => { let tot = 0, c = 0; t.split(/[ -]/).forEach(w => { if (w === 'and') return; if (w === 'hundred') c *= 100; else if (w === 'thousand') { tot += c * 1000; c = 0; } else { const v = w in EN10 ? EN10[w] : EN1.indexOf(w); if (v < 0) throw new Error(w); c += v; } }); return tot + c; };
  tous2('nombresEn', q => q.format === 'choisir' ? q.choix.filter(c => en(c) === +q.question.match(/\d+/)[0]).join() === q.reponse : / plus /.test(q.entendu) ? q.entendu.split(' plus ').map(en).reduce((a, b) => a + b) === +q.reponse : en(q.entendu) === +q.reponse, 'nombres en anglais relus');
  tous2('heureEn', q => { const t = q.entendu.replace(/It's |\./g, ''), [h, m] = q.reponse.split(' h').map(x => +x || 0); let a; if ((a = t.match(/^(.*) o'clock$/))) return en(a[1]) === h && !m; a = t.match(/^(.*) (past|to) (.*)$/); const v = a[1] === 'half' ? 30 : a[1] === 'quarter' ? 15 : en(a[1]), x = en(a[3]); return a[2] === 'past' ? h === x && m === v : h % 12 + 1 === x && m === 60 - v; }, 'heures en anglais relues');
  tous2('prixEn', q => { const p = [...q.entendu.matchAll(/\b(?:is|costs|It's) ([a-z -]+?) pounds?\b/g)].map(m => en(m[1])); return (p.length === 1 ? p[0] : /ensemble/.test(q.question) ? p[0] + p[1] : p[1]) === +q.reponse; }, 'prix en anglais relus');
  tous2('epeler', q => q.entendu.replace(/, /g, '').toLowerCase() === q.reponse, 'mots épelés');
  tous2('machineVerbes', q => q.choix.filter(c => c === q.reponse).length === 1 && q.reponse.split(/[ ']/)[0].replace(/^j$/, 'je') === q.question.match(/« (\S+?)[ ']/)[1].replace(/^j$/, 'je'), 'machine à conjuguer : même personne');
  tous2('melanges', q => q.format !== 'ecrire' || (v => (/Combien pèse/.test(q.question) ? v[0] + v[1] : v[0] - v[1]) === +q.reponse)(q.question.match(/\d+/g).map(Number)), 'la masse se conserve');
  tous2('mouvement', q => q.format !== 'ecrire' || (v => (/Quelle distance/.test(q.question) ? v[0] * v[2] : v[0] / v[1]) === +q.reponse)(q.question.match(/\d+/g).map(Number)), 'distance et vitesse');
  tous2('tare', q => q.format !== 'ecrire' || (v => v[1] - v[0] === +q.reponse)(q.question.match(/\d+/g).map(Number)), 'tare enlevée');
  // conjugaison : tout ce qui est demandé à l'enfant est une forme de cette liste (relue dans un manuel), et les terminaisons suivent la personne
  const FIN = { je: /(e|s|x|ai)$/, tu: /(s|x)$/, il: /(e|a|t|d)$/, elle: /(e|a|t|d)$/, nous: /(ons|es|mes)$/, vous: /(ez|es|tes)$/, ils: /(nt|s)$/, elles: /(nt|s)$/ };
  ['presentEcrire', 'imparfaitFutur', 'passeSimple'].forEach(id => tous2(id, q => { const s = q.question.match(/: (j'|\S+)/)[1].replace("j'", 'je'); return FIN[s].test(q.reponse); }, id + ' : terminaisons'));
  ['passeCompose', 'plusQueParfait'].forEach(id => tous2(id, q => { const s = q.question.match(/: (j'|\S+)/)[1].replace("j'", 'je'), [a, p] = q.reponse.split(' '), etre = /^(est|sont|était|étaient)$/.test(a); return !etre || (/^elle/.test(s) ? /es?$/.test(p) : !/es?$/.test(p)) && /s$/.test(s) === /s$/.test(p); }, id + ' : accord avec être'));
  const conj = await J('[["être","présent",4],["avoir","futur",0],["manger","présent",3],["manger","imparfait",0],["lancer","présent",3],["lancer","imparfait",3],["nager","imparfait",5],["jouer","futur",5],["chanter","passé composé",3],["finir","présent",3],["faire","présent",4],["dire","présent",4],["aller","futur",0],["venir","passé simple",5],["pouvoir","futur",1],["voir","imparfait",3],["vouloir","présent",1],["prendre","présent",5],["appeler","présent",0],["appeler","présent",3],["jeter","futur",2],["acheter","présent",5],["nettoyer","présent",3],["placer","passé simple",2],["partir","plus-que-parfait",5]].map(function(x){ return avecSujet(x[2], conjugue(x[0], x[1], x[2])); })');
  chk(conj.join() === 'vous êtes,j\'aurai,nous mangeons,je mangeais,nous lançons,nous lancions,ils nageaient,ils joueront,nous avons chanté,nous finissons,vous faites,vous dites,j\'irai,ils vinrent,tu pourras,nous voyions,tu veux,ils prennent,j\'appelle,nous appelons,il jettera,ils achètent,nous nettoyons,il plaça,ils étaient partis', 'conjugaison : ' + conj.join(', '));

  // 4. les textes : ce qui est cité est bien écrit dans le texte ; un prénom de la réponse aussi
  const cites = [...new Map(tout.filter(q => q.texte).map(q => [q.question + q.texte, q])).values()].map(q => [q, (q.explication.match(/C'est écrit : « ([^»]+) »/) || q.question.match(/^« ([^»]+) » (?:Qui|Que|À qui|Où|L'équipe)/) || [])[1]]).filter(x => x[1]);
  const plat = t => t.toLowerCase().replace(/[^a-zà-ÿœ]+/g, ' ');
  const absents = cites.filter(([q, c]) => c.split('…')[0].split(/[.!?] ?/).filter(Boolean).some(m => !plat(m).trim().split(' ').every(w => plat(q.texte).split(' ').includes(w))));
  chk(cites.length > 40 && !absents.length, cites.length + ' citations vérifiées dans leur texte' + (absents.length ? ' — ' + absents.slice(0, 4).map(x => x[1]).join(' / ') : ''));

  // 5. variété : assez de questions différentes pour plusieurs parties
  const pauvres = await J('withSeed(3, function(){ var l = []; expParcours().forEach(function(p){ expActivites(p).forEach(function(a){ if(!/^(cp|ce1|ce2|cm1|cm2)-/.test(a.id) || /heure|horloge/.test(a.id)) return; var n = expActivite(a, 6).length; if(n < 5) l.push(a.id + " : " + n); }); }); return l; })');
  chk(!pauvres.length, 'au moins 5 questions différentes par activité' + (pauvres.length ? ' — ' + pauvres : ''));
  // les classes ne se répètent pas
  const cle = q => JSON.stringify([q.question, q.texte, q.entendu, q.figure, q.choix && q.format !== 'choisir' ? [...q.choix].sort() : 0, q.reponse]), ou = {}; tout.forEach(q => { const k = cle(q); (ou[k] = ou[k] || new Set()).add(q.p); });
  const copies = Object.values(ou).filter(s => s.size > 1).length, diff = Object.keys(ou).length; console.log('  (' + copies + ' questions sur ' + diff + ' existent dans deux classes)'); chk(copies < diff * 0.05, 'moins de 5 % de copies entre les classes (tables, accords et conjugaison reviennent exprès)');
  console.log(bad ? 'ÉCHEC ' + bad : 'OK'); if (bad) process.exitCode = 1;
}).then(e => { if (e.length) process.exitCode = 1; });
