  /* ===================== JEU 9 : DUEL EN FAMILLE =====================
     Deux joueurs, un seul téléphone : chacun sa moitié d'écran (celle du haut est retournée, pour jouer face à face ; côte à
     côte en paysage), ses trois personnages et SON niveau de questions : un enfant peut battre un adulte.
     Une bonne réponse fait agir le personnage suivant :
       ⚔️ classique : −12 ❤️ ; 🏹 archer : −8 ❤️ et l'autre est gelé un instant ; 💖 soutien : −5 ❤️ et +8 ❤️ pour son camp.
     Une erreur : on attend 2 secondes. Le premier à 0 a perdu. Rien n'est noté dans la Progression (deux joueurs). */
  var DUEL_PV = 60, DUEL_ATTENTE = 2000, DUEL_GEL = 1500;
  var DUEL_NIVEAUX = ['Facile','Moyen','Difficile','Expert'];
  var DU = null;      // { j:[{ niv, eq, pv, tour, q, bloque }, …], fini }
  function duelQuestion(niv){
    if(niv < 3){ var ks = ['complement','table','double','moitie','plusgrand','suite'], q = SKILLS[pickFresh('duel', ks)].ask(niv); return { text:q.text, options:q.options }; }
    var a, b, r, t;      // Expert : du calcul mental pour adulte
    if(rnd() < 0.34){ a = randInt(12, 19); b = randInt(6, 9); r = a * b; t = a + ' × ' + b; }
    else if(rnd() < 0.5){ a = randInt(120, 480); b = randInt(35, 99); r = a - b; t = a + ' - ' + b; }
    else { a = randInt(145, 490); b = randInt(145, 490); r = a + b; t = a + ' + ' + b; }
    return { text:'Combien font ' + t + ' ?', options:skOptions(r, [r + 10, r - 10, r + 1, r - 1]) };
  }
  function duelOuvrir(){
    var o = jeuMem('duel'), niv = [0, 1].map(function(i){ var v = Array.isArray(o.niv) ? o.niv[i] : null; return typeof v === 'number' && v >= 0 && v < 4 ? Math.floor(v) : i ? 2 : domLevel('calcul'); }), z = jeuZone('jeu-duel-prep');
    z.appendChild(jxEl('p', 'muted jx-centre', 'Posez le téléphone entre vous. Chacun choisit son niveau.'));
    ['🔵 Joueur du bas', '🔴 Joueur du haut'].forEach(function(t, i){
      z.appendChild(jxEl('p', 'duel-nom', t));
      var r = jxEl('div', 'level-row'); r.id = 'duel-niv-' + i; z.appendChild(r);
      buildLevelRow(r, DUEL_NIVEAUX, niv[i], function(k){ niv[i] = k; });
    });
    z.appendChild(jxBouton('btn primary jx-large', '🎲 Tirer les équipes et jouer', function(){
      o.niv = niv; jeuSauver();
      var tir = jxTirer(jxPersos(), 6);
      DU = { fini:false, j:[0, 1].map(function(i){ return { niv:niv[i], eq:tir.slice(i * 3, i * 3 + 3), pv:DUEL_PV, tour:0, bloque:false }; }) };
      duelRendre(); duelDepart();
    }));
  }
  function duelRendre(){
    var z = jeuZone('jeu-duel');
    DU.j.forEach(function(j, i){
      var c = jxEl('div', 'duel-camp camp' + i); c.setAttribute('role', 'group'); c.setAttribute('aria-label', i ? 'Joueur du haut' : 'Joueur du bas');
      j.el = { camp:c, barre:jxEl('span', 'tour-barre'), eq:jxEl('div', 'duel-eq'), q:jxEl('p', 'duel-q'), rep:jxEl('div', 'duel-rep') };
      j.eq.forEach(function(s){ j.el.eq.appendChild(jxMettre(jxEl('span', 'duel-perso'), jxVisage(s), jxEl('small', '', BT_ROLE_META[s.role].icon))); });
      jxMettre(c, jxMettre(jxEl('div', 'duel-haut'), j.el.eq, j.el.barre), j.el.q, j.el.rep);
      z.insertBefore(c, z.firstChild);      // le joueur du haut est le deuxième
      duelEtat(i);
    });
  }
  function duelEtat(i){
    var j = DU.j[i]; j.el.barre.innerHTML = '';
    var f = jxEl('i'); f.style.width = 100 * j.pv / DUEL_PV + '%'; jxMettre(j.el.barre, f, jxEl('em', '', '❤️ ' + j.pv));
    [].forEach.call(j.el.eq.children, function(e, k){ e.classList.toggle('ici', k === j.tour % j.eq.length); });
  }
  function duelDepart(){
    var n = 3, moi = DU;
    (function t(){
      if(DU !== moi) return;
      DU.j.forEach(function(j){ j.el.q.textContent = n ? String(n) : 'Partez !'; j.el.q.className = 'duel-q compte'; });
      if(n-- > 0) setTimeout(t, DUEL_COMPTE); else setTimeout(function(){ if(DU === moi){ duelPoser(0); duelPoser(1); } }, DUEL_COMPTE);
    })();
  }
  var DUEL_COMPTE = 700;
  function duelPoser(i){
    var j = DU.j[i]; if(DU.fini) return;
    j.q = duelQuestion(j.niv); j.el.q.className = 'duel-q'; j.el.q.innerHTML = questionHtml(milliers(j.q.text)); j.el.rep.innerHTML = '';
    j.q.options.forEach(function(o){ j.el.rep.appendChild(jxBouton('choice-btn', milliers(o.label), function(){ duelRepondre(i, o, this); })); });
    duelBloquer(i, j.gel || 0); j.gel = 0;
  }
  function duelBloquer(i, ms){
    var j = DU.j[i], moi = DU; if(!ms) return;
    j.el.camp.classList.add('gele'); j.el.rep.querySelectorAll('button').forEach(function(b){ b.disabled = true; });
    clearTimeout(j.min);
    j.min = setTimeout(function(){ if(DU !== moi || DU.fini) return; j.el.camp.classList.remove('gele'); j.el.rep.querySelectorAll('button').forEach(function(b){ if(!b._vu) b.disabled = false; }); }, ms);
  }
  function duelRepondre(i, o, b){
    var j = DU.j[i], a = DU.j[1 - i], moi = DU; if(DU.fini || j.el.camp.classList.contains('gele')) return;
    if(!o.ok){ b.classList.add('wrong'); b._vu = true; playSound('bad'); duelBloquer(i, DUEL_ATTENTE); return; }
    var s = j.eq[j.tour % j.eq.length], d = s.role === 'classic' ? 12 : s.role === 'archer' ? 8 : 5;
    a.pv = Math.max(0, a.pv - d); if(s.role === 'support') j.pv = Math.min(DUEL_PV, j.pv + 8);
    j.tour++; b.classList.add('correct'); j.el.rep.querySelectorAll('button').forEach(function(x){ x.disabled = true; });
    playSound('good'); duelEtat(0); duelEtat(1);
    a.el.camp.classList.remove('touche'); void a.el.camp.offsetWidth; a.el.camp.classList.add('touche');
    j.el.q.textContent = BT_ROLE_META[s.role].icon + ' ' + s.name + ' : −' + d + (s.role === 'support' ? ', +8 ❤️' : s.role === 'archer' ? ', gelé !' : ' !'); j.el.q.className = 'duel-q coup';
    if(s.role === 'archer') duelBloquer(1 - i, DUEL_GEL);
    if(a.pv <= 0){ DU.fini = true; setTimeout(function(){ if(DU === moi) duelFin(i); }, 900); return; }
    setTimeout(function(){ if(DU === moi) duelPoser(i); }, 650);
  }
  function duelFin(i){
    var j = DU.j[i], gain = jeuEtoiles('duel', 2);
    DU = null;
    jeuFin({ persos:j.eq, gain:gain, titre:i ? '🔴 Le joueur du haut gagne !' : '🔵 Le joueur du bas gagne !', texte:'Il restait ' + j.pv + ' ❤️ à son équipe. Une revanche ?', boutons:[['🔄 Revanche', duelOuvrir], ['🎮 Les jeux', jeuRetour]] });
  }
  registerJeu({
    id:'duel', icone:'🤺', nom:'Duel en famille', min:6,
    etat:function(){ return 'À deux, un téléphone'; },
    regles:['Deux joueurs face à face, chacun sa moitié d\'écran et **son niveau**.', 'Une bonne réponse fait agir ton personnage : ⚔️ frappe fort, 🏹 frappe et gèle l\'autre, 💖 frappe un peu et soigne.', 'Une erreur : tu attends 2 secondes.', 'Le premier qui met l\'autre à 0 ❤️ gagne.'],
    ouvrir:duelOuvrir, fermer:function(){ DU = null; }
  });
