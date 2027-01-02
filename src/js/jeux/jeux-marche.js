  /* ===================== JEU 8 : LE MARCHÉ =====================
     Trois clients (des personnages). Pour chacun, trois gestes : préparer la commande en touchant l'étal, TAPER le prix
     total, puis rendre la monnaie pièce par pièce. Deux essais par étape, puis la solution est montrée.
     Niveau : celui du thème Problèmes. Facile : un produit, billet de 10 € ; Moyen : deux produits, 20 € ; Difficile : deux ou
     trois produits, 50 €. Un client servi sans erreur laisse un pourboire. */
  var MARCHE_CLIENTS = 3;
  var MARCHE_PRODUITS = [['🍎','pomme','f'],['🍌','banane','f'],['🍓','fraise','f'],['🥕','carotte','f'],['🍄','champignon','m'],['🧀','fromage','m'],['🥐','croissant','m'],['🍋','citron','m'],['🥔','patate','f'],['🍍','ananas','m'],['🌽','maïs','m'],['🍉','melon','m']]
    .map(function(p){ return { ico:p[0], cle:p[1].replace('ï', 'i'), sing:p[1], plur:/s$/.test(p[1]) ? p[1] : p[1] + 's', genre:p[2] }; });
  var MARCHE_NIVEAUX = [{ sortes:[1,1], q:[2,4], prix:[1,3], billet:10 }, { sortes:[2,2], q:[1,3], prix:[2,4], billet:20 }, { sortes:[2,3], q:[2,4], prix:[3,7], billet:50 }];
  var MA = null;      // { lv, etal:[{p, prix}], clients:[perso], c, cmd:[{i, n}], panier:[…], etape, essais, total, main:[…], parfait, pour }
  function marcheNouveau(){
    var lv = domLevelMaths('problemes'), N = MARCHE_NIVEAUX[lv];
    MA = { lv:lv, N:N, clients:jxTirer(jxPersos(), MARCHE_CLIENTS), c:0, pour:0, etal:jxTirer(MARCHE_PRODUITS, 6).map(function(p){ return { p:p, prix:randInt(N.prix[0], N.prix[1]) }; }) };
    marcheClient();
  }
  function marcheClient(){
    var N = MA.N, g = 0;
    do {
      var k = randInt(N.sortes[0], N.sortes[1]);
      MA.cmd = jxTirer([0,1,2,3,4,5], k).map(function(i){ return { i:i, n:randInt(N.q[0], N.q[1]) }; });
      MA.total = MA.cmd.reduce(function(s, c){ return s + c.n * MA.etal[c.i].prix; }, 0);
    } while((MA.total >= N.billet || MA.total < 2) && ++g < 200);
    if(MA.total >= N.billet){ MA.cmd = [{ i:0, n:1 }]; MA.total = MA.etal[0].prix; }
    MA.panier = [0,0,0,0,0,0]; MA.main = []; MA.saisie = ''; MA.etape = 0; MA.essais = 0; MA.parfait = true; MA.mot = '';
    marcheRendre();
  }
  function marcheListe(l){ return l.map(function(c){ return c.n + ' ' + (c.n > 1 ? MA.etal[c.i].p.plur : MA.etal[c.i].p.sing); }).join(l.length > 2 ? ', ' : ' et ').replace(/, ([^,]*)$/, ' et $1'); }
  function marcheRate(aide, solution){
    MA.parfait = false; MA.essais++; playSound('bad');
    if(MA.essais >= 2){ solution(); return; }
    MA.mot = aide; marcheRendre();
  }
  function marcheSuite(mot){ MA.etape++; MA.essais = 0; MA.mot = mot || ''; playSound('good'); marcheRendre(); }
  function marcheRendre(){
    var z = jeuZone('jeu-marche'), cl = MA.clients[MA.c % MA.clients.length], billet = MA.N.billet, rendu = billet - MA.total;
    var dit = MA.etape === 0 ? 'Bonjour ! Je voudrais ' + marcheListe(MA.cmd) + '.' : MA.etape === 1 ? 'Merci ! Ça fait combien ?' : MA.etape === 2 ? 'Voici un billet de ' + billet + ' €. Tu me rends la monnaie ?' : MA.parfait ? 'Parfait ! Garde ce pourboire.' : 'Merci, à bientôt !';
    jxMettre(z, jxMettre(jxEl('div', 'ma-client'), jxPied(cl), jxMettre(jxEl('div'), jxEl('small', 'muted', cl.name + ' · client ' + (MA.c + 1) + ' sur ' + MARCHE_CLIENTS), jxBulle(dit))));
    var m = jxEl('p', 'expe-mot', insecables(MA.mot)); m.setAttribute('role', 'status'); if(MA.mot) z.appendChild(m);
    if(MA.etape === 0) marcheEtal(z); else if(MA.etape === 1) marchePrix(z); else if(MA.etape === 2) marcheMonnaie(z, rendu);
    else {
      z.appendChild(jxEl('p', 'jeu-fin-ico', MA.parfait ? '🪙' : '👋'));
      z.appendChild(jxBouton('btn primary jx-large', MA.c < MARCHE_CLIENTS - 1 ? 'Client suivant ➜' : 'Fermer l\'étal ➜', function(){ MA.c++; if(MA.c < MARCHE_CLIENTS) marcheClient(); else marcheFin(); }));
    }
  }
  function marcheEtal(z){
    var g = jxEl('div', 'ma-etal');
    MA.etal.forEach(function(e, i){
      var b = jxBouton('ma-produit', '', function(){ if(MA.panier[i] < 9) MA.panier[i]++; marcheRendre(); });
      jxMettre(b, uiPicto('produit-' + e.p.cle, e.p.ico, 'ma-ico'), jxEl('b', '', e.prix + ' €'), MA.panier[i] ? jxEl('span', 'ma-nb', String(MA.panier[i])) : null);
      b.setAttribute('aria-label', e.p.sing + ', ' + e.prix + ' €, ' + MA.panier[i] + ' dans le panier : en ajouter'); g.appendChild(b);
    });
    z.appendChild(g);
    var row = jxEl('div', 'ma-bas'), vide = jxBouton('btn ghost', '↩️ Vider', function(){ MA.panier = [0,0,0,0,0,0]; marcheRendre(); });
    vide.disabled = !MA.panier.some(Boolean);
    jxMettre(row, vide, jxBouton('btn primary', 'Voilà ! ✅', function(){
      var faux = MA.cmd.filter(function(c){ return MA.panier[c.i] !== c.n; })[0], trop = MA.panier.some(function(n, i){ return n && !MA.cmd.some(function(c){ return c.i === i; }); });
      if(!faux && !trop){ marcheSuite(); return; }
      marcheRate(faux ? 'Il me faut ' + marcheListe([faux]) + ', et tu en as mis ' + MA.panier[faux.i] + '.' : 'Il y a quelque chose en trop dans le panier.', function(){
        MA.panier = [0,0,0,0,0,0]; MA.cmd.forEach(function(c){ MA.panier[c.i] = c.n; }); MA.etape = 1; MA.essais = 0; MA.mot = 'Il fallait ' + marcheListe(MA.cmd) + '.'; marcheRendre(); });
    }));
    z.appendChild(row);
  }
  function marcheTicket(resultats){
    var t = jxEl('ul', 'ma-ticket');
    MA.cmd.forEach(function(c){ var e = MA.etal[c.i]; t.appendChild(jxEl('li', '', e.p.ico + ' ' + c.n + ' × ' + e.prix + ' €' + (resultats ? ' = ' + c.n * e.prix + ' €' : ''))); });
    return t;
  }
  function marchePrix(z){
    z.appendChild(marcheTicket(MA.essais > 0));
    jeuClavier(z, MA, '€', function(v){
      if(v === MA.total){ marcheSuite(); return; }
      marcheRate(MA.cmd.length > 1 ? 'Calcule chaque ligne, puis ajoute-les.' : 'Compte de ' + MA.etal[MA.cmd[0].i].prix + ' en ' + MA.etal[MA.cmd[0].i].prix + '.', function(){ marcheSuite('Ça faisait ' + MA.total + ' €.'); });
    }, marcheRendre);
  }
  // Pavé de chiffres : o.saisie garde ce qui est tapé (3 chiffres au plus).
  function jeuClavier(z, o, unite, valider, rendre){
    var ec = jxEl('p', 'pave-ecran', (o.saisie || '…') + ' ' + unite); ec.setAttribute('role', 'status'); z.appendChild(ec);
    var g = jxEl('div', 'pave');
    ['1','2','3','4','5','6','7','8','9','⌫','0','OK'].forEach(function(t){
      var b = jxBouton('pave-t' + (t === 'OK' ? ' ok' : ''), t, function(){
        if(t === 'OK'){ if(o.saisie){ var v = parseInt(o.saisie, 10); o.saisie = ''; valider(v); } return; }
        if(t === '⌫') o.saisie = o.saisie.slice(0, -1); else if(o.saisie.length < 3) o.saisie = (o.saisie + t).replace(/^0+(?=\d)/, '');
        rendre();
      });
      if(t === '⌫') b.setAttribute('aria-label', 'Effacer'); if(t === 'OK') b.disabled = !o.saisie;
      g.appendChild(b);
    });
    z.appendChild(g);
  }
  function marcheMonnaie(z, rendu){
    z.appendChild(jxEl('p', 'ma-rappel', insecables('Prix : ' + MA.total + ' € · Billet : ' + MA.N.billet + ' €')));
    var main = jxEl('div', 'ma-main'); main.setAttribute('role', 'group'); main.setAttribute('aria-label', 'Dans ta main');
    if(!MA.main.length) main.appendChild(jxEl('span', 'muted', 'Touche les pièces et les billets à rendre.'));
    MA.main.forEach(function(v, i){ main.appendChild(marchePiece(v, 'Reprendre ' + v + ' €', function(){ MA.main.splice(i, 1); marcheRendre(); })); });
    z.appendChild(main);
    var tiroir = jxEl('div', 'ma-tiroir');
    [1, 2, 5, 10, 20].filter(function(v){ return v < MA.N.billet; }).forEach(function(v){ tiroir.appendChild(marchePiece(v, 'Donner ' + v + ' €', function(){ if(MA.main.length < 12) MA.main.push(v); marcheRendre(); })); });
    z.appendChild(tiroir);
    var ok = jxBouton('btn primary jx-large', 'Rendre la monnaie ✅', function(){
      var s = MA.main.reduce(function(a, b){ return a + b; }, 0);
      if(s === rendu){ if(MA.parfait) MA.pour++; marcheSuite(); return; }
      marcheRate('Tu me rends ' + s + ' €. De ' + MA.total + ' à ' + MA.N.billet + ', il manque combien ?', function(){ marcheSuite('Il fallait rendre ' + rendu + ' €, car ' + MA.total + ' + ' + rendu + ' = ' + MA.N.billet + '.'); });
    });
    ok.disabled = !MA.main.length; z.appendChild(ok);
  }
  function marchePiece(v, label, fn){ var b = jxBouton('piece ' + (v >= 5 ? 'billet b' + v : 'p' + v), v + ' €', fn); b.setAttribute('aria-label', label); return b; }
  function marcheFin(){
    var gain = jeuEtoiles('marche', Math.max(1, MA.pour));
    jeuFin({ persos:MA.clients, gain:gain, titre:MA.pour === MARCHE_CLIENTS ? '🏅 Marchand parfait !' : '🧺 L\'étal est fermé', texte:MA.pour ? nb(MA.pour, 'client') + ' servi' + (MA.pour > 1 ? 's' : '') + ' sans aucune erreur.' : 'Tous les clients sont servis. Demain, ce sera encore mieux !', boutons:[['🔄 Nouveau marché', marcheNouveau], ['🎮 Les jeux', jeuRetour]] });
  }
  registerJeu({
    id:'marche', icone:'🧺', nom:'Le marché', min:1,
    etat:function(){ return 'Sers, compte, rends'; },
    regles:['Trois clients viennent à ton étal.', '**1.** Prépare la commande : touche les produits.', '**2.** Calcule le prix et tape-le.', '**3.** Rends la monnaie avec les pièces et les billets. Touche une pièce dans ta main pour la reprendre.', 'Un client servi sans erreur te laisse un pourboire ⭐.'],
    ouvrir:marcheNouveau
  });
