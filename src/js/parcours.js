  /* ===================== CLASSES, MATIÈRES, PARCOURS =====================
     Un PARCOURS = une matière dans une classe, désigné par « matière-classe » (maths-ce1, francais-ce2…).
     Un seul est ouvert à la fois (PARCOURS) ; en ouvrir un autre recharge le jeu (parcoursOuvrir) : ses thèmes, ses activités et
     ses résultats remplacent ceux du précédent.
     L'accueil (accueil.js) et Mon espace (espace.js) montrent TOUTES les cases de la grille ; seules celles de
     PARCOURS_PRETS s'ouvrent. Ouvrir une case = écrire ses activités, puis l'ajouter ici.
     Chaque matière a deux guides, un par clan : leur image en pied sert d'illustration (sauf si une image
     « monde-<matière> » existe, voir UI_IMG). */
  var CLASSES = [{ id:'cp', nom:'CP' }, { id:'ce1', nom:'CE1' }, { id:'ce2', nom:'CE2' }, { id:'cm1', nom:'CM1' }, { id:'cm2', nom:'CM2' }];
  var MATIERES = [
    { id:'maths',      nom:'Maths',      icone:'🔢', quoi:'Nombres, calcul, formes', guide:{ cats:'cat10', brainrot:'br56' } },
    { id:'francais',   nom:'Français',   icone:'📖', quoi:'Lire, écrire, les mots',  guide:{ cats:'cat04', brainrot:'br59' } },
    { id:'decouverte', nom:'Découverte', icone:'🌍', quoi:'Sciences, histoire, géo', guide:{ cats:'cat45', brainrot:'br57' } },
    { id:'anglais',    nom:'Anglais',    icone:'💬', quoi:'Écouter et comprendre', guide:{ cats:'cat07', brainrot:'br29' } }
  ];
  // PARCOURS_PRETS, PARCOURS : stockage.js
  function parcoursPret(id){ return PARCOURS_PRETS.indexOf(id) !== -1; }
  function parcoursNom(id){ var t = id.split('-'); function nom(l, x){ return l.filter(function(o){ return o.id === x; })[0].nom; } return nom(MATIERES, t[0]) + ' ' + nom(CLASSES, t[1]); }
  function parcoursOuvrir(id, ecran){
    if(id === PARCOURS){ showTab(ecran === 'practice' ? lastPracticeTab : ecran); return; }
    bilanGarder(); stockOuvrir({ parcours:id, ecran:ecran });
  }
  // Classe choisie à l'accueil (gardée d'un jour à l'autre).
  var classeChoisie = stockLire('geo_classe') || 'ce1';
  function classeChoisir(id){ classeChoisie = id; stockEcrire('geo_classe', id); }

  /* ---- Images d'interface (facultatives) ----
     UI_IMG (images-data.js, écrit par tools/embed.py à partir de assets/ui/<nom>.png). Tant qu'une image n'existe pas,
     l'emoji prévu s'affiche : on peut donc les ajouter une par une. Noms et tailles : IMAGES_INTERFACE.md. */
  function uiPicto(nom, emoji, cls){
    var e;
    if(UI_IMG[nom]){ e = document.createElement('img'); e.src = UI_IMG[nom]; e.alt = ''; }
    else { e = document.createElement('span'); e.textContent = emoji; }
    e.className = 'ui-picto' + (UI_IMG[nom] ? ' ui-vraie' : '') + (cls ? ' ' + cls : '');
    e.setAttribute('aria-hidden', 'true');
    return e;
  }
  // Une image de fond, donnée à la mise en forme par une variable CSS (none tant qu'elle n'existe pas).
  function uiFond(elem, variable, nom){ elem.style.setProperty(variable, UI_IMG[nom] ? 'url("' + UI_IMG[nom] + '")' : 'none'); }
