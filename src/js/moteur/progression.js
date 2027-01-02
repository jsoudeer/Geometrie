  /* ===================== HISTORIQUE DE PROGRESSION =====================
     Chaque réponse (bonne ou mauvaise) est enregistrée sur l'appareil
     (clé geo_history, stockage.js) : date, thème (son identifiant),  activité, niveau, résultat.
     Ils servent à :
       1) montrer les résultats de l'enfant dans les Réglages (📈 Progression) :
          un radar de synthèse, un détail par compétence, l'activité des derniers jours ;
       2) orienter les séries sans faute (paliers 20, 25, 30) : les 3 dernières
          questions sont posées dans les sujets les plus faibles (progWeakPick).
     Les compétences sont les thèmes (DOMAINS, noyau.js) : chaque famille et chaque type de quiz
     y est rangé par son champ `domain`, rien à déclarer ici pour une nouvelle activité. */
  var PROG_MAX_EVENTS = 3000;    // on garde les 3000 dernières réponses
  var PROG_RECENT = 40;          // « niveau récent » d'une compétence = ses 40 dernières réponses
  var PROG_MIN_RECENT = 5;       // en dessous, pas assez de données pour juger
  var PROG_WEAK_BELOW = 0.9;     // une compétence sous 90 % est « à travailler »

  // événement : [horodatage ms, identifiant du thème, famille, type de quiz, niveau 0-2, réussi 0/1]
  var progEvents = [];
  (function progLoad(){
    try{
      var raw = JSON.parse(stockLire('geo_history') || '[]');
      if(Array.isArray(raw)) progEvents = raw.filter(function(e){ return Array.isArray(e) && e.length >= 6; });
    }catch(e){ progEvents = []; }
  })();
  var progSaveTimer = null;
  function progSave(){
    stockEcrire('geo_history', JSON.stringify(progEvents));
  }
  function progSaveSoon(){
    clearTimeout(progSaveTimer);
    progSaveTimer = setTimeout(progSave, 400);
  }
  window.addEventListener('pagehide', progSave);

  function progDomain(family, domain){ return domainOrFallback(family==='qcm' ? domain : (familyDef(family) || {}).domain); }
  // Appelé à chaque réponse (voir onPracticeAnswered).
  function progRecord(correct){
    if(!progEvents) return;
    var fam = currentFamily, isQcm = (fam==='qcm' && m4Current);
    progNoter(progDomain(fam, isQcm ? m4Current.domain : null), fam, isQcm ? (m4Current.typeId || '') : '', globalLevel, correct);
  }
  // (aussi appelé par les jeux qui posent leurs questions sur leur propre écran : reponseNoter, jeux.js)
  function progNoter(dom, fam, type, lv, correct){
    progEvents.push([Date.now(), dom, fam, type, lv, correct ? 1 : 0]);
    if(progEvents.length > PROG_MAX_EVENTS) progEvents.splice(0, progEvents.length - PROG_MAX_EVENTS);
    progSaveSoon();
  }

  /* ---- Statistiques ---- */
  function progRate(list){
    if(!list.length) return null;
    var ok = 0; list.forEach(function(e){ ok += e[5]; });
    return ok / list.length;
  }
  function progSkillEvents(id){ return progEvents.filter(function(e){ return e[1]===id; }); }
  // Par compétence : niveau récent, niveau global, tendance.
  function progSkillStats(){
    return DOMAINS.map(function(sk, i){
      var all = progSkillEvents(sk.id), recent = all.slice(-PROG_RECENT);
      var prev = all.slice(-2*20, -20), last20 = all.slice(-20);
      var trend = 0;
      if(prev.length >= 10 && last20.length >= 10){
        var d = progRate(last20) - progRate(prev);
        trend = d > 0.08 ? 1 : (d < -0.08 ? -1 : 0);
      }
      var byLevel = [0,1,2].map(function(lv){ var l = all.filter(function(e){ return e[4]===lv; }); return { n:l.length, rate:progRate(l) }; });
      return { skill:sk, index:i, n:all.length, rateAll:progRate(all), nRecent:recent.length,
               rateRecent: recent.length >= PROG_MIN_RECENT ? progRate(recent) : null, trend:trend, byLevel:byLevel };
    });
  }

  /* ---- Défi des 20 : sujets à travailler ----
     Renvoie { key, domain } (famille à poser, et thème du quiz si key==='qcm') ou null s'il
     n'y a pas assez de données. On prend l'une des 3 compétences les plus faibles (en
     tournant pour ne pas poser 3 fois le même sujet), puis, dans cette compétence,
     l'activité la moins réussie disponible au niveau en cours. */
  function progWeakPick(){
    if(!progEvents || progEvents.length < 20) return null;
    // ACTIVITÉ par activité (une famille, ou un type de quiz précis) au niveau en cours : les moins réussies
    // sur leurs 10 dernières réponses (au moins 3), sous le seuil « à travailler ».
    var weak = progReviewUnits().map(function(u){
      var ev = progUnitEvents(u).slice(-REVIEW_RECENT); u.n = ev.length; u.rate = ev.length ? progRate(ev) : null; return u;
    }).filter(function(u){ return u.n >= 3 && u.rate < PROG_WEAK_BELOW; });
    if(!weak.length) return null;
    weak.sort(function(a,b){ return (a.rate - b.rate) || (a.id < b.id ? -1 : 1); });
    weak = weak.slice(0, 3);
    var u = pickFresh('weakunit|' + globalLevel + '|' + weak.map(function(w){ return w.id; }).join(','), weak);
    return { key:u.key, type:u.type };
  }
  /* ---- Priorité ACTIVITÉ par activité (mode Révision, mode Aléatoire, séries) ----
     Une « unité » = une activité au niveau en cours (une famille, ou un type de quiz précis).
     Poids : jamais faite à ce niveau = 3 (« nouveau ») ; sinon 0,25 + 4 × (part d'erreurs sur ses 10 dernières
     réponses) + 1 si la toute dernière était fausse (« raté ») + 1 si moins de 5 réponses (« peu fait ») + 3 si la
     mémoire des erreurs la prévoit aujourd'hui (seance.js).
     Une activité toujours réussie et bien pratiquée garde un poids faible (0,25), pour ne pas tourner en rond.
     - Révision : toutes les questions sont tirées ainsi (progReviewPick, voir plus bas) ;
     - Aléatoire : une activité ratée est reposée une fois 8 questions plus loin ; sinon environ 15 % des questions vont à une activité à travailler (nouvelle, peu faite ou ratée), le reste
       suit le tirage habituel sans remise, égal entre TOUTES les activités (progNudgePick ; à partir de 20 réponses à ce niveau ;
       jamais deux de suite rapprochées (4 questions d'écart), pas juste après une faute, pas la même activité dans les 8 dernières) ;
     - séries sans faute : les 3 questions avant un palier vont aux activités les moins réussies (progWeakPick). */
  var REVIEW_RECENT = 10, REVIEW_NEW_WEIGHT = 3, PROG_FEW = 5, NUDGE_SHARE = 0.15, NUDGE_GAP = 4, NUDGE_MEMORY = 8;
  var nudgeSince = 99, nudgeRecent = [];   // questions depuis la dernière priorité ; activités récemment mises en avant
  var reviewLast = null;
  function progReviewUnits(){ return levelUnits(); }   // niveaux.js : chaque activité au niveau de son thème
  function progUnitEvents(u, lv){
    if(lv === undefined) lv = u.lv === undefined ? globalLevel : u.lv;
    return (progEvents || []).filter(function(e){
      return (lv === null || e[4]===lv) && (u.type ? (e[2]==='qcm' && e[3]===u.type) : e[2]===u.key);
    });
  }
  function progReviewWeight(u){
    var ev = progUnitEvents(u);
    if(!ev.length) return { w:REVIEW_NEW_WEIGHT, why:'nouveau' };
    var last = ev.slice(-REVIEW_RECENT), errs = last.filter(function(e){ return !e[5]; }).length;
    var few = ev.length < PROG_FEW;
    var due = memoIsDue(u.id);                                   // prévue aujourd'hui par la mémoire (seance.js)
    var w = 0.25 + 4 * errs / last.length + (last[last.length-1][5] ? 0 : 1) + (few ? 1 : 0) + (due ? 3 : 0);
    return { w:w, why: errs || due ? 'raté' : (few ? 'peu fait' : '') };
  }
  function weightedPick(list){
    var total = list.reduce(function(s,u){ return s + u.w; }, 0), x = rnd() * total;
    for(var i=0;i<list.length;i++){ x -= list[i].w; if(x <= 0) return list[i]; }
    return list[list.length-1];
  }
  // Mode Aléatoire : null = tirage habituel ; sinon l'activité à mettre en avant (jamais deux priorités rapprochées, jamais
  // juste après une faute) :
  //  1) une activité ratée il y a 8 questions ou plus : reposée UNE fois (retryQueue, seance.js) ;
  //  2) sinon, 15 % des questions (30 % s'il y a des activités à revoir aujourd'hui) vont à une activité à revoir,
  //     nouvelle, peu faite ou ratée.
  function progNudgePick(){
    nudgeSince++;
    retryQueue.forEach(function(q){ q.wait--; });
    if(nudgeSince <= NUDGE_GAP) return null;                      // jamais deux « priorités » rapprochées
    var last = progEvents && progEvents[progEvents.length-1];
    if(last && !last[5]) return null;                             // elle vient de rater : on lui laisse souffler, pas de question difficile en plus
    var units = progReviewUnits(), ids = units.map(function(u){ return u.id; });
    retryQueue = retryQueue.filter(function(q){ return ids.indexOf(q.id) !== -1; });
    if(retryQueue.length && retryQueue[0].wait <= 0){
      var q = retryQueue.shift(); retryShown = q.id; nudgeSince = 0;
      nudgeRecent.push(q.id); if(nudgeRecent.length > NUDGE_MEMORY) nudgeRecent.shift();
      return { key:q.key, type:q.type, why:'raté' };
    }
    if(!progEvents || progEvents.length < 20) return null;        // débutant : le tirage habituel fait déjà tout découvrir
    if(rnd() >= (memoDueList(units).length ? 2 * NUDGE_SHARE : NUDGE_SHARE)) return null;
    units = units.map(function(u){ var r = progReviewWeight(u); u.w = r.w; u.why = r.why; return u; })
      .filter(function(u){ return !!u.why; });
    var rested = units.filter(function(u){ return nudgeRecent.indexOf(u.id) === -1; });   // pas la même activité en boucle (si d'autres sont à travailler)
    if(rested.length) units = rested;
    var loin = units.filter(function(u){ return actDepuis(u.id) > ids.length/3; });      // ni une activité qu'on vient de voir (variete.js)
    if(loin.length) units = loin;
    var other = units.filter(function(u){ return u.key !== lastFamily; });
    if(other.length) units = other;
    if(!units.length) return null;
    var u = weightedPick(units);
    nudgeSince = 0;
    nudgeRecent.push(u.id); if(nudgeRecent.length > NUDGE_MEMORY) nudgeRecent.shift();
    return { key:u.key, type:u.type, why:u.why };
  }
  // Révision, en deux étages, guidés par les ACTIVITÉS :
  //  1) l'écran (famille) : poids = celui de sa meilleure activité à travailler (une seule sorte de quiz ratée suffit
  //     à faire revenir le quiz, sans être noyée par la vingtaine de types maîtrisés) ; jamais deux fois de suite le
  //     même écran quand il y a le choix ;
  //  2) l'activité dans l'écran : 9 fois sur 10 parmi celles à travailler (nouvelles, peu faites, ratées).
  var reviewLastUnit = null;
  function progPickUnit(pool){
    var other = pool.filter(function(u){ return u.id !== reviewLastUnit; });
    if(other.length) pool = other;
    var toWork = pool.filter(function(u){ return !!u.why; });
    return (toWork.length && rnd() < 0.9) ? weightedPick(toWork) : weightedPick(pool);
  }
  function progReviewPick(){
    var units = progReviewUnits().map(function(u){ var r = progReviewWeight(u); u.w = r.w; u.why = r.why; return u; });
    var fams = [], byKey = {};
    units.forEach(function(u){
      var f = byKey[u.key];
      if(!f){ f = byKey[u.key] = { key:u.key, units:[], w:0 }; fams.push(f); }
      f.units.push(u);
      if(u.id !== reviewLastUnit) f.w = Math.max(f.w, u.w);
    });
    var pool = fams.filter(function(f){ return f.w > 0 && f.key !== reviewLast; });
    if(!pool.length) pool = fams.filter(function(f){ return f.w > 0; });
    if(!pool.length) pool = fams;
    var fam = weightedPick(pool);
    var u = progPickUnit(fam.units);
    reviewLast = fam.key; reviewLastUnit = u.id;
    return { key:u.key, type:u.type, why:u.why };
  }
  // thème de quiz d'un événement, retrouvée à partir de son type

  /* ---- Écran « Progression » (Réglages) ---- */
  var progTab = 0;                 // 0 synthèse · 1 détail · 2 activité
  function progPct(r){ return r===null ? '—' : Math.round(r*100) + ' %'; }
  function progMk(tag, cls, text){ var e = document.createElement(tag); if(cls) e.className = cls; if(text!==undefined) e.textContent = text; return e; }

  function progRadar(stats){
    var N = stats.length, cx = 150, cy = 150, R = 100;
    var svg = document.createElementNS(svgNS, 'svg');
    svg.setAttribute('viewBox', '-55 0 410 310'); svg.setAttribute('class', 'prog-radar'); svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', 'Radar des compétences : ' + stats.map(function(st){
      return st.skill.label + ' ' + (st.rateRecent===null ? 'pas assez de données' : progPct(st.rateRecent));
    }).join(', '));
    function pt(i, r){ var a = -Math.PI/2 + i*2*Math.PI/N; return [cx + r*Math.cos(a), cy + r*Math.sin(a)]; }
    function poly(vals, attrs){
      var pts = vals.map(function(v,i){ var p = pt(i, R*v); return p[0].toFixed(1)+','+p[1].toFixed(1); }).join(' ');
      svg.appendChild(el('polygon', Object.assign({ points:pts }, attrs)));
    }
    [0.25,0.5,0.75,1].forEach(function(k){
      var pts = []; for(var i=0;i<N;i++){ var p = pt(i, R*k); pts.push(p[0].toFixed(1)+','+p[1].toFixed(1)); }
      svg.appendChild(el('polygon', { points:pts.join(' '), fill:'none', stroke:'var(--border)', 'stroke-width':k===1?1.6:1 }));
    });
    for(var i=0;i<N;i++){ var p = pt(i, R); svg.appendChild(el('line', { x1:cx, y1:cy, x2:p[0], y2:p[1], stroke:'var(--border)', 'stroke-width':1 })); }
    // depuis le début (pointillés) puis niveau récent (rempli)
    poly(stats.map(function(st){ return st.rateAll===null ? 0 : st.rateAll; }), { fill:'none', stroke:'var(--text-soft)', 'stroke-width':1.6, 'stroke-dasharray':'4 3' });
    poly(stats.map(function(st){ return st.rateRecent===null ? 0 : st.rateRecent; }), { fill:'var(--accent)', 'fill-opacity':.28, stroke:'var(--accent)', 'stroke-width':2.4, 'stroke-linejoin':'round' });
    stats.forEach(function(st,i){
      if(st.rateRecent!==null){ var q = pt(i, R*st.rateRecent); svg.appendChild(el('circle', { cx:q[0], cy:q[1], r:3.8, fill:st.rateRecent<PROG_WEAK_BELOW ? 'var(--bad)' : 'var(--good)', stroke:'var(--surface)', 'stroke-width':1.2 })); }
      var lp = pt(i, R + 26), anchor = Math.abs(lp[0]-cx) < 8 ? 'middle' : (lp[0] > cx ? 'start' : 'end');
      var t = el('text', { x:lp[0], y:lp[1], 'text-anchor':anchor, 'font-size':11.5, 'font-weight':800, fill:'var(--text)', 'font-family':'inherit' });
      t.textContent = st.skill.icon + ' ' + st.skill.short;
      svg.appendChild(t);
      var t2 = el('text', { x:lp[0], y:lp[1] + 13, 'text-anchor':anchor, 'font-size':10.5, fill:st.rateRecent===null ? 'var(--text-soft)' : (st.rateRecent<PROG_WEAK_BELOW ? 'var(--bad)' : 'var(--good)'), 'font-weight':800, 'font-family':'inherit' });
      t2.textContent = st.rateRecent===null ? '?' : progPct(st.rateRecent);
      svg.appendChild(t2);
    });
    return svg;
  }

  function progRenderSynthese(body, stats){
    var total = progEvents.length, good = 0; progEvents.forEach(function(e){ good += e[5]; });
    var week = progEvents.filter(function(e){ return e[0] > Date.now() - 7*86400000; });
    var p = progMk('p', 'prog-summary');
    p.innerHTML = '<strong>' + total + '</strong> réponse' + (total>1?'s':'') + ' enregistrée' + (total>1?'s':'') + ' · réussite <strong>' + (total ? Math.round(100*good/total) : 0) + ' %</strong> · cette semaine : <strong>' + week.length + '</strong>';
    body.appendChild(p);
    if(!total){ body.appendChild(progMk('p', 'muted', 'Pas encore de résultats : ils apparaissent ici dès les premières réponses.')); return; }
    body.appendChild(progRadar(stats));
    var legend = progMk('p', 'muted prog-legend');
    legend.innerHTML = '<span class="prog-key recent"></span> niveau récent (40 dernières réponses) &nbsp; <span class="prog-key all"></span> depuis le début';
    body.appendChild(legend);
    var known = stats.filter(function(st){ return st.rateRecent!==null; }).sort(function(a,b){ return b.rateRecent - a.rateRecent; });
    if(known.length >= 2){
      var best = known.slice(0, 2), worst = known.slice(-2).reverse().filter(function(st){ return st.rateRecent < PROG_WEAK_BELOW; });
      var ul = progMk('ul', 'prog-points');
      ul.appendChild(progMk('li', '', '💪 Points forts : ' + best.map(function(st){ return st.skill.icon + ' ' + st.skill.short + ' (' + progPct(st.rateRecent) + ')'; }).join(', ')));
      if(!worst.length) ul.appendChild(progMk('li', '', '🌟 Tous les thèmes sont au-dessus de 90 % : bravo !'));
      body.appendChild(ul);
    }
    // activité par activité (tous niveaux) : les moins réussies, puis celles peu pratiquées au niveau en cours
    var acts = progActivityRows();
    var weakActs = acts.filter(function(a){ return a.n >= PROG_FEW && a.rate < PROG_WEAK_BELOW; }).slice(0, 5);
    var fewActs = progReviewUnits().filter(function(u){ return progUnitEvents(u).length < PROG_FEW; });
    var ul2 = progMk('ul', 'prog-points prog-acts-focus');
    ul2.appendChild(progMk('li', '', weakActs.length ? '🎯 Activités à travailler : ' + weakActs.map(function(a){ return a.label + ' (' + progPct(a.rate) + ')'; }).join(', ')
      : '🌟 Aucune activité sous 90 % de réussite (parmi celles faites au moins ' + PROG_FEW + ' fois).'));
    // niveau de chaque thème, notions suivies par la séance, activités à revoir (mémoire des erreurs)
    ul2.appendChild(progMk('li', 'prog-levels', '🎚️ Niveau par thème : ' + DOMAINS.map(function(d){ return d.icon + ' ' + d.short + ' ' + LEVEL_NAMES[domLevel(d.id)]; }).join(' · ') + '.'));
    if(seanceInfo.focus.length) ul2.appendChild(progMk('li', '', '📅 Notions suivies en ce moment : ' + seanceInfo.focus.map(function(f){ return progIdLabel(f.id); }).join(', ') + '.'));
    var memoIds = Object.keys(memo).sort(function(a, b){ return memo[a].due - memo[b].due; }), today = dayNumber();
    if(memoIds.length) ul2.appendChild(progMk('li', '', '🔁 À revoir : ' + memoIds.slice(0, 6).map(function(id){ var n = memo[id].due - today; return progIdLabel(id) + ' (' + (n <= 0 ? 'aujourd\'hui' : n === 1 ? 'demain' : 'dans ' + n + ' jours') + ')'; }).join(', ') + (memoIds.length > 6 ? '…' : '.')));
    if(fewActs.length) ul2.appendChild(progMk('li', '', '🌱 Peu pratiquées ' + (levelMode==='auto' ? 'au niveau de leur thème' : 'en ' + LEVEL_NAMES[globalLevel]) + ' (moins de ' + PROG_FEW + ' réponses) : ' + fewActs.length + ' activité' + (fewActs.length>1?'s':'') + ' — ' +
      fewActs.slice(0, 6).map(function(u){ return progActivityLabel([0,0,u.key,u.type||'']); }).join(', ') + (fewActs.length > 6 ? '…' : '')));
    body.appendChild(ul2);
    body.appendChild(progMk('p', 'muted settings-hint', '📅 La Séance du jour (10 questions) suit jusqu\'à 2 notions difficiles, le temps de les apprendre, et reprend les activités ratées les jours d\'avant. 🎲 En Aléatoire, une activité ratée revient une fois, 8 questions plus loin.'));
    body.appendChild(progMk('p', 'muted settings-hint', '🎯 Dans les séries sans faute (paliers 20, 25 et 30), les 3 questions avant un palier sont posées sur les activités les moins réussies (il faut au moins 20 réponses enregistrées).'));
    var unknown = stats.filter(function(st){ return st.rateRecent===null; });
    if(unknown.length) body.appendChild(progMk('p', 'muted settings-hint', 'Pas encore assez de réponses (moins de ' + PROG_MIN_RECENT + ') : ' + unknown.map(function(st){ return st.skill.short; }).join(', ') + '.'));
  }

  function progIdLabel(id){ var t = id.indexOf('qcm|') === 0 ? id.slice(4) : ''; return progActivityLabel([0, 0, t ? 'qcm' : id, t]); }
  function progActivityLabel(e){
    if(e[2]==='qcm'){ var d = e[3] ? quizTypeById(e[3]) : null; return d ? (d.longLabel || d.label || e[3]) : 'Quiz'; }
    return FAMILY_TAGS[e[2]] || e[2];
  }
  // Toutes les activités pratiquées (tous niveaux) : libellé, nombre de réponses, réussite sur les 20 dernières ; les moins réussies d'abord.
  function progActivityRows(){
    var acts = {};
    progEvents.forEach(function(e){
      var k = e[2]==='qcm' ? 'qcm|' + e[3] : e[2];
      (acts[k] = acts[k] || { label:progActivityLabel(e), list:[] }).list.push(e);
    });
    return Object.keys(acts).map(function(k){ var a = acts[k]; return { id:k, label:a.label, n:a.list.length, rate:progRate(a.list.slice(-20)) }; })
      .sort(function(a,b){ return a.rate - b.rate; });
  }
  function progRenderDetail(body, stats){
    if(!progEvents.length){ body.appendChild(progMk('p', 'muted', 'Pas encore de résultats.')); return; }
    stats.slice().sort(function(a,b){
      var ra = a.rateRecent===null ? 2 : a.rateRecent, rb = b.rateRecent===null ? 2 : b.rateRecent; return ra - rb;
    }).forEach(function(st){
      var d = progMk('details', 'prog-skill');
      var sum = document.createElement('summary');
      var head = progMk('span', 'prog-skill-head', st.skill.icon + ' ' + st.skill.label);
      var val = progMk('span', 'prog-skill-val' + (st.rateRecent!==null && st.rateRecent<PROG_WEAK_BELOW ? ' weak' : ''), (st.rateRecent===null ? 'pas assez de données' : progPct(st.rateRecent)) + (st.trend>0 ? ' ▲' : st.trend<0 ? ' ▼' : ''));
      sum.appendChild(head); sum.appendChild(val); d.appendChild(sum);
      var bar = progMk('div', 'prog-bar'); var fill = progMk('div', 'prog-bar-fill' + (st.rateRecent!==null && st.rateRecent<PROG_WEAK_BELOW ? ' weak' : ''));
      fill.style.width = Math.round(100 * (st.rateRecent===null ? 0 : st.rateRecent)) + '%'; bar.appendChild(fill); d.appendChild(bar);
      d.appendChild(progMk('p', 'muted prog-line', st.n + ' réponse' + (st.n>1?'s':'') + ' · depuis le début : ' + progPct(st.rateAll) +
        ' · par niveau : ' + ['Facile','Moyen','Difficile'].map(function(nm,lv){ return nm + ' ' + (st.byLevel[lv].n ? progPct(st.byLevel[lv].rate) + ' (' + st.byLevel[lv].n + ')' : '—'); }).join(' · ')));
      // détail par activité
      var acts = {};
      progSkillEvents(st.skill.id).forEach(function(e){
        var k = e[2]==='qcm' ? 'qcm|' + e[3] : e[2];
        (acts[k] = acts[k] || { label:progActivityLabel(e), list:[] }).list.push(e);
      });
      var rows = Object.keys(acts).map(function(k){ var a = acts[k]; return { label:a.label, n:a.list.length, rate:progRate(a.list.slice(-20)) }; })
        .sort(function(a,b){ return a.rate - b.rate; });
      if(rows.length){
        var ul = progMk('ul', 'prog-acts');
        rows.forEach(function(r){
          var li = progMk('li', r.rate < PROG_WEAK_BELOW ? 'weak' : '');
          li.appendChild(progMk('span', '', r.label)); li.appendChild(progMk('span', 'prog-act-val', progPct(r.rate) + ' · ' + r.n));
          ul.appendChild(li);
        });
        d.appendChild(ul);
      }
      body.appendChild(d);
    });
  }

  function progRenderActivity(body){
    var DAYS = 14, now = new Date(); now.setHours(0,0,0,0);
    var days = [];
    for(var i=DAYS-1;i>=0;i--){ var t0 = now.getTime() - i*86400000; days.push({ t0:t0, list:progEvents.filter(function(e){ return e[0]>=t0 && e[0]<t0+86400000; }) }); }
    var max = Math.max.apply(null, days.map(function(d){ return d.list.length; }).concat([1]));
    var svg = document.createElementNS(svgNS, 'svg'); svg.setAttribute('viewBox', '0 0 320 150'); svg.setAttribute('class', 'prog-days'); svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', 'Réponses par jour sur les ' + DAYS + ' derniers jours');
    var bw = 320 / DAYS;
    days.forEach(function(d, i){
      var h = Math.round(100 * d.list.length / max), r = progRate(d.list), x = i*bw + 4;
      if(d.list.length){
        svg.appendChild(el('rect', { x:x, y:110-h, width:bw-8, height:h, rx:3, fill: r>=0.8 ? 'var(--good)' : (r>=0.6 ? 'var(--accent)' : 'var(--bad)') }));
        var t = el('text', { x:x+(bw-8)/2, y:106-h, 'text-anchor':'middle', 'font-size':9.5, fill:'var(--text)', 'font-weight':800, 'font-family':'inherit' }); t.textContent = d.list.length; svg.appendChild(t);
      } else svg.appendChild(el('rect', { x:x, y:108, width:bw-8, height:2, fill:'var(--border)' }));
      var dd = new Date(d.t0), lab = el('text', { x:x+(bw-8)/2, y:126, 'text-anchor':'middle', 'font-size':9.5, fill:'var(--text-soft)', 'font-family':'inherit' });
      lab.textContent = dd.getDate(); svg.appendChild(lab);
    });
    body.appendChild(progMk('p', 'muted', 'Réponses par jour (14 derniers jours) — vert : ≥ 80 % de réussite, orange : ≥ 60 %, rouge : moins.'));
    body.appendChild(svg);
    var today = days[days.length-1].list, wk = progEvents.filter(function(e){ return e[0] > Date.now() - 7*86400000; });
    body.appendChild(progMk('p', 'prog-summary', 'Aujourd’hui : ' + today.length + ' réponse' + (today.length>1?'s':'') + ' (' + progPct(progRate(today)) + ') · 7 derniers jours : ' + wk.length + ' (' + progPct(progRate(wk)) + ')'));
    var lv = [0,1,2].map(function(l){ var x = progEvents.filter(function(e){ return e[4]===l; }); return ['Facile','Moyen','Difficile'][l] + ' ' + progPct(progRate(x)) + ' (' + x.length + ')'; }).join(' · ');
    body.appendChild(progMk('p', 'muted', 'Par niveau : ' + lv));
  }

  function renderProgress(){
    var body = document.getElementById('progress-body');
    body.innerHTML = '';
    var stats = progSkillStats();
    if(progTab===0) progRenderSynthese(body, stats);
    else if(progTab===1) progRenderDetail(body, stats);
    else progRenderActivity(body);
  }
  function openProgress(){
    document.getElementById('settings-overlay').hidden = true;
    document.getElementById('progress-confirm').hidden = true;
    document.getElementById('progress-overlay').hidden = false;
    renderProgress();
  }
  buildLevelRow(document.getElementById('progress-tabs'), ['Synthèse','Détail','Activité'], 0, function(idx){ progTab = idx; renderProgress(); });
  document.getElementById('open-progress-btn').addEventListener('click', openProgress);
  document.getElementById('progress-close').addEventListener('click', function(){ document.getElementById('progress-overlay').hidden = true; });
  document.getElementById('progress-overlay').addEventListener('click', function(e){
    if(e.target.id === 'progress-overlay') document.getElementById('progress-overlay').hidden = true;
  });
  document.getElementById('progress-clear').addEventListener('click', function(){ document.getElementById('progress-confirm').hidden = false; });
  document.getElementById('progress-clear-no').addEventListener('click', function(){ document.getElementById('progress-confirm').hidden = true; });
  document.getElementById('progress-clear-yes').addEventListener('click', function(){
    progEvents = []; progSave(); seanceReset();
    document.getElementById('progress-confirm').hidden = true;
    renderProgress();
  });
