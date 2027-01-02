  /* ===================== CONTENU : FRANÇAIS DU CP ET DU CE1 (voir contenu.js) =====================
     MOTS : mot | dessin | syllabes écrites | sons, syllabe par syllabe (un son = un groupe de lettres, séparés par des espaces ;
     « - » sépare les syllabes). Une étoile devant le mot : il finit par un « e » qu'on n'entend pas (pas de comptage de syllabes). */
  var MOTS = txt('francais/commun/mots-dessins').map(function(t){ var p = t.split('|'), m = p[0].charAt(0) === '*'; return { mot:m ? p[0].slice(1) : p[0], muet:m, ico:p[1], syl:p[2].split('-'), sons:p[3].split('-').map(function(s){ return s.split(' '); }) }; });
  function sonsDe(m){ return [].concat.apply([], m.sons); }
  function aSon(m, s){ return sonsDe(m).indexOf(s) !== -1; }
  var SONS = ['a', 'i', 'o', 'ou', 'u', 'é', 'ch', 'on', 'oi', 'an', 'l', 'r', 's', 'f', 'v', 'in', 'm', 't', 'p', 'b', 'd', 'n', 'j', 'k', 'z', 'g'];
  // « o » ouvert et « o » fermé comptent pour un seul son, comme à l'école au CP.
  registerContenu({ id:'sonEntendu', matiere:'francais', theme:'sons', nom:'Quel son entends-tu ?', cp:function(lv){ return fSon(SONS.slice([0, 5, 10][lv], [9, 18, 26][lv])); }, ce1:function(lv){ return fSon([['ch','f','v','s'], ['j','k','g','z'], ['in','an','on','z','gn','j']][lv]); } });
  // un mot où l'on entend bien ce son : il sert d'exemple, jamais de réponse
  var SON_EX = { a:'papa', i:'midi', o:'numéro', ou:'genou', u:'sucre', 'é':'été', ch:'riche', on:'pont', oi:'roi', an:'grand', l:'lilas', r:'rire', s:'salade', f:'famille', v:'ville', 'in':'jardin', m:'maman', t:'tarte', p:'pompier', b:'bouche', d:'dimanche', n:'neige', j:'joue', k:'école', z:'zéro', g:'gomme', gn:'ligne' };
  function leSon(s){ return 'le son [' + s + '], comme dans « ' + SON_EX[s] + ' »'; }
  function fSon(l){
    var s = pickFresh('son' + l.length + l[0], l), oui = MOTS.filter(function(m){ return aSon(m, s); }), non = MOTS.filter(function(m){ return !aSon(m, s) && !(s === 'a' && aSon(m, 'oi')); }), ok = pick(oui), n = cPlusieurs(non, 3);
    return qChoisir('Dans quel mot entends-tu ' + leSon(s) + ' ?', ok.mot, n.map(function(m){ return m.mot; }), 'On entend [' + s + '] dans « ' + ok.mot + ' ».', { ecoute:'choix', aide:'Écoute les quatre mots.' });
  }
  registerContenu({ id:'sonPlace', matiere:'francais', theme:'sons', nom:'Où est le son ?', cp:function(lv){
    var l = MOTS.filter(function(m){ return !m.muet && m.sons.length === (lv === 2 ? 3 : 2); }), m, k, s, g = 0;
    do { m = pickFresh('sonPlace' + lv, l); k = randInt(0, m.sons.length - 1); s = pick(m.sons[k].filter(function(x){ return SONS.indexOf(x) !== -1; })); } while((!s || sonsDe(m).filter(function(x){ return x === s; }).length !== 1) && ++g < 200);
    var n = ['la première syllabe', 'la deuxième syllabe', 'la troisième syllabe'].slice(0, m.sons.length);
    return qChoisir('Dans « ' + m.mot + ' », où entends-tu ' + leSon(s) + ' ?', n[k], [], m.syl.join(' - ') + ' : on entend [' + s + '] dans « ' + m.syl[k] + ' ».', { choix:n, entendu:m.mot });
  } });
  registerContenu({ id:'syllabesCompter', matiere:'francais', theme:'sons', nom:'Compter les syllabes', cp:function(lv){
    var m = pickFresh('sylC' + lv, MOTS.filter(function(x){ return !x.muet && (lv === 0 ? x.syl.length < 3 : lv === 1 ? x.syl.length > 1 : x.syl.length !== 2); }));
    return qChoisir('Combien de syllabes entends-tu dans « ' + m.mot + ' » ?', m.syl.length, [], 'On frappe dans ses mains : ' + m.syl.join(' - ') + '. Il y a ' + nb(m.syl.length, 'syllabe') + '.', { choix:['1', '2', '3', '4'], entendu:m.mot, figure:{ type:'emoji', d:{ e:m.ico } } });
  } });
  registerContenu({ id:'syllabeLire', matiere:'francais', theme:'sons', nom:'Trouver la syllabe entendue', cp:function(lv){
    var C = [cListe('l|m|r|v|f'), cListe('p|b|t|d|n|l|m'), cListe('ch|pr|br|tr|dr|fl|pl|cr')][lv], V = [cListe('a|i|o|u'), cListe('a|i|o|u|ou|é'), cListe('a|ou|on|oi|an|i')][lv], c = pick(C), v = pick(V), ok = c + v;
    var f = shuffle(C.filter(function(x){ return x !== c; }).map(function(x){ return x + v; })).slice(0, 2).concat(shuffle(V.filter(function(x){ return x !== v; }).map(function(x){ return c + x; })).slice(0, 2));
    return qChoisir('Écoute, puis touche la syllabe que tu entends.', ok, shuffle(f), 'On entend « ' + ok + ' » : ' + c + ' et ' + v + '.', { entendu:ok });
  } });
  function fAssembler(l, n){ var m = pickFresh('assembler' + l.length, l), autres = cPlusieurs(MOTS.filter(function(x){ return x !== m; }).map(function(x){ return pick(x.syl); }).filter(function(s){ return m.syl.indexOf(s) === -1; }), n);
    return qOrdonner('Assemble les syllabes pour écrire le mot du dessin.', m.syl, m.syl.join(' + ') + ' = ' + m.mot + '.', { figure:{ type:'emoji', d:{ e:m.ico, mot:m.mot } }, aide:n ? (n > 1 ? n + ' étiquettes ne servent pas.' : 'Une étiquette ne sert pas.') : '' }, autres); }
  registerContenu({ id:'syllabesAssembler', matiere:'francais', theme:'sons', nom:'Assembler des syllabes', cp:function(lv){ return fAssembler(MOTS.filter(function(m){ return !m.muet && m.syl.length === (lv === 2 ? 3 : 2); }), lv); }, ce1:function(lv){ return fAssembler(MOTS.filter(function(m){ return lv ? m.syl.length > 2 : m.syl.length === 3; }), lv + 1); } });
  var F_VRAIS = { cp:txt('francais/cp/vraiMot'), ce1:txt('francais/ce1/vraiMot') },
    F_FAUX = { cp:txt('francais/cp/vraiMot-inventes'), ce1:txt('francais/ce1/vraiMot-inventes') };
  function fVrai(c){ return function(lv){ var v = rnd() < 0.5, m = cUn('vrai' + c + v, (v ? F_VRAIS : F_FAUX)[c], lv);
    return qChoisir('« ' + m + ' » : est-ce un vrai mot ?', v ? 'Oui, il existe' : 'Non, il est inventé', [], v ? '« ' + cMaj(m) + ' » existe : on le trouve dans le dictionnaire.' : '« ' + cMaj(m) + ' » ne veut rien dire : il est inventé.', { choix:['Oui, il existe', 'Non, il est inventé'] }); }; }
  registerContenu({ id:'vraiMot', matiere:'francais', theme:'sons', nom:'Vrai mot ou mot inventé', cp:fVrai('cp'), ce1:fVrai('ce1') });
  // mot | lettre muette | le mot qui la fait entendre (ou rien)
  var F_MUETTES = txt('francais/commun/muettes');
  function fMuette(l){ return function(lv){ var p = cUn('muette' + l.length, l, lv).split('|');
    return qChoisir('Quelle lettre n\'entends-tu pas à la fin de « ' + p[0] + ' » ?', p[1], unique(p[0].slice(0, -1).split('')).filter(function(c){ return c !== p[1]; }).reverse(), 'On écrit « ' + p[1] + ' » à la fin de « ' + p[0] + ' », mais on ne l\'entend pas.' + (p[2] ? ' On l\'entend dans « ' + p[2] + ' ».' : ''), { entendu:p[0] }); }; }
  registerContenu({ id:'muettes', matiere:'francais', theme:'sons', nom:'Lettres muettes', cp:fMuette(F_MUETTES.slice(0, 15)), ce1:fMuette(F_MUETTES.slice(15)) });
  // mot à trou | lettres | fausses… | mot entier
  function fTrou(cle, l){ return function(lv){ var p = cUn(cle, l, lv).split('|'), m = p[p.length - 1];
    return qChoisir('Quelles lettres manquent ? ' + p[0], p[1], p.slice(2, -1), 'On écrit : ' + m + '.', { entendu:m }); }; }
  registerContenu({ id:'sonsComplexes', matiere:'francais', theme:'sons', nom:'Sons complexes',
    cp:fTrou('complexesCP', txt('francais/cp/sonsComplexes')),
    ce1:fTrou('complexesCE1', txt('francais/ce1/sonsComplexes')) });
  var F_LETTRES = txt('francais/ce1/lettresSon');
  registerContenu({ id:'lettresSon', matiere:'francais', theme:'sons', nom:'Lettres c, ç, g, gu, ge', ce1:fLettresSon('CE1', F_LETTRES) });
  function fLettresSon(c, l){ var R = { 'ç':'Devant a, o, u, on met une cédille pour garder le son [s]', 'c':'Devant e et i, la lettre c fait déjà [s], sans cédille', 'gu':'Devant e et i, on écrit gu pour garder le son [g]', 'ge':'Devant a et o, on ajoute un e pour garder le son [j]', 'g':'Devant a, o, u, la lettre g fait déjà [g]', 'C':'Devant a, o, u, la lettre c fait [k]' };
    return function(lv){ var p = cUn('lettresSon' + c, l, lv).split('|'), ok = p[1].toLowerCase(); return qChoisir('Complète : ' + p[0], ok, [p[2], p[3]], R[p[1]] + ' : ' + p[4] + '.', { entendu:p[4] }); }; }
  var F_ECRITURES = [
    ['[o]', { o:cListe('moto|vélo|stylo|domino|robot'), au:cListe('jaune|taupe|faute|sauter|autruche'), eau:cListe('bateau|gâteau|chapeau|oiseau|manteau') }],
    ['[in]', { 'in':cListe('lapin|sapin|matin|jardin|moulin'), ain:cListe('pain|main|bain|train|demain'), ein:cListe('peinture|frein|plein|ceinture') }],
    ['[f]', { f:cListe('girafe|café|fée|fourmi|farine'), ph:cListe('photo|phare|éléphant|téléphone|pharmacie') }],
    ['[s]', { c:cListe('citron|cerise|cinéma|cirque'), ss:cListe('tasse|poisson|bassin|dessert'), 'ç':cListe('leçon|garçon|glaçon|façade') }],
    ['[k]', { c:cListe('canard|école|sac|cube'), qu:cListe('quatre|masque|requin|quille'), k:cListe('kiwi|kangourou|koala|ski') }],
    ['[an]', { an:cListe('maman|danse|manger|orange'), en:cListe('dent|vent|tente|calendrier'), am:cListe('jambe|lampe|tambour|chambre') }],
    ['[è]', { 'è':cListe('chèvre|mère|rivière|lumière'), 'ê':cListe('tête|forêt|fête|rêve'), ai:cListe('lait|balai|laine|vrai'), ei:cListe('neige|reine|baleine|treize') }] ];
  registerContenu({ id:'ecrituresSon', matiere:'francais', theme:'sons', nom:'Un son, des écritures', ce1:fEcritures('', F_ECRITURES) });
  function fEcritures(c, l){ return function(lv){ var x = cUn('ecrituresSon' + c, l, lv); return qTrier('Range les mots : comment s\'écrit le son ' + x[0] + ' ?', x[1], lv === 0 ? 5 : 6, 'On entend toujours ' + x[0] + ', mais on l\'écrit de plusieurs façons.'); }; }
  function sansAccent(m){ return m.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(); }
  function alpha(l){ return l.slice().sort(function(a, b){ return sansAccent(a) < sansAccent(b) ? -1 : 1; }); }
  var F_ALPHA = txt('francais/ce1/alphabet');
  registerContenu({ id:'alphabet', matiere:'francais', theme:'sons', nom:'Ordre alphabétique',
    cp:function(lv){ var A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', k, l; if(lv === 0 || rnd() < 0.4){ k = randInt(1, [8, 18, 24][lv]); return qChoisir('Quelle lettre vient juste après ' + A[k] + ' ?', A[k + 1], [A[k - 1], A[(k + 2) % 26], A[(k + 5) % 26]], 'L\'alphabet : ' + (k > 1 ? '… ' : '') + A[k - 1] + ', ' + A[k] + ', ' + A[k + 1] + (k < 24 ? ' …' : '.')); }
      l = cPlusieurs(A.slice(0, lv === 1 ? 12 : 26).split(''), 4).sort(); return qOrdonner('Range ces lettres dans l\'ordre de l\'alphabet.', l, 'On récite l\'alphabet dans sa tête : ' + l[0] + ' arrive en premier, ' + l[3] + ' en dernier.'); },
    ce1:function(lv){ var l; if(lv) l = pickFresh('alpha' + lv, F_ALPHA[lv]).split('|'); else { var vus = {}; l = alpha(shuffle(MOTS.slice()).filter(function(m){ var c = sansAccent(m.mot).charAt(0); if(vus[c]) return false; vus[c] = 1; return true; }).slice(0, 4).map(function(m){ return m.mot; })); }
      return qOrdonner('Range ces mots dans l\'ordre alphabétique.', l, txt('francais/ce1/alphabet-2')[lv] + '. Dans l\'ordre : ' + l.join(', ') + '.'); } });

  // ---- Lire ----
  function fEclair(cle, l){ return function(lv){ var p = cUn(cle, l, lv).split('|'); return qChoisir('Quel mot as-tu vu ?', p[0], p.slice(1), 'C\'était « ' + p[0] + ' ».', { eclair:p[0] }); }; }
  registerContenu({ id:'eclairs', matiere:'francais', theme:'lire', nom:'Mots éclairs',
    cp:fEclair('eclairCP', txt('francais/cp/eclairs')),
    ce1:fEclair('eclairCE1', txt('francais/ce1/eclairs')) });
  function fMotImage(l){ return function(lv){ var p = cPlusieurs(cNiveau(l, lv), 4); return qRelier('Relie chaque mot à son dessin.', p.map(function(m){ return [m.mot, m.ico]; })); }; }
  registerContenu({ id:'motImage', matiere:'francais', theme:'lire', nom:'Mot et image', cp:fMotImage(MOTS.filter(function(m){ return !m.muet; })), ce1:fMotImage(MOTS.filter(function(m){ return m.syl.length > 2; })) });
  var F_QUI = [['chat','🐱','m'], ['chien','🐶','m'], ['lapin','🐰','m'], ['souris','🐭','f'], ['poule','🐔','f'], ['tortue','🐢','f']], F_OU = [['la table','une table'], ['la chaise','une chaise'], ['le lit','un lit'], ['la boîte','une boîte'], ['le fauteuil','un fauteuil']];
  function fPhrase(q, o, pos, n){ var s = n > 1 ? cMaj(['', '', 'deux', 'trois'][n]) + ' ' + q[0] + (/s$/.test(q[0]) ? '' : 's') + ' sont' : (q[2] === 'f' ? 'La ' : 'Le ') + q[0] + ' est'; return s + ' ' + pos + ' ' + o[0] + '.'; }
  registerContenu({ id:'phraseImage', matiere:'francais', theme:'lire', nom:'Phrase et image', cp:function(lv){ return fScene(lv, ['sur', 'sous'], 1); }, ce1:function(lv){ return fScene(lv, ['sur', 'sous', 'devant', 'derrière'], 3); } });
  function fScene(lv, positions, max){
    var q = cPlusieurs(F_QUI, 2), o = cPlusieurs(F_OU, 2), p = cPlusieurs(positions, 2), n = max > 1 && lv ? randInt(2, 3) : 1, ok = fPhrase(q[0], o[0], p[0], n);
    var f = lv === 0 ? [fPhrase(q[1], o[0], p[0], n), fPhrase(q[0], o[1], p[0], n), fPhrase(q[1], o[1], p[0], n)] : [fPhrase(q[0], o[0], p[1], n), fPhrase(q[1], o[0], p[0], n), n > 1 ? fPhrase(q[0], o[0], p[0], n === 2 ? 3 : 2) : fPhrase(q[0], o[1], p[0], n)];
    return qChoisir('Quelle phrase va avec le dessin ?', ok, f, 'Sur le dessin : « ' + ok + ' »', { figure:{ type:'meuble', d:{ m:o[0][1], ou:p[0], e:q[0][1], n:n } } });
  }
  var F_FAMILLES = { animaux:cListe('🐱|🐶|🐰|🐸|🐔|🦊'), fruits:cListe('🍎|🍌|🍓|🍐|🍇|🍒'), 'véhicules':cListe('🚗|🚲|🚌|🚂|✈️|🚜') }, F_UN = { '🐱':'le chat', '🐶':'le chien', '🐰':'le lapin', '🐸':'la grenouille', '🐔':'la poule', '🦊':'le renard', '🍎':'la pomme', '🍌':'la banane', '🍓':'la fraise', '🍐':'la poire', '🍇':'le raisin', '🍒':'la cerise', '🚗':'la voiture', '🚲':'le vélo', '🚌':'le bus', '🚂':'le train', '✈️':'l\'avion', '🚜':'le tracteur' };
  function fConsigne(lv, ce1){
    var noms = cPlusieurs(Object.keys(F_FAMILLES), 2), a = cPlusieurs(F_FAMILLES[noms[0]], 3), l = shuffle(a.concat(cPlusieurs(F_FAMILLES[noms[1]], 3))), fig = { figure:{ type:'rangee', d:{ l:l }, cachee:true } }, k = randInt(0, 4), c = a[0], t = noms[0];
    var genre = { animaux:'animaux', fruits:'fruits', 'véhicules':'véhicules' }[t], e = 'On lit la consigne jusqu\'au bout avant de toucher.';
    if(lv === 0) return rnd() < 0.5 ? qToucher('Touche ' + F_UN[c] + '.', l, [c], 'C\'est ' + c + '.', fig) : qToucher('Touche tous les ' + genre + '.', l, a, 'Les ' + genre + ' : ' + a.join(' ') + '.', fig);
    if(lv === 1 && !ce1){ var r = pickFresh('consigneRang', [['le premier et le dernier dessin', [0, 5]], ['le deuxième dessin', [1]], ['les deux premiers dessins', [0, 1]], ['le troisième dessin', [2]], ['les deux derniers dessins', [4, 5]], ['le dernier dessin', [5]]]), x = r[1].map(function(i){ return l[i]; }); return qToucher('Touche ' + r[0] + '.', l, x, 'On compte à partir de la gauche : ' + cMaj(r[0]) + ', c\'est ' + x.join(' et ') + '.', fig); }
    if(lv === 1) return qToucher('Touche les ' + genre + ', mais pas ' + F_UN[c] + '.', l, a.slice(1), e + ' Il reste ' + a.slice(1).join(' ') + '.', fig);
    if(!ce1) return qToucher('Touche le dessin juste après ' + F_UN[l[k]] + '.', l, [l[k + 1]], 'Juste après ' + l[k] + ', il y a ' + l[k + 1] + '.', fig);
    return qToucher('Touche ' + F_UN[l[k + 1]] + ', puis le dessin juste avant.', l, [l[k + 1], l[k]], 'Juste avant ' + l[k + 1] + ', il y a ' + l[k] + '.', fig);
  }
  registerContenu({ id:'consigne', matiere:'francais', theme:'lire', nom:'Suivre une consigne', cp:function(lv){ return fConsigne(lv, false); }, ce1:function(lv){ return fConsigne(lv, true); } });

  /* Les textes. t titre ; f faux titres ; x texte ; q questions sur ce qui est écrit ; i sur ce qui ne l'est pas ; r de qui parle-t-on ; v vrai / faux / on ne sait pas
     [affirmation, réponse, pourquoi] ; o l'histoire dans l'ordre. Une question : [énoncé, bonne, fausse, fausse, pourquoi]. */
  var TEXTES = { cp:txt('francais/cp-textes'), ce1:txt('francais/ce1-textes') };
  function fTexte(c, champ, faire){ return function(lv){ var tous = []; cNiveau(TEXTES[c].filter(function(t){ return t[champ]; }), lv).forEach(function(t){ (champ === 'q' || champ === 'i' || champ === 'r' || champ === 'v' ? t[champ] : [1]).forEach(function(x){ tous.push([t, x]); }); }); var p = pickFresh('texte' + c + champ + lv, tous); return faire(p[0], p[1], lv); }; }
  function fSurTexte(t, x){ return qChoisir(x[0], x[1], [x[2], x[3]], x[4], { texte:t.x }); }
  registerContenu({ id:'texteQuestions', matiere:'francais', theme:'lire', nom:'Petit texte, questions', cp:fTexte('cp', 'q', fSurTexte), ce1:fTexte('ce1', 'q', fSurTexte) });
  registerContenu({ id:'texteQui', matiere:'francais', theme:'lire', nom:'De qui parle-t-on ?', cp:fTexte('cp', 'r', fSurTexte), ce1:fTexte('ce1', 'r', fSurTexte) });
  registerContenu({ id:'texteDeviner', matiere:'francais', theme:'lire', nom:'Ce que le texte ne dit pas', cp:fTexte('cp', 'i', fSurTexte), ce1:fTexte('ce1', 'i', fSurTexte) });
  function fOrdreTexte(t){ return qOrdonner('Range du début à la fin.', t.o, 'On relit le texte : ' + t.o.join(' ') , { texte:t.x }); }
  registerContenu({ id:'texteOrdre', matiere:'francais', theme:'lire', nom:'L\'histoire dans l\'ordre', cp:fTexte('cp', 'o', fOrdreTexte), ce1:fTexte('ce1', 'o', fOrdreTexte) });
  registerContenu({ id:'texteVrai', matiere:'francais', theme:'lire', nom:'Vrai, faux, on ne sait pas', ce1:fTexte('ce1', 'v', fVraiFaux) });
  function fVraiFaux(t, x){ return qChoisir('« ' + x[0] + ' »', x[1], [], x[2], { choix:['Vrai', 'Faux', 'On ne sait pas'], texte:t.x }); }
  registerContenu({ id:'texteTitre', matiere:'francais', theme:'lire', nom:'Le bon titre, le bon résumé', ce1:fTexte('ce1', 't', fTitreResume) });
  function fTitreResume(t, x, lv){ return rnd() < [1, .5, 0][lv] ? qChoisir('Quel titre va avec ce texte ?', t.t, t.f, 'Le titre dit de quoi parle tout le texte.', { texte:t.x }) : qChoisir('Quel est le bon résumé ?', t.s[0], t.s.slice(1), 'Un résumé garde l\'essentiel de l\'histoire.', { texte:t.x }); };
  var F_DOCS = txt('francais/ce1-documents');
  registerContenu({ id:'documents', matiere:'francais', theme:'lire', nom:'Recettes, affiches, lettres', ce1:function(lv){ var l = []; cNiveau(F_DOCS, lv).forEach(function(d){ d.q.forEach(function(x){ l.push([d, x]); }); }); var p = pickFresh('docs' + lv, l); return fSurTexte({ x:p[0].x }, p[1]); } });

  // ---- Écrire ----
  registerContenu({ id:'copier', matiere:'francais', theme:'ecrire', nom:'Copier sans erreur',
    cp:function(lv){ var m = cUn('copierCP', txt('francais/cp/copier'), lv); return qEcrire('Recopie le mot : « ' + m + ' »', m, 'On écrit : ' + m + '.'); },
    ce1:function(lv){ var m = cUn('copierCE1', txt('francais/ce1/copier'), lv); return qEcrire('Recopie : « ' + m + ' »', m, 'On écrit : ' + m, { aide:'Pense à la majuscule et au point.' }); } });
  function fDictee(cle, l){ return function(lv){ var p = cUn(cle, l, lv).split('|'); return qChoisir('Écoute. Comment s\'écrit ce mot ?', p[0], p.slice(1, 3), p[3] || 'On écrit « ' + p[0] + ' ».', { entendu:p[0] }); }; }
  registerContenu({ id:'dicteeChoix', matiere:'francais', theme:'ecrire', nom:'Dictée à choix',
    cp:fDictee('dicteeCP', txt('francais/cp/dicteeChoix')),
    ce1:fDictee('dicteeCE1', txt('francais/ce1/dicteeChoix')) });
  function fMotDicte(cle, l){ return function(lv){ var m = cUn(cle, cListe(l), lv); return qEcrire('Écoute, puis écris le mot.', m, 'On écrit : ' + m + '.', { entendu:m }); }; }
  registerContenu({ id:'dicteeMots', matiere:'francais', theme:'ecrire', nom:'Dictée de mots', cp:fMotDicte('motsCP', 'papa|lune|ami|moto|robe|vélo|école|lapin|mouton|cheval|maison|bonjour'), ce1:fMotDicte('motsCE1', 'jardin|rouge|petit|oiseau|matin|blanc|quatre|arbre|fille|garçon|demain|toujours|travail|automne|longtemps|beaucoup') });
  registerContenu({ id:'dicteePhrases', matiere:'francais', theme:'ecrire', nom:'Dictée de phrases', ce1:function(lv){
    var m = cUn('phrasesCE1', txt('francais/ce1/dicteePhrases'), lv);
    return qEcrire('Écoute, puis écris la phrase.', m, 'On écrit : ' + m, { entendu:m, aide:'Pense à la majuscule et au point.' });
  } });
  // phrase avec une faute | mot faux | correction | pourquoi
  registerContenu({ id:'chercherErreur', matiere:'francais', theme:'ecrire', nom:'Chercher l\'erreur', ce1:(function(){ var l = txt('francais/ce1/chercherErreur');
    return function(lv){ var p = cUn('erreur', l, lv).split('|'), mots = p[0].replace(/\.$/, '').split(' '); return qToucher('Un mot est mal écrit. Touche-le.', mots, [p[1]], p[3], { texte:p[0], aide:'Il y a une seule faute.' }); }; })() });
  function fPonctue(cle, l){ return function(lv){ var p = cUn(cle, l, lv).split('|'); return qChoisir('Quel signe va le mieux à la fin ? « ' + p[0] + ' … »', p[1], [], p[2], { choix:['.', '?', '!'] }); }; }
  var F_PT = { '.':'La phrase raconte quelque chose : on met un point.', '?':'La phrase pose une question : on met un point d\'interrogation.', '!':'La phrase montre une émotion forte : on met un point d\'exclamation.' };
  function fSigne(l){ return l.map(function(t){ var s = t.slice(-1); return t.slice(0, -1).trim() + '|' + s + '|' + F_PT[s]; }); }
  registerContenu({ id:'ponctuation', matiere:'francais', theme:'ecrire', nom:'Remettre la ponctuation',
    cp:fPonctue('ponctueCP', fSigne(txt('francais/cp/ponctuation'))),
    ce1:fPonctue('ponctueCE1', fSigne(txt('francais/ce1/ponctuation'))) });
  function fDesordre(cle, l){ return function(lv){ var m = cUn(cle, cListe(l), lv), e = m.split(' '); return qOrdonner('Remets les mots dans l\'ordre pour faire une phrase.', e, 'La phrase : ' + m, { aide:'La phrase commence par une majuscule et finit par un point.' }); }; }
  registerContenu({ id:'fabriquerPhrase', matiere:'francais', theme:'ecrire', nom:'Fabriquer une phrase', cp:fDesordre('fabriquerCP', 'Le chat dort.|Papa lit un livre.|La poule mange.|Mon vélo est bleu.|Léa saute dans une flaque.|Le lapin mange une carotte.|Maman ouvre la porte.|Tom dessine une maison.|Ma sœur joue au ballon.|Le loup court après le lapin.'), ce1:fDesordre('fabriquerCE1', 'Les enfants jouent dans la cour.|Mon grand-père répare une chaise.|Le boulanger prépare des croissants.|Nous mangeons une glace au chocolat.|Mes amis ne viennent pas à la fête.|La petite fille cherche son doudou.|Le vent emporte le chapeau de Papi.|Les hirondelles reviennent au printemps.|Mon chien noir dort devant la cheminée.|Elle ne veut pas mettre son manteau.') });
  // mot à ajouter | phrase de départ | bonne phrase | fausse | fausse
  registerContenu({ id:'allongerPhrase', matiere:'francais', theme:'ecrire', nom:'Allonger une phrase', ce1:(function(){ var l = txt('francais/ce1/allongerPhrase');
    return function(lv){ var p = cUn('allonger', l, lv).split('|'); return qChoisir('Ajoute « ' + p[0] + ' » à la phrase : « ' + p[1] + ' »', p[2], p.slice(3), 'On dit : ' + p[2]); }; })() });

  /* ===================== CONTENU : LIRE ET ÉCRIRE AU CE2, AU CM1 ET AU CM2 (voir contenu.js ; les textes : src/contenu/francais/*-textes.txt) ===================== */
  TEXTES.ce2 = txt('francais/ce2-textes');
  TEXTES.cm1 = txt('francais/cm1-textes');
  TEXTES.cm2 = txt('francais/cm2-textes');
  ['texteQuestions|q', 'texteQui|r', 'texteDeviner|i', 'texteOrdre|o', 'texteVrai|v', 'texteTitre|t'].forEach(function(t){
    var p = t.split('|'), par = {};
    ['ce2', 'cm1', 'cm2'].forEach(function(c){ par[c] = fTexte(c, p[1], p[1] === 'o' ? fOrdreTexte : p[1] === 'v' ? fVraiFaux : p[1] === 't' ? fTitreResume : fSurTexte); });
    contenuPlus(p[0], par);
  });
  var F_DOCS2 = { ce2:txt('francais/ce2-documents'),
  cm1:txt('francais/cm1-documents'),
  cm2:txt('francais/cm2-documents') };
  contenuPlus('documents', { nom:'Affiches et notices', ce2:fDocs2('ce2'), cm1:fDocs2('cm1'), cm2:fDocs2('cm2') });
  function fDocs2(c){ return function(lv){ var l = []; cNiveau(F_DOCS2[c], lv).forEach(function(d){ d.q.forEach(function(x){ l.push([d, x]); }); }); var p = pickFresh('docs' + c + lv, l); return fSurTexte({ x:p[0].x }, p[1]); }; }
  // Ce que dit le texte entre les lignes : de petites phrases, sans texte long (se répond vite)
  registerContenu({ id:'indices', matiere:'francais', theme:'lire', nom:'Lire entre les lignes', ce2:cBanque('francais/ce2/indices'),
    cm1:cBanque('francais/cm1/indices'),
    cm2:cBanque('francais/cm2/indices') });

  // ---- Écrire ----
  contenuPlus('copier', { ce2:fCopie('ce2', "Le chevalier, fatigué, s'endort.|Quelle drôle d'idée !|As-tu vu l'étoile filante ?|Mes sœurs adorent les framboises.|Hier, il pleuvait, non, il neigeait.|Viens vite, petit frère !|L'éléphant arrose ses petits.|Aujourd'hui, il fait très beau.|Les hirondelles reviennent.|Où as-tu caché mes lunettes ?|Mamie prépare une tarte aux mûres.|Jusqu'où iras-tu, petit escargot ?"), cm1:fCopie('cm1', "L'hiver, les marmottes hibernent.|Le roi, furieux, quitta la salle.|Où allez-vous donc ?|Il faut s'en aller, maintenant.|Peut-être viendra-t-il demain.|Ces arbres-là sont centenaires.|Jadis, on écrivait à la plume.|N'oublie pas ton goûter, Léo !|Les deux sœurs se réconcilient.|C'était, paraît-il, un géant.") });
  function fCopie(c, l){ return function(lv){ var m = cUn('copier' + c, cListe(l), lv); return qEcrire('Recopie : « ' + m + ' »', m, 'On écrit : ' + m, { aide:'Pense aux accents et à la ponctuation.' }); }; }
  contenuPlus('dicteeChoix', { ce2:fDictee('dicteeCE2', txt('francais/ce2/dicteeChoix')),
    cm1:fDictee('dicteeCM1', txt('francais/cm1/dicteeChoix')),
    cm2:fDictee('dicteeCM2', txt('francais/cm2/dicteeChoix')) });
  contenuPlus('dicteeMots', { ce2:fMotDicte('motsCE2', 'maintenant|plusieurs|pendant|souvent|musique|histoire|montagne|campagne|semaine|printemps|nombreux|heureux|bientôt|autour|chemin|village'), cm1:fMotDicte('motsCM1', 'longtemps|quelquefois|aussitôt|tellement|lumière|château|fantôme|océan|chasseur|couronne|orage|bateau|courageux|immense|silence|aventure'), cm2:fMotDicte('motsCM2', 'davantage|désormais|cependant|accident|bibliothèque|température|électricité|atmosphère|mystérieux|rythme|professeur|automne|extraordinaire|équipage|horizon|paysage') });
  contenuPlus('dicteePhrases', { ce2:fPhraseDictee('ce2', "Les petits chats jouent avec une pelote.|Mes cousins habitent à la campagne.|Hier, nous avons visité un château.|Tu as de beaux cheveux.|Les feuilles jaunes tombent des arbres.|Elle va à la piscine avec son frère.|Ils ont oublié deux bonnets.|Demain, vous partirez en vacances.|Le boulanger vend des gâteaux.|Où sont tes chaussures ?"), cm1:fPhraseDictee('cm1', "Les deux chevaux galopaient dans la prairie.|Mes sœurs sont arrivées en retard.|Le soir, les étoiles brillaient.|Nous mangeons souvent des légumes.|Tes amis ont choisi un film.|Les maisons du village sont très anciennes.|Le bateau s'éloignait lentement du port.|Ils se sont perdus dans la forêt.|Les journaux annoncent de la neige.|On a rangé tous les jouets."), cm2:fPhraseDictee('cm2', "Les lettres qu'il a écrites sont magnifiques.|Nous étions partis avant le lever du soleil.|Quand elle entra, tout le monde se tut.|Ils ont traversé des régions désertes.|Les enfants, épuisés, s'endormirent aussitôt.|C'est leur maison, ils l'ont construite eux-mêmes.|Tous les tableaux ont été peints à la main.|Je voudrais que tu viennes avec nous.|Mes yeux brillaient de joie.|Nous n'oublions jamais nos premiers amis.") });
  function fPhraseDictee(c, l){ return function(lv){ var m = cUn('phrases' + c, cListe(l), lv); return qEcrire('Écoute, puis écris la phrase.', m, 'On écrit : ' + m, { entendu:m, aide:'Pense à la majuscule, aux accords et au point.' }); }; }
  function fErreur(c, l){ return function(lv){ var p = cUn('erreur' + c, l, lv).split('|'), mots = p[0].replace(/[.,!?]/g, '').trim().split(' '); return qToucher('Un mot est mal écrit. Touche-le.', mots, [p[1]], p[2], { texte:p[0], aide:'Il y a une seule faute.' }); }; }
  contenuPlus('chercherErreur', { ce2:fErreur('ce2', txt('francais/ce2/chercherErreur')),
    cm1:fErreur('cm1', txt('francais/cm1/chercherErreur')),
    cm2:fErreur('cm2', txt('francais/cm2/chercherErreur')) });
  // Une phrase sans ses signes : lequel va à la place du trou ?
  registerContenu({ id:'signesPhrase', matiere:'francais', theme:'ecrire', nom:'Virgule, deux-points…', ce2:fSigneTrou('ce2', txt('francais/ce2/signesPhrase'), [',', ':', '?']),
    cm1:fSigneTrou('cm1', txt('francais/cm1/signesPhrase'), [',', ':', ';']) });
  function fSigneTrou(c, l, s){ return function(lv){ var p = cUn('signe' + c, l, lv).split('|'); return qChoisir('Quel signe va à la place des points ? « ' + p[0] + ' »', p[1], [], p[2], { choix:s }); }; }
  contenuPlus('fabriquerPhrase', { ce2:fDesordre('fabriquerCE2', "Le petit chat noir dort sur le canapé.|Demain matin, nous irons au marché.|Mes cousins ont construit une cabane solide.|La maîtresse distribue les cahiers aux élèves.|Quand il pleut, Léa met ses bottes.|Le jardinier arrose les fleurs chaque soir.|Ma sœur ne mange jamais de champignons.|Un oiseau bleu chante dans le cerisier."), cm1:fDesordre('fabriquerCM1', "Pendant la nuit, le vent a cassé une branche.|Le vieux pêcheur répare ses filets sur le port.|Nous avons rangé la classe avant la récréation.|La voiture rouge de mon oncle ne démarre plus.|Dès qu'il fait beau, nous mangeons dehors.|Les spectateurs applaudissent longtemps la jeune chanteuse.") });
  // Dans quel ordre s'écrit un texte ? (phrases mélangées, avec les mots qui relient)
  registerContenu({ id:'organiserTexte', matiere:'francais', theme:'ecrire', nom:'Organiser un texte', ce2:fOrganise('ce2', txt('francais/ce2/organiserTexte')),
    cm1:fOrganise('cm1', txt('francais/cm1/organiserTexte')),
    cm2:fOrganise('cm2', txt('francais/cm2/organiserTexte')) });
  function fOrganise(c, l){ return function(lv){ var p = pickFresh('organise' + c, l).split('|'); return qOrdonner('Remets les phrases dans l\'ordre pour faire un texte.', p, 'Les petits mots aident : ' + p.map(function(x){ return x.split(/[ ,]/).slice(0, 2).join(' '); }).join('…, ') + '… Le début présente, la fin conclut.'); }; }
  // Éviter les répétitions
  registerContenu({ id:'repetitions', matiere:'francais', theme:'ecrire', nom:'Éviter les répétitions', noms:{ cm2:'Relier ses idées' }, ce2:cBanque('francais/ce2/repetitions'),
    cm1:cBanque('francais/cm1/repetitions'),
    cm2:cBanque('francais/cm2/repetitions') });
