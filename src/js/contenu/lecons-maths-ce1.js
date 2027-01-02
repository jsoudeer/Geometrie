  // =====================================================================
  //  LEÇONS (bouton « ? », voir pedagogie.js) : une leçon par activité, au niveau en cours.
  //  registerLesson({ title, build(body, U, niveau, unité) }, [unités]) ;
  //  U = outils d'écriture (U.p, U.list, U.tip, U.svg) ; **gras** dans les textes.
  //  Unités : clé d'un écran (« clock-lire ») ou « qcm|<type> ». lecons_check.js vérifie
  //  que chaque activité a sa leçon.
  // =====================================================================

  // ---- petits dessins des leçons ----
  function lsText(svg, x, y, size, txt, color, weight){
    var t = svgText(x, y, size, txt);
    if(color) t.setAttribute('fill', color);
    if(weight) t.setAttribute('font-weight', weight);
    svg.appendChild(t); return t;
  }
  // Horloge : chiffres des heures dedans, minutes dehors (12 → 0, 3 → 15, 6 → 30, 9 → 45 ; toutes les 5 min si all5).
  function lsClock(svg, h, m, all5){
    svg.appendChild(el('circle', { cx:100, cy:100, r:66, fill:'var(--surface)', stroke:'var(--accent)', 'stroke-width':4 }));
    for(var i=1;i<=12;i++){
      var a = (i*30 - 90) * Math.PI/180, big = (i % 3 === 0);
      lsText(svg, 100 + 50*Math.cos(a), 100 + 50*Math.sin(a) + 6, big ? 19 : 14, String(i), big ? 'var(--text)' : 'var(--text-soft)', big ? '800' : '700');
      if(big || all5) lsText(svg, 100 + 84*Math.cos(a), 100 + 84*Math.sin(a) + 4, 11, String((i % 12)*5 === 0 ? '0' : (i % 12)*5) + (all5 ? '' : ' min'), '#c0392b', '800');
    }
    var ha = ((h % 12) + m/60) * 30 - 90, ma = m * 6 - 90;
    svg.appendChild(el('line', { x1:100, y1:100, x2:100 + 30*Math.cos(ha*Math.PI/180), y2:100 + 30*Math.sin(ha*Math.PI/180), stroke:'var(--text)', 'stroke-width':6, 'stroke-linecap':'round' }));
    svg.appendChild(el('line', { x1:100, y1:100, x2:100 + 52*Math.cos(ma*Math.PI/180), y2:100 + 52*Math.sin(ma*Math.PI/180), stroke:'#c0392b', 'stroke-width':3.5, 'stroke-linecap':'round' }));
    svg.appendChild(el('circle', { cx:100, cy:100, r:4, fill:'var(--text)' }));
  }
  // Règle de 0 à n cm (20 px par cm), avec un trait de a à b au-dessus.
  function lsRuler(svg, n, a, b, labels){
    var x0 = 10, cm = 20;
    svg.appendChild(el('rect', { x:x0 - 6, y:40, width:n*cm + 12, height:34, rx:4, fill:'var(--surface2)', stroke:'var(--text)', 'stroke-width':1.5 }));
    for(var i=0;i<=n*2;i++){
      var x = x0 + i*cm/2, full = i % 2 === 0;
      svg.appendChild(el('line', { x1:x, y1:40, x2:x, y2:full ? 54 : 48, stroke:'var(--text)', 'stroke-width':1.3 }));
      if(full && (labels === 'all' || i === 0 || i/2 === n || (labels === 'mid' && i/2 === n/2))) lsText(svg, x, 68, 11, String(i/2));
    }
    if(b !== undefined){
      svg.appendChild(el('line', { x1:x0 + a*cm, y1:28, x2:x0 + b*cm, y2:28, stroke:'#c0392b', 'stroke-width':4, 'stroke-linecap':'round' }));
      [a, b].forEach(function(v){ svg.appendChild(el('line', { x1:x0 + v*cm, y1:22, x2:x0 + v*cm, y2:40, stroke:'#c0392b', 'stroke-width':1.2, 'stroke-dasharray':'3,2' })); });
    }
  }
  // Grille de cases (cases coloriées « 1 »), avec un axe éventuel.
  function lsGrid(svg, rows, x0, y0, c, color, axis){
    rows.forEach(function(row, r){ row.split('').forEach(function(ch, k){
      svg.appendChild(el('rect', { x:x0 + k*c, y:y0 + r*c, width:c, height:c, fill:ch === '1' ? (color || 'var(--accent2)') : (ch === '2' ? 'var(--accent)' : 'var(--surface)'), stroke:'var(--text)', 'stroke-width':1 }));
    }); });
    if(axis) svg.appendChild(el('line', { x1:axis[0], y1:axis[1], x2:axis[2], y2:axis[3], stroke:'#d33', 'stroke-width':3 }));
  }
  // Plaque (100), barre (10), cube (1).
  function lsBlocks(svg, p, b, u){
    var x = 8, s = 6, i, j, k;
    for(k=0;k<p;k++){ for(i=0;i<10;i++) for(j=0;j<10;j++) svg.appendChild(el('rect', { x:x + j*s, y:12 + i*s, width:s, height:s, fill:'var(--accent2)', stroke:'var(--text)', 'stroke-width':.5 })); x += 10*s + 8; }
    for(k=0;k<b;k++){ for(i=0;i<10;i++) svg.appendChild(el('rect', { x:x, y:12 + i*s, width:s, height:s, fill:'var(--accent)', stroke:'var(--text)', 'stroke-width':.5 })); x += s + 6; }
    for(k=0;k<u;k++){ svg.appendChild(el('rect', { x:x, y:12 + 9*s, width:s, height:s, fill:'var(--accent3)', stroke:'var(--text)', 'stroke-width':.5 })); x += s + 4; }
  }
  // Disque partagé en n parts, k coloriées.
  function lsPie(svg, cx, cy, r, n, k){
    for(var i=0;i<n;i++){
      var a0 = -Math.PI/2 + i*2*Math.PI/n, a1 = -Math.PI/2 + (i+1)*2*Math.PI/n;
      svg.appendChild(el('path', { d:'M ' + cx + ' ' + cy + ' L ' + (cx + r*Math.cos(a0)) + ' ' + (cy + r*Math.sin(a0)) + ' A ' + r + ' ' + r + ' 0 0 1 ' + (cx + r*Math.cos(a1)) + ' ' + (cy + r*Math.sin(a1)) + ' Z',
        fill:i < k ? 'var(--accent)' : 'var(--surface)', stroke:'var(--text)', 'stroke-width':2 }));
    }
  }
  // Droite graduée : de v0, pas « step », 10 graduations, flèche sur l'indice « at ».
  function lsNumberLine(svg, v0, step, at){
    var x0 = 14, w = 21;
    svg.appendChild(el('line', { x1:x0 - 6, y1:40, x2:x0 + 10*w + 6, y2:40, stroke:'var(--text)', 'stroke-width':2 }));
    for(var i=0;i<=10;i++){
      svg.appendChild(el('line', { x1:x0 + i*w, y1:33, x2:x0 + i*w, y2:47, stroke:'var(--text)', 'stroke-width':i % 5 === 0 ? 2.2 : 1.2 }));
      if(i === 0 || i === 10 || i === 5) lsText(svg, x0 + i*w, 63, 11, String(v0 + i*step));
    }
    if(at !== undefined){
      lsText(svg, x0 + at*w, 24, 14, '⬇', '#c0392b');
      lsText(svg, x0 + at*w, 80, 12, String(v0 + at*step), '#c0392b', '800');
    }
  }

  // ===================== Heure et temps =====================
  registerLesson({ title:'Lire l\'heure', build:function(body, U, lv, unit){
    var regler = unit === 'clock-regler', choix = unit === 'qcm|horlogeChoix';
    U.svg(body, '-12 -12 224 224', 'Horloge : les heures sont écrites dedans, les minutes en rouge dehors', function(svg){ lsClock(svg, lv === 0 ? 6 : lv === 1 ? 9 : 4, lv === 0 ? 30 : lv === 1 ? 15 : 40, lv === 2); });
    U.list(body, [
      'La **petite aiguille** (noire, courte) montre les **heures**.',
      'La **grande aiguille** (rouge, longue) montre les **minutes**.',
      'Les nombres **12, 3, 6 et 9** sont sur les quatre bords : en haut, à droite, en bas, à gauche.',
      'Pour les minutes, la grande aiguille sur **12 = 0 min**, sur **3 = 15 min**, sur **6 = 30 min**, sur **9 = 45 min**.'
    ]);
    if(lv === 0) U.p(body, 'Exemple dessiné : la petite aiguille est entre le 6 et le 7, la grande sur le 6 : il est **6 h 30** (six heures et demie).');
    if(lv >= 1) U.list(body, [ '**et quart** = 15 min ; **et demie** = 30 min ; **moins le quart** = 45 min (il manque 15 min pour l\'heure suivante).',
      lv === 1 ? 'Exemple dessiné : 9 h 15, « neuf heures et quart ».' : 'Entre deux nombres, la grande aiguille avance de **5 minutes** : on compte de 5 en 5 (5, 10, 15, 20…).' ]);
    if(lv === 2){
      U.p(body, 'Exemple dessiné : la grande aiguille est sur le 8 : 8 × 5 = **40 min**. La petite a dépassé le 4 : il est **4 h 40**.');
      if(!regler && !choix) U.tip(body, 'L\'après-midi et le soir, on ajoute 12 : 3 h de l\'après-midi = **15 h**, 8 h du soir = **20 h**.');
      if(regler) U.tip(body, '15 h se place comme 3 h sur le cadran (15 − 12 = 3).');
    }
    if(regler) U.tip(body, 'Place d\'abord la **grande** aiguille (les minutes), puis la **petite** (l\'heure). À la demie, la petite est à mi-chemin entre deux nombres.');
    else U.tip(body, 'Lis toujours la **petite** aiguille en premier : c\'est le dernier nombre qu\'elle a dépassé.');
  } }, ['clock-lire', 'clock-regler', 'qcm|heure', 'qcm|horlogeChoix']);

  registerLesson({ title:'Calculer une durée', build:function(body, U, lv){
    U.list(body, [ '**1 heure = 60 minutes**.', 'Une **demi-heure** = 30 minutes ; un **quart d\'heure** = 15 minutes.' ]);
    U.p(body, 'Pour trouver l\'heure de **fin** : on part du début et on **ajoute** la durée. Pour trouver la **durée** : on compte de l\'heure de début jusqu\'à l\'heure de fin.');
    if(lv === 0) U.p(body, 'Exemple : le film commence à 3 h et dure 2 h. 3 h + 2 h = **5 h**.');
    if(lv === 1) U.p(body, 'Exemple : de 2 h 15 à 3 h 00, il y a 45 min ; de 3 h 00 à 3 h 30, encore 30 min.');
    if(lv === 2) U.p(body, 'Exemple : 9 h 40 + 30 min. Jusqu\'à 10 h il manque 20 min ; il reste 10 min : il est **10 h 10**. On passe par l\'heure ronde !');
    U.tip(body, 'Ajoute d\'abord les **heures**, puis les **minutes**. Si les minutes dépassent 60, on gagne une heure.');
  } }, ['qcm|duree']);

  registerLesson({ title:'Le calendrier', build:function(body, U, lv){
    U.p(body, 'Une **semaine** a **7 jours** : lundi, mardi, mercredi, jeudi, vendredi, samedi, dimanche. Après dimanche, on revient à lundi.');
    if(lv >= 1) U.p(body, 'Une **année** a **12 mois** : janvier, février, mars, avril, mai, juin, juillet, août, septembre, octobre, novembre, décembre. Après décembre, on revient à janvier.');
    if(lv === 2) U.p(body, '« Dans 4 jours » : on avance de 4 jours dans la liste. « Il y a 3 jours » : on recule de 3.');
    U.tip(body, 'Récite la liste dans ta tête et compte sur tes doigts à chaque jour (ou mois) que tu passes.');
  } }, ['qcm|calendrier']);

  // ===================== Mesures =====================
  registerLesson({ title:'Mesurer avec la règle', build:function(body, U, lv){
    U.svg(body, '0 0 220 82', 'Règle : le trait rouge part du 0 et s\'arrête au 4 : il mesure 4 cm', function(svg){ lsRuler(svg, 10, 0, 4, 'all'); });
    U.list(body, [ 'On place le **0** de la règle au **début** du trait.', 'On lit le nombre au **bout** du trait : c\'est sa longueur en **cm**.' ]);
    if(lv === 2) U.list(body, [ 'Si le trait ne part pas du 0 : on fait **fin − début**. Exemple : de 2 à 7, il mesure 7 − 2 = **5 cm**.',
      'Les petits traits entre deux nombres sont les **demi-centimètres** (« et demi »).' ]);
    U.tip(body, 'Vérifie toujours où commence le trait avant de lire la fin !');
  } }, ['measure']);

  registerLesson({ title:'Estimer une longueur', build:function(body, U){
    U.svg(body, '0 0 220 82', 'Règle de 10 cm : seuls 0, 5 et 10 sont écrits', function(svg){ lsRuler(svg, 10, undefined, undefined, 'mid'); });
    U.list(body, [ 'La règle mesure **10 cm**. Son **milieu**, c\'est **5 cm**.', 'Un trait qui s\'arrête avant le milieu mesure **moins de 5 cm** ; après le milieu, **plus de 5 cm**.',
      '1 cm, c\'est à peu près la largeur de l\'ongle de ton petit doigt.' ]);
    U.tip(body, 'Coupe la règle en deux, puis encore en deux dans ta tête : 2 ou 3 cm, c\'est un petit quart de la règle.');
  } }, ['estimate']);

  registerLesson({ title:'Unités de longueur', build:function(body, U, lv){
    U.list(body, [ '**mm** (millimètre) : tout petit, l\'épaisseur d\'une pièce.', '**cm** (centimètre) : un crayon, une gomme.', '**m** (mètre) : une porte, une classe, un arbre.', '**km** (kilomètre) : la distance entre deux villes.' ]);
    if(lv >= 1) U.p(body, 'Du plus petit au plus grand : **mm < cm < m < km**.');
    if(lv >= 1) U.list(body, [ '**1 cm = 10 mm**', '**1 m = 100 cm**', '**1 km = 1 000 m**' ]);
    if(lv === 2) U.p(body, 'Exemple : 3 m = 3 × 100 cm = **300 cm**. Pour comparer, on met les deux longueurs dans la **même unité**.');
  } }, ['qcm|mesures']);

  registerLesson({ title:'Le périmètre', build:function(body, U, lv){
    U.svg(body, '0 0 220 110', 'Rectangle de 4 carreaux sur 2 : on compte les carreaux tout autour', function(svg){
      lsGrid(svg, ['0000', '0000'], 70, 20, 20);
      svg.appendChild(el('rect', { x:70, y:20, width:80, height:40, fill:'none', stroke:'#c0392b', 'stroke-width':4 }));
      lsText(svg, 110, 14, 12, '4'); lsText(svg, 110, 78, 12, '4'); lsText(svg, 60, 45, 12, '2'); lsText(svg, 160, 45, 12, '2');
      lsText(svg, 110, 100, 13, '4 + 2 + 4 + 2 = 12', '#c0392b', '800');
    });
    U.p(body, 'Le **périmètre**, c\'est la longueur du **tour** de la figure : on **ajoute tous ses côtés**.');
    if(lv === 0) U.tip(body, 'Sur le quadrillage, suis le bord avec ton doigt et compte les côtés des carreaux.');
    if(lv === 1) U.tip(body, 'Un rectangle a 2 longueurs et 2 largeurs : longueur + largeur + longueur + largeur. Un carré a 4 côtés égaux : côté + côté + côté + côté.');
    if(lv === 2) U.tip(body, 'Si tous les côtés sont égaux, on multiplie : un hexagone de côté 3 cm a 6 côtés : 6 × 3 = **18 cm**.');
  } }, ['qcm|perimetre']);

  // ===================== Formes =====================
  registerLesson({ title:'Les formes : côtés et sommets', build:function(body, U, lv, unit){
    U.list(body, [ 'Un **côté** est un trait droit du bord. Un **sommet** est un coin, là où deux côtés se rejoignent.',
      '**Triangle** : 3 côtés, 3 sommets.', '**Carré** : 4 côtés **égaux**, 4 angles droits.', '**Rectangle** : 4 côtés (2 longs, 2 courts), 4 angles droits.' ].concat(lv >= 1 ? [
      '**Pentagone** : 5 côtés. **Hexagone** : 6 côtés.', '**Cercle** : rond, **aucun côté**, aucun sommet.' ] : []).concat(lv === 2 ? [ '**Losange** : 4 côtés égaux, mais il est penché (pas d\'angle droit).' ] : []));
    if(unit === 'qcm|intrus') U.tip(body, 'Compte les côtés de **chaque** forme (A, B, C, D) : trois ont le même nombre, l\'intrus est celle qui est différente.');
    else if(unit === 'qcm|chasse' || unit === 'qcm|image') U.tip(body, 'Compte dans un ordre (de gauche à droite, ligne par ligne) et touche chaque forme du doigt pour n\'en oublier aucune et ne pas la compter deux fois.');
    else U.tip(body, 'Mets ton doigt sur un coin et fais le tour : compte à chaque coin (sommets) ou à chaque trait (côtés).');
  } }, ['qcm|sides', 'qcm|vertices', 'qcm|name', 'qcm|intrus', 'qcm|chasse', 'qcm|image']);

  registerLesson({ title:'Les angles', build:function(body, U, lv){
    U.svg(body, '0 0 220 80', 'Trois angles : aigu, droit, obtus', function(svg){
      [[20, 50, 'aigu'], [90, 90, 'droit'], [150, 130, 'obtus']].forEach(function(a, i){
        var x = 18 + i*72, y = 62, r = (a[1]) * Math.PI/180;
        svg.appendChild(el('polyline', { points:(x + 46) + ',' + y + ' ' + x + ',' + y + ' ' + (x + 46*Math.cos(-r)) + ',' + (y + 46*Math.sin(-r)), fill:'none', stroke:'var(--text)', 'stroke-width':3, 'stroke-linejoin':'round' }));
        if(a[1] === 90) svg.appendChild(el('rect', { x:x, y:y - 10, width:10, height:10, fill:'none', stroke:'#c0392b', 'stroke-width':1.5 }));
        lsText(svg, x + 22, 78, 11, a[2], 'var(--text)', '800');
      });
    });
    U.list(body, [ 'Un **angle droit** a la forme du **coin d\'une feuille**.', 'Un angle **aigu** est plus **fermé** que le coin.', 'Un angle **obtus** est plus **ouvert** que le coin.' ]);
    U.tip(body, 'Pour comparer deux angles, regarde l\'**écart** entre les deux traits, pas leur longueur. Tu peux poser le coin d\'une feuille dessus.');
  } }, ['qcm|angle']);

  registerLesson({ title:'Des points alignés', build:function(body, U){
    U.p(body, 'Des points sont **alignés** quand on peut poser **une seule règle** qui les touche **tous** en même temps : ils sont sur une même droite.');
    U.list(body, [ 'Sur une même **ligne** ou une même **colonne** du quadrillage : alignés.', 'En **diagonale** : il faut avancer **toujours du même pas** (par exemple 1 case à droite et 1 case en haut à chaque fois).' ]);
    U.tip(body, 'Pose un crayon bien droit sur l\'écran pour vérifier.');
  } }, ['qcm|align']);

  registerLesson({ title:'Le milieu d\'un segment', build:function(body, U){
    U.p(body, 'Le **milieu** d\'un segment est le point qui est à la **même distance des deux bouts**.');
    U.tip(body, 'Compte les cases d\'un bout à l\'autre. Avec 3 cases, le milieu est la 2e ; avec 5 cases, la 3e. Avec un nombre pair de cases (2, 4), le milieu tombe **entre** deux cases.');
  } }, ['qcm|milieu']);

  registerLesson({ title:'Déformer une forme', build:function(body, U){
    U.list(body, [ '**Rectangle** : 4 angles droits, côtés opposés égaux.', '**Losange** : 4 côtés égaux.', '**Parallélogramme** : côtés opposés égaux et parallèles (il est penché).',
      '**Triangle isocèle** : 2 côtés égaux.', '**Triangle rectangle** : 1 angle droit.' ]);
    U.tip(body, 'Regarde les mesures qui s\'affichent quand tu bouges un coin : rends égales celles qui doivent l\'être.');
  } }, ['deform']);

  registerLesson({ title:'Reproduire un modèle', build:function(body, U, lv, unit){
    U.list(body, [ 'Travaille **ligne par ligne** : regarde la 1re ligne du modèle, puis la même ligne de ta grille.', 'Pour chaque case, compte sa place : « 2e case de la 3e ligne ».' ]);
    if(unit === 'atelier-erreur') U.tip(body, 'Il y a deux sortes d\'erreurs : une case **coloriée en trop** dans la copie, ou une case **oubliée**. Compare case par case.');
    else U.tip(body, 'Mets un doigt sur le modèle et un doigt sur ta grille, et avance-les ensemble.');
  } }, ['atelier-copie', 'atelier-erreur']);

  // ===================== Symétrie =====================
  registerLesson({ title:'Compléter une symétrie', build:function(body, U){
    U.svg(body, '0 0 200 110', 'Figure symétrique : chaque case coloriée a sa jumelle de l\'autre côté de la ligne rouge', function(svg){
      lsGrid(svg, ['010010', '110011', '001100', '010010'], 40, 10, 20, null, [100, 4, 100, 96]);
    });
    U.list(body, [ 'La ligne rouge est un **miroir** : chaque case coloriée a sa **jumelle** de l\'autre côté.', 'La jumelle est sur la **même ligne**, à la **même distance** de la ligne rouge.',
      'Une case **collée** à la ligne a sa jumelle **collée** de l\'autre côté ; une case **loin** de la ligne a sa jumelle **loin** aussi.' ]);
    U.tip(body, 'Imagine que tu plies la feuille sur la ligne rouge : les deux moitiés doivent se recouvrir exactement.');
  } }, ['atelier-sym', 'qcm|symVisuel']);

  registerLesson({ title:'Les axes de symétrie', build:function(body, U, lv){
    U.svg(body, '0 0 200 100', 'Un rectangle et ses deux axes de symétrie en pointillés', function(svg){
      svg.appendChild(el('rect', { x:50, y:20, width:100, height:60, fill:'var(--accent2)', 'fill-opacity':.5, stroke:'var(--accent)', 'stroke-width':3 }));
      svg.appendChild(el('line', { x1:100, y1:10, x2:100, y2:90, stroke:'#d33', 'stroke-width':2.5, 'stroke-dasharray':'6,4' }));
      svg.appendChild(el('line', { x1:40, y1:50, x2:160, y2:50, stroke:'#d33', 'stroke-width':2.5, 'stroke-dasharray':'6,4' }));
    });
    U.p(body, 'Une droite est un **axe de symétrie** si, en **pliant** la figure le long de cette droite, les **deux moitiés se recouvrent exactement**.');
    U.list(body, [ '**Rectangle** : 2 axes (par les milieux des côtés), pas ses diagonales.', '**Carré** : 4 axes (les 2 milieux et les 2 diagonales).',
      '**Triangle isocèle** : 1 axe, de la pointe au milieu de la base.', '**Cercle** : toutes les droites qui passent par son **centre**.' ]);
    U.tip(body, 'Pour chaque ligne, regarde une case coloriée d\'un côté : sa jumelle de l\'autre côté est-elle coloriée aussi ?');
  } }, ['atelier-axe', 'qcm|symVrai']);

  // ===================== Repérage =====================
  registerLesson({ title:'Se repérer sur un quadrillage', build:function(body, U){
    U.svg(body, '0 0 200 120', 'Quadrillage : colonnes A, B, C, D et lignes 1, 2, 3 ; le point est en C2', function(svg){
      for(var r=0;r<3;r++) for(var c=0;c<4;c++) svg.appendChild(el('rect', { x:50 + c*28, y:12 + r*28, width:28, height:28, fill:(c === 2 && r === 1) ? 'var(--accent2)' : 'var(--surface)', stroke:'var(--text)', 'stroke-width':1 }));
      'ABCD'.split('').forEach(function(l, c){ lsText(svg, 64 + c*28, 112, 12, l, 'var(--text)', '800'); });
      for(r=0;r<3;r++) lsText(svg, 40, 31 + r*28, 12, String(3 - r), 'var(--text)', '800');
      svg.appendChild(el('circle', { cx:120, cy:54, r:6, fill:'#c0392b' }));
    });
    U.list(body, [ 'On lit d\'abord la **lettre** de la **colonne** (en bas), puis le **numéro** de la **ligne** (sur le côté).', 'Exemple dessiné : colonne **C**, ligne **2** : c\'est la case **C2**.' ]);
    U.tip(body, 'Descends tout droit avec ton doigt jusqu\'à la lettre, puis va sur le côté jusqu\'au numéro.');
  } }, ['qcm|coord', 'qcm|coordFind']);

  registerLesson({ title:'Suivre des flèches', build:function(body, U, lv, unit){
    U.list(body, [ 'Chaque flèche = **une case** dans sa direction : ➡ droite, ⬅ gauche, ⬆ haut, ⬇ bas.', 'On part du **Départ** et on suit les flèches **une par une**, dans l\'ordre.' ]);
    if(unit === 'qcm|decodage') U.tip(body, 'Compte combien de cases il faut aller à droite ou à gauche, puis en haut ou en bas, pour aller du départ à l\'arrivée. Le bon trajet a exactement ces flèches.');
    else U.tip(body, 'Pose ton doigt sur le départ et déplace-le d\'une case à chaque flèche.');
  } }, ['qcm|codage', 'qcm|decodage']);

  // ===================== Solides =====================
  registerLesson({ title:'Les solides', build:function(body, U, lv, unit){
    U.list(body, [ '**Cube** : 6 faces carrées, toutes pareilles.', '**Pavé droit** : 6 faces rectangulaires (comme une boîte à chaussures).', '**Cylindre** : 2 disques et un tour qui roule (une boîte de conserve).',
      '**Cône** : un disque et une pointe (un cornet de glace).', '**Boule** : toute ronde, elle roule partout.' ].concat(lv >= 1 ? [ '**Pyramide** : une base et des triangles qui se rejoignent en pointe.' ] : []));
    if(unit === 'qcm|solideCompte'){
      U.list(body, [ 'Une **face** est une surface plate. Un **sommet** est une pointe. Une **arête** est un bord (un trait entre deux faces).',
        'Cube et pavé : **6 faces, 8 sommets, 12 arêtes**.', 'Pyramide à base carrée : **5 faces, 5 sommets, 8 arêtes**.' ].concat(lv >= 1 ? [ 'Tétraèdre (pyramide à base triangulaire) : **4 faces, 4 sommets, 6 arêtes**.' ] : []));
      U.tip(body, 'Les traits en **pointillés** sont les arêtes cachées derrière : il faut les compter aussi !');
    } else U.tip(body, 'Demande-toi : a-t-il des faces plates ? Est-ce qu\'il peut rouler ? Combien de pointes ?');
  } }, ['qcm|solideNom', 'qcm|solideCompte']);

  registerLesson({ title:'Patron et solide', build:function(body, U){
    U.list(body, [ 'Un **patron** est le solide **déplié** à plat, comme une boîte en carton ouverte.', 'Un **cube** a **6 faces** carrées : son patron a 6 carrés.',
      'Quand on plie, chaque face doit trouver sa place : **pas de trou**, et **pas deux faces l\'une sur l\'autre**.' ]);
    U.tip(body, 'Choisis un carré pour le fond, puis plie les autres autour dans ta tête : lequel fait le dessus ? Lequel les côtés ?');
  } }, ['net']);

  // ===================== Logique =====================
  registerLesson({ title:'Les suites', build:function(body, U, lv, unit){
    if(unit === 'qcm|suiteNombres'){
      U.p(body, 'Dans une suite, on avance (ou on recule) **du même nombre** à chaque fois.');
      U.p(body, 'Exemple : 4, 7, 10, 13… : on ajoute **3** à chaque fois, le suivant est **16**.');
      U.tip(body, 'Calcule l\'écart entre deux nombres voisins. Vérifie qu\'il est le même partout, puis applique-le au nombre manquant.');
    } else {
      U.p(body, 'Un **motif** se répète toujours dans le même ordre. Exemple : 🔴 🟦 🔴 🟦 🔴 … → le suivant est 🟦.');
      U.tip(body, 'Trouve le petit groupe qui se répète (2, 3 ou 4 formes), puis continue-le.');
    }
  } }, ['qcm|suiteFormes', 'qcm|suiteNombres']);

  registerLesson({ title:'Résoudre une énigme', build:function(body, U){
    U.list(body, [ 'Lis l\'énigme **deux fois**.', 'Chaque phrase est un **indice** : pour chaque réponse proposée, vérifie si elle respecte **tous** les indices.', 'Barre dans ta tête celles qui ne vont pas : il en reste une.' ]);
  } }, ['qcm|enigme']);

  // ===================== Nombres =====================
  registerLesson({ title:'Unités, dizaines, centaines', build:function(body, U, lv, unit){
    U.svg(body, '0 0 220 80', 'Une plaque (100), deux barres (10 chacune) et trois cubes (1 chacun) : 123', function(svg){ lsBlocks(svg, 1, 2, 3); lsText(svg, 180, 30, 14, '= 123', 'var(--text)', '800'); });
    U.list(body, [ 'Un **cube** = **1** (unité).', 'Une **barre** = **10** cubes (une dizaine).', 'Une **plaque** = **100** cubes (une centaine).' ]);
    U.p(body, 'Dans **123** : 1 centaine, 2 dizaines, 3 unités. On lit les chiffres de gauche à droite : **centaines, dizaines, unités**.');
    if(unit === 'qcm|comptage' && lv === 0) U.tip(body, 'Pour compter des objets : touche-les un par un et compte à voix basse, ou fais des paquets de 2 ou de 5.');
    else U.tip(body, 'Compte d\'abord les plaques (100, 200…), puis les barres (de 10 en 10), puis les cubes. S\'il n\'y a aucune barre, le chiffre des dizaines est **0** !');
  } }, ['qcm|comptage', 'qcm|blocs1000', 'qcm|numeration']);

  registerLesson({ title:'Lire une droite graduée', build:function(body, U, lv){
    var v0 = lv === 0 ? 0 : lv === 1 ? 0 : 100, step = lv === 0 ? 1 : lv === 1 ? 10 : 10;
    U.svg(body, '0 0 240 90', 'Droite graduée : la flèche montre ' + (v0 + 7*step), function(svg){ lsNumberLine(svg, v0, step, 7); });
    U.list(body, [ 'Trouve le **pas** : de combien on avance d\'un trait au suivant ?', 'Pour le trouver, prends deux nombres écrits et partage l\'écart par le nombre de petits intervalles entre eux.',
      'Ensuite, compte les traits depuis un nombre écrit jusqu\'à la flèche.' ]);
    U.p(body, 'Exemple dessiné : de ' + v0 + ' à ' + (v0 + 5*step) + ' il y a 5 intervalles, donc on avance de **' + step + '** à chaque trait ; la flèche est au 7e trait : **' + (v0 + 7*step) + '**.');
  } }, ['qcm|droite']);

  registerLesson({ title:'Comparer des nombres', build:function(body, U, lv){
    U.list(body, [ '**<** se lit « plus petit que » ; **>** « plus grand que » ; **=** « égal à ».', 'La **pointe** du signe montre le plus **petit** nombre ; le côté **ouvert** est tourné vers le plus **grand**.' ]);
    U.p(body, 'Pour comparer deux nombres, on regarde d\'abord les **dizaines** : 42 > 38 car 4 dizaines > 3 dizaines.');
    if(lv >= 1) U.tip(body, 'S\'il y a des additions, calcule **chaque côté** d\'abord, puis compare les deux résultats.');
  } }, ['qcm|compare']);

  registerLesson({ title:'L\'ordre des nombres', build:function(body, U, lv){
    U.list(body, [ 'Le nombre **juste après** : on ajoute 1. Le nombre **juste avant** : on enlève 1.', 'Après 39 vient **40** ; avant 60 vient **59** : attention au changement de dizaine !' ].concat(lv >= 1 ? [
      'Un nombre est **pair** s\'il se termine par **0, 2, 4, 6 ou 8**.' ] : []));
    U.tip(body, 'Pour trouver le plus grand, compare d\'abord les centaines, puis les dizaines, puis les unités.');
  } }, ['qcm|ordre']);

  registerLesson({ title:'Ajouter ou enlever 10, 100', build:function(body, U, lv){
    U.list(body, [ '**+ 10** : le chiffre des **dizaines** augmente de 1. 34 + 10 = **44**.', '**− 10** : le chiffre des dizaines diminue de 1. 34 − 10 = **24**.' ].concat(lv >= 1 ? [
      '**+ 100** : le chiffre des **centaines** augmente de 1. 250 + 100 = **350**.' ] : []));
    if(lv === 2) U.tip(body, 'Attention au passage : 395 + 10 = **405** (9 dizaines + 1 = 10 dizaines = une centaine de plus). 399 + 1 = **400**.');
    else U.tip(body, 'Le chiffre des unités ne bouge pas quand on ajoute 10 ou 100.');
  } }, ['qcm|plusMoins']);

  registerLesson({ title:'Encadrer et arrondir', build:function(body, U, lv){
    U.p(body, '**Encadrer** à la dizaine : 47 est entre **40** et **50**.');
    if(lv >= 1) U.p(body, '**Arrondir** : on prend la dizaine **la plus proche**. 43 → **40** ; 47 → **50**. Si le chiffre des unités est **5**, on arrondit au-dessus : 45 → **50**.');
    if(lv === 2) U.p(body, 'À la centaine : 380 est entre **300** et **400**, et il s\'arrondit à **400** (plus proche).');
    U.tip(body, 'Place le nombre sur une droite graduée dans ta tête : de quelle borne est-il le plus près ?');
  } }, ['qcm|encadrer']);

  registerLesson({ title:'Écrire les nombres en lettres', build:function(body, U, lv){
    U.list(body, [ 'dix, vingt, trente, quarante, cinquante, soixante.', 'On relie les mots par un **trait d\'union** : vingt-trois, quarante-huit. Avec 1 : vingt **et** un.' ].concat(lv >= 1 ? [
      '**soixante-dix** = 60 + 10 = 70 ; soixante-quinze = 75.', '**quatre-vingts** = 4 × 20 = 80 ; **quatre-vingt-dix** = 90 ; quatre-vingt-dix-sept = 97.' ] : []).concat(lv === 2 ? [
      '**cent** = 100 ; deux **cents** (avec un s quand rien ne suit) ; deux cent trois (sans s).' ] : []));
    U.tip(body, 'Découpe le nombre : 274 = deux cent + soixante + quatorze.');
  } }, ['qcm|lettres']);

  registerLesson({ title:'Les fractions', build:function(body, U, lv){
    U.svg(body, '0 0 220 90', 'Deux disques : la moitié (1 part sur 2) et le quart (1 part sur 4)', function(svg){
      lsPie(svg, 55, 42, 34, 2, 1); lsPie(svg, 165, 42, 34, 4, 1);
      lsText(svg, 55, 88, 12, '1/2 = la moitié', 'var(--text)', '800'); lsText(svg, 165, 88, 12, '1/4 = le quart', 'var(--text)', '800');
    });
    U.list(body, [ 'La figure est coupée en **parts égales**.', 'Le **nombre du bas** = en combien de parts on a coupé ; le **nombre du haut** = combien de parts on colorie.',
      '**la moitié** = 1/2 ; **le quart** = 1/4 ; **les trois quarts** = 3/4.' ].concat(lv >= 1 ? [ '**le tiers** = 1/3 ; **les deux tiers** = 2/3.' ] : []));
    if(lv === 2) U.tip(body, '2/4, c\'est la même chose que 1/2 : la moitié de la figure est coloriée.');
  } }, ['atelier-fraction', 'qcm|fraction']);

  // ===================== Calcul =====================
  registerLesson({ title:'Additionner', build:function(body, U, lv){
    U.list(body, [ 'Pars du **plus grand** nombre et avance du plus petit : 3 + 8 → 8, 9, 10, 11.', 'Passe par **10** : 8 + 5 = 8 + 2 + 3 = 10 + 3 = **13**.', 'Utilise les **doubles** : 6 + 7 = 6 + 6 + 1 = **13**.' ]);
    if(lv === 2) U.tip(body, 'Dans « 7 + ? = 12 », cherche ce qu\'il manque : 12 − 7 = **5**.');
  } }, ['qcm|calc']);

  registerLesson({ title:'Soustraire', build:function(body, U, lv){
    U.list(body, [ 'Enlever, c\'est **reculer** : 9 − 3 → 8, 7, 6.', 'Ou **compter de l\'un à l\'autre** : de 5 à 9, il y a 4. Donc 9 − 5 = **4**.', 'Passe par **10** : 13 − 5 = 13 − 3 − 2 = 10 − 2 = **8**.' ]);
    if(lv === 2) U.tip(body, 'Avec des grands nombres, enlève d\'abord les dizaines, puis les unités : 52 − 17 = 52 − 10 − 7 = 42 − 7 = **35**.');
  } }, ['qcm|soustraction']);

  registerLesson({ title:'Doubles et moitiés', build:function(body, U, lv){
    U.list(body, [ 'Le **double**, c\'est le nombre **ajouté à lui-même** : le double de 6 = 6 + 6 = **12**.', 'La **moitié**, c\'est **partager en 2** parts égales : la moitié de 12 = **6** (car 6 + 6 = 12).' ]);
    U.p(body, 'Doubles à connaître : 1→2, 2→4, 3→6, 4→8, 5→10, 6→12, 7→14, 8→16, 9→18, 10→20.');
    if(lv === 2) U.tip(body, 'Découpe : le double de 34 = double de 30 (60) + double de 4 (8) = **68**. Avec les centaines : double de 300 = **600** ; moitié de 800 = **400** ; moitié de 300 = **150**.');
  } }, ['qcm|doubleMoitie']);

  registerLesson({ title:'Les compléments', build:function(body, U, lv){
    U.p(body, 'Le **complément**, c\'est ce qu\'il **manque** pour arriver au nombre voulu.');
    U.p(body, 'Les amoureux de **10** : 1+9, 2+8, 3+7, 4+6, 5+5.');
    if(lv === 1) U.tip(body, 'Pour 20 : 13 + ? = 20. De 13 à 20 : 7 (car 3 + 7 = 10).');
    if(lv === 2) U.tip(body, 'Pour 100 : 65 + ? = 100. De 65 à 70 : 5 ; de 70 à 100 : 30. Total : **35**.');
  } }, ['qcm|complement']);

  registerLesson({ title:'Les tables de multiplication', build:function(body, U, lv){
    U.p(body, '3 × 5, c\'est **3 fois 5** : 5 + 5 + 5 = **15**.');
    U.list(body, [ 'Table de **2** : ce sont les **doubles** (2, 4, 6, 8, 10…).', 'Table de **10** : on ajoute un **0** (4 × 10 = 40).' ].concat(lv >= 1 ? [ 'Table de **5** : les résultats finissent par **0 ou 5** (5, 10, 15, 20…).' ] : []).concat(lv === 2 ? [
      'Table de **4** : le double du double (4 × 6 = double de 12 = 24).', 'Table de **3** : 3, 6, 9, 12, 15, 18, 21, 24, 27, 30.',
      'Table de **6** : le double de la table de 3 (6 × 4 = double de 12 = 24) : 6, 12, 18, 24, 30, 36, 42, 48, 54, 60.' ] : []));
    if(lv === 2) U.tip(body, 'Pour « 5 × ? = 35 », récite la table de 5 en comptant sur tes doigts jusqu\'à 35 : **7** doigts.');
  } }, ['qcm|tables']);

  registerLesson({ title:'L\'addition posée', build:function(body, U, lv){
    U.list(body, [ 'Écris les nombres **l\'un sous l\'autre** : unités sous les unités, dizaines sous les dizaines.', 'Commence par la **droite** (les unités).',
      'Si la colonne fait **10 ou plus**, écris les unités et mets la **retenue** (1) en haut de la colonne suivante.' ]);
    U.p(body, 'Exemple : 27 + 15. Unités : 7 + 5 = 12 → j\'écris 2, je retiens 1. Dizaines : 1 + 2 + 1 = 4. Résultat : **42**.');
  } }, ['qcm|addition']);

  registerLesson({ title:'La soustraction posée', build:function(body, U){
    U.list(body, [ 'Le **grand** nombre en haut, le petit en dessous, bien alignés.', 'Commence par les **unités** (à droite).',
      'Si le chiffre du haut est plus **petit**, on **emprunte** une dizaine : on ajoute 10 en haut, et on enlève 1 à la dizaine suivante.' ]);
    U.p(body, 'Exemple : 52 − 17. Unités : 2 − 7, impossible → 12 − 7 = 5. Dizaines : 5 − 1 (l\'emprunt) − 1 = 3. Résultat : **35**.');
  } }, ['qcm|soustractionPosee']);

  registerLesson({ title:'Multiplier et partager', build:function(body, U){
    U.svg(body, '0 0 200 70', '3 lignes de 5 points : 5 + 5 + 5 = 15', function(svg){
      for(var r=0;r<3;r++) for(var c=0;c<5;c++) svg.appendChild(el('circle', { cx:30 + c*18, cy:14 + r*18, r:6, fill:'var(--accent)' }));
      lsText(svg, 160, 40, 13, '3 × 5 = 15', 'var(--text)', '800');
    });
    U.list(body, [ '**Multiplier** : 3 lignes de 5, c\'est 5 + 5 + 5 = **3 × 5 = 15**.', '**Partager** en parts égales : on distribue **un par un** à chacun, jusqu\'à ce qu\'il n\'en reste plus.',
      'Faire des **paquets** : combien de fois je peux prendre le même nombre ?' ]);
    U.tip(body, 'Pour partager 12 entre 3 : 3 × ? = 12 → **4** chacun.');
  } }, ['qcm|multiplier']);

  registerLesson({ title:'Compter l\'argent', build:function(body, U){
    U.list(body, [ 'Pièces : **1 €** et **2 €**. Billets : **5 €**, **10 €**, **20 €**.', 'Commence par la pièce ou le billet le **plus grand**, puis ajoute les autres.' ]);
    U.p(body, 'Exemple : 10 € + 5 € + 2 € → 10, 15, **17 €**.');
  } }, ['qcm|monnaie']);

  registerLesson({ title:'Résoudre un problème', build:function(body, U, lv, unit){
    U.list(body, [ 'Lis l\'histoire et trouve la **question** : que cherche-t-on ?', 'Repère les **nombres** utiles.', 'Choisis le calcul : **gagner, ajouter, en tout** → + ; **perdre, donner, manger, il reste** → − ; **plusieurs fois le même nombre** → ×.' ]);
    if(unit === 'qcm|probleme2') U.tip(body, 'Il y a **deux étapes** : fais le premier calcul, puis utilise son résultat dans le second. Exemple : Léa a 12 billes, en perd 5 puis en gagne 8 : 12 − 5 = 7, puis 7 + 8 = **15**.');
    else U.tip(body, 'Imagine la scène ou dessine-la : ça aide à choisir le bon calcul.');
  } }, ['qcm|vie', 'qcm|probleme2']);

  // ===================== Programme du cahier CE1 (fiches-cahier.js) =====================
  registerLesson({ title:'Le schéma en barres', build:function(body, U, lv){
    U.svg(body, '0 0 220 110', 'Schéma en barres : le tout en haut (?), les parties 12 et 5 en bas', function(svg){
      svg.appendChild(el('rect', { x:20, y:14, width:180, height:30, fill:'var(--surface)', stroke:'var(--text)', 'stroke-width':2, 'stroke-dasharray':'6,4' }));
      lsText(svg, 110, 35, 16, '?', null, '800');
      svg.appendChild(el('rect', { x:20, y:56, width:128, height:30, fill:'var(--accent)', 'fill-opacity':.5, stroke:'var(--text)', 'stroke-width':2 }));
      svg.appendChild(el('rect', { x:148, y:56, width:52, height:30, fill:'var(--accent3)', 'fill-opacity':.5, stroke:'var(--text)', 'stroke-width':2 }));
      lsText(svg, 84, 77, 15, '12', null, '800'); lsText(svg, 174, 77, 15, '5', null, '800');
      lsText(svg, 110, 104, 12, '12 + 5 = 17', '#c0392b', '800');
    });
    U.list(body, [ 'La barre du **haut**, c\'est **le tout**. La barre du **bas**, ce sont **les parties**.', 'On cherche **le tout** → on **ajoute** les parties.', 'On cherche **une partie** → on **enlève** les autres parties au tout.' ]);
    if(lv >= 1) U.p(body, '**Comparer** : deux barres l\'une sous l\'autre. L\'**écart** (en rouge), c\'est la différence : grande − petite. « De plus » → +, « de moins » → −.');
    U.tip(body, 'Si toutes les parties sont **pareilles**, on multiplie (3 parts de 4 = 3 × 4). Pour **partager** le tout en parts égales, on cherche combien dans chaque part.');
  } }, ['qcm|barres']);

  registerLesson({ title:'Les masses', build:function(body, U, lv){
    U.svg(body, '0 0 220 90', 'Une balance en équilibre : une pomme d\'un côté, 100 g et 50 g de l\'autre', function(svg){
      svg.appendChild(el('polygon', { points:'110,40 100,82 120,82', fill:'var(--accent2)', stroke:'var(--text)', 'stroke-width':1.5 }));
      svg.appendChild(el('line', { x1:40, y1:40, x2:180, y2:40, stroke:'var(--text)', 'stroke-width':4, 'stroke-linecap':'round' }));
      lsText(svg, 60, 34, 26, '🍎'); lsText(svg, 160, 34, 12, '100 g + 50 g', null, '800');
      lsText(svg, 110, 14, 11, 'en équilibre : la pomme pèse 150 g', '#c0392b', '800');
    });
    U.list(body, [ 'On mesure une **masse** (ce que pèse un objet) avec une **balance**.', '**g** (gramme) : pour ce qui est **léger** (une pomme, une clé).', '**kg** (kilogramme) : pour ce qui est **lourd** (un chien, une valise).' ]);
    if(lv >= 1) U.p(body, '**1 kg = 1 000 g**. Exemple : 2 kg = **2 000 g**.');
    U.tip(body, 'Quand la balance est **en équilibre**, l\'objet pèse autant que toutes les masses de l\'autre côté : on les **ajoute**.');
  } }, ['qcm|masses']);

  registerLesson({ title:'Les contenances', build:function(body, U, lv){
    U.list(body, [ 'La **contenance**, c\'est la quantité de liquide qu\'un récipient peut contenir.', '**L** (litre) : pour ce qui contient **beaucoup** (une bouteille d\'eau, un seau, une baignoire).', '**cL** (centilitre) : pour ce qui contient **peu** (un verre, une tasse).' ]);
    if(lv >= 1) U.p(body, '**1 L = 100 cL**. Une bouteille de 50 cL, c\'est **la moitié** d\'un litre.');
    if(lv === 2) U.tip(body, 'Pour remplir 1 L avec des verres de 25 cL : 25 + 25 + 25 + 25 = 100 cL → **4 verres**.');
    else U.tip(body, 'Additionne ce que contient chaque bouteille : 1 L + 2 L = **3 L**.');
  } }, ['qcm|contenances']);

  registerLesson({ title:'Situer un objet', build:function(body, U, lv){
    U.svg(body, '0 0 200 80', 'Trois animaux en ligne : le chat, le chien, le lapin', function(svg){
      ['🐱','🐶','🐰'].forEach(function(ic, i){ svg.appendChild(el('rect', { x:40 + i*42, y:14, width:38, height:38, rx:6, fill:'var(--surface)', stroke:'var(--accent)', 'stroke-width':1.5 })); lsText(svg, 59 + i*42, 42, 24, ic); });
      lsText(svg, 100, 72, 11, '⬅ gauche          droite ➡', null, '800');
    });
    U.list(body, [ 'La **gauche** et la **droite** sont celles du dessin, comme quand tu le regardes.', 'Exemple : le chien 🐶 est **entre** le chat et le lapin ; le chat est **à gauche** du chien ; le lapin est **à droite** du chien.' ].concat(lv >= 1 ? [
      '**Au-dessus** : la case juste en haut. **En dessous** : la case juste en bas.' ] : []));
    U.tip(body, 'Pose ton doigt sur l\'animal nommé, puis déplace-le **d\'une seule case** dans la bonne direction.');
  } }, ['qcm|situer']);

  registerLesson({ title:'Euros et centimes', build:function(body, U, lv){
    U.list(body, [ '**1 € = 100 centimes** (on écrit **c**).', 'Pièces de centimes : 1 c, 2 c, 5 c, 10 c, 20 c, 50 c. Pièces d\'euros : 1 €, 2 €.' ]);
    U.p(body, 'Exemple : 50 c + 20 c + 10 c = **80 c**. Il manque **20 c** pour avoir 1 €.');
    if(lv === 2) U.p(body, 'Quand on dépasse 100 c, on fait un euro : 1 € + 50 c + 70 c = 1 € + 120 c = **2 € 20 c**.');
    U.tip(body, 'Commence par les plus grosses pièces, puis ajoute les petites.');
  } }, ['qcm|centimes']);

  registerLesson({ title:'Le tableau de multiplication', build:function(body, U){
    U.svg(body, '0 0 200 92', 'Tableau : ligne 3, colonne 4, la case vaut 12', function(svg){
      var s = 26, x0 = 22, y0 = 6, cols = [1,2,3,4,5];
      function c(x, y, t, f){ svg.appendChild(el('rect', { x:x0 + x*s, y:y0 + y*s, width:s, height:s, fill:f || 'var(--surface)', stroke:'var(--text)', 'stroke-width':1 })); lsText(svg, x0 + x*s + s/2, y0 + y*s + 18, 12, t, null, '800'); }
      c(0, 0, '×', 'var(--surface2)'); cols.forEach(function(v, j){ c(j + 1, 0, v, j === 3 ? 'var(--accent2)' : 'var(--surface2)'); });
      [2, 3].forEach(function(r, i){ c(0, i + 1, r, r === 3 ? 'var(--accent2)' : 'var(--surface2)'); cols.forEach(function(v, j){ c(j + 1, i + 1, r*v, r === 3 && j === 3 ? 'var(--accent)' : null); }); });
    });
    U.list(body, [ 'Dans chaque case : **nombre de la ligne × nombre de la colonne**.', 'Exemple : ligne **3**, colonne **4** → 3 × 4 = **12**.', 'Dans une ligne, on avance de ce nombre : la ligne de 3 fait 3, 6, 9, 12, 15…' ]);
    U.tip(body, 'Tu peux aussi partir de la case d\'à côté : 3 × 5, c\'est 3 × 4 + 3.');
  } }, ['qcm|tableMul']);

  registerLesson({ title:'Maisons des nombres et tables d\'addition', build:function(body, U){
    U.svg(body, '0 0 200 110', 'La maison du 7 : 7 = 0 + 7, 1 + 6, 2 + 5, 3 + 4', function(svg){
      svg.appendChild(el('polygon', { points:'60,34 100,6 140,34', fill:'var(--accent)', 'fill-opacity':.7, stroke:'var(--text)', 'stroke-width':2 }));
      lsText(svg, 100, 30, 16, '7', null, '800');
      svg.appendChild(el('rect', { x:64, y:34, width:72, height:72, fill:'var(--surface)', stroke:'var(--text)', 'stroke-width':2 }));
      [['1','6'],['2','5'],['3','4']].forEach(function(r, i){ lsText(svg, 84, 56 + i*20, 13, r[0], null, '800'); lsText(svg, 116, 56 + i*20, 13, r[1], null, '800'); });
    });
    U.list(body, [ 'Dans la **maison du 7**, chaque étage a deux nombres qui font **7 ensemble** : 1 et 6, 2 et 5, 3 et 4.', 'Pour trouver le nombre qui manque : 7 − 3 = **4** (ou : 3 + ? = 7).' ]);
    U.tip(body, 'Tables d\'addition : apprends-les par cœur, comme une comptine. 8 + 7 = 8 + 2 + 5 = **15** (on passe par 10).');
  } }, ['qcm|maisons']);

  registerLesson({ title:'Le tableau des nombres', build:function(body, U, lv){
    U.svg(body, '0 0 200 92', 'Morceau du tableau : 44 45 46 ; 54 55 56 ; 64 65 66', function(svg){
      for(var i=0;i<3;i++) for(var j=0;j<3;j++){ svg.appendChild(el('rect', { x:55 + j*30, y:2 + i*29, width:30, height:29, fill:i === 1 && j === 1 ? 'var(--accent3)' : 'var(--surface)', stroke:'var(--text)', 'stroke-width':1 })); lsText(svg, 70 + j*30, 22 + i*29, 13, String(44 + i*10 + j), null, '800'); }
    });
    U.list(body, [ 'Dans une **ligne**, on avance de **1** : à droite +1, à gauche −1.', 'D\'une ligne à l\'autre, on avance de **10** : en dessous +10, au-dessus −10.' ].concat(lv === 2 ? [ 'En **diagonale**, on fait les deux : en bas à droite = +10 +1 = **+11** ; en haut à gauche = **−11**.' ] : []));
    U.tip(body, 'En dessous, le chiffre des **dizaines** change, celui des unités reste pareil (55 → 65).');
  } }, ['qcm|tableau100']);

  registerLesson({ title:'Multiplier par 10', build:function(body, U, lv){
    U.list(body, [ 'Multiplier par 10, c\'est **ajouter un 0 à droite** : 7 × 10 = **70** ; 23 × 10 = **230**.', 'Chaque unité devient une **dizaine** : 7 unités × 10 = 7 dizaines = 70.' ]);
    U.tip(body, 'À l\'envers : ? × 10 = 450 → on enlève le 0 de droite : **45**.');
  } }, ['qcm|fois10']);

  registerLesson({ title:'Dizaines en tout et unités restantes', build:function(body, U, lv){
    U.p(body, 'Dans **345** : 3 centaines, 4 dizaines, 5 unités.');
    U.list(body, [ '**Dizaines en tout** : on compte aussi celles des centaines (1 centaine = 10 dizaines). Dans 345, il y a **34 dizaines** en tout : on cache le dernier chiffre.', '**Unités restantes** : après avoir fait des paquets de 10, il en reste **5** (le dernier chiffre).' ].concat(lv === 2 ? [ '**Paquets de 100** : dans 345, on peut faire **3** paquets de 100.' ] : []));
    U.tip(body, 'Ne confonds pas « le **chiffre** des dizaines » (4) et « le **nombre** de dizaines en tout » (34).');
  } }, ['qcm|dizainesTout']);

  registerLesson({ title:'Le cercle', build:function(body, U, lv){
    U.svg(body, '0 0 200 110', 'Un cercle, son centre O, un rayon et un diamètre', function(svg){
      svg.appendChild(el('circle', { cx:100, cy:56, r:46, fill:'var(--accent3)', 'fill-opacity':.2, stroke:'var(--accent)', 'stroke-width':2.5 }));
      svg.appendChild(el('line', { x1:54, y1:56, x2:146, y2:56, stroke:'#2a7ab0', 'stroke-width':3 }));
      svg.appendChild(el('line', { x1:100, y1:56, x2:132, y2:23, stroke:'#c0392b', 'stroke-width':3 }));
      svg.appendChild(el('circle', { cx:100, cy:56, r:3.5, fill:'var(--text)' }));
      lsText(svg, 94, 70, 11, 'O', null, '800'); lsText(svg, 136, 20, 10, 'rayon', '#c0392b', '800'); lsText(svg, 70, 50, 10, 'diamètre', '#2a7ab0', '800');
    });
    U.list(body, [ 'Le **centre** est au milieu : tous les points du cercle sont à la **même distance** du centre.', 'Le **rayon** va du **centre** jusqu\'au cercle.', 'Le **diamètre** traverse le cercle **en passant par le centre**.' ]);
    if(lv === 2) U.p(body, '**diamètre = 2 × rayon**. Rayon 4 cm → diamètre **8 cm** ; diamètre 10 cm → rayon **5 cm**.');
    U.tip(body, 'On trace un cercle avec un **compas** : la pointe sur le centre, l\'écart du compas = le rayon.');
  } }, ['qcm|cercle']);

  registerLesson({ title:'Compléter un rectangle ou un carré', build:function(body, U, lv){
    U.list(body, [ 'Un **rectangle** a 4 angles droits, et ses **côtés opposés** sont pareils (même longueur, même direction).', 'Un **carré** a en plus ses **4 côtés de la même longueur**.' ]);
    U.p(body, 'Pour trouver le 4e sommet : regarde le côté **d\'en face** et refais **le même chemin** sur le quadrillage (par exemple 3 carreaux à droite, 2 en bas).');
    if(lv === 2) U.tip(body, 'Un carré **penché** : compte les carreaux du côté donné (1 à droite et 2 en haut, par exemple) et reproduis ce trajet depuis l\'autre sommet.');
    else U.tip(body, 'Compte les carreaux avec ton doigt sur chaque côté.');
  } }, ['qcm|completerForme']);
