  /* ===================== ACCUEIL : ma classe, ma matière, les jeux, mon espace =====================
     Premier écran après « Commencer à jouer » ; on y revient avec 🏠. Tout tient dans l'écran, sans défiler.
     Les cases viennent de parcours.js. */
  function accueilRendre(){
    var zc = document.getElementById('acc-classes'), zm = document.getElementById('acc-mondes');
    if(!zc || !CLASSES) return;
    zc.innerHTML = ''; zm.innerHTML = '';
    uiFond(document.body, '--fond', 'fond-' + currentThemeKey());      // derrière l'accueil, Mon espace et les jeux
    CLASSES.forEach(function(c){
      var b = jxBouton('acc-classe', c.nom, function(){ classeChoisir(c.id); accueilRendre(); document.querySelector('.acc-classe[aria-pressed="true"]').focus(); });
      b.setAttribute('aria-pressed', c.id === classeChoisie ? 'true' : 'false');
      zc.appendChild(b);
    });
    MATIERES.forEach(function(m){ zm.appendChild(accueilCarte(m)); });
    document.getElementById('acc-jeux-etat').textContent = (JEUX.length + 1) + ' jeux avec tes personnages';
    var b = bilanParcours(PARCOURS);
    document.getElementById('acc-espace-etat').textContent = b.n ? 'Mes niveaux, ma collection' : 'Choisir mes niveaux';
  }
  function accueilCarte(m){
    var id = m.id + '-' + classeChoisie, pret = parcoursPret(id), nomC = CLASSES.filter(function(c){ return c.id === classeChoisie; })[0].nom;
    var carte = jxBouton('monde monde-' + m.id + (pret ? '' : ' bientot'), '', function(){
      if(pret){ showTab(lastPracticeTab); return; }
      carte.classList.remove('shake'); void carte.offsetWidth; carte.classList.add('shake');
      showSmallToast('🚧 ' + m.nom + ' ' + nomC + ' : en construction. Les maths du CE1 sont prêtes !');
    });
    var img = (UI_IMG['monde-' + m.id]) || (CUSTOM_IMG[m.guide[currentThemeKey()]] || {}).u;
    if(img){
      var i = document.createElement('img'); i.src = img; i.alt = ''; i.className = 'monde-perso' + (UI_IMG['monde-' + m.id] ? ' ui-vraie' : '');
      carte.appendChild(i);
    }
    var t = jxEl('span', 'monde-txt');
    t.appendChild(jxEl('b', 'monde-nom', m.nom));
    t.appendChild(jxEl('small', 'monde-quoi', m.quoi));
    carte.appendChild(t);
    if(pret){
      var bilan = bilanParcours(id), pc = Math.round(bilan.part * 100);
      carte.appendChild(jxEl('span', 'monde-etat', seanceDoneToday() ? '✔ Séance' : '📅 Séance'));
      var bar = jxEl('span', 'monde-barre'), f = jxEl('i'); f.style.width = pc + '%'; bar.appendChild(f); carte.appendChild(bar);
      carte.appendChild(jxEl('span', 'vh', ' ' + nomC + (seanceDoneToday() ? ', faite aujourd\'hui' : ', à faire aujourd\'hui') + ', avancement ' + pc + ' %'));
    } else {
      carte.appendChild(jxEl('span', 'monde-etat', '🚧 Bientôt'));
      carte.appendChild(jxEl('span', 'vh', ' ' + nomC));
    }
    return carte;
  }
  document.getElementById('acc-jeux').addEventListener('click', function(){ showTab('jeux'); });
  document.getElementById('acc-espace').addEventListener('click', function(){ showTab('espace'); });
