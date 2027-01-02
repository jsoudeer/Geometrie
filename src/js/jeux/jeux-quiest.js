  /* ===================== JEU 7 : QUI EST-CE ? =====================
     Un personnage caché parmi 16 (ou 12, 8 selon la collection et l'écran). L'enfant pose une question, le jeu répond oui ou
     non, et c'est LUI qui retourne les cartes impossibles : le jeu vérifie. Les questions portent sur ce qui est écrit sur
     la carte : clan, rôle, nombre de points (pair, dizaines, plus grand que…), lettres du nom. */
  var QUI = null;      // { tous, secret, bas:{id:1} retournés, avant:{id:1} retournés aux tours d'avant, n (questions), reponse:{ q, f, oui, txt } }
  function quiQuestions(){
    // [question, test, qui retourner si la réponse est oui, … si elle est non]
    var l = [
      ['Est-il de la Team Kawaii ?', function(s){ return spriteSide(s) === 'cats'; }, 'tous les Brainrots', 'toute la Team Kawaii'],
      ['Est-ce un archer 🏹 ?', function(s){ return s.role === 'archer'; }, 'ceux qui ne sont pas archers', 'les archers 🏹'],
      ['Est-ce un soutien 💖 ?', function(s){ return s.role === 'support'; }, 'ceux qui ne sont pas soutiens', 'les soutiens 💖'],
      ['Est-ce un classique ⚔️ ?', function(s){ return s.role === 'classic'; }, 'ceux qui ne sont pas classiques', 'les classiques ⚔️'],
      ['Son nombre de points est-il pair ?', function(s){ return s.pts % 2 === 0; }, 'ceux qui ont un nombre impair', 'ceux qui ont un nombre pair'],
      ['Le chiffre des dizaines est-il 1 ?', function(s){ return Math.floor(s.pts / 10) % 10 === 1; }, 'ceux qui n\'ont pas 1 dizaine', 'ceux qui ont 1 dizaine'],
      ['Le chiffre des dizaines est-il 2 ?', function(s){ return Math.floor(s.pts / 10) % 10 === 2; }, 'ceux qui n\'ont pas 2 dizaines', 'ceux qui ont 2 dizaines'],
      ['Son nom commence-t-il par une voyelle ?', function(s){ return /^[aeiouyàâéèêëîïôöùûœ]/i.test(s.name); }, 'ceux dont le nom commence par une consonne', 'ceux dont le nom commence par une voyelle'],
      ['Y a-t-il un « o » dans son nom ?', function(s){ return /[oôöœ]/i.test(s.name); }, 'ceux qui n\'ont pas de « o »', 'ceux qui ont un « o »'],
      ['Y a-t-il un « i » dans son nom ?', function(s){ return /[iîïì]/i.test(s.name); }, 'ceux qui n\'ont pas de « i »', 'ceux qui ont un « i »']
    ];
    [15, 18, 20, 22, 25].forEach(function(n){ l.push(['A-t-il plus de ' + n + ' points ?', function(s){ return s.pts > n; }, 'ceux qui ont ' + n + ' points ou moins', 'ceux qui ont plus de ' + n + ' points']); });
    return l;
  }
  function quiRestent(){ return QUI.tous.filter(function(s){ return !QUI.bas[s.id]; }); }
  function quiNouvelle(){
    var z = jeuZone(''), n = jxPersos().length, petit = (z.clientHeight || 500) < 480 || window.innerWidth > window.innerHeight, max = petit ? 12 : 16, k = n >= max ? max : n >= 12 ? 12 : 8;
    var tous = jxTirer(jxPersos(), k);
    QUI = { tous:tous, secret:pick(tous), bas:{}, avant:{}, n:0, reponse:null, props:null, vise:false };
    quiRendre();
  }
  function quiRendre(mot, faute){
    var z = jeuZone('jeu-qui n' + QUI.tous.length), g = jxEl('div', 'qui-grille'), reste = quiRestent();
    QUI.tous.forEach(function(s){
      var bas = !!QUI.bas[s.id];
      var b = jxBouton('qui-carte ' + spriteSide(s) + (bas ? ' basse' : '') + (faute && faute.indexOf(s) !== -1 ? ' shake' : ''), '', function(){ quiToucher(s); });
      b.setAttribute('aria-pressed', bas ? 'true' : 'false');
      b.setAttribute('aria-label', s.name + ', ' + s.pts + ' points, ' + BT_ROLE_META[s.role].label + (bas ? ', retourné' : ''));
      jxMettre(b, jxVisage(s), jxEl('span', 'jx-nom', s.name), jxEl('small', '', BT_ROLE_META[s.role].icon + ' ' + s.pts));
      g.appendChild(b);
    });
    z.appendChild(g);
    var bas = jxEl('div', 'qui-bas'); z.appendChild(bas);
    if(QUI.vise){
      jxMettre(bas, jxEl('p', 'expe-mot', '🎯 Touche le personnage que tu penses avoir trouvé.'), jxBouton('btn ghost jx-large', '↩️ Poser encore une question', function(){ QUI.vise = false; quiRendre(); }));
    } else if(QUI.reponse){
      var r = QUI.reponse;
      jxMettre(bas, jxEl('p', 'expe-mot', insecables(mot || r.q + ' ' + (r.oui ? 'OUI !' : 'NON.'))), jxEl('p', 'muted jx-centre', insecables('Retourne ' + r.txt + '.')),
        jxBouton('btn primary jx-large', 'J\'ai fini ✅', quiVerifier));
    } else {
      if(!QUI.props) QUI.props = jxTirer(quiQuestions().filter(function(q){ var o = reste.filter(q[1]).length; return o > 0 && o < reste.length; }), 4);
      bas.appendChild(jxEl('p', 'expe-mot', insecables(!QUI.props.length ? 'Il en reste ' + reste.length + ', et aucune question ne les sépare. Devine !' : mot || (QUI.n ? 'Il en reste ' + reste.length + '. Une autre question ?' : 'Un personnage est caché. Pose une question !'))));
      var l = jxEl('div', 'qui-questions');
      QUI.props.forEach(function(q){ l.appendChild(jxBouton('btn ghost', insecables(q[0]), function(){ QUI.n++; var oui = q[1](QUI.secret); QUI.reponse = { q:q[0], f:q[1], oui:oui, txt:oui ? q[2] : q[3] }; QUI.props = null; playSound(QUI.reponse.oui ? 'good' : 'bad'); quiRendre(); })); });
      bas.appendChild(l);
      bas.appendChild(jxBouton('btn primary jx-large', '🎯 Je devine !', function(){ QUI.vise = true; quiRendre(); }));
    }
  }
  function quiToucher(s){
    if(QUI.vise){
      if(QUI.bas[s.id]) return;
      if(s === QUI.secret){ quiGagne(); return; }
      QUI.n++; QUI.bas[s.id] = QUI.avant[s.id] = 1; QUI.vise = false; QUI.props = null; playSound('bad'); quiRendre('Non, ce n\'est pas ' + s.name + '. Continue !'); return;
    }
    if(!QUI.reponse || QUI.avant[s.id]) return;      // déjà écarté à un tour d'avant : il ne revient pas
    if(QUI.bas[s.id]) delete QUI.bas[s.id]; else QUI.bas[s.id] = 1;
    quiRendre();
  }
  // Après « J'ai fini » : cartes retournées à tort, ou oubliées. Tout juste : question suivante.
  function quiVerifier(){
    var r = QUI.reponse, tort = QUI.tous.filter(function(s){ return QUI.bas[s.id] && r.f(s) === r.oui && !QUI.avant[s.id]; }), oubli = quiRestent().filter(function(s){ return r.f(s) !== r.oui; });
    if(tort.length || oubli.length){
      tort.forEach(function(s){ delete QUI.bas[s.id]; });
      playSound('bad');
      quiRendre(tort.length ? 'Attention : ' + tort[0].name + ' est encore possible.' : 'Il en reste ' + oubli.length + ' à retourner.', tort.length ? tort : oubli.slice(0, 1)); return;
    }
    QUI.avant = Object.assign({}, QUI.bas); QUI.reponse = null; playSound('good');
    if(quiRestent().length === 1){ QUI.vise = true; quiRendre(); return; }
    quiRendre();
  }
  function quiGagne(){
    var gain = jeuEtoiles('quiest', QUI.n <= 4 ? 3 : QUI.n <= 6 ? 2 : 1);
    jeuFin({ persos:[QUI.secret], gain:gain, titre:'C\'était ' + QUI.secret.name + ' !', texte:'Trouvé avec ' + nb(QUI.n, 'question') + '.' + (QUI.n > 4 ? ' Essaie en 4 questions : choisis celles qui coupent le groupe en deux.' : ' Bravo, détective !'), boutons:[['🔄 Encore', quiNouvelle], ['🎮 Les jeux', jeuRetour]] });
  }
  registerJeu({
    id:'quiest', icone:'🕵️', nom:'Qui est-ce ?', min:8,
    etat:function(){ return 'Trouve le personnage caché'; },
    regles:['Un personnage est caché parmi ceux de la grille.', 'Pose une question : le jeu répond **oui** ou **non**.', 'À toi de **retourner** ceux qui ne peuvent pas être le personnage caché, puis touche « J\'ai fini ».', 'Regarde bien chaque carte : son clan (la couleur), son rôle, ses points et son nom.',
      'Quand tu sais, touche « Je devine ». Moins tu poses de questions, plus tu gagnes d\'étoiles.'],
    ouvrir:quiNouvelle
  });
