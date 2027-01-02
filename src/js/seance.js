  /* ===================== MÉMOIRE DES ERREURS + SÉANCE DU JOUR =====================
     1) MÉMOIRE (clé geo_memo) : une activité ratée est à revoir LE LENDEMAIN. Réussie ce jour-là, elle est à revoir
        3 jours, puis 7, puis 15 jours plus tard ; réussie à chaque fois, elle est acquise et sort de la liste. Ratée à
        nouveau : on recommence au lendemain. Toutes les réponses comptent (séance, Aléatoire, Révision, Manuel, chrono).
     2) SÉANCE DU JOUR (mode « Séance », clé geo_seance) : 10 questions choisies pour apprendre, pas pour faire le tour :
          - jusqu'à 2 « notions suivies » (🎯), parmi celles qui sont vraiment ratées (moins de 80 %), 2 fois chacune, les mêmes
            d'un jour à l'autre jusqu'à ce qu'elles soient acquises (3 séances au plus, puis elles se reposent) ;
          - jusqu'à 3 activités à revoir (🔁), prévues par la mémoire ;
          - 1 activité jamais faite (✨) ;
          - des activités bien réussies pour commencer et finir en confiance ;
          - le reste : ce qui n'a pas été fait depuis le plus longtemps, jamais deux activités du même sujet (variete.js).
        Une question ratée est reposée 4 questions plus loin (3 au minimum), une seule fois, et 2 reprises par séance au
        plus : on ne l'enferme pas dans ce qu'elle rate. Première séance du jour finie : +5 ⭐.
     3) DÉMARRAGE : la séance si elle n'est pas faite aujourd'hui, sinon Aléatoire.
     Aléatoire utilise la même mémoire : voir progNudgePick (progression.js). */
  var MEMO_DAYS = [1, 3, 7, 15];
  var SEANCE_N = 10, SEANCE_BONUS = 5, SEANCE_RETRY_GAP = 4, SEANCE_RETRY_MIN = 3, SEANCE_RETRY_MAX = 2, FOCUS_N = 2, FOCUS_MAX_SEANCES = 3, FOCUS_SOUS = 0.8, LIBRE_RETRY_GAP = 8;
  function dayNumber(){ var d = new Date(); return Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / 86400000); }

  // ---- 1) mémoire ----
  var memo = {};   // { idActivité: { due:jour, step:0-3 } }
  (function memoLoad(){
    try{
      var raw = JSON.parse(stockLire('geo_memo') || '{}') || {};
      Object.keys(raw).forEach(function(k){ var o = raw[k]; if(o && o.due > 0 && o.step >= 0) memo[k] = { due:Math.floor(o.due), step:Math.min(MEMO_DAYS.length - 1, Math.floor(o.step)) }; });
    }catch(e){ memo = {}; }
  })();
  function memoSave(){ stockEcrire('geo_memo', JSON.stringify(memo)); }
  function memoIsDue(id){ return !!(memo && memo[id] && memo[id].due <= dayNumber()); }
  function memoDueList(units){
    return units.filter(function(u){ return memoIsDue(u.id); }).sort(function(a, b){ return (memo[a.id].due - memo[b.id].due) || (memo[a.id].step - memo[b.id].step) || (a.id < b.id ? -1 : 1); });
  }
  // Activités ratées à reposer un peu plus loin en Aléatoire : [{ id, key, type, wait }] (wait = questions à laisser passer).
  var retryQueue = [], retryShown = null;
  function memoRecord(correct){
    var id = lessonUnitNow(); if(!id) return;
    memoNoter(id, correct);
    retryQueue = retryQueue.filter(function(q){ return q.id !== id; });      // revenue d'elle-même entre-temps : on repart de là
    if(!correct && appMode === 'auto' && practiceMode === 'free' && retryShown !== id && retryQueue.length < 3)
      retryQueue.push({ id:id, key:currentFamily, type:currentFamily === 'qcm' ? m4Current.typeId : null, wait:LIBRE_RETRY_GAP });
    retryShown = null;
  }
  function memoNoter(id, correct){
    var o = memo[id], today = dayNumber();
    if(!correct) memo[id] = { due:today + MEMO_DAYS[0], step:0 };
    else if(o && o.due <= today){
      if(o.step + 1 >= MEMO_DAYS.length) delete memo[id];
      else { o.step++; o.due = today + MEMO_DAYS[o.step]; }
    }
    memoSave();
  }

  // ---- 2) séance ----
  var seance = null;                                              // { plan:[{id,key,type,why,retry}], i, res:[], done:bool, retries }
  var seanceInfo = { day:0, doneDay:0, focus:[] };                // focus : [{ id, n }] (n = séances où la notion a été suivie)
  (function seanceLoad(){
    try{
      var raw = JSON.parse(stockLire('geo_seance') || '{}') || {};
      seanceInfo.doneDay = +raw.doneDay || 0;
      if(Array.isArray(raw.focus)) seanceInfo.focus = raw.focus.filter(function(f){ return f && typeof f.id === 'string'; }).map(function(f){ return { id:f.id, n:+f.n || 0 }; }).slice(0, FOCUS_N);
      // une séance commencée aujourd'hui reprend où elle en était
      if(raw.cur && raw.day === dayNumber() && Array.isArray(raw.cur.plan) && Array.isArray(raw.cur.res)){ seance = raw.cur; seanceInfo.day = raw.day; }
    }catch(e){}
  })();
  function seanceSave(){
    stockEcrire('geo_seance', JSON.stringify({ day:seanceInfo.day, doneDay:seanceInfo.doneDay, focus:seanceInfo.focus, cur:(seance && !seance.done) ? seance : null }));
  }
  function seanceDoneToday(){ return seanceInfo.doneDay === dayNumber(); }
  // La même chose pour un parcours qui n'est pas ouvert (accueil).
  function seanceFaite(parcours){ if(parcours === PARCOURS) return seanceDoneToday(); try{ return +JSON.parse(stockLire('geo_seance', parcours) || '{}').doneDay === dayNumber(); }catch(e){ return false; } }
  function seanceActive(){ return appMode === 'auto' && practiceMode === 'seance'; }
  // Acquise : au moins 4 bonnes réponses sur les 5 dernières (à son niveau actuel).
  function focusMastered(u){ var l = progUnitEvents(u).slice(-5); return l.length >= 5 && progRate(l) >= 0.8; }
  function seanceFocus(units){
    var byId = {}; units.forEach(function(u){ byId[u.id] = u; });
    var put = [];                                                 // notions abandonnées pour l'instant (acquises, ou suivies assez longtemps)
    seanceInfo.focus = seanceInfo.focus.filter(function(f){
      var keep = byId[f.id] && !focusMastered(byId[f.id]) && f.n < FOCUS_MAX_SEANCES; if(!keep) put.push(f.id); return keep; });
    var used = seanceInfo.focus.map(function(f){ return f.id; }), doms = seanceInfo.focus.map(function(f){ return unitDomain(byId[f.id]); });
    var cand = units.filter(function(u){ return used.indexOf(u.id) === -1 && put.indexOf(u.id) === -1; }).map(function(u){
      var l = progUnitEvents(u).slice(-REVIEW_RECENT); return { u:u, n:l.length, r:l.length ? progRate(l) : 1, x:rnd() };
    }).filter(function(c){ return c.n >= 2 && c.r < FOCUS_SOUS && !focusMastered(c.u) && actDepuis(c.u.id) > units.length; });      // une notion suivie se repose ensuite
    // d'abord les moins réussies parmi celles déjà essayées 3 fois
    cand.sort(function(a, b){ return ((b.n >= 3) - (a.n >= 3)) || (a.r - b.r) || (a.x - b.x); });
    while(seanceInfo.focus.length < FOCUS_N && cand.length){
      var k = 0; while(k < cand.length && doms.indexOf(unitDomain(cand[k].u)) !== -1) k++;     // deux thèmes différents
      var c = cand.splice(k < cand.length ? k : 0, 1)[0];
      seanceInfo.focus.push({ id:c.u.id, n:0 }); doms.push(unitDomain(c.u));
    }
    seanceInfo.focus.forEach(function(f){ f.n++; });
    return seanceInfo.focus.map(function(f){ return byId[f.id]; });
  }
  function seanceBuild(){
    var units = levelUnits(), used = {}, suj = {};
    function item(u, why){ used[u.id] = suj[sujetDe(u)] = 1; return { id:u.id, key:u.key, type:u.type, why:why }; }
    // k activités de la liste, les plus anciennes d'abord, sans deux fois le même sujet (sauf s'il n'y a plus que ça)
    function prendre(list, k, why){
      var l = parAnciennete(list.filter(function(u){ return !used[u.id]; })), o = [];
      [0, 1].forEach(function(tour){ l.forEach(function(u){ if(o.length < k && !used[u.id] && (tour || !suj[sujetDe(u)])) o.push(item(u, why)); }); });
      return o;
    }
    var focus = seanceFocus(units).map(function(u){ return item(u, 'suivi'); });
    var due = memoDueList(units).filter(function(u){ return !used[u.id]; }).slice(0, 3).map(function(u){ return item(u, 'raté'); });
    var neuf = prendre(units.filter(function(u){ return !progUnitEvents(u, null).length; }), 1, 'nouveau');
    var easyPool = units.filter(function(u){ var l = progUnitEvents(u).slice(-REVIEW_RECENT); return l.length >= 2 && progRate(l) >= 0.8; });
    var need = SEANCE_N - 2 * focus.length - due.length - neuf.length;
    var easy = prendre(easyPool, need, 'réussi'), rest = prendre(units, need - easy.length, '');
    var fill = easy.concat(rest), plan = new Array(SEANCE_N);
    // on commence et on finit en confiance ; les notions suivies sont espacées (2e et 6e, 4e et 8e questions)
    plan[0] = fill.shift(); plan[SEANCE_N - 1] = fill.shift();
    if(focus[0]){ plan[1] = focus[0]; plan[5] = Object.assign({}, focus[0]); }
    if(focus[1]){ plan[3] = focus[1]; plan[7] = Object.assign({}, focus[1]); }
    var others = due.concat(neuf, fill);
    for(var i=0;i<SEANCE_N;i++) if(!plan[i]) plan[i] = others.shift() || item(pick(units), '');
    seance = { plan:plan, i:0, res:[], answered:false, done:false, retries:0 };
    seanceInfo.day = dayNumber();
    seanceSave();
  }
  // Question à poser maintenant ; null = séance finie (le bilan est affiché). Appelée par nextPracticeQuestion.
  function seancePick(){
    if(seance && seance.done && seanceInfo.day === dayNumber()){ showSeanceResults(true); return null; }   // déjà finie : son bilan, « Encore une séance » en relance une
    if(!seance || seanceInfo.day !== dayNumber()) seanceBuild();
    if(seance.answered){ seance.i++; seance.answered = false; }
    if(seance.i >= seance.plan.length){ seanceFinish(); return null; }
    seanceSave();
    showSeanceResults(false);
    return seance.plan[seance.i];
  }
  // Activité retirée de la configuration ou plus proposée à ce niveau : on la remplace.
  function seanceFix(it){
    var units = levelUnits();
    if(units.some(function(u){ return u.id === it.id; })) return it;
    var u = pick(units.filter(function(x){ return !seance.plan.some(function(p){ return p.id === x.id; }); })) || pick(units);
    return (seance.plan[seance.i] = { id:u.id, key:u.key, type:u.type, why:'' });
  }
  function seanceRecord(correct){
    if(!seanceActive() || !seance || seance.answered) return;
    var it = seance.plan[seance.i]; if(!it) return;
    seance.answered = true; seance.res.push(correct ? 1 : 0);
    if(!correct && !it.retry && seance.retries < SEANCE_RETRY_MAX){
      var last = seance.plan.length - 1, at = Math.min(seance.i + SEANCE_RETRY_GAP, last);
      if(at - seance.i >= SEANCE_RETRY_MIN){
        // elle prend la place de la question la moins importante encore à venir : la séance reste à 10 questions
        var order = ['réussi', '', 'nouveau', 'suivi', 'raté'], drop = -1, best = 99;
        for(var k=seance.i + 1;k<=last;k++){ var p = order.indexOf(seance.plan[k].why); if(!seance.plan[k].retry && p < best){ best = p; drop = k; } }
        var times = seance.plan.filter(function(x){ return x.id === it.id; }).length;     // notion suivie, déjà posée 2 fois dans la séance : jamais une 3e
        if(times === 1 && drop !== -1){
          seance.plan.splice(drop, 1); at = Math.min(at, seance.plan.length);
          seance.plan.splice(at, 0, { id:it.id, key:it.key, type:it.type, why:'raté', retry:true });
          seance.retries++;
        }
      }
    }
    seanceSave(); updateSeancePill();
  }
  // « Nouvelle activité » : la question passée revient en fin de séance (une fois), sinon elle est remplacée.
  function seanceSkip(){
    if(!seanceActive() || !seance || seance.answered) return;
    var it = seance.plan[seance.i];
    if(!it.skipped && seance.i < seance.plan.length - 1){ it.skipped = true; seance.plan.splice(seance.i, 1); seance.plan.push(it); }
    else {
      var pool = levelUnits().filter(function(u){ return !seance.plan.some(function(p){ return p.id === u.id; }); });
      if(pool.length){ var u = pick(pool); seance.plan[seance.i] = { id:u.id, key:u.key, type:u.type, why:'' }; }
    }
    seanceSave();
  }
  function updateSeancePill(){
    var p = document.getElementById('seance-pill'); if(!p) return;
    var on = seanceActive() && seance && !seance.done;
    p.hidden = !on; if(!on) return;
    p.textContent = '📅 ' + Math.min(seance.i + 1, seance.plan.length) + ' / ' + seance.plan.length;
    p.setAttribute('role', 'img'); p.setAttribute('aria-label', 'Séance du jour : question ' + Math.min(seance.i + 1, seance.plan.length) + ' sur ' + seance.plan.length);
  }
  function showSeanceResults(on){
    document.getElementById('seance-results').hidden = !on;
    document.getElementById('practice-exercise').hidden = on;
  }
  function seanceFinish(){
    var good = seance.res.reduce(function(s, x){ return s + x; }, 0), n = seance.res.length, first = !seanceDoneToday();
    seance.done = true;
    if(first){ seanceInfo.doneDay = dayNumber(); addStar(SEANCE_BONUS); }
    seanceSave();
    document.getElementById('seance-title').textContent = good === n ? '🏆 Séance parfaite !' : '🎉 Séance terminée !';
    document.getElementById('seance-score').textContent = good + ' bonne' + (good > 1 ? 's' : '') + ' réponse' + (good > 1 ? 's' : '') + ' sur ' + n + (first ? ' · +' + SEANCE_BONUS + ' ⭐ de bonus' : '');
    var dots = document.getElementById('seance-dots'); dots.innerHTML = '';
    seance.res.forEach(function(ok){ var s = document.createElement('span'); s.className = ok ? 'ok' : 'ko'; s.textContent = ok ? '✔' : '✘'; dots.appendChild(s); });
    dots.setAttribute('aria-label', good + ' réussies, ' + (n - good) + ' à revoir');
    var tomorrow = dayNumber() + 1, seen = {}, back = [];
    seance.plan.forEach(function(it){ if(!seen[it.id] && memo[it.id] && memo[it.id].due === tomorrow){ seen[it.id] = 1; back.push(unitLabel(it)); } });
    var p = document.getElementById('seance-next');
    p.hidden = !back.length; p.textContent = '🔁 Demain, on reverra : ' + back.slice(0, 4).join(', ') + (back.length > 4 ? '…' : '') + '.';
    showSeanceResults(true);
    updateSeancePill();
    playSound('good');
    document.getElementById('seance-title').focus();
  }
  function unitLabel(u){ return progActivityLabel([0, 0, u.key, u.type || '']); }
  document.getElementById('seance-free').addEventListener('click', function(){ practiceModeButton('free').click(); });
  document.getElementById('seance-again').addEventListener('click', function(){ seance = null; nextPracticeQuestion(); });
  // « Effacer ma progression » / « Effacer l'historique »
  function seanceReset(){
    memo = {}; retryQueue = []; seance = null; seanceInfo = { day:0, doneDay:0, focus:[] };
    ['geo_memo','geo_seance'].forEach(function(k){ stockEffacer(k); });
    nivReset();
    if(practiceMode === 'seance' && appMode === 'auto') nextPracticeQuestion();
  }

  // ---- 3) démarrage (dernier fichier chargé : tout le reste est prêt) ----
  setAutoLevel();                                   // première question, chaque thème à son niveau
  if(!seanceDoneToday()) practiceModeButton('seance').click();
  if(stockReprise && /^(home|espace|practice)$/.test(stockReprise)){
    // on vient de changer de classe, de matière ou de profil : pas d'écran de démarrage, on continue là où l'on allait
    document.getElementById('splash-overlay').hidden = true;
    showTab(stockReprise === 'practice' ? 'auto' : stockReprise);
  } else showTab('home');                           // on choisit d'abord sa classe et sa matière (accueil.js)
