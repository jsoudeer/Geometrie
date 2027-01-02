  /* ===================== CONTENU : ANGLAIS AU CP ET AU CE1 (voir contenu.js) =====================
     L'enfant écoute, puis touche : il ne parle jamais au jeu, et au CP il ne lit pas l'anglais. Tout « entendu » en anglais devra
     être un vrai enregistrement d'une personne anglophone, pas la voix du téléphone. Anglais britannique. */
  var EN = txt('anglais/commun/mots-cp-ce1');
  (function(){ for(var k in EN) EN[k] = EN[k].map(function(t){ var p = t.split('|'); return { en:p[0], fr:p[1], ico:p[2] || p[1] }; }); })();
  function aDire(x){ return { entendu:x, langue:'en' }; }
  // Écoute, puis touche le dessin. ce1 : un choix de plus, et parfois l'inverse (on voit le dessin, on choisit le mot entendu).
  function aEcoute(l, lv, n){ var x = cUn('en' + l[0].en + n, l, lv), f = cPlusieurs(l.filter(function(y){ return y !== x; }), n - 1); return qChoisir(l.every(enDessin) ? 'Écoute, puis touche le bon dessin.' : 'Écoute. Que veut dire ce mot ?', x.ico, f.map(function(y){ return y.ico; }), '« ' + cMaj(x.en) + ' », ' + (/^des /.test(x.fr) ? 'ce sont ' : 'c\'est ') + x.fr + '.', aDire(x.en)); }
  function enDessin(x){ return x.ico !== x.fr; }      // sinon, le sens est écrit en français
  function aMots(l, lv){ return lv === 2 ? qRelier(l.every(enDessin) ? 'Relie le mot anglais à son dessin.' : 'Relie le mot anglais à son sens.', moinsVus('enRelie', l, 4).map(function(x){ return [x.en, x.ico]; }), '', { ecoute:'etiquettes', langue:'en' }) : lv ? (function(){ var x = cUn('enMot' + l[0].en, l, lv); return qChoisir('Quel est le mot anglais pour ' + (enDessin(x) ? x.ico + ' (' + x.fr + ')' : '« ' + x.fr + ' »') + ' ?', x.en, cPlusieurs(l.filter(function(y){ return y !== x; }), 2).map(function(y){ return y.en; }), 'En anglais, on dit « ' + x.en + ' ».', { ecoute:'choix', langue:'en' }); })() : aEcoute(l, lv, 4); }
  function aTheme(id, nom, l, cp, ce1){ var c = { id:id, matiere:'anglais', theme:'themes', nom:nom }; if(cp){ c.cp = function(lv){ return aEcoute(EN[l], lv, lv + 2); }; } if(ce1) c.ce1 = function(lv){ return aMots(EN[l], lv); }; registerContenu(c); }
  var EN_BASE = EN.animaux.slice(0, 8).concat(EN.manger.slice(0, 5), EN.ecole.slice(0, 4)), EN_PLUS = EN.animaux.slice(6).concat(EN.manger.slice(5), EN.vetements, EN.corps);
  registerContenu({ id:'ecouteTouche', matiere:'anglais', theme:'vocabulaire', nom:'Écoute et touche', cp:function(lv){ return aEcoute(EN_BASE, lv, 3); }, ce1:function(lv){ return aEcoute(EN_PLUS, lv, 4); } });
  registerContenu({ id:'motImageEn', matiere:'anglais', theme:'vocabulaire', nom:'Mot entendu et image', cp:function(lv){ return cPlus(aRelie(EN_BASE, lv ? 4 : 3), { masque:true }); }, cpNiveaux:[0, 1], ce1:function(lv){ return aRelie(EN_PLUS, lv ? 5 : 4); }, ce1Niveaux:[0, 1] });
  function aRelie(l, n){ return qRelier('Écoute chaque mot, puis relie-le à son dessin.', moinsVus('enRelie', l, n).map(function(x){ return [x.en, x.ico]; }), '', { ecoute:'etiquettes', aide:'Touche un mot pour l\'écouter.', langue:'en' }); }
  registerContenu({ id:'couleursEn', matiere:'anglais', theme:'vocabulaire', nom:'Les couleurs', cp:function(lv){ return aEcoute(EN.couleurs, lv, lv + 2); }, ce1:function(lv){ return aMots(EN.couleurs, lv); } });
  var EN_NB = cListe('zero|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty');
  registerContenu({ id:'nombresEn', matiere:'anglais', theme:'vocabulaire', nom:'Les nombres',
    cp:function(lv){ var n = randInt(1, [3, 6, 10][lv]); return qEcrire('Écoute, puis tape le nombre.', n, '« ' + cMaj(EN_NB[n]) + ' », c\'est ' + n + '.', aDire(EN_NB[n])); },
    ce1:function(lv){ var n = lv === 0 ? randInt(1, 10) : lv === 1 ? randInt(1, 12) : randInt(11, 20), b; if(lv && rnd() < 0.4){ var a = randInt(1, 6); b = randInt(1, lv === 2 ? 9 : 6); return qEcrire('Écoute le calcul, puis tape le résultat.', a + b, cMaj(EN_NB[a]) + ' + ' + EN_NB[b] + ' = ' + EN_NB[a + b] + ' : ' + a + ' + ' + b + ' = ' + (a + b) + '.', aDire(EN_NB[a] + ' plus ' + EN_NB[b])); } return qEcrire('Écoute, puis tape le nombre.', n, '« ' + cMaj(EN_NB[n]) + ' », c\'est ' + n + '.', aDire(EN_NB[n])); } });
  // rimes : mot | mot | 1 si la fin se prononce pareil
  registerContenu({ id:'rimesEn', matiere:'anglais', theme:'vocabulaire', nom:'Ça rime ?', ce1:(function(){ var l = txt('anglais/ce1/rimesEn');
    return function(lv){ var p = cUn('rimes', l, lv).split('|'), o = p[2] === '1'; return qChoisir('Écoute ces deux mots. Est-ce qu\'ils riment ?', o ? 'Oui' : 'Non', [], '« ' + cMaj(p[0]) + ' » et « ' + p[1] + ' » ' + (o ? 'riment' : 'ne riment pas') + '.', { choix:['Oui', 'Non'], entendu:p[0] + ' … ' + p[1], langue:'en' }); }; })() });
  // Jacques a dit : ordre | dessin ou geste
  var EN_ORDRES = txt('anglais/commun/jacquesADit').map(function(t){ var p = t.split('|'); return { en:p[0], fr:p[1] }; });
  function aSimon(n, l){ return function(lv){ var x = cUn('simon' + l[0].en, l, lv), dit = lv < 2 || x.en === 'be quiet' || rnd() < 0.6, regle = { aide:'On bouge seulement si on entend « Simon says ».' }, f = cPlusieurs(l.filter(function(y){ return y !== x; }), n - 1).map(function(y){ return y.fr; });
    return dit ? qChoisir('Jacques a dit : que faut-il faire ?', x.fr, f, '« ' + cMaj(x.en) + ' » veut dire : ' + x.fr + '.', cPlus(aDire('Simon says: ' + x.en), lv < 2 ? {} : regle)) : qChoisir('Jacques a dit : que faut-il faire ?', 'rien du tout', [x.fr].concat(f.slice(0, n - 2)), 'On n\'a pas entendu « Simon says » : il ne faut pas bouger.', cPlus(aDire(cMaj(x.en) + '!'), regle)); }; }
  registerContenu({ id:'simon', matiere:'anglais', theme:'parler', nom:'Jacques a dit', cp:aSimon(3, EN_ORDRES.slice(0, 8)), ce1:aSimon(4, EN_ORDRES.slice(4, 18)) });
  aTheme('animauxEn', 'Les animaux', 'animaux', 1, 1); aTheme('ecoleEn', 'À l\'école', 'ecole', 1, 1); aTheme('mangerEn', 'Manger', 'manger', 1, 1); aTheme('corpsEn', 'Le corps', 'corps', 1, 1); aTheme('vetementsEn', 'Les vêtements', 'vetements', 0, 1);
  registerContenu({ id:'emotionsEn', matiere:'anglais', theme:'themes', nom:'Les émotions', cp:function(lv){ return aPhrase(EN.emotions.slice(0, 6), lv, 3, 'I am '); }, ce1:function(lv){ return aPhrase(EN.emotions, lv, 4, 'I am '); } });
  registerContenu({ id:'meteoEn', matiere:'anglais', theme:'themes', nom:'La météo', ce1:function(lv){ return aPhrase(EN.meteo, lv, 4, 'It is '); } });
  function aPhrase(l, lv, n, debut){ var x = cUn('phrase' + debut + n, l, lv), f = cPlusieurs(l.filter(function(y){ return y !== x; }), n - 1); return qChoisir('Écoute, puis touche le bon dessin.', x.ico, f.map(function(y){ return y.ico; }), '« ' + debut + x.en + ' » : ' + x.fr + '.', aDire(debut + x.en + '.')); }
  registerContenu({ id:'familleEn', matiere:'anglais', theme:'themes', nom:'La famille', ce1:function(lv){ if(lv === 2) return qRelier('Relie le mot anglais au mot français.', moinsVus('enRelie', EN.famille, 4).map(function(x){ return [x.en, x.fr]; }), '', { ecoute:'etiquettes', langue:'en' }); var x = cUn('familleEn', EN.famille, lv); return qChoisir('Écoute. De qui parle-t-on ?', x.fr, cPlusieurs(EN.famille.filter(function(y){ return y !== x; }), lv + 2).map(function(y){ return y.fr; }), '« This is my ' + x.en + ' » : voici ' + (/^(maman|sœur|grand-mère|tante)$/.test(x.fr) ? 'ma ' : 'mon ') + x.fr + '.', aDire('This is my ' + x.en + '.')); } });
  var EN_JOURS = cListe('Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday'), EN_MOIS = cListe('January|February|March|April|May|June|July|August|September|October|November|December');
  registerContenu({ id:'joursEn', matiere:'anglais', theme:'themes', nom:'Jours et mois', ce1:function(lv){ var k; if(lv === 0){ k = randInt(0, 6); return qChoisir('Écoute. Quel jour est-ce ?', BANKS.JOURS[k], cPlusieurs(BANKS.JOURS.slice(0, 7).filter(function(j){ return j !== BANKS.JOURS[k]; }), 3), '« ' + EN_JOURS[k] + ' », c\'est ' + BANKS.JOURS[k] + '.', aDire(EN_JOURS[k])); } if(lv === 1 && rnd() < 0.5){ k = randInt(0, 6); var j = EN_JOURS[(k + 1) % 7]; return qChoisir('Quel jour vient juste après « ' + EN_JOURS[k] + ' » ?', j, cPlusieurs(EN_JOURS.filter(function(x){ return x !== j && x !== EN_JOURS[k]; }), 3), 'Après ' + BANKS.JOURS[k] + ' (' + EN_JOURS[k] + '), c\'est ' + BANKS.JOURS[(k + 1) % 7] + ' : ' + j + '.'); } return lv === 1 ? aOrdre('Range les jours de la semaine.', EN_JOURS, BANKS.JOURS) : aOrdre('Range les mois de l\'année.', EN_MOIS, BANKS.MOIS); } });
  // quatre mots qui se suivent ; l'explication traduit ceux qu'on vient de ranger
  function aOrdre(question, en, fr){ var l = dSuite(en, 4); return qOrdonner(question, l, l.map(function(m){ return '« ' + m + ' » : ' + fr[en.indexOf(m)]; }).join(', ') + '.', { ecoute:'etiquettes', langue:'en' }); }
  registerContenu({ id:'jaime', matiere:'anglais', theme:'themes', nom:'J\'aime, je n\'aime pas', ce1:function(lv){
    var P = txt('anglais/ce1/jaime').map(function(t){ return t.split('|'); });
    if(lv === 0){ var x = pickFresh('jaime', P), o = rnd() < 0.5; return qChoisir('Écoute. Aime-t-il ' + x[2] + ' ?', o ? '👍 il aime' : '👎 il n\'aime pas', [], o ? '« I like » veut dire : j\'aime.' : '« I don\'t like » veut dire : je n\'aime pas.', cPlus(aDire(o ? 'I like ' + x[0] + '.' : 'I don\'t like ' + x[0] + '.'), { choix:['👍 il aime', '👎 il n\'aime pas'] })); }
    var l = moinsVus('jaimeTri', P, lv + 3), k = lv === 2 ? 3 : 2, oui = l.slice(0, k), non = l.slice(k); return qTrier('Écoute Tom. Range ce qu\'il aime et ce qu\'il n\'aime pas.', { '👍 il aime':oui.map(function(x){ return x[1]; }), '👎 il n\'aime pas':non.map(function(x){ return x[1]; }) }, l.length, '« I like » : j\'aime. « I don\'t like » : je n\'aime pas.', aDire('I like ' + aListe(oui) + '. I don\'t like ' + aListe(non, ' or ') + '.'));
  } });
  function aListe(l, et){ var m = l.map(function(x){ return x[0]; }); return m.length < 2 ? m[0] : m.slice(0, -1).join(', ') + (et || ' and ') + m[m.length - 1]; }
  // phrase entendue | bonne réponse | fausses | sens
  // en : les réponses aussi sont en anglais, on peut les écouter
  function aBanque(cle, question, l, en){ return function(lv){ var p = cUn(cle, l, lv).split('|'); return qChoisir(question, p[1], [p[2], p[3]], p[4], cPlus(aDire(p[0]), en ? { ecoute:'choix' } : {})); }; }
  registerContenu({ id:'saluer', matiere:'anglais', theme:'parler', nom:'Se présenter, saluer',
    cp:aBanque('saluerCP', 'Écoute. Que dit cette personne ?', txt('anglais/cp/saluer')),
    ce1:aBanque('saluerCE1', 'Écoute. Que veut dire cette phrase ?', txt('anglais/ce1/saluer')) });
  registerContenu({ id:'dialogue', matiere:'anglais', theme:'parler', nom:'Répondre à quelqu\'un',
    cp:aBanque('dialogueCP', 'Écoute, puis touche la réponse qui va bien.', txt('anglais/cp/dialogue'), true),
    ce1:aBanque('dialogueCE1', 'Écoute, puis touche la réponse qui va bien.', txt('anglais/ce1/dialogue'), true) });
  // comptines traditionnelles, dans le domaine public depuis longtemps
  registerContenu({ id:'comptines', matiere:'anglais', theme:'parler', nom:'Comptines : le mot qui manque', cp:aBanque('comptinesCP', 'Écoute le début de la comptine. Quel dessin va avec la suite ?', txt('anglais/cp/comptines')),
    ce1:aBanque('comptinesCE1', 'Écoute le début de la comptine. Quel mot vient ensuite ?', txt('anglais/ce1/comptines'), true) });

  /* ===================== CONTENU : ANGLAIS AU CE2, AU CM1 ET AU CM2 (voir contenu.js ; niveau A1 ; anglais britannique) =====================
     On écoute toujours, et on lit et on écrit peu à peu. Mêmes règles qu'au CP et au CE1 : rien à dire à voix haute. */
  var EN2 = txt('anglais/commun/mots-ce2-cm1');
  // De nouveaux mots au CM1 et au CM2, pour ne pas revoir cinq ans la même liste
  var EN3 = txt('anglais/commun/mots-cm');
  (function(){ for(var k in EN3) EN3[k] = EN3[k].map(function(t){ var p = t.split('|'); return { en:p[0], fr:p[1], ico:p[2] || p[1] }; }); })();
  (function(){ for(var k in EN2) EN2[k] = EN2[k].filter(function(t){ return t.split('|').length === 3; }).map(function(t){ var p = t.split('|'); return { en:p[0], fr:p[1], ico:p[2] }; }); })();
  function a2(id, theme, nom, par){ registerContenu(Object.assign({ id:id, matiere:'anglais', theme:theme, nom:nom }, par)); }
  function enNu(x){ return x.en.replace(/^(a|an|the) /, ''); }
  // voir le dessin, écrire le mot : avec l'aide de la première lettre au début
  function aEcrire(l, lv){ var x = cUn('enEcrit' + l[0].en, l.filter(function(y){ return enNu(y).indexOf(' ') === -1; }), lv), m = enNu(x); return qEcrire('Écris en anglais : ' + x.fr + (enDessin(x) ? ' ' + x.ico : '') + ' (' + m.length + ' lettres' + (lv < 2 || EN_DEUX.test(m) ? ', commence par ' + m.charAt(0) : '') + ')', m, 'En anglais : ' + m + '.', { aide:/^(a|an) /.test(x.en) ? 'Sans « a » ni « an ».' : '' }); }
  // un autre mot de même longueur convient (fries, truck, ship, chef, cap) : la première lettre est toujours donnée
  var EN_DEUX = /^(chips|lorry|boat|cook|hat|cap|ship|rubber|bin|biscuit|trousers|shop)$/, EN_LISTES = {};
  function aTheme2(id, nom, ce2, cm1, cm2){ var o = {}; EN_LISTES[id] = { ce2:ce2, cm1:cm1, cm2:cm2 }; if(ce2) o.ce2 = function(lv){ return aMots(ce2, lv); }; if(cm1) o.cm1 = function(lv){ return lv ? lv === 1 ? aMots(cm1, 2) : aEcrire(cm1, 1) : aMots(cm1, 1); }; if(cm2) o.cm2 = function(lv){ return lv ? aEcrire(cm2, lv) : aMots(cm2, 2); }; if(CONTENUS.some(function(c){ return c.id === id; })) contenuPlus(id, o); else a2(id, 'themes', nom, o); }
  aTheme2('animauxEn', '', EN.animaux.slice(8).concat(EN3.animaux.slice(0, 6)), EN3.animaux); aTheme2('mangerEn', '', EN.manger.slice(5).concat(EN3.manger.slice(0, 5)), EN3.manger.slice(0, 12), EN3.manger.slice(5)); aTheme2('ecoleEn', '', EN3.ecole); aTheme2('corpsEn', '', EN.corps.concat(EN3.corps.slice(0, 4)), EN3.corps); aTheme2('vetementsEn', '', EN.vetements.concat(EN3.vetements.slice(0, 4)), EN3.vetements);
  aTheme2('maisonEn', 'La maison', EN2.maison, EN2.maison.slice(4).concat(EN3.maison.slice(0, 5)), EN3.maison); aTheme2('piecesEn', 'Les pièces', null, EN2.pieces); aTheme2('sportsEn', 'Les sports', EN2.sports, EN2.sports.slice(4).concat(EN3.sports.slice(0, 5)), EN3.sports); aTheme2('transportsEn', 'Les transports', EN2.transports, EN2.transports.slice(4).concat(EN3.transports.slice(0, 5)), EN3.transports); aTheme2('villeEn', 'En ville', null, EN2.ville, EN3.ville); aTheme2('metiersEn', 'Les métiers', null, EN2.metiers, EN3.metiers); aTheme2('natureEn', 'La nature', EN2.nature, EN2.nature.slice(5).concat(EN3.nature.slice(0, 5)), EN3.nature);
  contenuPlus('ecouteTouche', { ce2:function(lv){ return aEcoute(EN_PLUS.concat(EN2.maison, EN2.transports), lv, 4); }, cm1:function(lv){ return aEcoute(EN2.ville.concat(EN2.nature, EN2.metiers, EN3.animaux, EN3.vetements), lv, 4); } });
  contenuPlus('couleursEn', { ce2:function(lv){ return lv < 2 ? aMots(EN.couleurs, lv + 1) : aEcrire(EN.couleurs, 0); } });
  contenuPlus('meteoEn', { ce2:function(lv){ return aPhrase(EN.meteo, lv, 4, 'It is '); } });
  contenuPlus('joursEn', { ce2:function(lv){ var k = randInt(0, lv === 2 ? 11 : 6), n = 7; if(lv === 2) return qChoisir('Écoute. Quel mois est-ce ?', BANKS.MOIS[k], cPlusieurs(BANKS.MOIS.slice(0, 12).filter(function(m){ return m !== BANKS.MOIS[k]; }), 3), '« ' + EN_MOIS[k] + ' », c\'est ' + BANKS.MOIS[k] + '.', aDire(EN_MOIS[k]));
      var s = lv ? -1 : 1; return qChoisir(lv ? 'Aujourd\'hui, c\'est « ' + EN_JOURS[k] + ' ». Quel jour était-ce hier ?' : 'Quel jour vient juste après « ' + EN_JOURS[k] + ' » ?', EN_JOURS[(k + s + n) % n], [EN_JOURS[(k - s + n) % n], EN_JOURS[(k + 2*s + n) % n], EN_JOURS[(k + 3) % n]], '« ' + EN_JOURS[k] + ' », c\'est ' + BANKS.JOURS[k] + ' ; ' + BANKS.JOURS[(k + s + n) % n] + ' : « ' + EN_JOURS[(k + s + n) % n] + ' ».'); }, cm1:function(lv){ var en = lv ? EN_MOIS : EN_JOURS, fr = lv ? BANKS.MOIS : BANKS.JOURS, n = lv ? 12 : 7, k = randInt(0, n - 1); return lv < 2 ? qChoisir('Que veut dire « ' + en[k] + ' » ?', fr[k], cPlusieurs(fr.slice(0, n).filter(function(x){ return x !== fr[k]; }), 3), '« ' + en[k] + ' », c\'est ' + fr[k] + '. En anglais, il prend toujours une majuscule.') : qChoisir('Quel mois vient juste après « ' + en[k] + ' » ?', en[(k + 1) % 12], [en[(k + 11) % 12], en[(k + 2) % 12], en[(k + 5) % 12]], fr[k] + ', puis ' + fr[(k + 1) % 12] + ' : « ' + en[(k + 1) % 12] + ' ».'); } });
  // ---- Nombres, heure, prix ----
  var EN_DIX = cListe('||twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety');
  function enNombre(n){ if(n <= 20) return EN_NB[n]; if(n < 100) return EN_DIX[Math.floor(n/10)] + (n % 10 ? '-' + EN_NB[n % 10] : ''); if(n < 1000) return EN_NB[Math.floor(n/100)] + ' hundred' + (n % 100 ? ' and ' + enNombre(n % 100) : ''); return enNombre(Math.floor(n/1000)) + ' thousand' + (n % 1000 ? (n % 1000 < 100 ? ' and ' : ' ') + enNombre(n % 1000) : ''); }
  function aNombre(b){ return function(lv){ var n = randInt(b[lv][0], b[lv][1]), m = enNombre(n), e = '« ' + cMaj(m) + ' », c\'est ' + n + '.';
    if(rnd() < 0.5) return qEcrire('Écoute, puis tape le nombre.', n, e, aDire(m));
    var f = [n + 10, n > 10 ? n - 10 : n + 1, n + 1, n % 10 && n > 20 ? Math.floor(n/10) + (n % 10)*10 : n + 2].filter(function(x){ return x !== n && x > 0 && x < 9999; }).slice(0, n > 199 ? 2 : 3).map(enNombre); return qChoisir('Comment écrit-on ' + n + ' en anglais ?', m, f, e); }; }
  contenuPlus('nombresEn', { ce2:aNombre([[11, 20], [20, 59], [30, 99]]), cm1:aNombre([[20, 99], [60, 199], [100, 999]]), cm2:aNombre([[100, 999], [200, 1999], [1000, 2100]]) });
  function enHeure(h, m){ var s = function(x){ return EN_NB[(x + 11) % 12 + 1]; }; return m === 0 ? s(h) + ' o\'clock' : m === 30 ? 'half past ' + s(h) : m === 15 ? 'quarter past ' + s(h) : m === 45 ? 'quarter to ' + s(h + 1) : m < 30 ? EN_NB[m] + ' past ' + s(h) : EN_NB[60 - m] + ' to ' + s(h + 1); }
  function aHeure(M){ return function(lv){ var h = randInt(1, 11), m = pick(M[lv]), t = 'It\'s ' + enHeure(h, m) + '.', fr = function(a, b){ return a + ' h' + (b ? ' ' + (b < 10 ? '0' : '') + b : ''); };
    var f = [fr(h + 1, m), fr(h > 1 ? h - 1 : 12, m), m === 45 ? fr(h + 1, 15) : fr(h, m === 30 ? 15 : m ? 60 - m : 30), fr(h, (m + 30) % 60)]; return qChoisir(rnd() < 0.5 ? 'Écoute. Quelle heure est-il ?' : 'Quelle heure est-il ? « ' + t + ' »', fr(h, m), f, '« ' + t + ' » : il est ' + fr(h, m) + '.' + (m === 30 ? ' « Half past », c\'est la demie.' : m === 15 ? ' « Quarter past » : et quart.' : m === 45 ? ' « Quarter to » : moins le quart.' : ''), aDire(t)); }; }
  a2('heureEn', 'themes', 'Quelle heure est-il ?', { ce2:aHeure([[0], [0], [0, 30]]), cm1:aHeure([[0, 30], [0, 30, 15], [15, 30, 45]]), cm2:aHeure([[15, 30, 45], [10, 20, 15, 45], [10, 20, 40, 50, 45]]) });
  // [objet, prix le plus bas, prix le plus haut] : des prix vrais
  function aPrix(max){ return pick([['The pen', 1, 5], ['The apple juice', 1, 4], ['This book', 6, 18], ['The cake', 8, 25], ['The ball', 6, 20], ['The T-shirt', 9, 25], ['The hat', 8, 30], ['This game', 20, 55], ['The coat', 35, 90], ['The school bag', 20, 60]].filter(function(o){ return o[1] <= max; })); }
  a2('prixEn', 'themes', 'Au magasin', { cm1:function(lv){ var M = [12, 30, 90][lv], o = aPrix(M - 4), a = randInt(o[1], Math.min(o[2], M)), t = pick([o[0] + ' is ' + enNombre(a) + ' pounds.', o[0] + ' costs ' + enNombre(a) + ' pounds.', 'How much is it? It\'s ' + enNombre(a) + ' pounds.']).replace(/\bone pounds/, 'one pound'); return qEcrire('Écoute. Combien cela coûte-t-il, en livres (£) ?', a, '« ' + t + ' » : ' + nb(a, 'livre') + '.', aDire(t)); },
    cm2:function(lv){ var o = pick([['The book', 6, 18, 'the pen', 2, 5, 'le stylo'], ['The cake', 8, 20, 'the tea', 2, 5, 'le thé'], ['The T-shirt', 9, 25, 'the cap', 6, 15, 'la casquette'], ['The game', 20, 45, 'the ball', 6, 15, 'le ballon'], ['The ticket', 10, 30, 'the sandwich', 3, 7, 'le sandwich']]), a = randInt(o[1], o[2]), b = randInt(o[4], o[5]), t = o[0] + ' is ' + enNombre(a) + ' pounds and ' + o[3] + ' is ' + enNombre(b) + ' pounds.';
      return lv ? qEcrire('Écoute. Combien coûtent les deux ensemble, en livres (£) ?', a + b, '« ' + t + ' » ' + a + ' + ' + b + ' = ' + (a + b) + '.', aDire(t)) : qEcrire('Écoute. Combien coûte ' + o[6] + ', en livres (£) ?', b, '« ' + t + ' » ' + cMaj(o[6]) + ' : ' + b + ' livres.', aDire(t)); } });
  // ---- Écrire, épeler ----
  a2('epeler', 'vocabulaire', 'Épeler un mot', { cm1:aEpele('cat|dog|red|sun|bed|pen|hat|fox', 'fish|bird|milk|book|tree|blue|hand|star', 'mouse|house|happy|green|water|horse|school|apple'), cm2:aEpele('black|white|juice|eight|three|night|chair|tiger', 'yellow|orange|window|garden|winter|sister|monkey|pencil', 'kitchen|mountain|birthday|children|umbrella|elephant|rainbow|december') });
  function aEpele(a, b, c){ return function(lv){ var l = cListe([a, b, c][lv]), m = pickFresh('epele' + l[0], l); return qEcrire('Écoute les lettres, puis écris le mot.', m, m.toUpperCase().split('').join(' - ') + ' : ' + m + '.', { entendu:m.toUpperCase().split('').join(', '), langue:'en' }); }; }
  a2('ecrireEn', 'vocabulaire', 'Écrire le mot', { ce2:function(lv){ return aEcrire(EN_BASE, Math.min(lv, 1)); }, ce2Niveaux:[0, 1], cm1:function(lv){ return aEcrire(EN_BASE.concat(EN2.nature), lv); }, cm2:function(lv){ return aEcrire(EN3.animaux.concat(EN3.manger, EN3.nature, EN2.metiers), lv); } });
  a2('contrairesEn', 'vocabulaire', 'Les contraires', { ce2:cRelier('anglais/ce2/contrairesEn', 4), cm1:cRelier('anglais/cm1/contrairesEn', 4), cm2:cRelier('anglais/cm2/contrairesEn', 4) });
  a2('plurielEn', 'vocabulaire', 'Un ou plusieurs', { ce2:aPluriel(0, 12), cm1:aPluriel(8, 21), cm2:aPluriel(17, 30) });
  var EN_PL = txt('anglais/commun/pluriels');
  function aPluriel(de, a){ return function(lv){ var p = cUn('enPl' + de, EN_PL.slice(de, a), lv).split('|'), v = /^[aeiou]/.test(p[0]) ? 'An ' : 'A '; return lv < 2 ? qChoisir(v + p[0] + ', two…', p[1], [p[0] + 's', p[0] + 'es', p[0], p[0].replace(/y$/, '') + 'ies'].filter(function(x){ return x !== p[1]; }), p[2] + ' Two ' + p[1] + '.') : qEcrire(v + p[0] + ', two …', p[1], p[2] + ' Two ' + p[1] + '.'); }; }
  // ---- Petites phrases ----
  function aTrou(chemin){ return cBanque(chemin, txt(chemin).map(function(t){ var i = t.indexOf('|'); return 'Complète : « ' + t.slice(0, i).trim() + ' » ' + t.slice(i); })); }
  a2('grammaireEn', 'parler', 'Compléter la phrase', { ce2:aTrou('anglais/ce2/grammaireEn'),
    cm1:aTrou('anglais/cm1/grammaireEn'),
    cm2:aTrou('anglais/cm2/grammaireEn') });
  function aDesordre(c, l){ return function(lv){ var p = cUn('enOrdre' + c, l, lv).split('|'); return qOrdonner('Remets les mots dans l\'ordre : « ' + p[1] + ' »', p[0].split(' '), '« ' + p[0] + ' » : ' + minus(p[1]), { ecoute:'etiquettes', langue:'en' }); }; }
  a2('phrasesEn', 'parler', 'Remettre la phrase', { ce2:aDesordre('ce2', txt('anglais/ce2/phrasesEn')), cm1:aDesordre('cm1', txt('anglais/cm1/phrasesEn')), cm2:aDesordre('cm2', txt('anglais/cm2/phrasesEn')) });
  a2('questionsEn', 'parler', 'Les mots pour demander', { ce2:cRelier('anglais/ce2/questionsEn', 4), cm1:aTrou('anglais/cm1/questionsEn'), cm2:aTrou('anglais/cm2/questionsEn') });
  // prépositions : la scène « meuble » (un animal et un meuble)
  a2('placesEn', 'parler', 'Où est le chat ?', { ce2:aPlaces([['sur', 'sous'], ['sur', 'sous', 'devant'], ['sur', 'sous', 'devant', 'derrière']]), cm1:aPlaces([['sur', 'sous', 'devant'], ['sur', 'sous', 'devant', 'derrière'], ['sur', 'sous', 'devant', 'derrière']]) });
  function aPlaces(P){ var T = { sur:'on', sous:'under', devant:'in front of', 'derrière':'behind' }; return function(lv){
    var q = pick([['cat', '🐱', 'chat'], ['dog', '🐶', 'chien'], ['rabbit', '🐰', 'lapin'], ['mouse', '🐭', 'souris'], ['tortoise', '🐢', 'tortue']]), o = pick([['table', 'une table'], ['chair', 'une chaise'], ['bed', 'un lit'], ['box', 'une boîte']]), p = pick(P[lv]), t = function(x){ return 'The ' + q[0] + ' is ' + T[x] + ' the ' + o[0] + '.'; }, tous4 = ['sur', 'sous', 'devant', 'derrière'];
    return qChoisir('Quelle phrase va avec le dessin ?', t(p), shuffle(tous4.filter(function(x){ return x !== p; })).slice(0, lv + 1).map(t), '« ' + t(p) + ' » On : sur ; under : sous ; in front of : devant ; behind : derrière.', { ecoute:'choix', langue:'en', figure:{ type:'meuble', d:{ m:o[1], ou:p, e:q[1], n:1 } } }); }; }
  contenuPlus('simon', { ce2:aSimon(4, EN_ORDRES.slice(14)) });
  contenuPlus('jaime', { ce2:function(lv){ return quizTypeById('jaime', 'anglais-ce1').generate(lv).contenu; } });
  contenuPlus('saluer', { ce2:aBanque('saluerCE2', 'Écoute. Que veut dire cette phrase ?', txt('anglais/ce2/saluer')),
    cm1:aBanque('saluerCM1', 'Écoute. Que veut dire cette phrase ?', txt('anglais/cm1/saluer')) });
  contenuPlus('dialogue', { ce2:aBanque('dialogueCE2', 'Écoute, puis touche la réponse qui va bien.', txt('anglais/ce2/dialogue'), true),
    cm1:aBanque('dialogueCM1', 'Écoute, puis touche la réponse qui va bien.', txt('anglais/cm1/dialogue'), true),
    cm2:aBanque('dialogueCM2', 'Écoute, puis touche la réponse qui va bien.', txt('anglais/cm2/dialogue'), true) });
  // ---- Lire en anglais ----
  var EN_TEXTES = { ce2:txt('anglais/ce2-textes'),
    cm1:txt('anglais/cm1-textes'),
    cm2:txt('anglais/cm2-textes') };
  a2('lireEn', 'parler', 'Lire un petit texte', { ce2:aLire('ce2'), ce2Niveaux:[1, 2], cm1:aLire('cm1'), cm2:aLire('cm2') });
  function aLire(c){ return function(lv){ var l = []; EN_TEXTES[c].forEach(function(t){ t.q.forEach(function(x){ l.push([t.x, x]); }); }); var p = pickFresh('enTexte' + c, l); return fSurTexte({ x:p[0] }, p[1]); }; }
  // ---- Les pays où l'on parle anglais ----
  a2('cultureEn', 'themes', 'Chez les Anglais', { ce2:cBanque('anglais/ce2/cultureEn'),
    cm1:cBanque('anglais/cm1/cultureEn'),
    cm2:cBanque('anglais/cm2/cultureEn') });
