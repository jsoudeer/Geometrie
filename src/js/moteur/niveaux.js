  /* ===================== UN NIVEAU PAR THÈME (« À mon niveau ») =====================
     Entrée par défaut du menu : chaque thème (DOMAINS, noyau.js) a SON niveau (Facile, Moyen, Difficile), mémorisé
     sur l'appareil (clé geo_dom_levels). On peut être en Difficile en Calcul et en Facile en Mesures.
       - il MONTE après NIV_UP bonnes réponses d'affilée dans ce thème ;
       - il DESCEND quand NIV_DOWN des NIV_WINDOW dernières réponses du thème sont fausses ;
       - après un changement, le compte repart de zéro (pas de yo-yo sur une seule réponse) ;
       - Mon espace (espace.js) permet de le choisir à la main, et de le garder (`fixe`).
     Choisir Facile, Moyen ou Difficile dans le menu impose ce niveau à tous les thèmes (rien ne bouge alors) ; le
     Chronométré et le mode Manuel utilisent le niveau choisi sur leur écran. `globalLevel` (orchestrateur.js) reste le
     niveau de la question AFFICHÉE : les activités n'ont rien à savoir de tout ceci. */
  var NIV_UP = 4, NIV_WINDOW = 5, NIV_DOWN = 3;
  var levelMode = 'auto';       // 'auto' : un niveau par thème | 'fixed' : le même partout (menu Facile / Moyen / Difficile)
  var domLevels = null;         // { idThème: { lv:0-2, last:[1,0,…] } }
  var pendingLevelToast = null; // annoncé avec la question suivante (pas par-dessus la correction)
  function nivSave(){ stockEcrire('geo_dom_levels', JSON.stringify(domLevels)); }
  // Premier passage : on part de ce que l'historique montre déjà (10 dernières réponses du thème à chaque niveau).
  function nivFromHistory(id){
    var best = 0;
    [0,1,2].forEach(function(lv){
      var l = (progEvents || []).filter(function(e){ return e[1]===id && e[4]===lv; }).slice(-10);
      if(l.length < 5) return;
      var r = l.reduce(function(s, e){ return s + e[5]; }, 0) / l.length;
      if(r >= 0.8) best = Math.max(best, Math.min(2, lv + 1)); else if(r >= 0.6) best = Math.max(best, lv);
    });
    return best;
  }
  function nivLoad(){
    var raw = {};
    try{ raw = JSON.parse(stockLire('geo_dom_levels') || '{}') || {}; }catch(e){}
    domLevels = {};
    DOMAINS.forEach(function(d){
      var o = raw[d.id], ok = o && o.lv >= 0 && o.lv <= 2;
      domLevels[d.id] = { lv: ok ? Math.floor(o.lv) : nivFromHistory(d.id), last: ok && Array.isArray(o.last) ? o.last.slice(-NIV_WINDOW) : [] };
      if(ok && o.fixe) domLevels[d.id].fixe = 1;      // « garder ce niveau » (Mon espace, espace.js)
    });
  }
  // Niveau choisi à la main dans Mon espace ; fixe : il ne monte et ne descend plus tout seul.
  function nivChoisir(id, lv, fixe){
    domLevel(id);
    domLevels[id] = { lv:lv, last:[] }; if(fixe) domLevels[id].fixe = 1;
    nivSave();
  }
  function nivReset(){ stockEffacer('geo_dom_levels'); nivLoad(); }
  function domLevel(id){ if(!domLevels) nivLoad(); return domLevels[id] ? domLevels[id].lv : 0; }
  // Pour les jeux qui font toujours du calcul : le niveau en maths de la classe ouverte, même quand une autre matière l'est.
  function domLevelMaths(th){
    if((THEMES_ABSENTS['maths-' + PARCOURS.split('-')[1]] || []).indexOf(th) !== -1) th = 'calcul';
    if(/^maths/.test(PARCOURS)) return domLevel(th);
    var o, n; try{ o = JSON.parse(stockLire('geo_dom_levels', 'maths-' + PARCOURS.split('-')[1]) || '{}'); }catch(e){}
    n = o && o[th] && o[th].lv; return n === 1 || n === 2 ? n : 0;
  }
  // Thème d'une activité { key, type }.
  function unitDomain(u){
    if(u.type){ var d = quizTypeById(u.type); return d ? quizDomainId(d) : DOMAINS[DOMAINS.length-1].id; }
    return domainOrFallback((familyDef(u.key) || {}).domain);
  }
  // Niveau auquel poser une activité maintenant.
  function levelFor(u){
    return (levelMode === 'auto' && appMode === 'auto' && practiceMode !== 'countdown') ? domLevel(unitDomain(u)) : globalLevel;
  }
  // Toutes les activités posables maintenant, chacune à SON niveau : [{ key, type, id, lv }].
  function levelUnits(){
    var units = [];
    FAMILIES.forEach(function(f){
      if(f.key==='qcm') QCM_TYPE_DEFS.forEach(function(d){
        var u = { key:'qcm', type:d.id, id:'qcm|' + d.id }; u.lv = levelFor(u);
        if(M4_LEVELS[u.lv].types.indexOf(d.id) !== -1) units.push(u);
      });
      else { var v = { key:f.key, type:null, id:f.key }; v.lv = levelFor(v); if(familyAvailable(f, v.lv)) units.push(v); }
    });
    return units;
  }
  // Appelé à chaque réponse (onPracticeAnswered) : fait monter ou descendre le niveau du thème de la question.
  function nivRecord(correct){
    if(levelMode !== 'auto' || appMode !== 'auto' || practiceMode === 'countdown') return;
    nivNoter(progDomain(currentFamily, currentFamily==='qcm' && m4Current ? m4Current.domain : null), globalLevel, correct);
  }
  // id : thème, lv : niveau de la question posée
  function nivNoter(id, lv, correct){
    if(!domLevels) nivLoad();
    var o = domLevels[id];
    if(!o || o.fixe || o.lv !== lv) return;
    o.last.push(correct ? 1 : 0); if(o.last.length > NIV_WINDOW) o.last.shift();
    var dom = DOMAINS.filter(function(d){ return d.id===id; })[0], tail = o.last.slice(-NIV_UP);
    var wrong = o.last.filter(function(x){ return !x; }).length;
    if(o.lv < 2 && tail.length === NIV_UP && tail.every(Boolean)){
      o.lv++; o.last = []; pendingLevelToast = '⬆️ ' + dom.short + ' : tu passes en ' + LEVEL_NAMES[o.lv] + ', bravo !';
    } else if(o.lv > 0 && wrong >= NIV_DOWN){
      o.lv--; o.last = []; pendingLevelToast = '💪 ' + dom.short + ' : on reprend en ' + LEVEL_NAMES[o.lv] + ' pour bien s\'entraîner.';
    }
    nivSave();
  }
  // « ●●○ » à côté du nom de l'activité : le niveau de la question (seulement quand il change d'un thème à l'autre).
  function levelDots(lv){ return '●●●'.slice(0, lv + 1) + '○○○'.slice(0, 2 - lv); }
  function updateLevelPill(){
    var p = document.getElementById('level-pill'); if(!p) return;
    p.hidden = !(levelMode === 'auto' && appMode === 'auto' && practiceMode !== 'countdown');
    p.textContent = levelDots(globalLevel);
    p.setAttribute('role', 'img'); p.setAttribute('aria-label', 'Niveau ' + LEVEL_NAMES[globalLevel]); p.title = 'Niveau ' + LEVEL_NAMES[globalLevel];
    if(pendingLevelToast){ showSmallToast(pendingLevelToast); pendingLevelToast = null; }
  }
