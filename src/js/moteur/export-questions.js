  /* @debug : absent de la version magasin de l'application (tools/build.py, --app --magasin) */
  // ===================== EXPORTER DES QUESTIONS À FAIRE VÉRIFIER PAR UNE AUTRE IA =====================
  // Réglages → Mode débogage → « Exporter des questions à vérifier ». Des fichiers JSON du même lot, mêmes numéros :
  //   relecture         tout dans un fichier (question, réponse, explication), à relire comme un maître ou une maîtresse ;
  //   questions-libres  les énoncés seuls (lots avec des maths) ; questions-qcm  les énoncés et les choix ; reponses  les réponses du jeu.
  // Classes et matières : les activités jouables (maths du CE1) et celles qui attendent leurs écrans (contenu.js).
  // Une autre IA remplit un fichier de réponses, et tools/verifier_questions.js compare. Format : VERIFICATION_QUESTIONS.md.
  // Les figures sont DÉCRITES à partir des données mêmes qui servent à les dessiner (q.figure = { type, d }) ; une
  // description ne fait que dire ce qu'on voit : elle ne donne jamais la réponse.

  function expPolygone(pts){
    var n = pts.length, cotes = [], angles = [];
    pts.forEach(function(p, i){
      var q = pts[(i + 1) % n], o = pts[(i + n - 1) % n];
      cotes.push(Math.round(Math.hypot(q[0] - p[0], q[1] - p[1])));
      angles.push(Math.round(angleAtDeg([o[0], o[1]], [p[0], p[1]], [q[0], q[1]])) + '°');
    });
    return 'Une figure fermée aux bords droits. En faisant le tour, longueurs des bords : ' + cotes.join(', ') + ' ; mesures des angles : ' + angles.join(', ') + ' (valeurs arrondies).';
  }
  function expXY(x, y){ function v(n){ return String(Math.round(n*10)/10).replace('.', ','); } return '(' + v(x) + ' ; ' + v(y) + ')'; }
  var EXP_REPERE = ' (positions : x vers la droite, y vers le bas)';
  var EXP_RANG = ['1re', '2e', '3e', '4e', '5e'];
  function expCase(col, row){ return EXP_RANG[col] + ' colonne, ' + EXP_RANG[row] + ' ligne'; }
  function expListe(a){ return a.map(function(v){ return v === '' ? '(vide)' : String(v); }).join(' | '); }
  // une figure dessinée par une fonction : on lit la forme produite
  function expForme(draw){
    var g = document.createElementNS(svgNS, 'g'); draw(g);
    var e = g.firstChild, a = function(k){ return parseFloat(e.getAttribute(k)); };
    if(e.tagName === 'circle') return 'Un cercle de centre ' + expXY(a('cx'), a('cy')) + ' et de rayon ' + Math.round(a('r'));
    var p = e.tagName === 'rect' ? [[a('x'), a('y')], [a('x') + a('width'), a('y')], [a('x') + a('width'), a('y') + a('height')], [a('x'), a('y') + a('height')]]
      : e.getAttribute('points').split(' ').map(function(t){ return t.split(',').map(Number); });
    return 'Une figure de sommets ' + p.map(function(q){ return expXY(q[0], q[1]); }).join(', ');
  }
  function expCasesCol(g){ return g.map(function(r){ return r.map(function(v){ return v ? 'X' : '-'; }).join(''); }).join(' / '); }
  var EXP_SOLIDES = {
    cube:'6 faces, toutes des carrés identiques', pave:'6 faces, toutes des rectangles, pas toutes de la même taille', pyramide:'une base carrée et 4 triangles qui se rejoignent en une pointe',
    tetraedre:'4 faces, toutes des triangles', octaedre:'8 faces, toutes des triangles, une pointe en haut et une pointe en bas',
    prisme_tri:'2 triangles identiques reliés par 3 rectangles', prisme_penta:'2 faces identiques à 5 côtés reliées par 5 rectangles',
    prisme_hexa:'2 faces identiques à 6 côtés reliées par 6 rectangles', prisme_octo:'2 faces identiques à 8 côtés reliées par 8 rectangles',
    cylindre:'2 disques identiques reliés par une surface qui s\'enroule', cone:'une base ronde et une seule pointe', boule:'tout rond, aucune face plate, aucune arête'
  };
  // Toute scène (SCENES) a sa ligne ici ; null = trop visuel, l'activité n'est pas exportée (export_questions_check le contrôle).
  var EXP_FIGURES = {
    clock:null,
    scene:function(d){ return d.texte; },
    polygone:function(d){ return expPolygone(d.pts); },
    solide:function(d){ return d.nomme ? 'Le dessin du solide nommé dans la question.' : 'Un solide : ' + EXP_SOLIDES[d.key] + '.'; },
    grille:function(d){
      var s = d.segment;
      return 'Un quadrillage de 5 colonnes (A, B, C, D, E de gauche à droite) et 5 lignes (1, 2, 3, 4, 5 de haut en bas). ' +
        (s ? 'Un segment va de (' + expCase(s[0], s[1]) + ') à (' + expCase(s[2], s[3]) + '). ' : '') +
        d.points.map(function(p){ return p[0] + ' : ' + expCase(p[1], p[2]); }).join(' ; ') + '.';
    },
    shape:function(d){ return d.meta.isCircle ? 'Une figure toute ronde : une seule ligne courbe fermée, toujours à la même distance du milieu.' : expPolygone(d.geom); },
    symAxe:function(d){ return expForme(d.shape) + '. Une droite en pointillés passe par ' + expXY(d.line.x1, d.line.y1) + ' et ' + expXY(d.line.x2, d.line.y2) + EXP_REPERE + ', valeurs arrondies.'; },
    symLeft:function(d){ return 'À gauche d\'un miroir vertical, une grille de 5 lignes et 3 colonnes. De haut en bas, X = case coloriée, - = case vide : ' + expCasesCol(d.g) + '. Les dessins proposés sont la partie à droite du miroir.'; },
    symHalf:function(d){ return expCasesCol(d.g); },
    suite:function(d){ return 'Une rangée de cases : ' + expListe(d.items); },
    cells:function(d){ return 'Une rangée de cases : ' + expListe(d.items); },
    ruler:function(){ return 'Une règle qui rappelle que 1 m = 100 cm.'; },
    perimGrid:function(d){ return 'Un rectangle dessiné sur un quadrillage : ' + d.w + ' carreaux en largeur, ' + d.h + ' en hauteur.'; },
    perimRect:function(d){ return (d.sq ? 'Un carré' : 'Un rectangle') + ' ; deux côtés sont marqués : ' + d.w + ' cm et ' + d.h + ' cm.'; },
    perimPoly:function(d){ return 'Une figure à ' + d.n + ' côtés égaux ; un côté est marqué ' + d.side + ' cm.'; },
    intrus:function(d){
      return 'Quatre formes de tailles et de couleurs variées (cela ne compte pas). ' + d.look.map(function(l, k){
        var seul = k === d.pos, n = seul ? d.mino : d.maj;
        return 'ABCD'.charAt(k) + ' : ' + (d.rect ? '4 angles droits, côtés de ' + (seul ? Math.round(l.r*2.3) + ' et ' + Math.round(l.r*1.24) : Math.round(l.r*1.6) + ' et ' + Math.round(l.r*1.6))
          : n === 0 ? 'une forme toute ronde' : 'une forme à ' + n + ' côtés');
      }).join(' ; ') + '.';
    },
    posee:function(d){ return 'L\'opération posée en colonnes : ' + d.a + ' ' + d.op + ' ' + d.b + '.'; },
    objets:function(d){ var per = d.n <= 8 ? 4 : d.n <= 24 ? 6 : 8, l = []; for(var i=0;i<d.n;i+=per) l.push(Math.min(per, d.n - i)); return 'Des ' + d.icon + ' rangés en lignes ; nombre par ligne : ' + l.join(', ') + '.'; },
    frise:function(d){ return 'Une ligne du temps. Début : ' + d.de + ' ; fin : ' + d.a + ' ; entre les deux : ' + d.duree + '.'; },
    voisins:function(d){ return 'Trois cases qui se suivent : ' + expListe(d.apres ? ['', d.nom, '?'] : ['?', d.nom, '']); },
    sauts:function(d){ return 'Une case par jour. On part de ' + d.nom + ' et on fait ' + nb(d.n, 'saut') + (d.avance ? ' vers la droite (après).' : ' vers la gauche (avant).'); },
    blocks:function(d){ return 'Des cubes de numération : ' + [nb(d.hu, 'plaque') + ' de 100', nb(d.te, 'barre') + ' de 10', nb(d.un, 'cube') + ' de 1'].join(', ') + '.'; },
    scatter:function(d){ return 'Des objets éparpillés : ' + d.items.map(function(){ return d.icon; }).join(' '); },
    numberline:function(d){
      var m = []; for(var i=0;i<=d.nb;i+=d.labelEvery) m.push((d.start + i*d.step) + ' (graduation ' + i + ')');
      return 'Une droite graduée, graduations numérotées de 0 à ' + d.nb + ' à intervalles égaux. Nombres écrits : ' + m.join(', ') + '. La flèche montre la graduation ' + d.k + '.';
    },
    grid:function(d){ return 'Des points bien rangés : ' + nb(d.rows, 'ligne') + ' de ' + nb(d.cols, 'point') + '.'; },
    fraction:function(d){ return (d.shape === 'bar' ? 'une bande partagée' : 'un disque partagé') + ' en ' + d.n + ' parts égales, dont ' + d.k + (d.k > 1 ? ' coloriées' : ' coloriée'); },
    money:function(d){ return 'Des pièces et des billets : ' + d.items.map(function(v){ return (v < 5 ? 'pièce de ' : 'billet de ') + v + ' €'; }).join(', ') + '.'; },
    pieces:function(d){ return 'Des pièces : ' + d.items.map(euroTxt).join(', ') + '.'; },
    barres:function(d){ return 'Un schéma en barres. Le tout : ' + d.tout + '. Les parties : ' + d.labels.join(', ') + '.'; },
    barresComp:function(d){ return 'Deux barres à comparer. ' + d.na + ' : ' + d.la + ' ; ' + d.nb + ' : ' + d.lb + ' ; l\'écart : ' + d.ld + '.'; },
    balance:function(d){ return 'Une balance en équilibre : l\'objet d\'un côté, et de l\'autre les masses ' + d.items.join(', ') + '.'; },
    bouteilles:function(d){ return 'Des bouteilles pleines : ' + d.items.join(', ') + '.'; },
    situer:function(d){ return (d.g.length > 1 ? 'Une grille, ligne par ligne, de haut en bas : ' : 'Une rangée, de gauche à droite : ') + d.g.map(function(r){ return r.join(' '); }).join(' / '); },
    tabmul:function(d){ var p = d.p; return 'Un tableau de multiplication. Colonnes : ' + p.cols.join(', ') + '. ' + p.rows.map(function(r, i){ return 'Ligne ' + r + ' : ' + p.cols.map(function(c, j){ return i === p.qr && j === p.qc ? '?' : r*c; }).join(', '); }).join('. ') + '.'; },
    maison:function(d){ return 'La maison du ' + d.n + '. Étages : ' + d.rows.map(function(r){ return r[0] + ' et ' + r[1]; }).join(' ; ') + '.'; },
    tab100:function(d){ return 'Un morceau du tableau des nombres de 1 à 100 (10 nombres par ligne), ligne par ligne : ' + d.cells.map(expListe).join(' / '); },
    cercle:function(d){
      var p = d.p, s = p.seg, t = 'Un cercle de rayon 66 dont le centre est en (100 ; 100)' + EXP_REPERE + '.';
      if(s && p.label) return 'Un cercle et un segment rouge marqué ' + p.label + '.';
      if(s) t += ' Un segment rouge va de ' + expXY(s[0], s[1]) + ' à ' + expXY(s[2], s[3]) + '.';
      if(p.pts.length) t += ' Points : ' + p.pts.map(function(q){ return q[2] + ' ' + expXY(q[0], q[1]); }).join(', ') + '.';
      return t + ' Valeurs arrondies.';
    },
    completer:function(d){
      function c(q){ return '(' + q[0] + ' ; ' + q[1] + ')'; }
      return 'Un quadrillage' + EXP_REPERE + '. Trois sommets déjà reliés, dans l\'ordre : ' + d.p.given.map(c).join(', ') + '. Points proposés : ' + d.p.cands.map(function(q){ return q[2] + ' ' + c(q); }).join(', ') + '.';
    },
    // ---- contenu-dessins.js ----
    emoji:function(d){ return 'Un dessin : ' + d.e + (d.mot ? ' (' + d.mot + ')' : '') + '.'; },
    file:function(d){ return 'Une file ; le premier est à gauche : ' + d.l.join(' ') + '.'; },
    rangee:function(d){ return 'Une rangée de dessins : ' + d.l.join(' ') + '.'; },
    robot:function(d){
      if(d.s === null) return 'Un quadrillage de 5 colonnes (A à E, de gauche à droite) et 5 lignes (1 à 5, de haut en bas). L\'étoile est en ' + coordLabel(d.x, d.y) + '.';
      return 'Un quadrillage de 5 colonnes (A à E, de gauche à droite) et 5 lignes (1 à 5, de haut en bas). ' + (d.lieux.length ? 'Départ en ' : 'Le robot est en ') + coordLabel(d.x, d.y) + (d.lieux.length ? ', en regardant ' : ' et regarde ') + C_SENS[d.s][0] + '.' +
        (d.lieux.length ? ' Lieux : ' + d.lieux.map(function(l){ return l[0] + ' en ' + l[1]; }).join(' ; ') + '.' : '');
    },
    cubes:function(d){ return 'Des cubes empilés, vus de dessus en biais. Hauteur des piles, de la rangée du fond à celle de devant : ' + d.g.map(function(l){ return l.join(', '); }).join(' / ') + '.'; },
    tableau:function(d){ return 'Un tableau. ' + d.rows.map(function(r){ return r[0] + ' : ' + d.cols.map(function(c, j){ return nb(r[1][j], c[0].slice(0, -1)); }).join(', '); }).join(' ; ') + '.'; },
    diagramme:function(d){ return 'Un diagramme en barres, « ' + d.titre + ' ». Hauteur des barres : ' + d.noms.map(function(c, i){ return c + ' ' + d.v[i]; }).join(', ') + '.'; },
    plateaux:function(d){ return 'Une balance à deux plateaux. Le plateau avec ' + d.bas[0] + ' est en bas ; celui avec ' + d.haut[0] + ' est en haut.'; },
    pesees:function(d){ return 'Deux pesées. ' + d.l.map(function(p, i){ return 'Pesée ' + (i + 1) + ' : la boîte ' + p.lourd + ' descend, la boîte ' + p.leger + ' monte'; }).join('. ') + '.'; },
    thermometre:function(d){ var b = Math.floor(d.t/10)*10; return 'Un thermomètre gradué de 0 à 40 ; une petite graduation = 1 °C. Le liquide rouge s\'arrête ' + (d.t === b ? 'juste à la graduation ' + b : nb(d.t - b, 'petite graduation', 'petites graduations') + ' au-dessus de ' + b) + '.'; },
    mois:function(d){ return 'La page du mois ' + deMot(d.mois) + ' : ' + d.n + ' jours ; le 1er est un ' + BANKS.JOURS[d.d] + '.'; },
    planclasse:function(d){ return 'Le plan d\'une classe vue d\'en haut, rangée par rangée : ' + d.g.map(function(x){ return x.join(', '); }).join(' / ') + '.'; },
    enfants:function(d){ return (d.file ? 'Une file d\'enfants qui attendent. Du premier au dernier : ' : 'Une photo d\'enfants côte à côte. De gauche à droite pour celui qui regarde : ') + d.noms.join(', ') + '.'; },
    carte:function(d){ return 'Une carte avec le nord en haut. Au centre : ' + d.centre + ' ; ' + ['en haut', 'à droite', 'en bas', 'à gauche'][d.ou] + ' : ' + d.autre + '.'; },
    circuit:function(d){
      if(d.pile === 0) return 'Une ampoule et deux fils, mais pas de pile.';
      if(d.fil === 'un') return 'Une pile et une ampoule, loin l\'une de l\'autre, reliées par un seul fil.';
      if(d.fil === 'meme') return 'Une pile, une ampoule, deux fils branchés sur la même borne de la pile.';
      return 'Une pile, une ampoule' + (d.grillee ? ' grillée' : '') + ', deux fils. Un fil part de chaque borne de la pile et rejoint l\'ampoule.' + (d.inter ? ' Sur le chemin, un interrupteur ' + (d.inter === 'ouvert' ? 'ouvert.' : 'fermé.') : d.objet ? ' Sur le chemin, ' + (d.objet === 'regle' ? 'une règle en plastique' : 'un trombone en métal') + ' entre deux bouts de fil.' : '');
    },
    graduee:function(d){ return 'Une droite graduée. ' + nb(d.nb, 'intervalle égal', 'intervalles égaux') + ' ; étiquettes : ' + Object.keys(d.noms).map(function(i){ return 'graduation ' + i + ' = ' + d.noms[i]; }).join(', ') + '. La flèche « ? » montre la graduation ' + d.k + ' (la première à gauche est la graduation 0).'; },
    parts:function(d){ var u = Math.ceil(d.a/d.n) || 1; return (u > 1 ? u + ' bandes identiques, chacune partagée' : 'Une bande partagée') + ' en ' + nb(d.n, 'part égale', 'parts égales') + '. Parts coloriées en tout : ' + d.a + '.'; },
    cotee:function(d){ var n = d.pts.length; return 'Une figure à ' + n + ' côtés. Longueurs écrites sur les côtés, en faisant le tour : ' + d.noms.map(function(t){ return t || '(rien)'; }).join(', ') + '. ' + (d.droits && d.droits.length ? 'Angles droits marqués : ' + d.droits.length + ' sur ' + n + '.' : ''); },
    carreaux:function(d){ return 'Un quadrillage. Carreaux coloriés (X), ligne par ligne : ' + d.g.map(function(r){ return r.map(function(v){ return v ? 'X' : '-'; }).join(''); }).join(' / ') + '.'; },
    droites:function(d){ return 'Deux droites. ' + (d.t === 'para' ? 'Elles ont exactement la même inclinaison, et un écart constant entre elles.' : 'Elles se coupent ; l\'angle entre elles mesure ' + (d.t === 'perp' ? 90 : Math.min(d.e, 180 - d.e)) + '°.'); },
    colonnes:function(d){ return 'L\'opération posée en colonnes : ' + d.a + ' ' + d.op + ' ' + d.b + '.'; },
    ouverture:function(d){ return 'Un angle de ' + d.e + '°.'; },
    potence:function(d){ return 'La division posée : ' + d.a + ' divisé par ' + d.b + '.'; },
    courbe:function(d){ return 'Une courbe, « ' + d.titre + ' ». Valeurs : ' + d.noms.map(function(n, i){ return n + ' → ' + d.v[i]; }).join(', ') + '.'; },
    repere:function(d){ return 'Un repère gradué de 0 à ' + d.n + '. ' + d.pts.map(function(p){ return 'Point ' + p[2] + ' : ' + p[0] + ' vers la droite, ' + p[1] + ' vers le haut'; }).join(' ; ') + '.'; },
    etapes:function(d){ return 'Un motif de carreaux qui grandit. ' + d.l.map(function(l, i){ return 'Étape ' + (i + 1) + ' : ' + nb(l.length, 'carreau', 'carreaux'); }).join(' ; ') + '.'; },
    planetes:function(d){ return 'Le Soleil à gauche, puis les huit planètes dans l\'ordre, sans leur nom. Une flèche « ? » montre la ' + cRang(d.k + 1).replace('1er', '1re') + ' en partant du Soleil.'; },
    meuble:function(d){ return 'Un dessin : ' + d.m + ' ; ' + { sur:'posé dessus', sous:'dessous', devant:'devant, entre nous et le meuble', 'derrière':'derrière, à moitié caché par le meuble' }[d.ou] + ', on voit ' + new Array(d.n + 1).join(d.e + ' ').trim() + '.'; }
  };
  function expFigure(f){ var fn = EXP_FIGURES[f.type]; if(!fn) throw new Error('figure trop visuelle (' + f.type + ')'); return fn(f.d); }

  function expPhrase(t){ t = t.charAt(0).toUpperCase() + t.slice(1); return /[.!?]$/.test(t) ? t : t + '.'; }

  // Sans les choix, ces questions ont plusieurs bonnes réponses, ou ne veulent rien dire : on les donne aussi dans le fichier « libre ».
  var EXP_CHOIX_UTILES = /\bces nombres|est pair|parmi|plus grande longueur|quelle unité|trajet va du|segment rouge est|quel programme|quel calcul donne|fraction est égale|ces deux droites|c'est…|combien font|environ combien|de quoi a-t-on besoin|quelle est cette figure|nom de ce solide|au milieu du segment|que peut-on|que sont|où trouve-t-on|on peut…|sont…$/i;
  var EXP_NIVEAUX = ['facile', 'moyen', 'difficile'], EXP_MAX = 30;

  // Une question d'activité à choix (registerQuizType) mise au format de contenu.js
  function expQuiz(q){
    var figure = q.figure ? expPhrase(expFigure(q.figure)) : '';
    if(q.visuel !== false && !q.figure) throw new Error('figure non décrite');
    var dessins = q.choices.filter(function(c){ return c.draw; });
    if(dessins.length) figure += (figure ? ' ' : '') + expPhrase(dessins.map(function(c){ return c.label + ' : ' + expFigure(c.figure); }).join(' ; '));
    return { format:'choisir', question:q.question, aide:q.sub.replace(/\u2003+/g, ' ; '), figure:figure, choix:q.choices.map(function(c){ return String(c.label); }),
      reponse:String(q.choices.filter(function(c){ return c.ok; })[0].label), explication:q.explain };
  }
  // Toutes les activités d'un parcours (« maths-cp », « francais-ce1 »…) : { id, nom, theme, niveaux, gen(niveau) }
  function expActivites(parcours){
    return TYPES_PAR_PARCOURS[parcours].map(function(d){
      return { parcours:parcours, id:d.contenu || d.reprise ? parcours.split('-')[1] + '-' + d.id : d.id, nom:d.longLabel, theme:d.domain, niveaux:d.defaultLevels, gen:function(lv){
        var q = d.generate(lv); if(!q.contenu) return expQuiz(q);
        var c = Object.assign({}, q.contenu); c.figure = c.figure ? expPhrase(expFigure(c.figure)) : ''; return c;
      } };
    });
  }
  // n questions différentes d'une activité, réparties entre les niveaux où l'enfant la rencontre. Une question déjà tirée n'est jamais
  // reprise : un niveau qui n'en donne plus de nouvelle (30 essais de suite) est laissé, les autres continuent.
  function expActivite(act, n){
    var vus = {}, out = [], lvs = act.niveaux.slice(), rates = lvs.map(function(){ return 0; }), i = 0;
    while(out.length < n && lvs.length){
      var k = i++ % lvs.length, q = expNombres(act.gen(lvs[k]), act.parcours), cle = contenuCle(q);
      if(!vus[cle]){ vus[cle] = 1; rates[k] = 0; q.lv = lvs[k]; out.push(q); }
      else if(++rates[k] >= 30){ lvs.splice(k, 1); rates.splice(k, 1); }
    }
    return out;
  }
  // les grands nombres comme à l'écran : « 477 903 », pas « 477903 » (sauf la réponse à taper)
  function expNombres(q, parcours){
    function f(x){ return typeof x === 'string' ? milliersDe(parcours, x) : Array.isArray(x) ? x.map(f) : x && typeof x === 'object' ? Object.keys(x).reduce(function(o, k){ o[f(k)] = f(x[k]); return o; }, {}) : x; }
    for(var k in q) if(k !== 'format' && !(k === 'reponse' && q.format === 'ecrire')) q[k] = f(q[k]);
    return q;
  }
  // manque : ce qui sépare le nombre demandé du nombre obtenu (activités épuisées, questions en moins)
  // choix : liste de « parcours/thème » (maths-ce1/formes) ou de parcours entiers ; n : questions par activité ; graine : même graine = même lot
  function expQuestions(choix, n, graine){
    return withSeed(graine, function(){
      var qs = [], exclues = [], manque = { activites:0, questions:0, visuelles:0 };
      expParcours().forEach(function(p){ var acts = expActivites(p); themesDe(p).forEach(function(th){
        if(choix.indexOf(p) === -1 && choix.indexOf(p + '/' + th.id) === -1) return;
        if(p === 'maths-ce1' && p === PARCOURS) FAMILIES.forEach(function(f){ if(f.key !== 'qcm' && f.domain === th.id) exclues.push({ activite:f.tag, raison:'se fait avec le doigt sur l\'écran' }); });
        acts.forEach(function(act){
          if(act.theme !== th.id) return;
          var l; try{ l = expActivite(act, n); }catch(e){ exclues.push({ activite:act.nom, raison:e.message }); manque.visuelles++; return; }
          if(l.length < n){ manque.activites++; manque.questions += n - l.length; }
          l.forEach(function(q, i){ q.id = act.id + '-' + (i + 1); q.activite = act.nom; q.theme = th.label; q.parcours = p; qs.push(q); });
        });
      }); });
      return { qs:qs, exclues:exclues, manque:manque };
    });
  }
  // Les parcours jouables, classe par classe
  function expParcours(){ var l = []; CLASSES.forEach(function(c){ MATIERES.forEach(function(m){ l.push(m.id + '-' + c.id); }); }); return l; }

  var EXPORT_CONSIGNES = {
    role:'Tu relis les questions d\'un jeu éducatif. Le but est de trouver les erreurs du jeu : réponds par toi-même, puis tes réponses seront comparées à celles du jeu.',
    lecture:[
      '« question » est l\'énoncé lu par l\'enfant ; « aide » est la petite phrase affichée dessous ; « figure » décrit avec des mots le dessin montré à l\'écran.',
      'L\'enfant voit le dessin, pas la description : ne signale pas qu\'une description est trop longue ou trop difficile pour lui.',
      'Le signe « ? » remplace ce qu\'il faut trouver.'
    ],
    formats:{
      choisir:'une seule bonne réponse parmi les choix. reponse : le texte exact du choix',
      toucher:'une ou plusieurs bonnes réponses parmi les choix. reponse : la liste des bons choix',
      ordonner:'remettre les étiquettes dans l\'ordre (il peut y avoir une étiquette de trop). reponse : la liste dans l\'ordre',
      trier:'ranger chaque étiquette dans une colonne. reponse : { "étiquette": "colonne" }',
      relier:'associer chaque élément de gauche à un élément de droite. reponse : { "gauche": "droite" }',
      ecrire:'l\'enfant tape un nombre, un mot ou une phrase. reponse : le texte exact'
    },
    methode:[
      'Traite toutes les questions, dans l\'ordre, sans en sauter. Résous chacune par toi-même, en refaisant les calculs.',
      'N\'écris pas de programme qui répond à la chaîne : lis chaque énoncé et sa figure. Si le lot est trop long, arrête-toi et rends ce qui est fait.',
      'Ne cherche pas à deviner ce que le jeu attend : si ta réponse est différente, c\'est justement ce qui nous intéresse.',
      'Si l\'énoncé est faux, ambigu, mal écrit, peu vraisemblable, ou a plusieurs bonnes réponses, dis-le dans « commentaire ».'
    ],
    champs:{
      id:'le numéro de la question, recopié tel quel',
      reponse:'ta réponse seule, courte, sans phrase (ou la liste, ou l\'objet, selon le format). Avec l\'unité si elle est demandée ou affichée (« 12 cm »). Si tu ne peux pas répondre : null',
      etat:'"ok" si tu es sûr ; "doute" si l\'énoncé ou la réponse pose problème ; "impossible" si on ne peut pas répondre',
      commentaire:'obligatoire pour "doute" et "impossible" ; sinon facultatif, si ton raisonnement mérite une explication. Une ou deux phrases'
    },
    rendu:'Rends un seul fichier JSON valide, sans texte autour, de la forme de « modele_de_reponse ». Recopie « lot » et « mode ». Si tu dois t\'arrêter avant la fin, rends un JSON valide avec ce qui est fait : la suite viendra dans un deuxième fichier.'
  };
  var EXP_PUBLIC = {
    cp:'CP : enfants de 6 et 7 ans, qui apprennent à lire. Les énoncés leur sont lus par l\'appareil ; ce que l\'enfant doit lire lui-même (mots, choix, textes) doit rester très simple.',
    ce1:'CE1 : enfants de 7 et 8 ans, lecteurs débutants.',
    ce2:'CE2 : enfants de 8 et 9 ans. Nombres jusqu\'à 10 000 ; la virgule ne sert que pour les prix.',
    cm1:'CM1 : enfants de 9 et 10 ans. Nombres jusqu\'à 999 999, décimaux jusqu\'aux centièmes.',
    cm2:'CM2 : enfants de 10 et 11 ans. Nombres jusqu\'à 999 999 999, décimaux jusqu\'aux millièmes ; pas encore de pourcentages.'
  };
  // « relecture » : un fichier où tout est visible, à relire comme un maître ou une maîtresse
  var EXP_RELECTURE = {
    role:'Tu es un maître ou une maîtresse d\'école primaire, exigeant sur la langue et l\'exactitude. Tu relis les questions d\'un jeu éducatif avant qu\'elles soient montrées à des enfants.',
    a_verifier:[
      'La réponse est juste, et elle est la seule possible : aucun autre choix, ordre ou rangement ne convient aussi.',
      'L\'explication est vraie, utile à l\'enfant et ne se contente pas de répéter la réponse.',
      'Le français est correct (orthographe, accords, ponctuation) et la consigne se comprend du premier coup. L\'anglais est juste et naturel.',
      'C\'est au programme de la classe indiquée, ni trop dur ni trop facile pour le niveau annoncé.',
      'Les faits (sciences, histoire, géographie, sécurité) sont exacts ; rien ne peut blesser, inquiéter ou mettre un enfant en danger.',
      'Les mauvaises réponses sont plausibles sans être des pièges injustes.'
    ],
    methode:['Relis toutes les questions, dans l\'ordre. Ne signale que les vrais problèmes : une question sans défaut n\'apparaît pas dans ta réponse.', 'N\'écris pas de programme : lis chaque question. Si le lot est trop long, arrête-toi et indique dans « relu_jusqu_a » le dernier numéro relu.'],
    champs:{ id:'le numéro de la question, recopié tel quel', gravite:'"erreur" (faux, ou plusieurs bonnes réponses) ; "ambigu" (peut être mal compris) ; "style" (à mieux dire) ; "niveau" (pas pour cette classe)', probleme:'ce qui ne va pas, en une ou deux phrases', proposition:'la question, la réponse ou l\'explication corrigée' },
    rendu:'Rends un seul fichier JSON valide, sans texte autour, de la forme de « modele_de_reponse ». Recopie « lot ».'
  };
  function expFichiers(lot, r, infos){
    var parcours = []; r.qs.forEach(function(q){ if(parcours.indexOf(q.parcours) === -1) parcours.push(q.parcours); });
    var classes = {}; parcours.forEach(function(p){ var c = p.split('-')[1]; classes[c] = EXP_PUBLIC[c]; });
    var formats = {}; r.qs.forEach(function(q){ formats[q.format] = EXPORT_CONSIGNES.formats[q.format]; });
    var base = { lot:lot, parcours:parcours, version_du_jeu:APP_VERSION, nombre_de_questions:r.qs.length };
    function consignes(src){ var c = {}; for(var k in src){ c[k] = src[k]; if(k === 'role') c.public = Object.assign({ programme:'Programme de l\'école française. Réponds avec le vocabulaire de la classe.' }, classes); } return c; }
    // une question telle que l'enfant la voit ; choix : on donne les choix
    function enonce(q, choix){
      var e = { id:q.id, parcours:q.parcours, theme:q.theme, activite:q.activite, niveau:EXP_NIVEAUX[q.lv], format:q.format, question:q.question };
      ['aide', 'texte', 'entendu', 'figure', 'eclair'].forEach(function(k){ if(q[k]) e[k] = q[k]; });
      if(q.choix && (choix || q.format !== 'choisir' || !/^maths/.test(q.parcours) || q.entendu || q.texte || EXP_CHOIX_UTILES.test(q.question))) e.choix = q.choix;
      ['etiquettes', 'colonnes', 'gauche', 'droite'].forEach(function(k){ if(q[k]) e[k] = q[k]; });
      return e;
    }
    function questions(mode){
      var qcm = mode === 'qcm', o = { type:'questions', mode:mode }, c = consignes(EXPORT_CONSIGNES); c.formats = formats;
      c.choix = qcm ? 'Recopie dans « reponse » le texte exact du choix ou de l\'étiquette. Signale dans « commentaire » si aucun choix, ou plusieurs, conviennent.'
        : 'Réponse libre : les questions de maths sont données sans les choix, sauf quand elles ne veulent rien dire sans eux. Quand il y a des « choix », recopie le texte exact.';
      for(var k in base) o[k] = base[k];
      o.consignes = c;
      o.modele_de_reponse = { type:'reponses-ia', lot:lot, mode:mode, ia:'nom et version de ton modèle', reponses:[{ id:'exemple-1', reponse:'12', etat:'ok' }, { id:'exemple-2', reponse:'cm', etat:'doute', commentaire:'On pourrait aussi répondre en mm.' }] };
      if(formats.ordonner || formats.toucher) o.modele_de_reponse.reponses.push({ id:'exemple-3', reponse:['lundi', 'mardi'], etat:'ok' });
      if(formats.trier || formats.relier) o.modele_de_reponse.reponses.push({ id:'exemple-4', reponse:{ 'un chat':'vivant', 'un caillou':'non vivant' }, etat:'ok' });
      o.questions = r.qs.map(function(q){ return enonce(q, qcm); });
      return o;
    }
    var rep = { type:'reponses-jeu' }, rel = { type:'relecture' }, k;
    for(k in base) rep[k] = rel[k] = base[k];
    rep.tirage = infos; rep.activites_non_exportees = r.exclues;
    rep.reponses = r.qs.map(function(q){ return { id:q.id, reponse:q.reponse, explication:q.explication }; });
    rel.consignes = consignes(EXP_RELECTURE); rel.consignes.lecture = EXPORT_CONSIGNES.lecture; rel.consignes.formats = formats;
    rel.modele_de_reponse = { type:'relecture-ia', lot:lot, ia:'nom et version de ton modèle', relu_jusqu_a:'le numéro de la dernière question relue', remarques:[{ id:'exemple-1', gravite:'ambigu', probleme:'Deux choix conviennent.', proposition:'Remplacer « carré » par « triangle ».' }] };
    rel.questions = r.qs.map(function(q){ var e = enonce(q, true); e.reponse = q.reponse; e.explication = q.explication; return e; });
    var l = [
      { nom:'relecture-' + lot + '.json', titre:'À relire', quoi:'Questions, réponses et explications. Un seul fichier à donner à une autre IA.', o:rel },
      { nom:'questions-qcm-' + lot + '.json', titre:'Questions avec les choix', quoi:'Pour que l\'autre IA réponde elle-même, sans voir nos réponses.', o:questions('qcm') },
      { nom:'questions-libres-' + lot + '.json', titre:'Questions, réponse libre', quoi:'La même chose sans les choix, dans une autre conversation.', o:questions('libre') },
      { nom:'reponses-' + lot + '.json', titre:'Réponses du jeu', quoi:'Pour comparer ensuite. À ne pas montrer à l\'autre IA.', o:rep }
    ];
    if(!parcours.some(function(p){ return /^maths/.test(p); })) l.splice(2, 1);   // hors des maths, les choix sont toujours donnés : le fichier « libre » serait le même
    return l;
  }
  function expMille(t){ return milliersDe('', t); }
  function expTexte(o){ return JSON.stringify(o, null, 1); }

  function exportDialog(){
    document.getElementById('settings-overlay').hidden = true;
    openInfoDialog('🧾 Exporter des questions', function(body){
      function ajout(tag, cls, txt, dans){ var e = document.createElement(tag); if(cls) e.className = cls; if(txt) e.textContent = txt; (dans || body).appendChild(e); return e; }
      ajout('p', 'lesson-p', 'Pour faire relire ou vérifier les questions par une autre IA. La progression de l\'enfant ne change pas.');
      function coche(txt, valeur, oui, dans){ var l = ajout('label', '', '', dans), c = document.createElement('input'); c.type = 'checkbox'; c.checked = oui; c.value = valeur; l.appendChild(c); l.appendChild(document.createTextNode(' ' + txt)); c.addEventListener('change', total); return c; }
      var fs = ajout('fieldset', 'exp-themes exp-parcours'), tousP = expParcours(); ajout('legend', '', 'Classes et matières', fs);
      // une matière par ligne, une classe par colonne
      var casesP = [], tout = ajout('button', 'btn ghost exp-tout', '', fs); tout.type = 'button'; tout.id = 'exp-tout'; tout.addEventListener('click', function(){ cocher(casesP); });
      MATIERES.forEach(function(m){
        var ligne = [], t = ajout('button', 'exp-matiere', '', fs); t.type = 'button'; t.appendChild(document.createTextNode(m.icone + ' ' + m.nom)); ajout('small', '', '', t);
        tousP.forEach(function(p){ if(p.split('-')[0] !== m.id) return; var c = coche(p.split('-')[1].toUpperCase(), p, p === PARCOURS, fs); c.setAttribute('aria-label', parcoursNom(p)); casesP.push(c); ligne.push(c); });
        t.addEventListener('click', function(){ cocher(ligne); }); t.cases = ligne;
      });
      // tout cocher ; si tout l'est déjà, tout décocher
      function pleines(l){ return l.every(function(c){ return c.checked; }); }
      function cocher(l){ var v = !pleines(l); l.forEach(function(c){ c.checked = v; }); total(); }
      var det = ajout('details', 'exp-details'), casesT = []; ajout('summary', '', 'Choisir des thèmes', det);
      var groupes = MATIERES.map(function(m){
        var f = ajout('fieldset', 'exp-themes', '', det); ajout('legend', '', m.nom, f);
        MATIERE_THEMES[m.id].forEach(function(t){ casesT.push(coche(t.icon + ' ' + t.short, m.id + '/' + t.id, true, f)); }); return { f:f, m:m.id };
      });
      var ln = ajout('label', 'exp-n', 'Questions par activité : '), inp = document.createElement('input');
      inp.type = 'number'; inp.id = 'exp-n'; inp.min = 1; inp.max = EXP_MAX; inp.value = 3; inp.inputMode = 'numeric'; ln.appendChild(inp); inp.addEventListener('input', total);
      var tot = ajout('p', 'muted'); tot.setAttribute('role', 'status');
      var go = ajout('button', 'btn primary', 'Préparer les fichiers'); go.type = 'button'; go.id = 'exp-go'; go.style.width = '100%';
      var zone = ajout('div', 'exp-fichiers'); zone.id = 'exp-fichiers';
      function valeurs(l){ return l.filter(function(c){ return c.checked; }).map(function(c){ return c.value; }); }
      function choix(){ var t = valeurs(casesT), l = []; valeurs(casesP).forEach(function(p){ t.forEach(function(x){ x = x.split('/'); if(x[0] === p.split('-')[0]) l.push(p + '/' + x[1]); }); }); return l; }
      function nombre(){ return Math.max(1, Math.min(EXP_MAX, parseInt(inp.value, 10) || 1)); }
      function total(){
        var ps = valeurs(casesP), l = choix(), q = 0, na = 0;
        tout.textContent = pleines(casesP) ? 'Tout désélectionner' : 'Tout sélectionner';
        Array.prototype.forEach.call(fs.querySelectorAll('.exp-matiere'), function(t){ t.lastChild.textContent = pleines(t.cases) ? 'tout décocher' : 'tout cocher'; });
        groupes.forEach(function(g){ g.f.hidden = !ps.some(function(p){ return p.split('-')[0] === g.m; }); });
        ps.forEach(function(p){ expActivites(p).forEach(function(a){ if(l.indexOf(p + '/' + a.theme) !== -1) na++; }); }); q = na*nombre();
        tot.textContent = (q ? 'Jusqu\'à ' + expMille(nb(q, 'question')) + ' : ' + nb(na, 'activité') + ' × ' + nombre() + '.' : 'Coche au moins une case.') + (q > 200 ? ' C\'est beaucoup pour une seule demande : mieux vaut une matière et une classe à la fois.' : '');
        go.disabled = !q; zone.textContent = '';
      }
      go.addEventListener('click', function(){
        var graine = 1 + Math.floor(Math.random() * 99999), t = choix(), n = nombre(), r = expQuestions(t, n, graine);
        var j = new Date(), jour = [j.getFullYear(), ('0' + (j.getMonth() + 1)).slice(-2), ('0' + j.getDate()).slice(-2)].join('-'), ps = valeurs(casesP);
        zone.textContent = '';
        var msg = ajout('p', 'lesson-p', '', zone); msg.setAttribute('role', 'status');
        msg.textContent = r.qs.length ? '✔ ' + expMille(nb(r.qs.length, 'question prête', 'questions prêtes')) + '. Prends les fichiers maintenant : le prochain lot sera différent.' : 'Ces activités sont trop visuelles pour être exportées.';
        var k = r.manque, dit = [];
        if(k.activites) dit.push(k.activites === 1 ? 'une activité n\'a pas ' + n + ' questions différentes (aucune n\'est donnée deux fois)' : k.activites + ' activités n\'ont pas ' + n + ' questions différentes (aucune n\'est donnée deux fois)');
        if(k.visuelles) dit.push(k.visuelles === 1 ? 'une activité ne se décrit pas avec des mots' : k.visuelles + ' activités ne se décrivent pas avec des mots');
        if(r.qs.length && dit.length) ajout('p', 'muted exp-manque', 'Il en manque ' + expMille(k.questions + k.visuelles*n) + ' : ' + dit.join(', et ') + '.', zone);
        if(!r.qs.length) return;
        expFichiers((ps.length === 1 ? ps[0] : 'plusieurs') + '-' + jour + '-' + graine, r, { graine:graine, themes:t, questions_par_activite:n }).forEach(function(f){
          var b = ajout('div', 'exp-fichier', '', zone); ajout('b', '', f.titre, b); ajout('small', 'muted', f.quoi, b);
          var row = ajout('div', 'btn-row', '', b), txt = expTexte(f.o);
          function bouton(nom, aria, fn){ var x = ajout('button', 'btn ghost', nom, row); x.type = 'button'; x.setAttribute('aria-label', nom + ' : ' + aria); x.addEventListener('click', function(){ fn(x); }); }
          // version Claude (dans un cadre) : les téléchargements y sont bloqués sans erreur, on ne propose que la copie
          if(SAVE_FICHIER) bouton(NATIF ? '📤 Envoyer' : '📥 Fichier', f.titre, function(x){ fichierDonner(f.nom, txt).then(function(){ x.textContent = '✔ Fichier'; }, function(){}); });
          bouton('📋 Copier', f.titre, function(x){
            function manuel(){
              var a = document.createElement('textarea'), ok = false; a.value = txt; a.setAttribute('aria-label', f.titre); b.appendChild(a); a.select();
              try{ ok = document.execCommand('copy'); }catch(e){}
              if(ok){ a.remove(); x.textContent = '✔ Copié'; } else { a.rows = 4; a.className = 'save-code'; x.textContent = 'Copie-le à la main'; }
            }
            if(navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){ x.textContent = '✔ Copié'; }, manuel); else manuel();
          });
        });
      });
      total();
    });
  }
  document.getElementById('export-questions-btn').addEventListener('click', exportDialog);
  /* @fin-debug */
