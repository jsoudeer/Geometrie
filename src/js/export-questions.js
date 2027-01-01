  /* @debug : absent de la version magasin de l'application (tools/build.py, --app --magasin) */
  // ===================== EXPORTER DES QUESTIONS À FAIRE VÉRIFIER PAR UNE AUTRE IA =====================
  // Réglages → Mode débogage → « Exporter des questions à vérifier ». Trois fichiers JSON du même lot, mêmes numéros :
  //   questions-libres  les énoncés seuls ; questions-qcm  les énoncés et les choix ; reponses  les réponses du jeu.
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
    }
  };
  function expFigure(f){ var fn = EXP_FIGURES[f.type]; if(!fn) throw new Error('figure trop visuelle (' + f.type + ')'); return fn(f.d); }

  function expPhrase(t){ t = t.charAt(0).toUpperCase() + t.slice(1); return /[.!?]$/.test(t) ? t : t + '.'; }

  // Sans les choix, ces questions ont plusieurs bonnes réponses, ou ne veulent rien dire : on les donne aussi dans le fichier « libre ».
  var EXP_CHOIX_UTILES = /\bces nombres|est pair|parmi|plus grande longueur|quelle unité|trajet va du|segment rouge est/i;
  var EXP_NIVEAUX = ['facile', 'moyen', 'difficile'], EXP_MAX = 30;

  // n questions différentes d'une activité, réparties entre les niveaux où l'enfant la rencontre
  function expActivite(def, n){
    var vus = {}, out = [], lvs = def.defaultLevels, rates = 0, i = 0;
    while(out.length < n && rates < 40){
      var lv = lvs[i % lvs.length], q = def.generate(lv), figure = q.figure ? expPhrase(expFigure(q.figure)) : '';
      if(q.visuel !== false && !q.figure) throw new Error('figure non décrite');
      var dessins = q.choices.filter(function(c){ return c.draw; });
      if(dessins.length) figure += (figure ? ' ' : '') + expPhrase(dessins.map(function(c){ return c.label + ' : ' + expFigure(c.figure); }).join(' ; '));
      var cle = q.question + '|' + figure;
      if(vus[cle]){ rates++; i++; continue; }
      vus[cle] = 1; i++;
      out.push({ lv:lv, question:q.question, aide:q.sub.replace(/\u2003+/g, ' ; '), figure:figure, choix:q.choices.map(function(c){ return String(c.label); }),
        reponse:String(q.choices.filter(function(c){ return c.ok; })[0].label), explication:q.explain });
    }
    return out;
  }
  // themes : ids de DOMAINS ; n : questions par activité ; graine : même graine = même lot
  function expQuestions(themes, n, graine){
    return withSeed(graine, function(){
      var qs = [], exclues = [];
      DOMAINS.forEach(function(dom){
        if(themes.indexOf(dom.id) === -1) return;
        FAMILIES.forEach(function(f){ if(f.key !== 'qcm' && f.domain === dom.id) exclues.push({ activite:f.tag, raison:'se fait avec le doigt sur l\'écran' }); });
        QCM_TYPE_DEFS.forEach(function(def){
          if(quizDomainId(def) !== dom.id) return;
          var l; try{ l = expActivite(def, n); }catch(e){ exclues.push({ activite:def.longLabel, raison:e.message }); return; }
          l.forEach(function(q, i){ q.id = def.id + '-' + (i + 1); q.activite = def.longLabel; q.theme = dom.label; qs.push(q); });
        });
      });
      return { qs:qs, exclues:exclues };
    });
  }

  var EXPORT_CONSIGNES = {
    role:'Tu relis les questions d\'un jeu éducatif. Le but est de trouver les erreurs du jeu : réponds par toi-même, puis tes réponses seront comparées à celles du jeu.',
    public:'Les questions s\'adressent à des enfants de 7 et 8 ans (CE1, programme français). Réponds selon ce programme, avec le vocabulaire de cette classe.',
    lecture:[
      '« question » est l\'énoncé lu par l\'enfant ; « aide » est la petite phrase affichée dessous ; « figure » décrit avec des mots le dessin montré à l\'écran.',
      'L\'enfant voit le dessin, pas la description : ne signale pas qu\'une description est trop longue ou trop difficile pour lui.',
      'Le signe « ? » remplace ce qu\'il faut trouver.'
    ],
    methode:[
      'Traite toutes les questions, dans l\'ordre, sans en sauter. Résous chacune par toi-même, en refaisant les calculs.',
      'N\'écris pas de programme qui répond à la chaîne : lis chaque énoncé et sa figure. Si le lot est trop long, arrête-toi et rends ce qui est fait.',
      'Ne cherche pas à deviner ce que le jeu attend : si ta réponse est différente, c\'est justement ce qui nous intéresse.',
      'Si l\'énoncé est faux, ambigu, mal écrit, peu vraisemblable, ou a plusieurs bonnes réponses, dis-le dans « commentaire ».'
    ],
    champs:{
      id:'le numéro de la question, recopié tel quel',
      reponse:'ta réponse seule, courte, sans phrase. Avec l\'unité si elle est demandée ou affichée (« 12 cm »). Si tu ne peux pas répondre : null',
      etat:'"ok" si tu es sûr ; "doute" si l\'énoncé ou la réponse pose problème ; "impossible" si on ne peut pas répondre',
      commentaire:'obligatoire pour "doute" et "impossible" ; sinon facultatif, si ton raisonnement mérite une explication. Une ou deux phrases'
    },
    rendu:'Rends un seul fichier JSON valide, sans texte autour, de la forme de « modele_de_reponse ». Recopie « lot » et « mode ». Si tu dois t\'arrêter avant la fin, rends un JSON valide avec ce qui est fait : la suite viendra dans un deuxième fichier.'
  };
  function expFichiers(lot, r, infos){
    var base = { lot:lot, parcours:[PARCOURS], version_du_jeu:APP_VERSION, nombre_de_questions:r.qs.length };
    function questions(mode){
      var qcm = mode === 'qcm', c = {}, o = { type:'questions', mode:mode };
      for(var k in EXPORT_CONSIGNES) c[k] = EXPORT_CONSIGNES[k];
      c.choix = qcm ? 'Chaque question a des « choix » : une seule réponse est bonne. Recopie dans « reponse » le texte exact du choix. Signale dans « commentaire » si aucun choix, ou plusieurs, conviennent.'
        : 'Réponse libre : tu n\'as pas les choix. Quelques questions ont quand même des « choix », parce qu\'elles ne veulent rien dire sans eux : recopie alors le texte exact du choix.';
      for(k in base) o[k] = base[k];
      o.consignes = c;
      o.modele_de_reponse = { type:'reponses-ia', lot:lot, mode:mode, ia:'nom et version de ton modèle', reponses:[{ id:'exemple-1', reponse:'12', etat:'ok' }, { id:'exemple-2', reponse:'cm', etat:'doute', commentaire:'On pourrait aussi répondre en mm.' }] };
      o.questions = r.qs.map(function(q){
        var e = { id:q.id, parcours:PARCOURS, theme:q.theme, activite:q.activite, niveau:EXP_NIVEAUX[q.lv], question:q.question };
        if(q.aide) e.aide = q.aide;
        if(q.figure) e.figure = q.figure;
        if(qcm || EXP_CHOIX_UTILES.test(q.question)) e.choix = q.choix;
        return e;
      });
      return o;
    }
    var rep = { type:'reponses-jeu' }; for(var k in base) rep[k] = base[k];
    rep.tirage = infos; rep.activites_non_exportees = r.exclues;
    rep.reponses = r.qs.map(function(q){ return { id:q.id, reponse:q.reponse, explication:q.explication }; });
    return [
      { nom:'questions-libres-' + lot + '.json', titre:'1. Questions, réponse libre', quoi:'À donner à l\'autre IA.', o:questions('libre') },
      { nom:'questions-qcm-' + lot + '.json', titre:'2. Questions avec les choix', quoi:'À donner à l\'autre IA, dans une autre conversation.', o:questions('qcm') },
      { nom:'reponses-' + lot + '.json', titre:'3. Réponses du jeu', quoi:'À ne pas montrer à l\'autre IA.', o:rep }
    ];
  }
  function expTexte(o){ return JSON.stringify(o, null, 1); }

  function exportDialog(){
    document.getElementById('settings-overlay').hidden = true;
    openInfoDialog('🧾 Exporter des questions', function(body){
      function ajout(tag, cls, txt, dans){ var e = document.createElement(tag); if(cls) e.className = cls; if(txt) e.textContent = txt; (dans || body).appendChild(e); return e; }
      ajout('p', 'lesson-p', 'Trois fichiers, pour faire vérifier les questions par une autre IA. La progression de l\'enfant ne change pas.');
      var fs = ajout('fieldset', 'exp-themes'); ajout('legend', '', 'Maths CE1', fs);
      var cases = DOMAINS.map(function(d){
        var l = ajout('label', '', '', fs), c = document.createElement('input'); c.type = 'checkbox'; c.checked = true; c.value = d.id;
        l.appendChild(c); l.appendChild(document.createTextNode(' ' + d.icon + ' ' + d.short)); c.addEventListener('change', total); return c;
      });
      var ln = ajout('label', 'exp-n', 'Questions par activité : '), inp = document.createElement('input');
      inp.type = 'number'; inp.id = 'exp-n'; inp.min = 1; inp.max = EXP_MAX; inp.value = 3; inp.inputMode = 'numeric'; ln.appendChild(inp); inp.addEventListener('input', total);
      var tot = ajout('p', 'muted'); tot.setAttribute('role', 'status');
      var go = ajout('button', 'btn primary', 'Préparer les fichiers'); go.type = 'button'; go.id = 'exp-go'; go.style.width = '100%';
      var zone = ajout('div', 'exp-fichiers'); zone.id = 'exp-fichiers';
      function themes(){ return cases.filter(function(c){ return c.checked; }).map(function(c){ return c.value; }); }
      function nombre(){ return Math.max(1, Math.min(EXP_MAX, parseInt(inp.value, 10) || 1)); }
      function total(){
        var t = themes(), a = QCM_TYPE_DEFS.filter(function(d){ return t.indexOf(quizDomainId(d)) !== -1; }).length, q = a * nombre();
        tot.textContent = 'Environ ' + nb(q, 'question') + '.' + (q > 200 ? ' C\'est beaucoup pour une seule demande : mieux vaut un ou deux thèmes à la fois.' : '');
        go.disabled = !a; zone.textContent = '';
      }
      go.addEventListener('click', function(){
        var graine = 1 + Math.floor(Math.random() * 99999), t = themes(), n = nombre(), r = expQuestions(t, n, graine);
        var j = new Date(), jour = [j.getFullYear(), ('0' + (j.getMonth() + 1)).slice(-2), ('0' + j.getDate()).slice(-2)].join('-');
        zone.textContent = '';
        var msg = ajout('p', 'lesson-p', '', zone); msg.setAttribute('role', 'status');
        msg.textContent = r.qs.length ? '✔ ' + nb(r.qs.length, 'question prête', 'questions prêtes') + '. Prends les trois fichiers maintenant : le prochain lot sera différent.' : 'Ces activités sont trop visuelles pour être exportées.';
        if(!r.qs.length) return;
        expFichiers(PARCOURS + '-' + jour + '-' + graine, r, { graine:graine, themes:t, questions_par_activite:n }).forEach(function(f){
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
