  /* ===================== JEU 3 : LE PROFESSEUR, C'EST TOI =====================
     Trois élèves (des personnages au hasard) rendent une copie de trois lignes. L'enfant dit si chaque réponse est juste ou
     fausse ; si elle est fausse, il donne la bonne. Les erreurs sont les « fausses réponses » des vraies activités : ce
     sont les pièges habituels. Une copie a 1 ou 2 erreurs, parfois 0 ou 3.
     Progression : seule une ligne fausse, où il a fallu trouver la bonne réponse, compte comme une réponse. */
  var PROF_ELEVES = 3, PROF_LIGNES = 3;
  var profPartie = null;
  function profCopie(eleve){
    var faux = pick([0, 1, 1, 2, 2, 3]), ou = jxTirer([0, 1, 2], faux), lignes = [];
    for(var i=0;i<PROF_LIGNES;i++){
      var q = questionCourte(46), err = ou.indexOf(i) !== -1, bons = q.options.filter(function(o){ return o.ok === !err; });
      lignes.push({ q:q, dit:pick(bons).label, faux:err, fait:null });
    }
    return { eleve:eleve, lignes:lignes };
  }
  function profNouvelle(){
    profPartie = { copies:jxTirer(jxPersos(), PROF_ELEVES).map(profCopie), c:0, l:0, bon:0 };
    profRendre();
  }
  function profRendre(corriger){
    var z = jeuZone('jeu-prof'), p = profPartie, c = p.copies[p.c], ligne = c.lignes[p.l];
    jxMettre(z, jxMettre(jxEl('div', 'prof-eleve'), jxPied(c.eleve), jxMettre(jxEl('div'), jxEl('b', '', 'La copie ' + deMot(c.eleve.name)), jxEl('small', 'muted', 'Copie ' + (p.c + 1) + ' sur ' + p.copies.length))));
    var copie = jxEl('ol', 'prof-copie');
    c.lignes.forEach(function(x, i){
      var li = jxEl('li', i === p.l && !x.fait ? 'ici' : x.fait ? (x.fait.bon ? 'ok' : 'ko') : '');
      var t = jxEl('span', 'prof-q'); t.innerHTML = questionHtml(milliers(x.q.text));
      jxMettre(li, t, jxEl('span', 'prof-rep' + (x.fait && x.faux ? ' barre' : ''), milliers(x.dit)));
      if(x.fait && x.faux) li.appendChild(jxEl('span', 'prof-vrai', milliers(x.q.options.filter(function(o){ return o.ok; })[0].label)));
      copie.appendChild(li);
    });
    z.appendChild(copie);
    var bas = jxEl('div', 'prof-bas'); z.appendChild(bas);
    function noter(bon, txt){
      ligne.fait = { bon:bon }; if(bon) p.bon++;
      if(ligne.faux || !bon) reponseNoter(ligne.q, bon);
      playSound(bon ? 'good' : 'bad');
      profRendre.retour = { bon:bon, txt:txt }; profRendre();
    }
    if(ligne.fait){
      var r = profRendre.retour, fin = p.l === PROF_LIGNES - 1;
      bas.appendChild(jxEl('p', 'prof-mot ' + (r.bon ? 'ok' : 'ko'), insecables((r.bon ? '✔ ' : '✘ ') + r.txt)));
      var s = jxBouton('btn primary jx-large', !fin ? 'Ligne suivante ➜' : p.c < p.copies.length - 1 ? 'Copie suivante ➜' : 'Rendre les copies ➜', function(){
        if(!fin) p.l++; else if(p.c < p.copies.length - 1){ p.c++; p.l = 0; } else { profFin(); return; }
        profRendre();
      });
      bas.appendChild(s); s.focus({ preventScroll:true });
    } else if(corriger){
      bas.appendChild(jxEl('p', 'prof-mot', 'Quelle est la bonne réponse ?'));
      var g = jxEl('div', 'jx-reponses n' + (ligne.q.options.length - 1));
      ligne.q.options.filter(function(o){ return o.label !== ligne.dit; }).forEach(function(o){
        g.appendChild(jxBouton('choice-btn', milliers(o.label), function(){ noter(o.ok, (o.ok ? 'Bien corrigé ! ' : 'Pas tout à fait. ') + milliers(ligne.q.explain)); }));
      });
      bas.appendChild(g);
    } else {
      bas.appendChild(jxEl('p', 'prof-mot', c.eleve.name + ' répond « ' + milliers(ligne.dit) + ' ». Juste ou faux ?'));
      jxMettre(bas, jxMettre(jxEl('div', 'prof-choix'),
        jxBouton('btn prof-juste', '✔ Juste', function(){ noter(!ligne.faux, (ligne.faux ? 'C\'était une erreur. ' : 'Oui, c\'est juste. ') + milliers(ligne.q.explain)); }),
        jxBouton('btn prof-faux', '✘ Faux', function(){ if(ligne.faux) profRendre(true); else noter(false, 'Sa réponse était juste. ' + milliers(ligne.q.explain)); })));
    }
  }
  function profFin(){
    var p = profPartie, n = PROF_ELEVES * PROF_LIGNES, total = p.copies.length * PROF_LIGNES, gain = jeuEtoiles('professeur', p.bon >= total - 1 ? 3 : p.bon >= total * 0.6 ? 2 : 1);
    jeuFin({ persos:p.copies.map(function(c){ return c.eleve; }), gain:gain, titre:p.bon === total ? '🏅 Professeur parfait !' : '📝 Copies corrigées',
      texte:p.bon + ' lignes bien corrigées sur ' + total + '. ' + (p.bon === total ? 'Rien ne t\'échappe.' : 'Tes élèves te remercient.'), boutons:[['🔄 Une autre classe', profNouvelle], ['🎮 Les jeux', jeuRetour]] });
  }
  registerJeu({
    id:'professeur', icone:'🧑‍🏫', nom:'Le professeur, c\'est toi', court:'Le professeur', min:1,
    etat:function(){ return 'Corrige leurs copies'; },
    regles:['Trois personnages te rendent leur copie.', 'Pour chaque ligne, dis si la réponse est **juste** ou **fausse**.', 'Si elle est fausse, trouve la bonne réponse.', 'Attention : une copie peut n\'avoir aucune erreur, ou que des erreurs !'],
    ouvrir:profNouvelle
  });
