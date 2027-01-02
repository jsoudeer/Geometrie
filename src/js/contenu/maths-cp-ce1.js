  /* ===================== CONTENU : MATHS DU CP ET DU CE1 (voir contenu.js) =====================
     1) les activités du CE1 reprises au CP, avec les nombres du CP (jusqu'à 100) ; 2) les activités nouvelles. Tout est calculé. */
  reprise('cp', 'comptage', [0, 1]);
  reprise('cp', 'numeration', [0, 1], [{ lo:11, hi:39 }, { lo:20, hi:99 }]);
  reprise('cp', 'lettres', [0, 1, 2], [{ lo:1, hi:20 }, { lo:20, hi:69 }, { lo:70, hi:99 }]);
  reprise('cp', 'ordre', [0, 1, 2], [{ hi:20 }, { hi:60 }, { hi:100 }]);
  reprise('cp', 'tableau100', [0, 1, 2]);
  reprise('cp', 'droite', [0]);
  reprise('cp', 'plusMoins', [0]);
  reprise('cp', 'calc', [0, 1, 2], [{ max:5 }, { max:10 }, { max:20 }]);
  reprise('cp', 'soustraction', [0, 1, 2], [{ aLo:2, aHi:5, bLo:1 }, { aLo:4, aHi:10, bLo:1 }, { aLo:10, aHi:20, bLo:1 }]);
  reprise('cp', 'doubleMoitie', [0, 1], [{ hi:5 }, { hi:10 }]);
  reprise('cp', 'complement', [0, 1]);
  reprise('cp', 'maisons', [0, 1, 2], [{ maisons:[3,4,5], tadd:[1,2] }, { maisons:[5,6,7,8], tadd:[2,3,4] }, { maisons:[8,9,10], tadd:[5,6,7,8,9] }]);
  reprise('cp', 'compare', [0, 1, 2], [{ lo:0, hi:10, pExpr:0 }, { lo:0, hi:60, pExpr:0 }, { lo:5, hi:99, pExpr:0.3 }]);
  reprise('cp', 'addition', [0, 1]);
  reprise('cp', 'vie', [1]);
  reprise('cp', 'barres', [0]);
  reprise('cp', 'monnaie', [0, 1, 2], [{ pool:[1,2], cmin:2, cmax:3 }, { pool:[1,2,5,10], cmin:2, cmax:3 }, { pool:[5,10,20,50], cmin:2, cmax:3 }]);
  reprise('cp', 'suiteFormes', [0, 1]);
  reprise('cp', 'suiteNombres', [0, 1, 2], [{ steps:[1,2], f0:5 }, { steps:[1,2,5,10], pDesc:0.2, f0:20, dx:10, hole:0 }, { steps:[2,5,10], pDesc:0.4, f0:30, dx:10, hole:0 }]);
  reprise('cp', 'intrus', [0]);
  reprise('cp', 'heure', [0]); reprise('cp', 'horlogeChoix', [0]);
  reprise('cp', 'calendrier', [0]);
  reprise('cp', 'sides', [0]); reprise('cp', 'vertices', [0]); reprise('cp', 'name', [0]);
  reprise('cp', 'align', [0]); reprise('cp', 'image', [1]); reprise('cp', 'chasse', [1]);
  reprise('cp', 'solideNom', [0]); reprise('cp', 'solideCompte', [0]);
  reprise('cp', 'situer', [0, 1]); reprise('cp', 'codage', [1]); reprise('cp', 'decodage', [2]);

  // ---- Nombres ----
  var C_ANIMAUX = cListe('🐱|🐶|🐰|🐸|🐷|🐮|🐵|🦁|🐼|🐯|🐔|🐧|🐢|🦉|🦊|🐻|🐭|🐴|🐝|🐞');
  function mRang(tailles){ return function(lv){
    var n = tailles[lv], l = cPlusieurs(C_ANIMAUX, n), k = randInt(1, n - 1), fig = { type:'file', d:{ l:l } };
    var autres = [k - 1, k + 1, n - 1 - k, k - 2, k + 2].filter(function(i){ return i >= 0 && i < n && i !== k; });
    if(rnd() < 0.5) return qChoisir('Dans cette file, qui est le ' + cRang(k + 1) + ' ?', l[k], autres.map(function(i){ return l[i]; }), 'On compte à partir du premier : ' + l[k] + ' est le ' + cRang(k + 1) + '.', { figure:fig });
    return qChoisir('À quelle place est ' + l[k] + ' dans la file ?', cRang(k + 1), autres.map(function(i){ return cRang(i + 1); }), 'Il y a ' + k + ' devant lui : il est le ' + cRang(k + 1) + '.', { figure:fig });
  }; }
  registerContenu({ id:'rang', matiere:'maths', theme:'nombres', nom:'Rang dans une file', cp:mRang([5, 7, 10]), ce1:mRang([8, 12, 16]) });

  function mCubes(t, u){ return nb(t, 'barre') + ' et ' + nb(u, 'cube'); }
  registerContenu({ id:'former', matiere:'maths', theme:'nombres', nom:'Un nombre avec des cubes',
    cp:function(lv){
      var t = randInt(1, [3, 6, 9][lv]), u = randInt(1, 9), n = t*10 + u;
      return qChoisir('Que faut-il pour faire ' + n + ' ?', mCubes(t, u), t === u ? [mCubes(t + 1, u), mCubes(t, u - 1 || u + 1), mCubes(t + u, 0)] : [mCubes(u, t), mCubes(t + 1, u), mCubes(t + u, 0)],
        n + ', c\'est ' + nb(t, 'dizaine') + ' et ' + nb(u, 'unité') + '.', { aide:'Une barre = 10, un petit cube = 1.' });
    },
    ce1:function(lv){
      var h = randInt(1, [3, 6, 9][lv]), t = lv === 2 && rnd() < 0.3 ? 0 : randInt(1, 9), u = randInt(1, 9), n = h*100 + t*10 + u;
      function d(a, b, c){ return nb(a, 'plaque') + ', ' + nb(b, 'barre') + ', ' + nb(c, 'cube'); }
      return qChoisir('Que faut-il pour faire ' + n + ' ?', d(h, t, u), [d(h, u, t), d(u, t, h), d(t, h, u), d(h + 1, t, u), d(h, t + 1, u)],
        n + ' = ' + h*100 + ' + ' + t*10 + ' + ' + u + '.', { aide:'Une plaque = 100, une barre = 10, un petit cube = 1.' });
    } });
  registerContenu({ id:'decomposer', matiere:'maths', theme:'nombres', nom:'Décomposer un nombre',
    cp:function(lv){
      var t = randInt(1, [3, 6, 9][lv])*10, u = randInt(1, 9), c = rnd() < 0.5;
      return qEcrire((t + u) + ' = ' + (c ? '? + ' + u : t + ' + ?'), c ? t : u, (t + u) + ' = ' + t + ' + ' + u + '.');
    },
    ce1:function(lv){
      var p = [randInt(1, [4, 9, 9][lv])*100, randInt(1, 9)*10, randInt(1, 9)], k = randInt(0, 2), n = p[0] + p[1] + p[2], o = lv === 2 ? shuffle([0, 1, 2]) : [0, 1, 2];
      return qEcrire(n + ' = ' + o.map(function(i){ return i === k ? '?' : p[i]; }).join(' + '), p[k], n + ' = ' + p.join(' + ') + '.');
    } });
  registerContenu({ id:'fracComparer', matiere:'maths', theme:'fractions', nom:'Comparer des fractions', ce1:function(lv){
    var a, b, n, m, e;
    if(lv === 0 || (lv === 2 && rnd() < 0.4)){ n = pick([3,4,5,6,8,10]); a = randInt(1, n - 1); do { b = randInt(1, n); } while(b === a); m = n; e = 'Les parts ont la même taille : on compare le nombre de parts.'; }
    else { a = b = 1; n = pick([2,3,4,5,6,8,10]); do { m = pick([2,3,4,5,6,8,10]); } while(m === n); e = 'Une seule part à chaque fois : plus on partage, plus la part est petite.'; }
    var s = a/n < b/m ? '<' : '>';
    return qChoisir('Quel signe faut-il mettre : ' + a + '/' + n + ' … ' + b + '/' + m + ' ?', s, [], e + ' ' + a + '/' + n + ' ' + s + ' ' + b + '/' + m + '.', { choix:['<', '=', '>'] });
  } });
  registerContenu({ id:'fracAjouter', matiere:'maths', theme:'fractions', nom:'Additionner des fractions', ce1:function(lv){
    var n = pick([[3,4], [4,5,6], [6,8,10]][lv]), a = randInt(1, n - 2), b = randInt(1, n - a - (lv === 0 ? 1 : 0)), s = a + b;
    if(lv === 2 && rnd() < 0.5) return qChoisir('Combien faut-il ajouter à ' + a + '/' + n + ' pour faire 1 ?', (n - a) + '/' + n, [a + '/' + n, '1/' + n, n + '/' + (n - a), (n - a + 1) + '/' + n], a + '/' + n + ' + ' + (n - a) + '/' + n + ' = ' + n + '/' + n + ' = 1.');
    return qChoisir('Combien font ' + a + '/' + n + ' + ' + b + '/' + n + ' ?', s + '/' + n, [s + '/' + (2*n), (s + 1) + '/' + n, Math.abs(a - b) ? Math.abs(a - b) + '/' + n : '1/' + (2*n), a*b + '/' + (n + 1)], 'Les parts ont la même taille : ' + nb(a, 'part') + ' + ' + nb(b, 'part') + ' = ' + nb(s, 'part') + ', donc ' + s + '/' + n + '.');
  } });

  // ---- Calcul ----
  // tranche 0 : la somme ne dépasse pas 6 ; 1 : de 6 à 10 ; 2 : plus de 10 (il faut passer la dizaine)
  function mTableAdd(lv, tranche){
    var a, b, s; do { a = randInt(1, 9); b = randInt(1, 9); s = a + b; } while(s < [2, 6, 11][tranche] || s > [6, 10, 18][tranche]);
    return lv === 2 && rnd() < 0.5 ? qEcrire(a + ' + ? = ' + s, b, a + ' + ' + b + ' = ' + s + '.') : qEcrire(a + ' + ' + b + ' = ?', s, a + ' + ' + b + ' = ' + s + '.');
  }
  registerContenu({ id:'tablesAdd', matiere:'maths', theme:'calcul', nom:'Tables d\'addition', cp:function(lv){ return mTableAdd(lv, lv); }, ce1:function(lv){ return mTableAdd(lv, lv ? 2 : 1); } });
  registerContenu({ id:'tablesMul', matiere:'maths', theme:'tables', nom:'Tables de multiplication', ce1:function(lv){
    var t = pick([[2,5,10], [2,3,4,5,10], [3,4,6,7,8,9]][lv]), n = randInt([1, 2, 3][lv], 10), r = t*n;
    return lv === 2 && rnd() < 0.4 ? qEcrire(t + ' × ? = ' + r, n, t + ' × ' + n + ' = ' + r + '.') : qEcrire(t + ' × ' + n + ' = ?', r, t + ' × ' + n + ' = ' + r + '.');
  } });
  registerContenu({ id:'poser', matiere:'maths', theme:'calcul', nom:'Opération posée',
    cp:function(lv){
      var a, b, g = 0; do { a = randInt(11, 79); b = randInt(lv === 0 ? 1 : 11, lv === 0 ? 19 : 60); } while((a + b > 99 || hasCarry(a, b) !== (lv === 2)) && ++g < 500);
      return qEcrire('Pose et calcule : ' + a + ' + ' + b, a + b, cMaj(addExplain(a, b)), { aide:'Commence par les unités.', figure:{ type:'posee', d:{ a:a, b:b, op:'+' } } });
    },
    ce1:function(lv){
      var a, b, g = 0, moins = lv > 0 && rnd() < 0.5, hi = lv === 2 ? 899 : lv ? 499 : 99;
      do { a = randInt(lv ? 101 : 21, hi); b = randInt(11, lv ? Math.min(a - 1, 480) : 70); } while((a + b > 999 || (moins && b >= a) || (moins ? hasBorrow(a, b) !== (lv === 2) : false) || (!moins && lv < 2 && !hasCarry(a, b))) && ++g < 500);
      return moins ? qEcrire('Pose et calcule : ' + a + ' - ' + b, a - b, cMaj(subExplain(a, b)), { aide:'Commence par les unités.', figure:{ type:'posee', d:{ a:a, b:b, op:'−' } } }) : qEcrire('Pose et calcule : ' + a + ' + ' + b, a + b, cMaj(addExplain(a, b)), { aide:'Commence par les unités.', figure:{ type:'posee', d:{ a:a, b:b, op:'+' } } });
    } });
  registerContenu({ id:'mystere', matiere:'maths', theme:'logique', nom:'Nombre mystère', ce1:function(lv){
    var d = randInt(2, 9), u = randInt(0, 9), n = d*10 + u, h;
    if(lv === 0) return qEcrire('Je suis entre ' + d*10 + ' et ' + (d*10 + 10) + '. Mon chiffre des unités est ' + (u || 5) + '. Qui suis-je ?', d*10 + (u || 5), 'Entre ' + d*10 + ' et ' + (d*10 + 10) + ', il y a ' + d + ' dizaines : ' + (d*10 + (u || 5)) + '.');
    if(lv === 1){ h = pick([['le double de ', 2], ['10 de plus que ', 0], ['10 de moins que ', 1]]); var k = randInt(11, 49);
      return qEcrire('Je suis ' + h[0] + k + '. Qui suis-je ?', h[1] === 2 ? 2*k : h[1] ? k - 10 : k + 10, h[1] === 2 ? k + ' + ' + k + ' = ' + 2*k + '.' : h[1] ? k + ' - 10 = ' + (k - 10) + '.' : k + ' + 10 = ' + (k + 10) + '.'); }
    h = randInt(1, 9); n += h*100;
    return qEcrire('J\'ai ' + nb(h, 'centaine') + ', ' + nb(u, 'unité') + ' et mon chiffre des dizaines est ' + d + '. Qui suis-je ?', n, n + ' = ' + h*100 + ' + ' + d*10 + ' + ' + u + '.');
  } });
  registerContenu({ id:'ajouter9', matiere:'maths', theme:'calcul', nom:'Ajouter 9, 19, 29',
    cp:function(lv){ var a = randInt(2, [9, 40, 85][lv]); return qEcrire(a + ' + 9 = ?', a + 9, 'On ajoute 10, puis on enlève 1 : ' + (a + 10) + ' - 1 = ' + (a + 9) + '.'); },
    ce1:function(lv){ var p = pick([[9], [9, 19], [19, 29, 39]][lv]), a = randInt(12, [89, 300, 900][lv]); return qEcrire(a + ' + ' + p + ' = ?', a + p, 'On ajoute ' + (p + 1) + ', puis on enlève 1 : ' + (a + p + 1) + ' - 1 = ' + (a + p) + '.'); } });
  registerContenu({ id:'mult25', matiere:'maths', theme:'tables', nom:'Multiples de 25', ce1:function(lv){
    var n = randInt(2, [4, 6, 8][lv]), r = 25*n;
    return rnd() < 0.5 ? qEcrire(n + ' × 25 = ?', r, 'On compte de 25 en 25, ' + n + ' fois : ' + Array.apply(null, Array(n)).map(function(x, i){ return 25*(i + 1); }).join(', ') + '.') : qChoisir('On compte de 25 en 25. Quel nombre vient juste après ' + r + ' ?', r + 25, [r + 5, r + 20, r + 50, r + 10], r + ' + 25 = ' + (r + 25) + '.');
  } });
  registerContenu({ id:'mult11a19', matiere:'maths', theme:'tables', nom:'Multiplier 11 à 19', ce1:function(lv){
    var a = randInt(11, [13, 16, 19][lv]), b = randInt(2, [3, 5, 9][lv]);
    return qEcrire(b + ' × ' + a + ' = ?', a*b, b + ' × 10 = ' + b*10 + ' et ' + b + ' × ' + (a - 10) + ' = ' + b*(a - 10) + '. En tout : ' + a*b + '.');
  } });
  registerContenu({ id:'prixVirgule', matiere:'maths', theme:'problemes', nom:'Lire un prix à virgule', ce1:function(lv){
    var e = randInt(1, [5, 9, 19][lv]), c = lv === 2 && rnd() < 0.4 ? randInt(1, 9) : randInt(1, 9)*10, p = e + ',' + (c < 10 ? '0' : '') + c + ' €', t = euroTxt(e*100 + c);
    return qChoisir('Une étiquette indique ' + p + '. C\'est combien ?', t, [euroTxt(c*100 + e > 9900 ? e*100 : c*100 + e), euroTxt((e + 1)*100 + c), c < 10 ? euroTxt(e*100 + c*10) : euroTxt(e*100 + c/10), euroTxt(e*100)], 'Avant la virgule, les euros ; après, les centimes : ' + t + '.');
  } });

  // ---- Problèmes et données ----
  // Une poche de pièces où une seule façon de payer existe (toutes les combinaisons sont essayées).
  function mSomme(pool, n, k){
    for(var g=0;g<400;g++){
      var l = []; for(var i=0;i<n;i++) l.push(pick(pool));
      var bons = cPlusieurs([0,1,2,3,4,5,6].slice(0, n), k), s = bons.reduce(function(t, i){ return t + l[i]; }, 0), vues = {};
      for(var m=1;m<(1 << n);m++){ var t = 0, c = []; for(i=0;i<n;i++) if(m >> i & 1){ t += l[i]; c.push(l[i]); } if(t === s) vues[c.sort(function(x, y){ return x - y; }).join('+')] = 1; }
      if(Object.keys(vues).length === 1) return { l:l, s:s, bons:bons.map(function(i){ return l[i]; }).sort(function(a, b){ return b - a; }) };
    }
    throw new Error('composer une somme : pas de tirage à solution unique');
  }
  function mPayer(reg){ return function(lv){
    var r = reg[lv], x = mSomme(r[0], r[1], r[2]);
    return qToucher('Touche ce qu\'il faut pour payer exactement ' + x.s + ' €.', x.l.map(function(v){ return v + ' €'; }), x.bons.map(function(v){ return v + ' €'; }), x.bons.join(' + ') + ' = ' + x.s + ' €.', { aide:'Il n\'y a qu\'une façon de payer.' });
  }; }
  registerContenu({ id:'payer', matiere:'maths', theme:'problemes', nom:'Payer juste', cp:mPayer([[[1,2,5], 4, 2], [[1,2,5,10], 5, 2], [[1,2,5,10,20], 5, 3]]), ce1:mPayer([[[1,2,5,10,20], 5, 3], [[2,5,10,20,50], 6, 3], [[1,2,5,10,20,50], 6, 4]]) });

  var C_CHOSES = [['pommes','🍎'], ['bananes','🍌'], ['poires','🍐'], ['fraises','🍓'], ['oranges','🍊']], C_ENFANTS = PRENOMS.map(function(p){ return [p.nom, p.f]; });
  // au-delà de 50, ce qu'on gagne dans un jeu : personne n'a 250 bananes
  var C_GAINS = [['points','🎯'], ['étoiles','⭐'], ['pièces','🪙'], ['diamants','💎'], ['cœurs','💖']];
  function mTableau(max, ce1){ return function(lv){
    var L = cPlusieurs(C_ENFANTS, lv ? 3 : 2), C = cPlusieurs(max > 50 ? C_GAINS : C_CHOSES, lv === 2 ? 3 : 2), v = L.map(function(){ var p = []; while(p.length < C.length){ var x = randInt(1, max); if(p.indexOf(x) === -1) p.push(x); } return p; });
    var fig = { type:'tableau', d:{ cols:C, rows:L.map(function(e, i){ return [e[0], v[i]]; }) } }, i = randInt(0, L.length - 1), j = randInt(0, C.length - 1), b = v[i][j];
    var col = v.map(function(l){ return l[j]; }), maxi = Math.max.apply(null, col), t = col.reduce(function(a, x){ return a + x; }, 0), k = rnd();
    if(ce1 && lv && k < 0.4) return qEcrire('Combien y a-t-il ' + deMot(C[j][0]) + ' en tout ?', t, 'On ajoute toute la colonne des ' + C[j][0] + ' : ' + col.join(' + ') + ' = ' + t + '.', { figure:fig });
    if(k < 0.6 && col.filter(function(x){ return x === maxi; }).length === 1){ var q = L[col.indexOf(maxi)][0]; return qChoisir('Qui a le plus ' + deMot(C[j][0]) + ' ?', q, L.map(function(e){ return e[0]; }), q + ' en a ' + maxi + ' : c\'est le plus grand nombre de la colonne.', { figure:fig }); }
    return qEcrire('Combien ' + deMot(C[j][0]) + ' ' + L[i][0] + ' a-t-' + (L[i][1] ? 'elle' : 'il') + ' ?', b, 'On suit la ligne ' + cDe(L[i][0]) + ' jusqu\'à la colonne des ' + C[j][0] + ' : ' + b + '.', { figure:fig });
  }; }
  registerContenu({ id:'tableau', matiere:'maths', theme:'problemes', nom:'Tableau à double entrée', cp:mTableau(9, false), ce1:mTableau(20, true) });
  var C_SONDAGES = [['animal préféré', ['le chat','le chien','le lapin','le poisson']], ['fruit préféré', ['la pomme','la banane','la fraise','la cerise']], ['sport préféré', ['le foot','la danse','le judo','la natation']], ['couleur préférée', ['le rouge','le bleu','le vert','le jaune']]];
  function mBarres(max, ce1){ return function(lv){
    var s = pick(C_SONDAGES), C = s[1].slice(0, lv ? 4 : 3), v = []; while(v.length < C.length){ var x = randInt(1, max); if(v.indexOf(x) === -1) v.push(x); }
    var fig = { type:'diagramme', d:{ titre:cMaj(s[0]) + (v.reduce(function(t, y){ return t + y; }, 0) > 28 ? ' des élèves de l\'école' : ' de la classe'), noms:C, v:v } }, k = rnd(), p = [0,1,2,3].slice(0, C.length), o = cPlusieurs(p, 2), a = v[o[0]] > v[o[1]] ? o[0] : o[1], b = a === o[0] ? o[1] : o[0];
    if(ce1 && lv && k < 0.5) return rnd() < 0.5 ? qEcrire('Combien d\'enfants de plus ont choisi ' + C[a] + ' que ' + C[b] + ' ?', v[a] - v[b], v[a] + ' - ' + v[b] + ' = ' + (v[a] - v[b]) + '.', { figure:fig })
      : qEcrire('Chaque enfant a choisi une seule fois. Combien d\'enfants ont répondu ?', v.reduce(function(t, y){ return t + y; }, 0), 'On ajoute toutes les barres : ' + v.join(' + ') + ' = ' + v.reduce(function(t, y){ return t + y; }, 0) + '.', { figure:fig });
    if(k < 0.65){ var haut = rnd() < 0.5, e = v.indexOf((haut ? Math.max : Math.min).apply(null, v)); return qChoisir('Quelle réponse a été ' + (haut ? 'la plus' : 'la moins') + ' choisie ?', C[e], C, 'C\'est la barre la plus ' + (haut ? 'haute' : 'basse') + ' : ' + C[e] + '.', { figure:fig }); }
    return qEcrire('Combien d\'enfants ont choisi ' + C[a] + ' ?', v[a], 'La barre « ' + C[a] + ' » monte jusqu\'à ' + v[a] + '.', { figure:fig });
  }; }
  registerContenu({ id:'diagramme', matiere:'maths', theme:'problemes', nom:'Diagramme en barres', cp:mBarres(8, false), ce1:mBarres(15, true) });
  function mMotif(unites, loin){ return function(lv){
    var u = pick(unites[lv]), m = suiteDe(u), s = [], i; for(i=0;i<u.length*3;i++) s.push(m[i % u.length]);
    if(loin && lv){ var k = randInt(s.length + 2, lv === 2 ? 20 : 14), ok = m[(k - 1) % u.length]; return qChoisir('Si on continue, quelle sera la ' + k + 'e forme ?', ok, unique(m).concat(SUITE_SYMBOLS), 'Le motif ' + m.join(' ') + ' a ' + u.length + ' formes et se répète : la ' + k + 'e est ' + ok + '.', { figure:{ type:'rangee', d:{ l:s, par:u.length * 3 > 9 ? 6 : 9 } } }); }
    var autre = m.slice().reverse().join(' '), long = m.concat(m[0]).join(' ');
    // le même motif commencé plus loin (🔴 🔺 pour 🔺 🔴) se répète aussi : jamais proposé
    var tourne = (m.join(' ') + ' ' + m.join(' ')).indexOf(autre) !== -1;
    return qChoisir('Quel motif se répète dans cette frise ?', m.join(' '), [tourne ? m[0] + ' ' + m[0] : autre, m.slice(1).concat(SUITE_SYMBOLS.filter(function(x){ return m.indexOf(x) === -1; })[0]).join(' '), long], 'On retrouve trois fois ' + m.join(' ') + '.', { figure:{ type:'rangee', d:{ l:s, par:u.length * 3 > 9 ? 6 : 9 } } });
  }; }
  function suiteDe(u){ var k = unique(u.split('')), s = cPlusieurs(SUITE_SYMBOLS, k.length); return u.split('').map(function(c){ return s[k.indexOf(c)]; }); }
  registerContenu({ id:'motifs', matiere:'maths', theme:'logique', nom:'Motifs qui se répètent', cp:mMotif([['AB'], ['AAB','ABB'], ['ABC']], false), ce1:mMotif([['AAB','ABC'], ['ABB','ABC'], ['ABAC','AABB']], true) });

  // ---- Grandeurs ----
  registerContenu({ id:'balance2', matiere:'maths', theme:'mesures', nom:'Comparer avec une balance',
    cp:function(lv){ var o = cPlusieurs([['la pomme','🍎'], ['la poire','🍐'], ['l\'orange','🍊'], ['le citron','🍋'], ['la balle','🎾'], ['la tasse','☕'], ['la banane','🍌'], ['la tomate','🍅'], ['la pêche','🍑'], ['le kiwi','🥝'], ['l\'œuf','🥚'], ['l\'oignon','🧅']], 2), plus = rnd() < 0.5;
      return qChoisir('Quel objet est le plus ' + (plus ? 'lourd' : 'léger') + ' ?', o[plus ? 0 : 1][0], [o[plus ? 1 : 0][0], 'ils pèsent pareil'], 'Le plateau descend du côté du plus lourd : ' + o[0][0] + '.', { figure:{ type:'plateaux', d:{ bas:o[0], haut:o[1], gauche:rnd() < 0.5 ? 0 : 1 } } }); },
    cpNiveaux:[0],
    ce1:function(){ var o = cPlusieurs(['rouge','bleue','verte','jaune'], 3), d = shuffle([[0, 1], [1, 2]]);
      return qOrdonner('Range les boîtes de la plus lourde à la plus légère.', o, 'Le plateau qui descend porte la boîte la plus lourde : ' + o[0] + ', puis ' + o[1] + ', puis ' + o[2] + '.', { figure:{ type:'pesees', d:{ l:d.map(function(p){ return { lourd:o[p[0]], leger:o[p[1]], gauche:rnd() < 0.5 ? 0 : 1 }; }) } } }); },
    ce1Niveaux:[1] });
  registerContenu({ id:'convertir', matiere:'maths', theme:'mesures', nom:'Convertir des unités', ce1:function(lv){
    var n = randInt(1, lv ? 9 : 5), c = randInt(1, 9)*10;
    if(lv === 0) return pick([function(){ return qEcrire(n + ' m = ? cm', n*100, '1 m = 100 cm, donc ' + n + ' m = ' + n*100 + ' cm.'); }, function(){ return qEcrire(n*10 + ' mm = ? cm', n, '10 mm = 1 cm, donc ' + n*10 + ' mm = ' + n + ' cm.'); }])();
    if(lv === 1) return pick([function(){ return qEcrire(n + ' m ' + c + ' cm = ? cm', n*100 + c, n + ' m = ' + n*100 + ' cm, et ' + n*100 + ' + ' + c + ' = ' + (n*100 + c) + ' : cela fait ' + (n*100 + c) + ' cm.'); }, function(){ return qEcrire(n + ' kg = ? g', n*1000, '1 kg = 1 000 g, donc ' + n + ' kg = ' + n + ' 000 g.'); }])();
    return pick([function(){ return qChoisir((n*100 + c) + ' cm, c\'est…', n + ' m ' + c + ' cm', [c/10 + ' m ' + n*10 + ' cm', (n + 1) + ' m ' + c + ' cm', n + ' m ' + c/10 + ' cm', n*10 + ' m ' + c + ' cm'], n*100 + ' cm = ' + n + ' m, et il reste ' + c + ' cm.'); }, function(){ return qEcrire(n + ' km = ? m', n*1000, '1 km = 1 000 m, donc ' + n + ' km = ' + n + ' 000 m.'); }])();
  } });
  registerContenu({ id:'cmOuM', matiere:'maths', theme:'mesures', nom:'Centimètre ou mètre ?', cpNiveaux:[0], cp:function(){
    return qTrier('En centimètres ou en mètres ? Range chaque chose selon ce qui va le mieux pour la mesurer.', { 'centimètre (cm)':cListe('un crayon|une gomme|un doigt|une cuillère|une fourchette|une petite voiture|un livre|un cahier|une brosse à dents|une tasse|un téléphone|une feuille de papier|une chaussure|un pinceau'), 'mètre (m)':cListe('une maison|une rue|un arbre|un bus|une piscine|un terrain de foot|un train|un avion|une baleine|un immeuble|le couloir de l\'école|une rivière|la cour de l\'école|un pont') }, 6, 'Le centimètre sert pour les petits objets, le mètre pour les grands.');
  } });

  // ---- Espace : un robot sur un quadrillage (aussi en Découverte) ----
  var C_SENS = [['vers le haut', 0, -1], ['vers la droite', 1, 0], ['vers le bas', 0, 1], ['vers la gauche', -1, 0]];
  function robotSuit(x, y, s, prog, libre){
    for(var i=0;i<prog.length;i++){
      if(prog[i] === 'tourne à droite') s = (s + 1) % 4; else if(prog[i] === 'tourne à gauche') s = (s + 3) % 4; else { x += C_SENS[s][1]; y += C_SENS[s][2]; }
      if(!libre && (x < 0 || y < 0 || x > 4 || y > 4)) return null;
    }
    return [x, y, s];
  }
  function robotFigure(x, y, s, lieux){ return { type:'robot', d:{ x:x, y:y, s:s, lieux:lieux || [] } }; }
  function robotTirage(pas, tours){
    for(var g=0;g<2000;g++){
      var x = randInt(0, 4), y = randInt(0, 4), s = randInt(0, 3), p = [], i; for(i=0;i<pas;i++) p.push('avance'); for(i=0;i<tours;i++) p.splice(randInt(1, p.length - 1), 0, pick(['tourne à droite', 'tourne à gauche']));
      var f = robotSuit(x, y, s, p); if(f && !/(tourne à droite,tourne à gauche|tourne à gauche,tourne à droite)/.test(p.join(',')) && (f[0] !== x || f[1] !== y)) return { x:x, y:y, s:s, p:p, f:f };
    }
    throw new Error('robot : pas de trajet');
  }
  function robotArrivee(pas, tours){
    var r = robotTirage(pas, tours), ok = coordLabel(r.f[0], r.f[1]), faux = [[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,-1]].map(function(d){ return [r.f[0] + d[0], r.f[1] + d[1]]; }).filter(function(c){ return c[0] >= 0 && c[1] >= 0 && c[0] < 5 && c[1] < 5; }).map(function(c){ return coordLabel(c[0], c[1]); });
    return qChoisir('Le robot suit ces ordres : ' + r.p.join(', ') + '. Où arrive-t-il ?', ok, shuffle(faux), 'En suivant les ordres un par un, il arrive en ' + ok + '.', { figure:robotFigure(r.x, r.y, r.s), aide:'« Tourne » : il pivote sans changer de case.' });
  }
  // « avance, avance, tourne à gauche » → « avance de 2, tourne à gauche »
  function robotTexte(p, court){ var t = p.join(', ').replace(/avance(, avance)+/g, function(m){ return 'avance de ' + m.split(', ').length; }); return court ? t.replace(/tourne à/g, 'à') : t; }      // court : « à droite » (longs programmes)
  function robotProgramme(pas, tours, court){
    var r = robotTirage(pas, tours), but = coordLabel(r.f[0], r.f[1]), faux = [], g = 0;
    while(faux.length < 2 && g++ < 300){
      var q = r.p.slice(), k = randInt(0, q.length - 1); q[k] = pick(['avance', 'tourne à droite', 'tourne à gauche'].filter(function(o){ return o !== q[k]; })); if(rnd() < 0.3) q.push('avance');
      var f = robotSuit(r.x, r.y, r.s, q, true); if(f[0] === r.f[0] && f[1] === r.f[1]) continue;   // même en sortant du quadrillage, il ne doit pas arriver au but
      if(faux.indexOf(robotTexte(q, court)) === -1) faux.push(robotTexte(q, court));
    }
    return qChoisir('Quel programme amène le robot en ' + but + ' ?', robotTexte(r.p, court), faux, 'Ce programme finit en ' + but + ', les autres non.', { figure:robotFigure(r.x, r.y, r.s), aide:'« ' + (court ? 'À droite' : 'Tourne') + ' » : il pivote sans changer de case.' });
  }
  registerContenu({ id:'programmer', matiere:'maths', theme:'repere', nom:'Programmer un déplacement', cp:function(lv){ return robotProgramme([2, 3, 3][lv], [0, 1, 1][lv] || 1); }, ce1:function(lv){ return robotProgramme([3, 4, 5][lv], [1, 1, 2][lv]); } });
  function mEmpile(R, C, H){
    var g = [], n = 0, r, c; for(r=0;r<R;r++){ g.push([]); for(c=0;c<C;c++){ var h = randInt(1, H); if(r && c) h = Math.min(h, g[r - 1][c - 1]); g[r].push(h); n += h; } }      // jamais plus haut que la pile derrière en biais : on la verrait plus
    return qEcrire('Combien y a-t-il de cubes dans cet assemblage ?', n, 'On compte chaque pile : ' + g.map(function(l){ return l.join(' + '); }).join(' + ') + ' = ' + n + '.', { aide:'Pense aux cubes cachés dessous.', figure:{ type:'cubes', d:{ g:g } } });
  }
  registerContenu({ id:'empiler', matiere:'maths', theme:'solides', nom:'Assemblages de cubes', cp:function(lv){ return [mEmpile(1, 3, 2), mEmpile(1, 4, 3), mEmpile(2, 2, 2)][lv]; }, ce1:function(lv){ return [mEmpile(2, 2, 3), mEmpile(2, 3, 3), mEmpile(3, 3, 3)][lv]; } });
  registerContenu({ id:'enigmesCP', matiere:'maths', theme:'logique', nom:'Petites énigmes', cp:cBanque('enigmesCP', [
    "J'ai 3 côtés. Qui suis-je ? | le triangle | le carré | le rond # Un triangle a 3 côtés.",
    "J'ai 4 côtés tous égaux et 4 angles droits. Qui suis-je ? | le carré | le triangle | le rond # Le carré a 4 côtés de la même longueur et 4 angles droits.",
    "Je suis tout rond et je peux rouler. Qui suis-je ? | la boule | le cube | le carré # Une boule roule dans tous les sens.",
    "J'ai la forme d'un dé. Qui suis-je ? | le cube | la boule | le cône # Un dé est un cube : 6 faces carrées.",
    "J'ai la forme d'un cornet de glace. Qui suis-je ? | le cône | le cube | le cylindre # Un cône a une base ronde et une pointe.",
    "Je suis le nombre juste après 9. Qui suis-je ? | 10 | 8 | 19 # 9 + 1 = 10.",
    "Je suis le double de 4. Qui suis-je ? | 8 | 6 | 44 # 4 + 4 = 8.",
    "J'ai 1 dizaine et 5 unités. Qui suis-je ? | 15 | 51 | 6 # 10 + 5 = 15.",
    "Je suis entre 29 et 31. Qui suis-je ? | 30 | 28 | 32 # 29, 30, 31.",
    "Je suis la moitié de 10. Qui suis-je ? | 5 | 20 | 2 # 5 + 5 = 10.",
    "J'ai 2 dizaines et aucune unité. Qui suis-je ? | 20 | 2 | 12 # 2 dizaines = 20.",
    "J'ai 4 angles droits, 2 grands côtés et 2 petits. Qui suis-je ? | le rectangle | le triangle | le rond # Un rectangle a 2 longueurs et 2 largeurs."]) });
