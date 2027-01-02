  /* ===================== CONTENU : LES QUESTIONS DES CINQ CLASSES, TOUTES MATIÈRES =====================
     Une activité = registerContenu({ id, matiere, theme, nom, cp, ce1, ce2, cm1, cm2 }) ; pour chaque classe : une fonction (niveau 0, 1, 2) → question,
     ou rien si la classe ne la fait pas ; cpNiveaux, ce1Niveaux… : les niveaux qui existent ([0,1,2] par défaut).
     Elle devient un type de Quizz (registerQuizType) dans le parcours « matière-classe » : Séance, niveaux, Progression, leçons et
     jeux marchent donc comme pour les autres. Ajouter une classe à une activité déjà écrite : contenuPlus(id, { ce2:… }).
     Reprendre une activité de maths du CE1 dans une autre classe : reprise(classe, id, niveaux, réglages).
     Les règles sont dans src/js/contenu/ ; les phrases, les mots et les questions, dans src/contenu/ (un fichier par matière et par classe).
     Une question = { format, question, reponse, explication } et, selon le format (écrans : formats.js) :
       choisir    choix (une bonne réponse)                       reponse : le texte du choix
       toucher    choix (plusieurs bonnes réponses)               reponse : la liste, sans ordre
       ordonner   etiquettes mélangées (parfois une de trop)      reponse : la liste dans l'ordre
       trier      etiquettes, colonnes                            reponse : { étiquette: colonne }
       relier     gauche, droite                                  reponse : { gauche: droite }
       ecrire     l'enfant tape un nombre, un mot, une phrase     reponse : le texte
     En plus, si besoin :
       aide       la petite phrase sous la question
       texte      à lire ; eclair : mot montré une seconde
       entendu    dit par l'appareil (piste audio si elle existe, sinon synthèse vocale : voix.js) ; langue:'en' pour l'anglais
       ecoute     'choix' : l'appareil dit les réponses une par une ; 'etiquettes' : il dit celle qu'on touche (jamais quand il faut les LIRE)
       masque     relier : à gauche, des mots à écouter, pas encore écrits (anglais au CP)
       figure     { type, d } : un dessin de SCENES (contenu-dessins.js), décrit dans EXP_FIGURES ; cachee : déjà visible dans les réponses
     JAMAIS de réponse à dire à voix haute (choix de l'utilisateur, 01/01/2027). */
  var CONTENUS = [];
  function registerContenu(c){ CONTENUS.push(c); contenuClasses(c, c); }
  // Ajoute des classes à une activité déjà écrite : contenuPlus('tableau', { ce2:…, cm1:… }). Même leçon, même nom (sauf si « nom » est donné).
  function contenuPlus(id, o){ var c = CONTENUS.filter(function(x){ return x.id === id; })[0]; contenuClasses(Object.assign({}, c, { nom:o.nom || c.nom }), o); }
  function contenuClasses(c, par){
    ['cp', 'ce1', 'ce2', 'cm1', 'cm2'].forEach(function(cl){
      if(!par[cl]) return;
      var k = par.noms && par.noms[cl] ? Object.assign({}, c, { nom:par.noms[cl] }) : c;      // « noms » : un nom propre à une classe
      registerQuizType({ id:c.id, domain:c.theme, label:k.nom, longLabel:k.nom, defaultLevels:par[cl + 'Niveaux'] || [0, 1, 2], contenu:true, randomNote:contenuNote(c),
        generate:function(lv){ return contenuJeu(par[cl](lv), k); } }, c.matiere + '-' + cl);
    });
  }
  // En Chronométré : seulement ce qui se répond vite (pas de texte à lire, ni à trier, relier, ordonner, pas de phrase à écrire).
  function contenuRapide(d){
    if(d.rapide === undefined) d.rapide = withSeed(1, function(){ return d.defaultLevels.every(function(lv){ var q = d.generate(lv).contenu; return !q.texte && (q.format === 'choisir' || (q.format === 'ecrire' && !/ /.test(q.reponse))); }); });
    return d.rapide;
  }
  // Ce que dit le panneau « Activités & difficulté ».
  function contenuNote(c){ return 'Les questions changent à chaque fois ; les plus simples en Facile, les plus longues ou les plus rares en Difficile.'; }
  // Ce qui distingue deux questions de la même activité (l'ordre des choix et des étiquettes ne compte pas).
  function contenuCle(q){
    var r = q.reponse;
    return [q.question, typeof q.figure === 'object' && q.figure ? JSON.stringify(q.figure.d) : q.figure, q.texte, q.entendu, q.choix && q.format !== 'choisir' ? q.choix.slice().sort() : '',
      typeof r !== 'object' ? r : JSON.stringify(Array.isArray(r) ? r : Object.keys(r).sort().map(function(k){ return [k, r[k]]; }))].join('|');
  }
  // La question au format du Quizz (orchestrateur.js, ecran.js) ; q.contenu garde l'original pour formats.js et l'export.
  function contenuJeu(q, c){
    var f = q.figure && !q.figure.cachee ? q.figure : null;
    return { tag:c.nom, question:q.question, sub:q.aide || '', explain:q.resume === undefined ? q.explication : q.resume, visuel:!!f, figure:f, cle:contenuCle(q), contenu:q, format:q.format,
      muet:!!(q.eclair || q.texte || q.ecoute) || (c.matiere === 'francais' && /^(sons|lire|ecrire)$/.test(c.theme)),      // les réponses ne sont pas lues à voix haute
      exact:c.matiere === 'francais' || c.matiere === 'anglais',      // l'écriture des réponses compte : pas de majuscule ajoutée
      draw:function(){ var svg = document.getElementById('m4Svg'); svg.setAttribute('viewBox', '0 0 200 200'); svg.innerHTML = ''; if(f) SCENES[f.type].draw(svg, f.d); },
      reveal:f && SCENES[f.type].reveal ? function(){ SCENES[f.type].reveal(document.getElementById('m4Svg'), f.d); } : null,
      choices:q.format === 'choisir' ? q.choix.map(function(l){ return { label:String(l), ok:String(l) === q.reponse }; }) : [] };
  }
  // Reprend une activité de maths du CE1 dans une autre classe. niveaux : ceux du CE1 qu'on garde, le premier devient « Facile »… ;
  // reglages : d'autres nombres, niveau par niveau (fiches seulement).
  function reprise(classe, id, niveaux, reglages){
    var d = quizTypeById(id, 'maths-ce1'), def = d, cp = classe === 'cp';
    if(!d) return;   // thème retiré (src/README.md, « Retirer un thème »)
    if(reglages){
      var f = {}, k; for(k in TEMPLATE_FICHES[id]) f[k] = TEMPLATE_FICHES[id][k];
      f.levels = f.levels.map(function(l, i){ return Object.assign({}, l, reglages[i] || {}); });
      def = makeTemplateDef(f);
    }
    registerQuizType({ id:id, domain:d.domain, label:d.label, longLabel:d.longLabel, defaultLevels:niveaux.map(function(n, i){ return i; }), reprise:true,
      randomNote:'Comme au CE1' + (cp ? ', avec les nombres du CP.' : ', à partir des questions les plus difficiles.'), generate:function(lv, svgId){
        for(var g=0;g<60;g++){ var q = def.generate(niveaux[lv], svgId); if(!cp || !/ × /.test(q.question + q.sub)) break; }   // le signe × s'apprend au CE1
        if(cp) q.explain = q.explain.replace(/ × /g, ' fois ');
        return q;
      } }, 'maths-' + classe);
  }

  /* ---- Outils pour écrire une question ---- */
  function cListe(t){ return Array.isArray(t) ? t : t.split('|').map(function(x){ return x.trim(); }); }
  // Une liste rangée du plus simple au plus difficile : la moitié qui correspond au niveau, et au moins « mini » éléments (12),
  // sinon on retombe toujours sur les mêmes ; les parts se chevauchent.
  function cNiveau(l, lv, mini){ var n = l.length, m = Math.min(n, Math.max(mini || 12, Math.ceil(n/2))), d = Math.round((n - m)*lv/2); return l.slice(d, d + m); }
  // Un élément de cette moitié, le moins vu (variete.js).
  function cUn(cle, l, lv){ return moinsVus('c|' + cle, cNiveau(l, lv), 1)[0]; }
  function cPlusieurs(l, n){ return shuffle(l.slice()).slice(0, n); }
  function cMaj(t){ return t.charAt(0).toUpperCase() + t.slice(1); }
  function cPlus(q, plus){ for(var k in plus || {}) q[k] = plus[k]; return q; }
  // fixe : les choix gardent l'ordre donné dans « plus.choix » (Vrai / Faux, < = >)
  function qChoisir(question, bonne, fausses, explication, plus){
    var l = [String(bonne)];
    fausses.forEach(function(f){ f = String(f); if(l.indexOf(f) === -1 && l.length < 4) l.push(f); });
    return cPlus({ format:'choisir', question:question, choix:shuffle(l), reponse:String(bonne), explication:explication }, plus);
  }
  function qToucher(question, choix, bonnes, explication, plus){ return cPlus({ format:'toucher', question:question, choix:choix, reponse:bonnes, explication:explication }, plus); }
  function qEcrire(question, reponse, explication, plus){ return cPlus({ format:'ecrire', question:question, reponse:String(reponse), explication:explication }, plus); }
  // intrus : étiquettes de trop, à laisser de côté
  function qOrdonner(question, liste, explication, plus, intrus){
    var e, g = 0; do { e = shuffle(liste.concat(intrus || [])); } while(e.join('|') === liste.join('|') && ++g < 20);
    return cPlus({ format:'ordonner', question:question, etiquettes:e, reponse:liste, explication:explication }, plus);
  }
  // colonnes : { nom:[étiquettes] } ; n étiquettes en tout, au moins une par colonne
  function qTrier(question, colonnes, n, explication, plus){
    var noms = Object.keys(colonnes), rep = {}, pris = [], reste = [];
    noms.forEach(function(c){ var p = moinsVus('tri|' + question, colonnes[c], 1)[0]; pris.push([p, c]); colonnes[c].forEach(function(x){ if(x !== p) reste.push(x); }); });
    moinsVus('tri|' + question, reste, Math.max(0, n - pris.length)).forEach(function(x){ pris.push([x, noms.filter(function(c){ return colonnes[c].indexOf(x) !== -1; })[0]]); });
    shuffle(pris).forEach(function(x){ rep[x[0]] = x[1]; });
    var phrases = pris.some(function(x){ return /[.!?]$|^[A-ZÀ-Ý].* .* /.test(x[0]); });   // des phrases (même sans leur point) à ranger : entre guillemets
    var bilan = noms.map(function(c){ return cMaj(c) + ' : ' + Object.keys(rep).filter(function(x){ return rep[x] === c; }).map(function(x){ return phrases ? '« ' + x + ' »' : x; }).join(', ').replace(/([^.!?] »|[^»])$/, '$1.'); }).join(' ');
    return cPlus({ format:'trier', question:question, etiquettes:Object.keys(rep), colonnes:noms, reponse:rep, resume:explication || '', explication:(explication ? explication + ' ' : '') + bilan }, plus);      // « resume » : à l'écran, le rangement corrigé se voit déjà
  }
  function qRelier(question, paires, explication, plus){
    var rep = {}; paires.forEach(function(p){ rep[p[0]] = p[1]; });
    return cPlus({ format:'relier', question:question, gauche:paires.map(function(p){ return p[0]; }), droite:shuffle(paires.map(function(p){ return p[1]; })), reponse:rep,
      resume:explication || '', explication:(explication ? explication + ' ' : '') + cMaj(paires.map(function(p){ return p[0] + ' → ' + p[1]; }).join(', ')) + '.' }, plus);
  }
  /* ---- Les textes (src/contenu/…, assemblés par tools/build.py dans TXT ; mode d'emploi : src/contenu/README.md) ----
     Un chemin = « matière/fichier/section » : 'decouverte/ce1/dents' est la section « dents » de src/contenu/decouverte/ce1.txt. */
  function cSection(chemin){ var s = TXT[chemin]; if(!s) throw new Error('Texte introuvable : ' + chemin); return s; }
  // Les lignes d'une section : une liste, ou { colonne:[lignes] } s'il y a des [colonnes]. Toujours une copie.
  function txt(chemin){ var s = cSection(chemin), c = {}; if(s.l) return s.l.slice(); Object.keys(s.c).forEach(function(k){ c[k] = s.c[k].slice(); }); return c; }
  // Une banque : « question | bonne réponse | fausse | fausse # explication ». Lignes données : elles ne viennent pas telles quelles du fichier.
  function cBanque(chemin, lignes){
    var l = (lignes || txt(chemin)).map(function(t){ var p = t.split('#'), c = cListe(p[0]); return { q:c[0], ok:c[1], non:c.slice(2), e:p[1].trim() }; });
    return function(lv){ var x = cUn(chemin, l, lv); return qChoisir(x.q, x.ok, x.non, x.e); };
  }
  // Trier : des [colonnes] ; n : nombre d'étiquettes à chaque niveau.
  function cTri(chemin, n){ var s = cSection(chemin); return function(lv){ return qTrier(s.question, s.c, n[lv], s.explication); }; }
  // Relier : « gauche | droite » ; n paires.
  function cRelier(chemin, n){ var s = cSection(chemin), l = s.l.map(function(t){ return t.split('|'); }); return function(lv){ return qRelier(s.question, moinsVus('relier|' + s.question, cNiveau(l, lv, 20), n), s.explication); }; }
  // Remettre dans l'ordre : « titre : étape | étape | étape ».
  function cOrdre(chemin){ var s = cSection(chemin); return function(lv){ var p = cUn(chemin, s.l, lv).split(' : '), e = cListe(p[1]); return qOrdonner(s.question + ' ' + p[0] + '.', e, 'Chaque étape prépare la suivante : ' + e.join(', ') + '.'); }; }
  // Plusieurs sortes de questions pour une même activité, chacune à son tour.
  function cMelange(cle, l){ return function(lv){ return moinsVus('mel|' + cle, l, 1)[0](lv); }; }
  function cDe(nom){ return (/^[AEIOUÉ]/.test(nom) ? 'd\'' : 'de ') + nom; }
  function cRang(n){ return n === 1 ? '1er' : n + 'e'; }
