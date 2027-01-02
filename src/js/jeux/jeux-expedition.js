  /* ===================== JEU 4 : L'EXPÉDITION =====================
     Neuf lieux, un par thème. On y envoie trois personnages : chacun ne part qu'une fois par jour, donc toute la collection
     y passe. Le voyage fait EXPE_PAS pas. À chaque étape, l'enfant choisit sa route :
       🌿 le sentier    une question à son niveau :   juste = 1 pas,  faux = 1 provision
       ⛰️ le raccourci  une question plus difficile : juste = 2 pas,  faux = 2 provisions
     Les questions sont de vraies activités du thème (missionLancer). Une fois par voyage, chaque personnage peut aider :
       ⚔️ classique : 1 pas de plus à la prochaine bonne réponse ; 💖 soutien : 2 provisions ; 🏹 archer : ouvre le raccourci
       avec une question à son niveau.
     Deux compétences sont utiles dans chaque lieu : un personnage qui en a une apporte 1 provision de plus.
     Au bout : un souvenir. Plus de provisions : on rentre, sans rien perdre. Le voyage en cours est gardé. */
  var EXPE_PAS = 6, EXPE_PROV = 3;
  var LIEUX = [
    { id:'formes',   nom:'Forêt des Formes',       ico:'🌲', pouvoirs:['double','boost'],        sou:[['caillou','🔺','le caillou à trois côtés'],['toile','🕸️','la toile parfaite'],['feuille','🍁','la feuille étoilée']] },
    { id:'symetrie', nom:'Lac Miroir',             ico:'🦋', pouvoirs:['moitie','complement'],   sou:[['papillon','🦋','le papillon de verre'],['miroir','🪞','l\'éclat de miroir'],['plume','🪶','la plume de cygne']] },
    { id:'repere',   nom:'Désert des Boussoles',   ico:'🧭', pouvoirs:['suite','table'],         sou:[['boussole','🧭','la vieille boussole'],['carte','🗺️','le bout de carte'],['cactus','🌵','le cactus en pot']] },
    { id:'solides',  nom:'Cité des Cubes',         ico:'🏰', pouvoirs:['moitie','boost'],        sou:[['de','🎲','le dé géant'],['glacon','🧊','le glaçon éternel'],['vase','🏺','le vase cylindre']] },
    { id:'temps',    nom:'Vallée des Horloges',    ico:'🕰️', pouvoirs:['heure','suite'],         sou:[['sablier','⏳','le sablier doré'],['reveil','⏰','le réveil bavard'],['page','📅','la page du 32 du mois']] },
    { id:'mesures',  nom:'Mont Mesure',            ico:'🏔️', pouvoirs:['plusgrand','partage'],   sou:[['regle','📏','la règle en bois'],['balance','⚖️','la petite balance'],['fiole','🧪','la fiole d\'un centilitre']] },
    { id:'nombres',  nom:'Plaine des Nombres',     ico:'🌾', pouvoirs:['plusgrand','complement'],sou:[['boulier','🧮','le boulier ancien'],['bille','🎱','la bille numéro 8'],['ticket','🎟️','le ticket 1 000']] },
    { id:'calcul',   nom:'Volcan du Calcul',       ico:'🌋', pouvoirs:['table','double'],        sou:[['lave','🪨','la pierre de lave'],['braise','🔥','la braise tiède'],['cristal','💎','le cristal rouge']] },
    { id:'logique',  nom:'Temple des Énigmes',     ico:'🛕', pouvoirs:['monnaie','heure'],       sou:[['cle','🗝️','la clé sans serrure'],['piece','🧩','la pièce manquante'],['parchemin','📜','le parchemin plié']] }
  ];
  var EXPE_SOUVENIRS = LIEUX.length * 3;
  var EXPE_AIDES = {
    classic:['⚔️','un pas de plus',   'tire le groupe : à la prochaine bonne réponse, vous avancez d\'un pas de plus.'],
    support:['💖','+2 provisions',    'partage son goûter : 2 provisions de plus, tout de suite.'],
    archer: ['🏹','raccourci facile', 'repère un passage : le prochain raccourci sera aussi facile que le sentier.']
  }, expeVue = null;      // premier toucher : son pouvoir s'explique ; deuxième : il est lancé (comme dans l'Équipe du jour)
  function lieuDe(id){ return LIEUX.filter(function(l){ return l.id === id; })[0]; }
  function expeSouvenirs(){ var o = jeuMem('expedition'); return Array.isArray(o.sou) ? o.sou : (o.sou = []); }
  // Hors des maths, chaque lieu prend un thème de la matière ouverte (les lieux et les souvenirs, eux, ne changent pas).
  // En maths, deux lieux réunissent plusieurs thèmes : on passe de l'un à l'autre à chaque question.
  var LIEU_THEMES = { nombres:['nombres', 'fractions'], calcul:['calcul', 'tables', 'problemes'] };
  function lieuTheme(l, n){
    var t = (LIEU_THEMES[l.id] || [l.id]).filter(function(d){ return domainUnits(d).length; });
    return t.length ? t[(n || 0) % t.length] : DOMAINS[LIEUX.indexOf(l) % DOMAINS.length].id;
  }
  function lieuQuestions(l){ return DOMAINS.filter(function(d){ return d.id === lieuTheme(l); })[0].label; }
  // ---- la carte ----
  function expeCarte(){
    var o = jeuMem('expedition');
    if(o.cours && lieuDe(o.cours.lieu) && o.cours.eq.every(jxParId)){ expeEtape(); return; }
    var z = jeuZone('jeu-expe'), g = jxEl('div', 'expe-carte'), libres = jxPersos().length - jeuRepos('expedition').filter(jxParId).length;
    LIEUX.forEach(function(l){
      var n = l.sou.filter(function(s){ return expeSouvenirs().indexOf(l.id + '-' + s[0]) !== -1; }).length;
      var b = jxBouton('expe-lieu', '', function(){ expeEquipe(l); });
      jxMettre(b, uiPicto('lieu-' + l.id, l.ico), jxEl('b', '', l.nom), jxEl('small', '', '🎒 ' + n + ' / 3 · ' + l.pouvoirs.map(function(p){ return SKILLS[p].icon; }).join(' ')));
      b.appendChild(jxEl('span', 'vh', ' souvenirs. Compétences utiles : ' + l.pouvoirs.map(function(p){ return SKILLS[p].name; }).join(' et ')));
      b.disabled = libres < 1;
      g.appendChild(b);
    });
    z.appendChild(jxEl('p', 'muted jx-centre', libres ? 'Où va-t-on ? ' + (libres > 1 ? libres + ' personnages sont prêts' : 'Un personnage est prêt') + ' à partir.' : 'Tous tes personnages ont voyagé aujourd\'hui. Ils repartiront demain !'));
    z.appendChild(g);
    z.appendChild(jxBouton('btn ghost jx-large', '🎒 Mes souvenirs (' + expeSouvenirs().length + ' / ' + EXPE_SOUVENIRS + ')', expeAlbum));
  }
  // L'album : les 27 souvenirs, trouvés ou non ; toucher un souvenir dit d'où il vient.
  function expeSouvenir(l, s){ return uiPicto('souvenir-' + l.id + '-' + s[0], s[1]); }
  function expeAlbum(){
    var z = jeuZone('jeu-expe'), g = jxEl('div', 'expe-album');
    LIEUX.forEach(function(l){ l.sou.forEach(function(s){
      var la = expeSouvenirs().indexOf(l.id + '-' + s[0]) !== -1, b = jxBouton('expe-sou' + (la ? '' : ' absent'), '', function(){ showSmallToast(la ? s[1] + ' ' + s[2].charAt(0).toUpperCase() + s[2].slice(1) + ' · ' + l.nom : '❓ À trouver : ' + l.ico + ' ' + l.nom); });
      b.appendChild(la ? expeSouvenir(l, s) : jxEl('span', '', '?')); b.setAttribute('aria-label', la ? s[2] + ', ' + l.nom : 'Souvenir à trouver : ' + l.nom);
      g.appendChild(b);
    }); });
    jxMettre(z, jxEl('p', 'muted jx-centre', nb(expeSouvenirs().length, 'souvenir') + ' sur ' + EXPE_SOUVENIRS + '. Touche une case pour savoir d\'où il vient.'), g, jxBouton('btn primary jx-large', '🗺️ La carte', expeCarte));
  }
  function expeEquipe(l){
    var z = jeuZone('jeu-expe'), dispo = jxPersos().length - jeuRepos('expedition').filter(jxParId).length;
    z.appendChild(jxEl('p', 'jx-centre expe-aide', insecables(l.ico + ' ' + l.nom + (lieuTheme(l) === l.id ? ' : ' : '. Questions : « ' + lieuQuestions(l) + ' ». ') + l.pouvoirs.map(function(p){ return SKILLS[p].icon + ' ' + SKILLS[p].name; }).join(' et ') + ' donnent 1 provision de plus.')));
    jeuChoisir(z, { liste:jxPersos(), n:3, mini:Math.min(3, dispo), repos:jeuRepos('expedition'), valider:'En route !',
      bon:function(s){ return l.pouvoirs.indexOf(s.skill) !== -1 ? 1 : 0; }, info:function(s){ return BT_ROLE_META[s.role].icon + ' ' + SKILLS[s.skill].icon; },
      ok:function(eq){
        var o = jeuMem('expedition'), r = jeuRepos('expedition');
        eq.forEach(function(s){ r.push(s.id); });
        o.cours = { lieu:l.id, eq:eq.map(function(s){ return s.id; }), pas:0, prov:EXPE_PROV + eq.filter(function(s){ return l.pouvoirs.indexOf(s.skill) !== -1; }).length, util:[], plus:0, doux:0, mot:'Le voyage commence. Quelle route prends-tu ?' };
        expeVue = null; jeuSauver(); expeEtape();
      } });
  }
  // ---- une étape ----
  function expeEtape(){
    var c = jeuMem('expedition').cours, l = lieuDe(c.lieu), z = jeuZone('jeu-expe'), eq = c.eq.map(jxParId);
    z.appendChild(jxMettre(jxEl('p', 'expe-titre'), jxEl('b', '', l.ico + ' ' + l.nom), jxEl('span', 'expe-prov', '🎒 ' + c.prov)));
    var ch = jxEl('div', 'expe-chemin'); ch.setAttribute('role', 'img'); ch.setAttribute('aria-label', 'Pas ' + c.pas + ' sur ' + EXPE_PAS + ', ' + nb(c.prov, 'provision'));
    for(var i=0;i<=EXPE_PAS;i++){
      var n = jxEl('span', 'expe-pas' + (i < c.pas ? ' fait' : i === c.pas ? ' ici' : ''), i === EXPE_PAS ? '🎁' : '');
      if(i === c.pas){ var gr = jxEl('span', 'expe-groupe'); eq.forEach(function(s){ gr.appendChild(jxVisage(s)); }); n.appendChild(gr); }
      ch.appendChild(n);
    }
    z.appendChild(ch);
    var vu = eq.filter(function(s){ return s.id === expeVue; })[0], mot = jxEl('p', 'expe-mot', insecables(vu ? EXPE_AIDES[vu.role][0] + ' ' + vu.name + ' ' + EXPE_AIDES[vu.role][2] + ' Touche encore pour lancer.' : c.mot)); mot.setAttribute('role', 'status'); z.appendChild(mot);
    var a = jxEl('div', 'expe-aides');
    eq.forEach(function(s){
      var d = EXPE_AIDES[s.role], fini = c.util.indexOf(s.id) !== -1;
      var b = jxBouton('expe-perso' + (vu === s ? ' choisie' : ''), '', function(){
        if(expeVue !== s.id){ expeVue = s.id; expeEtape(); document.querySelector('.expe-perso.choisie').focus({ preventScroll:true }); return; }
        expeVue = null;
        c.util.push(s.id);
        if(s.role === 'support'){ c.prov += 2; c.mot = s.name + ' partage son goûter : 2 provisions de plus !'; }
        else if(s.role === 'classic'){ c.plus = 1; c.mot = s.name + ' est prêt' + jxAcc(s).e + ' à tirer le groupe : un pas de plus à la prochaine bonne réponse.'; }
        else { c.doux = 1; c.mot = s.name + ' a repéré un passage : le raccourci sera aussi facile que le sentier.'; }
        jeuSauver(); playSound('good'); expeEtape();
      });
      b.disabled = fini;
      jxMettre(b, jxPied(s), jxEl('b', '', s.name), jxEl('small', '', fini ? '✔ a aidé' : d[0] + ' ' + d[1]));
      a.appendChild(b);
    });
    z.appendChild(a);
    jxMettre(z, jxMettre(jxEl('div', 'expe-routes'),
      jxMettre(jxBouton('btn expe-route', '', function(){ expeRoute(false); }), jxEl('b', '', '🌿 Le sentier'), jxEl('small', '', 'juste : 1 pas · faux : −1 🎒')),
      jxMettre(jxBouton('btn expe-route dur', '', function(){ expeRoute(true); }), jxEl('b', '', '⛰️ Le raccourci'), jxEl('small', '', (c.doux ? 'facile' : 'difficile') + ', juste : 2 pas · faux : −2 🎒'))));
  }
  function expeRoute(court){
    expeVue = null;
    var c = jeuMem('expedition').cours, l = lieuDe(c.lieu), th = lieuTheme(l, c.n), lv = domLevel(th);
    missionLancer({
      texte:function(){ return l.ico + ' ' + (court ? 'Raccourci' : 'Sentier') + ' · 🎒 ' + c.prov; },
      tirer:function(){ return uniteDuTheme(th, court && !c.doux ? Math.min(2, lv + 1) : lv); },
      fini:function(ok){
        missionFermer(); c.n = (c.n || 0) + 1;
        if(ok){ var av = (court ? 2 : 1) + c.plus; c.pas = Math.min(EXPE_PAS, c.pas + av); c.plus = 0; c.mot = pick(['Bravo ! ', 'Bien joué ! ', 'En avant ! ']) + 'Tu avances ' + (av > 1 ? 'de ' + av + ' pas.' : 'd\'un pas.'); }
        else { c.prov = Math.max(0, c.prov - (court ? 2 : 1)); c.mot = pick(['Fausse route… ', 'Il faut contourner. ', 'Ça glisse ! ']) + 'Tu perds ' + (court ? '2 provisions.' : '1 provision.'); }
        if(court) c.doux = 0;
        jeuSauver(); showTab('jeu');
        if(c.pas >= EXPE_PAS) expeArrivee(); else if(c.prov <= 0) expeRentrer(); else expeEtape();
      } });
  }
  function expeBoutons(){ return [['🗺️ Un autre voyage', function(){ jeuOuvrir('expedition'); }], ['🎮 Les jeux', jeuRetour]]; }
  function expeArrivee(){
    var o = jeuMem('expedition'), c = o.cours, l = lieuDe(c.lieu), manque = l.sou.filter(function(s){ return expeSouvenirs().indexOf(l.id + '-' + s[0]) === -1; }), s = manque.length ? pick(manque) : null;
    if(s) o.sou.push(l.id + '-' + s[0]);
    o.cours = null; jeuSauver();
    var gain = s ? 3 : 2; addStar(gain);
    jeuFin({ image:s ? expeSouvenir(l, s) : null, persos:c.eq.map(jxParId), gain:gain, titre:s ? 'Souvenir trouvé !' : '🎉 Arrivés !',
      texte:s ? 'Tu rapportes ' + s[2] + '. ' + (manque.length === 1 ? 'Tu as les trois souvenirs de ce lieu !' : 'Il en reste ' + (manque.length - 1) + ' ici.') : 'Tu as déjà tous les souvenirs de ce lieu. Beau voyage !', boutons:expeBoutons() });
  }
  function expeRentrer(){
    var o = jeuMem('expedition'), c = o.cours; o.cours = null; jeuSauver();
    jeuFin({ persos:c.eq.map(jxParId), gain:0, titre:'🎒 Plus de provisions', texte:'Vous rentrez après ' + nb(c.pas, 'pas', 'pas') + ' sur ' + EXPE_PAS + '. Essaie avec des personnages qui ont les bonnes compétences.', boutons:expeBoutons() });
  }
  registerJeu({
    id:'expedition', icone:'🗺️', nom:'L\'expédition', min:1,
    etat:function(){ var o = jeuMem('expedition'); return o.cours ? '🚶 Voyage en cours' : '🎒 ' + expeSouvenirs().length + ' / ' + EXPE_SOUVENIRS + ' souvenirs'; },
    regles:['Choisis un lieu, puis **trois personnages**. Chacun ne part qu\'une fois par jour.', 'Un personnage qui a une compétence utile dans ce lieu apporte **1 provision** 🎒 de plus.',
      '🌿 **Le sentier** : une question à ton niveau, 1 pas.', '⛰️ **Le raccourci** : une question plus difficile, 2 pas. Mais une erreur coûte 2 provisions.', 'Chaque personnage peut aider une fois pendant le voyage : touche-le.',
      'Au bout du chemin t\'attend un souvenir. Il y en a 27 à trouver.'],
    ouvrir:expeCarte
  });
