  /* @debug : questions pas encore jouables, absentes de la version magasin (tools/build.py) */
  /* ===================== CONTENU : LES QUESTIONS DU CP ET DU CE1, TOUTES MATIÈRES =====================
     Les activités qui ne sont PAS ENCORE JOUABLES : elles attendent leurs écrans (trier, relier, ordonner, écrire, écouter).
     Elles sortent déjà dans « Exporter des questions » (export-questions.js), pour être relues avant d'être mises en jeu.
     Une activité = registerContenu({ id, matiere, theme, nom, cp, ce1 }) ; cp et ce1 : une fonction (niveau 0, 1, 2) → question,
     ou rien si la classe ne la fait pas ; cpNiveaux / ce1Niveaux : les niveaux qui existent ([0,1,2] par défaut).
     Une activité de maths du CE1 reprise au CP avec d'autres nombres : repriseCP(id, niveaux, réglages).
     Une question = { format, question, reponse, explication } et, selon le format :
       choisir    choix (une bonne réponse)                       reponse : le texte du choix
       toucher    choix (plusieurs bonnes réponses)               reponse : la liste, sans ordre
       ordonner   etiquettes mélangées (parfois une de trop)      reponse : la liste dans l'ordre
       trier      etiquettes, colonnes                            reponse : { étiquette: colonne }
       relier     gauche, droite                                  reponse : { gauche: droite }
       ecrire     l'enfant tape un nombre ou un mot               reponse : le texte
     En plus, si besoin : aide, texte (à lire), entendu (dit par l'appareil ; langue:'en' pour l'anglais), figure (dessin décrit avec
     des mots), eclair (mot montré une seconde). JAMAIS de réponse à dire à voix haute (choix de l'utilisateur, 01/01/2027).
     Au CP, l'enfant ne lit pas encore bien : les consignes seront dites par l'appareil. */
  var CONTENUS = [];
  var CONTENU_THEMES = {
    francais:[
      { id:'sons', icon:'👂', short:'Sons', label:'Sons et lettres' }, { id:'lire', icon:'📖', short:'Lire', label:'Lire et comprendre' },
      { id:'ecrire', icon:'✏️', short:'Écrire', label:'Écrire sans erreur' }, { id:'mots', icon:'💬', short:'Mots', label:'Vocabulaire' },
      { id:'phrase', icon:'🧱', short:'Phrase', label:'Grammaire' }, { id:'accords', icon:'🤝', short:'Accords', label:'Accords' },
      { id:'verbes', icon:'⏳', short:'Verbes', label:'Conjugaison' } ],
    decouverte:[
      { id:'vivant', icon:'🌱', short:'Vivant', label:'Êtres vivants' }, { id:'corps', icon:'🦷', short:'Corps', label:'Mon corps' },
      { id:'matiere', icon:'🧊', short:'Matière', label:'Matière et énergie' }, { id:'objets', icon:'🔧', short:'Objets', label:'Objets et robots' },
      { id:'planete', icon:'♻️', short:'Planète', label:'Prendre soin de la Terre' }, { id:'duree', icon:'📅', short:'Temps', label:'Le temps qui passe' },
      { id:'histoire', icon:'🏰', short:'Histoire', label:'Histoire' }, { id:'espace', icon:'🗺️', short:'Espace', label:'Géographie' },
      { id:'vivre', icon:'🫶', short:'Ensemble', label:'Vivre ensemble, sécurité' }, { id:'arts', icon:'🎨', short:'Arts', label:'Arts et musique' } ],
    anglais:[
      { id:'vocabulaire', icon:'🔤', short:'Mots', label:'Les mots' }, { id:'themes', icon:'🧺', short:'Thèmes', label:'Par thème' },
      { id:'parler', icon:'👋', short:'Échanger', label:'Comprendre et répondre' } ]
  };
  function registerContenu(c){ CONTENUS.push(c); }
  // Reprend une activité de maths du CE1 au CP. niveaux : ceux du CE1 qu'on garde ; reglages : les nombres du CP (fiches seulement).
  function repriseCP(id, niveaux, reglages){
    var d = quizTypeById(id), def = d;
    if(!d) return;   // thème retiré (src/README.md, « Retirer un thème »)
    if(reglages){
      var f = {}, k; for(k in TEMPLATE_FICHES[id]) f[k] = TEMPLATE_FICHES[id][k];
      f.levels = f.levels.map(function(l, i){ return Object.assign({}, l, reglages[i] || {}); });
      def = makeTemplateDef(f);
    }
    registerContenu({ id:'cp-' + id, matiere:'maths', theme:d.domain, nom:d.longLabel, cpNiveaux:niveaux, quiz:def, cp:function(lv){
      for(var g=0;g<60;g++){ var q = def.generate(lv); if(!/ × /.test(q.question + q.sub)) break; }   // le signe × s'apprend au CE1
      q.explain = q.explain.replace(/ × /g, ' fois '); return q;
    } });
  }

  /* ---- Outils pour écrire une question ---- */
  function cListe(t){ return t.split('|').map(function(x){ return x.trim(); }); }
  // Une liste rangée du plus simple au plus difficile : la moitié qui correspond au niveau (au moins 6 éléments ; les parts se chevauchent).
  function cNiveau(l, lv){ var n = l.length, m = Math.min(n, Math.max(6, Math.ceil(n/2))), d = Math.round((n - m)*lv/2); return l.slice(d, d + m); }
  // Un élément de cette moitié, sans remise.
  function cUn(cle, l, lv){ return pickFresh('contenu|' + cle + '|' + lv, cNiveau(l, lv)); }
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
    noms.forEach(function(c){ var l = shuffle(colonnes[c].slice()); pris.push([l[0], c]); l.slice(1).forEach(function(x){ reste.push([x, c]); }); });
    pris = pris.concat(shuffle(reste).slice(0, Math.max(0, n - pris.length)));
    shuffle(pris).forEach(function(x){ rep[x[0]] = x[1]; });
    var phrases = pris.some(function(x){ return /[.!?]$/.test(x[0]); });   // des phrases à ranger : entre guillemets
    var bilan = noms.map(function(c){ return cMaj(c) + ' : ' + Object.keys(rep).filter(function(x){ return rep[x] === c; }).map(function(x){ return phrases ? '« ' + x + ' »' : x; }).join(', '); }).join(phrases ? ' ' : '. ') + (phrases ? '' : '.');
    return cPlus({ format:'trier', question:question, etiquettes:Object.keys(rep), colonnes:noms, reponse:rep, explication:(explication ? explication + ' ' : '') + bilan }, plus);
  }
  function qRelier(question, paires, explication, plus){
    var rep = {}; paires.forEach(function(p){ rep[p[0]] = p[1]; });
    return cPlus({ format:'relier', question:question, gauche:paires.map(function(p){ return p[0]; }), droite:shuffle(paires.map(function(p){ return p[1]; })), reponse:rep,
      explication:(explication ? explication + ' ' : '') + cMaj(paires.map(function(p){ return p[0] + ' → ' + p[1]; }).join(', ')) + '.' }, plus);
  }
  // Une banque de lignes « question | bonne réponse | fausse | fausse | explication » (explication en dernier, précédée de « # »).
  function cBanque(cle, lignes){
    var l = lignes.map(function(t){ var p = t.split('#'), c = cListe(p[0]); return { q:c[0], ok:c[1], non:c.slice(2), e:p[1].trim() }; });
    return function(lv){ var x = cUn(cle, l, lv); return qChoisir(x.q, x.ok, x.non, x.e); };
  }
  function cDe(nom){ return (/^[AEIOUÉ]/.test(nom) ? 'd\'' : 'de ') + nom; }
  function cRang(n){ return n === 1 ? '1er' : n + 'e'; }
  /* @fin-debug */
