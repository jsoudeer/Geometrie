  /* ===================== JEU 5 : LA TOUR =====================
     Une montée sans fin : un gardien par étage, un personnage différent à chaque étage. Le personnage attaque en répondant à
     une question de SA compétence (competences.js) :
       🗡️ coup sûr    question plus facile :   juste = ses points de dégâts
       💥 grand coup  question plus difficile : juste = le double
     Une erreur lui coûte un cœur (3 cœurs, 4 s'il est diplômé). Sans cœur, il se repose jusqu'à demain et un autre prend sa
     place : le gardien garde ses blessures. Étage gagné : +2 ⭐ (+5 tous les 10 étages), et on ne redescend jamais. */
  function tourPv(e){ return 15 + 6 * e; }
  function tourEtage(){ var e = Math.floor(+jeuMem('tour').etage); return e >= 1 ? e : 1; }
  function tourGardien(e){ var l = CAT_SPRITES.concat(BRAINROT_SPRITES); return l[(e * 7 + 3) % l.length]; }
  function tourPvRestants(){ var o = jeuMem('tour'), e = tourEtage(); return o.g && o.g.e === e && o.g.pv > 0 && o.g.pv <= tourPv(e) ? o.g.pv : tourPv(e); }
  // Niveaux des deux attaques, d'après le niveau de l'enfant dans le thème de la compétence.
  var SKILL_THEME = { heure:'temps', suite:'logique', plusgrand:'nombres', table:'tables', partage:'tables', monnaie:'problemes' };
  function tourNiveaux(s){ var lv = Math.min(1, domLevelMaths(SKILL_THEME[s.skill] || 'calcul')); return [lv, lv + 1]; }
  function skillQuestion(skill, lv){
    var sk = SKILLS[skill].ask ? SKILLS[skill] : SKILLS[pick(Object.keys(SKILLS).filter(function(k){ return SKILLS[k].ask; }))];      // « Doubler ou fixe » n'a pas de question : une surprise
    return sk.ask(lv);
  }
  function tourPied(){
    var e = tourEtage(), g = tourGardien(e), z = jeuZone('jeu-tour'), repos = jeuRepos('tour');
    var tete = jxMettre(jxEl('div', 'tour-gardien'), jxPied(g), jxMettre(jxEl('div'), jxEl('b', '', 'Étage ' + e + (e % 10 === 0 ? ' 👑' : '')), jxEl('span', '', g.name + ' garde l\'escalier.'), tourBarre(tourPvRestants(), tourPv(e))));
    z.appendChild(tete);
    if(!jxPersos().some(function(s){ return repos.indexOf(s.id) === -1; })){
      z.appendChild(jxEl('p', 'jx-centre', '💤 Tous tes personnages se reposent. La tour t\'attend demain, à l\'étage ' + e + '.'));
      z.appendChild(jxBouton('btn primary jx-large', '🎮 Les jeux', jeuRetour)); return;
    }
    z.appendChild(jxEl('p', 'muted jx-centre', 'Qui envoies-tu ? Il se reposera ensuite jusqu\'à demain.'));
    jeuChoisir(z, { liste:jxPersos(), n:1, repos:repos, tri:function(s){ return spritePts(s); }, info:function(s){ return '⚔️' + spritePts(s) + ' ' + SKILLS[s.skill].icon; }, ok:function(l){ tourCombat(l[0]); } });
  }
  function tourBarre(pv, max){
    var b = jxEl('span', 'tour-barre'), f = jxEl('i'); f.style.width = Math.max(0, 100 * pv / max) + '%';
    jxMettre(b, f, jxEl('em', '', '❤️ ' + Math.max(0, pv) + ' / ' + max)); return b;
  }
  function tourCombat(h){
    var e = tourEtage(), g = tourGardien(e), max = tourPv(e), pv = tourPvRestants(), coeurs = diplome(h.id) ? 4 : 3, tous = coeurs, pts = spritePts(h), lv = tourNiveaux(h), mot = 'À toi, ' + h.name + ' !';
    function rendre(cls){
      var z = jeuZone('jeu-tour combat');
      var ga = jxMettre(jxEl('div', 'tour-gardien' + (cls === 'touche' ? ' touche' : '')), jxPied(g), jxMettre(jxEl('div'), jxEl('b', '', 'Étage ' + e), jxEl('span', '', g.name), tourBarre(pv, max)));
      var he = jxMettre(jxEl('div', 'tour-hero' + (cls === 'blesse' ? ' touche' : '')), jxPied(h), jxMettre(jxEl('div'), jxEl('b', '', h.name), jxEl('span', 'tour-coeurs', '❤️❤️❤️❤️'.slice(0, coeurs * 2) + '🖤🖤🖤🖤'.slice(0, (tous - coeurs) * 2)), jxEl('span', '', '⚔️ ' + pts + ' · ' + SKILLS[h.skill].icon + ' ' + SKILLS[h.skill].name)));
      var bas = jxEl('div', 'tour-bas');
      jxMettre(z, ga, he, bas);
      bas.appendChild(jxEl('p', 'expe-mot', insecables(mot)));
      jxMettre(bas, jxMettre(jxEl('div', 'expe-routes'),
        jxMettre(jxBouton('btn expe-route', '', function(){ attaquer(0); }), jxEl('b', '', '🗡️ Coup sûr'), jxEl('small', '', 'plus facile · −' + pts + ' ❤️')),
        jxMettre(jxBouton('btn expe-route dur', '', function(){ attaquer(1); }), jxEl('b', '', '💥 Grand coup'), jxEl('small', '', 'plus difficile · −' + pts * 2 + ' ❤️'))));
      function attaquer(k){
        bas.innerHTML = '';
        jeuQuestion(bas, skillQuestion(h.skill, lv[k]), function(ok){ coup(ok, k ? pts * 2 : pts); }, { suite:'Continuer ➜' });
      }
    }
    function coup(ok, d){
      var o = jeuMem('tour');
      if(ok){ pv = Math.max(0, pv - d); mot = '💥 ' + d + ' de dégâts !'; } else { coeurs--; mot = 'Aïe ! ' + h.name + ' perd un cœur.'; }
      o.g = { e:e, pv:pv }; jeuSauver();
      if(pv <= 0){
        jeuRepos('tour').push(h.id); o.etage = e + 1; o.g = null; jeuSauver();
        var gain = e % 10 === 0 ? 5 : 2; addStar(gain);
        jeuFin({ persos:[h], gain:gain, titre:'⬆️ Étage ' + (e + 1) + ' !', texte:g.name + ' te laisse passer. ' + h.name + ' se repose jusqu\'à demain.', boutons:[['⬆️ Continuer la montée', tourPied], ['🎮 Les jeux', jeuRetour]] });
      } else if(coeurs <= 0){
        jeuRepos('tour').push(h.id); jeuSauver();
        jeuFin({ persos:[h], titre:h.name + ' doit se reposer', texte:'Le gardien n\'a plus que ' + pv + ' ❤️ sur ' + max + '. Envoie quelqu\'un d\'autre !', boutons:[['🗼 Un autre personnage', tourPied], ['🎮 Les jeux', jeuRetour]] });
      } else rendre(ok ? 'touche' : 'blesse');
    }
    rendre();
  }
  registerJeu({
    id:'tour', icone:'🗼', nom:'La tour', min:1,
    etat:function(){ return 'Étage ' + tourEtage(); },
    regles:['À chaque étage, un gardien. Envoie **un personnage** : il ne combat qu\'une fois par jour.', 'Il attaque quand tu réponds juste à une question de **sa compétence**.', '🗡️ **Coup sûr** : question plus facile, ses points de dégâts.',
      '💥 **Grand coup** : question plus difficile, le double de dégâts.', 'Une erreur lui coûte un cœur. Sans cœur, un autre prend sa place, et le gardien garde ses blessures.', 'Garde tes plus forts pour les étages du haut !'],
    ouvrir:tourPied
  });
