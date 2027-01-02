  /* ===================== CONTENU : LA LANGUE AU CP ET AU CE1 (vocabulaire, grammaire, accords, conjugaison ; voir contenu.js) ===================== */
  // ---- Vocabulaire ----
  function fPaires(l){ return l.map(function(t){ return t.split('|'); }); }
  registerContenu({ id:'contraires', matiere:'francais', theme:'mots', nom:'Contraires',
    cp:cRelier('francais/cp/contraires', 4),
    ce1:cRelier('francais/ce1/contraires', 4) });
  registerContenu({ id:'synonymes', matiere:'francais', theme:'mots', nom:'Synonymes', ce1:cRelier('francais/ce1/synonymes', 4) });
  registerContenu({ id:'familles', matiere:'francais', theme:'mots', nom:'Familles de mots', ce1:(function(){ var l = txt('francais/ce1/familles');
    return function(lv){ var p = cUn('familles', l, lv).split('|'); return qChoisir('Quel mot n\'est PAS de la famille de « ' + p[0] + ' » ?', p[1], p.slice(2), cMaj(p.slice(2).join(', ')) + ' viennent de « ' + p[0] + ' ». « ' + cMaj(p[1]) + ' » lui ressemble, mais n\'a pas de rapport de sens.'); }; })() });
  registerContenu({ id:'prefixes', matiere:'francais', theme:'mots', nom:'Préfixes et suffixes',
    cp:cBanque('francais/cp/prefixes'),
    ce1:cBanque('francais/ce1/prefixes') });
  var F_RANGE = txt('francais/commun/motRange'),
    F_PROCHES = [['des mammifères', 'des poissons'], ['des oiseaux', 'des insectes'], ['des mammifères', 'des oiseaux'], ['des céréales', 'des épices'], ['des sentiments', 'des qualités'], ['des arbres', 'des fleurs'], ['des métiers', 'des sports'], ['des bijoux', 'des outils']];
  function fRange(debut, fin){ var noms = Object.keys(F_RANGE).slice(debut, fin); return function(lv){
    if(lv === 2 || rnd() < 0.5){ var d = cPlusieurs(noms, 2), c = {}; if((d.join() + ',').match(/animaux/) && /insectes|oiseaux/.test(d.join())) d = [noms[0], noms[1]]; if(fin > 16) d = pickFresh('rangeProches', F_PROCHES); d.forEach(function(x){ c[x] = cListe(F_RANGE[x]); }); return qTrier('Range chaque mot au bon endroit.', c, lv ? 6 : 4); }
    var n = pickFresh('range' + debut + lv, noms), m = cPlusieurs(cListe(F_RANGE[n]), 3); return qChoisir(cMaj(m.join(', ')) + ' : ce sont…', n, cPlusieurs(noms.filter(function(x){ return x !== n && !(n === 'des insectes' || n === 'des oiseaux' ? x === 'des animaux' : false); }), 2), cMaj(m.join(', ')) + ' sont ' + n + '.'); }; }
  registerContenu({ id:'motRange', matiere:'francais', theme:'mots', nom:'Le mot qui range les autres', cp:fRange(0, 8), ce1:fRange(6, 16) });
  registerContenu({ id:'sens', matiere:'francais', theme:'mots', nom:'Un mot, plusieurs sens', ce1:(function(){ var l = txt('francais/ce1/sens');
    return function(lv){ var p = cUn('sens', l, lv).split('|'); return qChoisir('« ' + p[1] + ' » Ici, « ' + p[0] + ' » veut dire…', p[2], p.slice(3), 'C\'est le reste de la phrase qui donne le sens : ici, ' + p[2] + '.'); }; })() });
  registerContenu({ id:'dictionnaire', matiere:'francais', theme:'mots', nom:'Chercher dans le dictionnaire', ce1:function(lv){
    var tous = alpha(MOTS.map(function(m){ return m.mot; })), k, l = tous.length;
    if(lv === 0){ k = randInt(1, l - 4); var t = [tous[k], tous[k + randInt(1, 2)]]; if(sansAccent(t[0]).charAt(0) === sansAccent(t[1]).charAt(0)) t[1] = tous.filter(function(m){ return sansAccent(m).charAt(0) > sansAccent(t[0]).charAt(0); })[0] || tous[0]; t = alpha(t); return qChoisir('Dans le dictionnaire, quel mot vient en premier ?', t[0], [t[1]], 'Dans l\'alphabet, ' + sansAccent(t[0]).charAt(0) + ' vient avant ' + sansAccent(t[1]).charAt(0) + '.'); }
    var large = lv === 1 ? 16 : 7; k = randInt(0, l - large - 1); var a = tous[k], b = tous[k + large], ok = tous[k + randInt(1, large - 1)], hors = cPlusieurs(tous.slice(0, k).concat(tous.slice(k + large + 1)), 3);
    return qChoisir('La page du dictionnaire va de « ' + a + ' » à « ' + b + ' ». Quel mot s\'y trouve ?', ok, hors, 'Dans l\'ordre alphabétique : ' + a + ', ' + ok + ', ' + b + '.');
  } });
  registerContenu({ id:'motsCroises', matiere:'francais', theme:'mots', nom:'Mots croisés', ce1:(function(){ var l = txt('francais/ce1/motsCroises');
    return function(lv){ var p = cUn('croises', l, lv).split('|'); return qEcrire(p[0] + ' (' + p[1].length + ' ' + (p[1].indexOf('-') > 0 ? 'cases' : 'lettres') + ', commence par ' + p[1].charAt(0) + ')', p[1], 'C\'était : ' + p[1] + '.'); }; })() });

  // ---- Grammaire ----
  // une phrase | pas une phrase | pas une phrase
  function fEstPhrase(cle, l){ return function(lv){ var p = cUn(cle, l, lv).split('|'); return qChoisir('Laquelle est une phrase ?', p[0], p.slice(1), '« ' + p[0] + ' » : on comprend tout. Une phrase a du sens, commence par une majuscule et finit par un point.'); }; }
  registerContenu({ id:'estPhrase', matiere:'francais', theme:'phrase', nom:'Phrase ou pas phrase ?',
    cp:fEstPhrase('estPhraseCP', txt('francais/cp/estPhrase')),
    ce1:fEstPhrase('estPhraseCE1', txt('francais/ce1/estPhrase')) });
  var F_TYPES = txt('francais/commun/typesPhrases');
  var F_NEG = txt('francais/ce1/typesPhrases');
  registerContenu({ id:'typesPhrases', matiere:'francais', theme:'phrase', nom:'Types de phrases',
    cp:function(lv){ return qTrier('Cette phrase raconte, ou pose une question ?', { 'elle raconte':F_TYPES.raconte, 'elle pose une question':F_TYPES.question }, lv === 0 ? 3 : 4, 'Une question finit par un point d\'interrogation.'); }, cpNiveaux:[0, 1],
    ce1:function(lv){ return lv === 1 ? qTrier('Phrase affirmative ou négative ?', F_NEG, 5, 'Une phrase négative contient « ne… pas », « ne… plus », « ne… jamais » « ne… rien » ou « personne ne ».') : fSansPoint(lv, qTrier('À quoi sert chaque phrase ?', { 'elle raconte':lv ? F_TYPES.raconte.map(fNu) : F_TYPES.raconte, 'elle pose une question':lv ? F_TYPES.question.map(fNu) : F_TYPES.question, 'elle donne un ordre ou un conseil':lv ? F_TYPES.ordre.map(fNu) : F_TYPES.ordre }, lv ? 6 : 4)); } });
  function fNu(t){ return t.replace(/ ?[.?!]$/, ''); }      // sans sa ponctuation
  function fSansPoint(lv, q){ return lv ? cPlus(q, { aide:'Le point final est caché : lis bien.' }) : q; }
  // phrase | verbe | infinitif | sujet | fausses réponses pour le sujet
  var F_VERBES = { cp:txt('francais/cp/trouverVerbe'),
    ce1:txt('francais/ce1/trouverVerbe') };
  function fMotsPhrase(t){ return t.replace(/[.,?!]/g, '').split(' '); }
  function fVerbe(c){ return function(lv){ var p = cUn('verbe' + c, F_VERBES[c], lv).split('|'); return qToucher('Touche le verbe.', fMotsPhrase(p[0]), [p[1]], '« ' + cMaj(p[1]) + ' », c\'est le verbe ' + p[2] + '. On peut dire : ' + (/^[aeéêiou]/.test(p[1]) ? 'n\'' : 'ne ') + p[1] + ' pas.', { texte:p[0], aide:'Le verbe dit ce qu\'on fait.' }); }; }
  registerContenu({ id:'trouverVerbe', matiere:'francais', theme:'phrase', nom:'Trouver le verbe', cp:fVerbe('cp'), ce1:fVerbe('ce1') });
  registerContenu({ id:'trouverSujet', matiere:'francais', theme:'phrase', nom:'Trouver le sujet', ce1:function(lv){ var p = cUn('sujet', F_VERBES.ce1, lv).split('|'); return qChoisir('Quel est le sujet du verbe « ' + p[1] + ' » ?', p[3], p.slice(4), 'On peut dire : ' + (/^(les|mes)/i.test(p[3]) ? 'ce sont ' : 'c\'est ') + (p[3] === 'Nous' ? 'nous' : p[3] === 'Tu' ? 'toi' : p[3].charAt(0).toLowerCase() === p[3].charAt(0) || /^(Léa|Papa)/.test(p[3]) ? p[3] : p[3].charAt(0).toLowerCase() + p[3].slice(1)) + ' qui… Le sujet est « ' + p[3] + ' ».', { texte:p[0] }); } });
  registerContenu({ id:'natureMots', matiere:'francais', theme:'phrase', nom:'Nature des mots',
    cp:function(lv){ return qTrier('Est-ce un nom ou un verbe ?', txt('francais/cp/natureMots'), lv + 4, 'Devant un nom, on peut dire « un » ou « une ».'); },
    ce1:function(lv){ var c = txt('francais/ce1/natureMots'); if(lv === 0) delete c['déterminant']; return qTrier('Range chaque mot dans sa famille.', c, lv ? 7 : 5, 'Le nom nomme, le verbe dit ce qu\'on fait, l\'adjectif dit comment c\'est' + (lv ? ', le déterminant se place devant le nom' : '') + '.'); } });
  registerContenu({ id:'pronom', matiere:'francais', theme:'phrase', nom:'Remplacer par un pronom', ce1:(function(){ var l = txt('francais/ce1/pronom');
    return function(lv){ var p = cUn('pronom', l, lv).split('|'); return qChoisir('« ' + p[0] + ' » Par quoi peut-on remplacer « ' + p[1] + ' » ?', p[2], p.slice(3), '« ' + p[0].replace(p[1], p[2]) + ' »'); }; })() });
  // phrase | bonne transformation | fausses
  function fTransforme(cle, l){ return function(lv){ var p = cUn(cle, l, lv).split('|'), neg = p[0] === 'n'; return qChoisir((neg ? 'Quelle phrase dit le contraire de : « ' : 'Quelle question peut-on faire avec : « ') + p[1] + ' » ?', p[2], p.slice(3), neg ? '« ne » (ou « n\' ») se place avant le verbe, et « pas » après : ' + p[2] : 'On pose la question ainsi : ' + p[2]); }; }
  registerContenu({ id:'direNon', matiere:'francais', theme:'phrase', nom:'Dire non, poser une question',
    cp:fTransforme('nonCP', txt('francais/cp/direNon')),
    ce1:fTransforme('nonCE1', txt('francais/ce1/direNon')) });

  // ---- Accords ----
  registerContenu({ id:'genre', matiere:'francais', theme:'accords', nom:'Masculin, féminin',
    cp:function(lv){ return qTrier('« Un » ou « une » ?', txt('francais/cp/genre'), lv + 4, 'On essaie dans sa tête : un… ou une…'); },
    ce1:(function(){ var l = txt('francais/ce1/genre');
      return function(lv){ var p = cUn('genreCE1', l, lv).split('|'); return qChoisir('Quel est le féminin de « ' + p[0] + ' » ?', p[1], p.slice(2), 'On dit et on écrit : ' + p[0] + ', ' + p[1] + '.'); }; })() });
  registerContenu({ id:'pluriel', matiere:'francais', theme:'accords', nom:'Singulier, pluriel',
    cp:function(lv){ var m = cUn('plurielCP', txt('francais/cp/pluriel'), lv); return qEcrire('Un' + (/^(fleur|table|maison|pomme|robe|poule|banane|tortue|plume|lune|bougie)$/.test(m) ? 'e ' : ' ') + m + ', des …', m + 's', 'Il y en a plusieurs : on ajoute un s. Des ' + m + 's.'); },
    ce1:(function(){ var l = txt('francais/ce1/pluriel');
      return function(lv){ var p = cUn('plurielCE1', l, lv).split('|'); return qEcrire(cMaj(p[0]) + ', des …', p[1], p[2] + ' Des ' + p[1] + '.'); }; })() });
  // adjectif : masculin, féminin
  var F_NOMS = [['chat','chats',0], ['ballon','ballons',0], ['pantalon','pantalons',0], ['livre','livres',0], ['fleur','fleurs',1], ['robe','robes',1], ['maison','maisons',1], ['voiture','voitures',1]], F_ADJ = [['noir','noire',1], ['vert','verte',1], ['bleu','bleue',1], ['petit','petite',0], ['grand','grande',0], ['joli','jolie',0]];
  function fAccord(lv, ce1){
    var n = pick(F_NOMS), a = pick(F_ADJ), pl = ce1 ? rnd() < [0.4, 0.6, 0.7][lv] : rnd() < 0.5, f = n[2], formes = [a[0], a[1], a[0] + 's', a[1] + 's'], ok = formes[f + (pl ? 2 : 0)];
    if(!ce1) formes = pl ? [ok, a[f]] : [ok, a[f] + 's'];
    var d = pl ? 'les' : f ? 'la' : 'le', nom = n[pl ? 1 : 0], ph = a[2] ? d + ' ' + nom + ' …' : d + ' … ' + nom;
    return qChoisir('Complète : ' + ph, ok, formes, '« ' + cMaj(nom) + ' » est ' + (f ? 'féminin' : 'masculin') + (pl ? ' pluriel' : ' singulier') + ' : ' + ph.replace('…', ok) + '.');
  }
  registerContenu({ id:'accordNom', matiere:'francais', theme:'accords', nom:'Accorder le groupe nominal', cp:function(lv){ return fAccord(lv, false); }, cpNiveaux:[1, 2], ce1:function(lv){ return fAccord(lv, true); } });

  // ---- Conjugaison : être, avoir et les verbes en -er (calculés) ----
  var F_ER = cListe('chanter|jouer|parler|danser|sauter|marcher|dessiner|regarder|écouter|aimer|donner|porter|manger|nager|ranger|lancer|commencer|avancer'), F_PERS = ['je', 'tu', 'il', 'nous', 'vous', 'ils'];
  var F_TERM = { 'présent':['e','es','e','ons','ez','ent'], imparfait:['ais','ais','ait','ions','iez','aient'], futur:['ai','as','a','ons','ez','ont'] };
  var F_AUX = { 'être':{ 'présent':cListe('suis|es|est|sommes|êtes|sont'), imparfait:cListe('étais|étais|était|étions|étiez|étaient'), futur:cListe('serai|seras|sera|serons|serez|seront') }, avoir:{ 'présent':cListe('ai|as|a|avons|avez|ont'), imparfait:cListe('avais|avais|avait|avions|aviez|avaient'), futur:cListe('aurai|auras|aura|aurons|aurez|auront') } };
  F_TERM['passé simple'] = ['ai','as','a','âmes','âtes','èrent'];
  Object.assign(F_AUX['être'], { 'passé simple':cListe('fus|fus|fut|fûmes|fûtes|furent'), pp:'été' }); Object.assign(F_AUX.avoir, { 'passé simple':cListe('eus|eus|eut|eûmes|eûtes|eurent'), pp:'eu' });
  // verbes irréguliers (CE2 et plus) : présent ; radical de l'imparfait ; du futur ; participe passé ; passé simple
  var F_IRR = {}; ['faire|fais,fais,fait,faisons,faites,font|fais|fer|fait|fis,fis,fit,fîmes,fîtes,firent', 'aller|vais,vas,va,allons,allez,vont|all|ir|allé|allai,allas,alla,allâmes,allâtes,allèrent', 'dire|dis,dis,dit,disons,dites,disent|dis|dir|dit|dis,dis,dit,dîmes,dîtes,dirent', 'venir|viens,viens,vient,venons,venez,viennent|ven|viendr|venu|vins,vins,vint,vînmes,vîntes,vinrent',
    'pouvoir|peux,peux,peut,pouvons,pouvez,peuvent|pouv|pourr|pu|pus,pus,put,pûmes,pûtes,purent', 'voir|vois,vois,voit,voyons,voyez,voient|voy|verr|vu|vis,vis,vit,vîmes,vîtes,virent', 'vouloir|veux,veux,veut,voulons,voulez,veulent|voul|voudr|voulu|voulus,voulus,voulut,voulûmes,voulûtes,voulurent', 'prendre|prends,prends,prend,prenons,prenez,prennent|pren|prendr|pris|pris,pris,prit,prîmes,prîtes,prirent',
    'partir|pars,pars,part,partons,partez,partent|part|partir|parti|partis,partis,partit,partîmes,partîtes,partirent'].forEach(function(t){ var p = t.split('|'); F_IRR[p[0]] = { 'présent':p[1].split(','), imp:p[2], fut:p[3], pp:p[4], 'passé simple':p[5].split(',') }; });
  // verbes en -er dont le radical change devant un e muet : j'appelle, il jettera, nous achetons
  var F_MUET = { appeler:'appell', rappeler:'rappell', jeter:'jett', acheter:'achèt', lever:'lèv', peser:'pès', nettoyer:'nettoi', essuyer:'essui', employer:'emploi' };
  var F_GROUPE2 = cListe('finir|choisir|grandir|réussir|remplir|obéir|rougir|bondir'), F_ETRE = ['aller', 'venir', 'partir', 'arriver', 'tomber', 'rester', 'entrer'];
  function deuxieme(v){ return /ir$/.test(v) && !F_IRR[v] && !F_AUX[v]; }
  function participe(v){ return (F_IRR[v] || F_AUX[v] || {}).pp || v.slice(0, -2) + (deuxieme(v) ? 'i' : 'é'); }
  // p : 0 à 5 (je, tu, il, nous, vous, ils). Avec l'auxiliaire être, le participe est au masculin : accorde() le change pour « elle(s) ».
  function conjugue(v, temps, p){
    if(temps === 'passé composé' || temps === 'plus-que-parfait') return F_AUX[F_ETRE.indexOf(v) === -1 ? 'avoir' : 'être'][temps === 'passé composé' ? 'présent' : 'imparfait'][p] + ' ' + participe(v) + (F_ETRE.indexOf(v) !== -1 && p > 2 ? 's' : '');
    if(F_AUX[v]) return F_AUX[v][temps][p];
    var t = (F_TERM[temps] || [])[p], i = F_IRR[v];
    if(i) return i[temps] ? i[temps][p] : temps === 'futur' ? i.fut + t : i.imp + t;
    if(deuxieme(v)) return temps === 'futur' ? v + t : v.slice(0, -2) + (temps === 'imparfait' ? 'iss' + t : temps === 'présent' ? ['is','is','it','issons','issez','issent'][p] : ['is','is','it','îmes','îtes','irent'][p]);
    if(F_MUET[v] && (temps === 'futur' || (temps === 'présent' && /^e/.test(t) && t !== 'ez'))) return F_MUET[v] + (temps === 'futur' ? 'er' : '') + t;
    var r = temps === 'futur' ? v : v.slice(0, -2);
    if(temps !== 'futur' && /^[aoâ]/.test(t)) r = r.replace(/g$/, 'ge').replace(/c$/, 'ç');
    return r + t;
  }
  function avecSujet(p, f){ var s = typeof p === 'number' ? F_PERS[p] : p; return s === 'je' && /^[aeéêiouh]/.test(f) ? 'j\'' + f : s + ' ' + f; }
  var F_QUAND = { 'présent':'au présent', imparfait:'à l\'imparfait', futur:'au futur', 'passé composé':'au passé composé', 'passé simple':'au passé simple', 'plus-que-parfait':'au plus-que-parfait' };
  function fVerbesDe(lv){ return lv === 0 ? F_ER.slice(0, 12) : lv === 1 ? F_ER.slice(0, 12).concat(['être', 'avoir', 'être', 'avoir']) : F_ER.slice(6).concat(['être', 'avoir']); }
  function fRegle(v, temps){
    if(temps === 'plus-que-parfait' || (temps === 'passé composé' && !/er$/.test(v)) || (temps === 'passé composé' && F_ETRE.indexOf(v) !== -1)) return 'On prend « ' + (F_ETRE.indexOf(v) === -1 ? 'avoir' : 'être') + ' » ' + (temps === 'passé composé' ? 'au présent' : 'à l\'imparfait') + ', puis le participe passé : ' + participe(v) + '.' + (F_ETRE.indexOf(v) === -1 ? '' : ' Avec être, il s\'accorde avec le sujet.');
    if(F_IRR[v]) return temps === 'imparfait' ? 'À l\'imparfait : ' + F_IRR[v].imp + '-, puis -ais, -ais, -ait, -ions, -iez, -aient.' : temps === 'futur' ? 'Au futur : ' + F_IRR[v].fut + '-, puis -ai, -as, -a, -ons, -ez, -ont.' : 'Le verbe ' + v + ' s\'apprend par cœur.';
    if(deuxieme(v)) return 'Verbe du 2e groupe, comme finir : ' + { 'présent':'-is, -is, -it, -issons, -issez, -issent', imparfait:'-issais, -issais, -issait, -issions, -issiez, -issaient', futur:'-irai, -iras, -ira, -irons, -irez, -iront', 'passé simple':'-is, -is, -it, -îmes, -îtes, -irent' }[temps] + '.';
    if(F_MUET[v] && temps !== 'imparfait' && temps !== 'passé simple') return 'Le verbe ' + v + ' change devant un e muet : ' + avecSujet(0, conjugue(v, 'présent', 0)) + ', mais nous ' + conjugue(v, 'présent', 3) + '.';
    return F_AUX[v] ? 'Le verbe ' + v + ' s\'apprend par cœur.' : temps === 'passé composé' ? 'On prend « avoir » au présent, puis le verbe en -é.' : 'Verbe en -er ' + F_QUAND[temps] + (temps === 'futur' ? ', on garde tout le verbe et on ajoute ' : ' : ') + F_TERM[temps].map(function(x){ return '-' + x; }).join(', ') + '.' + (temps === 'futur' ? '' : /ger$/.test(v) ? ' Devant a et o, on garde le e : ge.' : /cer$/.test(v) ? ' Devant a et o, le c prend une cédille.' : ''); }
  function fConjugue(temps, verbes, personnes){ return function(lv){
    var t = typeof temps === 'string' ? temps : pick(temps), v = pick(verbes(lv)), p = pick(personnes(lv)), ok = conjugue(v, t, p), j = avecSujet(p, ok);
    return qEcrire('Conjugue ' + F_QUAND[t] + ' : ' + (j.charAt(1) === '\'' ? 'j\'' : F_PERS[p]) + ' … (' + v + ')', ok, cMaj(j) + '. ' + fRegle(v, t));
  }; }
  function tous(){ return [0,1,2,3,4,5]; }
  registerContenu({ id:'presentEcrire', matiere:'francais', theme:'verbes', nom:'Présent', cp:fConjugue('présent', function(lv){ return lv === 0 ? ['être'] : lv === 1 ? ['avoir'] : ['être', 'avoir', 'chanter', 'jouer', 'parler']; }, function(lv){ return lv === 2 ? [0,1,2] : tous(); }), ce1:fConjugue('présent', fVerbesDe, tous) });
  registerContenu({ id:'imparfaitFutur', matiere:'francais', theme:'verbes', nom:'Imparfait et futur', ce1:fConjugue(['imparfait', 'futur'], fVerbesDe, tous) });
  registerContenu({ id:'passeCompose', matiere:'francais', theme:'verbes', nom:'Passé composé', ce1:fConjugue('passé composé', function(){ return F_ER; }, tous) });
  registerContenu({ id:'machineVerbes', matiere:'francais', theme:'verbes', nom:'Machine à conjuguer', ce1:function(lv){
    var v = pick(fVerbesDe(lv)), p = pick(tous()), T = ['présent', 'imparfait', 'futur'], d = pick(T), a = pick(T.filter(function(x){ return x !== d; })), ok = avecSujet(p, conjugue(v, a, p)), f = [], g = 0;
    while(f.length < 3 && g++ < 60){ var x = avecSujet(p, rnd() < 0.5 ? conjugue(v, pick(T), p) : conjugue(v, a, randInt(0, 5))); if(x !== ok && f.indexOf(x) === -1) f.push(x); }
    return qChoisir('Mets ' + F_QUAND[a] + ' : « ' + avecSujet(p, conjugue(v, d, p)) + ' »', ok, f, cMaj(ok) + '. ' + fRegle(v, a));
  } });
  registerContenu({ id:'infinitif', matiere:'francais', theme:'verbes', nom:'Infinitif et verbe conjugué', ce1:function(lv){
    var autres = lv === 0 ? [] : [['elle dort','dormir'], ['nous finissons','finir'], ['tu lis','lire'], ['ils font','faire'], ['je vais','aller'], ['vous dites','dire'], ['il prend','prendre'], ['je viens','venir']];
    var er = cPlusieurs(F_ER, lv === 2 ? 1 : lv ? 2 : 4).map(function(v){ var p = pick(tous()); return [avecSujet(p, conjugue(v, pick(['présent', 'imparfait', 'futur']), p)), v]; });
    return qRelier('Relie le verbe conjugué à son infinitif.', er.concat(cPlusieurs(autres, 4 - er.length)), 'L\'infinitif est le nom du verbe, celui du dictionnaire.');
  } });
  registerContenu({ id:'accordVerbe', matiere:'francais', theme:'accords', nom:'Accorder le verbe', ce1:function(lv){
    var S = [['Le chat', 2], ['Les oiseaux', 5], ['Léa', 2], ['Nous', 3], ['Tu', 1], ['Les enfants', 5], ['Mon frère', 2], ['Vous', 4], ['Tom et Léa', 5], ['Ma sœur et moi', 3], ['Toute la classe', 2], ['Les amis de Paul', 5]], s = cUn('sujets', S, lv), v = pick(F_ER.slice(0, 12)), ok = conjugue(v, 'présent', s[1]);
    return qChoisir('Complète : ' + s[0] + ' … (' + v + ', au présent)', ok, shuffle(tous().map(function(p){ return conjugue(v, 'présent', p); })), (s[0] === 'Nous' || s[0] === 'Tu' || s[0] === 'Vous' ? 'Avec « ' + s[0].toLowerCase() + ' »' : '« ' + s[0] + ' », c\'est comme « ' + { 2:'il » ou « elle', 3:'nous', 5:'ils » ou « elles' }[s[1]] + ' »') + ' : le verbe finit par -' + F_TERM['présent'][s[1]] + ', ' + ok + '.');
  } });
  registerContenu({ id:'homophones', matiere:'francais', theme:'accords', nom:'Homophones (a, à, et…)', ce1:(function(){
    var R = { a:'On peut dire « avait » : c\'est le verbe avoir, « a » sans accent.', 'à':'On ne peut pas dire « avait » : « à » avec un accent.', est:'On peut dire « était » : c\'est le verbe être, « est ».', et:'On peut dire « et puis » : « et ».', on:'On peut dire « il » : « on ».', ont:'On peut dire « avaient » : c\'est le verbe avoir, « ont ».', son:'On peut dire « mon » : « son ».', sont:'On peut dire « étaient » : c\'est le verbe être, « sont ».' };
    var l = txt('francais/ce1/homophones');
    return function(lv){ var p = cUn('homophones', l, lv).split('|'); return qChoisir('Complète : « ' + cMaj(p[0]) + ' »', p[1], [p[2]], R[p[1]]); }; })() });
  // Hier, aujourd'hui, demain
  var F_TEMPS = { cp:txt('francais/cp/quand'),
    ce1:txt('francais/ce1/quand') };
  registerContenu({ id:'quand', matiere:'francais', theme:'verbes', nom:'Avant, maintenant, plus tard', cp:function(lv){ return qTrier('Quand est-ce que cela se passe ?', F_TEMPS.cp, lv + 3, 'C\'est le verbe qui dit quand.'); }, ce1:function(lv){ return qTrier('Passé, présent ou futur ?', F_TEMPS.ce1, lv + 4, 'C\'est le verbe qui dit quand.'); } });

  /* ===================== CONTENU : LA LANGUE AU CE2, AU CM1 ET AU CM2 (voir contenu.js ; conjugaison calculée : plus haut) ===================== */
  function f2(id, theme, nom, par){ registerContenu(Object.assign({ id:id, matiere:'francais', theme:theme, nom:nom }, par)); }
  // « phrase à trou | bonne | fausses… # pourquoi » : le trou est « … »
  function fTrous(chemin, debut){ return cBanque(chemin, txt(chemin).map(function(t){ var i = t.indexOf('|'); return (debut || 'Complète : « ') + t.slice(0, i).trim() + ' » ' + t.slice(i); })); }
  // « phrase | mots à toucher (séparés par /) | pourquoi »
  function fToucheMots(cle, question, aide, l){ return function(lv){ var p = cUn(cle, l, lv).split('|'); return qToucher(question, fMotsPhrase(p[0]), p[1].split('/'), p[2], { texte:p[0], aide:aide }); }; }

  // ---- Vocabulaire ----
  contenuPlus('contraires', { ce2:cRelier('francais/ce2/contraires', 4) });
  contenuPlus('synonymes', { ce2:cRelier('francais/ce2/synonymes', 4),
    cm1:fSynonyme('cm1', txt('francais/cm1/synonymes')),
    cm2:fSynonyme('cm2', txt('francais/cm2/synonymes')) });
  function fSynonyme(c, l){ return function(lv){ var p = cUn('syno' + c, l, lv).split('|'); return qChoisir('« ' + p[0] + ' » Que veut dire « ' + p[1] + ' » ?', p[2], p.slice(3), 'Ici, « ' + p[1] + ' » et « ' + p[2] + ' » veulent dire à peu près la même chose.'); }; }
  contenuPlus('familles', { ce2:fFamille('ce2', txt('francais/ce2/familles')), cm1:fFamille('cm1', txt('francais/cm1/familles')) });
  function fFamille(c, l){ return function(lv){ var p = cUn('familles' + c, l, lv).split('|'); return qChoisir('Quel mot n\'est PAS de la famille de « ' + p[0] + ' » ?', p[1], p.slice(2), cMaj(p.slice(2).join(', ')) + ' sont de la famille de « ' + p[0] + ' ». « ' + cMaj(p[1]) + ' » lui ressemble seulement.'); }; }
  contenuPlus('prefixes', { ce2:cBanque('francais/ce2/prefixes'),
    cm1:cBanque('francais/cm1/prefixes'),
    cm2:cBanque('francais/cm2/prefixes') });
  contenuPlus('sens', { ce2:fSens('ce2', txt('francais/ce2/sens')),
    cm1:fSens('cm1', txt('francais/cm1/sens')),
    cm2:fSens('cm2', txt('francais/cm2/sens')) });
  function fSens(c, l){ return function(lv){ var p = cUn('sens' + c, l, lv).split('|'); return qChoisir('« ' + p[1] + ' » Ici, « ' + p[0] + ' » veut dire…', p[2], p.slice(3), 'C\'est le reste de la phrase qui donne le sens : ici, ' + p[2] + '.'); }; }
  contenuPlus('motRange', { ce2:fRange(8, Object.keys(F_RANGE).length), ce2Niveaux:[1, 2] });
  contenuPlus('dictionnaire', { ce2:function(lv){ var t = quizTypeById('dictionnaire', 'francais-ce1').generate(lv ? 2 : 1).contenu; return t; }, cm1:cBanque('francais/cm1/dictionnaire') });
  contenuPlus('motsCroises', { ce2:fCroise('ce2', txt('francais/ce2/motsCroises')), cm1:fCroise('cm1', txt('francais/cm1/motsCroises')), cm2:fCroise('cm2', txt('francais/cm2/motsCroises')) });
  function fCroise(c, l){ return function(lv){ var p = cUn('croises' + c, l, lv).split('|'); return qEcrire(p[0] + ' (' + p[1].length + ' lettres, commence par ' + p[1].charAt(0) + ')', p[1], 'C\'était : ' + p[1] + '.'); }; }
  f2('expressions', 'mots', 'Drôles d\'expressions', { ce2:cBanque('francais/ce2/expressions'),
    cm1:cBanque('francais/cm1/expressions'),
    cm2:cBanque('francais/cm2/expressions') });
  f2('sensFigure', 'mots', 'Sens propre, sens figuré', { cm1:fPropre('cm1', txt('francais/cm1/sensFigure'), txt('francais/cm1/sensFigure-2')), cm2:fPropre('cm2', txt('francais/cm2/sensFigure'), txt('francais/cm2/sensFigure-2')) });
  function fPropre(c, a, b){ return function(lv){ return qTrier('Sens propre ou sens figuré ?', { 'sens propre':a, 'sens figuré':b }, lv + 3, 'Au sens propre, cela arrive pour de vrai. Au sens figuré, c\'est une image.'); }; }
  f2('registres', 'mots', 'Façons de parler', { cm1:fRegistre('cm1', txt('francais/cm1/registres'), 2), cm2:fRegistre('cm2', txt('francais/cm2/registres'), 3) });
  function fRegistre(c, l, n){ return function(lv){ var p = pickFresh('registre' + c, l).split('|'); if(n === 2) return qChoisir('Lequel est du langage familier ?', p[1], [p[0]], '« ' + cMaj(p[1]) + ' » se dit entre amis. Dans une rédaction, on écrit « ' + p[0] + ' ».'); return qRelier('Relie chaque mot à sa façon de parler.', [[p[1], 'familier'], [p[0], 'courant'], [p[2], 'soutenu']], 'Familier : entre amis. Courant : tous les jours. Soutenu : dans les beaux textes.'); }; }

  // ---- Grammaire ----
  var F_NAT = txt('francais/commun/natureMots');
  function fNature(c){ return function(lv){ var k = c[lv], o = {}; k.forEach(function(n){ o[n] = F_NAT[n]; }); return qTrier('Range chaque mot selon sa nature.', o, 6, { adverbe:'Un adverbe est invariable : il dit comment, quand ou combien.', 'préposition':'Une préposition est invariable et relie deux mots.', pronom:'Un pronom remplace un nom.', 'déterminant':'Le déterminant se place devant le nom.', adjectif:'L\'adjectif dit comment est le nom.' }[k[k.length - 1]]); }; }
  contenuPlus('natureMots', { ce2:fNature([['nom', 'verbe', 'adjectif'], ['nom', 'adjectif', 'déterminant'], ['nom', 'verbe', 'pronom']]), cm1:fNature([['nom', 'verbe', 'adjectif'], ['verbe', 'adjectif', 'adverbe'], ['déterminant', 'pronom', 'adverbe']]), cm2:fNature([['adjectif', 'pronom', 'adverbe'], ['adverbe', 'pronom', 'préposition'], ['adverbe', 'conjonction', 'préposition']]) });
  contenuPlus('trouverVerbe', { ce2:fVerbeTouche('ce2', txt('francais/ce2/trouverVerbe')), cm1:fVerbeTouche('cm1', txt('francais/cm1/trouverVerbe')) });
  function fVerbeTouche(c, l){ return function(lv){ var p = cUn('verbe' + c, l, lv).split('|'); return qToucher('Touche le verbe conjugué.', fMotsPhrase(p[0]).filter(Boolean), [p[1]], 'C\'est le verbe ' + p[2] + '. C\'est lui qui change quand on change de temps.', { texte:p[0], aide:'Change le temps de la phrase : le mot qui change est le verbe.' }); }; }
  contenuPlus('trouverSujet', { ce2:fSujet('ce2', txt('francais/ce2/trouverSujet')),
    cm1:fSujet('cm1', txt('francais/cm1/trouverSujet')),
    cm2:fSujet('cm2', txt('francais/cm2/trouverSujet')) });
  function fSujet(c, l){ return function(lv){ var p = cUn('sujet' + c, l, lv).split('|'); return qChoisir('« ' + p[0] + ' » Quel est le sujet du verbe « ' + p[1] + ' » ?', p[2], p.slice(3).filter(function(x){ return x !== p[1]; }), 'On peut dire : ' + (/^(les|des|d'|tous|ils|La pluie et)/i.test(p[2]) ? 'ce sont ' : 'c\'est ') + minus(p[2]) + ' qui… C\'est le sujet.'); }; }
  // « Les élèves » → « les élèves », mais « Papa » et les prénoms gardent leur majuscule
  function minus(t){ return /^(Papa|Maman|Léa|Tom|Nina|Hugo)/.test(t) ? t : t.charAt(0).toLowerCase() + t.slice(1); }
  var F_TYPES2 = txt('francais/commun/typesPhrases-cm'), F_FORMES = txt('francais/commun/formesPhrases-cm');
  // k : 0 au CM1, 1 au CM2 (chacun sa moitié du stock)
  function fTypes2(k){ return function(lv){ var o = lv === 1 ? F_FORMES : F_TYPES2, c = {}; Object.keys(o).forEach(function(n){ var m = Math.ceil(o[n].length/2); c[n] = o[n].slice(k*m, (k + 1)*m).map(lv === 2 ? fNu : function(t){ return t; }); });
    return lv === 1 ? qTrier('Quelle est la forme de chaque phrase ?', c, 4, 'Négative : ne… pas, plus, jamais, rien. Exclamative : elle montre une émotion.') : fSansPoint(lv, qTrier('Quel est le type de chaque phrase ?', c, lv ? 6 : 4, 'Déclarative : elle raconte. Interrogative : elle demande. Impérative : elle donne un ordre ou un conseil.')); }; }
  var F_TYPES_CE2 = txt('francais/ce2/typesPhrases');
  contenuPlus('typesPhrases', { ce2:function(lv){ return lv === 1 ? qTrier('Quelle est la forme de chaque phrase ?', F_FORMES_CE2, 5, 'Une phrase négative contient « ne… pas », « ne… plus », « ne… jamais », « ne… rien » ou « personne ne ».') : fSansPoint(lv, qTrier('À quoi sert chaque phrase ?', { 'elle raconte':lv ? F_TYPES_CE2.raconte.map(fNu) : F_TYPES_CE2.raconte, 'elle pose une question':lv ? F_TYPES_CE2.question.map(fNu) : F_TYPES_CE2.question, 'elle donne un ordre ou un conseil':lv ? F_TYPES_CE2.ordre.map(fNu) : F_TYPES_CE2.ordre }, 6)); }, cm1:fTypes2(0), cm2:fTypes2(1) });
  var F_FORMES_CE2 = txt('francais/ce2/formesPhrases');
  contenuPlus('direNon', { nom:'Transformer une phrase', ce2:fTransforme('nonCE2', txt('francais/ce2/direNon')) });
  contenuPlus('pronom', { ce2:fPronomTrou('ce2', txt('francais/ce2/pronom')),
    cm1:fPronomTrou('cm1', txt('francais/cm1/pronom')) });
  function fPronomTrou(c, l){ return function(lv){ var p = cUn('pronom' + c, l, lv).split('|'); return qChoisir('Quel pronom va ici ? « ' + p[0] + ' »', p[1], [p[2], p[3]], p[4]); }; }
  f2('determinants', 'phrase', 'Les déterminants', { ce2:fTrous('francais/ce2/determinants'),
    cm1:cBanque('francais/cm1/determinants') });
  f2('groupeNominal', 'phrase', 'Le groupe nominal', { ce2:fToucheMots('gnCE2', 'Touche les adjectifs.', 'Un adjectif dit comment est le nom.', txt('francais/ce2/groupeNominal')),
    cm1:cBanque('francais/cm1/groupeNominal'),
    cm2:cBanque('francais/cm2/groupeNominal') });
  function fFonction(c, l, choix){ return function(lv){ var p = cUn('fonction' + c, l, lv).split('|'); return qChoisir('« ' + p[0] + ' » ' + (c === 'ce2' ? 'À quelle question répond' : c === 'cm2' ? 'Ce complément dit quoi :' : 'Quelle est la fonction de') + ' « ' + p[1] + ' » ?', p[2], [], p[3], { choix:choix }); }; }
  f2('complements', 'phrase', 'Les compléments', { ce2:fFonction('ce2', txt('francais/ce2/complements'), ['quand ?', 'où ?', 'comment ?']),
    cm1:fFonction('cm1', txt('francais/cm1/complements'), ['COD', 'COI', 'complément circonstanciel']),
    cm2:fFonction('cm2', txt('francais/cm2/complements'), ['temps', 'lieu', 'cause']) });
  f2('attribut', 'phrase', 'Attribut ou COD ?', { cm2:fFonction('attribut', txt('francais/cm2/attribut'), ['attribut du sujet', 'COD']) });
  f2('phraseComplexe', 'phrase', 'Simple ou complexe ?', { cm2:function(lv){ return qTrier('Phrase simple ou phrase complexe ?', txt('francais/cm2/phraseComplexe'), lv + 3, 'Compte les verbes conjugués : un seul, c\'est une phrase simple ; plusieurs, une phrase complexe.'); } });
  f2('motsLiaison', 'phrase', 'Les mots qui relient', { ce2:fTrous('francais/ce2/motsLiaison'),
    cm1:fTrous('francais/cm1/motsLiaison'),
    cm2:cBanque('francais/cm2/motsLiaison') });

  // ---- Accords ----
  contenuPlus('genre', { ce2:fGenre2('ce2', txt('francais/ce2/genre')) });
  function fGenre2(c, l){ return function(lv){ var p = cUn('genre' + c, l, lv).split('|'); return qChoisir('Quel est le féminin de « ' + p[0] + ' » ?', p[1], p.slice(2), 'On dit et on écrit : ' + p[0] + ', ' + p[1] + '.'); }; }
  contenuPlus('pluriel', { ce2:fPluriel('ce2', txt('francais/ce2/pluriel')),
    cm1:fPluriel('cm1', txt('francais/cm1/pluriel')),
    cm2:fPluriel('cm2', txt('francais/cm2/pluriel')) });
  function fPluriel(c, l){ return function(lv){ var p = cUn('pluriel' + c, l, lv).split('|'); return qEcrire(cMaj(p[0]) + ', des …', p[1], p[2] + ' Des ' + p[1] + '.'); }; }
  // adjectifs qui changent plus que d'un e ou d'un s : [masculin, féminin, masculin pluriel, féminin pluriel]
  // et un nom qui lui va pour chacune des quatre formes
  var F_ADJ2 = txt('francais/commun/accordNom').map(function(t){ return t.split('|'); });
  function fAccord2(de, a){ return function(lv){
    var a8 = pick(F_ADJ2.slice(de, a)), x = a8.slice(0, 4), i = randInt(0, 3), n = [a8[4 + i], i], nom = n[0].split(' ')[1], ok = x[i], g = [['masculin singulier','un'], ['féminin singulier','une'], ['masculin pluriel','des'], ['féminin pluriel','des']][n[1]][0];
    if(lv === 2) return qEcrire('Accorde l\'adjectif « ' + x[0] + ' » : ' + n[0] + ' (' + x[0] + ')', ok, '« ' + cMaj(nom) + ' » est ' + g + ' : on écrit « ' + ok + ' ».', { aide:'Écris seulement l\'adjectif.' });
    return qChoisir('Comment s\'écrit « ' + x[0] + ' » avec « ' + n[0] + ' » ?', ok, shuffle(unique(x)), '« ' + cMaj(nom) + ' » est ' + g + ' : on écrit « ' + ok + ' ».');
  }; }
  contenuPlus('accordNom', { ce2:fAccord2(0, 8), cm1:fAccord2(4, 14), cm2:fAccord2(9, 18), cm2Niveaux:[1, 2] });
  function fAccordVerbe(c, S, temps, verbes){ return function(lv){
    var s = cUn('accordV' + c, S, lv), v = pick(verbes), t = pick(temps), ok = conjugue(v, t, s[1]);
    return qChoisir('Complète : ' + s[0] + ' … (' + v + '), ' + F_QUAND[t], ok, shuffle(tous().map(function(p){ return conjugue(v, t, p); })), s[2] + ' On écrit « ' + ok + ' ».');
  }; }
  contenuPlus('accordVerbe', { ce2:fAccordVerbe('ce2', [['Les enfants', 5, '« Les enfants », ce sont eux : ils.'], ['Mon père et ma mère', 5, 'Deux personnes : ils.'], ['Toi et ton frère', 4, '« Toi et ton frère » : vous.'], ['La maîtresse', 2, '« La maîtresse » : elle.'], ['Mes cousins et moi', 3, '« Mes cousins et moi » : nous.'], ['Tout le monde', 2, '« Tout le monde » est au singulier : il.'], ['Le chien des voisins', 2, 'C\'est le chien, pas les voisins : il.'], ['Les amis de ma sœur', 5, 'Ce sont les amis : ils.']], ['présent', 'imparfait', 'futur'], ['jouer', 'chanter', 'finir', 'faire', 'prendre', 'venir']),
    cm1:fAccordVerbe('cm1', [['La troupe de danseurs', 2, 'C\'est la troupe : elle.'], ['Les portes du château', 5, 'Ce sont les portes : elles.'], ['Dans le pré, les chevaux', 5, 'Ce sont les chevaux : ils.'], ['Chacun', 2, '« Chacun » est au singulier : il.'], ['Paul, avec ses amis,', 2, 'Le sujet est « Paul » : il.'], ['Ton frère et toi', 4, '« Ton frère et toi » : vous.'], ['Le groupe de touristes', 2, 'C\'est le groupe : il.'], ['La neige et le vent', 5, 'Deux choses : ils.']], ['présent', 'imparfait', 'futur'], ['avancer', 'finir', 'faire', 'venir', 'pouvoir', 'partir']),
    cm2:fAccordVerbe('cm2', [['Personne ne', 2, '« Personne » est au singulier : il.'], ['Les élèves que je connais', 5, 'Ce sont les élèves : ils.'], ['L\'équipe des rouges', 2, 'C\'est l\'équipe : elle.'], ['Beaucoup de gens', 5, '« Beaucoup de gens » : ils.'], ['Le chant des oiseaux', 2, 'C\'est le chant : il.'], ['C\'est toi qui', 1, '« qui » remplace « toi » : tu.'], ['C\'est nous qui', 3, '« qui » remplace « nous ».'], ['La plupart des invités', 5, '« La plupart des invités » : ils.']], ['présent', 'futur'], ['venir', 'pouvoir', 'faire', 'finir', 'partir', 'prendre']) });
  contenuPlus('homophones', { ce2:fTrous('francais/ce2/homophones'),
    cm1:fTrous('francais/cm1/homophones'),
    cm2:fTrous('francais/cm2/homophones') });
  f2('erOuE', 'accords', '-er, -é ou -ez ?', { ce2:fErE(1), cm1:fErE(2), cm2:fErE(3) });
  function fErE(k){ return function(lv){
    var x = pick(txt('francais/commun/erOuE')), v = x.split(' ')[0], r = v.slice(0, -2), s = x.slice(v.length);
    var t = pickFresh('ere' + k, [['Il faut …', 'er', '« il faut vendre » : infinitif en -er'], ['J\'ai …', 'é', '« j\'ai vendu » : participe passé en -é'], ['Vous …', 'ez', 'Avec « vous » : -ez'], ['Elle va …', 'er', '« elle va vendre » : infinitif en -er'], ['Tu dois …', 'er', '« tu dois vendre » : infinitif en -er'], ['Hier, il a …', 'é', '« il a vendu » : participe passé en -é'], ['Le matin, vous …', 'ez', 'Avec « vous » : -ez']].concat(k > 1 ? [['Il est venu pour …', 'er', 'Après « pour » : infinitif en -er'], ['Nous avons …', 'é', '« nous avons vendu » : -é'], ['Ils commencent à …', 'er', 'Après « à » : infinitif en -er'], ['Pourquoi avez-vous …', 'é', '« avez-vous vendu » : -é'], ['Est-ce que vous …', 'ez', 'Avec « vous » : -ez']] : []).concat(k > 2 ? [['Il est parti après avoir …', 'é', '« après avoir vendu » : -é'], ['Demain, vous allez …', 'er', '« vous allez vendre » : -er'], ['Je vous ai vu …', 'er', '« vu vendre » : -er'], ['Vous avez encore …', 'é', '« vous avez encore vendu » : -é'], ['Il vous demande de …', 'er', 'Après « de » : infinitif en -er']] : []));
    var p = t[0] + s + (/^(Pourquoi|Est-ce)/.test(t[0]) ? ' ?' : '.');
    return qChoisir('Complète : « ' + p + ' » (' + v + ')', r + t[1], [r + 'er', r + 'é', r + 'ez'], (t[2].charAt(0) === '«' ? 'On peut dire ' : '') + t[2] + '. ' + p.replace('…', r + t[1]));
  }; }
  var F_SUJ_ETRE = [['Il', ''], ['Elle', 'e'], ['Ils', 's'], ['Elles', 'es'], ['Ma sœur', 'e'], ['Mes cousins', 's'], ['Les filles', 'es'], ['Mon frère', ''], ['La voisine', 'e'], ['Les invités', 's'], ['Mes amies', 'es'], ['Le train', ''], ['Papa et Maman', 's'], ['Ma grand-mère', 'e'], ['Les lettres', 'es'], ['Léa et Nina', 'es'], ['Tom et Léa', 's']];
  f2('participeAccord', 'accords', 'Accorder le participe', { ce2:fPartEtre(0, 8), cm1:fPartEtre(2, 17), cm2:function(lv){
    if(lv === 0 || rnd() < 0.3) return fPartEtre(4, 17)(lv);
    var n = pick([['les pommes', 'es', 'que j\'ai …'], ['la lettre', 'e', 'que tu as …'], ['les livres', 's', 'qu\'il a …'], ['le gâteau', '', 'que nous avons …'], ['les fleurs', 'es', 'qu\'elle a …']]), v = pick(['manger', 'donner', 'regarder', 'acheter', 'trouver', 'oublier', 'choisir', 'voir']), b = participe(v), avant = rnd() < 0.65;
    if(v === 'manger' && !/pommes|gâteau/.test(n[0])) v = 'trouver', b = 'trouvé';
    return avant ? qChoisir('Complète : ' + n[0] + ' ' + n[2] + ' (' + v + ')', b + n[1], [b, b + 'e', b + 's', b + 'es'], 'Le COD « ' + n[0] + ' » est placé avant le verbe : on accorde. ' + cMaj(n[0]) + ' ' + n[2].replace('…', b + n[1]) + '.') : qChoisir('Complète : elle a … ' + n[0] + ' (' + v + ')', b, [b + 'e', b + 's', b + 'es'], 'Avec avoir, le COD « ' + n[0] + ' » est placé après : on n\'accorde pas.');
  } });
  function fPartEtre(de, a){ return function(lv){ var s = pick(F_SUJ_ETRE.slice(de, a)), v = pick(['arriver', 'tomber', 'partir', 'venir', 'entrer', 'rester']), b = participe(v), pl = /^(s|es)$/.test(s[1]); return qChoisir('Complète : « ' + s[0] + ' ' + (pl ? 'sont' : 'est') + ' … » (' + v + ')', b + s[1], [b, b + 'e', b + 's', b + 'es'], 'Avec être, le participe s\'accorde avec le sujet : ' + minus(s[0]) + ' ' + (pl ? 'sont' : 'est') + ' ' + b + s[1] + '.'); }; }

  // ---- Conjugaison ----
  var V_CE2 = [cListe('jouer|manger|lancer|être|avoir'), cListe('faire|aller|dire|venir|être|avoir|nager'), cListe('pouvoir|voir|vouloir|prendre|faire|venir|dire|aller')],
    V_CM1 = [cListe('finir|choisir|grandir|faire|dire|être|avoir'), cListe('réussir|remplir|aller|venir|pouvoir|voir|placer|plonger'), cListe('vouloir|prendre|appeler|jeter|acheter|nettoyer|partir|obéir')],
    V_CM2 = [cListe('finir|aller|faire|prendre|être|avoir|placer'), cListe('pouvoir|vouloir|venir|dire|voir|appeler|nettoyer|obéir'), cListe('acheter|jeter|essuyer|partir|rougir|employer|lever|prendre')];
  // avec l'auxiliaire être : il, elle, ils, elles seulement (le participe s'accorde, et « je » peut être une fille ou un garçon)
  function fSujetPour(v, temps, lv){
    var p = temps === 'passé simple' ? pick([2, 5]) : pick(tous());
    if(!/composé|plus-que/.test(temps) || F_ETRE.indexOf(v) === -1) return { s:F_PERS[p], ok:conjugue(v, temps, p), p:p };
    p = pick([2, 5]); var f = rnd() < 0.5, c = conjugue(v, temps, 2), b = F_AUX['être'][temps === 'passé composé' ? 'présent' : 'imparfait'][p] + ' ' + participe(v);
    return { s:p === 2 ? f ? 'elle' : 'il' : f ? 'elles' : 'ils', ok:b + (f ? 'e' : '') + (p === 5 ? 's' : ''), p:p };
  }
  function fConj(temps, V){ return function(lv){ var t = typeof temps === 'string' ? temps : pick(temps), v = pick(V[lv]), x = fSujetPour(v, t, lv), j = avecSujet(x.s, x.ok); return qEcrire('Conjugue ' + F_QUAND[t] + ' : ' + (j.charAt(1) === '\'' ? 'j\'' : x.s) + ' … (' + v + ')', x.ok, cMaj(j) + '. ' + fRegle(v, t)); }; }
  contenuPlus('presentEcrire', { ce2:fConj('présent', V_CE2), cm1:fConj('présent', V_CM1), cm2:fConj('présent', V_CM2) });
  contenuPlus('imparfaitFutur', { ce2:fConj(['imparfait', 'futur'], V_CE2), cm1:fConj(['imparfait', 'futur'], V_CM1), cm2:fConj(['imparfait', 'futur'], V_CM2) });
  contenuPlus('passeCompose', { ce2:fConj('passé composé', [cListe('jouer|manger|chanter|parler'), cListe('faire|dire|voir|avoir|prendre'), cListe('aller|venir|pouvoir|vouloir|arriver')]), cm1:fConj('passé composé', [cListe('finir|choisir|faire|dire'), cListe('aller|venir|réussir|prendre|être'), cListe('partir|tomber|vouloir|obéir|voir')]), cm2:fConj('passé composé', [cListe('prendre|finir|voir|faire'), cListe('partir|arriver|pouvoir|avoir'), cListe('entrer|rester|vouloir|venir|remplir')]) });
  f2('passeSimple', 'verbes', 'Passé simple', { cm1:fConj('passé simple', [cListe('chanter|parler|regarder'), cListe('marcher|finir|être|avoir'), cListe('manger|faire|dire|choisir')]), cm1Niveaux:[0, 1], cm2:fConj('passé simple', [cListe('chanter|marcher|finir|être|avoir'), cListe('faire|dire|prendre|venir|voir|bondir'), cListe('vouloir|pouvoir|aller|partir|placer|nager')]) });
  f2('plusQueParfait', 'verbes', 'Plus-que-parfait', { cm2:fConj('plus-que-parfait', [cListe('jouer|manger|finir'), cListe('faire|prendre|voir|dire'), cListe('partir|venir|arriver|pouvoir')]) });
  // impératif : verbe | tu | nous | vous
  var F_IMP = ['chanter|chante|chantons|chantez', 'jouer|joue|jouons|jouez', 'finir|finis|finissons|finissez', 'faire|fais|faisons|faites', 'venir|viens|venons|venez', 'écouter|écoute|écoutons|écoutez', 'ranger|range|rangeons|rangez', 'aller|va|allons|allez', 'choisir|choisis|choisissons|choisissez', 'prendre|prends|prenons|prenez', 'dire|dis|disons|dites', 'partir|pars|partons|partez', 'écrire|écris|écrivons|écrivez', 'lire|lis|lisons|lisez', 'mettre|mets|mettons|mettez', 'obéir|obéis|obéissons|obéissez', 'être|sois|soyons|soyez', 'avoir|aie|ayons|ayez', 'savoir|sache|sachons|sachez', 'tenir|tiens|tenons|tenez', 'ouvrir|ouvre|ouvrons|ouvrez', 'courir|cours|courons|courez', 'boire|bois|buvons|buvez'];
  f2('imperatif', 'verbes', 'Impératif', { ce2:fImperatif(0, 9), cm1:fImperatif(6, 17), cm2:fImperatif(13, 23) });
  function fImperatif(de, a){ return function(lv){ var p = cUn('imperatif' + de + a, F_IMP.slice(de, a), lv).split('|'), i = randInt(1, 3), er = /er$/.test(p[0]) && i === 1; return qEcrire('Donne un ordre ' + ['', 'à un ami (tu)', 'à toi et tes amis (nous)', 'à plusieurs personnes (vous)'][i] + ' avec « ' + p[0] + ' » : … !', p[i], 'À l\'impératif, il n\'y a pas de sujet : « ' + cMaj(p[i]) + ' ! »' + (er ? ' Avec un verbe en -er, pas de s.' : '')); }; }
  function fMachine(T, V){ return function(lv){
    var v = pick(V[lv].filter(function(x){ return F_ETRE.indexOf(x) === -1; })), p = pick(T.indexOf('passé simple') === -1 ? tous() : [2, 5]), d = pick(T), a = pick(T.filter(function(x){ return x !== d; })), ok = avecSujet(p, conjugue(v, a, p)), de = avecSujet(p, conjugue(v, d, p)), f = [], g = 0;
    if(ok === de){ d = 'imparfait'; a = 'futur'; ok = avecSujet(p, conjugue(v, a, p)); de = avecSujet(p, conjugue(v, d, p)); }      // « il finit » : présent et passé simple
    while(f.length < 3 && g++ < 90){ var x = avecSujet(p, rnd() < 0.5 ? conjugue(v, pick(T), p) : conjugue(v, a, randInt(0, 5))); if(x !== ok && f.indexOf(x) === -1) f.push(x); }
    return qChoisir('Mets ' + F_QUAND[a] + ' : « ' + de + ' »', ok, f, cMaj(ok) + '. ' + fRegle(v, a));
  }; }
  contenuPlus('machineVerbes', { ce2:fMachine(['présent', 'imparfait', 'futur'], V_CE2), cm1:fMachine(['présent', 'imparfait', 'futur', 'passé composé'], V_CM1), cm2:fMachine(['imparfait', 'futur', 'passé simple', 'plus-que-parfait'], V_CM2) });
  // phrases du CE2, du CM1, du CM2 : chaque classe a les siennes
  f2('tempsReconnaitre', 'verbes', 'Quel est ce temps ?', { ce2:fReco(txt('francais/ce2/tempsReconnaitre'), ['présent', 'imparfait', 'futur'], ['imparfait', 'futur', 'passé composé']), cm1:fReco(txt('francais/cm1/tempsReconnaitre'), ['présent', 'imparfait', 'futur', 'passé composé'], ['imparfait', 'passé simple', 'passé composé']), cm2:fReco(txt('francais/cm2/tempsReconnaitre'), ['imparfait', 'passé simple', 'futur'], ['passé composé', 'plus-que-parfait', 'passé simple']) });
  function fReco(T, a, b){ return function(lv){ var c = {}; cPlusieurs(lv === 2 ? b : a, 3).forEach(function(t){ c[t] = T[t]; }); return qTrier('À quel temps est le verbe ?', c, lv + 4, 'Cherche le verbe et regarde sa fin.'); }; }
  f2('groupesVerbes', 'verbes', 'Les groupes de verbes', { cm1:fGroupes(txt('francais/cm1/groupesVerbes')), cm2:fGroupes(txt('francais/cm2/groupesVerbes')) });
  function fGroupes(T){ return function(lv){ var c = Object.assign({}, T); if(!lv) delete c['3e groupe']; return qTrier('À quel groupe est ce verbe ?', c, lv + 4, '1er groupe : -er, sauf aller. 2e groupe : -ir, avec « nous finissons ». 3e groupe : tous les autres.'); }; }
  contenuPlus('infinitif', { ce2:fInfinitif('ce2', txt('francais/ce2/infinitif')), cm1:fInfinitif('cm1', txt('francais/cm1/infinitif')) });
  function fInfinitif(c, l){ return function(lv){ var r = []; for(var i=0;i<4;i++) r.push(moinsVus('infinitif', cNiveau(l, lv, 20).filter(function(t){ return r.every(function(x){ return x[1] !== t.split('|')[1]; }); }), 1)[0].split('|')); return qRelier('Relie le verbe conjugué à son infinitif.', r, 'L\'infinitif est le nom du verbe, celui du dictionnaire.'); }; }
  // ---- Les sons et les lettres, encore au CE2 ----
  // Les sons au CE2 : d'autres mots qu'au CE1
  contenuPlus('ecrituresSon', { ce2Niveaux:[0, 1], ce2:fEcritures('CE2', [
    ['[k]', txt('francais/ce2/ecrituresSon')],
    ['[é]', { 'é':cListe('école|vérité|musée|métal'), er:cListe('boulanger|rocher|panier|goûter'), ez:cListe('nez|chez|assez|vous jouez') }],
    ['[j]', { j:cListe('jardin|jupe|bijou|joyeux'), g:cListe('girafe|genou|magie|plage'), ge:cListe('pigeon|plongeoir|bourgeon|nageoire') }],
    ['[s]', txt('francais/ce2/ecrituresSon-2')],
    ['[i]', { i:cListe('livre|cerise|niche|tapis'), y:cListe('pyramide|stylo|cygne|gymnase'), 'î':cListe('île|dîner|huître|abîmer') }],
    ['[f]', { f:cListe('fenêtre|défi|café|girafe'), ff:cListe('coiffeur|chiffon|griffe|sifflet'), ph:cListe('pharmacie|dauphin|alphabet|phrase') }],
    ['[in]', { 'in':cListe('moulin|dessin|raisin|chemin'), ain:cListe('grain|copain|poulain|terrain'), im:cListe('timbre|grimper|simple|impossible') }]]) });
  contenuPlus('lettresSon', { ce2Niveaux:[0, 1], ce2:fLettresSon('CE2', txt('francais/ce2/lettresSon')) });
  contenuPlus('muettes', { ce2Niveaux:[0, 1], ce2:cBanque('francais/ce2/muettes') });
  contenuPlus('alphabet', { ce2Niveaux:[0, 1], ce2:function(lv){ var l = cUn('alphaCE2', txt('francais/ce2/alphabet'), lv).split('|'); if(!lv && l.length > 4) l.splice(randInt(0, 4), 1);
    return qOrdonner('Range ces mots dans l\'ordre alphabétique.', l, 'Quand les premières lettres sont les mêmes, on regarde la suivante. Dans l\'ordre : ' + l.join(', ') + '.'); } });
