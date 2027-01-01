  /* ===================== MON ESPACE : le niveau de l'enfant dans toutes les matières et toutes les classes =====================
     Commun à tout le jeu :
       0) qui joue (profils.js) ;
       1) la collection : étoiles, personnages, diplômes, souvenirs, étage de la tour ;
       2) la grille matières × classes : une case par parcours, avec son avancement (🚧 : pas encore écrit) ;
       3) les thèmes du parcours ouvert (toucher une autre case l'ouvre) : niveau de chacun (●○○), à changer ou à garder.
     Avancement d'un thème : (niveau + part des activités acquises à ce niveau) / 3, donc 100 % = tout est acquis en Difficile.
     « Acquise » : 4 bonnes réponses sur les 5 dernières, comme dans la Séance (focusMastered). Parcours : la moyenne des thèmes. */
  function bilanThemes(){
    var us = unitesMonNiveau();
    return DOMAINS.map(function(d){
      var mes = us.filter(function(u){ return unitDomain(u) === d.id; }), acquis = mes.filter(focusMastered).length;
      var lv = domLevel(d.id), tous = progSkillEvents(d.id), ici = tous.filter(function(e){ return e[4] === lv; }).slice(-20), taux = progRate(ici);
      return { d:d, lv:lv, n:tous.length, taux:taux, fixe:!!domLevels[d.id].fixe, acquis:acquis, sur:mes.length, part:(lv + (mes.length ? acquis / mes.length : 0)) / 3 };
    });
  }
  // { n (réponses), part (avancement, de 0 à 1) } ; null : ce parcours n'existe pas encore. Seul le parcours ouvert se calcule : le
  // bilan des autres est celui gardé quand on les a quittés (geo_bilan).
  function bilanParcours(id){
    if(!parcoursPret(id)) return null;
    if(id !== PARCOURS) return bilansGardes()[id] || { n:0, part:0 };
    var t = bilanThemes();
    return { n:t.reduce(function(s, x){ return s + x.n; }, 0), part:t.reduce(function(s, x){ return s + x.part; }, 0) / t.length };
  }
  function bilansGardes(){
    var o = {}, r = {}; try{ o = JSON.parse(stockLire('geo_bilan') || '{}') || {}; }catch(e){}
    PARCOURS_PRETS.forEach(function(p){ if(o[p] && o[p].n >= 0 && o[p].part >= 0) r[p] = { n:+o[p].n, part:Math.min(1, +o[p].part) }; });
    return r;
  }
  function bilanGarder(){ var b = bilanParcours(PARCOURS), o = bilansGardes(); if(!b.n && !o[PARCOURS]) return; o[PARCOURS] = { n:b.n, part:Math.round(b.part*1000)/1000 }; stockEcrire('geo_bilan', JSON.stringify(o)); }
  function espaceResume(){
    var tous = CAT_SPRITES.length + BRAINROT_SPRITES.length;
    return [
      ['⭐', String(stars), 'étoiles', function(){ showTab('shop'); }],
      ['🐾', jxPersos().length + '/' + tous, 'persos', function(){ showTab('shop'); }],
      ['🎓', String(diplomesListe().length), 'diplômes', function(){ jeuOuvrir('diplomes'); }],
      ['🎒', expeSouvenirs().length + '/' + EXPE_SOUVENIRS, 'souvenirs', function(){ jeuOuvrir('expedition'); }],
      ['🗼', String(tourEtage()), 'étage', function(){ jeuOuvrir('tour'); }]
    ];
  }
  function espaceRendre(){
    bilanGarder();
    var p = document.getElementById('esp-profil'); p.innerHTML = '';
    jxMettre(p, profilPastille(profilActif()), jxEl('b', '', profilNom() || 'Qui joue ?'), jxEl('small', '', profilNom() ? 'Changer ▾' : 'Écrire mon prénom'));
    p.setAttribute('aria-label', profilNom() ? 'Profil de ' + profilNom() + ' : changer de joueur' : 'Écrire mon prénom');
    var r = document.getElementById('esp-resume'); r.innerHTML = '';
    espaceResume().forEach(function(x){
      var b = jxBouton('esp-carte', '', x[3]);
      b.appendChild(jxEl('span', 'esp-ico', x[0])); b.appendChild(jxEl('b', '', x[1])); b.appendChild(jxEl('small', '', x[2]));
      r.appendChild(b);
    });
    var t = document.getElementById('esp-table'); t.innerHTML = '';
    var tete = t.createTHead().insertRow(), vide = jxEl('td'); tete.appendChild(vide);
    CLASSES.forEach(function(c){ var h = jxEl('th', '', c.nom); h.scope = 'col'; tete.appendChild(h); });
    var corps = t.createTBody();
    MATIERES.forEach(function(m){
      var l = corps.insertRow(), h = jxEl('th', '', ''); h.scope = 'row';
      h.appendChild(jxEl('span', 'esp-mico', m.icone)).setAttribute('aria-hidden', 'true'); h.appendChild(document.createTextNode(m.nom)); l.appendChild(h);
      CLASSES.forEach(function(c){
        var id = m.id + '-' + c.id, b = bilanParcours(id), k = jxEl('td');
        if(b){
          var pc = Math.round(b.part * 100), x = jxBouton('esp-case', pc + '\u00a0%', function(){ if(id === PARCOURS) document.querySelector('#esp-themes button').focus(); else parcoursOuvrir(id, 'espace'); });
          x.style.setProperty('--p', pc + '%'); x.setAttribute('aria-label', m.nom + ' ' + c.nom + ' : avancement ' + pc + ' %, voir les thèmes');
          x.setAttribute('data-parcours', id); if(id === PARCOURS) x.setAttribute('aria-current', 'true');
          k.appendChild(x);
        } else { var n = jxEl('span', 'esp-vide', '·'); n.setAttribute('role', 'img'); n.setAttribute('aria-label', 'bientôt'); k.appendChild(n); }
        l.appendChild(k);
      });
    });
    espaceThemes();
  }
  function espaceThemes(){
    var z = document.getElementById('esp-themes'); z.innerHTML = '';
    document.getElementById('esp-titre').textContent = parcoursNom(PARCOURS) + ' · mes niveaux';
    bilanThemes().forEach(function(x){
      var b = jxBouton('esp-theme', '', function(){ espaceTheme(x.d); });
      b.appendChild(jxEl('span', 'esp-ico', x.d.icon)); b.appendChild(jxEl('b', '', x.d.short));
      b.appendChild(jxEl('span', 'esp-points', levelDots(x.lv) + (x.fixe ? ' 🔒' : '')));
      var bar = jxEl('span', 'monde-barre'), f = jxEl('i'); f.style.width = Math.round(x.part * 100) + '%'; bar.appendChild(f); b.appendChild(bar);
      b.setAttribute('aria-label', x.d.label + ' : niveau ' + LEVEL_NAMES[x.lv] + (x.fixe ? ', gardé' : '') + ', avancement ' + Math.round(x.part * 100) + ' %');
      b.setAttribute('data-theme', x.d.id);
      z.appendChild(b);
    });
  }
  // Fenêtre d'un thème : où il en est, son niveau (à changer, à garder), 5 questions pour s'entraîner.
  function espaceTheme(d){
    openInfoDialog(d.icon + ' ' + d.label, function(body){
      var x = bilanThemes().filter(function(t){ return t.d.id === d.id; })[0], lv = x.lv;
      var p = jxEl('p', 'lesson-p', !x.n ? 'Tu n\'as pas encore travaillé ce thème.'
        : nb(x.n, 'réponse') + (x.taux === null ? '. Tu viens d\'arriver à ce niveau.' : ', dont ' + Math.round(x.taux * 100) + ' % justes ces derniers temps. En ' + LEVEL_NAMES[x.lv] + ' : ' + nb(x.acquis, 'activité acquise', 'activités acquises') + ' sur ' + x.sur + '.'));
      body.appendChild(p);
      body.appendChild(jxEl('p', 'muted', 'Niveau :'));
      var row = jxEl('div', 'level-row'); row.id = 'esp-niveau'; body.appendChild(row);
      var lab = jxEl('label', 'settings-checkbox-row'), cb = document.createElement('input'); cb.type = 'checkbox'; cb.id = 'esp-fixe'; cb.checked = x.fixe;
      lab.appendChild(cb); lab.appendChild(document.createTextNode('🔒 Garder ce niveau'));
      var aide = jxEl('p', 'muted settings-hint');
      function note(){ aide.textContent = cb.checked ? 'Il ne changera plus tout seul.' : 'Il monte après 4 bonnes réponses d\'affilée, et redescend si c\'est trop dur.'; }
      function choisir(){ nivChoisir(d.id, lv, cb.checked); note(); espaceRendre(); }
      buildLevelRow(row, LEVEL_NAMES, lv, function(i){ lv = i; choisir(); });
      cb.addEventListener('change', choisir);
      body.appendChild(lab); body.appendChild(aide); note();
      var go = jxBouton('btn primary', '▶ 5 questions sur ce thème', function(){ infoReturnFocus = null; closeInfoDialog(); themeSerie(d); });
      go.id = 'esp-go'; go.style.width = '100%'; body.appendChild(go);
    });
  }
  function themeSerie(d){
    missionSerie({ ecran:'espace', texte:d.icon + ' ' + d.short, n:5, tirer:function(){ return uniteDuTheme(d.id, domLevel(d.id)); },
      fin:function(res){ var bon = res.filter(Boolean).length; showTab('espace'); showSmallToast(d.icon + ' ' + bon + ' sur ' + res.length + (bon >= 4 ? ' : bravo !' : ' : continue comme ça !')); } });
  }
  document.getElementById('esp-profil').addEventListener('click', profilsDialogue);
