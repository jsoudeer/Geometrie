  /* ===================== JEU 10 : LE CARNET D'HISTOIRES =====================
     Une histoire par personnage débloqué (histoires.js), trois questions de compréhension, puis la suite à écrire.
     La suite n'est pas corrigée : elle est gardée sur l'appareil (et dans les copies), pour être relue avec un adulte. */
  var CARNET_MAX = 400;
  function carnetPersos(){ return jxPersos().filter(function(s){ return HISTOIRES[s.id]; }); }
  function carnetMem(s){ var o = jeuMem('carnet'); return o[s.id] && typeof o[s.id] === 'object' ? o[s.id] : (o[s.id] = {}); }
  function carnetLus(){ var o = jeuMem('carnet'); return carnetPersos().filter(function(s){ return o[s.id] && o[s.id].ok >= 0; }).length; }
  function carnetListe(zone){
    zone.appendChild(jxEl('p', 'muted jx-centre', 'Qui te raconte une histoire ? Débloque d\'autres personnages pour en avoir plus.'));
    jeuChoisir(zone, { liste:carnetPersos(), n:1, repos:[], tri:function(s){ var m = jeuMem('carnet')[s.id]; return m && m.ok >= 0 ? 0 : 1; },
      info:function(s){ var m = jeuMem('carnet')[s.id]; return m && m.ok >= 0 ? (m.s ? '✍️ ' : '') + '⭐'.repeat(Math.max(0, Math.min(3, m.ok))) || 'lue' : '📖 à lire'; }, ok:function(l){ carnetLire(l[0], 0); } });
  }
  // i : question où revenir après avoir relu (0 au premier passage).
  function carnetLire(s, i, bons){
    var z = jeuZone('jeu-carnet'), h = HISTOIRES[s.id];
    jxMettre(z, jxMettre(jxEl('div', 'car-tete'), UI_IMG['histoire-' + s.id] ? uiPicto('histoire-' + s.id, '', 'car-image') : jxPied(s), jxEl('h3', '', h[0])), jxBulle(h[1], 'car-texte'));
    var row = jxEl('div', 'jeu-fin-boutons');
    row.appendChild(jxBouton('btn primary', i ? '◀ Revenir à la question' : 'Répondre aux questions ➜', function(){ carnetQuestion(s, i, bons || 0); }));
    if(!i && carnetMem(s).ok >= 0) row.appendChild(jxBouton('btn ghost', carnetMem(s).s ? '✍️ Relire ma suite' : '✍️ Écrire la suite', function(){ carnetSuite(s); }));
    z.appendChild(row);
  }
  function carnetQuestion(s, i, bons){
    var z = jeuZone('jeu-carnet'), h = HISTOIRES[s.id], q = h[2][i];
    z.appendChild(jxMettre(jxEl('div', 'car-tete petite'), jxPied(s), jxMettre(jxEl('div'), jxEl('b', '', h[0]), jxEl('small', 'muted', 'Question ' + (i + 1) + ' sur ' + h[2].length))));
    jeuQuestion(z, { text:q[0], options:shuffle([{ label:q[1], ok:true }, { label:q[2], ok:false }, { label:q[3], ok:false }]), explain:'' }, function(ok){
      var n = bons + (ok ? 1 : 0);
      if(i + 1 < h[2].length){ carnetQuestion(s, i + 1, n); return; }
      var m = carnetMem(s), avant = m.ok >= 0 ? m.ok : -1; m.ok = Math.max(avant, n); jeuSauver();
      var gain = n > avant ? jeuEtoiles('carnet', Math.max(1, n)) : 0;
      jeuFin({ persos:[s], gain:gain, titre:n === 3 ? '📖 Tout compris !' : '📖 Histoire lue', texte:n + ' sur 3. Et après ? C\'est toi qui décides de la suite.',
        boutons:[['✍️ Écrire la suite', function(){ carnetSuite(s); }], ['📖 Une autre histoire', function(){ jeuOuvrir('carnet'); }], ['🎮 Les jeux', jeuRetour]] });
    });
    z.appendChild(jxBouton('btn ghost car-relire', '📖 Relire l\'histoire', function(){ carnetLire(s, i, bons); }));
  }
  function carnetSuite(s){
    var z = jeuZone('jeu-carnet'), h = HISTOIRES[s.id], m = carnetMem(s);
    z.appendChild(jxMettre(jxEl('div', 'car-tete petite'), jxPied(s), jxMettre(jxEl('div'), jxEl('b', '', h[0]), jxEl('small', 'muted', 'Écris la suite, une ou deux phrases.'))));
    var l = jxEl('label', 'vh', 'La suite de l\'histoire'), t = document.createElement('textarea'); t.id = 'car-suite'; l.htmlFor = t.id; t.maxLength = CARNET_MAX; t.className = 'car-suite'; t.value = m.s || h[3] + ' ';
    t.setAttribute('autocapitalize', 'sentences'); jxMettre(z, l, t);
    var row = jxEl('div', 'jeu-fin-boutons');
    jxMettre(row, jxBouton('btn primary', '💾 Garder mon histoire', function(){
      var v = t.value.trim(); if(v.length < 12 || (v.indexOf(h[3]) === 0 && v.length <= h[3].length + 2)){      // vide, ou seulement le début proposé
        showSmallToast('✍️ Écris au moins quelques mots.'); t.focus(); return; }
      m.s = v; jeuSauver(); playSound('good');
      jeuFin({ persos:[s], titre:'✍️ Histoire gardée !', texte:/[.!?…»]$/.test(v) ? 'Fais-la lire à quelqu\'un de ta famille.' : 'Pense au point à la fin. Fais-la lire à quelqu\'un de ta famille.', boutons:[['📖 Une autre histoire', function(){ jeuOuvrir('carnet'); }], ['✍️ La relire', function(){ carnetSuite(s); }], ['🎮 Les jeux', jeuRetour]] });
    }), jxBouton('btn ghost', '◀ Plus tard', function(){ jeuOuvrir('carnet'); }));
    z.appendChild(row);
    t.focus(); t.setSelectionRange(t.value.length, t.value.length);
  }
  registerJeu({
    id:'carnet', icone:'📖', nom:'Le carnet d\'histoires', min:1,
    etat:function(){ return carnetLus() + ' / ' + carnetPersos().length + ' lues'; },
    regles:['Chaque personnage a **son histoire**. Les autres arrivent quand tu les débloques.', 'Lis-la, ou écoute-la avec 🔊.', 'Réponds à trois questions. Tu peux relire l\'histoire quand tu veux.', 'Puis écris la suite : tu inventes ce que tu veux, personne ne te corrige.'],
    ouvrir:carnetListe
  });
