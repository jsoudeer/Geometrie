  /* ===================== CONTENU : DÉCOUVERTE DU MONDE AU CP ET AU CE1 (voir contenu.js) =====================
     Sciences, temps, espace, histoire, vivre ensemble, arts. Des faits sûrs et simples ; les règles et les numéros officiels
     (secours, harcèlement, casque) ont été vérifiés sur service-public.gouv.fr le 01/01/2027. */
  // « n » colonnes tirées parmi plusieurs (quand il y en a trop pour un écran)
  function dColonnes(o, n){ var c = {}; moinsVus('col|' + Object.keys(o).join(), Object.keys(o), n).forEach(function(k){ c[k] = cListe(o[k]); }); return c; }

  // ---- Êtres vivants ----
  registerContenu({ id:'vivantOuNon', matiere:'decouverte', theme:'vivant', nom:'Vivant ou non vivant', cp:cTri('decouverte/cp/vivantOuNon', [4, 5, 6]) });
  registerContenu({ id:'quiVitOu', matiere:'decouverte', theme:'vivant', nom:'Qui vit où ?',
    cp:cTri('decouverte/cp/quiVitOu', [4, 5, 6]),
    ce1:cTri('decouverte/ce1/quiVitOu', [5, 6, 7]) });
  registerContenu({ id:'queMange', matiere:'decouverte', theme:'vivant', nom:'Que mange-t-il ?', ce1:cTri('decouverte/ce1/queMange', [4, 5, 6]) });
  registerContenu({ id:'besoinsPlante', matiere:'decouverte', theme:'vivant', nom:'De quoi une plante a besoin', ce1:cBanque('decouverte/ce1/besoinsPlante') });
  var dPartiesPlante = cBanque('decouverte/ce1/partiesPlante');
  registerContenu({ id:'partiesPlante', matiere:'decouverte', theme:'vivant', nom:'Les parties d\'une plante', ce1:cMelange('partiesPlante', [dPlanteMange, dPartiesPlante, dPartiesPlante, cRelier('decouverte/ce1/partiesPlante-2', 4)]) });
  function dPlanteMange(lv){ return qTrier('Quelle partie de la plante mange-t-on ?', dColonnes(txt('decouverte/ce1/partiesPlante-3'), 3), lv + 4, 'Pour les botanistes, ce qui contient les graines est un fruit, même la tomate.'); }
  registerContenu({ id:'natureSaisons', matiere:'decouverte', theme:'vivant', nom:'La nature au fil des saisons', ce1:cTri('decouverte/ce1/natureSaisons', [4, 5, 6]) });
  registerContenu({ id:'petitsAnimaux', matiere:'decouverte', theme:'vivant', nom:'L\'animal et son petit', cp:cRelier('decouverte/cp/petitsAnimaux', 4) });

  // ---- Mon corps ----
  registerContenu({ id:'aliments', matiere:'decouverte', theme:'corps', nom:'Familles d\'aliments', cp:cTri('decouverte/cp/aliments', [4, 5, 6]) });
  registerContenu({ id:'articulations', matiere:'decouverte', theme:'corps', nom:'Os et articulations', cp:cBanque('decouverte/cp/articulations') });
  registerContenu({ id:'dents', matiere:'decouverte', theme:'corps', nom:'Les dents', ce1:cBanque('decouverte/ce1/dents') });
  registerContenu({ id:'hygiene', matiere:'decouverte', theme:'corps', nom:'Hygiène, les bons gestes',
    cp:cOrdre('decouverte/cp/hygiene'),
    ce1:cBanque('decouverte/ce1/hygiene') });
  var dCinqSens = cBanque('decouverte/cp/cinqSens');
  registerContenu({ id:'cinqSens', matiere:'decouverte', theme:'corps', nom:'Les cinq sens', cp:cMelange('cinqSens', [cRelier('decouverte/cp/cinqSens-2', 4), dSens, dSens, dCinqSens, dCinqSens]) });
  function dSens(lv){ return qTrier('Avec quoi le remarques-tu ?', dColonnes(txt('decouverte/cp/cinqSens-3'), lv ? 3 : 2), lv + 4, 'Nous avons cinq sens : la vue, l\'ouïe, l\'odorat, le goût et le toucher.'); }
  registerContenu({ id:'sensAnimaux', matiere:'decouverte', theme:'vivant', nom:'Les sens des animaux', ce1:cBanque('decouverte/ce1/sensAnimaux') });

  // ---- Matière et énergie ----
  registerContenu({ id:'plusLourd', matiere:'decouverte', theme:'matiere', nom:'Plus lourd, plus léger', cp:function(lv){ return dLourd(0, lv + 1 > 2 ? 4 : 3); }, ce1:function(lv){ return dLourd(1, 4 + (lv > 1 ? 1 : 0)); }, ce1Niveaux:[0, 2], cpNiveaux:[0, 2] });
  // du plus léger au plus lourd, avec de grands écarts ; au CE1, des objets gros et légers, petits et lourds
  var D_LOURD = [txt('decouverte/cp/plusLourd'), txt('decouverte/ce1/plusLourd')].map(Object.values);
  function dLourd(c, n){ var L = moinsVus('lourdListe' + c, D_LOURD[c], 1)[0], l = moinsVus('lourd', L, n).sort(function(a, b){ return L.indexOf(a) - L.indexOf(b); }); return qOrdonner('Range du plus léger au plus lourd.', l, c ? 'Gros ne veut pas dire lourd : un ballon de plage est plus gros qu\'une boule de pétanque, mais bien plus léger.' : 'Ce qu\'on soulève d\'une seule main est plus léger que ce qu\'on porte à deux bras, ou qu\'on ne peut pas porter du tout.'); }
  registerContenu({ id:'peser', matiere:'decouverte', theme:'matiere', nom:'Peser avec des masses', ce1:function(lv){
    var M = [200, 100, 50, 20, 10].slice(lv ? 0 : 1), b = cPlusieurs(M, lv === 2 ? 3 : 2).sort(function(x, y){ return y - x; }), s = b.reduce(function(t, x){ return t + x; }, 0);
    return qToucher('Quelles masses faut-il poser pour équilibrer un objet de ' + s + ' g ?', M.map(function(x){ return x + ' g'; }), b.map(function(x){ return x + ' g'; }), b.join(' + ') + ' = ' + s + ' g.');
  } });
  registerContenu({ id:'thermometre', matiere:'decouverte', theme:'matiere', nom:'Lire un thermomètre', cp:function(lv){
    var t = lv === 0 ? randInt(0, 4)*10 : lv === 1 ? randInt(0, 7)*5 : randInt(1, 39), chaud = t >= 25, froid = t <= 5;
    if(lv < 2 && rnd() < 0.3 && (chaud || froid)) return qChoisir('Dehors, le thermomètre indique ' + t + ' °C. Comment s\'habille-t-on ?', chaud ? 'un tee-shirt et un chapeau' : 'un manteau et un bonnet', [chaud ? 'un manteau et un bonnet' : 'un tee-shirt et un chapeau'], t + ' °C, il fait ' + (chaud ? 'chaud' : 'froid') + '.');
    return qEcrire('Quelle température indique ce thermomètre ? (en °C)', t, 'Le liquide rouge s\'arrête à ' + t + ' : ' + t + ' °C.', { figure:{ type:'thermometre', d:{ t:t } } });
  } });
  registerContenu({ id:'glaceEau', matiere:'decouverte', theme:'matiere', nom:'Glace ou eau liquide',
    cp:cTri('decouverte/cp/glaceEau', [4, 5, 6]), ce1:cTri('decouverte/ce1/glaceEau', [5, 6, 7]) });
  registerContenu({ id:'fondre', matiere:'decouverte', theme:'matiere', nom:'Fondre, geler', ce1:cBanque('decouverte/ce1/fondre') });
  registerContenu({ id:'air', matiere:'decouverte', theme:'matiere', nom:'L\'air existe', ce1:cBanque('decouverte/ce1/air') });
  registerContenu({ id:'circuit', matiere:'decouverte', theme:'matiere', nom:'Le circuit électrique', ce1:cMelange('circuit', [dAmpouleOuiNon, cBanque('decouverte/ce1/circuit')]) });
  function dAmpouleOuiNon(lv){
    var c = moinsVus('ampoule', [[{}, 1, 'La boucle est fermée.'], [{ fil:'un' }, 0, 'Il manque un fil pour fermer la boucle.'], [{ fil:'meme' }, 0, 'Il faut relier les deux bornes de la pile.'], [{ pile:0 }, 0, 'Sans pile, pas de courant.']].concat(lv ? [[{ inter:'ouvert' }, 0, 'Un interrupteur ouvert coupe la boucle.'], [{ inter:'ferme' }, 1, 'L\'interrupteur fermé laisse passer le courant.'], [{ grillee:1 }, 0, 'Une ampoule grillée ne laisse plus passer le courant.']] : []).concat(lv === 2 ? [[{ objet:'regle' }, 0, 'Le plastique ne laisse pas passer le courant.'], [{ objet:'trombone' }, 1, 'Le métal laisse passer le courant.']] : []), 1)[0];
    return qChoisir('L\'ampoule va-t-elle s\'allumer ?', c[1] ? 'Oui' : 'Non', [], c[2] + (c[1] ? ' Le courant circule.' : ''), { choix:['Oui', 'Non'], figure:{ type:'circuit', d:Object.assign({ ok:c[1] }, c[0]) } });
  }

  registerContenu({ id:'conducteur', matiere:'decouverte', theme:'matiere', nom:'Conducteur ou isolant', ce1:cTri('decouverte/ce1/conducteur', [4, 5, 6]) });

  // ---- Objets ----
  registerContenu({ id:'fabrique', matiere:'decouverte', theme:'objets', nom:'Objet fabriqué ou naturel', cp:cTri('decouverte/cp/fabrique', [4, 5, 6]) });
  registerContenu({ id:'aQuoiSert', matiere:'decouverte', theme:'objets', nom:'À quoi sert cet objet ?',
    cp:cRelier('decouverte/cp/aQuoiSert', 4),
    ce1:cRelier('decouverte/ce1/aQuoiSert', 4) });
  registerContenu({ id:'partiesObjet', matiere:'decouverte', theme:'objets', nom:'Les parties d\'un objet', ce1:function(lv){ var x = cUn('partiesObjet', D_PARTIES, lv); return qRelier(x[0] + ', à quoi sert chaque partie ?', moinsVus('partiesObjet' + x[0], fPaires(x[1]), 4)); } });
  var D_PARTIES = Object.entries(txt('decouverte/ce1/partiesObjet'));
  registerContenu({ id:'electrique', matiere:'decouverte', theme:'objets', nom:'Avec ou sans électricité', ce1:cTri('decouverte/ce1/electrique', [4, 5, 6]) });
  registerContenu({ id:'robot', matiere:'decouverte', theme:'objets', nom:'Robot : consignes simples', ce1:function(lv){ return robotArrivee([2, 3, 4][lv], [1, 1, 2][lv]); } });

  // ---- Terre ----
  registerContenu({ id:'gestesPlanete', matiere:'decouverte', theme:'planete', nom:'Gestes pour la planète',
    cp:cTri('decouverte/cp/gestesPlanete', [4, 5, 6]),
    ce1:cBanque('decouverte/ce1/gestesPlanete') });

  // ---- Le temps qui passe ----
  registerContenu({ id:'jourNuit', matiere:'decouverte', theme:'duree', nom:'Jour et nuit', cp:cMelange('jourNuit', [cTri('decouverte/cp/jourNuit', [4, 5, 6]), cBanque('decouverte/cp/jourNuit-2')]) });
  registerContenu({ id:'saisons', matiere:'decouverte', theme:'duree', nom:'Les saisons', cp:function(lv){
    var S = ['le printemps','l\'été','l\'automne','l\'hiver'], k = randInt(0, 3);
    if(lv === 1) return qChoisir('Quelle saison vient juste après ' + S[k] + ' ?', S[(k + 1) % 4], [S[(k + 2) % 4], S[(k + 3) % 4]], 'Les saisons se suivent toujours dans le même ordre : ' + S.join(', ') + '.');
    return qTrier('En France, à quelle saison pense-t-on ?', txt('decouverte/cp/saisons'), lv ? 6 : 4);
  } });
  function dJourSuivant(lv){
    var m = lv === 2, L = m ? BANKS.MOIS.slice(0, 12) : BANKS.JOURS.slice(0, 7), n = L.length, k = moinsVus('suivant' + n, L, 1)[0], i = L.indexOf(k), av = lv > 0 && rnd() < 0.5, ok = L[(i + (av ? n - 1 : 1)) % n];
    return qChoisir('Quel ' + (m ? 'mois' : 'jour') + ' vient juste ' + (av ? 'avant ' : 'après ') + k + ' ?', ok, [L[(i + (av ? 1 : n - 1)) % n], L[(i + 2) % n], L[(i + n - 2) % n]], m ? 'Les mois se suivent : ' + L.join(', ') + '.' : 'La semaine : ' + L.join(', ') + '.');
  }
  function dSuite(l, n){ var k = randInt(0, l.length - n); return l.slice(k, k + n); }
  registerContenu({ id:'joursMois', matiere:'decouverte', theme:'duree', nom:'Jours et mois dans l\'ordre', cp:function(lv){ if(rnd() < 0.5) return dJourSuivant(lv); return lv < 2 ? qOrdonner('Range ces jours dans l\'ordre de la semaine.', dSuite(BANKS.JOURS.slice(0, 7), lv ? 5 : 3), 'La semaine : ' + BANKS.JOURS.slice(0, 7).join(', ') + '.') : qOrdonner('Range ces mois dans l\'ordre de l\'année.', dSuite(BANKS.MOIS.slice(0, 12), 4), 'L\'année commence en janvier et finit en décembre : ' + BANKS.MOIS.slice(0, 12).join(', ') + '.'); } });
  function dCalendrier(ce1){ return function(lv){
    var J = BANKS.JOURS.slice(0, 7), M = BANKS.MOIS.slice(0, 12), N = [31,28,31,30,31,30,31,31,30,31,30,31], m = randInt(0, 11), d = randInt(0, 6), x = randInt(2, [7, 14, N[m]][lv]), j = J[(d + x - 1) % 7];
    var fig = { figure:{ type:'mois', d:{ mois:M[m], n:N[m], d:d } } };
    if(ce1 && lv && rnd() < 0.35){ var w = randInt(0, 6), pr = (w - d + 7) % 7 + 1, nn = Math.floor((N[m] - pr)/7) + 1, r = randInt(2, 4), de = M[m].replace(/^([aeo])/, "'$1"), mm = (de.charAt(0) === "'" ? 'd' : 'de ') + de;
      return rnd() < 0.5 ? qChoisir('Combien y a-t-il de ' + J[w] + 's dans ce mois ' + mm + ' ?', nn, [], 'On compte dans la colonne du ' + J[w] + ' : il y en a ' + nn + '.', Object.assign({ choix:['3', '4', '5', '6'] }, fig)) : qEcrire('Quelle est la date du ' + r + 'e ' + J[w] + ' ' + mm + ' ? Écris seulement le nombre.', pr + 7*(r - 1), 'Le premier ' + J[w] + ' est le ' + (pr === 1 ? '1er' : pr) + '. On descend dans la colonne : le ' + r + 'e est le ' + (pr + 7*(r - 1)) + '.', fig); }
    if(ce1 && lv && rnd() < 0.5){ var s = randInt(1, lv), y = randInt(1, N[m] - 7*s); return qEcrire('Aujourd\'hui, c\'est le ' + (y === 1 ? '1er' : y) + ' ' + M[m] + '. Quel jour du mois serons-nous dans ' + nb(s, 'semaine') + ' ? Écris seulement le nombre.', y + 7*s, nb(s, 'semaine') + ' = ' + 7*s + ' jours : ' + y + ' + ' + 7*s + ' = ' + (y + 7*s) + '.', fig); }
    return qChoisir('Quel jour de la semaine est le ' + x + ' ' + M[m] + ' ?', j, cPlusieurs(J.filter(function(z){ return z !== j; }), 3), 'Le 1er est un ' + J[d] + ' : on compte jusqu\'au ' + x + ', c\'est un ' + j + '.', fig);
  }; }
  registerContenu({ id:'lireCalendrier', matiere:'decouverte', theme:'duree', nom:'Lire un calendrier', cp:dCalendrier(false), ce1:dCalendrier(true) });
  registerContenu({ id:'avantApres', matiere:'decouverte', theme:'duree', nom:'Avant, en même temps, après',
    cp:cOrdre('decouverte/cp/avantApres'),
    ce1:cBanque('decouverte/ce1/avantApres') });
  registerContenu({ id:'maJournee', matiere:'decouverte', theme:'duree', nom:'Ma journée sur une frise', cp:function(lv){ if(rnd() < 0.5) return qTrier('À quel moment de la journée ?', txt('decouverte/cp/maJournee'), lv + 4, 'Le matin va du réveil à midi, l\'après-midi de midi au coucher du soleil ou presque, puis vient le soir.'); var J = txt('decouverte/cp/maJournee-2'), k = [0,1,2,3,4,5,6,7,8,9]; k = cPlusieurs(k, lv + 3).sort(); return qOrdonner('Range les moments d\'une journée d\'école.', k.map(function(i){ return J[i]; }), 'On se réveille le matin, on déjeune à midi, on goûte l\'après-midi et on dîne le soir.'); } });
  registerContenu({ id:'famille', matiere:'decouverte', theme:'duree', nom:'Arbre généalogique', cp:cBanque('decouverte/cp/famille') });
  registerContenu({ id:'mesurerTemps', matiere:'decouverte', theme:'duree', nom:'Objets pour mesurer le temps', cp:cBanque('decouverte/cp/mesurerTemps') });
  var dSiecles0 = cBanque('decouverte/ce1/siecles');
  registerContenu({ id:'siecles', matiere:'decouverte', theme:'duree', nom:'Années et siècles', ce1:function(lv){
    if(lv === 0) return dSiecles0(lv);
    var k = pick(lv === 1 ? [1, 2, 3] : [3, 4, 5]), n = randInt(2, 9), a = randInt(1, 9);
    return [function(){ return qChoisir('Un siècle, c\'est…', '100 ans', ['10 ans', '1 000 ans', '12 mois'], 'Un siècle dure 100 ans.'); }, function(){ return qChoisir('Un millénaire, c\'est…', '1 000 ans', ['100 ans', '10 ans', '1 an'], 'Un millénaire dure 1 000 ans, soit 10 siècles.'); },
      function(){ return qEcrire(n + ' siècles, c\'est combien d\'années ?', n*100, n + ' × 100 = ' + n*100 + ' ans.'); }, function(){ var x = 1900 + a*10 + randInt(0, 9), y = x + randInt(5, 60); return qChoisir('Qui est né en premier ?', 'une personne née en ' + x, ['une personne née en ' + y], x + ' vient avant ' + y + '.'); },
      function(){ return qEcrire('Une maison a été construite en 1926. Quel âge a-t-elle en ' + (1926 + a*10) + ' ?', a*10, (1926 + a*10) + ' - 1926 = ' + a*10 + ' ans.'); }, function(){ var l = [1500 + a, 1700 + n, 1800 + a, 2000 + n]; return qOrdonner('Range ces années de la plus ancienne à la plus récente.', l.map(String), 'L\'année la plus ancienne est le plus petit nombre : ' + l[0] + '.'); }][k]();
  } });

  // ---- Histoire ----
  registerContenu({ id:'autrefois', matiere:'decouverte', theme:'histoire', nom:'Il y a longtemps ou pas ?', ce1:cTri('decouverte/ce1/autrefois', [4, 5, 6]) });
  var dPeriodes = cBanque('decouverte/ce1/periodes');
  registerContenu({ id:'periodes', matiere:'decouverte', theme:'histoire', nom:'Les grandes périodes', ce1:function(lv){
    if(lv === 0 || rnd() < 0.6) return dPeriodes(lv);
    var P = txt('decouverte/ce1/periodes-2');
    return lv === 1 ? qOrdonner('Range ces périodes, de la plus ancienne à la plus récente.', dSuite(P, 4), 'La Préhistoire finit quand on invente l\'écriture. Ensuite viennent ' + P.slice(1, 4).join(', ') + ' et ' + P[4] + '.') : qRelier('Relie chaque période à ce qui la montre.', cPlusieurs([[P[0], pick(['des peintures dans une grotte', 'des outils en pierre taillée'])], [P[1], pick(['les arènes de Nîmes', 'les pyramides d\'Égypte', 'le pont du Gard'])], [P[2], pick(['un château fort', 'un chevalier en armure', 'une cathédrale'])], [P[3], pick(['le château de Versailles', 'les voyages en caravelle'])], [P[4], pick(['la tour Eiffel', 'les premiers trains', 'la télévision'])]], 4));
  } });
  registerContenu({ id:'traces', matiere:'decouverte', theme:'histoire', nom:'Les traces du passé', ce1:cBanque('decouverte/ce1/traces') });
  var dMetiers = cBanque('decouverte/ce1/metiersHistoire');
  registerContenu({ id:'metiersHistoire', matiere:'decouverte', theme:'histoire', nom:'Les métiers de l\'histoire', ce1:cMelange('metiers', [dMetiers, cRelier('decouverte/ce1/metiersHistoire-2', 4)]) });
  registerContenu({ id:'quiSuisJe', matiere:'decouverte', theme:'histoire', nom:'Qui suis-je ?', ce1:cBanque('decouverte/ce1/quiSuisJe') });

  // ---- Espace ----
  var D_CLASSE = cListe('le tableau|le bureau|la porte|la bibliothèque|l\'armoire|l\'évier|le tapis|l\'ordinateur|la fenêtre');
  registerContenu({ id:'planClasse', matiere:'decouverte', theme:'espace', nom:'Le plan de la classe', cp:function(lv){
    var l = cPlusieurs(D_CLASSE, 9), g = [l.slice(0, 3), l.slice(3, 6), l.slice(6)], d = pick(lv ? [['juste à gauche', 0, -1], ['juste à droite', 0, 1], ['juste au-dessus', -1, 0], ['juste en dessous', 1, 0]] : [['juste à gauche', 0, -1], ['juste à droite', 0, 1]]), r, c, g0 = 0;
    do { r = randInt(0, 2); c = randInt(0, 2); } while((r + d[1] < 0 || r + d[1] > 2 || c + d[2] < 0 || c + d[2] > 2) && ++g0 < 200);
    var de = g[r][c].replace(/^le /, 'du ').replace(/^(la |l')/, 'de $1'), ok = g[r + d[1]][c + d[2]];
    return qChoisir('Sur le plan, qu\'y a-t-il ' + d[0] + ' ' + de + ' ?', ok, cPlusieurs(l.filter(function(x){ return x !== ok && x !== g[r][c]; }), 3), cMaj(d[0]) + ' ' + de + ', il y a ' + ok + '.', { figure:{ type:'planclasse', d:{ g:g } } });
  }, cpNiveaux:[0, 2] });
  registerContenu({ id:'devantDerriere', matiere:'decouverte', theme:'espace', nom:'Gauche, droite, devant…', cp:function(lv){
    var e = cPlusieurs(C_ENFANTS, 4).map(function(x){ return x[0]; });
    if(lv === 0 || rnd() < 0.5){ var k = randInt(1, 2), dev = rnd() < 0.5; return qChoisir('Qui est juste ' + (dev ? 'devant ' : 'derrière ') + e[k] + ' ?', e[dev ? k - 1 : k + 1], e.filter(function(x){ return x !== e[k]; }), 'Dans la file, ' + e[dev ? k - 1 : k + 1] + ' est juste ' + (dev ? 'devant ' : 'derrière ') + e[k] + '.', { figure:{ type:'enfants', d:{ noms:e, file:true } } }); }
    var j = randInt(1, 2), ga = rnd() < 0.5; return qChoisir('Sur la photo, qui est juste à ' + (ga ? 'gauche' : 'droite') + ' ' + cDe(e[j]) + ' ? (pour toi qui regardes)', e[ga ? j - 1 : j + 1], e.filter(function(x){ return x !== e[j]; }), 'Quand on regarde la photo, ' + e[ga ? j - 1 : j + 1] + ' est à ' + (ga ? 'gauche' : 'droite') + ' ' + cDe(e[j]) + '.', { figure:{ type:'enfants', d:{ noms:e, file:false } } });
  }, cpNiveaux:[0, 1] });
  registerContenu({ id:'vuDenHaut', matiere:'decouverte', theme:'espace', nom:'Vu d\'en haut, vu de face', cp:cBanque('decouverte/cp/vuDenHaut') });
  function dVille(lv){
    var lieux = cPlusieurs(cListe('l\'école|la mairie|la boulangerie|le parc|la gare|la piscine|la bibliothèque'), 3), r = robotTirage(lv + 2, lv ? 1 : 0), but = coordLabel(r.f[0], r.f[1]), pris = {}, l = [[lieux[0], but]], g = 0; pris[but] = pris[coordLabel(r.x, r.y)] = 1;
    while(l.length < 3 && g++ < 200){ var c = coordLabel(randInt(0, 4), randInt(0, 4)); if(!pris[c]){ pris[c] = 1; l.push([lieux[l.length], c]); } }
    return qChoisir('Léa est en ' + coordLabel(r.x, r.y) + ' et regarde ' + C_SENS[r.s][0] + '. Elle suit : ' + r.p.join(', ') + '. Où arrive-t-elle ?', lieux[0], lieux.slice(1), 'Elle arrive en ' + but + ' : ' + lieux[0] + '.', { figure:robotFigure(r.x, r.y, r.s, cPlusieurs(l, 3)), aide:'« Avance » : une case.' });
  }
  registerContenu({ id:'trajetPlan', matiere:'decouverte', theme:'espace', nom:'Suivre un trajet sur un plan', cp:dVille, cpNiveaux:[0, 1], ce1:function(lv){ return dVille(lv ? 2 : 1); } });
  registerContenu({ id:'continents', matiere:'decouverte', theme:'espace', nom:'Continents et océans',
    cp:cBanque('decouverte/cp/continents'),
    ce1:function(lv){ return lv === 1 && rnd() < 0.35 ? qTrier('Un continent, ou de l\'eau ?', txt('decouverte/ce1/continents'), 6) : cBanque('decouverte/ce1/continents-2')(lv); } });
  function dCardinaux(ce1){ return function(lv){
    var D = [['au nord', 'en haut', 'le nord'], ['à l\'est', 'à droite', 'l\'est'], ['au sud', 'en bas', 'le sud'], ['à l\'ouest', 'à gauche', 'l\'ouest']], d = pick(lv ? D : D.slice(1)), e = 'Le plus souvent, sur une carte, le nord est en haut, le sud en bas, l\'est à droite et l\'ouest à gauche.';
    if(lv === 0) return rnd() < 0.5 ? qChoisir('Le nord est en haut de la carte. Où est ' + d[2] + ' ?', d[1], D.map(function(x){ return x[1]; }), e) : qChoisir('Le nord est en haut de la carte. Qu\'est-ce qui est ' + d[1] + ' ?', d[2], D.map(function(x){ return x[2]; }), e);
    var l = cPlusieurs(cListe('la forêt|le lac|le village|la montagne|la ferme|le château'), 2), b = l[1].replace(/^le /, 'du ').replace(/^la /, 'de la ');
    return qChoisir('Tu pars ' + b + '. Dans quelle direction est ' + l[0] + ' ?', d[0], D.map(function(x){ return x[0]; }), cMaj(l[0]) + ' est ' + d[1] + ' ' + (/^à/.test(d[1]) ? '' : 'par rapport ' ) + (/^à/.test(d[1]) ? b : l[1].replace(/^le /, 'au ').replace(/^la /, 'à la ')) + ' : c\'est ' + d[2] + '.', { figure:{ type:'carte', d:{ centre:l[1], autre:l[0], ou:D.indexOf(d) } } });
  }; }
  registerContenu({ id:'cardinaux', matiere:'decouverte', theme:'espace', nom:'Points cardinaux', cp:dCardinaux(false), cpNiveaux:[0, 1], ce1:dCardinaux(true) });
  registerContenu({ id:'climats', matiere:'decouverte', theme:'espace', nom:'Chaud, tempéré, froid', ce1:cTri('decouverte/ce1/climats', [4, 5, 6]) });
  registerContenu({ id:'paysages', matiere:'decouverte', theme:'espace', nom:'Ville, village, campagne', ce1:cTri('decouverte/ce1/paysages', [4, 5, 6]) });
  registerContenu({ id:'reliefs', matiere:'decouverte', theme:'espace', nom:'Montagnes, fleuves, déserts', ce1:cTri('decouverte/ce1/reliefs', [4, 5, 6]) });
  registerContenu({ id:'villesMonde', matiere:'decouverte', theme:'espace', nom:'Grandes villes du monde', ce1:cRelier('decouverte/ce1/villesMonde', 4) });
  registerContenu({ id:'drapeaux', matiere:'decouverte', theme:'espace', nom:'Drapeaux et capitales', ce1:cRelier('decouverte/ce1/drapeaux', 4) });

  // ---- Vivre ensemble, sécurité ----
  registerContenu({ id:'emotions', matiere:'decouverte', theme:'vivre', nom:'Reconnaître une émotion', cp:cBanque('decouverte/cp/emotions') });
  registerContenu({ id:'reglesClasse', matiere:'decouverte', theme:'vivre', nom:'Les règles de la classe', cp:cTri('decouverte/cp/reglesClasse', [4, 5, 6]), ce1:cTri('decouverte/ce1/reglesClasse', [4, 5, 6]) });
  registerContenu({ id:'queFerais', matiere:'decouverte', theme:'vivre', nom:'Que ferais-tu ?',
    cp:cBanque('decouverte/cp/queFerais'),
    ce1:cBanque('decouverte/ce1/queFerais') });
  registerContenu({ id:'harcelement', matiere:'decouverte', theme:'vivre', nom:'Dire non au harcèlement', ce1:cBanque('decouverte/ce1/harcelement') });
  registerContenu({ id:'ideesFaites', matiere:'decouverte', theme:'vivre', nom:'Idées toutes faites', ce1:(function(){ var l = txt('decouverte/ce1/ideesFaites');
    return function(lv){ var p = cUn('idees', l, lv).split('|'); return qChoisir('« ' + p[0] + ' » C\'est…', p[1], [], p[2], { choix:['vrai', 'idée toute faite'] }); }; })() });
  registerContenu({ id:'droits', matiere:'decouverte', theme:'vivre', nom:'Droits de l\'enfant', ce1:cRelier('decouverte/ce1/droits', 4) });
  registerContenu({ id:'republique', matiere:'decouverte', theme:'vivre', nom:'Symboles de la République', ce1:cBanque('decouverte/ce1/republique') });
  registerContenu({ id:'rue', matiere:'decouverte', theme:'vivre', nom:'Code de la rue',
    cp:cBanque('decouverte/cp/rue'),
    ce1:cBanque('decouverte/ce1/rue') });
  registerContenu({ id:'secours', matiere:'decouverte', theme:'vivre', nom:'Appeler les secours',
    cp:cBanque('decouverte/cp/secours'),
    ce1:function(lv){ return lv === 1 && rnd() < 0.4 ? qRelier('Relie chaque numéro à qui il appelle.', moinsVus('numeros', [['15', 'le SAMU (les médecins)'], ['17', 'la police'], ['18', 'les pompiers'], ['112', 'toutes les urgences en Europe'], ['114', 'les personnes sourdes, par SMS'], ['3018', 'l\'aide contre le harcèlement'], ['119', 'l\'aide à l\'enfance en danger']], 4)) : cBanque('decouverte/ce1/secours')(lv); } });

  // ---- Arts et musique ----
  registerContenu({ id:'melanger', matiere:'decouverte', theme:'arts', nom:'Mélanger les couleurs', cp:dMelange(0, 5), ce1:dMelange(3, 10), cpNiveaux:[0, 1], ce1Niveaux:[0, 1] });
  function dMelange(a, b){ var l = txt('decouverte/commun/melanger').slice(a, b), r = ['du vert', 'de l\'orange', 'du violet', 'du rose', 'du gris'];
    return function(lv){ var p = cUn('melange' + b, l, lv).split('|'); return qChoisir('En peinture, je mélange ' + p[0] + '. J\'obtiens…', p[1], cPlusieurs(r.filter(function(x){ return x !== p[1]; }), 3), cMaj(p[0]) + ' donnent ' + p[1] + '.'); }; }
  registerContenu({ id:'chaudesFroides', matiere:'decouverte', theme:'arts', nom:'Couleurs chaudes, froides', cp:dChaudes(cTri('decouverte/cp/chaudesFroides', [3, 4, 5]), cBanque('decouverte/cp/chaudesFroides-2')),
    ce1:dChaudes(cTri('decouverte/ce1/chaudesFroides', [4, 5, 6]), cBanque('decouverte/ce1/chaudesFroides-2')) });
  function dChaudes(tri, b){ return function(lv){ return rnd() < 0.3 ? tri(lv) : b(lv); }; }
  registerContenu({ id:'clairFonce', matiere:'decouverte', theme:'arts', nom:'Du clair au foncé', cp:function(lv){ return dClair(lv ? 4 : 3); }, ce1:function(lv){ return dClair(lv ? 5 : 4); }, cpNiveaux:[0, 1], ce1Niveaux:[0, 1] });
  function dClair(n){ var c = pick([['blanc', 'bleu ciel', 'bleu roi', 'bleu marine', 'noir'], ['blanc', 'rose', 'rouge', 'bordeaux', 'noir'], ['blanc', 'jaune', 'orange', 'marron', 'noir'], ['blanc', 'beige', 'caramel', 'chocolat', 'noir'], ['blanc', 'vert d\'eau', 'vert pomme', 'vert sapin', 'noir'], ['blanc', 'lilas', 'violet', 'aubergine', 'noir']]), k = cPlusieurs([0,1,2,3,4], n).sort(); return qOrdonner('Range du plus clair au plus foncé.', k.map(function(i){ return c[i]; }), 'En peinture, on éclaircit avec du blanc et on fonce avec un peu de noir.'); }
  registerContenu({ id:'instruments', matiere:'decouverte', theme:'arts', nom:'Quel instrument ?', cp:cTri('decouverte/cp/instruments', [4, 5, 6]), ce1:cTri('decouverte/ce1/instruments', [4, 5, 6]) });
  registerContenu({ id:'graveAigu', matiere:'decouverte', theme:'arts', nom:'Grave ou aigu', cp:cBanque('decouverte/cp/graveAigu') });

  /* ===================== CONTENU : SCIENCES, HISTOIRE, GÉOGRAPHIE AU CE2, AU CM1 ET AU CM2 (voir contenu.js) =====================
     CE2 : « Questionner le monde ». CM1 : programmes de 2026 (sciences, histoire, géographie, enseignement moral et civique). CM2 : les
     programmes de 2020 restent en vigueur en 2026-2027. Uniquement des faits sûrs ; rien de daté qui change d'une année à l'autre. */
  function d2(id, theme, nom, par){ registerContenu(Object.assign({ id:id, matiere:'decouverte', theme:theme, nom:nom }, par)); }
  // des évènements (texte, année) : on en tire n, à ranger du plus ancien au plus récent
  // ecart : nombre d'années au moins entre deux évènements (plus petit en Difficile)
  function dDates(l, n, ecart){ return function(lv){
    var k = []; for(var i=0;i<n[lv];i++){ var loin = l.filter(function(x){ return k.every(function(y){ return Math.abs(x[1] - y[1]) >= ecart[lv]; }); }); if(loin.length) k.push(moinsVus('dates', loin, 1)[0]); }
    k.sort(function(a, b){ return a[1] - b[1]; });
    return qOrdonner('Range ces événements, du plus ancien au plus récent.', k.map(function(x){ return x[0]; }), k.map(function(x){ return x[0] + ' : ' + (x[1] < 0 ? -x[1] + ' avant J.-C.' : x[1]); }).join(' ; ') + '.');
  }; }

  // ---- Êtres vivants ----
  d2('classer', 'vivant', 'Classer les animaux', { ce2:cTri('decouverte/ce2/classer', [5, 6, 7]),
    cm1:cBanque('decouverte/cm1/classer'),
    cm2:cBanque('decouverte/cm2/classer') });
  d2('chaines', 'vivant', 'Qui mange qui ?', { ce2:cOrdre('decouverte/ce2/chaines'),
    cm1:cBanque('decouverte/cm1/chaines'),
    cm2:cBanque('decouverte/cm2/chaines') });
  d2('cyclesVie', 'vivant', 'Cycles de vie', { ce2:cOrdre('decouverte/ce2/cyclesVie'),
    cm1:cTri('decouverte/cm1/cyclesVie', [4, 5, 6]),
    cm2:cBanque('decouverte/cm2/cyclesVie') });
  d2('milieux', 'vivant', 'Vivre dans son milieu', { ce2:cRelier('decouverte/ce2/milieux', 4),
    cm1:cBanque('decouverte/cm1/milieux'),
    cm2:cBanque('decouverte/cm2/milieux') });

  // ---- Mon corps ----
  d2('corpsBouge', 'corps', 'Os, muscles, mouvement', { noms:{ cm1:'Prendre soin de son corps', cm2:'Le corps humain' }, ce2:cBanque('decouverte/ce2/corpsBouge'),
    cm1:cBanque('decouverte/cm1/corpsBouge'),
    cm2:cBanque('decouverte/cm2/corpsBouge') });
  d2('manger', 'corps', 'Bien manger', { ce1:cBanque('decouverte/ce1/manger'), ce2:cTri('decouverte/ce2/manger', [5, 6, 7]),
    cm1:cBanque('decouverte/cm1/manger'),
    cm2:function(lv){ return lv && rnd() < 0.5 ? cOrdre('decouverte/cm2/manger')(lv) : cBanque('decouverte/cm2/manger-2')(lv); } });

  // ---- Matière et énergie ----
  d2('etatsEau', 'matiere', 'Les états de l\'eau', { ce2:cBanque('decouverte/ce2/etatsEau'),
    cm2:cBanque('decouverte/cm2/etatsEau') });
  d2('melanges', 'matiere', 'Mélanges et solutions', { ce2:cTri('decouverte/ce2/melanges', [4, 5, 5]),
    cm1:function(lv){ return lv && rnd() < 0.3 ? qRelier('Relie chaque mélange à la façon de le séparer.', moinsVus('separer', [['sable et graviers', 'tamiser'], ['eau et terre qui se dépose', 'laisser décanter'], ['eau trouble', 'filtrer'], ['eau salée', 'faire évaporer'], ['trombones et sable', 'passer un aimant'], ['eau et huile', 'aspirer la couche du dessus'], ['grains de maïs et de riz', 'trier à la main']], 4)) : cBanque('decouverte/cm1/melanges')(lv); },
    cm2:function(lv){ if(lv && rnd() < 0.3){ var e = randInt(2, 9)*100, s = randInt(1, 9)*5, t = pick([['de sel', 'eau salée'], ['de sucre', 'eau sucrée']]); return rnd() < 0.5 ? qEcrire('On dissout ' + s + ' g ' + t[0] + ' dans ' + e + ' g d\'eau. Combien pèse l\'' + t[1] + ', en g ?', e + s, 'Rien ne disparaît : ' + e + ' + ' + s + ' = ' + (e + s) + ' g.') : qEcrire('Une ' + t[1] + ' pèse ' + (e + s) + ' g. Elle contient ' + s + ' g ' + t[0] + '. Combien y a-t-il d\'eau, en g ?', e, (e + s) + ' - ' + s + ' = ' + e + ' g.'); }
      return cBanque('decouverte/cm2/melanges')(lv); } });
  d2('lumiere', 'matiere', 'Lumière et ombres', { ce2:cBanque('decouverte/ce2/lumiere'),
    cm1:cBanque('decouverte/cm1/lumiere') });
  d2('transparence', 'matiere', 'Transparent ou opaque', { cm1:cTri('decouverte/cm1/transparence', [4, 5, 6]) });
  d2('electricite', 'matiere', 'Électricité', { ce2:cBanque('decouverte/ce2/electricite'),
    cm2:cBanque('decouverte/cm2/electricite') });
  d2('mouvement', 'matiere', 'Mouvement et vitesse', { cm2:function(lv){
    if(lv && rnd() < 0.35){ var v = pick(lv === 1 ? [5, 10, 50, 60, 80, 100] : [15, 45, 90, 110, 130]), h = randInt(2, 5); return rnd() < 0.5 ? qEcrire('Une voiture roule toujours à la même vitesse : ' + v + ' km en 1 heure. Quelle distance fait-elle en ' + h + ' heures, en km ?', v*h, h + ' × ' + v + ' = ' + v*h + ' km.') : qEcrire('Un véhicule parcourt ' + v*h + ' km en ' + h + ' heures, toujours à la même vitesse. Combien de km fait-il en 1 heure ?', v, v*h + ' ÷ ' + h + ' = ' + v + ' km.'); }
    return cBanque('decouverte/cm2/mouvement')(lv); } });
  d2('tare', 'matiere', 'Peser avec précision', { cm1:function(lv){ var b = randInt(2, 9)*50, n = randInt(3, 30)*(lv ? 10 : 50), t = pick([['un bol', 'de la farine', 'la farine'], ['une boîte', 'du sable', 'le sable'], ['un verre', 'de l\'eau', 'l\'eau']]); return rnd() < 0.35 ? qEcrire('La balance indique ' + b + ' g avec ' + t[0] + ' vide, puis ' + (b + n) + ' g avec ' + t[1] + ' dedans. Combien pèse ' + t[2] + ', en g ?', n, 'On enlève la masse du récipient, la tare : ' + (b + n) + ' - ' + b + ' = ' + n + ' g.') : cBanque('decouverte/cm1/tare')(lv); } });

  // ---- Objets, techniques, numérique ----
  d2('mecanismes', 'objets', 'Objets et mécanismes', { ce2:cBanque('decouverte/ce2/mecanismes'),
    cm1:cOrdre('decouverte/cm1/mecanismes'),
    cm2:cBanque('decouverte/cm2/mecanismes') });
  d2('materiaux', 'objets', 'Les matériaux', { ce2:cTri('decouverte/ce2/materiaux', [5, 6, 7]),
    cm1:cRelier('decouverte/cm1/materiaux', 4) , cm2:cTri('decouverte/cm2/materiaux', [4, 5, 6]) });
  d2('programmation', 'objets', 'Robot et programmes', { ce2:function(lv){ return robotArrivee([4, 5, 5][lv], [1, 2, 3][lv]); }, cm1:function(lv){ return lv ? robotBoucle(1) : robotArrivee(5, 2); }, cm2:function(lv){ return rnd() < 0.5 ? robotBoucle(lv ? 2 : 1) : cBanque('decouverte/cm2/programmation')(lv); } });
  d2('internet', 'objets', 'Bien utiliser Internet', { ce2:cBanque('decouverte/ce2/internet'),
    cm1:cBanque('decouverte/cm1/internet'),
    cm2:cBanque('decouverte/cm2/internet') });

  // ---- La Terre, le ciel, le climat ----
  d2('cielTerre', 'planete', 'La Terre et le ciel', { ce2:cBanque('decouverte/ce2/cielTerre'),
    cm1:cBanque('decouverte/cm1/cielTerre'),
    cm2:function(lv){
      var P = D_PLANETES.map(function(p){ return p[0]; });
      if(rnd() < 0.5){ var k = randInt(0, lv ? 7 : 4); return qChoisir('Quelle planète la flèche montre-t-elle ?', P[k], cPlusieurs(P.filter(function(x, i){ return i !== k; }), 3), 'Dans l\'ordre, depuis le Soleil : ' + P.join(', ') + '.', { figure:{ type:'planetes', d:{ k:k } } }); }
      return cBanque('decouverte/cm2/cielTerre')(lv); } });
  d2('meteo', 'planete', 'Le temps qu\'il fait', { ce2:function(lv){ return lv && rnd() < 0.3 ? cRelier('decouverte/ce2/meteo', 4)(lv) : cBanque('decouverte/ce2/meteo-2')(lv); },
    cm1:cBanque('decouverte/cm1/meteo'),
    cm2:cBanque('decouverte/cm2/meteo') });
  d2('risques', 'planete', 'Volcans et séismes', { ce2:cBanque('decouverte/ce2/risques'),
    cm2:cBanque('decouverte/cm2/risques') });
  d2('environnement', 'planete', 'Protéger la planète', { ce2:cTri('decouverte/ce2/environnement', [4, 5, 6]),
    cm1:cBanque('decouverte/cm1/environnement'),
    cm2:cBanque('decouverte/cm2/environnement') });

  // ---- Le temps qui passe ----
  var D_ROM = [[1000,'M'],[900,'CM'],[500,'D'],[400,'CD'],[100,'C'],[90,'XC'],[50,'L'],[40,'XL'],[10,'X'],[9,'IX'],[5,'V'],[4,'IV'],[1,'I']];
  function romain(n){ var s = ''; D_ROM.forEach(function(p){ while(n >= p[0]){ s += p[1]; n -= p[0]; } }); return s; }
  d2('romains', 'duree', 'Chiffres romains', { ce2:dRomain([[1, 12], [5, 20], [10, 39]]), cm1:dRomain([[5, 21], [15, 60], [40, 120]]), cm2:dRomain([[10, 60], [50, 400], [400, 1999]]) });
  function dRomain(b){ return function(lv){ var n = randInt(b[lv][0], b[lv][1]), r = romain(n), d = D_ROM.reduce(function(o, p){ while(o.n >= p[0]){ o.l.push(p[1] + ' = ' + p[0]); o.n -= p[0]; } return o; }, { n:n, l:[] }).l, e = unique(d).join(', ') + '. ' + r + ' = ' + n + '.';
    if(rnd() < 0.55) return qEcrire('Quel nombre s\'écrit ' + r + ' en chiffres romains ?', n, e);
    return qChoisir('Comment écrit-on ' + n + ' en chiffres romains ?', r, [romain(n + 1), romain(Math.max(1, n - 1)), romain(n + 10), romain(n + 5)], e); }; }
  function siecleDe(a){ return Math.floor((a - 1)/100) + 1; }
  contenuPlus('siecles', { ce2:dSiecle(1400, 2000), cm1:dSiecle(1001, 1800), cm2:dSiecle(1801, 2020) });
  function dSiecle(a, b){ return function(lv){
    var x = lv && rnd() < 0.5 ? pick([1200, 1300, 1500, 1501, 1601, 1700, 1701, 1800, 1801, 1900, 1901, 2000, 2001].filter(function(y){ return y >= a && y <= b; })) : randInt(a, b), s = siecleDe(x), e = 'De ' + ((s - 1)*100 + 1) + ' à ' + s*100 + ', c\'est le ' + romain(s) + 'e siècle.';
    if(lv < 2 || rnd() < 0.4) return qChoisir('En quel siècle est l\'année ' + x + ' ?', 'le ' + romain(s) + 'e siècle', ['le ' + romain(s - 1) + 'e siècle', 'le ' + romain(s + 1) + 'e siècle', 'le ' + romain(s - 2) + 'e siècle'], e);
    var y = x + randInt(12, 140); return qEcrire('Combien d\'années entre ' + x + ' et ' + y + ' ?', y - x, y + ' - ' + x + ' = ' + (y - x) + ' ans.');
  }; }
  contenuPlus('lireCalendrier', { ce2:dCalendrier(true), ce2Niveaux:[1, 2] });

  // ---- Histoire ----
  function dPeriodesTri(lv){ return qTrier('À quelle période ?', dColonnes(txt('decouverte/ce2/periodes'), 3), lv + 4, 'Dans l\'ordre : Préhistoire, Antiquité (à partir de l\'écriture), Moyen Âge (476), Temps modernes (1492), Époque contemporaine (1789).'); }
  contenuPlus('periodes', { ce2:cMelange('periodesCE2', [dPeriodesTri, dPeriodesTri, function(lv){ return quizTypeById('periodes', 'decouverte-ce1').generate(lv ? 2 : 1).contenu; }]), ce2Niveaux:[0, 1, 2],
    cm1:cTri('decouverte/cm1/periodes', [4, 5, 6]),
    cm2:cTri('decouverte/cm2/periodes', [4, 5, 6]) });
  d2('histoireDates', 'histoire', 'Ranger les événements', { ce2:cOrdre('decouverte/ce2/histoireDates'),
    cm1:dDates([['la fin de l\'Empire romain d\'Occident', 476], ['le début des travaux de Notre-Dame de Paris', 1163], ['Christophe Colomb en Amérique', 1492], ['la bataille de Marignan', 1515], ['l\'édit de Nantes', 1598], ['le couronnement de Charlemagne', 800], ['Jeanne d\'Arc délivre Orléans', 1429], ['l\'imprimerie de Gutenberg', 1450], ['la révocation de l\'édit de Nantes', 1685], ['le début du règne de Louis XIV', 1643], ['la prise de la Bastille', 1789], ['le siège d\'Alésia', -52], ['l\'élection d\'Hugues Capet', 987], ['la victoire de Philippe Auguste à Bouvines', 1214], ['le début de la guerre de Cent Ans', 1337], ['l\'arrivée de Jacques Cartier au Canada', 1534], ['le retour du premier tour du monde', 1522], ['la mort de Louis XIV', 1715], ['la construction de Chambord commence', 1519]], [3, 4, 5], [200, 100, 50]),
    cm2:dDates([['l\'abolition de l\'esclavage en France', 1848], ['Napoléon devient empereur', 1804], ['la loi de séparation des Églises et de l\'État', 1905], ['les congés payés', 1936], ['le premier pas sur la Lune', 1969], ['la chute du mur de Berlin', 1989], ['la tour Eiffel', 1889], ['les lois de Jules Ferry sur l\'école', 1882], ['la Première Guerre mondiale commence', 1914], ['l\'armistice du 11 novembre', 1918], ['l\'appel du général de Gaulle', 1940], ['le débarquement en Normandie', 1944], ['le traité de Rome', 1957], ['les pièces et billets en euros', 2002], ['la première ligne de train de Paris', 1837], ['le vaccin contre la rage', 1885], ['les femmes votent pour la première fois en France', 1945], ['le premier vol au-dessus de la Manche', 1909], ['la Ve République', 1958], ['la fin de la peine de mort en France', 1981], ['la loi qui interdit le travail des moins de 8 ans', 1841], ['les Jeux olympiques de Paris', 2024]], [3, 4, 5], [30, 20, 12]) });
  d2('prehistoire', 'histoire', 'Préhistoire et Antiquité', { ce2:cBanque('decouverte/ce2/prehistoire') });
  d2('moyenAge', 'histoire', 'Le Moyen Âge', { ce2:cBanque('decouverte/ce2/moyenAge'),
    cm1:cBanque('decouverte/cm1/moyenAge') });
  d2('rois', 'histoire', 'Les rois de France', { cm1:cBanque('decouverte/cm1/rois') });
  d2('explorations', 'histoire', 'Les grands voyages', { cm1:cBanque('decouverte/cm1/explorations') });
  d2('revolution', 'histoire', 'L\'année 1789', { cm1:function(lv){ return lv === 2 && rnd() < 0.5 ? qOrdonner('Range ces événements de l\'année 1789.', txt('decouverte/cm1/revolution'), 'En quelques mois, tout change : mai, 14 juillet, 4 août, 26 août 1789.') : cBanque('decouverte/cm1/revolution-2')(lv); } });
  d2('republiqueEcole', 'histoire', 'La République et l\'école', { cm2:cBanque('decouverte/cm2/republiqueEcole') });
  d2('industrie', 'histoire', 'L\'âge industriel', { cm2:cBanque('decouverte/cm2/industrie') });
  d2('guerres', 'histoire', 'Les guerres mondiales', { cm2:cBanque('decouverte/cm2/guerres') });
  d2('unionEuropeenne', 'histoire', 'L\'Union européenne', { cm2:cBanque('decouverte/cm2/unionEuropeenne') });
  contenuPlus('quiSuisJe', { ce2:cBanque('decouverte/ce2/quiSuisJe'),
    cm1:cBanque('decouverte/cm1/quiSuisJe'),
    cm2:cBanque('decouverte/cm2/quiSuisJe') });

  // ---- Géographie ----
  contenuPlus('continents', { ce2:cBanque('decouverte/ce2/continents'),
    cm1:cBanque('decouverte/cm1/continents') });
  var dFranceCM1 = cBanque('decouverte/cm1/france');
  d2('france', 'espace', 'La France', { ce2:cBanque('decouverte/ce2/france'),
    cm1:cMelange('franceCM1', [dFranceCM1, dFranceCM1, cRelier('decouverte/cm1/france-2', 4), function(lv){ return qTrier('Montagne, fleuve ou région ?', dColonnes(txt('decouverte/cm1/france-3'), 3), lv + 4); }]),
    cm2:cBanque('decouverte/cm2/france') });
  var D_CARTES = cBanque('decouverte/cm2/paysageCarte');
  d2('paysageCarte', 'espace', 'Lire un paysage', { noms:{ cm1:'Lire une carte', cm2:'Cartes et paysages' }, ce2:cTri('decouverte/ce2/paysageCarte', [5, 6, 7]),
    cm1:cBanque('decouverte/cm1/paysageCarte'),
    cm2:function(lv){ var k = pick([2, 5, 10, 20, 50]), c = randInt(2, lv ? 12 : 6); if(rnd() < 0.75) return D_CARTES(lv); return rnd() < 0.6 ? qEcrire('Sur une carte, 1 cm vaut ' + k + ' km. Deux villes sont à ' + c + ' cm. Quelle distance les sépare, en km ?', k*c, c + ' × ' + k + ' = ' + k*c + ' km.') : qEcrire('Sur une carte, 1 cm vaut ' + k + ' km. Deux villes sont séparées de ' + k*c + ' km. Combien cela fait-il sur la carte, en cm ?', c, k*c + ' ÷ ' + k + ' = ' + c + ' cm.'); } });
  var dVoisins = cBanque('decouverte/ce2/europe');
  d2('europe', 'espace', 'Pays et capitales', { ce2:cMelange('europeCE2', [dVoisins, dVoisins, cRelier('decouverte/ce2/europe-2', 4)]), cm1:cRelier('decouverte/cm1/europe', 4), cm2:cRelier('decouverte/cm2/europe', 4) });
  d2('deplacer', 'espace', 'Se déplacer', { cm1:cBanque('decouverte/cm1/deplacer'),
    cm2:cBanque('decouverte/cm2/deplacer') });
  d2('connecter', 'espace', 'Internet et le monde', { cm1:cBanque('decouverte/cm1/connecter'),
    cm2:cBanque('decouverte/cm2/connecter') });
  d2('monde', 'espace', 'Vivre dans le monde', { cm1:cBanque('decouverte/cm1/monde'),
    cm2:cBanque('decouverte/cm2/monde') });

  // ---- Vivre ensemble ----
  d2('citoyen', 'vivre', 'Vivre en République', { ce2:cBanque('decouverte/ce2/citoyen'),
    cm1:cBanque('decouverte/cm1/citoyen'),
    cm2:cBanque('decouverte/cm2/citoyen') });
  d2('premiersSecours', 'vivre', 'Sécurité et secours', { ce2:function(lv){ return rnd() < 0.8 ? cBanque('decouverte/ce2/premiersSecours')(lv) : cRelier('decouverte/ce2/premiersSecours-2', 4)(lv); },
    cm1:cBanque('decouverte/cm1/premiersSecours'),
    cm2:cBanque('decouverte/cm2/premiersSecours') });

  // ---- Arts ----
  d2('oeuvres', 'arts', 'Œuvres et artistes', { ce2:cRelier('decouverte/ce2/oeuvres', 4), cm1:cRelier('decouverte/cm1/oeuvres', 4), cm2:cRelier('decouverte/cm2/oeuvres', 4) });
  d2('motsArt', 'arts', 'Les mots de l\'art', { ce2:cBanque('decouverte/ce2/motsArt'),
    cm1:cBanque('decouverte/cm1/motsArt'),
    cm2:cBanque('decouverte/cm2/motsArt') });
  d2('musique', 'arts', 'Musique', { ce2:cTri('decouverte/ce2/musique', [4, 5, 6]),
    cm1:cBanque('decouverte/cm1/musique'),
    cm2:cMelange('musiqueCM2', [cBanque('decouverte/cm2/musique'), cRelier('decouverte/cm2/musique-2', 4)]) });
