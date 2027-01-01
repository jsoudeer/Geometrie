  /* ===================== APPLICATION INSTALLÉE DEPUIS UN MAGASIN (Android, iPhone) =====================
     Le même jeu, dans une application Capacitor (dossier app/, page écrite par `tools/build.py --app`). Sur le site, ce
     fichier ne fait rien. Dans l'application :
       1) la progression est recopiée dans la mémoire du téléphone (le système peut vider celle de la page) et remise si besoin ;
       2) « Enregistrer un fichier » ouvre la feuille de partage (une page ne peut pas télécharger dans une application) ;
       3) le bouton Retour d'Android ferme ce qui est ouvert, puis revient à l'écran d'avant, à l'accueil, puis quitte. */
  var NATIF = window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform() ? window.Capacitor.Plugins : null;
  // Copie dans un fichier, proposée au partage (Fichiers, Drive, message…). Renvoie une promesse.
  function natifPartager(nom, texte){
    return NATIF.Filesystem.writeFile({ path:nom, data:texte, directory:'CACHE', encoding:'utf8' })
      .then(function(r){ return NATIF.Share.share({ title:nom, files:[r.uri] }); });
  }
  if(NATIF) (function(){
    var attente = null;
    function copier(){ clearTimeout(attente); attente = null; NATIF.Preferences.set({ key:'kvb', value:JSON.stringify(saveObjet(stockTout(), new Date().toISOString())) }); }
    stockEcoute = function(){ if(!attente) attente = setTimeout(copier, 2000); };
    document.addEventListener('visibilitychange', function(){ if(document.visibilityState === 'hidden'){ progSave(); copier(); } });
    if(!stockLire('geo_stars') && !stockLire('geo_history')) NATIF.Preferences.get({ key:'kvb' }).then(function(r){
      var o; try{ o = saveParse(r.value); }catch(e){ return; }      // première installation : pas de copie
      try{ stockRemplacer(o.data, o.v, null); }catch(e){ return; }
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
