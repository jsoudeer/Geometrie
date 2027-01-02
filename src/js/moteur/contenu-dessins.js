  /* ===================== LES DESSINS DES QUESTIONS DU CP ET DU CE1 (contenu*.js) =====================
     Des scènes comme celles de gabarits.js : SCENES.x.draw(svg, d), dans un carré de 200 × 200 recadré ensuite (cadrer, ecran.js).
     Le dessin ne tire rien au hasard : tout est dans d. Il ne montre jamais la réponse ; reveal(svg, d) peut le faire après.
     Chaque scène a sa description en mots dans EXP_FIGURES (export-questions.js). */
  function dScene(nom, draw, reveal){ SCENES[nom] = { exprs:[], texts:[], make:function(){ return {}; }, draw:draw, reveal:reveal }; }
  function dRect(x, y, w, h, fill, plus){ return el('rect', Object.assign({ x:x, y:y, width:w, height:h, fill:fill, stroke:'var(--text)', 'stroke-width':1.6 }, plus)); }
  function dLigne(x1, y1, x2, y2, plus){ return el('line', Object.assign({ x1:x1, y1:y1, x2:x2, y2:y2, stroke:'var(--text)', 'stroke-width':2, 'stroke-linecap':'round' }, plus)); }
  function dTexte(x, y, t, txt, plus){ var e = svgText(x, y, t, txt), k; for(k in plus || {}) e.setAttribute(k, plus[k]); return e; }
  function dMot(t){ return t.replace(/^(le |la |les |l'|une? )/, ''); }

  dScene('emoji', function(svg, d){ svg.appendChild(svgText(100, 130, 90, d.e)); });
  // une file : on la lit de gauche à droite, puis ligne par ligne
  dScene('file', function(svg, d){
    var par = d.l.length > 8 ? Math.ceil(d.l.length / 2) : d.l.length, s = Math.min(34, 196 / par), x0 = 100 - par*s/2;
    svg.appendChild(dTexte(x0 + s/2, 62, 11, '1er', { fill:'var(--text-soft)' }));
    svg.appendChild(el('path', { d:'M' + (x0 + s/2 - 4) + ' 66 h8 l-4 5 z', fill:'var(--accent)' }));
    d.l.forEach(function(a, i){ svg.appendChild(svgText(x0 + (i % par)*s + s/2, 74 + s*0.8 + Math.floor(i/par)*(s + 6), s*0.82, a)); });
  });
  dScene('rangee', function(svg, d){
    var par = d.par || d.l.length, s = Math.min(34, 196 / par), rangs = Math.ceil(d.l.length / par);
    d.l.forEach(function(a, i){ svg.appendChild(svgText(100 - par*s/2 + (i % par)*s + s/2, 100 - rangs*s/2 + Math.floor(i/par)*(s + 4) + s*0.8, s*0.8, a)); });
  });

  // ---- le robot, ou Léa sur un plan : quadrillage A-E × 1-5 ----
  var D_LIEUX = { 'l\'école':'🏫', 'la mairie':'🏛️', 'la boulangerie':'🥖', 'le parc':'🌳', 'la gare':'🚉', 'la piscine':'🏊', 'la bibliothèque':'📚' };
  dScene('robot', function(svg, d){
    var c = 32, x0 = 24, y0 = 20, i, j;
    for(i=0;i<5;i++){
      svg.appendChild(svgText(x0 + i*c + c/2, y0 - 6, 13, 'ABCDE'.charAt(i))); svg.appendChild(svgText(x0 - 11, y0 + i*c + c/2 + 5, 13, String(i + 1)));
      for(j=0;j<5;j++) svg.appendChild(dRect(x0 + i*c, y0 + j*c, c, c, 'var(--surface)', { 'stroke-width':1.2, stroke:'var(--text-soft)' }));
    }
    var cx = x0 + d.x*c + c/2, cy = y0 + d.y*c + c/2, g = el('g', { transform:'translate(' + cx + ' ' + cy + ') rotate(' + d.s*90 + ')' });
    svg.appendChild(el('rect', { x:cx - c/2 + 1, y:cy - c/2 + 1, width:c - 2, height:c - 2, fill:'color-mix(in srgb, var(--accent) 30%, var(--surface))' }));
    // une flèche bien visible : le sens du regard (sans sens : une étoile)
    if(d.s === null) svg.appendChild(svgText(cx, cy + 8, 21, '⭐')); else g.appendChild(el('path', { d:'M0 -13 L10 2 H4 V12 H-4 V2 H-10 Z', fill:'var(--accent)', stroke:'var(--text)', 'stroke-width':1.5, 'stroke-linejoin':'round' })); svg.appendChild(g);
    d.lieux.forEach(function(l, k){
      var px = 'ABCDE'.indexOf(l[1].charAt(0)), py = +l[1].charAt(1) - 1;
      svg.appendChild(svgText(x0 + px*c + c/2, y0 + py*c + c/2 + 8, 21, D_LIEUX[l[0]]));
    });
  });

  // ---- cubes empilés, vus de dessus en biais : la première rangée est au fond ----
  dScene('cubes', function(svg, d){
    var w = 17, h = 9, t = 19, l = [];
    d.g.forEach(function(r, i){ r.forEach(function(n, j){ for(var z=0;z<n;z++) l.push([i, j, z]); }); });
    l.sort(function(a, b){ return (a[0] + a[1]) - (b[0] + b[1]) || a[2] - b[2]; });
    l.forEach(function(p){
      var x = 100 + (p[1] - p[0])*w, y = 110 + (p[0] + p[1])*h - p[2]*t;
      [['var(--accent2)', [[x, y - h], [x + w, y], [x, y + h], [x - w, y]], .35], ['var(--accent2)', [[x - w, y], [x, y + h], [x, y + h + t], [x - w, y + t]], .75], ['var(--accent2)', [[x + w, y], [x, y + h], [x, y + h + t], [x + w, y + t]], 1]].forEach(function(f){
        svg.appendChild(el('polygon', { points:isoPoly(f[1]), fill:'var(--surface)' }));
        svg.appendChild(el('polygon', { points:isoPoly(f[1]), fill:f[0], 'fill-opacity':f[2], stroke:'var(--text)', 'stroke-width':1.3, 'stroke-linejoin':'round' }));
      });
    });
  });

  // ---- données ----
  dScene('tableau', function(svg, d){
    var w0 = 46, w = Math.min(58, 150 / d.cols.length), h = 26, W = w0 + w*d.cols.length, x0 = 100 - W/2, y0 = 30;
    svg.appendChild(dRect(x0 + w0, y0, W - w0, 34, 'var(--surface2)'));
    d.cols.forEach(function(c, j){ svg.appendChild(svgText(x0 + w0 + w*j + w/2, y0 + 19, 17, c[1])); svg.appendChild(dTexte(x0 + w0 + w*j + w/2, y0 + 30, 9, c[0])); });
    d.rows.forEach(function(r, i){
      var y = y0 + 34 + i*h;
      svg.appendChild(dRect(x0, y, w0, h, 'var(--surface2)')); svg.appendChild(svgText(x0 + w0/2, y + 17, 12.5, r[0]));
      r[1].forEach(function(v, j){ svg.appendChild(dRect(x0 + w0 + w*j, y, w, h, 'var(--surface)')); svg.appendChild(svgText(x0 + w0 + w*j + w/2, y + 18, 15, String(v))); });
    });
  });
  dScene('diagramme', function(svg, d){
    var max = Math.max.apply(null, d.v) + 1, H = 128, u = H / max, x0 = 22, y0 = 158, W = 172, w = W / d.noms.length, i;
    svg.appendChild(dTexte(100, 20, 11.5, d.titre));
    for(i=0;i<=max;i++){
      svg.appendChild(dLigne(x0, y0 - i*u, x0 + W, y0 - i*u, { 'stroke-width':i ? .7 : 2, stroke:i ? 'var(--text-soft)' : 'var(--text)', 'stroke-opacity':i ? .55 : 1 }));
      svg.appendChild(dTexte(x0 - 8, y0 - i*u + 3, max > 11 ? 7.5 : 9.5, String(i)));
    }
    d.noms.forEach(function(n, j){
      svg.appendChild(dRect(x0 + w*j + w*.2, y0 - d.v[j]*u, w*.6, d.v[j]*u, palette[j % palette.length]));
      svg.appendChild(dTexte(x0 + w*j + w/2, y0 + 13, 10.5, dMot(n)));
    });
  });

  // ---- balances ----
  function dBalance(g, x, bas, haut, gauche){      // bas, haut : fonctions (x, y) qui dessinent ce qui est posé sur chaque plateau
    var s = gauche ? 1 : -1, yb = 92, yh = 62;       // gauche = 1 : le plus lourd est à droite
    g.appendChild(el('path', { d:'M' + (x - 14) + ' 128 h28 l-10 -8 v-46 h-8 v46 z', fill:'var(--surface2)', stroke:'var(--text)', 'stroke-width':1.6, 'stroke-linejoin':'round' }));
    g.appendChild(dLigne(x - s*36, yh - 2, x + s*36, yb - 2, { 'stroke-width':4 }));
    g.appendChild(el('circle', { cx:x, cy:75, r:4.5, fill:'var(--accent)', stroke:'var(--text)', 'stroke-width':1.5 }));
    [[x - s*36, yh, haut], [x + s*36, yb, bas]].forEach(function(p){
      p[2](p[0], p[1] - 4);
      g.appendChild(el('path', { d:'M' + (p[0] - 20) + ' ' + p[1] + ' h40 q-4 10 -20 10 t-20 -10 z', fill:'var(--accent3)', stroke:'var(--text)', 'stroke-width':1.6 }));
    });
  }
  dScene('plateaux', function(svg, d){
    var g = el('g', { transform:'translate(-100 -40) scale(2)' }); svg.appendChild(g);
    function pose(o){ return function(x, y){ g.appendChild(svgText(x, y, 24, o[1])); }; }
    dBalance(g, 100, pose(d.bas), pose(d.haut), d.gauche);
  });
  var D_BOITES = { rouge:'#E5484D', bleue:'#3E7BFA', verte:'#3DB36B', jaune:'#F5C518' };
  dScene('pesees', function(svg, d){
    d.l.forEach(function(p, i){
      var g = el('g', { transform:'translate(0 ' + i*100 + ')' }); svg.appendChild(g);
      function pose(nom){ var c = nom.split(' ').pop(); return function(x, y){ g.appendChild(dRect(x - 11, y - 18, 22, 20, D_BOITES[c], { rx:2 })); g.appendChild(dTexte(x, y - 22, 9, c)); }; }
      dBalance(g, 100, pose(p.lourd), pose(p.leger), p.gauche);
    });
  });
  dScene('thermometre', function(svg, d){
    var y = function(t){ return 168 - t*3.7; }, i;
    svg.appendChild(el('path', { d:'M88 14 a12 12 0 0 1 24 0 V168 a18 18 0 1 1 -24 0 Z', fill:'var(--surface)', stroke:'var(--text)', 'stroke-width':2 }));
    svg.appendChild(el('circle', { cx:100, cy:182, r:13, fill:'#E5484D' })); svg.appendChild(el('rect', { x:95, y:y(d.t), width:10, height:182 - y(d.t), fill:'#E5484D' }));
    for(i=0;i<=40;i++){
      svg.appendChild(dLigne(115, y(i), 115 + (i % 10 ? i % 5 ? 6 : 10 : 15), y(i), { 'stroke-width':i % 5 ? 1 : 1.8 }));
      if(i % 10 === 0) svg.appendChild(svgText(143, y(i) + 5, 14, String(i)));
    }
    svg.appendChild(svgText(66, 24, 14, '°C'));
    svg.appendChild(dLigne(82, y(d.t), 114, y(d.t), { stroke:'var(--accent)', 'stroke-width':1.2, 'stroke-dasharray':'3,2' }));
  });

  // ---- calendrier, plan de la classe, enfants, carte ----
  dScene('mois', function(svg, d){
    var c = 27, h = 21, x0 = 100 - c*3.5, y0 = 38, i;
    svg.appendChild(dRect(x0, 10, c*7, 28, 'var(--accent)', { rx:5 })); svg.appendChild(dTexte(100, 30, 15, cMaj(d.mois), { fill:'var(--on-accent)' }));
    BANKS.JOURS.slice(0, 7).forEach(function(j, k){ svg.appendChild(dTexte(x0 + c*k + c/2, y0 + 13, 9.5, j.slice(0, 3))); });
    for(i=1;i<=d.n;i++){
      var k = (d.d + i - 1) % 7, r = Math.floor((d.d + i - 1) / 7);
      svg.appendChild(dRect(x0 + c*k, y0 + 18 + r*h, c, h, 'var(--surface)', { 'stroke-width':.8 }));
      svg.appendChild(svgText(x0 + c*k + c/2, y0 + 33 + r*h, 12, String(i)));
    }
  });
  var D_MEUBLES = { 'le tableau':'🖼️', 'le bureau':'🖊️', 'la porte':'🚪', 'la bibliothèque':'📚', 'l\'armoire':'🗄️', 'l\'évier':'🚰', 'le tapis':'🧶', 'l\'ordinateur':'💻', 'la fenêtre':'🪟' };
  dScene('planclasse', function(svg, d){
    d.g.forEach(function(r, i){ r.forEach(function(m, j){
      svg.appendChild(dRect(2 + j*66, 20 + i*52, 64, 50, 'var(--surface)', { rx:6 }));
      svg.appendChild(svgText(34 + j*66, 46 + i*52, 21, D_MEUBLES[m])); svg.appendChild(dTexte(34 + j*66, 63 + i*52, 10, dMot(m)));
    }); });
  });
  dScene('enfants', function(svg, d){
    var n = d.noms.length, w = 44, x0 = 100 - n*w/2 + (d.file ? 12 : 0);
    if(d.file) svg.appendChild(svgText(x0 - 14, 112, 30, '🚪'));
    d.noms.forEach(function(nom, i){
      var x = x0 + w*i + w/2, fille = PRENOMS.some(function(p){ return p.nom === nom && p.f; });
      if(d.file) svg.appendChild(el('path', { d:'M' + (x - 9) + ' 62 l-7 5 l7 5 z', fill:'var(--text-soft)' }));
      svg.appendChild(svgText(x, 108, 34, fille ? '👧' : '👦')); svg.appendChild(dTexte(x, 126, 12, nom));
    });
    svg.appendChild(dLigne(x0 - (d.file ? 30 : 4), 114, x0 + n*w + 4, 114, { 'stroke-width':1.4, stroke:'var(--text-soft)' }));
  });
  var D_CARTE = { 'la forêt':'🌲', 'le lac':'💧', 'le village':'🏘️', 'la montagne':'⛰️', 'la ferme':'🚜', 'le château':'🏰' };
  dScene('carte', function(svg, d){
    var P = [[100, 36], [170, 100], [100, 164], [30, 100]][d.ou];
    svg.appendChild(el('rect', { x:2, y:2, width:196, height:196, rx:12, fill:'color-mix(in srgb, #74D3B8 32%, var(--surface))', stroke:'var(--text)', 'stroke-width':1.6 }));
    [[100, 100, d.centre], [P[0], P[1], d.autre]].forEach(function(l){ svg.appendChild(svgText(l[0], l[1] + 5, 30, D_CARTE[l[2]])); svg.appendChild(dTexte(l[0], l[1] + 21, 11, dMot(l[2]))); });
    // le nord, comme sur une vraie carte
    svg.appendChild(el('path', { d:'M24 46 L31 20 L38 46 L31 40 Z', fill:'#E5484D', stroke:'var(--text)', 'stroke-width':1.3 })); svg.appendChild(svgText(31, 16, 13, 'N'));
  });

  // ---- un circuit électrique : pile en bas, ampoule en haut. d : { fil:'un'|'meme', pile:0, inter, grillee, objet, ok } ----
  function dAmpoule(svg, allumee, grillee){
    var g = el('g', { 'class':'d-ampoule' });
    if(allumee) for(var i=0;i<8;i++){ var a = i*Math.PI/4; g.appendChild(dLigne(100 + 27*Math.cos(a), 40 + 27*Math.sin(a), 100 + 35*Math.cos(a), 40 + 35*Math.sin(a), { stroke:'#F5A800', 'stroke-width':3 })); }
    g.appendChild(el('circle', { cx:100, cy:40, r:20, fill:allumee ? '#FFE16B' : grillee ? '#9A9A9A' : 'var(--surface)', stroke:'var(--text)', 'stroke-width':2 }));
    g.appendChild(el('path', { d:grillee ? 'M92 56 V40 l4 -5 M108 56 V40 l-4 -7' : 'M92 56 V40 q4 -8 8 0 q4 8 8 0 V56', fill:'none', stroke:'var(--text)', 'stroke-width':1.8 }));
    g.appendChild(dRect(90, 57, 20, 15, '#B9BDC4', { rx:3 })); svg.appendChild(g);
  }
  dScene('circuit', function(svg, d){
    function fil(p){ svg.appendChild(el('path', { d:p, fill:'none', stroke:'#3E7BFA', 'stroke-width':4, 'stroke-linecap':'round', 'stroke-linejoin':'round' })); }
    fil(d.fil === 'meme' ? 'M88 66 H30 V150 H66' : 'M88 66 H30 V150 H62');
    if(d.fil === 'meme') fil('M112 66 H170 V182 H46 V156 H62');
    else if(d.fil !== 'un'){
      fil('M112 66 H170 V' + (d.inter || d.objet ? 86 : 150) + (d.inter || d.objet ? '' : ' H' + (d.pile === 0 ? 142 : 138)));
      if(d.inter || d.objet) fil('M170 128 V150 H138');
    }
    if(d.inter){
      [88, 126].forEach(function(y){ svg.appendChild(el('circle', { cx:170, cy:y, r:4.5, fill:'var(--text)' })); });
      svg.appendChild(dLigne(170, 126, d.inter === 'ouvert' ? 193 : 170, d.inter === 'ouvert' ? 96 : 88, { 'stroke-width':5 }));
      svg.appendChild(dTexte(d.inter === 'ouvert' ? 146 : 146, 111, 9.5, 'interrupteur', { 'text-anchor':'end', x:160 }));
    }
    if(d.objet === 'regle'){ svg.appendChild(dRect(161, 84, 18, 46, '#FFD166', { rx:2 })); for(var k=0;k<7;k++) svg.appendChild(dLigne(161, 90 + k*6, 167, 90 + k*6, { 'stroke-width':1 })); svg.appendChild(dTexte(154, 104, 10, 'règle en', { 'text-anchor':'end' })); svg.appendChild(dTexte(154, 116, 10, 'plastique', { 'text-anchor':'end' })); }
    if(d.objet === 'trombone'){ svg.appendChild(el('path', { d:'M166 128 V94 a6 6 0 0 1 12 0 V118 a4 4 0 0 1 -8 0 V98', fill:'none', stroke:'#7C828C', 'stroke-width':3 })); svg.appendChild(dTexte(154, 104, 10, 'trombone', { 'text-anchor':'end' })); svg.appendChild(dTexte(154, 116, 10, 'en métal', { 'text-anchor':'end' })); }
    if(d.pile === 0){ svg.appendChild(dTexte(102, 154, 11, 'pas de pile')); }
    else {
      svg.appendChild(dRect(66, 136, 60, 28, '#F58A2B', { rx:3 })); svg.appendChild(dRect(126, 143, 6, 14, '#B9BDC4')); svg.appendChild(dRect(60, 140, 6, 20, '#555B66'));
      svg.appendChild(svgText(76, 156, 17, '−')); svg.appendChild(svgText(116, 156, 17, '+')); svg.appendChild(dTexte(96, 154, 10, 'pile'));
    }
    dAmpoule(svg, false, d.grillee);
    if(d.grillee) svg.appendChild(dTexte(140, 34, 11, 'grillée', { 'text-anchor':'start', x:126 }));
  }, function(svg, d){ if(!d.ok) return; svg.querySelector('.d-ampoule').remove(); dAmpoule(svg, true, false); });

  // ---- un animal sur, sous, devant ou derrière un meuble ----
  function dMeuble(svg, m, plein){
    var b = '#C98B52', f = '#A86C38';
    if(m === 'une table'){ if(plein) svg.appendChild(dRect(34, 92, 132, 48, '#F6DCE4')); [44, 148].forEach(function(x){ svg.appendChild(dRect(x, 96, 9, 64, f)); }); svg.appendChild(dRect(28, 86, 144, 12, b, { rx:3 })); return 86; }
    if(m === 'une chaise'){ [62, 130].forEach(function(x){ svg.appendChild(dRect(x, 110, 8, 50, f)); }); svg.appendChild(dRect(130, 40, 9, 70, f)); if(plein) svg.appendChild(dRect(62, 44, 76, 62, b, { rx:5 })); svg.appendChild(dRect(56, 102, 86, 11, b, { rx:3 })); return 102; }
    if(m === 'un lit'){ [30, 162].forEach(function(x){ svg.appendChild(dRect(x, 60, 9, 100, f)); }); svg.appendChild(dRect(39, 92, 123, plein ? 48 : 30, '#8FB8F5', { rx:5 })); svg.appendChild(dRect(42, 82, 34, 14, 'var(--surface)', { rx:6 })); return 92; }
    if(m === 'une boîte'){ svg.appendChild(dRect(58, 74, 84, 62, '#D9A566', { rx:2 })); svg.appendChild(dLigne(100, 74, 100, 136, { stroke:'#A86C38', 'stroke-width':8 })); return 74; }
    [44, 146].forEach(function(x){ svg.appendChild(dRect(x, 138, 9, 22, f)); }); svg.appendChild(dRect(48, 46, 104, 92, '#74B89A', { rx:14 })); svg.appendChild(dRect(34, 84, 24, 54, '#5FA084', { rx:9 })); svg.appendChild(dRect(142, 84, 24, 54, '#5FA084', { rx:9 })); svg.appendChild(dRect(56, 104, 88, 18, '#8CCBAF', { rx:6 })); return 106;
  }
  dScene('meuble', function(svg, d){
    var n = d.n, s = n > 1 ? 32 : 40;
    function animaux(y, taille){ for(var i=0;i<n;i++) svg.appendChild(svgText(100 + (i - (n - 1)/2)*taille*1.02, y, taille, d.e)); }
    svg.appendChild(dLigne(8, 160, 192, 160, { stroke:'var(--text-soft)', 'stroke-width':1.5 }));
    if(d.ou === 'derrière'){ var g = el('g', {}); svg.appendChild(g); var haut = { 'une table':88, 'une chaise':50, 'un lit':90, 'une boîte':79, 'un fauteuil':49 }[d.m]; animaux(haut, s + 4); dMeuble(svg, d.m, true); return; }
    if(d.ou === 'sous'){
      if(d.m === 'une boîte' || d.m === 'un fauteuil'){ var k = el('g', { transform:'translate(0 -28)' }); svg.appendChild(k); dMeuble(k, d.m); animaux(157, d.m === 'une boîte' ? s : s - 4); if(d.m === 'un fauteuil') [44, 146].forEach(function(x){ svg.appendChild(dRect(x, 118, 9, 42, '#A86C38')); }); }
      else { animaux(157, d.m === 'une chaise' ? (n > 1 ? 21 : 36) : s); dMeuble(svg, d.m); }
      return;
    }
    var y = dMeuble(svg, d.m, d.ou === 'devant');
    if(d.ou === 'sur') animaux(y - 2, d.m === 'une chaise' && n > 1 ? 23 : s);
    else animaux(188, s + 8);
  });

  /* ---- CE2, CM1, CM2 ---- */
  // Droite graduée avec ses étiquettes (texte) ; k : la graduation cherchée
  dScene('graduee', function(svg, d){
    var x0 = 14, w = 172, y = 112, i, x;
    svg.appendChild(dLigne(x0 - 6, y, x0 + w + 6, y, { 'stroke-width':3 }));
    for(i=0;i<=d.nb;i++){
      x = x0 + i*w/d.nb; var t = d.noms[i];
      svg.appendChild(dLigne(x, y - (t ? 11 : 7), x, y + (t ? 11 : 7), { 'stroke-width':t ? 3 : 1.8 }));
      if(t) svg.appendChild(svgText(x, y + 30, 14, t));
    }
    x = x0 + d.k*w/d.nb;
    svg.appendChild(el('polygon', { points:(x - 9) + ',' + (y - 46) + ' ' + (x + 9) + ',' + (y - 46) + ' ' + x + ',' + (y - 13), fill:'var(--accent)', stroke:'var(--text)', 'stroke-width':2.2, 'stroke-linejoin':'round' }));
    svg.appendChild(svgText(x, y - 54, 21, '?'));
  });
  // Des unités toutes pareilles, partagées en n parts ; a parts coloriées en tout (plus grand que n : plusieurs unités)
  dScene('parts', function(svg, d){
    var u = Math.ceil(d.a/d.n) || 1, W = 176, h = Math.min(34, 130/u - 8), i, j;
    for(i=0;i<u;i++) for(j=0;j<d.n;j++) svg.appendChild(dRect(12 + j*W/d.n, 30 + i*(h + 10), W/d.n, h, i*d.n + j < d.a ? 'var(--accent2)' : 'var(--surface)', { 'stroke-width':1.5 }));
    for(i=0;i<u;i++) svg.appendChild(dRect(12, 30 + i*(h + 10), W, h, 'none', { 'stroke-width':3 }));
  });
  // Figure cotée : pts (0 à 100), noms des côtés (vide : rien d'écrit) ; droits : sommets à angle droit
  dScene('cotee', function(svg, d){
    var p = d.pts.map(function(q){ return [30 + q[0]*1.4, 30 + q[1]*1.4]; }), n = p.length, cx = 0, cy = 0;
    p.forEach(function(q){ cx += q[0]/n; cy += q[1]/n; });
    svg.appendChild(el('polygon', { points:isoPoly(p), fill:'var(--accent2)', 'fill-opacity':.35, stroke:'var(--text)', 'stroke-width':2.6, 'stroke-linejoin':'round' }));
    (d.droits || []).forEach(function(i){
      var a = p[(i + n - 1) % n], b = p[i], c = p[(i + 1) % n], u = Math.hypot(a[0] - b[0], a[1] - b[1]), v = Math.hypot(c[0] - b[0], c[1] - b[1]), e = [(a[0] - b[0])/u*9, (a[1] - b[1])/u*9], f = [(c[0] - b[0])/v*9, (c[1] - b[1])/v*9];
      svg.appendChild(el('path', { d:'M' + [b[0] + e[0], b[1] + e[1]] + 'L' + [b[0] + e[0] + f[0], b[1] + e[1] + f[1]] + 'L' + [b[0] + f[0], b[1] + f[1]], fill:'none', stroke:'var(--text)', 'stroke-width':1.6 }));
    });
    d.noms.forEach(function(t, i){
      if(!t) return; var a = p[i], b = p[(i + 1) % n], mx = (a[0] + b[0])/2, my = (a[1] + b[1])/2, k = Math.hypot(mx - cx, my - cy) || 1;
      svg.appendChild(svgText(mx + (mx - cx)/k*(Math.abs(mx - cx) > Math.abs(my - cy) ? 20 : 8), my + (my - cy)/k*13 + 5, 13.5, t));
    });
  });
  // Quadrillage dont des carreaux sont coloriés ; g : lignes de 0 et de 1
  dScene('carreaux', function(svg, d){
    var c = Math.min(176/d.g[0].length, 150/d.g.length), x0 = 100 - c*d.g[0].length/2, y0 = 100 - c*d.g.length/2;
    d.g.forEach(function(r, i){ r.forEach(function(v, j){ svg.appendChild(dRect(x0 + j*c, y0 + i*c, c, c, v ? 'var(--accent2)' : 'var(--surface)', { 'stroke-width':1, stroke:'var(--text-soft)' })); }); });
  });
  // Deux droites : 'para', 'perp' ou 'sec' ; a : inclinaison en degrés
  dScene('droites', function(svg, d){
    function droite(cx, cy, a, c){ var x = Math.cos(a*Math.PI/180)*80, y = Math.sin(a*Math.PI/180)*80; svg.appendChild(dLigne(cx - x, cy - y, cx + x, cy + y, { stroke:c, 'stroke-width':4 })); }
    var n = d.a*Math.PI/180;
    if(d.t === 'para'){ droite(100 - Math.sin(n)*22, 100 + Math.cos(n)*22, d.a, 'var(--accent)'); droite(100 + Math.sin(n)*22, 100 - Math.cos(n)*22, d.a, '#3E7BFA'); }
    else { droite(100, 100, d.a, 'var(--accent)'); droite(100, 100, d.a + (d.t === 'perp' ? 90 : d.e), '#3E7BFA'); }
  });
  // Opération en colonnes, nombres à virgule compris ; les chiffres s'alignent sur les unités, sauf pour × (à droite)
  dScene('colonnes', function(svg, d){
    function pos(t){ var v = t.indexOf(','); return d.op === '×' || v === -1 ? 0 : t.length - 1 - v; }
    var w = 25, dec = Math.max(pos(d.a), pos(d.b)), l = [[d.a, 72], [d.b, 112]], max = Math.max.apply(null, l.map(function(q){ return q[0].replace(',', '').length + dec - pos(q[0]); })), x1 = 100 + max*w/2;
    l.forEach(function(q){
      var t = q[0].split(''), k = -(dec - pos(q[0]));
      for(var i=t.length-1;i>=0;i--){ if(t[i] === ','){ svg.appendChild(svgText(x1 + k*w, q[1] + 3, 30, ',')); continue; } k--; svg.appendChild(svgText(x1 + k*w + w/2, q[1], 30, t[i])); }
    });
    svg.appendChild(svgText(x1 - max*w - 14, 112, 30, d.op));
    svg.appendChild(dLigne(x1 - max*w - 26, 124, x1 + 6, 124, { 'stroke-width':3 }));
  });
  // Division posée (potence)
  dScene('potence', function(svg, d){
    svg.appendChild(svgText(66, 78, 32, d.a)); svg.appendChild(svgText(144, 78, 32, d.b));
    svg.appendChild(dLigne(112, 48, 112, 150, { 'stroke-width':3 })); svg.appendChild(dLigne(112, 92, 182, 92, { 'stroke-width':3 }));
    svg.appendChild(svgText(146, 124, 24, '?'));
  });
  // Courbe : noms (sous l'axe), v (0 à max), unite
  dScene('courbe', function(svg, d){
    var longs = Math.max.apply(null, d.noms.map(function(t){ return t.length; })) > 6;      // un nom sur deux un peu plus bas
    var x0 = 30, y0 = 156, W = 156, H = 116, n = d.v.length, px = function(i){ return x0 + 12 + i*(W - 20)/(n - 1); }, py = function(v){ return y0 - v*H/d.max; }, i;
    for(i=0;i<=d.max;i+=d.pas){ svg.appendChild(dLigne(x0, py(i), x0 + W, py(i), { stroke:'var(--text-soft)', 'stroke-width':.6 })); svg.appendChild(dTexte(x0 - 5, py(i) + 3.5, 10, String(i), { 'text-anchor':'end' })); }
    svg.appendChild(dLigne(x0, y0, x0 + W, y0)); svg.appendChild(dLigne(x0, y0, x0, y0 - H - 6));
    svg.appendChild(el('polyline', { points:d.v.map(function(v, k){ return px(k) + ',' + py(v); }).join(' '), fill:'none', stroke:'var(--accent)', 'stroke-width':3, 'stroke-linejoin':'round' }));
    d.v.forEach(function(v, k){ svg.appendChild(dLigne(px(k), y0, px(k), py(v), { 'stroke-width':.8, 'stroke-dasharray':'2,3' })); svg.appendChild(el('circle', { cx:px(k), cy:py(v), r:3.6, fill:'var(--accent)', stroke:'var(--text)', 'stroke-width':1.2 })); svg.appendChild(svgText(px(k), y0 + (k % 2 && longs ? 25 : 14), 10, d.noms[k])); });
    svg.appendChild(svgText(100, 24, 12, d.titre));
  });
  // Un repère gradué de 0 à n ; pts : [x, y, nom]
  dScene('repere', function(svg, d){
    var c = 156/d.n, x0 = 26, y0 = 176, i; function px(v){ return x0 + v*c; } function py(v){ return y0 - v*c; }
    for(i=0;i<=d.n;i++){
      svg.appendChild(dLigne(px(i), y0, px(i), py(d.n), { stroke:'var(--text-soft)', 'stroke-width':i ? .7 : 0 })); svg.appendChild(dLigne(x0, py(i), px(d.n), py(i), { stroke:'var(--text-soft)', 'stroke-width':i ? .7 : 0 }));
      svg.appendChild(svgText(px(i), y0 + 15, 12, String(i))); if(i) svg.appendChild(svgText(x0 - 11, py(i) + 4, 12, String(i)));
    }
    svg.appendChild(dLigne(x0, y0, px(d.n) + 8, y0, { 'stroke-width':2.2 })); svg.appendChild(dLigne(x0, y0, x0, py(d.n) - 8, { 'stroke-width':2.2 }));
    d.pts.forEach(function(p){
      svg.appendChild(el('circle', { cx:px(p[0]), cy:py(p[1]), r:5, fill:'var(--accent)', stroke:'var(--text)', 'stroke-width':1.3 }));
      var g = p[0] === d.n ? -11 : 11, t = svgText(px(p[0]) + g, py(p[1]) + (p[1] === d.n ? 15 : -5), 15, p[2]); t.setAttribute('font-weight', '800'); t.setAttribute('stroke', 'var(--surface)'); t.setAttribute('stroke-width', '3'); t.setAttribute('paint-order', 'stroke'); svg.appendChild(t);
    });
  });
  // Un motif qui grandit : les trois premières étapes, en carreaux [[x, y]…]
  dScene('etapes', function(svg, d){
    var L = d.l.map(function(c){ return Math.max.apply(null, c.map(function(q){ return q[0]; })) + 1; }), H = Math.max.apply(null, [].concat.apply([], d.l).map(function(q){ return q[1]; })) + 1, T = L.reduce(function(a, b){ return a + b; }, 0);
    var c = Math.min(13, 150/T, 110/H), larg = L.map(function(n){ return Math.max(n*c, 46); }), x = 100 - (larg.reduce(function(a, b){ return a + b; }, 0) + 16)/2;
    d.l.forEach(function(pts, i){ var g = x + (larg[i] - L[i]*c)/2; pts.forEach(function(q){ svg.appendChild(dRect(g + q[0]*c, 130 - (q[1] + 1)*c, c, c, 'var(--accent2)', { 'stroke-width':1.3 })); }); svg.appendChild(svgText(x + larg[i]/2, 150, 12, 'étape ' + (i + 1))); x += larg[i] + 8; });
  });
  // Le Soleil et ses planètes, dans l'ordre (les tailles ne sont pas à l'échelle) ; k : celle qu'on cherche
  var D_PLANETES = [['Mercure', 4, '#A9A29B'], ['Vénus', 6, '#E8C27A'], ['la Terre', 6.5, '#4D9BE6'], ['Mars', 5, '#D9603B'], ['Jupiter', 13, '#D8A878'], ['Saturne', 11, '#E5CE95'], ['Uranus', 8.5, '#9AD9DD'], ['Neptune', 8.5, '#4468D8']];
  dScene('planetes', function(svg, d){
    svg.appendChild(el('circle', { cx:-6, cy:100, r:34, fill:'#FFC83D', stroke:'#E89A00', 'stroke-width':2 }));
    var x = 36;
    D_PLANETES.forEach(function(p, i){
      x += p[1]; svg.appendChild(el('circle', { cx:x, cy:100, r:p[1], fill:p[2], stroke:'var(--text)', 'stroke-width':1.2 }));
      if(i === 5) svg.appendChild(el('ellipse', { cx:x, cy:100, rx:17, ry:4, fill:'none', stroke:'var(--text)', 'stroke-width':1.6, transform:'rotate(-14 ' + x + ' 100)' }));
      if(i === d.k){ svg.appendChild(el('path', { d:'M' + x + ' ' + (100 - p[1] - 6) + 'l-6 -12h12z', fill:'var(--accent)', stroke:'var(--text)', 'stroke-width':1.5 })); svg.appendChild(svgText(x, 100 - p[1] - 22, 18, '?')); }
      x += p[1] + 6 + (i === 4 || i === 5 ? 5 : 0);
    });
  });
  // Un angle ouvert de e degrés ; a : inclinaison du premier côté
  dScene('ouverture', function(svg, d){
    function p(t, l){ return [Math.cos(t*Math.PI/180)*l, -Math.sin(t*Math.PI/180)*l]; }
    var u = p(d.a, 92), v = p(d.a + d.e, 92), cx = 100 - (Math.max(0, u[0], v[0]) + Math.min(0, u[0], v[0]))/2, cy = 100 - (Math.max(0, u[1], v[1]) + Math.min(0, u[1], v[1]))/2, i = p(d.a, 30), j = p(d.a + d.e, 30);
    svg.appendChild(el('path', { d:'M' + cx + ' ' + cy + 'L' + (cx + i[0]) + ' ' + (cy + i[1]) + 'A30 30 0 0 0 ' + (cx + j[0]) + ' ' + (cy + j[1]) + 'Z', fill:'var(--accent2)', 'fill-opacity':.6 }));
    [u, v].forEach(function(q){ svg.appendChild(dLigne(cx, cy, cx + q[0], cy + q[1], { 'stroke-width':4, 'stroke-linecap':'round' })); });
  });
