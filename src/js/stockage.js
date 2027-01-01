  /* ===================== STOCKAGE : LA SEULE PORTE VERS LA MÉMOIRE DE L'APPAREIL =====================
     Tout ce que le jeu retient passe par ce fichier (aucun autre n'appelle localStorage). Chaque clé est déclarée dans
     STOCK_CLES : à quoi elle sert (part) et la forme attendue. Au démarrage, AVANT le reste du jeu :
       1) une clé abîmée est reprise dans la copie automatique, sinon effacée : le jeu démarre toujours ;
       2) les données d'une ancienne version sont mises à jour (STOCK_MIGRATIONS), une étape à la fois ;
       3) une copie automatique est faite, une par jour (les deux dernières sont gardées : kvb_auto, kvb_auto_avant).
     Changer la forme d'une donnée = STOCK_SCHEMA + 1 et une migration de plus. Format des fichiers : SAUVEGARDE.md. */
  var APP_VERSION = '@@VERSION@@';     // src/manifest.json
  var PARCOURS = 'maths-ce1';          // matière + classe : la part de la sauvegarde propre à ce jeu
  var STOCK_SCHEMA = 2;
  // part : 'commun' = récompenses, personnages, réglages (repris par un autre jeu de la série) ; 'parcours' = le travail scolaire.
  // forme : n = nombre entier, o = objet, l = liste, id = identifiant (ou vide), sinon les valeurs permises.
  var STOCK_CLES = {
    geo_stars:['commun','n'], geo_theme:['commun','cats|brainrot'], geo_bought:['commun','1'],
    geo_owned_cats:['commun','l'], geo_owned_brain:['commun','l'], geo_evo_cats:['commun','o'], geo_evo_brain:['commun','o'],
    geo_mascot_cats:['commun','id'], geo_mascot_brainrot:['commun','id'], geo_mascot_lv_cats:['commun','n'], geo_mascot_lv_brainrot:['commun','n'],
    geo_bt_team_cats:['commun','o'], geo_bt_team_brainrot:['commun','o'], geo_bt_adv:['commun','o'], geo_bt_diff:['commun','n'], geo_bt_mode:['commun','train|adv'],
    geo_sfx_mode:['commun','id'], geo_voix:['commun','auto|touch'], geo_guides:['commun','o'],
    geo_classe:['commun','cp|ce1|ce2|cm1|cm2'], geo_jeux:['commun','o'],
    geo_history:['parcours','l'], geo_dom_levels:['parcours','o'], geo_memo:['parcours','o'], geo_seance:['parcours','o'], geo_anims:['parcours','o'],
    geo_qcm_level_overrides:['parcours','o'], geo_net_level_overrides:['parcours','o'], geo_packs:['parcours','o']
  };
  var saveLocked = false;      // pendant une restauration, plus rien n'est écrit avant le rechargement
  var stockPanne = false;      // l'appareil refuse d'enregistrer (mémoire pleine, navigation privée)
  var stockEcoute = null;      // appelé après chaque écriture (application : copie dans la mémoire du téléphone)
  function stockLire(k){ try{ return localStorage.getItem(k); }catch(e){ return null; } }
  function stockEcrire(k, v){
    if(saveLocked) return false;
    try{ localStorage.setItem(k, v); stockPanne = false; }
    catch(e){
      if(!stockPanne){ stockPanne = true; showSmallToast('⚠️ Cet appareil n\'enregistre plus la progression (mémoire pleine ou navigation privée).'); }
      return false;
    }
    if(stockEcoute) stockEcoute();
    return true;
  }
  function stockEffacer(k){ if(saveLocked) return; try{ localStorage.removeItem(k); }catch(e){} if(stockEcoute) stockEcoute(); }
  function stockValide(k, v){
    var f = STOCK_CLES[k] && STOCK_CLES[k][1], o;
    if(!f || typeof v !== 'string') return false;
    if(f === 'n') return /^\d{1,9}$/.test(v);
    if(f === 'id') return /^[\w-]{0,40}$/.test(v);
    if(f === 'o' || f === 'l'){
      try{ o = JSON.parse(v); }catch(e){ return false; }
      return !!o && typeof o === 'object' && Array.isArray(o) === (f === 'l');
    }
    return f.split('|').indexOf(v) !== -1;
  }
  // Tout ce qui est enregistré : { clé: texte }.
  function stockTout(){
    var d = {};
    Object.keys(STOCK_CLES).forEach(function(k){ var v = stockLire(k); if(v !== null) d[k] = v; });
    return d;
  }
  // La part 'commun' ou 'parcours' de ces données.
  function stockPart(data, part){
    var d = {};
    Object.keys(data).forEach(function(k){ if(STOCK_CLES[k] && STOCK_CLES[k][0] === part) d[k] = data[k]; });
    return d;
  }
  /* Remplace des données d'un seul coup (restauration). part : ne remplace que cette part. En cas d'échec au milieu
     (mémoire pleine), tout est remis comme avant et l'erreur est renvoyée. Ensuite plus rien ne s'écrit : recharger. */
  function stockRemplacer(data, schema, part){
    var avant = stockTout(), vieuxSchema = stockLire('geo_schema');
    function vider(p){ Object.keys(STOCK_CLES).forEach(function(k){ if(!p || STOCK_CLES[k][0] === p) localStorage.removeItem(k); }); }
    try{
      vider(part);
      Object.keys(data).forEach(function(k){ if(!part || STOCK_CLES[k][0] === part) localStorage.setItem(k, data[k]); });
      localStorage.setItem('geo_schema', String(part ? STOCK_SCHEMA : schema));
    }catch(e){
      vider(); Object.keys(avant).forEach(function(k){ localStorage.setItem(k, avant[k]); });
      if(vieuxSchema) localStorage.setItem('geo_schema', vieuxSchema);
      throw e;
    }
    saveLocked = true;
  }
  // Étape n : fait passer les données du schéma n au schéma n + 1.
  var STOCK_MIGRATIONS = {
    1: function(){
      // l'historique désignait le thème par son rang : il porte maintenant son nom, qui ne bouge pas si on ajoute un thème
      var noms = ['formes','symetrie','repere','solides','temps','mesures','nombres','calcul','logique'];
      var h = JSON.parse(stockLire('geo_history') || '[]').filter(function(e){ return Array.isArray(e) && e.length >= 6; });
      h.forEach(function(e){ if(typeof e[1] === 'number') e[1] = noms[e[1]] || 'logique'; });
      if(h.length) localStorage.setItem('geo_history', JSON.stringify(h));
      // la mascotte unique d'avant devient celle de son clan
      var m = stockLire('geo_mascot_id'), c = m && (/^cat/.test(m) ? 'geo_mascot_cats' : 'geo_mascot_brainrot');
      if(m && !stockLire(c)) localStorage.setItem(c, m);
      ['geo_mascot_id','geo_fighter_display'].forEach(function(k){ localStorage.removeItem(k); });      // réglages disparus
    }
  };
  function stockCopies(){
    return ['kvb_auto','kvb_auto_avant'].map(function(k){ try{ var c = JSON.parse(stockLire(k)); return c && c.data ? c : null; }catch(e){ return null; } }).filter(Boolean);
  }
  (function stockDemarre(){
    try{
      var copies = stockCopies();
      Object.keys(STOCK_CLES).forEach(function(k){
        var v = stockLire(k);
        if(v === null || stockValide(k, v)) return;
        var c = copies.filter(function(c){ return c.v === STOCK_SCHEMA && stockValide(k, c.data[k]); })[0];
        if(c) localStorage.setItem(k, c.data[k]); else localStorage.removeItem(k);
      });
      for(var s = parseInt(stockLire('geo_schema'), 10) || 1; s < STOCK_SCHEMA; s++){ STOCK_MIGRATIONS[s](); localStorage.setItem('geo_schema', String(s + 1)); }
      var jour = new Date().toDateString(), data = stockTout();
      if(data.geo_history && !(copies[0] && new Date(copies[0].date).toDateString() === jour)){
        var vieille = stockLire('kvb_auto'), texte = JSON.stringify({ v:STOCK_SCHEMA, date:new Date().toISOString(), data:data });
        localStorage.removeItem('kvb_auto_avant');
        localStorage.setItem('kvb_auto', texte);
        if(vieille) localStorage.setItem('kvb_auto_avant', vieille);
      }
    }catch(e){}      // mémoire pleine ou interdite : le jeu marche quand même
  })();
