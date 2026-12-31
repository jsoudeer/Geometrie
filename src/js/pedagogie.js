  // =====================================================================
  //  PÉDAGOGIE : animations d'explication (réglables une par une) et leçons
  //  (bouton « ? » à droite de « Nouvelle activité »).
  //  - animOn(id) : l'animation d'explication `id` est-elle activée ? (Réglages → Animations)
  //  - symFoldAnim(svg, build, axe, done) : pliage animé le long d'un axe (symétrie)
  //  - registerLesson(lecon, unités) / openLesson() : une leçon par activité (contenu : lecons.js)
  // =====================================================================

  // ---- Animations d'explication : oui / non pour chacune (clé geo_anims) ----
  var EXPLAIN_ANIMS = [
    { id:'patron',   label:'🧊 Patrons : le patron se plie en solide' },
    { id:'symetrie', label:'🦋 Symétrie : la figure se plie sur l\'axe quand la réponse est donnée' },
    { id:'deform',   label:'🔷 Déformer : la forme glisse vers la bonne' }
  ];
  var animPrefs = {};
  try{ animPrefs = JSON.parse(localStorage.getItem('geo_anims') || '{}') || {}; }catch(e){ animPrefs = {}; }
  function animOn(id){ return animPrefs[id] !== false; }
  function setAnimOn(id, on){
    animPrefs[id] = !!on;
    try{ localStorage.setItem('geo_anims', JSON.stringify(animPrefs)); }catch(e){}
  }
  function motionReduced(){ return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); }
  (function buildAnimSettings(){
    var box = document.getElementById('anim-settings');
    if(!box) return;
    EXPLAIN_ANIMS.forEach(function(a){
      var p = document.createElement('p');
      p.className = 'muted settings-hint anim-label'; p.id = 'anim-label-' + a.id; p.textContent = a.label;
      var row = document.createElement('div');
      row.className = 'level-row'; row.id = 'anim-row-' + a.id;
      row.setAttribute('role', 'group'); row.setAttribute('aria-labelledby', p.id);
      box.appendChild(p); box.appendChild(row);
      buildLevelRow(row, ['Oui','Non'], animOn(a.id) ? 0 : 1, function(idx){ setAnimOn(a.id, idx === 0); });
    });
  })();

  // ---- Pliage animé (symétrie) ----
  // build(g) dessine dans le groupe g ce qui va se plier ; axe = {x1,y1,x2,y2} (la ligne de pliage).
  // Le groupe se retourne autour de l'axe (comme une feuille qu'on plie) puis reste posé, un peu transparent.
  // done(true) une fois posé ; rien du tout si l'animation est désactivée (renvoie null).
  var SYM_FOLD_MS = 1400;
  function symFoldAnim(svg, build, axe, done){
    if(!animOn('symetrie')) return null;
    var g = el('g', { 'class':'sym-fold', 'pointer-events':'none', 'aria-hidden':'true' });
    build(g);
    svg.appendChild(g);
    var ang = Math.atan2(axe.y2 - axe.y1, axe.x2 - axe.x1) * 180 / Math.PI, px = axe.x1, py = axe.y1;
    function place(s){
      g.setAttribute('transform', 'translate(' + px + ' ' + py + ') rotate(' + ang + ') scale(1 ' + s + ') rotate(' + (-ang) + ') translate(' + (-px) + ' ' + (-py) + ')');
    }
    place(1);
    var t0 = null;
    function step(ts){
      if(!g.isConnected) return;                     // la question a changé entre-temps
      if(t0 === null) t0 = ts;
      var k = motionReduced() ? 1 : Math.min(1, (ts - t0) / SYM_FOLD_MS);
      var e = k < .5 ? 2*k*k : 1 - Math.pow(-2*k + 2, 2)/2;
      place(1 - 2*e);
      g.setAttribute('opacity', String(0.9 - 0.25*e));
      if(k < 1) requestAnimationFrame(step);
      else { g.classList.add('sym-fold-done'); if(done) done(true); }
    }
    requestAnimationFrame(step);
    return g;
  }
  // Petit cadre de couleur sur une case (vert = elle a sa jumelle, rouge = non).
  function symMark(svg, x, y, w, h, ok){
    var r = el('rect', { x:x + 2, y:y + 2, width:w - 4, height:h - 4, fill:'none', stroke:ok ? 'var(--good)' : '#d33', 'stroke-width':3.5,
      'stroke-dasharray':ok ? '' : '5,3', 'class':'sym-mark ' + (ok ? 'sym-ok' : 'sym-bad'), 'pointer-events':'none' });
    svg.appendChild(r);
    return r;
  }
  // Message court posé sous le dessin (après le pliage).
  function symVerdict(svg, x, y, ok, text, size){
    var t = svgText(x, y, size || 13, (ok ? '✔ ' : '✘ ') + text);
    t.setAttribute('fill', ok ? 'var(--good)' : '#d33');
    t.setAttribute('class', 'sym-verdict');
    t.setAttribute('pointer-events', 'none');
    if(svg.id === 'm4Svg'){                  // figure recadrée (ecran.js) : la phrase se pose juste en dessous, et le cadre s'agrandit
      var b = svg.getBBox();
      t.setAttribute('x', b.x + b.width/2); t.setAttribute('y', b.y + b.height + 18);
      svg.appendChild(t); cadrer(svg);
    } else svg.appendChild(t);
    return t;
  }

  // ---- Leçons : un bouton « ? » à droite de « Nouvelle activité » ----
  // Une leçon aide à répondre à la question affichée : rappel de cours, astuce, petit dessin.
  // Unités : la clé d'un écran (« clock-lire ») ou « qcm|<type> » pour un type de Quizz.
  var LESSONS = {};
  function registerLesson(lesson, units){
    units.forEach(function(u){ LESSONS[u] = lesson; });
  }
  function lessonUnitNow(){
    if(currentFamily === 'qcm') return m4Current && m4Current.typeId ? 'qcm|' + m4Current.typeId : null;
    return currentFamily;
  }
  function lessonFor(unit){ return unit && LESSONS[unit] ? LESSONS[unit] : null; }
  // Le bouton est caché en Chronométré (c'est une course) et quand l'activité n'a pas de leçon.
  function updateLessonButtons(){
    var has = !countdownRunning && !!lessonFor(lessonUnitNow());
    document.querySelectorAll('.lesson-btn').forEach(function(b){ b.hidden = !has; });
  }
  // Petits outils pour écrire une leçon : texte (avec **gras**), liste, dessin.
  var LESSON_UI = {
    text: function(s){
      var span = document.createElement('span');
      String(s).split('**').forEach(function(part, i){
        if(i % 2){ var b = document.createElement('strong'); b.textContent = part; span.appendChild(b); }
        else span.appendChild(document.createTextNode(part));
      });
      return span;
    },
    p: function(body, s){ var p = document.createElement('p'); p.className = 'lesson-p'; p.appendChild(LESSON_UI.text(s)); body.appendChild(p); return p; },
    list: function(body, items){
      var ul = document.createElement('ul'); ul.className = 'lesson-list';
      items.forEach(function(s){ var li = document.createElement('li'); li.appendChild(LESSON_UI.text(s)); ul.appendChild(li); });
      body.appendChild(ul); return ul;
    },
    tip: function(body, s){ var p = LESSON_UI.p(body, '💡 ' + s); p.className = 'lesson-p lesson-tip'; return p; },
    svg: function(body, viewBox, label, draw){
      var svg = document.createElementNS(svgNS, 'svg');
      svg.setAttribute('viewBox', viewBox); svg.setAttribute('class', 'lesson-svg');
      svg.setAttribute('role', 'img'); svg.setAttribute('aria-label', label);
      draw(svg);
      body.appendChild(svg); return svg;
    }
  };
  function openLesson(){
    var unit = lessonUnitNow(), lesson = lessonFor(unit);
    if(!lesson) return;
    openInfoDialog('❓ ' + lesson.title, function(body){
      body.classList.add('lesson-body');
      lesson.build(body, LESSON_UI, globalLevel, unit);
      if(VOIX_OK){
        var txt = [lesson.title].concat([].map.call(body.querySelectorAll('p, li'), function(e){ return e.textContent; })).map(voixTexte).join('. ');
        body.insertBefore(voixBouton('Écouter la leçon', function(){ return txt; }), body.firstChild);
      }
    }, function(){ voixStop(); document.getElementById('info-body').classList.remove('lesson-body'); });
  }
  // Ajoute le bouton « ? » dans la rangée de boutons d'un écran, juste après « Nouvelle activité » (appelé par registerFamily).
  function addLessonButton(row, next){
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'btn ghost lesson-btn';
    b.setAttribute('aria-label', 'Leçon : de l\'aide pour répondre');
    b.title = 'Leçon';
    b.textContent = '?';
    b.hidden = true;
    b.addEventListener('click', openLesson);
    row.insertBefore(b, next.nextSibling);
    return b;
  }
