  /* ===================== APPLICATION INSTALLÉE DEPUIS UN MAGASIN (Android, iPhone) =====================
     Le même jeu, dans une application Capacitor (dossier app/, page écrite par `tools/build.py --app`). Sur le site, ce
     fichier ne fait rien. Dans l'application :
       1) la progression de tous les profils est recopiée dans la mémoire du téléphone (le système peut vider celle de la page) et remise si besoin ;
       2) « Enregistrer un fichier » ouvre la feuille de partage (une page ne peut pas télécharger dans une application) ;
       3) le bouton Retour d'Android ferme ce qui est ouvert, puis revient à l'écran d'avant, à l'accueil, puis quitte.
     (NATIF, les outils du téléphone : stockage.js. La voix : voix.js.) */
  // Copie dans un fichier, proposée au partage (Fichiers, Drive, message…). Renvoie une promesse.
  function natifPartager(nom, texte){
    return NATIF.Filesystem.writeFile({ path:nom, data:texte, directory:'CACHE', encoding:'utf8' })
      .then(function(r){ return NATIF.Share.share({ title:nom, files:[r.uri] }); });
  }
  if(NATIF) (function(){
    var attente = null;
    function copier(){ clearTimeout(attente); attente = null; NATIF.Preferences.set({ key:'kvb', value:JSON.stringify({ brut:stockBrut() }) }); }
    stockEcoute = function(){ if(!attente) attente = setTimeout(copier, 2000); };
    document.addEventListener('visibilitychange', function(){ if(document.visibilityState === 'hidden'){ progSave(); copier(); } });
    if(!Object.keys(stockBrut()).some(function(k){ return /geo_(stars|history)/.test(k); })) NATIF.Preferences.get({ key:'kvb' }).then(function(r){
      try{
        var b = JSON.parse(r.value).brut;
        if(b) stockBrutRemettre(b); else { var o = saveParse(r.value); stockRemplacer(o, o.v); }      // sans « brut » : copie d'une version 0.12 ou d'avant
      }catch(e){ return; }      // première installation : pas de copie
      location.reload();
    });
    NATIF.App.addListener('backButton', function(){
      var ouvert = [].some.call(document.querySelectorAll('[id$="-overlay"]'), function(o){ return !o.hidden && o.id !== 'splash-overlay' && o.getClientRects().length; });
      if(ouvert || isMenuOpen()){ document.dispatchEvent(new KeyboardEvent('keydown', { key:'Escape', bubbles:true })); return; }
      var e = ecranCourant();
      if(e === 'battle' && !document.getElementById('bt-stage').hidden) return;      // pendant un combat : on ne le perd pas
      if(e === 'shop' || e === 'battle') revenir();
      else if(countdownRunning) quitCountdown();                                     // demande l'accord avant d'arrêter le chrono
      else if(mission) showTab(mission.jeu.ecran || 'jeu');
      else if(e === 'jeu') showTab('jeux');
      else if(e !== 'home') showTab('home');
      else NATIF.App.minimizeApp();
    });
  })();
