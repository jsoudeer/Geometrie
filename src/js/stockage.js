  /* ===================== STOCKAGE : LA SEULE PORTE VERS LA MÉMOIRE DE L'APPAREIL =====================
     Tout ce que le jeu retient passe par ce fichier (aucun autre n'appelle localStorage). Chaque clé est déclarée dans
     STOCK_CLES : à quoi elle sert (part) et la forme attendue. Au démarrage, AVANT le reste du jeu :
       1) une clé abîmée est reprise dans la copie automatique, sinon effacée : le jeu démarre toujours ;
       2) les données d'une ancienne version sont mises à jour (STOCK_MIGRATIONS), une étape à la fois ;
       3) une copie automatique est faite, une par jour (les deux dernières sont gardées : kvb_auto, kvb_auto_avant).
     Plusieurs enfants (profils.js) et plusieurs parcours se partagent l'appareil : stockCle() donne le vrai nom d'une clé.
       profil 1 (le premier, celui d'avant les profils) : « geo_stars » ; les suivants : « p2:geo_stars » ;
       part 'parcours' : « geo_history » pour les maths du CE1, « geo_history@francais-cp » pour les autres.
     Le reste du jeu n'en sait rien : il demande « geo_history » et reçoit celui du profil et du parcours ouverts. On change de
     profil ou de parcours en rechargeant la page (stockOuvrir) : tout repart des bonnes données.
     Changer la forme d'une donnée = STOCK_SCHEMA + 1 et une migration de plus. Format des fichiers : SAUVEGARDE.md. */
  var APP_VERSION = '@@VERSION@@';     // src/manifest.json
  // Les parcours jouables (matière + classe). Le premier est celui d'origine : ses clés n'ont pas de suffixe.
  var PARCOURS_PRETS = ['maths-ce1', 'maths-cp', 'francais-cp', 'francais-ce1', 'decouverte-cp', 'decouverte-ce1', 'anglais-cp', 'anglais-ce1',
    'maths-ce2', 'maths-cm1', 'maths-cm2', 'francais-ce2', 'francais-cm1', 'francais-cm2', 'decouverte-ce2', 'decouverte-cm1', 'decouverte-cm2', 'anglais-ce2', 'anglais-cm1', 'anglais-cm2'];
  var STOCK_SCHEMA = 4;
  // part : 'commun' = récompenses, personnages, réglages (repris par un autre jeu de la série) ; 'parcours' = le travail scolaire.
  // forme : n = nombre entier, o = objet, l = liste, id = identifiant (ou vide), sinon les valeurs permises.
  var STOCK_CLES = {
    geo_stars:['commun','n'], geo_theme:['commun','cats|brainrot'], geo_bought:['commun','1'],
    geo_owned_cats:['commun','l'], geo_owned_brain:['commun','l'], geo_evo_cats:['commun','o'], geo_evo_brain:['commun','o'],
    geo_mascot_cats:['commun','id'], geo_mascot_brainrot:['commun','id'], geo_mascot_lv_cats:['commun','n'], geo_mascot_lv_brainrot:['commun','n'],
    geo_bt_team_cats:['commun','o'], geo_bt_team_brainrot:['commun','o'], geo_bt_adv:['commun','o'], geo_bt_diff:['commun','n'], geo_bt_mode:['commun','train|adv'],
    geo_sfx_mode:['commun','id'], geo_voix:['commun','auto|touch'], geo_guides:['commun','o'],
    geo_classe:['commun','cp|ce1|ce2|cm1|cm2'], geo_jeux:['commun','o'], geo_parcours:['commun','id'], geo_bilan:['commun','o'],
    geo_history:['parcours','l'], geo_dom_levels:['parcours','o'], geo_memo:['parcours','o'], geo_seance:['parcours','o'], geo_vus:['parcours','l'], geo_anims:['parcours','o'],
    geo_qcm_level_overrides:['parcours','o'], geo_net_level_overrides:['parcours','o'], geo_packs:['parcours','o']
  };
  // Application installée (Capacitor) : les outils du téléphone ; null sur le site (appli.js, voix.js).
  var NATIF = window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform() ? window.Capacitor.Plugins : null;
  var saveLocked = false;      // pendant une restauration, plus rien n'est écrit avant le rechargement
  var stockPanne = false;      // l'appareil refuse d'enregistrer (mémoire pleine, navigation privée)
  var stockEcoute = null;      // appelé après chaque écriture (application : copie dans la mémoire du téléphone)
  // Les profils de l'appareil : { actif, suite (prochain numéro), liste:[{ id, nom }] }. Un numéro n'est jamais réutilisé.
  var PROFILS = (function(){
    var o; try{ o = JSON.parse(localStorage.getItem('kvb_profils')); }catch(e){}
    var l = o && Array.isArray(o.liste) ? o.liste.filter(function(x){ return x && x.id > 0; }).map(function(x){ return { id:Math.floor(x.id), nom:String(x.nom || '').slice(0, 20) }; }) : [];
    if(!l.length) l = [{ id:1, nom:'' }];
    return { actif:o && l.some(function(x){ return x.id === o.actif; }) ? o.actif : l[0].id, suite:Math.max(+(o && o.suite) || 2, l.reduce(function(m, x){ return Math.max(m, x.id + 1); }, 2)), liste:l };
  })();
  function profilPrefixe(id){ return id === 1 ? '' : 'p' + id + ':'; }
  var STOCK_PREFIXE = profilPrefixe(PROFILS.actif);      // fixé au chargement : rien ne peut s'écrire chez un autre
  var PARCOURS = (function(){ var p = null; try{ p = localStorage.getItem(STOCK_PREFIXE + 'geo_parcours'); }catch(e){} return PARCOURS_PRETS.indexOf(p) !== -1 ? p : PARCOURS_PRETS[0]; })();
  function stockCle(k, parcours){
    var p = parcours || PARCOURS;
    return STOCK_PREFIXE + k + (STOCK_CLES[k] && STOCK_CLES[k][0] === 'parcours' && p !== PARCOURS_PRETS[0] ? '@' + p : '');
  }
  function stockLire(k, parcours){ try{ return localStorage.getItem(stockCle(k, parcours)); }catch(e){ return null; } }
  function stockEcrire(k, v){
    if(saveLocked) return false;
    try{
      try{ localStorage.setItem(stockCle(k), v); }
      catch(e){ stockAlleger(); localStorage.setItem(stockCle(k), v); }      // mémoire pleine : les vieilles copies automatiques laissent leur place
      stockPanne = false;
    }
    catch(e){
      if(!stockPanne){ stockPanne = true; showSmallToast('⚠️ Cet appareil n\'enregistre plus la progression (mémoire pleine ou navigation privée).'); }
      return false;
    }
    if(stockEcoute) stockEcoute();
    return true;
  }
  function stockEffacer(k, parcours){ if(saveLocked) return; try{ localStorage.removeItem(stockCle(k, parcours)); }catch(e){} if(stockEcoute) stockEcoute(); }
  function stockAlleger(){ Object.keys(localStorage).forEach(function(k){ if(/(^|:)kvb_auto_avant$/.test(k)) localStorage.removeItem(k); }); }
  // Ferme tout et recharge le jeu sur un autre profil ou un autre parcours ; ecran : où l'on arrive (stockReprise).
  function stockOuvrir(o){
    progSave();
    var ok = (!o.parcours || stockEcrire('geo_parcours', o.parcours)), pre = o.profil ? profilPrefixe(o.profil) : STOCK_PREFIXE;
    try{
      if(!ok) throw 0;
      if(o.profil){ PROFILS.actif = o.profil; stockProfils(); }
      localStorage.setItem(pre + 'kvb_reprise', o.ecran);
    }catch(e){ showSmallToast('⚠️ Cet appareil ne garde rien en mémoire (navigation privée ?) : impossible de changer.'); return; }
    saveLocked = true;
    document.body.classList.add('recharge');
    location.reload();
  }
  function stockProfils(){ localStorage.setItem('kvb_profils', JSON.stringify(PROFILS)); if(stockEcoute) stockEcoute(); }
  // L'écran demandé avant le rechargement (une seule fois), ou null : vrai démarrage.
  var stockReprise = stockLire('kvb_reprise'); stockEffacer('kvb_reprise');
  // Toutes les clés d'un profil : { vraie clé: texte }.
  function stockDuProfil(id){
    var d = {}, pre = profilPrefixe(id);
    try{ Object.keys(localStorage).forEach(function(k){ if(k !== 'kvb_profils' && (id === 1 ? /^(geo|kvb)_/.test(k) : k.indexOf(pre) === 0)) d[k] = localStorage.getItem(k); }); }catch(e){}
    return d;
  }
  function stockEffacerProfil(id){ try{ Object.keys(stockDuProfil(id)).forEach(function(k){ localStorage.removeItem(k); }); }catch(e){} if(stockEcoute) stockEcoute(); }
  // Toute la mémoire du jeu, tous profils compris (application : double dans la mémoire du téléphone).
  function stockBrut(){
    var d = {}; try{ Object.keys(localStorage).forEach(function(k){ if(/^(p\d+:)?(geo|kvb)_/.test(k) && !/kvb_(auto_avant|reprise)$/.test(k)) d[k] = localStorage.getItem(k); }); }catch(e){}
    return d;
  }
  function stockBrutRemettre(d){ Object.keys(d).forEach(function(k){ if(/^(p\d+:)?(geo|kvb)_[a-z_]+(@[a-z0-9-]+)?$/.test(k) && typeof d[k] === 'string') localStorage.setItem(k, d[k]); }); saveLocked = true; }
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
  // Ce qui est enregistré pour le profil et le parcours ouverts : { clé: texte }.
  function stockTout(parcours){
    var d = {};
    Object.keys(STOCK_CLES).forEach(function(k){ var v = stockLire(k, parcours); if(v !== null) d[k] = v; });
    return d;
  }
  // Tout le profil ouvert : { commun:{…}, parcours:{ 'maths-ce1':{…}, … } } (seulement les parcours commencés).
  function stockObjet(){
    var o = { commun:stockPart(stockTout(), 'commun'), parcours:{} };
    PARCOURS_PRETS.forEach(function(p){ var d = stockPart(stockTout(p), 'parcours'); if(Object.keys(d).length) o.parcours[p] = d; });
    return o;
  }
  // La part 'commun' ou 'parcours' de ces données.
  function stockPart(data, part){
    var d = {};
    Object.keys(data).forEach(function(k){ if(STOCK_CLES[k] && STOCK_CLES[k][0] === part) d[k] = data[k]; });
    return d;
  }
  /* Remplace des données d'un seul coup (restauration). o : { commun, parcours:{ id:{…} } } ; parcours absent ou vide : seule la
     part commune change. En cas d'échec au milieu (mémoire pleine), tout est remis comme avant et l'erreur est renvoyée.
     Ensuite plus rien ne s'écrit : recharger. */
  function stockRemplacer(o, schema){
    var avant = {}, tout = o.parcours && Object.keys(o.parcours).length > 0;
    function cles(){ var l = []; Object.keys(STOCK_CLES).forEach(function(k){ if(STOCK_CLES[k][0] === 'commun') l.push(stockCle(k)); else if(tout) PARCOURS_PRETS.forEach(function(p){ l.push(stockCle(k, p)); }); }); return l.concat(stockCle('geo_schema')); }
    cles().forEach(function(k){ avant[k] = localStorage.getItem(k); });
    try{
      cles().forEach(function(k){ localStorage.removeItem(k); });
      Object.keys(o.commun).forEach(function(k){ localStorage.setItem(stockCle(k), o.commun[k]); });
      if(tout) Object.keys(o.parcours).forEach(function(p){ Object.keys(o.parcours[p]).forEach(function(k){ localStorage.setItem(stockCle(k, p), o.parcours[p][k]); }); });
      localStorage.setItem(stockCle('geo_schema'), String(tout ? schema : STOCK_SCHEMA));
    }catch(e){
      cles().forEach(function(k){ localStorage.removeItem(k); });
      cles().forEach(function(k){ if(avant[k] !== null) localStorage.setItem(k, avant[k]); });
      throw e;
    }
    saveLocked = true;
  }
  // Étape n : fait passer les données du schéma n au schéma n + 1.
  var STOCK_MIGRATIONS = {
    1: function(){
      // l'historique désignait le thème par son rang : il porte maintenant son nom, qui ne bouge pas si on ajoute un thème
      var noms = ['formes','symetrie','repere','solides','temps','mesures','nombres','calcul','logique'];
      var h = JSON.parse(stockLire('geo_history', PARCOURS_PRETS[0]) || '[]').filter(function(e){ return Array.isArray(e) && e.length >= 6; });
      h.forEach(function(e){ if(typeof e[1] === 'number') e[1] = noms[e[1]] || 'logique'; });
      if(h.length) localStorage.setItem(STOCK_PREFIXE + 'geo_history', JSON.stringify(h));
      // la mascotte unique d'avant devient celle de son clan
      var m = stockLire('geo_mascot_id'), c = m && (/^cat/.test(m) ? 'geo_mascot_cats' : 'geo_mascot_brainrot');
      if(m && !stockLire(c)) localStorage.setItem(stockCle(c), m);
      ['geo_mascot_id','geo_fighter_display'].forEach(function(k){ localStorage.removeItem(stockCle(k)); });      // réglages disparus
    },
    2: function(){
      // les parcours d'autres jeux, gardés de côté (kvb_autres), ont maintenant leur place dans celui-ci
      var a = {}; try{ a = JSON.parse(stockLire('kvb_autres') || '{}') || {}; }catch(e){}
      PARCOURS_PRETS.forEach(function(p){ var d = a[p]; if(!d || typeof d !== 'object') return; delete a[p];
        Object.keys(d).forEach(function(k){ if(STOCK_CLES[k] && STOCK_CLES[k][0] === 'parcours' && stockValide(k, d[k]) && stockLire(k, p) === null) localStorage.setItem(stockCle(k, p), d[k]); }); });
      if(Object.keys(a).length) localStorage.setItem(stockCle('kvb_autres'), JSON.stringify(a)); else localStorage.removeItem(stockCle('kvb_autres'));
    },
    3: function(){
      // en maths, « Nombres » et « Calcul » sont partagés : Fractions, Tables et Problèmes ont leur thème. L'historique suit
      // l'activité ; le niveau atteint dans l'ancien thème est repris dans ceux qui en viennent.
      var ou = {}; [['fractions', 'atelier-fraction fraction fracComparer fracAjouter fracLire fracSoustraire fracEntier fracQuantite fracEgales fracFois decFraction decChiffre decComparer decRanger decArrondir'],
        ['tables', 'multiplier fois10 tablesMul tables tableMul mult25 mult11a19 decFois10 decFois diviser foisDizaines foisMalin division multiples'],
        ['problemes', 'monnaie barres centimes prixVirgule payer tableau diagramme vie probleme2 problemeUn problemeDeux foisPlus proportion prixRendre courbe']]
        .forEach(function(x){ x[1].split(' ').forEach(function(a){ ou[a] = x[0]; }); });
      PARCOURS_PRETS.filter(function(p){ return /^maths/.test(p); }).forEach(function(p){
        var h, n; try{ h = JSON.parse(stockLire('geo_history', p) || '[]'); }catch(e){} try{ n = JSON.parse(stockLire('geo_dom_levels', p) || '{}'); }catch(e){}
        if(Array.isArray(h) && h.length){
          h.forEach(function(e){ if(Array.isArray(e) && /^(nombres|calcul)$/.test(e[1])) e[1] = ou[e[2] === 'qcm' ? e[3] : e[2]] || e[1]; });
          localStorage.setItem(stockCle('geo_history', p), JSON.stringify(h));
        }
        if(n && typeof n === 'object' && (n.nombres || n.calcul)){
          [['fractions','nombres'], ['tables','calcul'], ['problemes','calcul']].forEach(function(x){ var d = n[x[1]]; if(d && !n[x[0]]) n[x[0]] = d.fixe ? { lv:d.lv, last:[], fixe:1 } : { lv:d.lv, last:[] }; });
          localStorage.setItem(stockCle('geo_dom_levels', p), JSON.stringify(n));
        }
      });
    }
  };
  // Les copies automatiques : { v, date, commun, parcours }. Celles d'avant les parcours rangeaient tout dans « data ».
  function stockCopies(){
    return ['kvb_auto','kvb_auto_avant'].map(function(k){
      try{
        var c = JSON.parse(stockLire(k));
        if(c && c.data) c = { v:c.v, date:c.date, commun:stockPart(c.data, 'commun'), parcours:{ 'maths-ce1':stockPart(c.data, 'parcours') } };
        return c && c.commun && c.parcours ? c : null;
      }catch(e){ return null; }
    }).filter(Boolean);
  }
  (function stockDemarre(){
    try{
      var copies = stockCopies();
      function copie(k){
        for(var i=0;i<copies.length;i++){ var c = copies[i], d = STOCK_CLES[k][0] === 'commun' ? c.commun : c.parcours[PARCOURS] || {}; if(c.v >= 2 && stockValide(k, d[k])) return d[k]; }
        return null;
      }
      Object.keys(STOCK_CLES).forEach(function(k){
        var v = stockLire(k);
        if(v === null || stockValide(k, v)) return;
        var c = copie(k); if(c !== null) localStorage.setItem(stockCle(k), c); else localStorage.removeItem(stockCle(k));
      });
      for(var s = parseInt(stockLire('geo_schema'), 10) || 1; s < STOCK_SCHEMA; s++){ STOCK_MIGRATIONS[s](); localStorage.setItem(stockCle('geo_schema'), String(s + 1)); }
      var o = stockObjet();
      if(Object.keys(o.parcours).some(function(p){ return o.parcours[p].geo_history; }) && !(copies[0] && new Date(copies[0].date).toDateString() === new Date().toDateString())){
        var vieille = stockLire('kvb_auto'), texte = JSON.stringify({ v:STOCK_SCHEMA, date:new Date().toISOString(), commun:o.commun, parcours:o.parcours });
        localStorage.removeItem(stockCle('kvb_auto_avant'));
        localStorage.setItem(stockCle('kvb_auto'), texte);
        if(vieille) localStorage.setItem(stockCle('kvb_auto_avant'), vieille);
      }
    }catch(e){}      // mémoire pleine ou interdite : le jeu marche quand même
  })();
