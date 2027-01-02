  /* ===================== JEU 1 : L'ÉQUIPE DU JOUR =====================
     Chaque jour, trois personnages accompagnent la Séance : ceux qui ne sont pas venus depuis le plus longtemps, un par
     rôle quand c'est possible. Chacun aide UNE fois (deux s'il est diplômé), au moment choisi par l'enfant :
       🏹 archer     Œil perçant : retire deux mauvaises réponses
       💖 soutien    Deuxième chance : on peut se tromper une fois sur cette question
       ⚔️ classique  Pari : si la réponse est juste, elle vaut 3 ⭐ au lieu de 1 */
  var AIDES = {
    archer:  { ico:'🏹', nom:'Œil perçant',     quoi:'retire deux mauvaises réponses', pouvoir:'cache deux mauvaises réponses. Il en reste moins à regarder !' },
    support: { ico:'💖', nom:'Deuxième chance', quoi:'tu peux te tromper une fois', pouvoir:'te protège : si tu te trompes, tu peux répondre une deuxième fois.' },
    classic: { ico:'⚔️', nom:'Pari',            quoi:'une bonne réponse vaut 3 ⭐', pouvoir:'parie sur toi : si tu réponds juste, tu gagnes 3 ⭐ au lieu de 1.' }
  };
  // { jour, ids:[…], util:{ id:nombre }, vus:{ id:dernier jour } } ; l'équipe est tirée une fois par jour.
  function equipeDuJour(){
    var o = jeuMem('equipe'), jour = dayNumber(), persos = jxPersos();
    if(!o.vus || typeof o.vus !== 'object') o.vus = {};
    if(!Array.isArray(o.ids) || o.jour !== jour || (o.ids.length < 3 && persos.length > o.ids.length)){
      var garde = o.jour === jour && Array.isArray(o.ids) ? o.ids : [], ids = garde.slice();
      var rang = shuffle(persos.slice()).sort(function(a, b){ return (o.vus[a.id] || 0) - (o.vus[b.id] || 0); });
      BT_ROLE_ORDER.forEach(function(r){
        if(ids.length >= 3 || ids.some(function(id){ var s = jxParId(id); return s && s.role === r; })) return;
        var s = rang.filter(function(x){ return x.role === r && ids.indexOf(x.id) === -1; })[0]; if(s) ids.push(s.id);
      });
      rang.forEach(function(s){ if(ids.length < 3 && ids.indexOf(s.id) === -1) ids.push(s.id); });
      if(o.jour !== jour) o.util = {};
      o.jour = jour; o.ids = ids; ids.forEach(function(id){ o.vus[id] = jour; });
      jeuSauver();
    }
    if(!o.util || typeof o.util !== 'object') o.util = {};
    return o.ids.map(jxParId).filter(function(s){ return s && persos.indexOf(s) !== -1; });
  }
  function aidesRestantes(s){ return (diplome(s.id) ? 2 : 1) - (jeuMem('equipe').util[s.id] || 0); }
  // Mauvaises réponses encore en jeu dans la question affichée (vide : ce n'est pas une question à choix).
  function aideMauvaises(){
    var fam = document.getElementById('fam-' + currentFamily);
    return fam ? [].filter.call(fam.querySelectorAll('.choice-btn'), function(b){ return b._ok === false && !b.disabled; }) : [];
  }
  function aidePossible(role){
    var f = flowCourant; if(!f || f.closed) return false;
    return role === 'archer' ? aideMauvaises().length > 1 : role === 'support' ? !f.chance : !f.bonus;
  }
  // Premier toucher : une bulle explique le pouvoir ; deuxième toucher : il est lancé. aideVue : celui qu'on est en train de lire.
  var aideVue = null;
  function aideToucher(s){
    if(aideVue === s.id){ aideVue = null; if(aidesRestantes(s) > 0 && aidePossible(s.role)){ aideUtiliser(s); return; } }
    else aideVue = s.id;
    equipeAidesRendre();
    var b = document.querySelector('#equipe-aides [data-aide="' + s.id + '"]'); if(b) b.focus({ preventScroll:true });
  }
  function aideFermer(){ if(aideVue !== null){ aideVue = null; equipeAidesRendre(); } }
  document.addEventListener('click', function(e){ if(aideVue !== null && !e.target.closest('#equipe-aides')) aideFermer(); }, true);
  document.addEventListener('keydown', function(e){ if(e.key === 'Escape') aideFermer(); });
  function aideUtiliser(s){
    if(!aidePossible(s.role) || aidesRestantes(s) < 1) return;
    var o = jeuMem('equipe');
    if(s.role === 'archer') jxTirer(aideMauvaises(), 2).forEach(function(b){ b.disabled = true; b.classList.add('retire'); b._vu = true; });
    else if(s.role === 'support'){ flowCourant.maxTries++; flowCourant.chance = true; }
    else flowCourant.bonus = 2;
    o.util[s.id] = (o.util[s.id] || 0) + 1; jeuSauver();
    playSound('good');
    showSmallToast(AIDES[s.role].ico + ' ' + s.name + ' : ' + AIDES[s.role].quoi + ' !');
    equipeAidesRendre();
  }
  // Les trois visages à côté du nom de l'activité, pendant la Séance.
  function equipeAidesRendre(){
    var z = document.getElementById('equipe-aides'), on = seanceActive() && seance && !seance.done;
    z.hidden = !on; z.innerHTML = ''; if(!on) return;
    equipeDuJour().forEach(function(s){
      var a = AIDES[s.role], n = aidesRestantes(s), f = flowCourant, actif = f && !f.closed && (s.role === 'support' ? f.chance : s.role === 'classic' ? f.bonus : false);
      var b = jxBouton('aide' + (actif ? ' active' : '') + (aideVue === s.id ? ' choisie' : ''), '', function(){ aideToucher(s); }), prete = n > 0 && aidePossible(s.role);
      jxMettre(b, jxVisage(s), jxEl('span', 'aide-ico', a.ico));
      b.setAttribute('data-aide', s.id);
      if(!prete) b.classList.add('finie');
      b.setAttribute('aria-expanded', aideVue === s.id ? 'true' : 'false');
      b.setAttribute('aria-label', s.name + ', ' + a.nom + (n < 1 ? ', déjà utilisé aujourd\'hui' : ''));
      z.appendChild(b);
      if(aideVue === s.id) z.appendChild(jxMettre(jxEl('span', 'aide-bulle'), jxEl('b', '', a.ico + ' ' + a.nom), jxEl('span', '', insecables(s.name + ' ' + a.pouvoir)),
        jxEl('em', prete ? 'go' : '', actif ? '✔ C\'est lancé.' : n < 1 ? 'Déjà utilisé aujourd\'hui.' : prete ? '👆 Touche encore pour lancer.' : 'Pas possible sur cette question.')));
    });
  }
  registerJeu({
    id:'equipe', icone:'🤝', nom:'Équipe du jour', min:1,
    etat:function(){ return seanceDoneToday() ? '✔ Séance faite' : 'Trois aides t\'attendent'; },
    regles:['Chaque jour, trois personnages viennent t\'aider pendant la Séance.', '🏹 **Œil perçant** retire deux mauvaises réponses.', '💖 **Deuxième chance** : tu peux te tromper une fois.',
      '⚔️ **Pari** : si tu réponds juste, tu gagnes 3 ⭐ au lieu de 1.', 'Touche un visage pour lire son pouvoir, touche-le encore pour le lancer.', 'Chacun aide une seule fois. Un personnage diplômé 🎓 aide deux fois.', 'Demain, trois autres prendront leur place : toute ta collection passe à tour de rôle.'],
    ouvrir:function(zone){
      zone.classList.add('jeu-equipe');
      var rang = jxEl('div', 'eq-rang');
      equipeDuJour().forEach(function(s){
        var a = AIDES[s.role], n = aidesRestantes(s);
        rang.appendChild(jxMettre(jxEl('div', 'eq-carte' + (n < 1 ? ' finie' : '')), jxPied(s), jxEl('b', '', s.name + (diplome(s.id) ? ' 🎓' : '')),
          jxEl('span', 'eq-aide', a.ico + ' ' + a.nom), jxEl('small', '', n < 1 ? 'déjà utilisé' : a.quoi)));
      });
      zone.appendChild(rang);
      zone.appendChild(jxEl('p', 'muted', seanceDoneToday() ? 'La Séance du jour est faite. Demain, une nouvelle équipe !' : 'Pendant la Séance, touche un visage en haut de la question : il t\'explique son pouvoir. Touche-le encore pour le lancer.'));
      zone.appendChild(jxBouton('btn primary jx-large', seanceDoneToday() ? '📅 Encore une séance' : '📅 Commencer la Séance', function(){
        var encore = seanceDoneToday(); if(encore) seance = null;
        showTab('auto');
        if(practiceMode !== 'seance') practiceModeButton('seance').click();
      }));
    }
  });

  /* ===================== JEU 2 : LES DIPLÔMES =====================
     Chaque personnage parraine une activité. 5 questions avec lui, 4 justes ou plus : un tampon. Un tampon par jour et par
     personnage ; trois tampons (donc trois jours différents) : il est diplômé, pour toujours.
     Chaque compétence a 8 activités de maths du CE1 (ECOLES), une par personnage : 80 personnages, 80 activités différentes. Les
     autres ressemblent à une de celles-là. Dans une autre matière : les activités de cette matière. L'activité est notée au premier tampon : elle ne change plus ensuite, même si la liste change. */
  var ECOLES = {
    heure:['clock-lire','clock-regler','qcm|heure','qcm|horlogeChoix','qcm|calendrier','qcm|duree','qcm|droite','qcm|diagramme'],
    monnaie:['qcm|monnaie','qcm|centimes','qcm|vie','qcm|probleme2','qcm|soustraction','qcm|soustractionPosee','qcm|masses','qcm|prixVirgule'],
    table:['qcm|tables','qcm|tableMul','qcm|fois10','qcm|tableau100','qcm|coord','qcm|coordFind','qcm|comptage','qcm|tableau'],
    partage:['atelier-fraction','qcm|fraction','qcm|contenances','qcm|dizainesTout','atelier-axe','qcm|cercle','qcm|multiplier','qcm|fracAjouter'],
    suite:['qcm|suiteNombres','qcm|suiteFormes','qcm|ordre','qcm|codage','qcm|decodage','qcm|lettres','atelier-copie','qcm|motifs'],
    complement:['qcm|complement','qcm|maisons','qcm|completerForme','atelier-sym','qcm|calc','qcm|plusMoins','qcm|addition','qcm|ajouter9'],
    double:['qcm|doubleMoitie','qcm|symVrai','qcm|symVisuel','qcm|numeration','qcm|sides','qcm|vertices','qcm|name','qcm|mult25'],
    moitie:['net','qcm|solideNom','qcm|solideCompte','qcm|angle','qcm|align','qcm|milieu','atelier-erreur','qcm|mult11a19'],
    plusgrand:['qcm|compare','qcm|encadrer','measure','estimate','qcm|mesures','qcm|perimetre','qcm|image','qcm|rang'],
    boost:['qcm|enigme','qcm|chasse','deform','qcm|intrus','qcm|blocs1000','qcm|barres','qcm|situer','qcm|mystere']
  };
  var DIPLOME_TAMPONS = 3, DIPLOME_N = 5, DIPLOME_JUSTES = 4;
  function tampons(id){ var o = jeuMem('diplomes')[id]; return o && Array.isArray(o.j) ? o.j : []; }
  function diplome(id){ return tampons(id).length >= DIPLOME_TAMPONS; }
  function diplomesListe(){ return jxPersos().filter(function(s){ return diplome(s.id); }); }
  function diplomeActivite(s){
    var o = jeuMem('diplomes')[s.id], u = o && o.a && uniteParId(o.a); if(u) return Object.assign({ id:o.a }, u);
    var clan = spriteSide(s) === 'cats' ? 0 : 1, l = ECOLES[s.skill].filter(function(id){ return uniteParId(id); });
    // une autre matière est ouverte : ses activités à elle
    if(PARCOURS !== 'maths-ce1') l = [].concat.apply([], DOMAINS.map(function(d){ return domainUnits(d.id).map(function(u){ return u.type ? 'qcm|' + u.type : u.key; }); }));
    var pairs = (clan ? BRAINROT_SPRITES : CAT_SPRITES).filter(function(x){ return x.skill === s.skill; }).map(function(x){ return x.id; }).sort();
    var id = l[(pairs.indexOf(s.id) * 2 + clan + (PARCOURS === 'maths-ce1' ? 0 : Object.keys(ECOLES).indexOf(s.skill) * 7)) % l.length];
    return Object.assign({ id:id }, uniteParId(id));
  }
  function diplomeFiche(s){
    var z = jeuZone('jeu-diplome'), act = diplomeActivite(s), t = tampons(s.id), fait = diplome(s.id), auj = t.indexOf(dayNumber()) !== -1, A = jxAcc(s);
    jxMettre(z, jxPied(s, 'grand'), jxEl('h3', '', s.name + (fait ? ' 🎓' : '')), jxEl('p', 'dip-act', 'Son activité : ' + act.label));
    var r = jxEl('div', 'dip-tampons'); r.setAttribute('role', 'img'); r.setAttribute('aria-label', t.length + ' tampons sur ' + DIPLOME_TAMPONS);
    for(var i=0;i<DIPLOME_TAMPONS;i++) r.appendChild(jxEl('span', i < t.length ? 'ok' : '', i < t.length ? '✔' : String(i + 1)));
    z.appendChild(r);
    z.appendChild(jxEl('p', 'muted', fait ? 'Diplômé' + A.e + ' ! Dans l\'Équipe du jour, ' + A.il + ' aide deux fois au lieu d\'une.' : auj ? 'Tampon du jour gagné. Le suivant, ce sera demain.'
      : 'Réussis ' + DIPLOME_JUSTES + ' questions sur ' + DIPLOME_N + ' avec ' + A.lui + ' pour gagner le tampon du jour. Trois jours différents, et ' + A.il + ' est diplômé' + A.e + '.'));
    var row = jxEl('div', 'jeu-fin-boutons');
    if(!fait && !auj) row.appendChild(jxBouton('btn primary', '✏️ S\'entraîner avec ' + A.lui, function(){ diplomeSerie(s, act); }));
    row.appendChild(jxBouton('btn ghost', '◀ Choisir un autre', function(){ jeuOuvrir('diplomes'); }));
    z.appendChild(row);
  }
  function diplomeSerie(s, act){
    missionSerie({ texte:'🎓 ' + s.name, n:DIPLOME_N, tirer:function(){ return uniteParId(act.id); }, quitter:function(){}, fin:function(res){
      var bon = res.filter(Boolean).length, gagne = bon >= DIPLOME_JUSTES, o = jeuMem('diplomes'), A = jxAcc(s);
      if(gagne){
        if(!o[s.id] || !Array.isArray(o[s.id].j)) o[s.id] = { a:act.id, j:[] };
        if(o[s.id].j.indexOf(dayNumber()) === -1 && o[s.id].j.length < DIPLOME_TAMPONS) o[s.id].j.push(dayNumber());
        jeuSauver();
      }
      showTab('jeu');
      var fini = gagne && diplome(s.id); if(fini) addStar(5);
      jeuFin({ persos:[s], gain:fini ? 5 : 0, titre:fini ? '🎓 ' + s.name + ' est diplômé' + A.e + ' !' : gagne ? '✔ Tampon gagné !' : 'Presque !',
        texte:bon + ' sur ' + res.length + '. ' + (fini ? A.Il + ' aidera deux fois dans l\'Équipe du jour.' : gagne ? 'Encore ' + nb(DIPLOME_TAMPONS - tampons(s.id).length, 'tampon') + ', un autre jour.' : 'Il en faut ' + DIPLOME_JUSTES + '. Réessaie quand tu veux.'),
        boutons:(gagne ? [] : [['🔄 Réessayer', function(){ diplomeSerie(s, act); }]]).concat([['🎓 Les autres personnages', function(){ jeuOuvrir('diplomes'); }], ['🎮 Les jeux', jeuRetour]]) });
    } });
  }
  registerJeu({
    id:'diplomes', icone:'🎓', nom:'Les diplômes', min:1,
    etat:function(){ return nb(diplomesListe().length, 'diplômé') + ' sur ' + jxPersos().length; },
    regles:['Chaque personnage a **son activité**.', 'Entraîne-toi avec lui : 5 questions. Avec 4 bonnes réponses, tu gagnes un **tampon**.', 'Un seul tampon par jour pour chaque personnage.',
      'Au bout de **3 tampons**, il est diplômé 🎓 : +5 ⭐, et il aide deux fois dans l\'Équipe du jour.'],
    ouvrir:function(zone){
      var enCours = function(s){ var n = tampons(s.id).length; return n > 0 && n < DIPLOME_TAMPONS ? 2 : n ? 0 : 1; };
      jeuChoisir(zone, { liste:jxPersos(), n:1, repos:[], tri:enCours, ok:function(l){ diplomeFiche(l[0]); },
        info:function(s){ var n = tampons(s.id).length; return diplome(s.id) ? '🎓' : '●●●'.slice(0, n) + '○○○'.slice(n); } });
    }
  });
