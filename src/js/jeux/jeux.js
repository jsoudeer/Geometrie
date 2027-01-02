  /* ===================== LES JEUX : des parties courtes qui font jouer TOUTE la collection =====================
     Un jeu se déclare avec registerJeu, dans son fichier jeux-<nom>.js :
       id, icone, nom     la tuile (image facultative « jeu-<id> », voir UI_IMG) ; court : nom plus court pour la tuile
       etat()             petite ligne sous le nom (« Étage 7 »)
       regles             liste de phrases, derrière le bouton « ? »
       min                nombre de personnages qu'il faut avoir débloqués
       ouvrir(zone)       dessine le jeu dans zone ; rappelée à chaque ouverture
       fermer()           facultatif : arrête une minuterie ou un son quand on quitte l'écran du jeu
     Deux façons de poser des questions :
       - missionLancer / missionSerie : une vraie activité, sur l'écran d'exercices (figure, leçon, voix : tout est là) ;
       - questionCourte + jeuQuestion : un énoncé court, dans l'écran du jeu. reponseNoter l'ajoute à la Progression.
     Règles communes : une partie est courte et le jeu dit quand elle est finie ; on ne perd jamais ce qu'on a gagné ; pas
     d'attente en temps réel ; au plus 3 récompenses par jeu et par jour (jeuEtoiles). Hasard : rnd(), comme les questions.
     Mémoire : clé geo_jeux, un objet par jeu (jeuMem), toujours désigné par des identifiants. */
  var JEUX = [], jeuOuvert = null;
  function registerJeu(def){ JEUX.push(def); }

  // ---- petits outils d'écran (préfixe jx) ----
  function jxEl(tag, cls, txt){ var e = document.createElement(tag); if(cls) e.className = cls; if(txt !== undefined) e.textContent = txt; return e; }
  function jxBouton(cls, txt, fn){ var b = jxEl('button', cls, txt); b.type = 'button'; b.addEventListener('click', fn); return b; }
  function jxMettre(parent){ for(var i=1;i<arguments.length;i++) if(arguments[i]) parent.appendChild(arguments[i]); return parent; }
  function jxVider(zone, cls){ zone.innerHTML = ''; zone.className = 'jeu-zone ' + (cls || '') + (jeuOuvert && UI_IMG['decor-' + jeuOuvert.id] ? ' avec-decor' : ''); return zone; }
  // Tous les personnages débloqués, des deux clans.
  function jxPersos(){ return CAT_SPRITES.filter(function(s){ return ownedCats[s.id]; }).concat(BRAINROT_SPRITES.filter(function(s){ return ownedBrain[s.id]; })); }
  // Un personnage : son visage (rond) ou en pied.
  function jxVisage(sprite, cls){ var d = jxEl('span', 'jx-visage ' + (cls || '')); d.setAttribute('aria-hidden', 'true'); renderSpriteVisual(d, sprite, 0, spriteEvo(sprite)); return d; }
  function jxPied(sprite, cls){ var d = jxEl('span', 'jx-pied ' + (cls || '')); d.setAttribute('aria-hidden', 'true'); renderCreatureVisual(d, sprite, 'full', 0, spriteEvo(sprite)); return d; }
  function jxParId(id){ return findAnySprite(id); }
  // Accords : les Kawaii sont des filles, les Brainrots des garçons (comme dans vocabulaire.js).
  function jxAcc(s){ var f = spriteSide(s) === 'cats'; return { e:f ? 'e' : '', il:f ? 'elle' : 'il', Il:f ? 'Elle' : 'Il', lui:f ? 'elle' : 'lui' }; }
  // Un tirage au hasard de n éléments différents.
  function jxTirer(liste, n){ return shuffle(liste.slice()).slice(0, n); }
  // Texte d'une bulle, avec le bouton 🔊 quand l'appareil sait parler.
  function jxBulle(txt, cls){
    var b = jxEl('div', 'jx-bulle ' + (cls || '')), s = jxEl('span'); s.innerHTML = questionHtml(milliers(txt)); b.appendChild(s);
    if(VOIX_OK) b.appendChild(voixBouton('Écouter', function(){ return voixTexte(txt); }));
    return b;
  }

  // ---- mémoire des jeux ----
  var jeuxMem = {};
  try{ jeuxMem = JSON.parse(stockLire('geo_jeux') || '{}') || {}; }catch(e){ jeuxMem = {}; }
  function jeuMem(id){ var o = jeuxMem[id]; if(!o || typeof o !== 'object' || Array.isArray(o)) o = jeuxMem[id] = {}; return o; }
  function jeuSauver(){ stockEcrire('geo_jeux', JSON.stringify(jeuxMem)); }
  function jeuxEffacer(){ jeuxMem = {}; stockEffacer('geo_jeux'); jeuOuvert = null; }
  // Personnages qui ont déjà servi aujourd'hui dans ce jeu : ils se reposent jusqu'à demain.
  function jeuRepos(id){
    var o = jeuMem(id);
    if(o.jour !== dayNumber() || !Array.isArray(o.repos)){ o.jour = dayNumber(); o.repos = []; }
    return o.repos;
  }
  // Récompense d'une partie : renvoie le nombre d'étoiles vraiment données (au plus 3 parties récompensées par jour et par jeu).
  function jeuEtoiles(id, n){
    var o = jeuMem('gains');
    if(o.jour !== dayNumber()) o = jeuxMem.gains = { jour:dayNumber() };
    if(n <= 0 || (o[id] || 0) >= 3) return 0;
    o[id] = (o[id] || 0) + 1; jeuSauver(); addStar(n);
    return n;
  }

  // ---- la liste des jeux et le jeu ouvert ----
  function jeuxRendre(){
    var g = document.getElementById('jeux-grille'), n = jxPersos().length; g.innerHTML = '';
    // la Bataille (bataille.js) a son écran à elle : elle ouvre la liste
    var bat = jxBouton('jeu-tuile large', '', function(){ showTab('battle'); });
    jxMettre(bat, uiPicto('jeu-bataille', '⚔️'), jxMettre(jxEl('span', 'jeu-tuile-txt'), jxEl('b', '', 'La bataille'), jxEl('small', '', 'Ton équipe contre l\'autre clan')));
    g.appendChild(bat);
    JEUX.forEach(function(j){
      var ferme = n < j.min;
      var b = jxBouton('jeu-tuile' + (ferme ? ' ferme' : ''), '', function(){
        if(ferme) showSmallToast('🔒 Il te faut ' + j.min + ' personnages (tu en as ' + n + ').'); else jeuOuvrir(j.id);
      });
      b.setAttribute('data-jeu', j.id);
      jxMettre(b, uiPicto('jeu-' + j.id, j.icone), jxMettre(jxEl('span', 'jeu-tuile-txt'), jxEl('b', '', j.court || j.nom), jxEl('small', '', ferme ? '🔒 ' + j.min + ' personnages' : j.etat())));
      g.appendChild(b);
    });
  }
  function jeuDef(id){ return JEUX.filter(function(j){ return j.id === id; })[0]; }
  function jeuOuvrir(id){
    var j = jeuDef(id);
    if(jxPersos().length < j.min){ showTab('jeux'); return; }
    jeuOuvert = j;
    document.getElementById('jeu-titre').textContent = j.nom;
    uiFond(document.getElementById('jeu-zone'), '--decor', 'decor-' + id);
    showTab('jeu');
    j.ouvrir(jxVider(document.getElementById('jeu-zone')));
  }
  function jeuZone(cls){ return jxVider(document.getElementById('jeu-zone'), cls); }
  document.getElementById('jeu-retour').addEventListener('click', jeuRetour);
  document.getElementById('jeu-aide').addEventListener('click', function(){
    if(!jeuOuvert) return;
    openInfoDialog(jeuOuvert.icone + ' ' + jeuOuvert.nom, function(body){ LESSON_UI.list(body, jeuOuvert.regles); });
  });

  // ---- choisir des personnages : pages sans défilement ----
  // o : { liste, n (combien), repos:[ids], info(s) petit texte, bon(s) à mettre en avant, tri(s) les plus grands d'abord, ok(liste), valider (texte du bouton) }
  function jeuChoisir(zone, o){
    var tri = o.tri || o.bon, pris = [], page = 0, boite = jxEl('div', 'jx-choix'), grille = jxEl('div', 'jx-grille'), pied = jxEl('div', 'jx-choix-pied');
    zone.appendChild(jxMettre(boite, grille, pied));
    var liste = o.liste.slice().sort(function(a, b){ return (o.repos.indexOf(a.id) !== -1) - (o.repos.indexOf(b.id) !== -1) || (tri ? tri(b) - tri(a) : 0); });
    var larg = grille.clientWidth || 300, haut = grille.clientHeight || 300, cols = Math.max(4, Math.floor(larg / 92));
    function rangsPour(h){ return Math.max(1, Math.floor((h + 6) / 96)); }      // une rangée : 90 px + 6 d'écart (jeux.css)
    var rangs = rangsPour(haut); if(o.n > 1 || liste.length > cols * rangs) rangs = rangsPour(haut - 54);      // place du pied (pages, bouton)
    var parPage = cols * rangs, pages = Math.max(1, Math.ceil(liste.length / parPage));
    grille.style.gridTemplateColumns = 'repeat(' + cols + ', minmax(0,1fr))';
    function rendre(){
      grille.innerHTML = ''; pied.innerHTML = '';
      liste.slice(page * parPage, (page + 1) * parPage).forEach(function(s){
        var dort = o.repos.indexOf(s.id) !== -1, la = pris.indexOf(s) !== -1;
        var b = jxBouton('jx-perso' + (la ? ' pris' : '') + (!dort && o.bon && o.bon(s) ? ' bon' : ''), '', function(){
          if(la) pris.splice(pris.indexOf(s), 1);
          else { if(pris.length >= o.n) pris.shift(); pris.push(s); }
          if(o.n === 1 && pris.length){ o.ok(pris); return; }
          rendre();
        });
        b.disabled = dort; b.setAttribute('aria-pressed', la ? 'true' : 'false'); b.setAttribute('data-id', s.id);
        jxMettre(b, jxVisage(s), jxEl('span', 'jx-nom', s.name), jxEl('small', '', dort ? '💤 demain' : o.info(s)));
        grille.appendChild(b);
      });
      if(pages > 1){
        var moins = jxBouton('jeu-rond', '◀', function(){ page = (page - 1 + pages) % pages; rendre(); }), plus = jxBouton('jeu-rond', '▶', function(){ page = (page + 1) % pages; rendre(); });
        moins.setAttribute('aria-label', 'Personnages précédents'); plus.setAttribute('aria-label', 'Personnages suivants');
        jxMettre(pied, moins, jxEl('span', 'jx-page', (page + 1) + ' / ' + pages), plus);
      }
      if(o.n > 1){
        var go = jxBouton('btn primary jx-go', (o.valider || 'C\'est parti !') + ' (' + pris.length + '/' + o.n + ')', function(){ o.ok(pris); });
        go.disabled = pris.length < (o.mini || o.n); pied.appendChild(go);
      }
    }
    rendre();
  }

  // ---- questions ----
  // Activités à énoncé court, sans figure : pour les jeux qui posent leurs questions sur leur propre écran.
  var TYPES_COURTS = ['calc','soustraction','doubleMoitie','complement','tables','compare','numeration','ordre','plusMoins','fois10','encadrer','multiplier','centimes','mesures','masses','contenances'];
  // Une activité de contenu.js en une seule question courte. « Trier » et « relier » : une étiquette, et sa place ou sa paire parmi trois.
  function questionDeContenu(q, d){
    var c = q.contenu; if(c.entendu || c.eclair || c.ecoute || c.texte) return null;
    if(c.format === 'choisir') return q.visuel === false ? { text:q.question, options:q.choices } : null;
    if(c.format !== 'trier' && c.format !== 'relier') return null;
    var e = pick(c.etiquettes || c.gauche), ok = c.reponse[e], autres = (c.colonnes || c.droite).filter(function(x){ return x !== ok; });
    if(foEmoji(e) || foEmoji(ok)) return null;
    return { text:d.label.replace(/\s*[?…]$/, '') + ' : ' + e.replace(/\.$/, '') + ' ?', options:shuffle([ok].concat(cPlusieurs(autres, Math.min(2, autres.length)))).map(function(x){ return { label:x, ok:x === ok }; }), explain:cMaj(e.replace(/\.$/, '')) + ' : ' + ok + '.' };
  }
  function questionCourte(max){
    var us = unitesMonNiveau().filter(function(u){ var d = u.type && quizTypeById(u.type); return d && (d.contenu || TYPES_COURTS.indexOf(u.type) !== -1); });
    for(var i=0;i<60 && us.length;i++){
      var u = pickFresh('qcourte|' + us.length, us), d = quizTypeById(u.type), q = d.generate(u.lv), x = q.contenu ? questionDeContenu(q, d) : q.visuel === false ? { text:q.titre || q.question, options:q.choices } : null;
      if(!x || x.text.length > max || /\bces\b|parmi|lequel|laquelle/i.test(x.text) ||      // « de ces nombres » : ne veut rien dire sans les réponses
        x.options.some(function(c){ return c.draw || c.label.length > 16; })) continue;
      return { text:x.text, options:x.options.map(function(c){ return { label:c.label, ok:!!c.ok }; }), explain:x.explain || q.explain || (q.contenu && q.contenu.explication), type:u.type, dom:quizDomainId(d), lv:u.lv };
    }
    if(!/^anglais/.test(PARCOURS)) return SKILLS.double.ask(0);
    // en anglais, presque tout s'écoute : une question toute simple, avec les mêmes mots
    var m = cPlusieurs(PARCOURS === 'anglais-cp' ? EN_BASE : EN_BASE.concat(EN_PLUS), 3);
    return { text:'En anglais, ' + m[0].fr + ', c\'est…', options:shuffle(m.map(function(y, k){ return { label:y.en, ok:!k }; })), explain:'« ' + m[0].en + ' » : ' + m[0].fr + '.' };
  }
  // Toutes les activités à leur niveau « À mon niveau », quel que soit le menu.
  function unitesMonNiveau(){
    var a = { l:levelMode, p:practiceMode, m:appMode };
    levelMode = 'auto'; practiceMode = 'free'; appMode = 'auto';
    try{ return levelUnits(); } finally { levelMode = a.l; practiceMode = a.p; appMode = a.m; }
  }
  function reponseNoter(q, ok){
    if(!q.type) return;
    progNoter(q.dom, 'qcm', q.type, q.lv, ok); memoNoter('qcm|' + q.type, ok); nivNoter(q.dom, q.lv, ok);
  }
  // Une activité d'un thème au niveau demandé (ou au plus proche où ce thème en a).
  function uniteDuTheme(dom, lv){
    var us = domainUnits(dom), l = [];
    [lv, lv - 1, lv + 1, lv - 2, lv + 2].some(function(n){ if(n < 0 || n > 2) return false; l = us.filter(function(u){ return unitAvailable(u, n); }); lv = n; return l.length > 0; });
    var u = pickFresh('theme|' + dom + '|' + lv + '|' + l.length, l);
    return { key:u.key, type:u.type, lv:lv };
  }
  // Une activité précise (« clock-lire », « qcm|tables »), au niveau de l'enfant ou au plus proche ; null si elle n'existe plus.
  function uniteParId(id){
    var qcm = id.indexOf('qcm|') === 0, type = qcm ? id.slice(4) : null, key = qcm ? 'qcm' : id;
    var dom = qcm ? (quizTypeById(type) ? quizDomainId(quizTypeById(type)) : null) : (familyDef(key) ? domainOrFallback(familyDef(key).domain) : null);
    var u = dom && domainUnits(dom).filter(function(x){ return x.key === key && x.type === type; })[0]; if(!u) return null;
    var l = domLevel(dom), lv = [l, l - 1, l + 1, l - 2, l + 2].filter(function(n){ return n >= 0 && n <= 2 && unitAvailable(u, n); })[0];
    return { key:key, type:type, lv:lv, label:u.label, dom:dom };
  }
  // Affiche une question { text, options:[{label, ok}], explain } et ses boutons ; fin(ok) après « Continuer ».
  function jeuQuestion(zone, q, fin, opts){
    opts = opts || {};
    var boite = jxEl('div', 'jx-question'), rep = jxEl('div', 'jx-reponses n' + q.options.length), retour = jxEl('div', 'jx-retour');
    retour.setAttribute('role', 'status');
    jxMettre(boite, jxBulle(q.text), rep, retour); zone.appendChild(boite);
    q.options.forEach(function(o){
      var b = jxBouton('choice-btn', milliers(o.label), function(){
        rep.querySelectorAll('button').forEach(function(x){ x.disabled = true; if(x._ok) x.classList.add('correct'); });
        if(!o.ok) b.classList.add('wrong');
        playSound(o.ok ? 'good' : 'bad');
        jxMettre(retour, jxEl('p', o.ok ? 'ok' : 'ko', insecables((o.ok ? '✔ Bravo ! ' : '✘ Pas cette fois. ') + (q.explain ? milliers(q.explain) : ''))));
        var s = jxBouton('btn primary', opts.suite || 'Continuer ➜', function(){ fin(o.ok); }); retour.appendChild(s); s.focus({ preventScroll:true });
      });
      b._ok = o.ok; rep.appendChild(b);
    });
    return boite;
  }
  // n questions de suite sur l'écran d'exercices ; fin(résultats) quand elles sont toutes faites.
  function missionSerie(o){
    var res = [];
    missionLancer({
      ecran:o.ecran, tirer:o.tirer, quitter:o.quitter, texte:function(){ return o.texte; },
      pas:function(){ var l = res.slice(); while(l.length < o.n) l.push(null); return l; },
      fini:function(ok){ res.push(ok ? 1 : 0); if(res.length < o.n){ missionSuite(); return; } missionFermer(); o.fin(res); }
    });
  }

  // ---- fin de partie ----
  // o : { icone, image (élément), titre, texte, gain (étoiles données), persos:[…], boutons:[[texte, fn], …] } ; le premier bouton est mis en avant.
  function jeuFin(o){
    var z = jeuZone('jeu-fin');
    if(o.persos && o.persos.length){ var r = jxEl('div', 'jx-rang'); o.persos.forEach(function(s){ r.appendChild(jxPied(s)); }); z.appendChild(r); }
    else z.appendChild(jxEl('p', 'jeu-fin-ico', o.icone));
    if(o.image){ o.image.classList.add('jeu-fin-image'); z.appendChild(o.image); }
    var h = jxEl('h3', '', o.titre); h.tabIndex = -1; z.appendChild(h);
    if(o.texte) z.appendChild(jxEl('p', 'jeu-fin-txt', insecables(o.texte)));
    if(o.gain) z.appendChild(jxEl('p', 'jeu-gain', '+' + o.gain + ' ⭐'));
    var row = jxEl('div', 'jeu-fin-boutons');
    o.boutons.forEach(function(b, i){ row.appendChild(jxBouton('btn ' + (i ? 'ghost' : 'primary'), b[0], b[1])); });
    z.appendChild(row);
    if(o.gain) playSound('good');
    h.focus({ preventScroll:true });
  }
  function jeuRetour(){ showTab('jeux'); }
