  /* ===================== CONTENU : MATHS DU CE2, DU CM1 ET DU CM2 (voir contenu.js) =====================
     D'après les programmes en vigueur en 2026-2027 (cycle 2 : BO du 31/10/2024 ; cycle 3 : BO du 17/04/2025) : entiers jusqu'à
     10000 au CE2, 999999 au CM1, 999999 999 au CM2 ; décimaux jusqu'aux centièmes au CM1, aux millièmes au CM2 ; pas de
     pourcentages, de rapporteur ni de produit en croix avant la 6e. Les nombres décimaux se calculent en entiers (dv) : jamais
     d'arrondi de machine. « reprise » : une activité du CE1, à ses niveaux les plus hauts. */
  function m2(id, theme, nom, par){ registerContenu(Object.assign({ id:id, matiere:'maths', theme:theme, nom:nom }, par)); }
  // n dixièmes (k = 1), centièmes (2) ou millièmes (3) → « 3,25 »
  function dv(n, k){
    if(!k) return String(n);
    var s = String(n); while(s.length <= k) s = '0' + s;
    var f = s.slice(-k).replace(/0+$/, ''); return s.slice(0, -k) + (f ? ',' + f : '');
  }
  function qVirgule(q, r, e, plus){ if(/euro/.test(q)) r = String(r).replace(/(,\d)$/, '$10');   // « 5,50 » euros, pas « 5,5 »
    return qEcrire(q, r, e, cPlus({ virgule:true }, plus)); }
  var M_MAX = { ce2:[1999, 5999, 9999], cm1:[9999, 99999, 999999], cm2:[999999, 9999999, 999999999] };
  // un nombre de la classe, souvent avec un zéro au milieu (c'est là qu'on se trompe)
  function mGrand(cl, lv){
    var m = M_MAX[cl][lv], n; do { n = randInt(Math.ceil(m/11), m); } while(n % 10 === 0);
    if(rnd() < 0.45){ var s = String(n).split(''); s[randInt(1, s.length - 2)] = '0'; n = +s.join(''); }
    return n;
  }
  function parClasse(f, niv){ var o = {}; ['ce2', 'cm1', 'cm2'].forEach(function(cl){ if(niv && !niv[cl]) return; o[cl] = function(lv){ return f(cl, lv); }; if(niv && niv[cl].length) o[cl + 'Niveaux'] = niv[cl]; }); return o; }

  // ---- Nombres entiers ----
  m2('lireGrand', 'nombres', 'Lire un grand nombre', parClasse(function(cl, lv){
    var n = mGrand(cl, lv), t = grandNombreEnLettres(n), s = String(n), l = s.length, e = 'On lit par tranches de trois chiffres : ' + milliersTxt(n) + ' se lit « ' + t + ' ».';
    if(rnd() < 0.5) return qEcrire('Écris en chiffres : ' + t + '.', n, e);
    var f = [+(s.charAt(0) + '0' + s.slice(1)), +(s.slice(0, l - 2) + s.charAt(l - 1) + s.charAt(l - 2)), +s.replace('0', ''), n + Math.pow(10, l - 2), n - Math.pow(10, l - 3)];
    return qChoisir('Quel nombre se lit « ' + t + ' » ?', n, f.filter(function(x){ return x !== n && x > 9; }).slice(0, 3).concat([n + 100]), e);
  }));
  function milliersTxt(n){ return String(n).replace(/\B(?=(\d{3})+$)/g, '\u00a0'); }
  var M_RANGS = ['unités', 'dizaines', 'centaines', 'milliers', 'dizaines de mille', 'centaines de mille', 'millions', 'dizaines de millions', 'centaines de millions'];
  m2('chiffreDes', 'nombres', 'Le chiffre et le nombre', parClasse(function(cl, lv){
    var n = mGrand(cl, lv), s = String(n), r = randInt(lv ? 1 : 0, Math.min(s.length - 1, 6));
    if(lv === 2 || (lv === 1 && rnd() < 0.4)){ r = randInt(1, Math.min(3, s.length - 2)); var c = Math.floor(n/Math.pow(10, r));
      return qEcrire('Combien y a-t-il de ' + M_RANGS[r] + ' en tout dans ' + n + ' ?', c, 'On coupe le nombre juste après le chiffre des ' + M_RANGS[r] + ' : il y a ' + c + ' ' + M_RANGS[r] + ' en tout.'); }
    return qEcrire('Dans ' + n + ', quel est le chiffre des ' + M_RANGS[r] + ' ?', s.charAt(s.length - 1 - r), 'En partant de la droite : ' + M_RANGS.slice(0, r + 1).join(', ') + '. C\'est le ' + s.charAt(s.length - 1 - r) + '.');
  }));
  contenuPlus('decomposer', parClasse(function(cl, lv){
    var n = mGrand(cl, lv), s = String(n), p = []; s.split('').forEach(function(c, i){ if(c !== '0') p.push([+c, Math.pow(10, s.length - 1 - i)]); });
    if(cl === 'cm2' || (cl === 'cm1' && lv)) p = p.slice(0, 4); n = p.reduce(function(t, x){ return t + x[0]*x[1]; }, 0);
    if(lv === 1 && rnd() < 0.6){ var k = randInt(0, p.length - 1); return qEcrire(n + ' = ' + p.map(function(x, i){ return i === k ? '?' : x[0]*x[1]; }).join(' + '), p[k][0]*p[k][1], 'Il manque ' + p[k][0]*p[k][1] + ' : ' + p.map(function(x){ return x[0]*x[1]; }).join(' + ') + ' = ' + n + '.'); }
    return qEcrire((lv === 2 ? p.map(function(x){ return x[1] === 1 ? x[0] : '(' + x[0] + ' × ' + x[1] + ')'; }) : p.map(function(x){ return x[0]*x[1]; })).join(' + ') + ' = ?', n, 'Chaque chiffre à sa place, et un zéro là où il n\'y a rien : ' + n + '.');
  }));
  m2('comparerGrand', 'nombres', 'Comparer des nombres', parClasse(function(cl, lv){
    var n = mGrand(cl, lv), s = String(n), i, l = [n], g = 0;
    while(l.length < (lv ? lv + 3 : 2) && g++ < 200){ var t = s.split(''); i = randInt(0, t.length - 1); t[i] = String(randInt(i ? 0 : 1, 9)); var x = +t.join(''); if(rnd() < 0.3) x = +s.slice(0, -1); if(l.indexOf(x) === -1) l.push(x); }
    if(!lv){ var a = l[0], b = l[1], c = a < b ? '<' : '>'; if(rnd() < 0.12){ b = a; c = '='; } return qChoisir('Quel signe faut-il mettre : ' + a + ' … ' + b + ' ?', c, [], (String(a).length !== String(b).length ? 'Celui qui a le plus de chiffres est le plus grand.' : 'On compare les chiffres un par un, en partant de la gauche.') + ' ' + a + ' ' + c + ' ' + b + '.', { choix:['<', '=', '>'] }); }
    l.sort(function(a, b){ return a - b; }); var d = lv === 2 && rnd() < 0.5; if(d) l.reverse();
    return qOrdonner(d ? 'Range du plus grand au plus petit.' : 'Range du plus petit au plus grand.', l.map(milliersTxt), 'On regarde d\'abord le nombre de chiffres, puis chaque chiffre en partant de la gauche.');
  }));
  m2('encadrerGrand', 'nombres', 'Encadrer, arrondir', parClasse(function(cl, lv){
    var P = { ce2:[[100, 'centaines', 'à la centaine'], [1000, 'milliers', 'au millier']], cm1:[[1000, 'milliers', 'au millier'], [10000, 'dizaines de mille', 'à la dizaine de mille']], cm2:[[10000, 'dizaines de mille', 'à la dizaine de mille'], [100000, 'centaines de mille', 'à la centaine de mille'], [1000000, 'millions', 'au million']] }[cl];
    var n, p, b, g = 0; do { n = mGrand(cl, Math.max(1, lv)); p = pick(lv ? P : P.slice(0, 1)); } while((n < p[0]*1.1 || n % p[0] === p[0]/2) && ++g < 200);
    b = Math.floor(n/p[0])*p[0];
    if(lv === 2){ var r = n - b < p[0]/2 ? b : b + p[0]; return qEcrire('Arrondis ' + n + ' ' + p[2] + '.', r, n + ' est entre ' + b + ' et ' + (b + p[0]) + '. Le plus proche est ' + r + '.'); }
    function t(x){ return milliersTxt(x) + ' et ' + milliersTxt(x + p[0]); }
    return qChoisir('Entre quel' + (/^(centaines|dizaines)/.test(p[1]) ? 'les ' : 's ') + p[1] + ' se trouve ' + n + ' ?', t(b), [t(b + p[0]), t(Math.max(0, b - p[0])), t(Math.floor(n/(p[0]*10))*p[0]*10)], milliersTxt(b) + ' < ' + milliersTxt(n) + ' < ' + milliersTxt(b + p[0]) + '.');
  }));
  function qGraduee(de, pas, nb, k, v, e){ var noms = {}; [0, nb].concat(nb === 10 && rnd() < 0.4 ? [5] : []).forEach(function(i){ if(i !== k) noms[i] = dv(de + i*pas, v); }); return (v ? qVirgule : qEcrire)('Quel nombre montre la flèche ?', dv(de + k*pas, v), e || 'De ' + dv(de, v) + ' à ' + dv(de + nb*pas, v) + ', il y a ' + nb + ' intervalles : chacun vaut ' + dv(pas, v) + '. La flèche montre ' + dv(de + k*pas, v) + '.', { figure:{ type:'graduee', d:{ nb:nb, k:k, noms:noms } } }); }
  m2('droiteGrand', 'nombres', 'Lire une droite graduée', { ce2:function(lv){ var p = pick([[100], [100, 1000, 50], [50, 200, 250]][lv]), nb = p === 250 || p === 50 && lv === 2 ? pick([4, 10]) : 10, d = p === 1000 ? 0 : randInt(0, lv ? 7 : 3)*1000; return qGraduee(d, p, nb, randInt(1, nb - 1), 0); },
    cm1:function(lv){ var v = lv ? 1 : 0; return v ? qGraduee(randInt(0, lv === 2 ? 30 : 9)*10, 1, 10, randInt(1, 9), 1) : qGraduee(randInt(1, 9)*10000, pick([1000, 2000]), 10, randInt(1, 9), 0); },
    cm2:function(lv){ return lv === 0 ? qGraduee(randInt(0, 30)*10, 1, 10, randInt(1, 9), 1) : lv === 1 ? qGraduee(randInt(1, 99)*10, 1, 10, randInt(1, 9), 2) : qGraduee(randInt(10, 999)*10, 1, 10, randInt(1, 9), 3); } });
  m2('suiteRegle', 'logique', 'Règle d\'une suite', parClasse(function(cl, lv){
    var a, l, i, e, pas, v = 0;
    if(cl === 'ce2'){ pas = pick([[10, 20, 100], [25, 50, 200], [-10, -25, 99, 150]][lv]); a = randInt(pas < 0 ? 300 : 2, pas < 0 ? 900 : 400); l = []; for(i=0;i<5;i++) l.push(a + i*pas); e = 'On ' + (pas < 0 ? 'enlève ' + -pas : 'ajoute ' + pas) + ' à chaque fois.'; }
    else if(lv === 0){ v = 1; pas = pick([2, 5, 15, 25]); a = randInt(1, 40); l = []; for(i=0;i<5;i++) l.push(a + i*pas); e = 'On ajoute ' + dv(pas, 1) + ' à chaque fois.'; }
    else if(lv === 1){ pas = pick(cl === 'cm1' ? [2, 3, 10] : [3, 4, 5]); a = randInt(1, pas === 10 ? 40 : 6); l = [a]; for(i=1;i<5;i++) l.push(l[i - 1]*pas); e = 'On multiplie par ' + pas + ' à chaque fois.'; }
    else { pas = pick(cl === 'cm1' ? [2] : [2, 3]); var b = pick([1, 2, 3, -1]); a = randInt(3, 9); l = [a]; for(i=1;i<5;i++) l.push(l[i - 1]*pas + b); e = 'On multiplie par ' + pas + ', puis on ' + (b < 0 ? 'enlève ' + -b : 'ajoute ' + b) + '.'; }
    return (v ? qVirgule : qEcrire)('Quel nombre vient ensuite ? ' + mSuite(l.slice(0, 4).map(function(x){ return dv(x, v); }).join(' ; ') + ' ; …'), dv(l[4], v), e + ' ' + dv(l[3], v) + ' donne ' + dv(l[4], v) + '.');
  }));
  function mSuite(t){ return t.length > 26 ? t : t.replace(/ /g, '\u00a0'); }      // sur une seule ligne si elle tient
  m2('multiples', 'nombres', 'Multiples et diviseurs', { ce2:function(lv){ var t = pick([[2, 5, 10], [3, 4, 5], [6, 7, 8, 9]][lv]); return mMultiples('Touche tous les nombres de la table de ' + t + '.', t, 10, 't'); },
    cm1:function(lv){ var t = pick([[2, 5, 10], [3, 4, 5], [6, 7, 8, 9]][lv]); return mMultiples('Touche tous les multiples de ' + t + '.', t, lv ? 20 : 60, 'm'); },
    cm2:function(lv){
      if(!lv) return mMultiples('Touche tous les multiples de ' + 6 + '.', 6, 25, 'm');
      var n = pick(lv === 1 ? [12, 15, 16, 18, 20, 21] : [24, 28, 30, 36, 40, 42]), D = [], N = [], i; for(i=1;i<=n;i++) (n % i ? N : D).push(i);
      var b = cPlusieurs(D, lv === 1 ? 3 : 4), f = cPlusieurs(N.filter(function(x){ return x < n/2 + 2; }), 3);
      return qToucher('Touche les nombres qui divisent ' + n + ' (ses diviseurs).', shuffle(b.concat(f)).map(String), b.map(String), b.sort(function(x, y){ return x - y; }).map(function(x){ return x + ' × ' + n/x + ' = ' + n; }).join(', ') + '.'); } });
  function mMultiples(q, t, max, genre){
    var b = [], f = [], g = 0, k = randInt(2, 4); while(b.length < k){ var x = t*randInt(2, max); if(b.indexOf(x) === -1) b.push(x); }
    while(f.length < 6 - k && g++ < 300){ var y = pick(b) + randInt(1, Math.max(1, t - 1)); if(y % t && f.indexOf(y) === -1) f.push(y); }
    var r = { 2:'Un multiple de 2 finit par 0, 2, 4, 6 ou 8.', 5:'Un multiple de 5 finit par 0 ou 5.', 10:'Un multiple de 10 finit par 0.' }[t] || '';
    return qToucher(q, shuffle(b.concat(f)).map(String), b.map(String), (r ? r + ' ' : '') + b.map(function(x){ return x + ' = ' + t + ' × ' + x/t; }).join(', ') + '.');
  }

  // ---- Fractions ----
  function mFrac(a, n){ return a + '/' + n; }
  // Choix entre des fractions : jamais une « fausse » réponse qui vaut autant que la bonne (1/2 et 2/4)
  function mValeur(t){ return String(t).split(' + ').reduce(function(s, x){ var p = x.split('/'); return s + p[0]/(p[1] || 1); }, 0); }
  function qFrac(q, b, f, e, plus){ var v = mValeur(b), p = b.split('/'); return qChoisir(q, b, f.concat([(+p[0] + 2) + '/' + p[1], (+p[0] + 3) + '/' + p[1]]).filter(function(x){ return Math.abs(mValeur(x) - v) > 1e-9 && !/NaN|undefined/.test(x); }), e, plus); }
  m2('fracLire', 'nombres', 'Lire une fraction', parClasse(function(cl, lv){
    var n = pick([[2, 3, 4], [3, 4, 5, 6], [5, 6, 8, 10]][lv]), a = cl === 'ce2' || (cl === 'cm1' && !lv) ? randInt(1, n - 1) : randInt(n + 1, 3*n - 1), fig = { figure:{ type:'parts', d:{ n:n, a:a } } };
    if(a % n === 0) a++, fig.figure.d.a = a;
    var e = 'Chaque bande est partagée en ' + n + ' parts égales : ce sont des ' + mParts(n) + '. Il y en a ' + a + ' de coloriées : ' + mFrac(a, n) + '.';
    if(cl === 'cm2' && lv && a > n){ var u = Math.floor(a/n), r = a - u*n; return qFrac('Comment s\'écrit la partie coloriée ?', u + ' + ' + mFrac(r, n), [(u + 1) + ' + ' + mFrac(r, n), u + ' + ' + mFrac(n - r, n), u + ' + ' + mFrac(r, n*(u + 1)), mFrac(u, n) + ' + ' + r], nb(u, 'bande entière', 'bandes entières') + ', et ' + mFrac(r, n) + ' : ' + mFrac(a, n) + ' = ' + u + ' + ' + mFrac(r, n) + '.', fig); }
    return qFrac('Une bande entière vaut 1. Quelle fraction est coloriée ?', mFrac(a, n), [mFrac(n, a), a > n ? mFrac(a, n*Math.ceil(a/n)) : mFrac(a, n - a || n + 1), mFrac(a + 1, n), mFrac(Math.max(1, a - 1), n)], e, fig);
  }));
  function mParts(n){ return { 2:'demis', 3:'tiers', 4:'quarts', 5:'cinquièmes', 6:'sixièmes', 7:'septièmes', 8:'huitièmes', 9:'neuvièmes', 10:'dixièmes', 12:'douzièmes', 100:'centièmes' }[n]; }
  function mSigne(a, b){ return a < b ? '<' : a > b ? '>' : '='; }
  contenuPlus('fracComparer', { ce2:function(lv){
      var n = pick([3, 4, 5, 6, 8, 10]), m = n, a = randInt(1, n - 1), b; do { b = randInt(1, n); } while(b === a);
      if(lv === 1 || (lv === 2 && rnd() < 0.5)){ a = b = randInt(1, 3); do { n = pick([4, 5, 6, 8, 10]); m = pick([4, 5, 6, 8, 10]); } while(n === m); }
      var s = mSigne(a*m, b*n); return qChoisir('Quel signe faut-il mettre : ' + mFrac(a, n) + ' … ' + mFrac(b, m) + ' ?', s, [], (n === m ? 'Les parts ont la même taille : on compare le nombre de parts.' : 'Même nombre de parts : plus on partage, plus les parts sont petites.') + ' ' + mFrac(a, n) + ' ' + s + ' ' + mFrac(b, m) + '.', { choix:['<', '=', '>'] }); },
    cm1:function(lv){
      var n = pick([2, 3, 4, 5, 6, 8, 10]), a = randInt(1, 2*n + 1);
      if(lv < 2) { if(lv === 1 && a % n === 0) a++; var u = lv ? pick([1, 2]) : 1, t = mSigne(a, u*n); return qChoisir('Quel signe faut-il mettre : ' + mFrac(a, n) + ' … ' + u + ' ?', t, [], u + ' = ' + mFrac(u*n, n) + ', donc ' + mFrac(a, n) + ' ' + t + ' ' + u + '.', { choix:['<', '=', '>'] }); }
      var l = []; while(l.length < 4){ var x = randInt(1, 3*n); if(l.indexOf(x) === -1) l.push(x); } l.sort(function(p, q){ return p - q; });
      return qOrdonner('Range ces fractions de la plus petite à la plus grande.', l.map(function(p){ return mFrac(p, n); }), 'Ce sont toutes des ' + mParts(n) + ' : on compare les nombres du haut.'); },
    cm2:function(lv){
      var c = pick([[2, 4], [2, 6], [3, 6], [5, 10], [4, 8], [2, 10], [3, 9], [4, 12], [3, 12]]), k = c[1]/c[0], a = randInt(1, c[0]*(lv ? 2 : 1) - 1), b = lv < 2 ? a*k + pick([-1, 1, 0]) : randInt(1, 2*c[1] - 1), s = mSigne(a*k, b);
      if(b < 1){ b = a*k + 1; s = '<'; }
      return qChoisir('Quel signe faut-il mettre : ' + mFrac(a, c[0]) + ' … ' + mFrac(b, c[1]) + ' ?', s, [], mFrac(a, c[0]) + ' = ' + mFrac(a*k, c[1]) + ', et ' + mFrac(a*k, c[1]) + ' ' + s + ' ' + mFrac(b, c[1]) + '.', { choix:['<', '=', '>'] }); } });
  function mFracOp(cl, lv, moins){
    var n, a, b, k, m, r;
    if(cl === 'cm2' && lv){ var c = pick([[2, 4], [2, 6], [3, 6], [5, 10], [4, 8], [3, 9], [10, 100]]); n = c[1]; k = n/c[0]; m = c[0]; a = randInt(1, m*(lv === 2 ? 2 : 1) - 1); b = randInt(1, Math.min(n - 1, 9)); if(moins && a*k <= b) b = a*k - 1 || 1, a = a*k <= b ? a + 1 : a; }
    else { n = pick(cl === 'ce2' ? [[3, 4, 5], [5, 6, 8], [6, 8, 10]][lv] : [4, 5, 6, 8, 10, 12]); k = 1; m = n; a = randInt(moins ? 2 : 1, cl === 'ce2' ? n - 1 : 2*n); b = moins ? randInt(1, a - 1) : randInt(1, cl === 'ce2' ? n - a || 1 : n); }
    r = moins ? a*k - b : a*k + b; var op = moins ? ' - ' : ' + ';
    return qFrac('Combien font ' + mFrac(a, m) + op + mFrac(b, n) + ' ?', mFrac(r, n), [moins && k === 1 ? mFrac(r, n + n) : mFrac(a + b, m + n), mFrac(r + 1, n), r > 1 ? mFrac(r - 1, n) : mFrac(r + 2, n), k > 1 ? mFrac(moins ? Math.abs(a - b) || 1 : a + b, n) : mFrac(n, r)], (k > 1 ? mFrac(a, m) + ' = ' + mFrac(a*k, n) + '. ' : 'Les parts ont la même taille. ') + mFrac(a*k, n) + op + mFrac(b, n) + ' = ' + mFrac(r, n) + '.');
  }
  contenuPlus('fracAjouter', parClasse(function(cl, lv){ return mFracOp(cl, lv, false); }));
  m2('fracSoustraire', 'nombres', 'Soustraire des fractions', parClasse(function(cl, lv){ return mFracOp(cl, lv, true); }));
  m2('fracEntier', 'nombres', 'Fraction et entier', { cm1:mFracEntier, cm2:mFracEntier, ce2:function(lv){ var n = pick([[2, 3, 4], [5, 6, 8], [6, 8, 10]][lv]), a = randInt(1, n - 1); return lv < 2 && rnd() < 0.5 ? qChoisir('Combien de ' + mParts(n) + ' faut-il pour faire 1 ?', String(n), [n - 1, n + 1, 2*n], '1 = ' + mFrac(n, n) + ' : il faut ' + n + ' ' + mParts(n) + '.') : qFrac('Que manque-t-il à ' + mFrac(a, n) + ' pour faire 1 ?', mFrac(n - a, n), [mFrac(a, n), mFrac(1, n), mFrac(n, a), mFrac(n - a + 1, n)], mFrac(a, n) + ' + ' + mFrac(n - a, n) + ' = ' + mFrac(n, n) + ' = 1.'); } });
  function mFracEntier(lv){
    var n = pick([[2, 3, 4], [3, 4, 5, 6], [5, 6, 7, 8, 9, 10]][lv]), u = randInt(1, lv === 2 ? 5 : 3), r = randInt(1, n - 1), a = u*n + r;
    if(rnd() < 0.5) return qEcrire(mFrac(a, n) + ' = ' + u + ' + ?/' + n, r, u + ' = ' + mFrac(u*n, n) + '. ' + a + ' - ' + u*n + ' = ' + r + ', donc ' + mFrac(a, n) + ' = ' + u + ' + ' + mFrac(r, n) + '.');
    return qChoisir('Entre quels nombres entiers se trouve ' + mFrac(a, n) + ' ?', u + ' et ' + (u + 1), [(u - 1) + ' et ' + u, (u + 1) + ' et ' + (u + 2), n + ' et ' + a], mFrac(u*n, n) + ' = ' + u + ' et ' + mFrac((u + 1)*n, n) + ' = ' + (u + 1) + '.');
  }
  m2('fracQuantite', 'nombres', 'Fraction d\'une quantité', parClasse(function(cl, lv){
    var n = pick(cl === 'ce2' ? [[2, 4], [2, 3, 4], [3, 4, 5, 10]][lv] : [[2, 3, 4], [4, 5, 10], [6, 8, 9]][lv]), q = randInt(2, 10)*(cl === 'cm2' && lv ? pick([1, 10]) : 1), t = n*q, a = cl === 'cm2' || (cl === 'cm1' && lv === 2) ? randInt(1, n - 1) : 1, o = pick(['billes', 'bonbons', 'cartes', 'œufs', 'timbres']);
    var p = a === 1 ? { 2:'la moitié', 3:'un tiers', 4:'un quart', 5:'un cinquième', 6:'un sixième', 8:'un huitième', 9:'un neuvième', 10:'un dixième' }[n] : 'les ' + mFrac(a, n);
    return qEcrire('Combien font ' + p + ' de ' + t + ' ' + o + ' ?', a*q, 'On partage ' + t + ' en ' + n + ' : ' + t + ' ÷ ' + n + ' = ' + q + '.' + (a > 1 ? ' On en prend ' + a + ' : ' + a + ' × ' + q + ' = ' + a*q + '.' : ''));
  }));
  m2('fracEgales', 'nombres', 'Fractions égales', parClasse(function(cl, lv){
    var c = pick(cl === 'ce2' ? [[1, 2], [1, 2], [1, 4]] : [[1, 2], [1, 3], [2, 3], [3, 4], [2, 5], [1, 5], [3, 2], [5, 4]]), k = pick(cl === 'ce2' ? [[2], [2, 3], [2, 3, 4, 5]][lv] : [[2, 3], [3, 4, 5], [5, 6, 10]][lv]), a = c[0]*k, n = c[1]*k;
    if(lv === 2 && cl !== 'ce2') return qEcrire(mFrac(c[0], c[1]) + ' = ?/' + n, a, 'On multiplie le haut et le bas par ' + k + ' : ' + mFrac(c[0], c[1]) + ' = ' + mFrac(a, n) + '.');
    return qFrac('Quelle fraction est égale à ' + mFrac(c[0], c[1]) + ' ?', mFrac(a, n), [mFrac(c[0] + k, c[1] + k), mFrac(a + 1, n), mFrac(c[0], n), mFrac(a, n + 1)], 'On coupe chaque part en ' + k + ' : ' + mFrac(c[0], c[1]) + ' = ' + mFrac(a, n) + '.');
  }));
  m2('fracFois', 'nombres', 'Nombre fois fraction', { cm2:function(lv){ var n = pick([3, 4, 5, 7, 8, 9, 10]), a = randInt(1, lv ? n - 1 : 2), k = randInt(2, [3, 5, 9][lv]), r = a*k; return qFrac('Combien font ' + k + ' × ' + mFrac(a, n) + ' ?', mFrac(r, n), [mFrac(r, n*k), mFrac(a + k, n), mFrac(a, n*k), mFrac(r + 1, n)], k + ' fois ' + nb(a, mParts(n) ? mParts(n).replace(/s$/, '') : n + 'e', mParts(n)) + ', cela fait ' + r + ' parts : ' + mFrac(r, n) + '. Le nombre du bas ne change pas.'); } });

  // ---- Nombres décimaux (CM1, CM2) ----
  var DEC = { cm1:[1, 2, 2], cm2:[2, 2, 3] };      // chiffres après la virgule, selon le niveau
  function mDec(cl, lv){ var k = DEC[cl][lv], n; do { n = randInt(Math.pow(10, k) + 1, (lv === 2 ? 60 : 12)*Math.pow(10, k)); } while(n % 10 === 0); if(k > 1 && rnd() < 0.35){ var s = String(n).split(''); s[s.length - k] = '0'; n = +s.join(''); } return { n:n, k:k, t:dv(n, k) }; }
  function deci(f, niv){ var o = parClasse(f, niv); delete o.ce2; delete o.ce2Niveaux; return o; }
  m2('decFraction', 'nombres', 'Fraction et virgule', deci(function(cl, lv){
    var x = mDec(cl, lv), d = Math.pow(10, x.k), N = { 10:'dixièmes', 100:'centièmes', 1000:'millièmes' }[d];
    if(rnd() < 0.5) return qVirgule('Écris avec une virgule : ' + mFrac(x.n, d), x.t, mFrac(x.n, d) + ', ce sont des ' + N + ' : ' + x.k + ' chiffre' + (x.k > 1 ? 's' : '') + ' après la virgule. ' + x.t);
    return qFrac('Quelle fraction est égale à ' + x.t + ' ?', mFrac(x.n, d), [mFrac(x.n, d*10), mFrac(x.n, d/10 || 1), mFrac(x.n + d, d), mFrac(Math.floor(x.n/d), x.n % d || 1)], x.t + ' se lit aussi « ' + x.n + ' ' + N + ' ».');
  }));
  m2('decChiffre', 'nombres', 'Dixièmes, centièmes', deci(function(cl, lv){
    var k = cl === 'cm1' ? (lv ? 2 : 1) : (lv ? 3 : 2), n = '', c = cPlusieurs([1,2,3,4,5,6,7,8,9], k + 2), ent = c.slice(0, 2).join(''), d = c.slice(2).join(''), R = [['dizaines', c[0]], ['unités', c[1]]].concat(c.slice(2).map(function(x, i){ return [['dixièmes', 'centièmes', 'millièmes'][i], x]; })), r = pick(lv === 2 ? R.slice(2) : R); n = ent + ',' + d;
    return qEcrire('Dans ' + n + ', quel est le chiffre des ' + r[0] + ' ?', r[1], 'Juste après la virgule : les dixièmes, puis les centièmes' + (k > 2 ? ', puis les millièmes' : '') + '. Juste avant : les unités. C\'est le ' + r[1] + '.');
  }));
  m2('decComparer', 'nombres', 'Comparer des décimaux', deci(function(cl, lv){
    var k = DEC[cl][lv], u = randInt(0, 30), p = Math.pow(10, k), a = u*p + randInt(1, p - 1), b, kb = k, g = 0;
    // le piège : « 3,12 est plus grand que 3,5 parce que 12 > 5 »
    if(lv && rnd() < 0.6){ kb = k - 1; b = (u*p/10 + randInt(1, p/10 - 1)); } else do { b = u*p + randInt(1, p - 1); } while(b === a && ++g < 50);
    var A = a, B = b*Math.pow(10, k - kb); if(A === B){ B += 1; b = B; kb = k; } var ta = dv(a, k), tb = dv(b, kb), s = mSigne(A, B); if(rnd() < 0.5){ var t = ta; ta = tb; tb = t; s = mSigne(B, A); }
    return qChoisir('Quel signe faut-il mettre : ' + ta + ' … ' + tb + ' ?', s, [], 'On compare d\'abord les unités, puis les dixièmes, puis les centièmes. ' + ta + ' ' + s + ' ' + tb + '.', { choix:['<', '=', '>'] });
  }));
  m2('decRanger', 'nombres', 'Ranger des décimaux', deci(function(cl, lv){
    var k = DEC[cl][lv], u = randInt(1, 20), p = Math.pow(10, k), l = [], t = []; while(l.length < 3 + (lv ? 1 : 0)){ var x = (u + (rnd() < 0.3 ? 1 : 0))*p + randInt(0, p - 1); if(k > 1 && rnd() < 0.4) x = Math.round(x/10)*10; if(l.indexOf(x) === -1) l.push(x); }
    l.sort(function(a, b){ return a - b; }); return qOrdonner('Range du plus petit au plus grand.', l.map(function(x){ return dv(x, k); }), 'On compare les unités, puis les dixièmes, puis les centièmes. On peut ajouter des zéros : 2,5 = 2,50.');
  }));
  m2('decArrondir', 'nombres', 'Encadrer un décimal', deci(function(cl, lv){
    var x = mDec(cl, lv), p = Math.pow(10, x.k), u = Math.floor(x.n/p), r; if(x.n % p === p/2) { x.n++; x.t = dv(x.n, x.k); } r = x.n % p < p/2 ? u : u + 1;
    if(rnd() < 0.5) return qChoisir('Entre quels nombres entiers se trouve ' + x.t + ' ?', u + ' et ' + (u + 1), [(u + 1) + ' et ' + (u + 2), (u ? u - 1 : 2) + ' et ' + (u || 3), u*10 + ' et ' + (u*10 + 10)], u + ' < ' + x.t + ' < ' + (u + 1) + '.');
    return qEcrire('Arrondis ' + x.t + ' à l\'unité.', r, x.t + ' est entre ' + u + ' et ' + (u + 1) + ', plus près de ' + r + '.');
  }));
  m2('decAjouter', 'calcul', 'Ajouter des décimaux', deci(function(cl, lv){
    var k = cl === 'cm1' ? (lv === 2 ? 2 : 1) : (lv ? 2 : 1), p = Math.pow(10, k), a = randInt(1, 9*p), b = lv === 0 && cl === 'cm1' ? randInt(1, 9)*p : randInt(1, 9*p);
    if(a % 10 === 0) a++; return qVirgule(dv(a, k) + ' + ' + dv(b, k) + ' = ?', dv(a + b, k), 'On ajoute les unités ensemble, les dixièmes ensemble' + (k > 1 ? ', les centièmes ensemble' : '') + ' : ' + dv(a + b, k) + '.');
  }));
  m2('decSoustraire', 'calcul', 'Soustraire des décimaux', deci(function(cl, lv){
    var k = lv === 2 ? 2 : 1, p = Math.pow(10, k), a = randInt(3*p, 12*p), b = lv === 0 ? randInt(1, 2)*p : randInt(1, a - 1); if(lv === 1 && rnd() < 0.4) a = Math.ceil(a/p)*p; if(b % 10 === 0 && lv) b++;
    return qVirgule(dv(a, k) + ' - ' + dv(b, k) + ' = ?', dv(a - b, k), 'On aligne les virgules. On vérifie : ' + dv(a - b, k) + ' + ' + dv(b, k) + ' = ' + dv(a, k) + '.');
  }));
  m2('decFois10', 'calcul', 'Fois 10, divisé par 10', { ce2:function(lv){ var p = pick([[10], [10, 100], [100, 1000]][lv]), a = randInt(2, p === 1000 ? 9 : 99); return rnd() < 0.5 || !lv ? qEcrire(a + ' × ' + p + ' = ?', a*p, 'Chaque chiffre devient ' + p + ' fois plus grand : ' + a + ' × ' + p + ' = ' + a*p + '.') : qEcrire(a*p + ' ÷ ' + p + ' = ?', a, p + ' × ' + a + ' = ' + a*p + ', donc ' + a*p + ' ÷ ' + p + ' = ' + a + '.'); },
    cm1:function(lv){ var p = pick([[10, 100], [100, 1000], [10, 100]][lv]), a = randInt(12, 480); if(lv === 2){ var v = randInt(11, 999); return qVirgule(dv(v, 2) + ' × ' + p + ' = ?', dv(v*p, 2), 'Chaque chiffre devient ' + p + ' fois plus grand : les centièmes deviennent des ' + (p === 10 ? 'dixièmes' : 'unités') + '. ' + dv(v*p, 2) + '.'); } return rnd() < 0.5 ? qEcrire(a + ' × ' + p + ' = ?', a*p, a + ' × ' + p + ' = ' + a*p + '.') : qEcrire(a*p + ' ÷ ' + p + ' = ?', a, 'Chaque chiffre devient ' + p + ' fois plus petit : ' + a + '.'); },
    cm2:function(lv){ var p = pick([[10, 100], [10, 100], [10, 100, 1000]][lv]), e = Math.log(p)/Math.LN10 + 0.5 | 0, v = randInt(11, 9999), k = lv ? 2 : 1;
      return lv === 0 || rnd() < 0.5 ? qVirgule(dv(v, k) + ' × ' + p + ' = ?', dv(v*p, k), 'Chaque chiffre devient ' + p + ' fois plus grand : ' + dv(v*p, k) + '.') : qVirgule(dv(v, e > 2 ? 0 : 1) + ' ÷ ' + p + ' = ?', dv(v, e > 2 ? e : 1 + e), 'Chaque chiffre devient ' + p + ' fois plus petit : ' + dv(v, e > 2 ? e : 1 + e) + '.'); } });
  m2('decFois', 'calcul', 'Décimal fois entier', deci(function(cl, lv){
    var k = cl === 'cm2' && lv === 2 ? 2 : 1, a = lv === 0 ? pick([5, 15, 25, 12, 11, 21]) : randInt(11, cl === 'cm1' ? 59 : 99*(k > 1 ? 4 : 1)), b = randInt(2, lv === 0 ? 4 : 9); if(a % 10 === 0) a++;
    return qVirgule(dv(a, k) + ' × ' + b + ' = ?', dv(a*b, k), a + ' ' + (k > 1 ? 'centièmes' : 'dixièmes') + ' × ' + b + ' = ' + a*b + ' ' + (k > 1 ? 'centièmes' : 'dixièmes') + ' = ' + dv(a*b, k) + '.');
  }));

  // ---- Calcul mental ----
  contenuPlus('tablesMul', parClasse(function(cl, lv){
    var t = pick(cl === 'ce2' ? [[2, 3, 4, 5, 10], [3, 4, 6, 7, 8, 9], [6, 7, 8, 9]][lv] : [[3, 4, 5, 6], [6, 7, 8, 9], [7, 8, 9, 11, 12]][lv]), n = randInt(2, 10), r = t*n, k = rnd();
    return k < (lv ? 0.35 : 0.15) ? qEcrire(t + ' × ? = ' + r, n, t + ' × ' + n + ' = ' + r + '.') : qEcrire(t + ' × ' + n + ' = ?', r, t + ' × ' + n + ' = ' + r + '.');
  }));
  m2('diviser', 'calcul', 'Diviser de tête', parClasse(function(cl, lv){
    var d = pick(cl === 'ce2' ? [[2, 5, 10], [3, 4, 5], [6, 7, 8, 9]][lv] : [[3, 4, 6], [6, 7, 8, 9], [4, 5, 8]][lv]), q = lv === 2 && cl !== 'ce2' ? randInt(11, 25)*(cl === 'cm2' ? pick([1, 10]) : 1) : randInt(2, 10);
    return qEcrire(d*q + ' ÷ ' + d + ' = ?', q, 'En ' + d*q + ', combien de fois ' + d + ' ? ' + d + ' × ' + q + ' = ' + d*q + '.');
  }));
  contenuPlus('ajouter9', { nom:'Ajouter ou enlever vite', ce2:function(lv){ return mVite(pick([[9, 19], [29, 39, 49], [99, 199]][lv]), randInt(50, [200, 900, 5000][lv])); }, cm1:function(lv){ return mVite(pick([[19, 29, 39], [8, 18, 28, 98], [99, 101, 199]][lv]), randInt(100, [900, 3000, 20000][lv])); }, cm2:function(lv){ return mVite(pick([[59, 79, 98], [99, 198, 999], [998, 1999, 101]][lv]), randInt(500, [5000, 20000, 200000][lv])); } });
  function mVite(p, a){
    var d = p % 100 === 1 ? p - 1 : Math.ceil(p/10)*10, x = d - p, moins = rnd() < 0.5 && a > p; if(p > 90 && p % 100 !== 1) { d = Math.ceil(p/100)*100; x = d - p; }
    return moins ? qEcrire(a + ' - ' + p + ' = ?', a - p, 'On enlève ' + d + ', puis on ' + (x > 0 ? 'rajoute ' + x : 'enlève encore ' + -x) + ' : ' + (a - d) + ' ' + (x > 0 ? '+ ' + x : '- ' + -x) + ' = ' + (a - p) + '.') : qEcrire(a + ' + ' + p + ' = ?', a + p, 'On ajoute ' + d + ', puis on ' + (x > 0 ? 'enlève ' + x : 'ajoute encore ' + -x) + ' : ' + (a + d) + ' ' + (x > 0 ? '- ' + x : '+ ' + -x) + ' = ' + (a + p) + '.');
  }
  m2('foisDizaines', 'calcul', 'Multiplier des dizaines', parClasse(function(cl, lv){
    var a = randInt(2, 9), b = randInt(2, 9), p = cl === 'ce2' ? [1, 1, 1][lv] : cl === 'cm1' ? [1, 10, 10][lv] : [10, 10, 100][lv], q = cl === 'ce2' ? [10, 10, 100][lv] : cl === 'cm1' ? [100, 10, 100][lv] : [10, 100, 100][lv];
    return qEcrire(a*p + ' × ' + b*q + ' = ?', a*p*b*q, a + ' × ' + b + ' = ' + a*b + (p > 1 ? '. Puis × ' + p + ' et × ' + q : '. Puis × ' + q) + ' : ' + a*b*p*q + '.');
  }));
  m2('foisMalin', 'calcul', 'Multiplier malin', parClasse(function(cl, lv){
    var a, b, e;
    if(cl === 'ce2'){ a = randInt([11, 12, 21][lv], [19, 35, 49][lv]); b = pick([[2, 3, 4], [4, 5, 6], [6, 7, 8]][lv]); }
    else if(lv === 0){ a = randInt(12, 60); b = pick([4, 5, 8]); return qEcrire(a + ' × ' + b + ' = ?', a*b, b === 5 ? '× 5, c\'est × 10 puis la moitié : ' + a*10 + ' ÷ 2 = ' + a*5 + '.' : b === 4 ? '× 4, c\'est le double du double : ' + a*2 + ', puis ' + a*4 + '.' : '× 8, c\'est doubler trois fois : ' + a*2 + ', ' + a*4 + ', ' + a*8 + '.'); }
    else if(cl === 'cm1'){ a = randInt(11, 40); b = pick(lv === 1 ? [11, 12] : [15, 19, 21]); }
    else { a = randInt(12, 60); b = pick(lv === 1 ? [25, 50] : [99, 101, 102]); if(b < 60) return qEcrire(a + ' × ' + b + ' = ?', a*b, '× ' + b + ', c\'est × 100 puis ÷ ' + 100/b + ' : ' + a*100 + ' ÷ ' + 100/b + ' = ' + a*b + '.'); }
    var d = b % 10 === 9 ? b + 1 : b > 99 ? 100 : 10, r = b - d;
    if(b < 10){ var t = Math.floor(a/10)*10; return qEcrire(b + ' × ' + a + ' = ?', a*b, b + ' × ' + t + ' = ' + b*t + ' et ' + b + ' × ' + (a - t) + ' = ' + b*(a - t) + '. En tout : ' + a*b + '.'); }
    if(b === 21){ d = 20; r = 1; }
    return qEcrire(a + ' × ' + b + ' = ?', a*b, a + ' × ' + d + ' = ' + a*d + ', puis on ' + (r < 0 ? 'enlève ' + -r*a : 'ajoute ' + r*a) + ' (' + a + ' × ' + Math.abs(r) + ') : ' + a*b + '.');
  }));
  m2('doublesGrand', 'calcul', 'Doubles et moitiés', parClasse(function(cl, lv){
    var n, k = 0; if(cl === 'ce2') n = lv === 0 ? randInt(11, 50) : lv === 1 ? randInt(5, 49)*10 : randInt(51, 250); else if(cl === 'cm1') n = lv === 0 ? randInt(51, 450) : lv === 1 ? randInt(11, 99)*50 : randInt(1000, 5000); else { k = lv ? 1 : 0; n = lv ? randInt(11, lv === 1 ? 99 : 499) : randInt(1000, 9000); }
    if(rnd() < 0.5) return (k ? qVirgule : qEcrire)('Quel est le double de ' + dv(n, k) + ' ?', dv(2*n, k), dv(n, k) + ' + ' + dv(n, k) + ' = ' + dv(2*n, k) + '.');
    if(cl === 'cm2' && lv === 1){ n = randInt(3, 99); if(n % 2 === 0) n++; return qVirgule('Quelle est la moitié de ' + n + ' ?', dv(n*5, 1), n + ' = ' + (n - 1) + ' + 1. La moitié : ' + (n - 1)/2 + ' + 0,5 = ' + dv(n*5, 1) + '.'); }
    return (k ? qVirgule : qEcrire)('Quelle est la moitié de ' + dv(2*n, k) + ' ?', dv(n, k), dv(n, k) + ' + ' + dv(n, k) + ' = ' + dv(2*n, k) + '.');
  }));
  m2('ordreGrandeur', 'calcul', 'Ordre de grandeur', parClasse(function(cl, lv){
    var p = cl === 'ce2' ? 100 : cl === 'cm1' ? [100, 1000, 10][lv] : [1000, 10000, 100][lv], A = randInt(2, 9), B = randInt(1, 9), fois = lv === 2 && cl !== 'ce2', moins = !fois && rnd() < 0.4 && A > B, a = A*p + pick([-1, 1])*randInt(1, Math.round(p/12) || 1), b = fois ? randInt(3, 9) : B*p + pick([-1, 1])*randInt(1, Math.round(p/12) || 1);
    var r = fois ? A*p*b : moins ? (A - B)*p : (A + B)*p, op = fois ? '×' : moins ? '-' : '+';
    return qChoisir('Environ combien font ' + a + ' ' + op + ' ' + b + ' ?', r, [r*10, r + 3*p*(fois ? b : 1), fois ? A*p + b*10 : Math.max(p/2, r - 2*p), r + 5*p*(fois ? b : 1)], a + ' est proche de ' + A*p + (fois ? '' : ' et ' + b + ' de ' + B*p) + ' : ' + A*p + ' ' + op + ' ' + (fois ? b : B*p) + ' = ' + r + '.');
  }));
  m2('parentheses', 'calcul', 'Les parenthèses', { cm1:mParentheses, cm2:mParentheses });
  function mParentheses(lv){
    var a = randInt(2, 9), b = randInt(2, 9), c = randInt(2, 6), d = randInt(1, a + b - 1);
    if(lv === 0) return rnd() < 0.5 ? qEcrire('(' + a + ' + ' + b + ') × ' + c + ' = ?', (a + b)*c, 'D\'abord les parenthèses : ' + a + ' + ' + b + ' = ' + (a + b) + '. Puis ' + (a + b) + ' × ' + c + ' = ' + (a + b)*c + '.') : qEcrire(c + ' × (' + (a + b) + ' - ' + a + ') = ?', c*b, 'D\'abord les parenthèses : ' + (a + b) + ' - ' + a + ' = ' + b + '. Puis ' + c + ' × ' + b + ' = ' + b*c + '.');
    if(lv === 1) return qEcrire('(' + a + ' × ' + c + ') + (' + b + ' × ' + d + ') = ?', a*c + b*d, a*c + ' + ' + b*d + ' = ' + (a*c + b*d) + '.');
    return qEcrire('(' + a + ' + ' + b + ') × (' + (c + 3) + ' - ' + 2 + ') = ?', (a + b)*(c + 1), (a + b) + ' × ' + (c + 1) + ' = ' + (a + b)*(c + 1) + '.');
  }
  m2('programmeCalcul', 'logique', 'Programme de calcul', parClasse(function(cl, lv){
    var n = randInt(2, 9), a = randInt(2, 9), b = randInt(2, cl === 'ce2' ? 3 : 5), c = randInt(1, 9), t = [['ajoute ' + a, n + a]]; var v = n + a; t.push(['multiplie par ' + b, v*b]); v *= b; if(lv || cl !== 'ce2'){ c = Math.min(c, v - 1); t.push(['enlève ' + c, v - c]); v -= c; }
    if(cl !== 'ce2' && lv === 2) return qEcrire('Programme : choisis un nombre, ajoute ' + a + ', multiplie par ' + b + '. Le résultat est ' + (n + a)*b + '. Quel nombre a-t-on choisi ?', n, 'On remonte : ' + (n + a)*b + ' ÷ ' + b + ' = ' + (n + a) + ', puis ' + (n + a) + ' - ' + a + ' = ' + n + '.');
    return qEcrire('Programme : choisis ' + n + ', ' + t.map(function(x){ return x[0]; }).join(', ') + '. Quel est le résultat ?', v, n + ' → ' + t.map(function(x){ return x[1]; }).join(' → ') + '.');
  }));
  m2('egaliteTrous', 'logique', 'Trouver le nombre caché', parClasse(function(cl, lv){
    var x = randInt(2, 12), a = randInt(2, 9), b = randInt(1, 20), e = cl === 'ce2' ? lv : lv + 1;
    if(e === 0) return qEcrire('? + ' + b*10 + ' = ' + (b*10 + x*5), x*5, 'On cherche la différence : ' + (b*10 + x*5) + ' - ' + b*10 + ' = ' + x*5 + '.');
    if(e === 1) return rnd() < 0.5 ? qEcrire(a + ' × ? = ' + a*x*(cl === 'cm2' ? 10 : 1), x*(cl === 'cm2' ? 10 : 1), 'En ' + a*x*(cl === 'cm2' ? 10 : 1) + ', combien de fois ' + a + ' ? ' + x*(cl === 'cm2' ? 10 : 1) + ' fois.') : qEcrire('? - ' + b + ' = ' + x*a, x*a + b, 'On fait le chemin à l\'envers : ' + x*a + ' + ' + b + ' = ' + (x*a + b) + '.');
    if(e === 2) return qEcrire('▲ + ▲ + ' + b + ' = ' + (2*x + b) + '. Combien vaut ▲ ?', x, (2*x + b) + ' - ' + b + ' = ' + 2*x + '. Deux ▲ font ' + 2*x + ', donc ▲ = ' + x + '.');
    var y = randInt(2, 9); return qEcrire('▲ + ▲ + ▲ = ' + 3*x + ' et ▲ + ● = ' + (x + y) + '. Combien vaut ● ?', y, '▲ = ' + 3*x + ' ÷ 3 = ' + x + '. Donc ● = ' + (x + y) + ' - ' + x + ' = ' + y + '.');
  }));

  // ---- Opérations posées ----
  function qColonnes(a, op, b, r, e, v){ return (v ? qVirgule : qEcrire)('Pose et calcule : ' + a + ' ' + op + ' ' + b, r, e, { aide:v ? 'Aligne bien les virgules.' : 'Commence par les unités.', figure:{ type:'colonnes', d:{ a:a, b:b, op:op === '-' ? '−' : op } } }); }
  contenuPlus('poser', { ce2:function(lv){
      var a, b, g = 0; if(lv < 2){ do { a = randInt(lv ? 1200 : 250, lv ? 6999 : 990); b = randInt(120, lv ? 2900 : a - 20); } while((a + b > 9999 || b >= a) && ++g < 300); return rnd() < 0.5 ? qColonnes(String(a), '+', String(b), a + b, cMaj(addExplain(a, b))) : qColonnes(String(a), '-', String(b), a - b, 'On vérifie avec une addition : ' + (a - b) + ' + ' + b + ' = ' + a + '.'); }
      a = randInt(112, 499); b = randInt(3, 9); return qColonnes(String(a), '×', String(b), a*b, mFoisExplique(a, b)); },
    cm1:function(lv){
      if(lv === 0){ var k = pick([1, 2]), p = Math.pow(10, k), a = randInt(12*p, 90*p), b = randInt(2*p, 11*p); if(a % 10 === 0) a++; if(b % 10 === 0) b += 3; return rnd() < 0.5 ? qColonnes(dv(a, k), '+', dv(b, k), dv(a + b, k), 'Les virgules l\'une sous l\'autre : ' + dv(a + b, k) + '.', true) : qColonnes(dv(a, k), '-', dv(b, k), dv(a - b, k), 'On vérifie : ' + dv(a - b, k) + ' + ' + dv(b, k) + ' = ' + dv(a, k) + '.', true); }
      var x = randInt(lv === 1 ? 23 : 112, lv === 1 ? 89 : 489), y = randInt(12, lv === 1 ? 29 : 68); if(y % 10 === 0) y++; var u = y % 10, d = y - u; return qColonnes(String(x), '×', String(y), x*y, x + ' × ' + u + ' = ' + x*u + ' et ' + x + ' × ' + d + ' = ' + x*d + '. ' + x*u + ' + ' + x*d + ' = ' + x*y + '.'); },
    cm2:function(lv){
      if(lv === 0){ var a = randInt(1200, 9800), ka = 2, b = randInt(110, 990), kb = 1; if(a % 10 === 0) a++; if(b % 10 === 0) b++; var r = rnd() < 0.5; return r ? qColonnes(dv(a, ka), '+', dv(b, kb), dv(a + b*10, 2), dv(b, kb) + ' = ' + dv(b, kb) + '0 : on aligne les virgules. ' + dv(a + b*10, 2) + '.', true) : qColonnes(dv(a + b*10, 2), '-', dv(b, kb), dv(a, 2), 'On vérifie : ' + dv(a, 2) + ' + ' + dv(b, kb) + ' = ' + dv(a + b*10, 2) + '.', true); }
      var k = lv === 1 ? 1 : 2, x = randInt(112, 989), y = lv === 1 ? randInt(3, 9) : randInt(12, 39); if(x % 10 === 0) x++; if(y % 10 === 0) y++; return cPlus(qColonnes(dv(x, k), '×', String(y), dv(x*y, k), 'Sans la virgule : ' + x + ' × ' + y + ' = ' + x*y + '. Puis on la remet, ' + nb(k, 'chiffre') + ' après : ' + dv(x*y, k) + '.', true), { aide:'Calcule d\'abord sans la virgule.' }); } });
  function mFoisExplique(a, b){ var c = Math.floor(a/100)*100, d = Math.floor(a % 100/10)*10, u = a % 10; return [c, d, u].filter(Boolean).map(function(x){ return b + ' × ' + x + ' = ' + b*x; }).join(', ') + '. En tout : ' + a*b + '.'; }
  m2('division', 'calcul', 'Division avec reste', { ce2:function(lv){ var d = pick([[2, 5, 10], [3, 4, 5], [6, 7, 8, 9]][lv]), q = randInt(2, 9), r = randInt(1, d - 1), n = d*q + r, o = pick([['œufs', 'boîtes'], ['billes', 'sachets'], ['fleurs', 'bouquets'], ['livres', 'piles']]);
      return rnd() < 0.5 ? qEcrire('On range ' + n + ' ' + o[0] + ' par ' + d + '. Combien de ' + o[1] + ' complet' + (/boîtes|piles/.test(o[1]) ? 'e' : '') + 's fait-on ?', q, d + ' × ' + q + ' = ' + d*q + ', et il reste ' + r + '.') : qEcrire('On range ' + n + ' ' + o[0] + ' par ' + d + '. Combien en reste-t-il à la fin ?', r, d + ' × ' + q + ' = ' + d*q + '. ' + n + ' - ' + d*q + ' = ' + r + '.'); },
    cm1:function(lv){ var d = randInt(3, 9), q = randInt([12, 21, 112][lv], [30, 99, 480][lv]), r = randInt(lv ? 1 : 0, d - 1), n = d*q + r, f = { aide:'Cherche combien de fois ' + d + ' va dans chaque partie.', figure:{ type:'potence', d:{ a:milliersTxt(n), b:String(d) } } }; return rnd() < 0.6 ? qEcrire('Divise ' + n + ' par ' + d + '. Quel est le quotient ?', q, n + ' = (' + d + ' × ' + q + ') + ' + r + ' : le quotient est ' + q + ', le reste est ' + r + '.', f) : qEcrire('Divise ' + n + ' par ' + d + '. Quel est le reste ?', r, n + ' = (' + d + ' × ' + q + ') + ' + r + ' : le reste est toujours plus petit que ' + d + '.', f); },
    cm2:function(lv){ var d = pick(lv ? [2, 4, 5, 8] : [3, 4, 6, 7, 8, 9]), k = lv, q = lv ? randInt(101, lv === 1 ? 499 : 2999) : randInt(112, 990); if(lv === 1) d = pick([2, 5, 4, 6, 3]); if(k && q % 10 === 0) q++; var n = q*d, t = dv(n, k), f = { aide:k ? 'Après la virgule, on continue avec les dixièmes.' : 'Cherche combien de fois ' + d + ' va dans chaque partie.', figure:{ type:'potence', d:{ a:k ? t : milliersTxt(n), b:String(d) } } };
      return (k ? qVirgule : qEcrire)('Pose et calcule : ' + t + ' ÷ ' + d, dv(q, k), 'On vérifie : ' + dv(q, k) + ' × ' + d + ' = ' + t + '.', f); } });

  // ---- Problèmes ----
  function mQui(){ var p = pick(C_ENFANTS); return { n:p[0], il:p[1] ? 'elle' : 'il', Il:p[1] ? 'Elle' : 'Il' }; }
  function qProbleme(l){ return function(lv){ var x = pickFresh('pb|' + l.cle + lv, l[lv])(); return (/,/.test(String(x[1])) ? qVirgule : qEcrire)(x[0], x[1], x[2]); }; }
  function mListe(cle, l){ l.cle = cle; return l; }
  function R(a, b){ return randInt(a, b); }
  m2('problemeUn', 'calcul', 'Problèmes à une étape', { ce2:qProbleme(mListe('ce2a', [
      [function(){ var q = mQui(), a = R(120, 480), b = R(35, 190); return [q.n + ' a ' + a + ' timbres. On lui en donne ' + b + '. Combien en a-t-' + q.il + ' maintenant ?', a + b, a + ' + ' + b + ' = ' + (a + b) + '.']; },
       function(){ var a = R(210, 560), b = R(45, 190); return ['Un livre a ' + a + ' pages. J\'en ai lu ' + b + '. Combien de pages reste-t-il à lire ?', a - b, a + ' - ' + b + ' = ' + (a - b) + '.']; },
       function(){ var a = R(3, 9), b = R(3, 9); return ['Il y a ' + a + ' tables de ' + b + ' enfants à la cantine. Combien d\'enfants en tout ?', a*b, a + ' × ' + b + ' = ' + a*b + '.']; },
       function(){ var a = R(140, 480), b = R(120, 390); return ['Dans une école, il y a ' + a + ' filles et ' + b + ' garçons. Combien d\'élèves en tout ?', a + b, a + ' + ' + b + ' = ' + (a + b) + '.']; }],
      [function(){ var b = pick([4, 5, 6, 8]), q = R(4, 9); return ['On partage ' + b*q + ' cartes entre ' + b + ' joueurs. Combien de cartes chacun reçoit-il ?', q, b*q + ' ÷ ' + b + ' = ' + q + '.']; },
       function(){ var a = R(12, 25), b = R(3, 8); return ['Un paquet contient ' + a + ' biscuits. Combien de biscuits y a-t-il dans ' + b + ' paquets ?', a*b, b + ' × ' + a + ' = ' + a*b + '.']; },
       function(){ var q = mQui(), a = R(24, 38), d = R(9, 28); return [q.n + ' pèse ' + a + ' kg. Son grand frère pèse ' + d + ' kg de plus. Combien pèse son frère, en kg ?', a + d, a + ' + ' + d + ' = ' + (a + d) + ' kg.']; },
       function(){ var a = R(450, 950), b = R(120, 400); return ['Après avoir vendu ' + b + ' glaces, le marchand en a encore ' + (a - b) + '. Combien en avait-il au début ?', a, b + ' + ' + (a - b) + ' = ' + a + '.']; }],
      [function(){ var a = R(1200, 4800), b = R(350, 990); return ['Un stade a ' + a + ' places. ' + b + ' sont vides. Combien de places sont occupées ?', a - b, a + ' - ' + b + ' = ' + (a - b) + '.']; },
       function(){ var b = pick([6, 7, 8]), q = R(5, 9), r = R(1, 5); return [b*q + r + ' élèves partent en voiture, ' + b + ' par voiture au plus. Combien faut-il de voitures ?', q + 1, b + ' × ' + q + ' = ' + b*q + ' : il reste ' + nb(r, 'élève') + ', il faut une voiture de plus, donc ' + (q + 1) + '.']; },
       function(){ var a = R(150, 480), d = R(65, 190); return ['Le collier coûte ' + a + ' €. Il coûte ' + d + ' € de plus que le bracelet. Combien coûte le bracelet ?', a - d, 'Le bracelet coûte moins cher : ' + a + ' - ' + d + ' = ' + (a - d) + ' €.']; },
       function(){ var a = R(25, 60), b = R(6, 9); return ['Un train a ' + b + ' wagons de ' + a + ' places. Combien de places y a-t-il en tout ?', a*b, b + ' × ' + a + ' = ' + a*b + '.']; }]])),
    cm1:qProbleme(mListe('cm1a', [
      [function(){ var a = R(1200, 8900), b = R(450, 2900); return ['Une ville avait ' + a + ' habitants. ' + b + ' personnes sont arrivées. Combien y a-t-il d\'habitants maintenant ?', a + b, a + ' + ' + b + ' = ' + (a + b) + '.']; },
       function(){ var a = R(24, 48), b = R(12, 30); return ['Une salle a ' + b + ' rangées de ' + a + ' fauteuils. Combien y a-t-il de fauteuils ?', a*b, b + ' × ' + a + ' = ' + a*b + '.']; },
       function(){ var d = pick([6, 7, 8, 9]), q = R(15, 60); return ['Un fleuriste a ' + d*q + ' roses. Il fait des bouquets de ' + d + '. Combien de bouquets peut-il faire ?', q, d*q + ' ÷ ' + d + ' = ' + q + '.']; }],
      [function(){ var a = R(105, 890), b = R(105, 590); if(a % 10 === 0) a++; return ['Un cahier coûte ' + mEuro(a) + ' et une trousse ' + mEuro(b + 300) + '. Combien coûtent-ils ensemble, en euros ?', dv(a + b + 300, 2), mEuro(a) + ' + ' + mEuro(b + 300) + ' = ' + mEuro(a + b + 300) + '.']; },
       function(){ var q = mQui(), a = R(11, 48); return [q.n + ' court ' + dv(a, 1) + ' km le matin et ' + dv(a + 7, 1) + ' km le soir. Combien de kilomètres en tout ?', dv(2*a + 7, 1), dv(a, 1) + ' + ' + dv(a + 7, 1) + ' = ' + dv(2*a + 7, 1) + '.']; },
       function(){ var d = R(5, 9), q = R(20, 70), r = R(1, d - 1); return ['On range ' + (d*q + r) + ' photos dans un album, ' + d + ' par page. Combien faut-il de pages ?', q + 1, d + ' × ' + q + ' = ' + d*q + ' : il reste ' + nb(r, 'photo') + ', donc ' + (q + 1) + ' pages.']; }],
      [function(){ var a = pick([1000, 2000, 5000]), b = R(125, 980); return ['Je paie un achat de ' + mEuro(b) + ' avec un billet de ' + a/100 + ' €. Combien me rend-on, en euros ?', dv(a - b, 2), a/100 + ' € - ' + mEuro(b) + ' = ' + mEuro(a - b) + '.']; },
       function(){ var a = R(12500, 89000), b = R(3500, 9900); return ['Un stade accueille ' + a + ' spectateurs. C\'est ' + b + ' de moins que la semaine dernière. Combien étaient-ils la semaine dernière ?', a + b, 'Ils étaient plus nombreux : ' + a + ' + ' + b + ' = ' + (a + b) + '.']; },
       function(){ var a = R(115, 395), b = R(3, 8); if(a % 10 === 0) a += 5; return ['Une place de cinéma coûte ' + mEuro(a) + '. Combien coûtent ' + b + ' places, en euros ?', dv(a*b, 2), b + ' × ' + mEuro(a) + ' = ' + mEuro(a*b) + '.']; }]])),
    cm2:qProbleme(mListe('cm2a', [
      [function(){ var a = R(125000, 890000), b = R(12000, 99000); return ['Un pays a planté ' + a + ' arbres l\'an dernier et ' + b + ' de plus cette année. Combien en a-t-il planté cette année ?', a + b, a + ' + ' + b + ' = ' + (a + b) + '.']; },
       function(){ var a = R(125, 365), b = R(24, 48); return ['Un restaurant sert ' + a + ' repas par jour. Combien en sert-il en ' + b + ' jours ?', a*b, a + ' × ' + b + ' = ' + a*b + '.']; },
       function(){ var d = pick([4, 5, 8]), q = R(105, 499); return [d + ' amis partagent ' + mEuro(d*q) + ' en parts égales. Combien chacun reçoit-il, en euros ?', dv(q, 2), mEuro(d*q) + ' ÷ ' + d + ' = ' + mEuro(q) + '.']; }],
      [function(){ var a = R(125, 985), k = pick([6, 12, 15]); if(a % 10 === 0) a++; return ['Un carreau mesure ' + dv(a, 1) + ' cm. On en pose ' + k + ' à la suite. Quelle longueur cela fait-il, en cm ?', dv(a*k, 1), k + ' × ' + dv(a, 1) + ' = ' + dv(a*k, 1) + ' cm.']; },
       function(){ var a = R(351, 899), b = pick([12, 15, 24, 8]); if(a % 10 === 0) a++; return ['Un sac pèse ' + dv(a, 2) + ' kg. On enlève un livre de ' + dv(b, 1) + ' kg. Combien pèse-t-il maintenant, en kg ?', dv(a - b*10, 2), dv(a, 2) + ' - ' + dv(b, 1) + ' = ' + dv(a - b*10, 2) + ' kg.']; },
       function(){ var q = R(24, 60), d = R(25, 48), r = R(1, d - 1); return [d*q + r + ' personnes prennent des cars de ' + d + ' places. Combien faut-il de cars ?', q + 1, d + ' × ' + q + ' = ' + d*q + ' : il reste ' + nb(r, 'personne') + ', donc ' + (q + 1) + ' cars.']; }],
      [function(){ var a = R(3, 9), t = R(12, 60); return ['La tour mesure ' + a*t + ' m. Elle est ' + a + ' fois plus haute que l\'église. Combien mesure l\'église, en mètres ?', t, 'L\'église est plus petite : ' + a*t + ' ÷ ' + a + ' = ' + t + ' m.']; },
       function(){ var n = pick([5, 8, 12]), a = R(11, 49)*5; return [n + ' stylos identiques coûtent ' + mEuro(a*n) + '. Combien coûte un stylo, en euros ?', dv(a, 2), mEuro(a*n) + ' ÷ ' + n + ' = ' + mEuro(a) + '.']; },
       function(){ var a = R(1250, 8900), b = R(230, 980); return ['Un camion vide pèse ' + dv(a, 3) + ' t. Chargé, il pèse ' + dv(a + b, 3) + ' t. Combien pèse son chargement, en kg ?', b, dv(a + b, 3) + ' t - ' + dv(a, 3) + ' t = ' + dv(b, 3) + ' t, soit ' + b + ' kg.']; }]])) });
  function mEuro(c){ var s = String(c); while(s.length < 3) s = '0' + s; return s.slice(0, -2) + (c % 100 ? ',' + s.slice(-2) : '') + ' €'; }
  m2('problemeDeux', 'calcul', 'Problèmes en étapes', { ce2:qProbleme(mListe('ce2b', [
      [function(){ var q = mQui(), a = R(75, 120), b = R(15, 40), c = R(10, 30); return [q.n + ' a ' + a + ' €. ' + q.Il + ' achète un jeu à ' + b + ' € et un livre à ' + c + ' €. Combien lui reste-t-il, en euros ?', a - b - c, b + ' + ' + c + ' = ' + (b + c) + ', puis ' + a + ' - ' + (b + c) + ' = ' + (a - b - c) + ' €.']; },
       function(){ var a = R(3, 6), b = R(4, 9), c = R(5, 20); return ['Il y a ' + a + ' boîtes de ' + b + ' crayons et ' + c + ' crayons dans un pot. Combien de crayons en tout ?', a*b + c, a + ' × ' + b + ' = ' + a*b + ', puis ' + a*b + ' + ' + c + ' = ' + (a*b + c) + '.']; }],
      [function(){ var a = R(3, 8), b = R(6, 9), c = R(5, 15); return ['J\'achète ' + a + ' cahiers à ' + b + ' € et une trousse à ' + c + ' €. Combien dois-je payer, en euros ?', a*b + c, a + ' × ' + b + ' = ' + a*b + ', puis ' + a*b + ' + ' + c + ' = ' + (a*b + c) + ' €.']; },
       function(){ var b = pick([4, 5, 6]), q = R(4, 8), c = R(6, 20); return ['On a ' + (b*q + c) + ' bonbons. On en garde ' + c + ' et on partage le reste entre ' + b + ' enfants. Combien chacun en reçoit-il ?', q, (b*q + c) + ' - ' + c + ' = ' + b*q + ', puis ' + b*q + ' ÷ ' + b + ' = ' + q + '.']; },
       function(){ var a = R(120, 320), b = R(60, 110), c = R(20, 50); return ['Un train part avec ' + a + ' voyageurs. ' + b + ' descendent, puis ' + c + ' montent. Combien sont-ils maintenant ?', a - b + c, a + ' - ' + b + ' = ' + (a - b) + ', puis ' + (a - b) + ' + ' + c + ' = ' + (a - b + c) + '.']; }],
      [function(){ var a = R(6, 9), b = R(12, 25), c = R(30, 60); return ['Un camion livre ' + a + ' caisses de ' + b + ' melons. On en vend ' + c + '. Combien de melons reste-t-il ?', a*b - c, a + ' × ' + b + ' = ' + a*b + ', puis ' + a*b + ' - ' + c + ' = ' + (a*b - c) + '.']; },
       function(){ var a = R(3, 6), b = R(5, 9), c = R(3, 6), d = R(5, 9); return ['Dans un jardin, il y a ' + a + ' rangées de ' + b + ' salades et ' + c + ' rangées de ' + d + ' choux. Combien de légumes en tout ?', a*b + c*d, a + ' × ' + b + ' = ' + a*b + ' et ' + c + ' × ' + d + ' = ' + c*d + '. ' + a*b + ' + ' + c*d + ' = ' + (a*b + c*d) + '.']; },
       function(){ var b = pick([2, 3, 4]), p = R(11, 30), n = b*p; return ['Un vélo coûte ' + (n + 50) + ' €. Papi donne 50 €, et ' + b + ' enfants partagent le reste. Combien paie chaque enfant, en euros ?', p, (n + 50) + ' - 50 = ' + n + ', puis ' + n + ' ÷ ' + b + ' = ' + p + ' €.']; }]])),
    cm1:qProbleme(mListe('cm1b', [
      [function(){ var a = R(3, 8), b = R(12, 35), c = R(15, 60); return ['Un club achète ' + a + ' maillots à ' + b + ' € et un filet à ' + c + ' €. Combien dépense-t-il, en euros ?', a*b + c, a + ' × ' + b + ' = ' + a*b + ', puis ' + a*b + ' + ' + c + ' = ' + (a*b + c) + ' €.']; },
       function(){ var b = pick([5, 6, 8]), q = R(12, 30), x = R(10, 40); return ['Une école a ' + (b*q - x) + ' livres et en achète ' + x + '. On les range sur ' + b + ' étagères, autant sur chacune. Combien de livres par étagère ?', q, (b*q - x) + ' + ' + x + ' = ' + b*q + ', puis ' + b*q + ' ÷ ' + b + ' = ' + q + '.']; }],
      [function(){ var a = R(2, 5), b = R(11, 48)*5, c = R(11, 38)*5, t = 5000; return ['J\'achète ' + a + ' pains à ' + mEuro(b) + ' et un gâteau à ' + mEuro(c*5) + '. Combien dois-je payer, en euros ?', dv(a*b + c*5, 2), a + ' × ' + mEuro(b) + ' = ' + mEuro(a*b) + ', puis + ' + mEuro(c*5) + ' = ' + mEuro(a*b + c*5) + '.']; },
       function(){ var j = R(5, 9), k = R(12, 35), t = j*k + R(20, 90); return ['Un livre a ' + t + ' pages. Je lis ' + k + ' pages par jour pendant ' + j + ' jours. Combien de pages me reste-t-il ?', t - j*k, j + ' × ' + k + ' = ' + j*k + ', puis ' + t + ' - ' + j*k + ' = ' + (t - j*k) + '.']; },
       function(){ var a = R(3, 6), n = R(8, 30); return ['Léo a ' + n + ' cartes. Inès en a ' + a + ' fois plus. Combien en ont-ils à eux deux ?', n*(a + 1), 'Inès : ' + a + ' × ' + n + ' = ' + a*n + '. Ensemble : ' + n + ' + ' + a*n + ' = ' + n*(a + 1) + '.']; }],
      [function(){ var a = R(12, 28), b = R(6, 12), c = R(20, 30), d = R(3, 9); return ['Au spectacle, il y a ' + a + ' adultes qui paient ' + b + ' € et ' + c + ' enfants qui paient ' + d + ' €. Quelle est la recette, en euros ?', a*b + c*d, a + ' × ' + b + ' = ' + a*b + ' et ' + c + ' × ' + d + ' = ' + c*d + '. En tout : ' + (a*b + c*d) + ' €.']; },
       function(){ var p = R(3, 9), n = R(4, 9), b = pick([50, 100]); while(p*n >= b) n--; return ['Je paie ' + n + ' places à ' + p + ' € avec un billet de ' + b + ' €. Combien me rend-on, en euros ?', b - n*p, n + ' × ' + p + ' = ' + n*p + ', puis ' + b + ' - ' + n*p + ' = ' + (b - n*p) + ' €.']; },
       function(){ var d = pick([4, 6, 8]), q = R(21, 60), m = R(3, 9); return ['Un confiseur a ' + d*q + ' caramels. Il fait des sachets de ' + d + ', vendus ' + m + ' € chacun. Combien gagne-t-il s\'il les vend tous, en euros ?', q*m, d*q + ' ÷ ' + d + ' = ' + q + ' sachets, puis ' + q + ' × ' + m + ' = ' + q*m + ' €.']; }]])),
    cm2:qProbleme(mListe('cm2b', [
      [function(){ var a = R(12, 28), b = R(125, 360), c = R(300, 900); return ['Une usine fabrique ' + b + ' vélos par jour pendant ' + a + ' jours. Elle en vend ' + c + '. Combien en reste-t-il ?', a*b - c, a + ' × ' + b + ' = ' + a*b + ', puis ' + a*b + ' - ' + c + ' = ' + (a*b - c) + '.']; },
       function(){ var a = R(3, 8), b = R(25, 95)*5, c = R(21, 60)*5; return ['J\'achète ' + a + ' cahiers à ' + mEuro(b) + ' et un stylo à ' + mEuro(c) + '. Combien dois-je payer, en euros ?', dv(a*b + c, 2), a + ' × ' + mEuro(b) + ' = ' + mEuro(a*b) + ', puis + ' + mEuro(c) + ' = ' + mEuro(a*b + c) + '.']; }],
      [function(){ var n = pick([4, 5, 6, 8]), q = R(120, 480), x = R(5, 20)*100; return [n + ' amis louent un gîte à ' + mEuro(n*q) + ' et paient chacun ' + mEuro(x) + ' de repas. Combien dépense chacun en tout, en euros ?', dv(q + x, 2), mEuro(n*q) + ' ÷ ' + n + ' = ' + mEuro(q) + ', puis + ' + mEuro(x) + ' = ' + mEuro(q + x) + '.']; },
       function(){ var p = pick([2, 3, 4]), d = p + 1, t = R(4, 20)*d; return ['Une classe de ' + t + ' élèves : les ' + p + '/' + d + ' mangent à la cantine. Combien d\'élèves n\'y mangent pas ?', t/d, 'À la cantine : ' + t + ' ÷ ' + d + ' × ' + p + ' = ' + t/d*p + '. Les autres : ' + t + ' - ' + t/d*p + ' = ' + t/d + '.']; },
       function(){ var a = R(2, 6), v = R(60, 110), b = R(20, 95); return ['Une voiture roule ' + a + ' h et fait ' + v + ' km chaque heure. Il lui reste ' + b + ' km. Quelle est la longueur du trajet, en km ?', a*v + b, a + ' × ' + v + ' = ' + a*v + ', puis ' + a*v + ' + ' + b + ' = ' + (a*v + b) + ' km.']; }],
      [function(){ var b = R(2, 6), x = R(12, 60), t = (b + 1)*x; return ['Deux frères ont ' + t + ' € à eux deux. L\'aîné a ' + b + ' fois plus que le petit. Combien a le petit, en euros ?', x, 'Le petit a 1 part, l\'aîné ' + b + ' : ' + (b + 1) + ' parts en tout. ' + t + ' ÷ ' + (b + 1) + ' = ' + x + ' €.']; },
       function(){ var x = R(20, 90), d = R(5, 30); return ['À elles deux, Nina et Lou ont ' + (2*x + d) + ' perles. Lou en a ' + d + ' de plus que Nina. Combien Nina en a-t-elle ?', x, (2*x + d) + ' - ' + d + ' = ' + 2*x + ', puis ' + 2*x + ' ÷ 2 = ' + x + '.']; },
       function(){ var L = R(8, 25), l = R(4, 7), p = R(6, 15); return ['On clôture un jardin rectangulaire de ' + L + ' m sur ' + l + ' m. Un mètre de clôture coûte ' + p + ' €. Combien coûte la clôture, en euros ?', 2*(L + l)*p, 'Périmètre : 2 × (' + L + ' + ' + l + ') = ' + 2*(L + l) + ' m. ' + 2*(L + l) + ' × ' + p + ' = ' + 2*(L + l)*p + ' €.']; }]])) });
  m2('foisPlus', 'calcul', 'Fois plus, fois moins', parClasse(function(cl, lv){
    var k = randInt(2, [3, 5, 9][lv]), n = randInt(3, cl === 'ce2' ? [10, 12, 15][lv] : [25, 60, 150][lv]), a = pick(C_ENFANTS), b; do { b = pick(C_ENFANTS); } while(b === a); var o = pick([['billes', 'de billes'], ['images', 'd\'images'], ['cartes', 'de cartes'], ['euros', 'd\'euros']]), t = lv ? randInt(0, 2) : 0;
    if(t === 0) return qEcrire(a[0] + ' a ' + n + ' ' + o[0] + '. ' + b[0] + ' en a ' + k + ' fois plus. Combien ' + o[1] + ' a ' + b[0] + ' ?', n*k, k + ' fois ' + n + ' : ' + k + ' × ' + n + ' = ' + n*k + '.');
    if(t === 1) return qEcrire(a[0] + ' a ' + n*k + ' ' + o[0] + '. ' + b[0] + ' en a ' + k + ' fois moins. Combien ' + o[1] + ' a ' + b[0] + ' ?', n, k + ' fois moins : ' + n*k + ' ÷ ' + k + ' = ' + n + '.');
    return qEcrire(a[0] + ' a ' + n*k + ' ' + o[0] + '. C\'est ' + k + ' fois plus qu' + (/^[AEIOUÉ]/.test(b[0]) ? '\'' : 'e ') + b[0] + '. Combien ' + o[1] + ' a ' + b[0] + ' ?', n, b[0] + ' en a moins : ' + n*k + ' ÷ ' + k + ' = ' + n + '.');
  }));
  m2('combiner', 'logique', 'Combien de façons ?', parClasse(function(cl, lv){
    var s = pick([['tee-shirt', 'tee-shirts', 'short', 'shorts', 'Une tenue, c\'est', 'un', 'un', 'tenues'], ['entrée', 'entrées', 'dessert', 'desserts', 'Un menu, c\'est', 'une', 'un', 'menus'], ['cornet', 'cornets', 'parfum', 'parfums', 'Une glace, c\'est', 'un', 'un', 'glaces'], ['chapeau', 'chapeaux', 'écharpe', 'écharpes', 'Un déguisement, c\'est', 'un', 'une', 'déguisements']]), a = randInt(2, [3, 4, 6][lv]), b = randInt(2, [3, 5, 7][lv]), c = randInt(2, 3);
    if(cl !== 'ce2' && lv === 2) return qEcrire('Un menu, c\'est une entrée, un plat et un dessert. Il y a ' + a + ' entrées, ' + b + ' plats et ' + c + ' desserts. Combien de menus différents ?', a*b*c, 'Pour chaque entrée, ' + b + ' plats ; pour chaque plat, ' + c + ' desserts : ' + a + ' × ' + b + ' × ' + c + ' = ' + a*b*c + '.');
    return qEcrire(s[4] + ' ' + s[5] + ' ' + s[0] + ' et ' + s[6] + ' ' + s[2] + '. Il y a ' + a + ' ' + s[1] + ' et ' + b + ' ' + s[3] + '. Combien de ' + s[7] + ' différent' + (/^(tenues|glaces)$/.test(s[7]) ? 'e' : '') + 's peut-on faire ?', a*b, 'Avec chaque ' + s[0] + ', ' + b + ' choix : ' + a + ' × ' + b + ' = ' + a*b + '.');
  }));
  m2('proportion', 'calcul', 'Proportionnalité', { cm1:mProportion, cm2:mProportion, ce2:function(lv){ var p = randInt(2, 9), a = randInt(2, lv ? 9 : 5), o = pick(['cahiers', 'stylos', 'gâteaux', 'ballons']); return lv < 2 ? qEcrire('Un lot de ' + p + ' ' + o + ' coûte 1 €. Combien ' + deMot(o) + ' peut-on avoir pour ' + a + ' € ?', a*p, a + ' lots de ' + p + ' : ' + a + ' × ' + p + ' = ' + a*p + '.') : qEcrire('2 lots contiennent ' + 2*p + ' ' + o + '. Combien ' + deMot(o) + ' y a-t-il dans 4 lots ?', 4*p, '4 lots, c\'est le double de 2 lots : 2 × ' + 2*p + ' = ' + 4*p + '.'); } });
  function mProportion(lv){
    var o = pick([['kg de pommes', 'kg de pommes'], ['baguettes', 'baguettes'], ['mètres de tissu', 'mètres de tissu'], ['places de manège', 'places de manège']]), u = randInt(2, lv ? 9 : 6), a = pick([2, 3, 4, 5]), k = randInt(2, 4), b;
    if(lv === 0) return qEcrire(a + ' ' + o[0] + ' coûtent ' + a*u + ' €. Combien coûtent ' + a*k + ' ' + o[1] + ', en euros ?', a*u*k, a*k + ', c\'est ' + k + ' fois ' + a + ' : ' + k + ' × ' + a*u + ' = ' + a*u*k + ' €.');
    do { b = randInt(2, 11); } while(b % a === 0);
    if(lv === 1) return qEcrire(a + ' ' + o[0] + ' coûtent ' + a*u + ' €. Combien coûtent ' + b + ' ' + o[1] + ', en euros ?', b*u, 'Pour 1 : ' + a*u + ' ÷ ' + a + ' = ' + u + ' €. Pour ' + b + ' : ' + b + ' × ' + u + ' = ' + b*u + ' €.');
    var n = pick([4, 6]), g = pick([['g de farine', 50], ['g de sucre', 30], ['cL de lait', 10], ['g de chocolat', 25]]), m = pick([n/2, n*2, n*1.5, n*3]); return qEcrire('Pour ' + n + ' personnes, il faut ' + n*g[1] + ' ' + g[0] + '. Combien en faut-il pour ' + m + ' personnes ?', m*g[1], 'Pour 1 personne : ' + n*g[1] + ' ÷ ' + n + ' = ' + g[1] + '. Pour ' + m + ' : ' + m + ' × ' + g[1] + ' = ' + m*g[1] + '.');
  }
  m2('plusAvantageux', 'logique', 'Assez d\'argent ?', parClasse(function(cl, lv){
    var n = randInt(3, [5, 7, 9][lv]), p = cl === 'ce2' ? randInt(3, 12) : randInt(105, 890), k = cl === 'ce2' ? 1 : 100, t = n*p/k, a = Math.max(2, rnd() < 0.5 ? Math.ceil(t/5)*5 : Math.floor(t/5)*5), ok = a >= t, px = k === 1 ? p + ' €' : mEuro(p);
    return qChoisir('J\'ai ' + a + ' €. Est-ce que je peux acheter ' + n + ' livres à ' + px + ' chacun ?', ok ? 'Oui' : 'Non', [], n + ' × ' + px + ' = ' + (k === 1 ? n*p + ' €' : mEuro(n*p)) + '. ' + (ok ? 'C\'est assez.' : 'Il n\'y a pas assez.'), { choix:['Oui', 'Non'] });
  }));
  m2('prixRendre', 'calcul', 'Rendre la monnaie', parClasse(function(cl, lv){
    var b = pick([[5, 10], [10, 20], [20, 50]][lv])*100, c = lv ? randInt(1, b/5 - 1)*5 : randInt(1, b/50 - 1)*50; if(cl !== 'ce2' && lv === 2) c = randInt(101, b - 1);
    if(cl === 'ce2' && lv < 2) c = randInt(1, b/50 - 1)*50;
    return qVirgule('Un article coûte ' + mEuro(c) + '. Je donne un billet de ' + b/100 + ' €. Combien me rend-on, en euros ?', dv(b - c, 2), mEuro(c) + ' + ' + mEuro(b - c) + ' = ' + b/100 + ' €.');
  }));

  // ---- Lire des données ----
  contenuPlus('tableau', { ce2:mTableau(60, true), ce2Niveaux:[1, 2], cm1:mTableau(250, true), cm1Niveaux:[1, 2], cm2:mTableau(990, true), cm2Niveaux:[1, 2] });
  contenuPlus('diagramme', { ce2:mBarres(18, true), ce2Niveaux:[1, 2], cm1:mBarres(20, true), cm1Niveaux:[1, 2] });
  m2('courbe', 'calcul', 'Lire une courbe', { cm1:mCourbe, cm2:mCourbe });
  function mCourbe(lv){
    var s = pick([['Température (°C)', ['8 h', '10 h', '12 h', '14 h', '16 h'], 'à', '°C', 'Quelle température fait-il'], ['Visiteurs du musée', ['mars', 'avril', 'mai', 'juin', 'août'], 'en', '', 'Combien y a-t-il de visiteurs']]), v, i, g = 0;
    do { v = s[1].map(function(){ return randInt(1, 6)*(lv ? 2 : 5) + (lv === 2 ? randInt(0, 1) : 0); }); } while((unique(v).length < 5) && ++g < 400);
    var mx = Math.max.apply(null, v), mn = Math.min.apply(null, v), pas = lv ? 2 : 5, fig = { figure:{ type:'courbe', d:{ titre:s[0], noms:s[1], v:v, pas:pas, max:Math.ceil(mx/pas)*pas } } }; i = randInt(0, 4);
    var qd = function(n){ return s[2] + ' ' + n; };
    if(rnd() < 0.4) return qEcrire(s[4] + ' ' + qd(s[1][i]) + ' ?', v[i], 'On part de « ' + s[1][i] + ' », on monte jusqu\'à la courbe, puis on lit à gauche : ' + v[i] + '.', fig);
    if(lv && rnd() < 0.5) return qEcrire('Quel est l\'écart entre la valeur la plus haute et la plus basse ?', mx - mn, mx + ' - ' + mn + ' = ' + (mx - mn) + '.', fig);
    var h = rnd() < 0.5, k = v.indexOf(h ? mx : mn); return qChoisir('À quel moment la courbe est-elle la plus ' + (h ? 'haute' : 'basse') + ' ?', qd(s[1][k]), s[1].map(qd).filter(function(x, j){ return j !== k; }), 'Le point le plus ' + (h ? 'haut' : 'bas') + ' est ' + qd(s[1][k]) + ' : ' + v[k] + '.', fig);
  }
  m2('hasard', 'logique', 'Le hasard', { ce2:function(){ return mHasardMots(0); }, ce2Niveaux:[0], cm1:mHasard, cm2:function(lv){
      var n = [[4, 5, 6], [6, 8, 10], [10, 12, 20]][lv], t = pick(n), a = randInt(1, t - 1), c = pick([['rouges', 'rouge'], ['bleues', 'bleue'], ['vertes', 'verte']]);
      return qChoisir('Un sac contient ' + t + ' billes, dont ' + nb(a, c[1], c[0]) + '. On en tire une sans regarder. Combien de chances a-t-on de tirer une bille ' + c[1] + ' ?', a + ' sur ' + t, [(t - a === a ? a + 1 : t - a) + ' sur ' + t, '1 sur ' + (t === a + 1 ? t + 1 : t - a + 1), a + ' sur ' + (t + a), '1 sur ' + a], a + (a > 1 ? ' billes ' + c[0] : ' bille ' + c[1]) + ' parmi ' + t + ' : ' + nb(a, 'chance') + ' sur ' + t + '.');
    } });
  var M_HASARD = [["On lance un dé ordinaire. Obtenir 7, c'est…", 'impossible', 'Un dé va de 1 à 6.'], ["On lance un dé ordinaire. Obtenir un nombre plus petit que 10, c'est…", 'certain', 'Tous les nombres du dé, de 1 à 6, sont plus petits que 10.'], ["On lance un dé ordinaire. Obtenir 6, c'est…", 'possible', 'Le 6 est sur le dé, mais on peut obtenir autre chose.'], ["On tire une bille dans un sac qui n'a que des billes rouges. Tirer une bille rouge, c'est…", 'certain', 'Toutes les billes sont rouges.'], ["On tire une bille dans un sac qui n'a que des billes rouges. Tirer une bille bleue, c'est…", 'impossible', "Il n'y a pas de bille bleue."], ["On lance une pièce. Obtenir pile, c'est…", 'possible', 'Pile ou face : les deux peuvent arriver.'], ["Après lundi, le jour suivant est mardi. C'est…", 'certain', 'Mardi vient toujours après lundi.'], ["Un sac a des billes rouges et vertes. Tirer une bille verte, c'est…", 'possible', 'Il y a des vertes, mais aussi des rouges.'], ["On lance deux dés ordinaires et on ajoute. Obtenir 1, c'est…", 'impossible', 'Le plus petit total est 1 + 1 = 2.']];
  function mHasardMots(lv){ var x = pickFresh('hasard' + lv, M_HASARD); return qChoisir(x[0], x[1], [], x[2], { choix:['impossible', 'possible', 'certain'] }); }
  function mHasard(lv){
    if(!lv) return mHasardMots(1);
    var t = pick([4, 6, 8, 10]), a = lv === 1 ? pick([1, t/2, t - 1]) : randInt(1, t - 1), b = t - a;
    if(lv === 1) return qChoisir('Un sac contient ' + nb(a, 'bille rouge', 'billes rouges') + ' et ' + nb(b, 'bille bleue', 'billes bleues') + '. Tirer une rouge, c\'est…', a === b ? 'une chance sur deux' : a < b ? 'peu probable' : 'très probable', [], a === b ? 'Autant de rouges que de bleues.' : a < b ? 'Il y a beaucoup plus de bleues que de rouges.' : 'Il y a beaucoup plus de rouges que de bleues.', { choix:['peu probable', 'une chance sur deux', 'très probable'] });
    var c, d, e;   // on ne compare que des sacs où tout se voit : autant de rouges, ou autant de bleues
    if(rnd() < 0.5){ c = a; do { d = randInt(1, 9); } while(d === b); e = b < d; } else { d = b; do { c = randInt(1, 9); } while(c === a); e = a > c; }
    return qChoisir('Sac A : ' + nb(a, 'rouge') + ' et ' + nb(b, 'bleue') + '. Sac B : ' + nb(c, 'rouge') + ' et ' + nb(d, 'bleue') + '. Dans quel sac a-t-on le plus de chances de tirer une rouge ?', e ? 'le sac A' : 'le sac B', [], c === a ? 'Autant de rouges dans les deux sacs, mais moins de bleues dans le sac ' + (e ? 'A' : 'B') + '.' : 'Autant de bleues dans les deux sacs, mais plus de rouges dans le sac ' + (e ? 'A' : 'B') + '.', { choix:['le sac A', 'le sac B'] });
  }

  // ---- Grandeurs et mesures ----
  // [petite unité, grande unité, combien de petites dans une grande]
  var M_UNITES = { ce2:[[['mm', 'cm', 10], ['cm', 'dm', 10], ['cm', 'm', 100], ['cL', 'L', 100]], [['dm', 'm', 10], ['m', 'km', 1000], ['g', 'kg', 1000], ['cL', 'dL', 10], ['dL', 'L', 10]], [['mm', 'm', 1000], ['kg', 't', 1000], ['mm', 'dm', 100], ['m', 'km', 1000], ['g', 'kg', 1000]]],
    cm1:[[['mm', 'cm', 10], ['cm', 'm', 100], ['m', 'km', 1000], ['g', 'kg', 1000], ['cL', 'L', 100]], [['mL', 'L', 1000], ['mg', 'g', 1000], ['kg', 't', 1000], ['mL', 'cL', 10], ['L', 'hL', 100]], [['mm', 'm', 1000], ['mL', 'dL', 100], ['g', 'kg', 1000], ['m', 'km', 1000]]] };
  M_UNITES.cm2 = [M_UNITES.cm1[1], [['cm', 'm', 100], ['mm', 'cm', 10], ['cL', 'L', 100], ['dm', 'm', 10]], [['m', 'km', 1000], ['g', 'kg', 1000], ['kg', 't', 1000], ['mL', 'L', 1000], ['cm', 'm', 100]]];
  contenuPlus('convertir', parClasse(function(cl, lv){
    var u = pick(M_UNITES[cl][lv]), k = u[2], n = randInt(2, 9), e = '1 ' + u[1] + ' = ' + k + ' ' + u[0], dec = cl === 'cm2' ? lv > 0 : cl === 'cm1' && lv === 2, p = { 10:1, 100:2, 1000:3 }[k];
    if(dec){ var v = cl === 'cm1' ? randInt(11, 99)*k/10 : randInt(1, 9)*k + randInt(1, k - 1); if(cl === 'cm1' && v % k === 0) v += k/10 === 1 ? 1 : k/10*5; var t = dv(v, p); return rnd() < 0.5 ? qEcrire(t + ' ' + u[1] + ' = ? ' + u[0], v, e + ' : on multiplie par ' + k + '. ' + t + ' ' + u[1] + ' = ' + v + ' ' + u[0] + '.') : qVirgule(v + ' ' + u[0] + ' = ? ' + u[1], t, e + ' : on divise par ' + k + '. ' + v + ' ' + u[0] + ' = ' + t + ' ' + u[1] + '.'); }
    if(lv === 2 || (cl !== 'ce2' && rnd() < 0.3)){ var r = randInt(1, k - 1); if(k === 1000) r = randInt(1, 19)*50; return qEcrire(n + ' ' + u[1] + ' ' + r + ' ' + u[0] + ' = ? ' + u[0], n*k + r, n + ' ' + u[1] + ' = ' + n*k + ' ' + u[0] + ', et ' + n*k + ' + ' + r + ' = ' + (n*k + r) + '.'); }
    if(cl !== 'ce2') n = randInt(2, 40);
    return rnd() < 0.5 ? qEcrire(n + ' ' + u[1] + ' = ? ' + u[0], n*k, e + ', donc ' + n + ' ' + u[1] + ' = ' + n*k + ' ' + u[0] + '.') : qEcrire(n*k + ' ' + u[0] + ' = ? ' + u[1], n, e + ', donc ' + n*k + ' ' + u[0] + ' = ' + n + ' ' + u[1] + '.');
  }));
  m2('uniteChoix', 'mesures', 'Choisir la bonne unité', { ce2:cBanque('unitece2', [
      "Un stylo mesure environ 14… | cm | m | km | g # Un stylo tient dans la main : on compte en centimètres.", "Une fourmi mesure environ 5… | mm | cm | m | kg # Une fourmi est toute petite : en millimètres.", "Une porte mesure environ 2… | m | cm | km | L # Une porte est un peu plus haute qu'un adulte.", "Un éléphant pèse environ 5… | t | kg | g | m # 5 tonnes, c'est 5000 kg.", "Un melon pèse environ 1… | kg | g | t | L # Un melon pèse à peu près comme une brique de lait.",
      "Un œuf pèse environ 60… | g | kg | t | cL # Un œuf est léger : en grammes.", "Entre deux villes, il y a environ 50… | km | m | cm | kg # Les longues distances se comptent en kilomètres.", "Un seau contient environ 10… | L | cL | g | km # Un seau, c'est à peu près dix bouteilles.", "Un verre contient environ 20… | cL | L | kg | cm # Cinq verres remplissent une bouteille d'un litre.", "Une fourchette pèse environ 40… | g | kg | t | mm # Une fourchette est légère.", "Un camion mesure environ 12… | m | cm | km | kg # Un camion est aussi long que trois voitures."]),
    cm1:cBanque('unitecm1', [
      "Une baignoire contient environ 150… | L | mL | cL | kg # Une baignoire, c'est une quinzaine de seaux.", "Une cuillère à soupe contient environ 15… | mL | L | cL | g # Une cuillère contient très peu de liquide.", "Une voiture pèse environ 1… | t | kg | g | L # 1 tonne = 1000 kg.", "Une plume pèse environ 20… | mg | kg | t | g # Une plume pèse bien moins d'un gramme.", "Une feuille de cahier est large d'environ 2… | dm | m | mm | km # 2 dm = 20 cm.",
      "Le mont Blanc est haut d'environ 4800… | m | km | cm | dm # 4800 m, c'est presque 5 km.", "Une canette contient 33… | cL | L | mL | hL # Trois canettes font presque 1 litre.", "Un grain de riz pèse environ 20… | mg | g | kg | cL # Il en faut cinquante pour faire 1 gramme.", "Une règle d'écolier mesure 30… | cm | mm | m | dm # 30 cm, c'est 3 dm.", "Une baleine bleue pèse environ 150… | t | kg | g | hL # C'est l'animal le plus lourd : 150000 kg."]),
    cm2:cBanque('unitecm2', [
      "L'aire d'une salle de classe est d'environ 60… | m² | cm² | m | dm² # Une aire se mesure en mètres carrés : des carrés de 1 m de côté.", "L'aire d'un timbre est d'environ 5… | cm² | m² | cm | dm² # Un timbre est à peine plus grand que deux ongles.", "L'aire d'une feuille de papier est d'environ 6… | dm² | cm² | m² | dm # Une feuille fait à peu près 2 dm sur 3 dm.", "Le tour d'un stade mesure 400… | m | m² | km | cm # Un tour est une longueur, pas une aire.", "Une piscine olympique contient environ 25000… | hL | mL | cL | kg # 1 hL = 100 L : cela fait 2500000 L.",
      "Un cachet de médicament contient environ 500… | mg | g | kg | L # 500 mg, c'est un demi-gramme.", "L'aire d'un terrain de football est d'environ 7000… | m² | cm² | m | km # À peu près 100 m sur 70 m.", "Un coureur met environ 10… pour courir 100 m. | s | min | h | m # Les meilleurs mettent un peu moins de 10 secondes.", "Un flacon de gouttes contient environ 10… | mL | L | hL | g # C'est deux cuillères à café.", "L'épaisseur d'une pièce de monnaie est d'environ 2… | mm | cm | dm | mm² # Elle est très fine."]) });
  function qCotee(q, r, e, pts, noms, droits, v){ return (v ? qVirgule : qEcrire)(q, r, e, { figure:{ type:'cotee', d:{ pts:pts, noms:noms, droits:droits || [] } } }); }
  var M_RECT = [[5, 22], [95, 22], [95, 78], [5, 78]], M_CARRE = [[15, 15], [85, 15], [85, 85], [15, 85]];
  m2('perimetreCalcul', 'mesures', 'Calculer un périmètre', parClasse(function(cl, lv){
    var L, l, u = cl === 'ce2' ? 'cm' : pick(['cm', 'm']), k = cl === 'cm2' && lv ? 1 : 0, c;
    if(lv === 0 && rnd() < 0.5){ c = randInt(3, cl === 'ce2' ? 12 : 45); return qCotee('Quel est le périmètre de ce carré, en ' + u + ' ?', 4*c, '4 côtés de ' + c + ' ' + u + ' : 4 × ' + c + ' = ' + 4*c + ' ' + u + '.', M_CARRE, [c + ' ' + u, '', '', ''], [0, 1, 2, 3]); }
    if(lv < 2){ l = randInt(2, cl === 'ce2' ? 9 : 40); L = l + randInt(1, cl === 'ce2' ? 12 : 40); return qCotee('Quel est le périmètre de ce rectangle, en ' + u + ' ?', dv(2*(L + l), k), '2 × (' + dv(L, k) + ' + ' + dv(l, k) + ') = 2 × ' + dv(L + l, k) + ' = ' + dv(2*(L + l), k) + ' ' + u + '.', M_RECT, [dv(L, k) + ' ' + u, dv(l, k) + ' ' + u, '', ''], [0, 1, 2, 3], k); }
    if(rnd() < 0.5){ c = randInt(4, cl === 'ce2' ? 15 : 60); return qEcrire('Le périmètre d\'un carré est ' + 4*c + ' ' + u + '. Combien mesure un côté, en ' + u + ' ?', c, '4 côtés égaux : ' + 4*c + ' ÷ 4 = ' + c + ' ' + u + '.'); }
    // forme en L : deux côtés à retrouver (sauf au CE2, où tout est écrit)
    var a = randInt(6, 14), b = randInt(5, 12), x = randInt(2, a - 2), y = randInt(2, b - 2), t = cl === 'ce2';
    return qCotee('Quel est le périmètre de cette figure, en ' + u + ' ?', 2*(a + b), (t ? '' : 'Les côtés sans mesure : ' + a + ' - ' + x + ' = ' + (a - x) + ' et ' + b + ' - ' + y + ' = ' + (b - y) + '. ') + 'On fait tout le tour : ' + [a, b, x, y, a - x, b - y].join(' + ') + ' = ' + 2*(a + b) + ' ' + u + '.', [[8, 10], [55, 10], [55, 48], [92, 48], [92, 90], [8, 90]], [x + ' ' + u, t ? y + ' ' + u : y + ' ' + u, t ? (a - x) + ' ' + u : '', t ? (b - y) + ' ' + u : '', a + ' ' + u, b + ' ' + u], []);
  }));
  m2('aire', 'mesures', 'Aire', { ce2:function(lv){ return mAireCarreaux(lv, false); }, ce2Niveaux:[0, 1], cm1:function(lv){ return lv === 2 ? mAireCompare() : mAireCarreaux(lv + 1, true); },
    cm2:function(lv){
      var u = pick(['cm', 'm', 'dm']), L, l, c; if(lv === 0){ l = randInt(2, 9); L = l + randInt(1, 6); } else { l = randInt(4, 12); L = randInt(13, 30); }
      if(lv < 2 && rnd() < 0.35){ c = randInt(2, lv ? 20 : 10); return qCotee('Quelle est l\'aire de ce carré, en ' + u + '² ?', c*c, 'côté × côté : ' + c + ' × ' + c + ' = ' + c*c + ' ' + u + '².', M_CARRE, [c + ' ' + u, '', '', ''], [0, 1, 2, 3]); }
      if(lv < 2) return qCotee('Quelle est l\'aire de ce rectangle, en ' + u + '² ?', L*l, 'longueur × largeur : ' + L + ' × ' + l + ' = ' + L*l + ' ' + u + '².', M_RECT, [L + ' ' + u, l + ' ' + u, '', ''], [0, 1, 2, 3]);
      var k = rnd(); if(k < 0.35) return qEcrire('Un rectangle a une aire de ' + L*l + ' m² et une largeur de ' + l + ' m. Quelle est sa longueur, en m ?', L, '? × ' + l + ' = ' + L*l + ' : la longueur est ' + L + ' m.');
      if(k < 0.65){ var n = randInt(2, 30), v = pick([['m²', 'dm²'], ['dm²', 'cm²']]); return qEcrire(n + ' ' + v[0] + ' = ? ' + v[1], n*100, 'Dans 1 ' + v[0] + ', il y a 10 rangées de 10, donc 100 ' + v[1] + '. ' + n + ' ' + v[0] + ' = ' + n*100 + ' ' + v[1] + '.'); }
      var a = randInt(6, 12), b = randInt(6, 12), x = randInt(2, a - 2), y = randInt(2, b - 2);
      return qCotee('Quelle est l\'aire de cette figure, en cm² ?', x*y + a*(b - y), 'On coupe en deux rectangles : ' + x + ' × ' + y + ' = ' + x*y + ' et ' + a + ' × ' + (b - y) + ' = ' + a*(b - y) + '. En tout : ' + (x*y + a*(b - y)) + ' cm².', [[8, 10], [55, 10], [55, 48], [92, 48], [92, 90], [8, 90]], [x + ' cm', y + ' cm', '', (b - y) + ' cm', a + ' cm', ''], []);
    } });
  function mTache(R, C, n){   // n carreaux qui se touchent
    var g = [], i, c = [[randInt(0, R - 1), randInt(0, C - 1)]]; for(i=0;i<R;i++) g.push(Array.apply(null, Array(C)).map(function(){ return 0; })); g[c[0][0]][c[0][1]] = 1;
    while(c.length < n){ var p = pick(c), d = pick([[0, 1], [1, 0], [0, -1], [-1, 0]]), a = p[0] + d[0], b = p[1] + d[1]; if(a >= 0 && b >= 0 && a < R && b < C && !g[a][b]){ g[a][b] = 1; c.push([a, b]); } } return g;
  }
  function mTour(g){ var n = 0; g.forEach(function(r, i){ r.forEach(function(v, j){ if(v) [[0, 1], [1, 0], [0, -1], [-1, 0]].forEach(function(d){ if(!(g[i + d[0]] || [])[j + d[1]]) n++; }); }); }); return n; }
  function mAireCarreaux(lv, tour){
    var n = randInt([4, 8, 11][lv], [8, 13, 18][lv]), g = mTache(5, 7, n), t = mTour(g), f = { figure:{ type:'carreaux', d:{ g:g } } };
    if(tour && rnd() < 0.4) return qEcrire('Un côté de carreau mesure 1 cm. Quel est le périmètre de la figure coloriée, en cm ?', t, 'On fait le tour de la figure en comptant les côtés : ' + t + ' cm.', f);
    return qEcrire(tour ? 'Un carreau a une aire de 1 cm². Quelle est l\'aire de la figure coloriée, en cm² ?' : 'Combien de carreaux recouvre la figure coloriée ?', n, 'On compte les carreaux ligne par ligne : ' + g.map(function(r){ return r.reduce(function(a, b){ return a + b; }, 0); }).filter(Boolean).join(' + ') + ' = ' + n + '.', f);
  }
  function mAireCompare(){ var L = randInt(4, 9), l = randInt(2, 6); return qEcrire('Un rectangle est formé de ' + l + ' lignes de ' + L + ' carreaux de 1 cm². Quelle est son aire, en cm² ?', L*l, l + ' × ' + L + ' = ' + L*l + ' carreaux, donc ' + L*l + ' cm².'); }
  function hhmm(m){ var h = Math.floor(m/60) % 24, r = m % 60; return h + ' h' + (r ? ' ' + (r < 10 ? '0' : '') + r : ''); }
  m2('dureeCalcul', 'temps', 'Calculer une durée', parClasse(function(cl, lv){
    var d = randInt(8*12, 17*12)*5, n = cl === 'ce2' ? [randInt(1, 11)*5, randInt(3, 11)*5, randInt(13, 30)*5][lv] : [randInt(3, 11)*5, randInt(13, 35)*5, randInt(65, 290)][lv], f, g = 0;
    while(lv === 0 && Math.floor(d/60) !== Math.floor((d + n)/60) && g++ < 100) d = randInt(8*12, 17*12)*5; if(cl !== 'ce2' && lv === 2) d += randInt(1, 4); f = d + n; if(f >= 24*60){ d -= 180; f -= 180; }
    var dt = n < 60 ? n + ' min' : Math.floor(n/60) + ' h' + (n % 60 ? ' ' + n % 60 + ' min' : ''), q = pick(['film', 'match', 'spectacle', 'trajet']), k = lv === 2 ? randInt(0, 2) : randInt(0, 1), h = Math.ceil((d + 1)/60)*60, e = f > h ? 'De ' + hhmm(d) + ' à ' + hhmm(h) + ' : ' + (h - d) + ' min. De ' + hhmm(h) + ' à ' + hhmm(f) + ' : ' + (f - h >= 60 ? Math.floor((f - h)/60) + ' h ' + ((f - h) % 60 ? (f - h) % 60 + ' min' : '') : (f - h) + ' min').trim() + '. En tout : ' + dt + '.' : f - d + ' minutes de ' + hhmm(d) + ' à ' + hhmm(f) + '.';
    function faux(x, t){ return [x + 60, x - 60, x + 10, x - 10, x + 5].filter(function(y){ return y > 0 && y < 1440; }).map(t); }
    function dur(x){ return x < 60 ? x + ' min' : Math.floor(x/60) + ' h' + (x % 60 ? ' ' + x % 60 + ' min' : ''); }
    if(k === 0) return n < 60 ? qEcrire('Un ' + q + ' commence à ' + hhmm(d) + ' et finit à ' + hhmm(f) + '. Combien de minutes dure-t-il ?', n, e) : qChoisir('Un ' + q + ' commence à ' + hhmm(d) + ' et finit à ' + hhmm(f) + '. Combien de temps dure-t-il ?', dt, faux(n, dur), e);
    if(k === 1) return qChoisir('Un ' + q + ' commence à ' + hhmm(d) + ' et dure ' + dt + '. À quelle heure finit-il ?', hhmm(f), faux(f, hhmm), e);
    return qChoisir('Un ' + q + ' de ' + dt + ' finit à ' + hhmm(f) + '. À quelle heure a-t-il commencé ?', hhmm(d), faux(d, hhmm), e);
  }));
  m2('dureeConvertir', 'temps', 'Convertir une durée', parClasse(function(cl, lv){
    var n = randInt(2, lv ? 9 : 5), r = randInt(1, 11)*5, k = pick(cl === 'ce2' ? [['hm'], ['hm', 'js'], ['hmr', 'sj']][lv] : [['hm', 'ms'], ['hmr', 'msr'], ['mh', 'sm', cl === 'cm2' ? 'hs' : 'mh']][lv]);
    if(k === 'hm') return qEcrire(n + ' h = ? min', n*60, '1 h = 60 min, donc ' + n + ' × 60 = ' + n*60 + ' min.');
    if(k === 'ms') return qEcrire(n + ' min = ? s', n*60, '1 min = 60 s, donc ' + n + ' × 60 = ' + n*60 + ' s.');
    if(k === 'hs') return qEcrire('Combien y a-t-il de secondes dans ' + nb(n % 3 + 1, 'heure') + ' ?', (n % 3 + 1)*3600, '1 h = 60 min = 3600 s' + (n % 3 ? ' : ' + (n % 3 + 1) + ' × 3600 = ' + milliersTxt((n % 3 + 1)*3600) : '') + '.');
    if(k === 'js') return qEcrire('Combien y a-t-il de jours dans ' + n + ' semaines ?', 7*n, '1 semaine = 7 jours : ' + n + ' × 7 = ' + 7*n + '.');
    if(k === 'sj') return qEcrire('Combien y a-t-il d\'heures dans ' + (n % 3 + 2) + ' jours ?', 24*(n % 3 + 2), '1 jour = 24 heures : ' + (n % 3 + 2) + ' × 24 = ' + 24*(n % 3 + 2) + '.');
    if(k === 'hmr') return qEcrire(n + ' h ' + r + ' min = ? min', n*60 + r, n + ' h = ' + n*60 + ' min, et ' + n*60 + ' + ' + r + ' = ' + (n*60 + r) + ' min.');
    if(k === 'msr') return qEcrire(n + ' min ' + r + ' s = ? s', n*60 + r, n + ' min = ' + n*60 + ' s, et ' + n*60 + ' + ' + r + ' = ' + (n*60 + r) + ' s.');
    var a = k === 'mh' ? ['min', 'h'] : ['s', 'min'], t = n*60 + r; return qChoisir(t + ' ' + a[0] + ', c\'est…', n + ' ' + a[1] + ' ' + r + ' ' + a[0], [Math.floor(t/100) + ' ' + a[1] + ' ' + t % 100 + ' ' + a[0], (n + 1) + ' ' + a[1] + ' ' + r + ' ' + a[0], n + ' ' + a[1] + ' ' + (r + 5) % 60 + ' ' + a[0], (n - 1) + ' ' + a[1] + ' ' + r + ' ' + a[0]], n + ' × 60 = ' + n*60 + ', et il reste ' + r + ' : ' + n + ' ' + a[1] + ' ' + r + ' ' + a[0] + '.');
  }));

  // ---- Géométrie ----
  m2('droites', 'formes', 'Deux droites', { ce2:function(lv){ if(lv && rnd() < 0.6) return cBanque('angleDroit', ["Quel instrument a un angle droit ? | l'équerre | le compas | la règle plate # On pose le coin de l'équerre dans l'angle.", "Combien d'angles droits a un carré ? | 4 | 2 | 0 # Ses quatre coins sont des angles droits.", "Combien d'angles droits a un triangle rectangle ? | 1 | 3 | 0 # Un seul, c'est pour cela qu'on l'appelle « rectangle ».", "Combien d'angles droits a un rectangle ? | 4 | 2 | 1 # Comme le carré : quatre angles droits.", "Pour fabriquer un angle droit sans équerre, on peut… | plier une feuille deux fois | plier une feuille une fois | rouler une feuille # Le deuxième pli se pose sur le premier.", "Où trouve-t-on un angle droit ? | au coin d'une fenêtre | au bord d'une assiette | au bout d'un ballon # Les fenêtres sont presque toujours des rectangles."])(0); var p = rnd() < 0.5, a = randInt(0, 17)*10 + 5, e = pick([40, 50, 60, 120, 130]); return qChoisir('Ces deux droites forment-elles un angle droit ?', p ? 'Oui' : 'Non', [], p ? 'Elles se coupent comme le coin d\'une feuille : c\'est un angle droit.' : 'Le coin d\'une équerre ne tient pas exactement entre elles.', { choix:['Oui', 'Non'], figure:{ type:'droites', d:{ t:p ? 'perp' : 'sec', a:a, e:e } } }); }, ce2Niveaux:[0, 1], cm1:mDroites, cm2:mDroites });
  function mDroites(lv){
    var t = pick(['para', 'perp', 'sec']), n = { para:'parallèles', perp:'perpendiculaires', sec:'ni l\'un ni l\'autre' }, a = lv ? randInt(1, 17)*10 + 5 : pick([0, 90, 45]);
    if(lv === 2) return pickFresh('droites2', [
      function(){ return qChoisir('Deux droites sont perpendiculaires à une même troisième droite. Que sont-elles entre elles ?', 'parallèles', ['perpendiculaires', 'on ne peut pas savoir'], 'Comme les barreaux d\'une échelle sur un montant : ils sont parallèles.'); },
      function(){ return qChoisir('Comment note-t-on « les droites d et e sont parallèles » ?', 'd // e', ['d ⊥ e', 'd = e', 'd × e'], '// veut dire parallèles ; ⊥ veut dire perpendiculaires.'); },
      function(){ return qChoisir('Comment note-t-on « les droites d et e sont perpendiculaires » ?', 'd ⊥ e', ['d // e', 'd + e', 'd < e'], '⊥ veut dire perpendiculaires ; // veut dire parallèles.'); },
      function(){ return qChoisir('Quel instrument sert à vérifier que deux droites sont perpendiculaires ?', 'l\'équerre', ['le compas', 'la calculatrice', 'le thermomètre'], 'L\'équerre a un angle droit.'); },
      function(){ return qChoisir('Deux droites parallèles se coupent-elles si on les prolonge très loin ?', 'Non, jamais', ['Oui, toujours', 'Oui, une fois sur deux'], 'Leur écart est toujours le même : elles ne se croisent jamais.'); },
      function(){ return qChoisir('Dans un rectangle, deux côtés qui se touchent sont…', 'perpendiculaires', ['parallèles', 'ni l\'un ni l\'autre'], 'Un rectangle a 4 angles droits.'); },
      function(){ return qChoisir('Dans un rectangle, deux côtés opposés sont…', 'parallèles', ['perpendiculaires', 'ni l\'un ni l\'autre'], 'Ils sont en face l\'un de l\'autre et ne se croisent jamais.'); }])();
    return qChoisir('Comment sont ces deux droites ?', n[t], [n.para, n.perp, n.sec], { para:'Leur écart est toujours le même : elles sont parallèles.', perp:'Elles se coupent à angle droit : elles sont perpendiculaires.', sec:'Elles se coupent, mais sans angle droit.' }[t], { figure:{ type:'droites', d:{ t:t, a:a, e:pick([35, 50, 125, 145]) } } });
  }
  // figures : [nom, points, droits, propriété]
  var M_FIG = { carre:['un carré', [[18, 18], [82, 18], [82, 82], [18, 82]], [0, 1, 2, 3], '4 côtés égaux et 4 angles droits.'], rect:['un rectangle', [[5, 25], [95, 25], [95, 75], [5, 75]], [0, 1, 2, 3], '4 angles droits, et les côtés opposés égaux.'], losange:['un losange', [[50, 5], [85, 50], [50, 95], [15, 50]], [], '4 côtés égaux, sans angle droit.'], trapeze:['un trapèze', [[30, 25], [70, 25], [95, 78], [5, 78]], [], 'seulement deux côtés parallèles.'],
    triRect:['un triangle rectangle', [[12, 15], [12, 85], [92, 85]], [1], 'un angle droit.'], triIso:['un triangle isocèle', [[50, 5], [78, 92], [22, 92]], [], 'deux côtés égaux.'], triEqui:['un triangle équilatéral', [[50, 12], [90, 81], [10, 81]], [], 'trois côtés égaux.'], triQuel:['un triangle quelconque', [[20, 20], [95, 62], [5, 85]], [], 'trois côtés différents et pas d\'angle droit.'], penta:['un pentagone', [[50, 8], [92, 39], [76, 88], [24, 88], [8, 39]], [], '5 côtés.'], hexa:['un hexagone', [[26, 12], [74, 12], [96, 50], [74, 88], [26, 88], [4, 50]], [], '6 côtés.'] };
  function qFigure(cle, parmi){ var f = M_FIG[cle], a = pick([0, 1, 2, 3]), pts = f[1].map(function(p){ var x = p[0], y = p[1]; for(var i=0;i<a;i++){ var t = x; x = 100 - y; y = t; } return [x, y]; }); return qChoisir('Quelle est cette figure ?', f[0], shuffle(parmi.filter(function(k){ return k !== cle; }).map(function(k){ return M_FIG[k][0]; })), cMaj(f[0]) + ' a ' + f[3], { figure:{ type:'cotee', d:{ pts:pts, noms:mCodes(cle), droits:f[2] } } }); }
  function mCodes(k){ return { carre:['3 cm', '3 cm', '3 cm', '3 cm'], rect:['5 cm', '3 cm', '5 cm', '3 cm'], losange:['4 cm', '4 cm', '4 cm', '4 cm'], trapeze:['3 cm', '5 cm', '7 cm', '5 cm'], triRect:['3 cm', '4 cm', '5 cm'], triIso:['6 cm', '4 cm', '6 cm'], triEqui:['5 cm', '5 cm', '5 cm'], triQuel:['5 cm', '6 cm', '4 cm'] }[k] || []; }
  m2('figureNom', 'formes', 'Reconnaître une figure', { ce2:function(lv){ var l = [['carre', 'rect', 'losange', 'triRect'], ['losange', 'carre', 'rect', 'triRect', 'triQuel'], ['triRect', 'triQuel', 'losange', 'carre']][lv]; return qFigure(pick(l), l); }, cm1:function(lv){ var l = [['carre', 'rect', 'losange', 'triRect'], ['triRect', 'triIso', 'triEqui', 'triQuel'], ['losange', 'triIso', 'triEqui', 'triRect', 'rect']][lv]; return qFigure(pick(l), l); }, cm2:function(lv){ var l = [['penta', 'hexa', 'trapeze', 'losange'], ['trapeze', 'carre', 'losange', 'rect'], ['triIso', 'triEqui', 'triRect', 'triQuel', 'trapeze', 'losange']][lv]; return qFigure(pick(l), l); } });
  var M_PROPS = { ce2:[["J'ai 4 côtés égaux et 4 angles droits.", 'le carré', ['le rectangle', 'le losange', 'le triangle rectangle'], "4 côtés égaux et 4 angles droits : c'est le carré."], ["J'ai 4 angles droits, mais mes côtés ne sont pas tous égaux.", 'le rectangle', ['le carré', 'le losange', 'le cercle'], "4 angles droits, 2 longueurs et 2 largeurs : c'est le rectangle."], ["J'ai 4 côtés égaux, mais pas d'angle droit.", 'le losange', ['le carré', 'le rectangle', 'le triangle'], "Un losange a 4 côtés égaux ; avec des angles droits, ce serait un carré."], ["J'ai 3 côtés et un angle droit.", 'le triangle rectangle', ['le carré', 'le rectangle', 'le losange'], "Un triangle avec un angle droit est un triangle rectangle."], ["Tous mes points sont à la même distance de mon centre.", 'le cercle', ['le carré', 'le losange', 'le rectangle'], "C'est ce que trace le compas : un cercle."], ["Je suis le segment qui va du centre au bord du cercle.", 'le rayon', ['le diamètre', 'le côté', 'le sommet'], "Le rayon va du centre au cercle ; le diamètre traverse tout le cercle."], ["Je suis un segment qui traverse le cercle en passant par son centre.", 'le diamètre', ['le rayon', 'le côté', 'le centre'], "Le diamètre est le double du rayon."]] };
  M_PROPS.cm1 = M_PROPS.ce2.slice(2).concat([["Je suis un triangle avec trois côtés égaux.", 'le triangle équilatéral', ['le triangle isocèle', 'le triangle rectangle', 'le losange'], "Équilatéral : des côtés égaux."], ["Je suis un triangle avec seulement deux côtés égaux.", 'le triangle isocèle', ['le triangle équilatéral', 'le triangle quelconque', 'le losange'], "Isocèle : deux côtés égaux."], ["Mes diagonales ont la même longueur et se coupent à angle droit.", 'le carré', ['le rectangle', 'le losange', 'le triangle isocèle'], "Dans le rectangle, elles sont égales ; dans le losange, elles se coupent à angle droit ; dans le carré, les deux."], ["Mes diagonales se coupent à angle droit, mais elles n'ont pas la même longueur.", 'le losange', ['le carré', 'le rectangle', 'le cercle'], "Dans un losange, il y a une grande et une petite diagonale."]]);
  M_PROPS.cm2 = M_PROPS.cm1.slice(5).concat([["J'ai 4 côtés, mais seulement deux sont parallèles.", 'le trapèze', ['le losange', 'le carré', 'le rectangle'], "Un trapèze a une seule paire de côtés parallèles."], ["J'ai 5 côtés.", 'le pentagone', ['l\'hexagone', 'l\'octogone', 'le losange'], "Penta veut dire cinq."], ["J'ai 6 côtés.", 'l\'hexagone', ['le pentagone', 'l\'octogone', 'le trapèze'], "Hexa veut dire six, comme les alvéoles des abeilles."], ["J'ai 8 côtés, comme le panneau Stop.", 'l\'octogone', ['l\'hexagone', 'le pentagone', 'le losange'], "Octo veut dire huit."]]);
  var M_AXES = { carre:4, rect:2, losange:2, triRect:0, triIso:1, triEqui:3, triQuel:0, trapeze:1, penta:5, hexa:6 }, M_AXES_DIT = { carre:'Deux passent par le milieu des côtés, deux par les diagonales.', rect:'Ils passent par le milieu des côtés ; les diagonales ne marchent pas.', losange:'Ce sont les deux diagonales.', triRect:'On ne peut pas le plier en deux moitiés pareilles.', triIso:'Il passe entre les deux côtés égaux.', triEqui:'Un par sommet.', triQuel:'On ne peut pas le plier en deux moitiés pareilles.', trapeze:'Il passe par le milieu des deux côtés parallèles.', penta:'Un par sommet.', hexa:'Trois par les sommets, trois par le milieu des côtés.' };
  m2('axesNombre', 'symetrie', 'Combien d\'axes ?', parClasse(function(cl, lv){
    var k = pick({ ce2:[['carre', 'rect', 'triIso'], ['carre', 'rect', 'losange', 'triQuel'], ['triEqui', 'losange', 'carre', 'triRect']], cm1:[['carre', 'rect', 'losange'], ['triEqui', 'triIso', 'triRect', 'losange'], ['trapeze', 'triEqui', 'losange', 'rect']], cm2:[['carre', 'rect', 'losange', 'triEqui'], ['trapeze', 'penta', 'triIso', 'triRect'], ['penta', 'hexa', 'trapeze', 'losange']] }[cl][lv]), f = M_FIG[k], n = M_AXES[k];
    return qChoisir('Combien ' + deMot('axes') + ' de symétrie a cette figure ?', n, [n + 1, n ? n - 1 : 2, n + 2, 2*n + 1], ({ trapeze:'Ce trapèze', penta:'Ce pentagone', hexa:'Cet hexagone' }[k] || cMaj(f[0])) + ' a ' + (n ? nb(n, 'axe') : 'zéro axe') + ' de symétrie. ' + M_AXES_DIT[k], { figure:{ type:'cotee', d:{ pts:f[1], noms:mCodes(k), droits:f[2] } } });
  }));
  ['ce2', 'cm1', 'cm2'].forEach(function(cl){ reprise(cl, 'symVrai', cl === 'ce2' ? [1, 2] : [2]); reprise(cl, 'symVisuel', cl === 'ce2' ? [1, 2] : [2]); });
  m2('figureQui', 'formes', 'Figure mystère', parClasse(function(cl, lv){ var x = cUn('figureQui' + cl, M_PROPS[cl], lv); return qChoisir(x[0] + ' Qui suis-je ?', x[1], x[2], x[3]); }));
  m2('construire', 'formes', 'Construire une figure', { ce2:mConstruire('ce2', [
      ["Tracer un segment de 5 cm.", "la règle"], ["Tracer un cercle de rayon 3 cm.", "le compas"], ["Vérifier un angle droit.", "l'équerre"], ["Tracer un triangle rectangle.", "la règle et l'équerre"]]), cm1:mConstruire('cm1', [["Tracer deux droites perpendiculaires.", "la règle et l'équerre"], ["Reporter une longueur sans la mesurer.", "le compas"], ["Tracer un cercle de diamètre 8 cm.", "le compas"], ["Mesurer un côté.", "la règle"]]), cm2:mConstruire('cm2', [["Tracer un triangle dont on connaît les trois côtés.", "la règle et le compas"], ["Tracer un carré.", "la règle et l'équerre"], ["Vérifier que deux droites sont perpendiculaires.", "l'équerre"], ["Reporter une longueur sans la mesurer.", "le compas"]]) });
  function mConstruire(cl, outils){ return function(lv){
    if(lv === 0){ var x = pick(outils); return qChoisir(x[0] + ' De quoi a-t-on besoin ?', x[1], shuffle(['la règle', 'le compas', 'l\'équerre', 'la règle et l\'équerre', 'la règle et le compas'].filter(function(o){ return o !== x[1] && !(x[1].indexOf(' et ') === -1 ? o.indexOf(x[1]) !== -1 : false); })), { 'la règle':'La règle graduée mesure et trace les segments.', 'le compas':'Le compas trace les cercles et reporte les longueurs.', 'l\'équerre':'L\'équerre a un angle droit.', 'la règle et l\'équerre':'La règle pour les longueurs, l\'équerre pour l\'angle droit.', 'la règle et le compas':'La règle pour le premier côté, le compas pour reporter les deux autres.' }[x[1]]); }
    if(lv === 1 || cl === 'ce2'){ var r = randInt(2, 15), d = rnd() < 0.5; return d ? qEcrire('Un cercle a un rayon de ' + r + ' cm. Quel est son diamètre, en cm ?', 2*r, 'Le diamètre est le double du rayon : 2 × ' + r + ' = ' + 2*r + ' cm.') : qEcrire('Un cercle a un diamètre de ' + 2*r + ' cm. Quel écart faut-il donner au compas, en cm ?', r, 'L\'écart du compas, c\'est le rayon : la moitié de ' + 2*r + ', donc ' + r + ' cm.'); }
    var c = randInt(3, 9), L = c + randInt(1, 4);
    return pickFresh('construire' + cl, [
      function(){ return qOrdonner('Remets dans l\'ordre le programme pour tracer un carré ABCD de ' + c + ' cm de côté.', ['Trace un segment [AB] de ' + c + ' cm.', 'Trace les perpendiculaires à [AB] en A et en B.', 'Place C et D à ' + c + ' cm de B et de A.', 'Trace le segment [CD].'], 'On part d\'un côté, puis l\'équerre, puis les longueurs, puis on ferme la figure.'); },
      function(){ return qOrdonner('Remets dans l\'ordre le programme pour tracer un triangle ABC de côtés ' + Math.min(L, 2*c - 1) + ' cm, ' + c + ' cm et ' + c + ' cm.', ['Trace un segment [AB] de ' + Math.min(L, 2*c - 1) + ' cm.', 'Avec le compas, trace un arc de centre A et de rayon ' + c + ' cm.', 'Garde le même écart et trace un arc de centre B.', 'Les deux arcs se coupent en C : trace [AC] et [BC].'], 'Le compas donne tous les points à ' + c + ' cm de A, puis de B.'); },
      function(){ return qChoisir('« Trace un segment [AB] de ' + L + ' cm. Place son milieu O. Trace le cercle de centre O qui passe par A. » Que représente [AB] pour ce cercle ?', 'un diamètre', ['un rayon', 'un centre', 'un arc'], '[AB] passe par le centre O et va d\'un bord à l\'autre : c\'est un diamètre.'); },
      function(){ return qChoisir('« Trace un rectangle ABCD, puis ses diagonales. Elles se coupent en O. » Que peut-on dire de O ?', 'C\'est le milieu des deux diagonales.', ['C\'est un sommet du rectangle.', 'C\'est le milieu de [AB].', 'Il est en dehors du rectangle.'], 'Dans un rectangle, les diagonales se coupent en leur milieu.'); }])();
  }; }
  m2('anglesComparer', 'formes', 'Aigu, droit, obtus', { cm1:mAngles, cm2:mAngles });
  function mAngles(lv){
    var t = pick(['aigu', 'droit', 'obtus']), e = t === 'droit' ? 90 : t === 'aigu' ? randInt(lv ? 5 : 3, lv ? 14 : 11)*5 : randInt(lv ? 21 : 24, 31)*5;
    if(lv === 2){ var l = [['plus petit que l\'angle droit', 'un angle aigu'], ['plus grand que l\'angle droit', 'un angle obtus'], ['qui a exactement la forme du coin d\'une feuille', 'un angle droit']], x = pick(l); return rnd() < 0.5 ? qChoisir('Comment s\'appelle un angle ' + x[0] + ' ?', x[1], ['un angle aigu', 'un angle droit', 'un angle obtus'], 'Aigu : plus petit que l\'angle droit ; obtus : plus grand.') : qChoisir('On prolonge les côtés d\'un angle. Que devient l\'angle ?', 'Il ne change pas.', ['Il devient plus grand.', 'Il devient plus petit.'], 'Un angle, c\'est l\'ouverture entre les deux côtés, pas leur longueur.'); }
    return qChoisir('Comment est l\'angle dessiné ?', t, [], t === 'droit' ? 'Il a la forme du coin d\'une feuille : c\'est un angle droit.' : t === 'aigu' ? 'Il est plus fermé que l\'angle droit : il est aigu.' : 'Il est plus ouvert que l\'angle droit : il est obtus.', { choix:['aigu', 'droit', 'obtus'], figure:{ type:'ouverture', d:{ a:randInt(0, 11)*30, e:e } } });
  }
  m2('solidesProps', 'solides', 'Décrire un solide', { ce2:mSolides(['cube', 'pave', 'pyra', 'cyl', 'cone', 'boule']), cm1:mSolides(['cube', 'pave', 'pyra', 'prisme', 'cyl', 'cone']), cm2:mSolides(['pave', 'pyra', 'prisme', 'cyl', 'cone', 'cube']) });
  var M_SOL = { cube:['un cube', 6, 8, 12], pave:['un pavé droit', 6, 8, 12], pyra:['une pyramide à base carrée', 5, 5, 8], prisme:['un prisme droit à base triangulaire', 5, 6, 9], cyl:['un cylindre'], cone:['un cône'], boule:['une boule'] };
  function mSolides(l){ return function(lv){
    var pol = l.filter(function(k){ return M_SOL[k][1]; }), s = M_SOL[pick(pol)], i = lv ? randInt(1, 3) : 1, mot = ['', 'faces', 'sommets', 'arêtes'][i];
    if(rnd() < (lv ? 0.65 : 0.4)) return qEcrire('Combien ' + deMot(mot) + ' a ' + s[0] + ' ?', s[i], cMaj(s[0]) + ' a ' + s[1] + ' faces, ' + s[2] + ' sommets et ' + s[3] + ' arêtes.');
    return (pickFresh('solides' + l.join(''), [
      function(){ return qTrier('Ce solide peut-il rouler ?', { 'il roule':l.filter(function(k){ return !M_SOL[k][1]; }).map(function(k){ return M_SOL[k][0]; }), 'il ne roule pas':pol.map(function(k){ return M_SOL[k][0]; }) }, 5, 'Un solide roule s\'il a une surface courbe.'); },
      function(){ return qChoisir('Toutes mes faces sont des carrés. Qui suis-je ?', 'le cube', ['le pavé droit', 'la pyramide', 'le cylindre'], 'Un cube a 6 faces carrées.'); },
      function(){ return qChoisir('J\'ai deux bases en forme de disque. Qui suis-je ?', 'le cylindre', ['le cône', 'le cube', 'la pyramide'], 'Comme une boîte de conserve.'); },
      function(){ return qChoisir('J\'ai une seule base et une pointe, et toutes mes faces sont plates. Qui suis-je ?', 'la pyramide', ['le cône', 'le cylindre', 'le pavé droit'], 'Le cône a aussi une pointe, mais il est arrondi.'); },
      function(){ return qChoisir('Comment s\'appelle le segment où deux faces d\'un solide se touchent ?', 'une arête', ['un sommet', 'une face', 'un rayon'], 'Face : une surface plate. Arête : un bord. Sommet : un coin.'); }]
      .concat(l.indexOf('prisme') === -1 ? [] : [function(){ return qChoisir('J\'ai deux bases identiques en triangle, et mes autres faces sont des rectangles. Qui suis-je ?', 'le prisme droit', ['la pyramide', 'le cône', 'le cube'], 'Comme une tente de camping.'); }])))();
  }; }
  contenuPlus('empiler', { ce2:function(lv){ return [mEmpile(2, 3, 3), mEmpile(3, 3, 3), mEmpile(3, 4, 3)][lv]; }, cm1:function(lv){ return [mEmpile(3, 3, 3), mEmpile(3, 4, 3), mEmpile(4, 4, 3)][lv]; }, cm2:function(lv){ return [mEmpile(3, 4, 3), mEmpile(4, 4, 3), mEmpile(4, 4, 4)][lv]; } });
  m2('boiteCubes', 'solides', 'Boîte de cubes', { cm2:function(lv){ var a = randInt(2, [4, 6, 9][lv]), b = randInt(2, [4, 5, 8][lv]), c = randInt(2, [3, 5, 6][lv]); return qEcrire('Une boîte contient ' + c + ' couches de cubes. Chaque couche a ' + a + ' rangées de ' + b + ' cubes. Combien de cubes en tout ?', a*b*c, 'Une couche : ' + a + ' × ' + b + ' = ' + a*b + '. ' + c + ' couches : ' + c + ' × ' + a*b + ' = ' + a*b*c + '.'); } });
  contenuPlus('programmer', { ce2:function(lv){ return robotProgramme([4, 5, 5][lv], [1, 2, 3][lv], true); }, cm1:function(lv){ return robotProgramme([5, 5, 6][lv], [2, 3, 3][lv], true); }, cm2:function(lv){ return robotProgramme([5, 6, 6][lv], [2, 3, 3][lv], true); } });
  m2('robotSuivre', 'repere', 'Suivre un programme', { ce2:function(lv){ return robotArrivee([4, 5, 6][lv], [1, 1, 2][lv]); }, cm1:function(lv){ return robotArrivee([5, 5, 6][lv], [1, 2, 3][lv]); }, cm2:function(lv){ return lv ? robotBoucle(lv) : robotArrivee(6, 3); } });
  // « répète 2 fois : avance, tourne à droite »
  function robotBoucle(lv){
    for(var g=0;g<3000;g++){
      var n = randInt(2, lv === 2 ? 4 : 3), p = [], k = randInt(1, 2), i, x = randInt(0, 4), y = randInt(0, 4), s = randInt(0, 3); for(i=0;i<k;i++) p.push('avance'); if(lv === 2 || rnd() < 0.5) p.push(pick(['tourne à droite', 'tourne à gauche'])); if(lv === 2 && rnd() < 0.5) p.push('avance');
      var tout = []; for(i=0;i<n;i++) tout = tout.concat(p); var f = robotSuit(x, y, s, tout); if(!f || (f[0] === x && f[1] === y) || n*p.length < 4) continue;
      var ok = coordLabel(f[0], f[1]), un = robotSuit(x, y, s, p), faux = [un && coordLabel(un[0], un[1])].concat([[1,0],[-1,0],[0,1],[0,-1]].map(function(d){ return [f[0] + d[0], f[1] + d[1]]; }).filter(function(c){ return c[0] >= 0 && c[1] >= 0 && c[0] < 5 && c[1] < 5; }).map(function(c){ return coordLabel(c[0], c[1]); })).filter(Boolean);
      return qChoisir('Le robot suit ce programme : « répète ' + n + ' fois : ' + p.join(', ') + ' ». Où arrive-t-il ?', ok, faux, 'On refait ' + n + ' fois toute la suite d\'ordres : il arrive en ' + ok + '.', { figure:robotFigure(x, y, s), aide:'« Tourne » : il pivote sans changer de case.' });
    }
    throw new Error('robot : pas de boucle');
  }

  // ---- Logique ----
  // Un motif qui grandit : [nombre de carreaux à l'étape n, dessin de l'étape n, règle]
  var M_ETAPES = [[function(n){ return 2*n + 1; }, function(n){ var l = []; for(var i=0;i<=n;i++) l.push([i, 0]); for(i=1;i<=n;i++) l.push([0, i]); return l; }, 'On ajoute 2 carreaux à chaque étape'], [function(n){ return 3*n; }, function(n){ var l = []; for(var i=0;i<n;i++) for(var j=0;j<3;j++) l.push([i, j]); return l; }, 'On ajoute 3 carreaux à chaque étape'], [function(n){ return 4*n + 1; }, function(n){ var l = [[n, n]]; for(var i=1;i<=n;i++) l.push([n + i, n], [n - i, n], [n, n + i], [n, n - i]); return l; }, 'On ajoute 4 carreaux à chaque étape'], [function(n){ return 3*n + 1; }, function(n){ var l = [[0, 0]]; for(var i=1;i<=n;i++) l.push([i, 0], [0, i], [i, 1 > i ? 0 : i]); return l; }, 'On ajoute 3 carreaux à chaque étape'], [function(n){ return n*n; }, function(n){ var l = []; for(var i=0;i<n;i++) for(var j=0;j<n;j++) l.push([i, j]); return l; }, 'L\'étape n est un carré de n sur n'], [function(n){ return n*(n + 1)/2; }, function(n){ var l = []; for(var i=0;i<n;i++) for(var j=0;j<n - i;j++) l.push([i, j]); return l; }, 'On ajoute un carreau de plus à chaque fois']];
  m2('motifGrandit', 'logique', 'Motif qui grandit', { ce2:function(lv){ return mEtapes(M_ETAPES.slice(0, 2 + lv), lv ? 5 : 4); }, cm1:function(lv){ return mEtapes(M_ETAPES.slice(lv, 4 + lv), [5, 6, 10][lv]); }, cm2:function(lv){ return mEtapes(lv ? M_ETAPES : M_ETAPES.slice(0, 4), [10, 10, 20][lv]); } });
  function mEtapes(l, k){ var m = pick(l); return qEcrire('Combien faut-il de carreaux à l\'étape ' + k + ' ?', m[0](k), m[2] + ' : ' + [1, 2, 3].map(m[0]).join(', ') + '… À l\'étape ' + k + ' : ' + m[0](k) + '.', { figure:{ type:'etapes', d:{ l:[1, 2, 3].map(m[1]) } } }); }
  contenuPlus('mystere', { nom:'Nombre mystère', ce2:mMystere(1000, 9999), cm1:mMystere(10000, 99999), cm2:mMystere(100000, 999999) });
  function mMystere(lo, hi){ return function(lv){
    var n = randInt(lo, hi), s = String(n), l = s.length;
    if(lv === 0){ var k = randInt(11, 60)*(hi > 9999 ? 100 : 10), t = pick([['le double de ', 2*k], ['la moitié de ', k/2], ['100 de plus que ', k + 100], ['10 fois plus grand que ', k*10]]); return qEcrire('Je suis ' + t[0] + k + '. Qui suis-je ?', t[1], cMaj(t[0]) + k + ', c\'est ' + t[1] + '.'); }
    if(lv === 1) return qEcrire('J\'ai ' + M_RANGS.slice(0, 4).map(function(r, i){ var c = +s.charAt(l - 1 - i); return c + ' ' + (c < 2 ? r.replace(/s$/, '') : r); }).reverse().join(', ') + '. Qui suis-je ?', +s.slice(-4), 'On place chaque chiffre : ' + +s.slice(-4) + '.');
    var a = randInt(2, 9), b = randInt(2, 9), c = a + b;
    return qEcrire('Je suis un multiple de ' + a*10 + ', entre ' + (a*10*b + 1) + ' et ' + (a*10*(b + 2) - 1) + '. Qui suis-je ?', a*10*(b + 1), a*10 + ' × ' + (b + 1) + ' = ' + a*10*(b + 1) + '.');
  }; }
  m2('enigmes', 'logique', 'Énigmes logiques', { ce2:cBanque('enigmesCE2', [
      "Léa est plus grande que Tom. Tom est plus grand que Zoé. Qui est la plus petite personne ? | Zoé | Léa | Tom # Du plus grand au plus petit : Léa, Tom, Zoé.", "Hier, c'était mardi. Quel jour serons-nous demain ? | jeudi | mercredi | vendredi # Aujourd'hui, c'est mercredi ; demain, jeudi.", "Il y a 3 enfants. Chacun serre la main de tous les autres, une seule fois. Combien de poignées de main ? | 3 | 6 | 9 # A-B, A-C et B-C : 3 poignées de main.", "Un escargot monte de 3 m le jour et glisse de 1 m la nuit. À quelle hauteur est-il après 2 jours et 2 nuits ? | 4 m | 6 m | 5 m # Chaque jour et nuit, il gagne 2 m : 2 × 2 = 4 m.", "Paul a 8 ans. Sa sœur a le double. Quel âge aura-t-elle dans 2 ans ? | 18 ans | 16 ans | 20 ans # 2 × 8 = 16, puis 16 + 2 = 18.",
      "On coupe une corde 3 fois. Combien obtient-on de morceaux ? | 4 | 3 | 6 # 1 coup de ciseaux fait 2 morceaux, 2 coups en font 3, 3 coups en font 4.", "Dans une course, tu doubles le 2e. À quelle place es-tu ? | 2e | 1er | 3e # Tu prends sa place : la 2e.", "Dans une cour, il y a des poules et des lapins : 3 têtes et 8 pattes. Combien y a-t-il de lapins ? | 1 | 2 | 3 # 1 lapin (4 pattes) et 2 poules (4 pattes) : 8 pattes.", "Un carré de chocolat a 4 rangées de 6 morceaux. J'en mange une rangée. Combien en reste-t-il ? | 18 | 20 | 24 # 3 rangées de 6 : 18."]),
    cm1:cBanque('enigmesCM1', [
      "Hugo est entre Lina et Sam. Sam est à gauche. Qui est à droite ? | Lina | Hugo | Sam # De gauche à droite : Sam, Hugo, Lina.", "4 enfants se serrent tous la main, une seule fois. Combien de poignées de main ? | 6 | 8 | 12 | 4 # 3 + 2 + 1 = 6.", "Dans une ferme, il y a des poules et des lapins : 5 têtes et 14 pattes. Combien y a-t-il de lapins ? | 2 | 3 | 4 # 2 lapins (8 pattes) et 3 poules (6 pattes) : 14 pattes.", "On plante un arbre tous les 10 m le long d'un chemin de 50 m, aux deux bouts aussi. Combien d'arbres ? | 6 | 5 | 10 # 5 intervalles, mais 6 arbres.", "Une bougie brûle en 1 heure. Combien de temps mettent 3 bougies allumées ensemble ? | 1 heure | 3 heures | 20 minutes # Elles brûlent en même temps.",
      "Trois chats attrapent 3 souris en 3 minutes. Combien de temps faut-il à un chat pour attraper une souris ? | 3 minutes | 1 minute | 9 minutes # Chaque chat attrape sa souris en 3 minutes.", "Si tous les Zibs sont bleus, et que Pik est un Zib, alors… | Pik est bleu | Pik n'est pas bleu | on ne peut pas savoir # Tous les Zibs sont bleus, donc Pik aussi.", "Tous les Zibs sont bleus. Lo est bleu. Lo est-il un Zib ? | on ne peut pas savoir | oui | non # D'autres que les Zibs peuvent être bleus.", "Un nénuphar double de taille chaque jour. Il couvre l'étang le 10e jour. Quel jour en couvrait-il la moitié ? | le 9e | le 5e | le 8e # Il double chaque jour : la veille, il en couvrait la moitié.", "J'ai 3 chaussettes rouges et 3 bleues dans un tiroir. Sans regarder, combien faut-il en prendre pour être sûr d'avoir une paire ? | 3 | 2 | 4 # Avec 3 chaussettes et 2 couleurs, deux sont forcément pareilles."]),
    cm2:cBanque('enigmesCM2', [
      "5 amis se serrent tous la main, une seule fois. Combien de poignées de main ? | 10 | 20 | 25 | 5 # 4 + 3 + 2 + 1 = 10.", "Une brique pèse 1 kg plus une demi-brique. Combien pèse la brique ? | 2 kg | 1,5 kg | 1 kg # La demi-brique pèse 1 kg, donc la brique pèse 2 kg.", "Une raquette et une balle coûtent 11 €. La raquette coûte 10 € de plus que la balle. Combien coûte la balle ? | 0,50 € | 1 € | 1,50 € # 0,50 € + 10,50 € = 11 €, et l'écart est bien de 10 €.", "5 machines font 5 jouets en 5 minutes. Combien de temps faut-il à 100 machines pour faire 100 jouets ? | 5 minutes | 100 minutes | 20 minutes # Chaque machine fait un jouet en 5 minutes.", "Dans une ferme, il y a des poules et des lapins : 10 têtes et 28 pattes. Combien y a-t-il de lapins ? | 4 | 6 | 5 # Avec 10 poules : 20 pattes. Il en manque 8, soit 2 de plus par lapin : 4 lapins.",
      "Un père a 40 ans et son fils 10 ans. Dans combien d'années le père aura-t-il le double de l'âge du fils ? | 20 ans | 10 ans | 30 ans # Dans 20 ans : 60 et 30.", "Quel est le nombre suivant : 1, 1, 2, 3, 5, 8… ? | 13 | 11 | 10 # Chaque nombre est la somme des deux d'avant : 5 + 8 = 13.", "On coupe un gâteau rond avec 3 coups de couteau tout droits. Combien de parts au maximum ? | 7 | 6 | 8 # Si les 3 coupes ne passent pas par le même point, on obtient 7 parts.", "Un train de 100 m de long met combien de temps à passer un tunnel de 100 m s'il avance de 20 m par seconde ? | 10 secondes | 5 secondes | 20 secondes # Il doit avancer de 200 m pour sortir en entier : 200 ÷ 20 = 10.", "Aucun Zib n'est rouge. Pik est rouge. Alors… | Pik n'est pas un Zib | Pik est un Zib | on ne peut pas savoir # Si Pik était un Zib, il ne serait pas rouge."]) });

  // ---- Activités du CE1 qui continuent au CE2 et plus loin ----
  reprise('ce2', 'numeration', [2]); reprise('ce2', 'droite', [1, 2]); reprise('ce2', 'suiteNombres', [1, 2]); reprise('ce2', 'plusMoins', [1, 2]);
  reprise('ce2', 'maisons', [1, 2]); reprise('ce2', 'barres', [1, 2]); reprise('ce2', 'monnaie', [1, 2]); reprise('ce2', 'centimes', [1, 2]);
  reprise('ce2', 'masses', [1, 2]); reprise('ce2', 'contenances', [1, 2]); reprise('ce2', 'heure', [1, 2]); reprise('ce2', 'horlogeChoix', [1, 2]); reprise('ce2', 'calendrier', [1, 2]);
  reprise('ce2', 'cercle', [1, 2]); reprise('ce2', 'milieu', [1, 2]); reprise('ce2', 'angle', [1, 2]); reprise('ce2', 'coord', [1, 2]); reprise('ce2', 'coordFind', [1, 2]); reprise('ce2', 'codage', [2]); reprise('ce2', 'image', [2]); reprise('ce2', 'solideNom', [1, 2]); reprise('ce2', 'suiteFormes', [2]); reprise('ce2', 'intrus', [2]);
  reprise('cm1', 'image', [2]); reprise('cm1', 'coord', [2]); reprise('cm1', 'coordFind', [2]); reprise('cm1', 'heure', [2]);
  reprise('cm2', 'coordFind', [2]); reprise('cm2', 'image', [2]);
