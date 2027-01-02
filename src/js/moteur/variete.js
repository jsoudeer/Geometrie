  /* ===================== VARIÉTÉ : ne pas retomber toujours sur la même chose =====================
     Deux mémoires, pour que le jeu change d'une question à l'autre ET d'un jour à l'autre :
       1) LES CONTENUS (moinsVus) : chaque ligne d'une banque, chaque étiquette à trier ou à relier a une empreinte. On tire
          d'abord ce qui n'a jamais été vu, puis ce qui a été vu il y a le plus longtemps. Les empreintes des questions posées
          sont gardées sur l'appareil (geo_vus, les VUS_MAX dernières) ; pendant un tirage à graine (withSeed), on repart de zéro.
       2) LES ACTIVITÉS (activiteSuivante) : chacune sort une fois avant qu'aucune ne revienne, en commençant par celles faites il
          y a le plus longtemps (historique de progression). Jamais deux fois de suite le même thème quand on a le choix, et les
          activités d'un même sujet (SUJETS : quatre sur l'électricité…) sont écartées les unes des autres. */
  var VUS_MAX = 600;
  function vusNeuf(){ return { t:{}, n:0, pris:[], liste:[] }; }
  var VUS = vusNeuf();
  (function(){
    try{ JSON.parse(stockLire('geo_vus') || '[]').forEach(function(h){ if(typeof h === 'string'){ VUS.t[h] = ++VUS.n; VUS.liste.push(h); } }); }catch(e){}
  })();
  function vuCle(s){ var h = 2166136261; for(var i=0;i<s.length;i++){ h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36); }
  // k éléments de la liste : les jamais vus d'abord, puis, au hasard, parmi la moitié la plus ancienne.
  function moinsVus(cle, liste, k){
    var l = shuffle(liste.map(function(x, i){ var h = vuCle(cle + '|' + (typeof x === 'string' ? x : JSON.stringify(x, function(c, v){ return typeof v === 'function' ? 'f' + i : v; }))); return { x:x, h:h, t:VUS.t[h] || 0 }; }));
    k = Math.min(k, l.length);
    var neufs = l.filter(function(o){ return !o.t; }).slice(0, k), vus = l.filter(function(o){ return o.t; }).sort(function(a, b){ return a.t - b.t; }), reste = k - neufs.length;
    if(reste) neufs = neufs.concat(shuffle(vus.slice(0, Math.max(reste, Math.ceil(vus.length/2)))).slice(0, reste));
    neufs.forEach(function(o){ VUS.t[o.h] = ++VUS.n; VUS.pris.push(o.h); });
    return shuffle(neufs).map(function(o){ return o.x; });
  }
  // La question vient d'être posée pour de vrai : on retient ce qu'elle contient.
  function vusRetenir(){
    if(!VUS.pris.length) return;
    var p = VUS.pris; VUS.pris = [];
    VUS.liste = VUS.liste.filter(function(h){ return p.indexOf(h) === -1; }).concat(unique(p)).slice(-VUS_MAX);
    stockEcrire('geo_vus', JSON.stringify(VUS.liste));
  }

  // Activités qui parlent de la même chose : jamais rapprochées.
  var SUJETS = (function(){
    var o = {}; [
      'clock-lire clock-regler heure horlogeChoix', 'dureeCalcul dureeConvertir duree', 'addition soustractionPosee poser', 'tables tablesMul tableMul multiplier mult25 mult11a19 diviser',
      'monnaie centimes prixVirgule payer prixRendre plusAvantageux', 'atelier-sym atelier-axe symVisuel symVrai axesNombre', 'atelier-fraction fraction fracLire fracEntier', 'codage decodage programmer robotSuivre caseArrivee',
      'coord coordFind coordPoint', 'suiteFormes motifs suiteNombres suiteRegle motifGrandit', 'tableau diagramme courbe', 'net solideNom solideCompte solidesProps empiler boiteCubes', 'measure estimate mesures convertir', 'masses balance2 plusLourd peser tare',
      'circuit conducteur electrique electricite', 'besoinsPlante partiesPlante', 'glaceEau fondre etatsEau melanges', 'robot programmation trajetPlan', 'melanger chaudesFroides clairFonce', 'periodes histoireDates siecles autrefois',
      'quiVitOu queMange sensAnimaux petitsAnimaux classer chaines milieux', 'villesMonde drapeaux europe france continents', 'climats paysages paysageCarte reliefs', 'reglesClasse queFerais harcelement ideesFaites', 'hygiene dents manger aliments',
      'dicteeChoix dicteeMots dicteePhrases', 'typesPhrases estPhrase', 'contraires synonymes', 'nombresEn prixEn'
    ].forEach(function(s, i){ s.split(' ').forEach(function(id){ o[id] = 's' + i; }); });
    return o;
  })();
  function sujetDe(u){ var id = u.type || u.key; return SUJETS[id] || id; }
  var TOURS = {}, ACT = { t:null, n:0, sujets:[], theme:null };      // ACT.t : quand chaque activité a été posée pour la dernière fois
  function actVue(id){
    if(!ACT.t){ ACT.t = {}; var d = (progEvents || []).length; ACT.sujets = (progEvents || []).slice(-10).map(function(e){ return sujetDe({ key:e[2], type:e[2] === 'qcm' ? e[3] : null }); }); (progEvents || []).forEach(function(e, i){ ACT.t[e[2] === 'qcm' ? 'qcm|' + e[3] : e[2]] = i - d; }); }
    return ACT.t[id] === undefined ? -Infinity : ACT.t[id];
  }
  function actDepuis(id){ return ACT.n - actVue(id); }      // nombre de questions depuis la dernière fois (jamais faite : infini)
  // Une activité vient d'être posée (tirage, séance, révision ou jeu).
  function actNoter(u){ var id = u.type ? 'qcm|' + u.type : u.key; actVue(id); ACT.t[id] = ++ACT.n; ACT.sujets.push(sujetDe(u)); ACT.sujets = ACT.sujets.slice(-10); ACT.theme = unitDomain(u); }
  // De la plus ancienne à la plus récente, avec un peu de hasard : l'ordre change à chaque tour, sans rapprocher deux passages.
  function parAnciennete(units){
    var l = shuffle(units.slice()).sort(function(a, b){ var x = actVue(a.id), y = actVue(b.id); return x === y ? 0 : x - y; }), n = l.length;
    return l.map(function(u, i){ return [i + rnd()*n*0.6, u]; }).sort(function(a, b){ return a[0] - b[0]; }).map(function(x){ return x[1]; });
  }
  // cle : un tour par liste (« tout », ou un thème du mode Manuel)
  function activiteSuivante(cle, units){
    var sig = units.map(function(u){ return u.id; }).sort().join(','), T = TOURS[cle];
    if(!T || T.sig !== sig || !T.reste.length) T = TOURS[cle] = { sig:sig, reste:parAnciennete(units) };
    var loin = Math.min(10, Math.floor(units.length/4)), proches = loin ? ACT.sujets.slice(-loin) : [], l = T.reste;
    function cherche(f){ for(var i=0;i<l.length;i++) if(f(l[i])) return i; return -1; }
    var k = cherche(function(u){ return proches.indexOf(sujetDe(u)) === -1 && unitDomain(u) !== ACT.theme; });
    if(k < 0) k = cherche(function(u){ return proches.indexOf(sujetDe(u)) === -1; });
    if(k < 0) k = cherche(function(u){ return u.id !== lastUnitId; });
    return l.splice(Math.max(0, k), 1)[0];
  }
