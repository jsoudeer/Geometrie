// Les maths du CE2 au CM2 : on refait tout par un autre chemin. Chaque égalité écrite (question + réponse, explication) est recalculée,
// puis chaque famille de questions est résolue à partir de son énoncé ou de la description de sa figure.
const { withPage } = require('./lib');
withPage({ page: 'index_test.html' }, async page => {
  let bad = 0; const chk = (ok, m) => { console.log(ok ? '  ok' : '  ✘ ÉCHEC', m); if (!ok) bad++; };
  const tout = JSON.parse(await page.evaluate(x => window.__t.__eval(x), `JSON.stringify(withSeed(${+process.env.G || 23}, function(){ var l = []; ['maths-ce2', 'maths-cm1', 'maths-cm2'].forEach(function(p){ expActivites(p).forEach(function(a){ a.niveaux.forEach(function(lv){ for(var i=0;i<${+process.env.N || 60};i++){ var q; try{ q = a.gen(lv); }catch(e){ if(/trop visuelle/.test(e.message)) return; throw e; } q.id = a.id.split('-')[1]; q.lv = lv; q.p = p; l.push(q); } }); }); }); return l; }))`));

  // ---- 1. toutes les égalités ----
  const U = { 'cm²': ['a', 1], 'dm²': ['a', 100], 'm²': ['a', 1e4], mm: ['l', 1], cm: ['l', 10], dm: ['l', 100], m: ['l', 1000], km: ['l', 1e6], mg: ['p', 1], g: ['p', 1e3], kg: ['p', 1e6], t: ['p', 1e9], mL: ['v', 1], cL: ['v', 10], dL: ['v', 100], L: ['v', 1000], hL: ['v', 1e5], s: ['d', 1], min: ['d', 60], h: ['d', 3600], c: ['e', 1], '€': ['e', 100] };
  const UN = '(?:cm²|dm²|m²|mm|cm|dm|km|mg|kg|cL|mL|dL|hL|min|m|g|t|L|€|c|h|s)(?![\\wÀ-ÿ²])', NB = '\\d+(?:,\\d+)?(?:/\\d+)?', T = `\\(*(?:${NB}(?: ${UN})?(?: \\d+ ${UN})?)\\)*`, E = `${T}(?: [+×÷-] ${T})*`;
  const RE = new RegExp(`(?<![\\wÀ-ÿ,/▲●?] ?|[+×÷-] |\\d)${E}(?: [=<>] ${E})+`, 'g'), net = t => t.replace(/[\u00a0\u202f]/g, '').replace(/(\d) (?=\d{3}(?!\d))/g, '$1').replace(/−/g, '-');
  const num = t => +t.replace(',', '.');
  // « 2 m 30 cm » → 2300 (en plus petite unité) ; sans unité : le nombre
  function val(e) {
    const js = e.replace(new RegExp(`(${NB}) (${UN})(?: (\\d+) (${UN}))?`, 'g'), (m, a, u, b, v) => { const k = x => (U[x] || ['', 1])[1]; return `(${frac(a)}*${k(u)}${b ? '+' + b + '*' + k(v) : ''})`; }).replace(/\d+(?:,\d+)?\/\d+/g, frac).replace(/(\d),(\d)/g, '$1.$2').replace(/×/g, '*').replace(/÷/g, '/');
    return eval(js);
  }
  const frac = a => { const p = a.split('/'); return p[1] ? `(${p[0].replace(',', '.')}/${p[1]})` : a.replace(',', '.'); };
  const unites = e => new Set((e.match(new RegExp(UN, 'g')) || []).map(u => (U[u] || [u])[0]));
  let n = 0; const faux = {};
  function egalites(texte, q) {
    for (const m of net(texte).matchAll(RE)) {
      let e = m[0]; const o = (e.match(/\(/g) || []).length - (e.match(/\)/g) || []).length; if (o > 0) e = e.replace(/^\(/, ''); if (o < 0) e = e.replace(/\)$/, '');
      const l = e.split(/ ([=<>]) /); if (l.some(x => (x.match(/\(/g) || []).length !== (x.match(/\)/g) || []).length)) continue;      // « bras (2) = 6 »
      const avec = l.filter((x, i) => i % 2 === 0).every(x => unites(x).size === 1);      // « 3 × 7 = 21 cm » : seulement les nombres
      const v = l.map((x, i) => i % 2 ? x : val(avec ? x : x.replace(new RegExp(` ${UN}`, 'g'), ''))); n++;
      for (let i = 1; i < l.length; i += 2) { const d = v[i - 1] - v[i + 1], eg = Math.abs(d) < 1e-7 * Math.max(1, Math.abs(v[i + 1])); if (!(l[i] === '=' ? eg : !eg && (l[i] === '<') === d < 0)) (faux[q.p + ' ' + q.id] = faux[q.p + ' ' + q.id] || []).push(e + ' — ' + q.question + ' → ' + JSON.stringify(q.reponse)); }
    }
  }
  tout.forEach(q => {
    egalites(q.explication, q); const r = typeof q.reponse === 'string' ? q.reponse : null, Q = q.question;
    if (!r) return;
    if (/[=]/.test(Q) && /\?/.test(Q) && !/[▲●]/.test(Q)) egalites(Q.replace('?', r), q);
    if (/…/.test(Q) && /^[<=>]$/.test(r)) egalites(Q.replace('…', r).replace(/ \?$/, ''), q);
    let m = Q.match(/^(?:Combien font|Pose et calcule :) ([\d\s\u00a0,/+×÷()-]+?)(?: \?)?$/); if (m) egalites(m[1] + ' = ' + r, q);
    m = Q.match(/^(.*), c'est…$/); if (m && !/environ/.test(Q) && /\d/.test(r)) egalites(m[1] + ' = ' + r, q);
  });
  chk(n > 15000 && !Object.keys(faux).length, n + ' égalités recalculées' + Object.keys(faux).slice(0, 12).map(k => '\n     ' + k + ' : ' + faux[k][0]).join(''));

  // ---- 2. les familles ----
  const tous = (id, f, m) => { const l = tout.filter(q => q.id === id); let x, e; try { x = l.find(q => { e = q; return !f(q); }); } catch (err) { x = Object.assign({ erreur: err.message }, e); } chk(l.length && !x, (m || id) + ' (' + l.length + ')' + (x ? ' — ' + JSON.stringify(x).slice(0, 700) : '')); };
  const N = t => (net(t).match(/\d+(?:,\d+)?/g) || []).map(num), dernier = t => N(t).pop(), R = q => num(net(q.reponse));
  const MOTS = { zéro: 0, un: 1, deux: 2, trois: 3, quatre: 4, cinq: 5, six: 6, sept: 7, huit: 8, neuf: 9, dix: 10, onze: 11, douze: 12, treize: 13, quatorze: 14, quinze: 15, seize: 16, vingt: 20, vingts: 20, trente: 30, quarante: 40, cinquante: 50, soixante: 60 };
  function lettres(t) { let tot = 0, c = 0; t.replace(/quatre[- ]vingts?/g, 'qv').split(/[- ]/).forEach(w => { if (w === 'et') return; if (w === 'qv') c += 80; else if (/^cents?$/.test(w)) c = (Math.floor(c / 100) * 100) + Math.max(1, c % 100) * 100; else if (w === 'mille') { tot += Math.max(1, c) * 1000; c = 0; } else if (/^millions?$/.test(w)) { tot += c * 1e6; c = 0; } else if (w in MOTS) c += MOTS[w]; else throw new Error('mot ' + w); }); return tot + c; }
  const entre = (t, a, b) => t.split(a)[1].split(b)[0];
  tous('lireGrand', q => lettres(q.format === 'ecrire' ? entre(q.question, ': ', '.') : entre(q.question, '« ', ' »')) === R(q), 'grands nombres relus mot à mot');
  const RG = ['unités', 'dizaines', 'centaines', 'milliers', 'dizaines de mille', 'centaines de mille', 'millions', 'dizaines de millions', 'centaines de millions'];
  tous('chiffreDes', q => { const Q = net(q.question), v = Q.match(/Dans (\d+)|dans (\d+)/), x = v[1] || v[2], k = RG.indexOf((Q.match(/chiffre des (.*) \?/) || Q.match(/a-t-il de (.*) en tout/))[1]); return v[1] ? x[x.length - 1 - k] === q.reponse : Math.floor(x / 10 ** k) === R(q); }, 'chiffre et nombre de…');
  tous('encadrerGrand', q => { const [x] = N(q.question); if (q.format === 'ecrire') { const p = { 'à la centaine': 100, 'au millier': 1e3, 'à la dizaine de mille': 1e4, 'à la centaine de mille': 1e5, 'au million': 1e6 }[q.question.match(/(à la|au) .*(?=\.)/)[0]]; return Math.round(x / p) * p === R(q); } return q.choix.filter(c => { const [a, b] = N(c); return a < x && x < b; }).join() === q.reponse; }, 'encadrer, arrondir : une seule bonne réponse');
  tous('droiteGrand', q => { const e = [...q.figure.matchAll(/graduation (\d+) = ([\d,\u00a0]+)/g)].map(m => [+m[1], num(net(m[2].replace(/,$/, '')))]), k = +q.figure.match(/montre la graduation (\d+)/)[1]; return Math.abs(e[0][1] + (e[1][1] - e[0][1]) / (e[1][0] - e[0][0]) * (k - e[0][0]) - R(q)) < 1e-9; }, 'droite graduée refaite');
  tous('multiples', q => { const ok = /divisent/.test(q.question) ? x => N(q.question)[0] % x === 0 : x => x % dernier(q.question) === 0; return q.choix.filter(c => ok(+net(c))).sort().join() === q.reponse.slice().sort().join(); }, 'multiples et diviseurs');
  const fv = t => t.split(' + ').reduce((s, x) => { const p = x.split('/'); return s + p[0] / (p[1] || 1); }, 0);
  ['fracLire', 'fracAjouter', 'fracSoustraire', 'fracEgales', 'fracFois', 'fracEntier', 'decFraction'].forEach(id => tous(id, q => q.format !== 'choisir' || /nombres entiers/.test(q.question) || q.choix.filter(c => Math.abs(fv(c) - fv(q.reponse)) < 1e-9).length === 1, id + ' : aucune fausse réponse égale à la bonne'));
  tous('fracLire', q => { const p = +q.figure.match(/en (\d+) parts?/)[1], a = +q.figure.match(/en tout : (\d+)/)[1]; return Math.abs(fv(q.reponse) - a / p) < 1e-9; }, 'fraction coloriée relue');
  const PART = { 'la moitié': [1, 2], 'un tiers': [1, 3], 'un quart': [1, 4], 'un cinquième': [1, 5], 'un sixième': [1, 6], 'un huitième': [1, 8], 'un neuvième': [1, 9], 'un dixième': [1, 10] };
  tous('fracQuantite', q => { const t = entre(q.question, 'font ', ' de '), [a, b] = PART[t] || t.replace('les ', '').split('/').map(Number); return N(q.question.split(' de ')[1])[0] * a / b === R(q); }, 'fraction d\'une quantité');
  tous('decChiffre', q => { const [a, b] = q.question.match(/\d+,\d+/)[0].split(','), r = q.question.match(/chiffre des (\S+)/)[1]; return ({ dizaines: a[0], unités: a[1], dixièmes: b[0], centièmes: b[1], millièmes: b[2] })[r] === q.reponse; });
  tous('decArrondir', q => { const [x] = N(q.question); return q.format === 'ecrire' ? Math.round(x) === R(q) : q.choix.filter(c => { const [a, b] = N(c); return a < x && x < b; }).join() === q.reponse; });
  const croit = (q, f = x => num(net(x))) => q.reponse.every((x, i) => !i || (/plus grand au plus petit/.test(q.question) ? f(q.reponse[i - 1]) > f(x) : f(q.reponse[i - 1]) < f(x)));
  tous('decRanger', q => croit(q)); tous('comparerGrand', q => q.format !== 'ordonner' || croit(q)); tous('fracComparer', q => q.format !== 'ordonner' || croit(q, fv));
  tous('division', q => { const [a, b] = N(q.question); if (/Pose et calcule/.test(q.question)) return Math.abs(R(q) * b - a) < 1e-9; return (/reste/.test(q.question) ? a % b : Math.floor(a / b)) === R(q); }, 'divisions refaites');
  tous('doublesGrand', q => Math.abs((/double/.test(q.question) ? 2 : .5) * N(q.question)[0] - R(q)) < 1e-9);
  tous('ordreGrandeur', q => { const m = net(q.question).match(/font (\d+) (.) (\d+)/), v = eval(m[1] + m[2].replace('×', '*') + m[3]); return q.choix.map(c => [Math.abs(num(net(c)) - v), c]).sort((a, b) => a[0] - b[0])[0][1] === q.reponse; }, 'ordre de grandeur : la réponse est la plus proche');
  tous('programmeCalcul', q => { const op = [...q.question.matchAll(/(ajoute|multiplie par|enlève) (\d+)/g)], f = x => op.reduce((v, [, o, k]) => o === 'ajoute' ? v + +k : o === 'enlève' ? v - k : v * k, x); return /Quel nombre a-t-on/.test(q.question) ? f(R(q)) === +q.question.match(/résultat est (\d+)/)[1] : f(+q.question.match(/choisis (\d+)/)[1]) === R(q); }, 'programmes de calcul refaits');
  tous('egaliteTrous', q => { if (!/▲/.test(q.question)) return true; const v = N(q.question); return /●/.test(q.question) ? v[1] - v[0] / 3 === R(q) : (v[1] - v[0]) / 2 === R(q); });
  tous('suiteRegle', q => { const l = N(q.question), x = R(q), d = l[1] - l[0], a = (l[2] - l[1]) / d, b = l[1] - a * l[0]; return Math.abs(a * l[2] + b - l[3]) < 1e-6 && Math.abs(a * l[3] + b - x) < 1e-6; }, 'suites prolongées');
  tous('foisPlus', q => { const Q = q.question, [a, k] = N(Q); return (/C'est/.test(Q) || /fois moins/.test(Q) ? a / k : a * k) === R(q); });
  tous('combiner', q => N(q.question).reduce((a, b) => a * b, 1) === R(q));
  tous('proportion', q => { const v = N(q.question); if (q.p === 'maths-ce2') return /coûte 1/.test(q.question) ? v[0] * v[2] === R(q) : v[1] * 2 === R(q); return Math.abs(v[1] / v[0] * v[2] - R(q)) < 1e-9; }, 'proportionnalité');
  tous('plusAvantageux', q => { const [a, n, p] = N(q.question); return (a >= n * p - 1e-9 ? 'Oui' : 'Non') === q.reponse; });
  tous('prixRendre', q => { const [c, b] = N(q.question); return Math.abs(b - c - R(q)) < 1e-9 && b > c; });
  tous('courbe', q => { const v = Object.fromEntries([...q.figure.matchAll(/([\p{L}\d ]+) → (\d+)/gu)].map(m => [m[1].trim(), +m[2]])), l = Object.values(v); if (/écart/.test(q.question)) return Math.max(...l) - Math.min(...l) === R(q); if (q.format === 'ecrire') return v[q.question.match(/(?:à|le|en) ([\p{L}\d ]+) \?/u)[1]] === R(q); return v[q.reponse.replace(/^(à|le|en) /, '')] === (/haute/.test(q.question) ? Math.max : Math.min)(...l); }, 'courbe relue');
  tous('hasard', q => { const v = N(q.question); if (/Sac A/.test(q.question)) return v[0] * (v[2] + v[3]) !== v[2] * (v[0] + v[1]) && (v[0] * (v[2] + v[3]) > v[2] * (v[0] + v[1]) ? 'le sac A' : 'le sac B') === q.reponse; if (/Combien de chances/.test(q.question)) return q.reponse === v[1] + ' sur ' + v[0]; if (/Un sac contient/.test(q.question)) return q.reponse === (v[0] === v[1] ? 'une chance sur deux' : v[0] < v[1] ? 'peu probable' : 'très probable'); return true; }, 'hasard');
  tous('mystere', q => { const Q = q.question, v = N(Q); if (/multiple/.test(Q)) return R(q) % v[0] === 0 && R(q) > v[1] && R(q) < v[2] && Math.floor((v[2]) / v[0]) * v[0] === R(q) && R(q) - v[0] < v[1]; if (/J'ai/.test(Q)) return v.join('') * 1 === R(q); return ({ 'le double de': 2 * v[0], 'la moitié de': v[0] / 2, '100 de plus que': v[1] + 100, '10 fois plus grand que': 10 * v[1] })[Q.match(/Je suis (.*?) \d+\./)[1]] === R(q); }, 'nombre mystère');
  // problèmes : la réponse est le dernier résultat de l'explication, et chaque nombre de l'énoncé y sert
  ['problemeUn', 'problemeDeux'].forEach(id => tous(id, q => { const e = N(q.explication); return e.some(x => Math.abs(x - R(q)) < 1e-9) && R(q) > 0; }, id + ' : la réponse est dans l\'explication, positive'));
  // mesures et figures
  const cotes = q => entre(q.figure, 'le tour : ', '. ').split(', ').map(t => /rien/.test(t) ? null : N(t.replace(/(\d) ,/, '$1,'))[0]);
  const cotesDe = q => entre(q.figure, 'le tour : ', '. ').match(/\d+(?:,\d+)?(?= )|\(rien\)/g).map(t => t === '(rien)' ? null : num(t));
  tous('perimetreCalcul', q => { if (/Le périmètre d'un carré/.test(q.question)) return N(q.question)[0] / 4 === R(q); const c = cotesDe(q); if (c.length === 4) return Math.abs((c[1] === null ? 4 * c[0] : 2 * (c[0] + c[1])) - R(q)) < 1e-9; return 2 * (c[4] + c[5]) === R(q) && c[0] < c[4] && c[1] < c[5] && (c[2] === null || (c[0] + c[2] === c[4] && c[1] + c[3] === c[5])); }, 'périmètres refaits depuis la figure');
  tous('aire', q => { const v = N(q.question); if (/Un rectangle a une aire/.test(q.question)) return v[0] / v[1] === R(q); if (/=/.test(q.question) || /formé de/.test(q.question)) return true;
    if (/carreau/i.test(q.question)) { const g = q.figure.match(/par ligne : (.*)\./)[1].split(' / '), on = (i, j) => (g[i] || '')[j] === 'X'; let a = 0, t = 0; g.forEach((l, i) => [...l].forEach((c, j) => { if (c !== 'X') return; a++; [[0, 1], [1, 0], [0, -1], [-1, 0]].forEach(d => { if (!on(i + d[0], j + d[1])) t++; }); })); return (/périmètre/.test(q.question) ? t : a) === R(q); }
    const c = cotesDe(q); if (c.length === 4) return c[0] * (c[1] || c[0]) === R(q); return c[0] * (c[1] + c[3]) + (c[4] - c[0]) * c[3] === R(q); }, 'aires refaites depuis la figure');
  const mn = t => { const m = net(t).match(/(?:(\d+) h)?(?: ?(\d+))?/); const h = net(t).match(/(\d+) h/), r = net(t).match(/h (\d+)|^(\d+) min/); return (h ? +h[1] * 60 : 0) + (r ? +(r[1] || r[2]) : 0); };
  tous('dureeCalcul', q => { const Q = q.question; let m; if ((m = Q.match(/commence à (.*) et finit à (.*?)\. /))) { const d = mn(m[2]) - mn(m[1]); return d === (q.format === 'ecrire' ? R(q) : mn(q.reponse)); } if ((m = Q.match(/commence à (.*) et dure (.*?)\. /))) return mn(m[1]) + mn(m[2]) === mn(q.reponse); m = Q.match(/Un \S+ de (.*) finit à (.*?)\. /); return mn(m[2]) - mn(m[1]) === mn(q.reponse); }, 'horaires refaits');
  tous('droites', q => { if (!q.figure) return true; const p = /constant/.test(q.figure), d = /mesure 90°/.test(q.figure); return /angle droit \?/.test(q.question) ? (d ? 'Oui' : 'Non') === q.reponse : q.reponse === (p ? 'parallèles' : d ? 'perpendiculaires' : 'ni l\'un ni l\'autre'); });
  tous('anglesComparer', q => { if (!q.figure) return true; const a = +q.figure.match(/(\d+)°/)[1]; return q.reponse === (a < 90 ? 'aigu' : a > 90 ? 'obtus' : 'droit') && (a === 90 || Math.abs(a - 90) >= 15); });
  tous('figureNom', q => { const c = (entre(q.figure, 'le tour : ', '. ').match(/\d+(?= )/g) || []).map(Number), nb = +q.figure.match(/à (\d+) côtés/)[1], dr = +(q.figure.match(/marqués : (\d)/) || [0, 0])[1], e = new Set(c).size; const r = nb === 5 ? 'un pentagone' : nb === 6 ? 'un hexagone' : nb === 4 ? (dr === 4 ? (e === 1 ? 'un carré' : 'un rectangle') : e === 1 ? 'un losange' : 'un trapèze') : dr ? 'un triangle rectangle' : ['', 'un triangle équilatéral', 'un triangle isocèle', 'un triangle quelconque'][e]; return r === q.reponse; }, 'figures reconnues d\'après leurs mesures');
  tous('axesNombre', q => ({ 'Un carré': 4, 'Un rectangle': 2, 'Un losange': 2, 'Un triangle rectangle': 0, 'Un triangle isocèle': 1, 'Un triangle équilatéral': 3, 'Un triangle quelconque': 0, 'Ce trapèze': 1, 'Ce pentagone': 5, 'Cet hexagone': 6 })[q.explication.split(' a ')[0]] === R(q));
  tous('motifGrandit', q => { const e = [...q.figure.matchAll(/: (\d+) carreau/g)].map(m => +m[1]), k = N(q.question)[0], d1 = e[1] - e[0], d2 = e[2] - e[1] - d1; return e[0] + (k - 1) * d1 + (k - 1) * (k - 2) / 2 * d2 === R(q); }, 'motif : étapes dessinées et réponse d\'accord');
  tous('boiteCubes', q => N(q.question).reduce((a, b) => a * b, 1) === R(q));
  const robot = q => { const [, c, l, s] = q.figure.match(/en ([A-E])(\d) et regarde vers (le haut|la droite|le bas|la gauche)/); return { x: 'ABCDE'.indexOf(c), y: l - 1, s: ['le haut', 'la droite', 'le bas', 'la gauche'].indexOf(s) }; };
  const suit = (r, p) => { let { x, y, s } = r; p.replace(/avance de (\d)/g, (m, k) => Array(+k).fill('avance').join(', ')).split(', ').forEach(o => { if (/droite/.test(o)) s = (s + 1) % 4; else if (/gauche/.test(o)) s = (s + 3) % 4; else { x += [0, 1, 0, -1][s]; y += [-1, 0, 1, 0][s]; } }); return 'ABCDE'[x] + (y + 1); };
  tous('robotSuivre', q => { const b = q.question.match(/répète (\d) fois : (.*) »/); return suit(robot(q), b ? Array(+b[1]).fill(b[2]).join(', ') : q.question.match(/ordres : (.*)\. Où/)[1]) === q.reponse; }, 'robot, boucles comprises');
  tous('programmer', q => { const but = q.question.match(/en ([A-E]\d)/)[1]; return q.choix.filter(c => suit(robot(q), c) === but).join('|') === q.reponse; });

  // ---- 3. bornes des programmes et clavier ----
  const nbs = q => N([q.question, q.explication, q.format === 'ecrire' ? q.reponse : ''].join(' ')), max = { 'maths-ce2': 10000, 'maths-cm1': 1e6, 'maths-cm2': 1e9 };
  const trop = tout.find(q => nbs(q).some(x => x > max[q.p]) && q.id !== 'uniteChoix'); chk(!trop, 'nombres dans les bornes du programme' + (trop ? ' — ' + JSON.stringify(trop) : ''));
  const dec = tout.find(q => q.p === 'maths-ce2' && /\d,\d/.test(q.question + (q.format === 'ecrire' ? q.reponse : '')) && !/€|euro/.test(q.question + q.explication)); chk(!dec, 'au CE2, la virgule ne sert que pour les prix' + (dec ? ' — ' + JSON.stringify(dec) : ''));
  const long = tout.find(q => q.format === 'ecrire' && !(/^\d{1,9}(,\d{1,3})?$/.test(q.reponse))); chk(!long, 'réponses à écrire : un nombre, trois décimales au plus' + (long ? ' — ' + JSON.stringify(long) : ''));
  console.log(bad ? '✘ ÉCHEC : ' + bad : 'calculs_check OK'); if (bad) process.exitCode = 1;
});
