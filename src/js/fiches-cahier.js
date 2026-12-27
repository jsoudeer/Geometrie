  /* ===================== FICHES D'ACTIVITÉS : programme du cahier CE1 (suite) =====================
     Schéma en barres, masses, contenances, situer un objet, euros et centimes, tableau de multiplication,
     maisons des nombres et tables d'addition, tableau des nombres, multiplier par 10, dizaines en tout,
     le cercle, compléter une figure. Décrits par des fiches (moteur : gabarits.js) ; les tirages trop riches pour
     des formules sont des fonctions TEMPLATE_FNS qui renvoient un objet lu par {obj:…, fields:[…]}.
     Les scènes propres à ces activités sont déclarées ici (SCENES.barres, …) : `make` tire, `draw` ne tire rien. */

  function scText(svg, x, y, size, txt, color, weight){
    var t = svgText(x, y, size, String(txt));
    if(color) t.setAttribute('fill', color);
    if(weight) t.setAttribute('font-weight', weight);
    svg.appendChild(t); return t;
  }
  function unknownCell(label){ return String(label) === '?'; }

  // ---------------------------------------------------------------------------------------------
  // 1. SCHÉMA EN BARRES
  // ---------------------------------------------------------------------------------------------
  // Barre du haut = le tout ; barre du bas = les parties (largeurs proportionnelles aux valeurs). « ? » = ce qu'on cherche.
  SCENES.barres = { exprs:['tout','parts','labels'], texts:[],
    make:function(a){
      var parts = (a.parts || []).slice(0, 8).map(function(v){ return Math.max(1, Number(v) || 1); });
      return { tout:String(a.tout), parts:parts, labels:(a.labels || []).slice(0, parts.length).map(String) };
    },
    draw:function(svg, d){
      var X0 = 15, W = 170, sum = d.parts.reduce(function(s, v){ return s + v; }, 0);
      var ws = d.parts.map(function(v){ return Math.max(24, v / sum * W); }), k = W / ws.reduce(function(s, v){ return s + v; }, 0);
      ws = ws.map(function(w){ return w * k; });
      var top = unknownCell(d.tout);
      svg.appendChild(el('rect', { x:X0, y:46, width:W, height:36, rx:5, fill:top ? 'var(--surface)' : 'var(--accent2)', 'fill-opacity':top ? 1 : .45, stroke:'var(--text)', 'stroke-width':2.5, 'stroke-dasharray':top ? '6,4' : '' }));
      scText(svg, X0 + W/2, 71, 20, d.tout, null, '800');
      var x = X0;
      ws.forEach(function(w, i){
        var lab = d.labels[i], unk = unknownCell(lab);
        svg.appendChild(el('rect', { x:x, y:112, width:w, height:36, fill:unk ? 'var(--surface)' : (i % 2 ? 'var(--accent3)' : 'var(--accent)'), 'fill-opacity':unk ? 1 : .5, stroke:'var(--text)', 'stroke-width':2.5, 'stroke-dasharray':unk ? '6,4' : '' }));
        scText(svg, x + w/2, 137, w < 30 ? 14 : 18, lab, null, '800');
        x += w;
      });
      [X0, X0 + W].forEach(function(xx){ svg.appendChild(el('line', { x1:xx, y1:82, x2:xx, y2:112, stroke:'var(--text)', 'stroke-width':1.2, 'stroke-dasharray':'3,3' })); });
      scText(svg, 100, 36, 11, 'le tout', 'var(--text-soft)', '700');
      scText(svg, 100, 168, 11, 'les parties', 'var(--text-soft)', '700');
    } };
  // Comparaison : deux barres alignées à gauche ; la plus longue = la plus courte + l'écart.
  SCENES.barresComp = { exprs:['a','b','la','lb','ld'], texts:['na','nb'],
    make:function(a){ return { a:Math.max(1, a.a), b:Math.max(1, a.b), la:String(a.la), lb:String(a.lb), ld:String(a.ld), na:a.na, nb:a.nb }; },
    draw:function(svg, d){
      // le nom au-dessus de chaque barre (les prénoms peuvent être longs) ; la plus courte fait au moins 34 px
      var X0 = 14, MAX = 136, big = Math.max(d.a, d.b), small = Math.min(d.a, d.b);
      var ls = Math.max(34, small / big * MAX), lb = MAX;
      if(d.a === d.b) ls = lb;
      [[d.na, d.a, d.la, 50], [d.nb, d.b, d.lb, 120]].forEach(function(r){
        var y = r[3], isBig = r[1] === big && d.a !== d.b, len = isBig ? lb : ls, unk = unknownCell(r[2]);
        var nm = scText(svg, X0, y - 7, 12, r[0], null, '800'); nm.setAttribute('text-anchor', 'start');
        if(isBig){
          svg.appendChild(el('rect', { x:X0, y:y, width:ls, height:32, fill:'var(--accent)', 'fill-opacity':.5, stroke:'var(--text)', 'stroke-width':2 }));
          var du = unknownCell(d.ld);
          svg.appendChild(el('rect', { x:X0 + ls, y:y, width:len - ls, height:32, fill:du ? 'var(--surface)' : 'var(--accent3)', 'fill-opacity':du ? 1 : .55, stroke:'#c0392b', 'stroke-width':2, 'stroke-dasharray':'6,4' }));
          scText(svg, X0 + ls + (len - ls)/2, y + 22, 15, d.ld, '#c0392b', '800');
        } else {
          svg.appendChild(el('rect', { x:X0, y:y, width:len, height:32, fill:unk ? 'var(--surface)' : 'var(--accent)', 'fill-opacity':unk ? 1 : .5, stroke:'var(--text)', 'stroke-width':2, 'stroke-dasharray':unk ? '6,4' : '' }));
          scText(svg, X0 + len/2, y + 22, 16, r[2], null, '800');
        }
        if(isBig) scText(svg, X0 + len + 22, y + 22, 14, r[2], null, '800');
      });
      svg.appendChild(el('line', { x1:X0 + ls, y1:44, x2:X0 + ls, y2:158, stroke:'#c0392b', 'stroke-width':1.5, 'stroke-dasharray':'4,3' }));
      scText(svg, 100, 186, 11, 'l\'écart est en rouge', 'var(--text-soft)', '700');
    } };
  var BAR_SUB = 'Regarde le schéma : le « ? » est ce que tu cherches.';
  registerTemplateType({ id:'barres', domain:'calcul', label:'Schéma en barres', longLabel:'Schéma en barres (problèmes)', defaultLevels:[0,1,2], tag:'Schéma en barres', freshForms:true,
    levels:[ { hi:20, nLo:2, nHi:3, vHi:5 }, { hi:50, nLo:2, nHi:5, vHi:9 }, { hi:100, nLo:3, nHi:6, vHi:10 } ],
    forms:[
      // chercher le tout
      { vars:{ a:{int:[2,'hi-3']}, b:{int:[2,'hi-a']}, s:'a+b' }, answer:'s', extras:['a','b','abs(a-b)','s+10','s-1'],
        question:'Dans la classe, il y a {a} filles et {b} garçons. Combien d\'élèves y a-t-il en tout ?', sub:BAR_SUB,
        explain:'Le tout = les deux parties ensemble : {a} + {b} = {s}.', scene:{ type:'barres', tout:"'?'", parts:'[a, b]', labels:'[a, b]' } },
      // chercher une partie
      { vars:{ T:{int:[6,'hi']}, a:{int:[2,'T-2']}, r:'T-a' }, answer:'r', extras:['T+a','a','r+1','r-1','r+10'],
        question:'Il y a {T} élèves dans la classe, dont {a} filles. Combien y a-t-il de garçons ?', sub:BAR_SUB,
        explain:'Il manque une partie : on enlève la partie connue au tout. {T} - {a} = {r}.', scene:{ type:'barres', tout:'T', parts:'[a, r]', labels:"[a, '?']" } },
      // état final : on gagne
      { vars:{ a:{int:[2,'hi-3']}, b:{int:[2,'hi-a']}, s:'a+b', w:{person:true}, o:{thing:'jeu'} }, answer:'s', extras:['abs(a-b)','s+1','s-1','s+10'],
        question:'{w.nom} a {a} {o.obj}. {w.Il} en gagne {b}. Combien {o.deObj} {w.at} maintenant ?', sub:BAR_SUB,
        explain:'Gagner, c\'est ajouter : {a} + {b} = {s}.', scene:{ type:'barres', tout:"'?'", parts:'[a, b]', labels:'[a, b]' } },
      // état final : on perd
      { vars:{ A:{int:[6,'hi']}, b:{int:[2,'A-2']}, r:'A-b', w:{person:true}, o:{thing:'jeu'} }, answer:'r', extras:['A+b','b','r+1','r-1','r+10'],
        question:'{w.nom} a {A} {o.obj}. {w.Il} en perd {b}. Combien {o.deObj} lui reste-t-il ?', sub:'La barre du haut, c\'est ce qu\'{w.il} avait au début.',
        explain:'Perdre, c\'est enlever : {A} - {b} = {r}.', scene:{ type:'barres', tout:'A', parts:'[b, r]', labels:"[b, '?']" } },
      // état initial
      { levels:[1,2], vars:{ T:{int:[8,'hi']}, b:{int:[2,'T-3']}, r:'T-b', w:{person:true}, o:{thing:'jeu'} }, answer:'r', extras:['T+b','b','r+1','r-1','r+10'],
        question:'{w.nom} gagne {b} {o.obj}. Maintenant, {w.il} en a {T}. Combien {o.deObj} {w.nom} avait-{w.il} au début ?', sub:BAR_SUB,
        explain:'Le début et ce qu\'{w.il} a gagné font le tout : {T} - {b} = {r}.', scene:{ type:'barres', tout:'T', parts:"[r, b]", labels:"['?', b]" } },
      // transformation
      { levels:[1,2], vars:{ T:{int:[8,'hi']}, a:{int:[2,'T-3']}, r:'T-a', w:{person:true}, o:{thing:'jeu'} }, answer:'r', extras:['T+a','a','r+1','r-1','r+10'],
        question:'{w.nom} avait {a} {o.obj}. Maintenant, {w.il} en a {T}. Combien {o.deObj} {w.nom} a-t-{w.il} gagnés ?', sub:BAR_SUB,
        explain:'Ce qui a été gagné, c\'est la partie qui manque : {T} - {a} = {r}.', scene:{ type:'barres', tout:'T', parts:'[a, r]', labels:"[a, '?']" } },
      // plus de 2 parties
      { vars:{ a:{int:[2,'floor(hi/3)']}, b:{int:[2,'floor(hi/3)']}, c:{int:[2,'floor(hi/3)']}, s:'a+b+c' }, answer:'s', extras:['a+b','b+c','s+1','s-1','s+10'],
        question:'Au parc, il y a {a} chiens, {b} chats et {c} lapins. Combien d\'animaux y a-t-il en tout ?', sub:BAR_SUB,
        explain:'On ajoute toutes les parties : {a} + {b} + {c} = {s}.', scene:{ type:'barres', tout:"'?'", parts:'[a, b, c]', labels:'[a, b, c]' } },
      { levels:[1,2], vars:{ a:{int:[2,'floor(hi/3)']}, b:{int:[2,'floor(hi/3)']}, r:{int:[2,'floor(hi/3)']}, T:'a+b+r' }, answer:'r', extras:['a+b','T-a','T-b','r+1','r-1'],
        question:'Un fleuriste a {T} fleurs : {a} roses, {b} tulipes, et des marguerites. Combien a-t-il de marguerites ?', sub:BAR_SUB,
        explain:'On enlève les parties connues : {T} - {a} - {b} = {r}.', scene:{ type:'barres', tout:'T', parts:'[a, b, r]', labels:"[a, b, '?']" } },
      // comparaison : combien de plus / la plus grande quantité
      { vars:{ a:{int:[2,'floor(hi/2)']}, d:{int:[1,'floor(hi/2)']}, b:'a+d', w1:{person:true}, w2:{person:true} }, where:['w1.nom != w2.nom'], answer:'d', extras:['b','a','a+b','d+1','d-1'],
        question:'{w1.nom} a {a} billes. {w2.nom} en a {b}. Combien de billes {w2.nom} a-t-{w2.il} de plus {w1.que} ?', sub:'Compare les deux barres : le « ? » est l\'écart.',
        explain:'L\'écart entre les deux : {b} - {a} = {d}.', scene:{ type:'barresComp', a:'a', b:'b', la:'a', lb:'b', ld:"'?'", na:'{w1.nom}', nb:'{w2.nom}' } },
      { vars:{ a:{int:[2,'floor(hi/2)']}, d:{int:[1,'floor(hi/2)']}, b:'a+d', w1:{person:true}, w2:{person:true} }, where:['w1.nom != w2.nom'], answer:'b', extras:['abs(a-d)','d','a','b+1','b-1'],
        question:'{w1.nom} a {a} billes. {w2.nom} en a {d} de plus. Combien de billes a {w2.nom} ?', sub:'« De plus » : la barre {w2.de} est plus longue.',
        explain:'{a} + {d} = {b}.', scene:{ type:'barresComp', a:'a', b:'b', la:'a', lb:"'?'", ld:'d', na:'{w1.nom}', nb:'{w2.nom}' } },
      { levels:[1,2], vars:{ a:{int:[2,'floor(hi/2)']}, d:{int:[1,'floor(hi/2)']}, b:'a+d', w1:{person:true}, w2:{person:true} }, where:['w1.nom != w2.nom'], answer:'a', extras:['b+d','d','b','a+1','a-1'],
        question:'{w2.nom} a {b} billes. {w1.nom} en a {d} de moins. Combien de billes a {w1.nom} ?', sub:'« De moins » : la barre {w1.de} est plus courte.',
        explain:'{b} - {d} = {a}.', scene:{ type:'barresComp', a:'a', b:'b', la:"'?'", lb:'b', ld:'d', na:'{w1.nom}', nb:'{w2.nom}' } },
      // plusieurs parties identiques
      { vars:{ n:{int:['nLo','nHi']}, v:{int:[2,'vHi']}, t:'n*v', o:{thing:'gourmand'} }, answer:'t', extras:['n+v','t+v','t-v','t+1'],
        question:'Il y a {n} sachets de {v} {o.obj}. Combien {o.deObj} y a-t-il en tout ?', sub:'Toutes les parties sont pareilles.',
        explain:'{n} parties de {v} : {n} × {v} = {t}.', scene:{ type:'barres', tout:"'?'", parts:'tirages([v], n)', labels:'tirages([v], n)' } },
      // partage
      { vars:{ n:{int:['nLo','nHi']}, v:{int:[2,'vHi']}, t:'n*v', o:{thing:'gourmand'} }, answer:'v', extras:['n','t-n','v+1','v-1','v+2'],
        question:'On partage {t} {o.obj} en {n} parts égales. Combien y a-t-il {o.deObj} dans chaque part ?', sub:'Les parts sont toutes pareilles.',
        explain:'{n} × {v} = {t}, donc chaque part a {v} {o.obj}.', scene:{ type:'barres', tout:'t', parts:'tirages([v], n)', labels:"tirages(['?'], n)" } }
    ],
    note:'Problèmes lus sur un schéma en barres (le tout en haut, les parties en bas, le « ? » est cherché) : chercher le tout ou une partie, état final (gagner/perdre), comparaison (de plus, de moins), parties identiques et partage. Facile : nombres jusqu\'à {hi0} ; Moyen : jusqu\'à {hi1}, + état initial, transformation et 3 parties avec une inconnue ; Difficile : jusqu\'à {hi2}.' });

  // ---------------------------------------------------------------------------------------------
  // 2. MASSES et 3. CONTENANCES
  // ---------------------------------------------------------------------------------------------
  // objets et leur masse plausible [min, max] : en kg (kg), en grammes (g), et entre 1 et 2,5 kg (kgg, pour le Difficile)
  var MASSE_OBJ = {
    kg:[['🐕','un chien',4,15],['🧳','une valise',5,15],['🍉','une pastèque',2,8],['🥔','un sac de pommes de terre',2,10],['🚲','un vélo',10,15],['🎒','un cartable plein',2,6]],
    g:[['🍎','une pomme',110,220],['✏️','un crayon',10,20],['✉️','une lettre',20,60],['🍓','une fraise',15,40],['🔑','une clé',15,60],['🥚','un œuf',50,75],
       ['🧀','un morceau de fromage',100,500],['🍌','une banane',110,200],['📕','un livre',250,900],['📱','un téléphone',150,250]],
    kgg:[['🍍','un ananas',1050,1900],['🍈','un melon',1050,2000],['🐱','un chaton',1050,2200],['🍗','un poulet',1100,2200],['📚','une pile de livres',1200,2500]] };
  function masseTxt(g){ return g >= 1000 && g % 1000 === 0 ? (g/1000) + ' kg' : g >= 1000 ? Math.floor(g/1000) + ' kg ' + (g % 1000) + ' g' : g + ' g'; }
  TEMPLATE_FNS.masseTxt = masseTxt;
  TEMPLATE_FNS.masseUnite = function(){ var u = rnd() < .5 ? 'kg' : 'g', o = pick(MASSE_OBJ[u]); return { icon:o[0], nom:o[1], u:u }; };
  // balance en équilibre : l'objet d'un côté, des masses marquées de l'autre ; leur total est une masse possible pour l'objet
  TEMPLATE_FNS.balance = function(level){
    var pool = level === 0 ? [1,2,5] : level === 1 ? [5,10,20,50,100,200,500] : [500,200,100,50];
    var o = pick(MASSE_OBJ[level === 0 ? 'kg' : level === 1 ? 'g' : 'kgg']), items, tot, g = 0;
    do {
      var n = randInt(2, 3), i;
      items = level === 2 ? [1000] : []; tot = level === 2 ? 1000 : 0;
      for(i=items.length;i<n;i++){ var v = pick(pool); items.push(v); tot += v; }
    } while((tot < o[2] || tot > o[3]) && ++g < 800);
    return { icon:o[0], nom:o[1], tot:tot, pas:Math.min.apply(null, items), labels:items.map(function(v){ return level === 0 ? v + ' kg' : masseTxt(v); }), unit:level === 0 ? 'kg' : 'g' };
  };
  SCENES.balance = { exprs:['icon','items'], texts:[],
    make:function(a){ return { icon:a.icon, items:(a.items || []).slice(0, 4).map(String) }; },
    draw:function(svg, d){
      svg.appendChild(el('polygon', { points:'100,96 86,170 114,170', fill:'var(--accent2)', stroke:'var(--text)', 'stroke-width':2 }));
      svg.appendChild(el('rect', { x:70, y:170, width:60, height:8, rx:3, fill:'var(--text)' }));
      svg.appendChild(el('line', { x1:22, y1:96, x2:178, y2:96, stroke:'var(--text)', 'stroke-width':5, 'stroke-linecap':'round' }));
      [[52, true], [148, false]].forEach(function(p){
        svg.appendChild(el('line', { x1:p[0], y1:96, x2:p[0] - 26, y2:136, stroke:'var(--text)', 'stroke-width':1.5 }));
        svg.appendChild(el('line', { x1:p[0], y1:96, x2:p[0] + 26, y2:136, stroke:'var(--text)', 'stroke-width':1.5 }));
        svg.appendChild(el('path', { d:'M ' + (p[0]-34) + ' 136 Q ' + p[0] + ' 152 ' + (p[0]+34) + ' 136 Z', fill:'var(--surface2)', stroke:'var(--text)', 'stroke-width':2 }));
      });
      scText(svg, 52, 128, 40, d.icon);
      var n = d.items.length;
      d.items.forEach(function(lab, i){
        var row = n > 2 ? Math.floor(i / 2) : 0, col = n > 2 ? i % 2 : i, per = n > 2 ? 2 : n;
        var x = 148 - (per - 1) * 17 + col * 34, y = 126 - row * 30;
        svg.appendChild(el('path', { d:'M ' + (x-14) + ' ' + (y+8) + ' L ' + (x-10) + ' ' + (y-12) + ' L ' + (x+10) + ' ' + (y-12) + ' L ' + (x+14) + ' ' + (y+8) + ' Z', fill:'var(--accent3)', stroke:'var(--text)', 'stroke-width':1.5 }));
        scText(svg, x, y + 3, lab.length > 5 ? 8 : 10, lab, null, '800');
      });
      scText(svg, 100, 30, 13, '⚖️ en équilibre', null, '800');
    } };
  registerTemplateType({ id:'masses', domain:'mesures', label:'Masses (g, kg)', longLabel:'Masses : grammes, kilogrammes, balance', defaultLevels:[0,1,2], tag:'Masses',
    levels:[ {}, {}, {} ],
    forms:[
      { vars:{ P:{obj:'masseUnite()', fields:['icon','nom','u']} }, answer:'P.u', options:['g','kg'],
        question:'Pour peser {P.nom}, quelle unité utilise-t-on ?', sub:'g (gramme) pour ce qui est léger, kg (kilogramme) pour ce qui est lourd.',
        explain:'Pour {P.nom}, on utilise les {P.u == \'kg\' ? \'kilogrammes (kg) : c’est lourd\' : \'grammes (g) : c’est léger\'}.', scene:{ type:'emoji', icon:'P.icon', caption:'?' } },
      { vars:{ P:{obj:'balance(level)', fields:['icon','nom','tot','pas','labels','unit']} }, answer:'P.tot', extras:['P.tot+P.pas','P.tot-P.pas','P.tot+2*P.pas','P.tot*2'],
        question:'La balance est en équilibre. Combien pèse {P.nom} ?', sub:'Ajoute toutes les masses de l\'autre côté{level==2 ? \' (1 kg = 1 000 g)\' : \'\'}.',
        explain:'{joindre(P.labels, \' + \')} = {P.tot} {P.unit}.', scene:{ type:'balance', icon:'P.icon', items:'P.labels' } },
      { levels:[1,2], vars:{ k:{int:[1,'level==2 ? 9 : 3']}, g:'k*1000' }, answer:'g', extras:['k*100','k*10','g+1000','k'],
        question:'{k} kg = combien de grammes ?', sub:'1 kg = 1 000 g.', explain:'{k} kg = {k} × 1 000 g = {g} g.', eq:'{k} kg = ? g' },
      { levels:[1,2], vars:{ a:{pick:[1000,2000,500,800,1500,3000]}, b:{pick:[1000,2000,500,800,1200,900]}, ta:'masseTxt(a)', tb:'masseTxt(b)' }, where:['a != b || tries > 30'],
        answer:"a > b ? '>' : (a < b ? '<' : '=')", options:['<','=','>'],
        question:'Compare : {ta} … {tb}', sub:'Mets les deux masses dans la même unité (1 kg = 1 000 g).', explain:'{ta} = {a} g et {tb} = {b} g.', eq:'{ta} ? {tb}' }
    ],
    note:'Facile : choisir l\'unité (g ou kg), lire une balance en équilibre avec des masses de 1, 2 et 5 kg. Moyen : balance avec des masses en grammes (10 g à 500 g), convertir les kg en g, comparer. Difficile : balance avec 1 kg et des grammes (1 kg = 1 000 g), conversions jusqu\'à 9 kg.' });

  var CONT_OBJ = { L:[['🛁','une baignoire'],['🪣','un seau'],['🐠','un aquarium'],['🧺','une bassine'],['🚰','un grand bidon d\'eau']],
                   cL:[['🥛','un verre'],['☕','une tasse'],['🥄','une cuillère'],['🧴','un petit flacon'],['🥤','un gobelet']] };
  TEMPLATE_FNS.contUnite = function(){ var u = rnd() < .5 ? 'L' : 'cL', o = pick(CONT_OBJ[u]); return { icon:o[0], nom:o[1], u:u }; };
  // des bouteilles de 1 L et 2 L (Facile, Moyen) ; Difficile : aussi 50 cL (2 de 50 cL = 1 L)
  TEMPLATE_FNS.bouteilles = function(level){
    var pool = level === 2 ? [1, 2, 0.5] : [1, 2], n = randInt(2, level === 0 ? 3 : 4), items = [], tot = 0;
    for(var i=0;i<n;i++){ var v = pick(pool); items.push(v); tot += v; }
    if(tot % 1){ items.push(0.5); tot += 0.5; }   // un nombre entier de litres
    return { labels:items.map(function(v){ return v === 0.5 ? '50 cL' : v + ' L'; }), tot:tot };
  };
  SCENES.bouteilles = { exprs:['items'], texts:[],
    make:function(a){ return { items:(a.items || []).slice(0, 6).map(String) }; },
    draw:function(svg, d){
      var n = d.items.length, w = 26, gap = 6, x0 = 100 - (n*w + (n-1)*gap)/2;
      d.items.forEach(function(lab, i){
        var x = x0 + i*(w+gap), big = /^2 L/.test(lab), small = /cL/.test(lab), h = big ? 96 : small ? 52 : 72, y = 160 - h;
        svg.appendChild(el('rect', { x:x + w/2 - 5, y:y - 12, width:10, height:14, rx:2, fill:'var(--accent2)', stroke:'var(--text)', 'stroke-width':1.5 }));
        svg.appendChild(el('rect', { x:x, y:y, width:w, height:h, rx:7, fill:'#7ec8e3', 'fill-opacity':.65, stroke:'var(--text)', 'stroke-width':2 }));
        scText(svg, x + w/2, 180, 10, lab, null, '800');
      });
    } };
  registerTemplateType({ id:'contenances', domain:'mesures', label:'Contenances (L, cL)', longLabel:'Contenances : litres, centilitres', defaultLevels:[0,1,2], tag:'Contenances',
    levels:[ {}, {}, {} ],
    forms:[
      { vars:{ P:{obj:'contUnite()', fields:['icon','nom','u']} }, answer:'P.u', options:['L','cL'],
        question:'Pour mesurer ce que contient {P.nom}, quelle unité utilise-t-on ?', sub:'L (litre) pour ce qui contient beaucoup, cL (centilitre) pour ce qui contient peu.',
        explain:'Pour {P.nom}, on utilise les {P.u == \'L\' ? \'litres (L) : c’est une grande quantité\' : \'centilitres (cL) : c’est une petite quantité\'}.', scene:{ type:'emoji', icon:'P.icon', caption:'?' } },
      { vars:{ P:{obj:'bouteilles(level)', fields:['labels','tot']} }, answer:'P.tot', suffix:' L', extras:['P.tot+1','P.tot-1','P.tot+2','P.tot*2'],
        question:'On vide toutes ces bouteilles dans une bassine. Combien de litres d\'eau y a-t-il dans la bassine ?', sub:'Ajoute ce que contient chaque bouteille{level==2 ? \' (2 bouteilles de 50 cL = 1 L)\' : \'\'}.',
        explain:'{joindre(P.labels, \' + \')} = {P.tot} L.', scene:{ type:'bouteilles', items:'P.labels' } },
      { levels:[1,2], vars:{ k:{int:[1,'level==2 ? 5 : 3']}, c:'k*100' }, answer:'c', suffix:' cL', extras:['k*10','k*1000','c+100','c+50'],
        question:'{k} L = combien de centilitres ?', sub:'1 L = 100 cL.', explain:'{k} L = {k} × 100 cL = {c} cL.', eq:'{k} L = ? cL' },
      { levels:[2], vars:{ v:{pick:[10,20,25,50]}, n:'100/v' }, answer:'n', extras:['n+1','n-1','n*2','v'],
        question:'Combien de verres de {v} cL faut-il pour remplir une bouteille de 1 L ?', sub:'1 L = 100 cL.', explain:'{n} × {v} cL = 100 cL = 1 L.', eq:'? × {v} cL = 1 L' },
      { levels:[1,2], vars:{ a:{pick:[100,200,50,75,150,300]}, b:{pick:[100,200,80,25,150,90]}, ta:"a % 100 == 0 ? (a/100) + ' L' : a + ' cL'", tb:"b % 100 == 0 ? (b/100) + ' L' : b + ' cL'" },
        where:['a != b || tries > 30'], answer:"a > b ? '>' : (a < b ? '<' : '=')", options:['<','=','>'],
        question:'Compare : {ta} … {tb}', sub:'Mets les deux dans la même unité (1 L = 100 cL).', explain:'{ta} = {a} cL et {tb} = {b} cL.', eq:'{ta} ? {tb}' }
    ],
    note:'Facile : choisir l\'unité (L ou cL), additionner des bouteilles de 1 L et 2 L. Moyen : + convertir les litres en centilitres (1 L = 100 cL), comparer. Difficile : bouteilles de 50 cL aussi, conversions jusqu\'à 5 L, combien de verres pour remplir 1 L.' });

  // ---------------------------------------------------------------------------------------------
  // 4. SITUER UN OBJET (à gauche, à droite, au-dessus, en dessous, entre)
  // ---------------------------------------------------------------------------------------------
  var SIT_ANIMAUX = [['🐱','chat','du chat'],['🐶','chien','du chien'],['🐰','lapin','du lapin'],['🦊','renard','du renard'],['🐻','ours','de l\'ours'],
    ['🐸','grenouille','de la grenouille'],['🐷','cochon','du cochon'],['🐮','vache','de la vache'],['🐵','singe','du singe'],['🦁','lion','du lion'],
    ['🐼','panda','du panda'],['🐯','tigre','du tigre'],['🐔','poule','de la poule'],['🐧','manchot','du manchot'],['🐢','tortue','de la tortue'],['🦉','hibou','du hibou']];
  function sitLab(a){ return a[0] + ' ' + a[1]; }
  function sitLe(a){ var de = a[2]; return de.indexOf('du ') === 0 ? 'le ' + de.slice(3) : de.indexOf('de la ') === 0 ? 'la ' + de.slice(6) : 'l\'' + de.slice(5); }
  TEMPLATE_FNS.situer = function(level){
    var R = level === 0 ? 1 : 3, C = level === 0 ? 6 : 3, n = R*C, an = shuffle(SIT_ANIMAUX.slice()).slice(0, n), g = [], r, c;
    for(r=0;r<R;r++){ g.push([]); for(c=0;c<C;c++) g[r].push(an[r*C + c]); }
    var kinds = level === 0 ? ['g','d','entre'] : level === 1 ? ['g','d','h','b'] : ['entre','entreV','coin','g2','hb'];
    var k = pick(kinds), q, ans;
    function at(rr, cc){ return g[rr][cc]; }
    if(k === 'g' || k === 'd'){ r = randInt(0, R-1); c = k === 'g' ? randInt(1, C-1) : randInt(0, C-2);
      q = 'Qui est juste à ' + (k === 'g' ? 'gauche' : 'droite') + ' ' + at(r, c)[2] + ' ' + at(r, c)[0] + ' ?'; ans = at(r, k === 'g' ? c-1 : c+1); }
    else if(k === 'h' || k === 'b'){ c = randInt(0, C-1); r = k === 'h' ? randInt(1, R-1) : randInt(0, R-2);
      q = 'Qui est juste ' + (k === 'h' ? 'au-dessus' : 'en dessous') + ' ' + at(r, c)[2] + ' ' + at(r, c)[0] + ' ?'; ans = at(k === 'h' ? r-1 : r+1, c); }
    else if(k === 'entre'){ r = randInt(0, R-1); c = randInt(1, C-2);
      q = 'Qui est entre ' + sitLe(at(r, c-1)) + ' ' + at(r, c-1)[0] + ' et ' + sitLe(at(r, c+1)) + ' ' + at(r, c+1)[0] + ' ?'; ans = at(r, c); }
    else if(k === 'entreV'){ c = randInt(0, C-1);
      q = 'Qui est entre ' + sitLe(at(0, c)) + ' ' + at(0, c)[0] + ' (en haut) et ' + sitLe(at(2, c)) + ' ' + at(2, c)[0] + ' (en bas) ?'; ans = at(1, c); }
    else if(k === 'coin'){ var cr = pick([[0,0,'en haut à gauche'],[0,2,'en haut à droite'],[2,0,'en bas à gauche'],[2,2,'en bas à droite']]);
      q = 'Qui est dans le coin ' + cr[2] + ' ?'; ans = at(cr[0], cr[1]); }
    else if(k === 'g2'){ r = randInt(0, 2);
      q = 'Qui est deux cases à droite ' + at(r, 0)[2] + ' ' + at(r, 0)[0] + ' ?'; ans = at(r, 2); }
    else { c = randInt(0, 2);
      q = 'Qui est tout en bas, dans la même colonne que ' + sitLe(at(0, c)) + ' ' + at(0, c)[0] + ' ?'; ans = at(2, c); }
    var wrong = shuffle(an.filter(function(a){ return a !== ans && q.indexOf(a[0]) === -1; })).slice(0, 3).map(sitLab);   // jamais un animal cité dans la question
    return { grid:g.map(function(row){ return row.map(function(a){ return a[0]; }); }), q:q, ans:sitLab(ans), le:sitLe(ans) + ' ' + ans[0], wrong:wrong };
  };
  SCENES.situer = { exprs:['g'], texts:[],
    make:function(a){ return { g:a.g }; },
    draw:function(svg, d){
      var R = d.g.length, C = d.g[0].length, s = Math.min(36, 180 / C, 170 / R), x0 = 100 - C*s/2, y0 = 100 - R*s/2;
      d.g.forEach(function(row, r){ row.forEach(function(ic, c){
        svg.appendChild(el('rect', { x:x0 + c*s + 1, y:y0 + r*s + 1, width:s - 2, height:s - 2, rx:6, fill:'var(--surface)', stroke:'var(--accent)', 'stroke-width':1.5 }));
        scText(svg, x0 + c*s + s/2, y0 + r*s + s*0.72, s*0.62, ic);
      }); });
    } };
  registerTemplateType({ id:'situer', domain:'repere', label:'Situer un objet', longLabel:'Situer un objet (gauche, droite, dessus, dessous, entre)', defaultLevels:[0,1,2], tag:'Se repérer',
    levels:[ {}, {}, {} ],
    forms:[ { vars:{ P:{obj:'situer(level)', fields:['grid','q','ans','le','wrong']} }, answer:'P.ans', wrong:'P.wrong',
      question:'{P.q}', sub:'Regarde le dessin : ta gauche est la gauche du dessin.', explain:'C\'est {P.le}.', scene:{ type:'situer', g:'P.grid' } } ],
    note:'Facile : 6 animaux en ligne : juste à gauche, juste à droite, entre deux. Moyen : grille de 3 × 3 : à gauche, à droite, au-dessus, en dessous. Difficile : entre (en ligne ou en colonne), les coins, deux cases à droite, tout en bas de la colonne.' });

  // ---------------------------------------------------------------------------------------------
  // 5. EUROS ET CENTIMES
  // ---------------------------------------------------------------------------------------------
  function euroTxt(c){ var e = Math.floor(c/100), r = c % 100; return e ? (r ? e + ' € ' + r + ' c' : e + ' €') : r + ' c'; }
  TEMPLATE_FNS.euroTxt = euroTxt;
  TEMPLATE_FNS.pieces = function(level){
    var pool = level === 0 ? [1,2,5,10,20] : level === 1 ? [10,20,50,5] : [200,100,50,20,10];
    var n = randInt(2, level === 2 ? 4 : 3), items = [], tot = 0;
    for(var i=0;i<n;i++){ var v = pick(pool); items.push(v); tot += v; }
    if(level === 2 && tot < 100){ items[0] = 100; tot = items.reduce(function(s, v){ return s + v; }, 0); }
    var good = euroTxt(tot), seen = {}, wrong = [];
    seen[good] = 1;
    shuffle([tot + 10, tot - 10, tot + 100, tot - 100, tot + 20, tot + 1, Math.floor(tot/100) + (tot%100)*100]).forEach(function(v){
      if(v > 0 && v < 1000){ var t = euroTxt(v); if(!seen[t] && wrong.length < 3){ seen[t] = 1; wrong.push(t); } } });
    return { items:items, labels:items.map(euroTxt), tot:tot, good:good, wrong:wrong };
  };
  SCENES.pieces = { exprs:['items'], texts:[],
    make:function(a){ return { items:(a.items || []).slice(0, 4) }; },
    draw:function(svg, d){
      var pos = [[55,100],[100,62],[145,100],[100,142]];
      d.items.forEach(function(v, i){
        var cx = pos[i][0], cy = pos[i][1], r = v >= 100 ? 28 : v >= 10 ? 24 : 19;
        svg.appendChild(el('circle', { cx:cx, cy:cy, r:r, fill:v >= 100 ? 'var(--accent3)' : v >= 10 ? '#e8c55a' : '#c8875a', stroke:'var(--text)', 'stroke-width':2.5 }));
        if(v >= 100) svg.appendChild(el('circle', { cx:cx, cy:cy, r:r - 7, fill:'none', stroke:'var(--text)', 'stroke-width':1 }));
        scText(svg, cx, cy + 5, v >= 100 ? 14 : 13, euroTxt(v), null, '800');
      });
    } };
  registerTemplateType({ id:'centimes', domain:'calcul', label:'Euros et centimes', longLabel:'Monnaie : euros et centimes', defaultLevels:[0,1,2], tag:'Monnaie',
    levels:[ {}, {}, {} ],
    forms:[
      { vars:{ P:{obj:'pieces(level)', fields:['items','labels','tot','good','wrong']} }, answer:'P.good', wrong:'P.wrong',
        question:'Combien d\'argent y a-t-il en tout ?', sub:'Ajoute la valeur de chaque pièce{level==2 ? \' (100 centimes = 1 €)\' : \'\'}.',
        explain:'{joindre(P.labels, \' + \')} = {P.good}.', scene:{ type:'pieces', items:'P.items' } },
      { levels:[1,2], vars:{ e:{int:[1,'level==2 ? 9 : 3']}, c:'e*100' }, answer:'c', suffix:' c', extras:['e*10','e*1000','c+10','e'],
        question:'{e} € = combien de centimes ?', sub:'1 € = 100 centimes.', explain:'{e} € = {e} × 100 c = {c} c.', eq:'{e} € = ? c' },
      { levels:[1,2], vars:{ a:{int:[1,9],step:10}, m:'100-a' }, answer:'m', suffix:' c', extras:['m+10','m-10','a','100'],
        question:'J\'ai {a} centimes. Combien me manque-t-il pour avoir 1 € ?', sub:'1 € = 100 centimes.', explain:'{a} + {m} = 100 centimes = 1 €.', eq:'{a} c + ? = 1 €' },
      { levels:[2], vars:{ e:{int:[1,5]}, c:{int:[1,9],step:10}, t:'e*100+c' }, answer:'t', suffix:' c', extras:['e+c','e*10+c','t+100','t-10'],
        question:'{e} € et {c} c, c\'est combien de centimes ?', sub:'1 € = 100 centimes.', explain:'{e} € = {e*100} c, et {e*100} + {c} = {t} c.', eq:'{e} € {c} c = ? c' }
    ],
    note:'Facile : additionner des pièces de 1, 2, 5, 10 et 20 centimes. Moyen : pièces de 5 à 50 c, convertir les euros en centimes (1 € = 100 c), compléter jusqu\'à 1 €. Difficile : pièces de 10 c à 2 € (résultat en euros et centimes), conversions.' });

  // ---------------------------------------------------------------------------------------------
  // 6. TABLEAU DE MULTIPLICATION
  // ---------------------------------------------------------------------------------------------
  TEMPLATE_FNS.tabmul = function(level){
    var rowsPool = level === 0 ? [1,2,10] : level === 1 ? [2,3,4,5] : [3,4,5,6], rows = shuffle(rowsPool.slice()).slice(0, 3).sort(function(a, b){ return a - b; });
    var c0 = level === 0 ? 1 : randInt(1, 6), cols = [c0, c0+1, c0+2, c0+3, c0+4];
    var qr = randInt(0, 2), qc = randInt(0, 4), r = rows[qr], c = cols[qc];
    return { rows:rows, cols:cols, qr:qr, qc:qc, r:r, c:c, ans:r*c };
  };
  SCENES.tabmul = { exprs:['p'], texts:[],
    make:function(a){ return { p:a.p }; },
    draw:function(svg, d){
      var p = d.p, s = 30, x0 = 100 - 3*s, y0 = 100 - 2*s;
      function cell(cx, cy, txt, head, q){
        svg.appendChild(el('rect', { x:x0 + cx*s, y:y0 + cy*s, width:s, height:s, fill:q ? 'var(--accent2)' : head ? 'var(--surface2)' : 'var(--surface)', 'fill-opacity':q ? .55 : 1, stroke:'var(--text)', 'stroke-width':1.3 }));
        scText(svg, x0 + cx*s + s/2, y0 + cy*s + s*0.68, String(txt).length > 2 ? 12 : 14, txt, null, head || q ? '800' : '600');
      }
      cell(0, 0, '×', true);
      p.cols.forEach(function(c, j){ cell(j + 1, 0, c, true); });
      p.rows.forEach(function(r, i){
        cell(0, i + 1, r, true);
        p.cols.forEach(function(c, j){ var q = i === p.qr && j === p.qc; cell(j + 1, i + 1, q ? '?' : r*c, false, q); });
      });
    } };
  registerTemplateType({ id:'tableMul', domain:'calcul', label:'Tableau de multiplication', longLabel:'Tableau de multiplication (lire une case)', defaultLevels:[1,2], tag:'Tables',
    levels:[ {}, {}, {} ],
    forms:[ { vars:{ P:{obj:'tabmul(level)', fields:['rows','cols','qr','qc','r','c','ans']} }, answer:'P.ans', extras:['P.ans+P.r','P.ans-P.r','P.ans+P.c','P.ans+1','P.r+P.c'],
      question:'Quel nombre se cache sous le « ? » ?', sub:'Croise la ligne et la colonne : ligne × colonne.',
      explain:'Ligne {P.r}, colonne {P.c} : {P.r} × {P.c} = {P.ans}.', scene:{ type:'tabmul', p:'P' } } ],
    note:'Un morceau du tableau de multiplication (3 lignes, 5 colonnes), une case cachée. Facile : lignes 1, 2 et 10, colonnes 1 à 5. Moyen : lignes de 2 à 5, colonnes jusqu\'à 10. Difficile : lignes de 3 à 6, colonnes jusqu\'à 10.' });

  // ---------------------------------------------------------------------------------------------
  // 7. MAISONS DES NOMBRES et TABLES D'ADDITION
  // ---------------------------------------------------------------------------------------------
  SCENES.maison = { exprs:['n','rows'], texts:[],
    make:function(a){ return { n:a.n, rows:(a.rows || []).slice(0, 4) }; },
    draw:function(svg, d){
      svg.appendChild(el('polygon', { points:'40,64 100,20 160,64', fill:'var(--accent)', 'fill-opacity':.7, stroke:'var(--text)', 'stroke-width':2.5, 'stroke-linejoin':'round' }));
      scText(svg, 100, 56, 24, d.n, null, '800');
      var h = d.rows.length * 30 + 10;
      svg.appendChild(el('rect', { x:48, y:64, width:104, height:h, fill:'var(--surface)', stroke:'var(--text)', 'stroke-width':2.5 }));
      d.rows.forEach(function(row, i){
        svg.appendChild(el('line', { x1:100, y1:68 + i*30, x2:100, y2:92 + i*30, stroke:'var(--text-soft)', 'stroke-width':1 }));
        scText(svg, 74, 87 + i*30, 18, row[0], null, '800');
        scText(svg, 126, 87 + i*30, 18, row[1], row[1] === '?' ? '#c0392b' : null, '800');
      });
    } };
  // trois lignes de la maison de n (dont celle de la question, avec « ? »)
  TEMPLATE_FNS.maisonRows = function(n, a){
    var others = [], g = 0;
    while(others.length < 2 && g++ < 50){ var x = randInt(0, n); if(x !== a && others.indexOf(x) === -1) others.push(x); }
    var rows = others.map(function(x){ return [x, n - x]; });
    rows.splice(randInt(0, rows.length), 0, [a, '?']);
    return rows;
  };
  registerTemplateType({ id:'maisons', domain:'calcul', label:'Maisons des nombres', longLabel:'Maisons des nombres et tables d\'addition', defaultLevels:[0,1,2], tag:'Calcul',
    levels:[ { maisons:[5,6,7], tadd:[2,3] }, { maisons:[6,7,8,9], tadd:[3,4,5,6] }, { maisons:[8,9,10], tadd:[6,7,8,9] } ],
    forms:[
      { vars:{ n:{pick:'maisons'}, a:{int:[0,'n']}, r:'n-a', rows:'maisonRows(n, a)' }, answer:'r', extras:['r+1','r-1','n','a'],
        question:'Dans la maison du {n}, quel nombre va avec {a} ?', sub:'Dans chaque étage, les deux nombres font {n} ensemble.',
        explain:'{a} + {r} = {n}.', scene:{ type:'maison', n:'n', rows:'rows' } },
      { vars:{ t:{pick:'tadd'}, k:{int:[1,9]}, s:'t+k' }, answer:'s', extras:['s+1','s-1','s+10','t*k'],
        question:'Table d\'addition de {t} : combien font {t} + {k} ?', sub:'Récite la table de {t}.', explain:'{t} + {k} = {s}.', eq:'{t} + {k} = ?' },
      { levels:[1,2], vars:{ t:{pick:'tadd'}, k:{int:[1,9]}, s:'t+k' }, answer:'k', extras:['k+1','k-1','s','t'],
        question:'Table d\'addition de {t} : {t} + ? = {s}', sub:'Cherche ce qu\'il faut ajouter à {t}.', explain:'{t} + {k} = {s}.', eq:'{t} + ? = {s}' }
    ],
    note:'Maison d\'un nombre (ses décompositions : 7 = 3 + 4) et tables d\'addition. Facile : maisons de {liste(maisons0)}, tables de {liste(tadd0)}. Moyen : maisons de {liste(maisons1)}, tables de {liste(tadd1)}, aussi le nombre manquant. Difficile : maisons de {liste(maisons2)}, tables de {liste(tadd2)}.' });

  // ---------------------------------------------------------------------------------------------
  // 8. TABLEAU DES NOMBRES (de 1 à 100, 10 par ligne)
  // ---------------------------------------------------------------------------------------------
  TEMPLATE_FNS.tab100 = function(level){
    var r = randInt(1, 8), c = randInt(1, 8), n = r*10 + c + 1, cells = [], dr, dc;
    var moves = level === 0 ? [[0,-1],[0,1]] : level === 1 ? [[-1,0],[1,0],[0,-1],[0,1]] : [[-1,-1],[-1,1],[1,-1],[1,1],[-1,0],[1,0]];
    var mv = pick(moves); dr = mv[0]; dc = mv[1];
    for(var i=-1;i<=1;i++){ cells.push([]); for(var j=-1;j<=1;j++){
      var v = n + i*10 + j, show;
      if(i === dr && j === dc) show = '?';
      else if(level === 0) show = String(v);
      else if(level === 1) show = (i === 0 || j === 0) ? String(v) : '';
      else show = (i === 0 && j === 0) ? String(v) : '';
      cells[i+1].push(show);
    } }
    return { cells:cells, ans:n + dr*10 + dc, n:n, dir:dr === 0 ? (dc < 0 ? 'juste avant' : 'juste après') : (dr < 0 ? 'au-dessus' : 'en dessous') + (dc ? (dc < 0 ? ' et à gauche' : ' et à droite') : '') + ' de' };
  };
  SCENES.tab100 = { exprs:['cells'], texts:[],
    make:function(a){ return { cells:a.cells }; },
    draw:function(svg, d){
      var s = 52, x0 = 100 - 1.5*s, y0 = 100 - 1.5*s;
      d.cells.forEach(function(row, i){ row.forEach(function(t, j){
        var q = t === '?';
        svg.appendChild(el('rect', { x:x0 + j*s, y:y0 + i*s, width:s, height:s, fill:q ? 'var(--accent2)' : (i === 1 && j === 1) ? 'var(--accent3)' : 'var(--surface)', 'fill-opacity':q ? .55 : (i === 1 && j === 1) ? .5 : 1, stroke:'var(--text)', 'stroke-width':1.5 }));
        if(t) scText(svg, x0 + j*s + s/2, y0 + i*s + s*0.64, 20, t, null, '800');
      }); });
    } };
  registerTemplateType({ id:'tableau100', domain:'nombres', label:'Tableau des nombres', longLabel:'Tableau des nombres (de 1 à 100)', defaultLevels:[0,1,2], tag:'Nombres',
    levels:[ {}, {}, {} ],
    forms:[ { vars:{ P:{obj:'tab100(level)', fields:['cells','ans','n','dir']} }, answer:'P.ans', extras:['P.ans+1','P.ans-1','P.ans+10','P.ans-10','P.ans+2'],
      question:'Dans le tableau des nombres, quel nombre se cache sous le « ? » ?', sub:'Dans une ligne, on avance de 1 ; d\'une ligne à la suivante, on avance de 10.',
      explain:'Le « ? » est {P.dir} {P.n} : c\'est {P.ans}.', scene:{ type:'tab100', cells:'P.cells' } } ],
    note:'Un morceau du tableau des nombres de 1 à 100 (10 nombres par ligne). Facile : le nombre juste avant ou juste après, voisins écrits. Moyen : aussi au-dessus (−10) et en dessous (+10). Difficile : aussi en diagonale, avec seulement le nombre du milieu écrit.' });

  // ---------------------------------------------------------------------------------------------
  // 9. MULTIPLIER PAR 10 et 10. DIZAINES EN TOUT
  // ---------------------------------------------------------------------------------------------
  registerTemplateType({ id:'fois10', domain:'calcul', label:'Multiplier par 10', longLabel:'Multiplier par 10', defaultLevels:[0,1,2], tag:'Calcul',
    levels:[ { lo:1, hi:9 }, { lo:10, hi:50 }, { lo:10, hi:99 } ],
    forms:[
      { vars:{ n:{int:['lo','hi']}, r:'n*10' }, answer:'r', extras:['n+10','r+10','n*100','r+1'],
        question:'Combien font {n} × 10 ?', sub:'Multiplier par 10 : on ajoute un 0 à droite.', explain:'{n} × 10 = {r} : chaque unité devient une dizaine.', eq:'{n} × 10 = ?' },
      { vars:{ n:{int:['lo','hi']}, r:'n*10' }, answer:'n', extras:['n+1','r','n*100','n+10'],
        question:'Quel nombre, multiplié par 10, donne {r} ?', sub:'Enlève le 0 de droite.', explain:'{n} × 10 = {r}.', eq:'? × 10 = {r}' },
      { vars:{ n:{int:['lo','hi']}, r:'n*10' }, answer:'r', extras:['n','n+10','r+10','n*100'],
        question:"{nb(n, 'dizaine')}, c'est combien d'unités ?", sub:'Une dizaine = 10 unités.', explain:'{n} × 10 = {r} unités.', eq:"{nb(n, 'dizaine')} = ?" }
    ],
    note:'n × 10, le nombre manquant (? × 10), n dizaines en unités. Facile : n de {lo0} à {hi0} ; Moyen : de {lo1} à {hi1} ; Difficile : de {lo2} à {hi2}.' });

  registerTemplateType({ id:'dizainesTout', domain:'nombres', label:'Dizaines en tout', longLabel:'Centaines, dizaines en tout et unités restantes', defaultLevels:[0,1,2], tag:'Nombres',
    levels:[ { lo:20, hi:99 }, { lo:100, hi:499 }, { lo:100, hi:999 } ],
    forms:[
      { vars:{ n:{int:['lo','hi']}, D:'floor(n/10)', d:'floor(n/10)%10' }, where:['D != d || level == 0'], answer:'D', extras:['d','D+1','D-1','n%10','floor(n/100)'],
        question:'Combien y a-t-il de dizaines en tout dans {n} ?', sub:'On compte toutes les dizaines, celles des centaines aussi (1 centaine = 10 dizaines).',
        explain:"{n} = {nb(D, 'dizaine')} et {nb(n%10, 'unité')} : il y a {nb(D, 'dizaine')} en tout.", eq:'{n}' },
      { vars:{ n:{int:['lo','hi']}, u:'n%10' }, answer:'u', extras:['floor(n/10)','u+1','u+2','10-u'],
        question:'On range {n} cubes par paquets de 10. Combien reste-t-il de cubes tout seuls ?', sub:'Les cubes restants, ce sont les unités.',
        explain:"{n} = {nb(floor(n/10), 'paquet')} de 10 et {nb(u, 'cube restant', 'cubes restants')}.", eq:'{n} cubes' },
      { levels:[1,2], vars:{ n:{int:['lo','hi']}, c:'floor(n/100)', d:'floor(n/10)%10', u:'n%10' }, answer:'d', extras:['floor(n/10)','c','u','d+1'],
        question:"{n} = {nb(c, 'centaine')} + ? dizaines + {nb(u, 'unité')}", sub:'Après les centaines, combien reste-t-il de dizaines ?', explain:"{n} = {nb(c, 'centaine')}, {nb(d, 'dizaine')} et {nb(u, 'unité')}.", eq:'{c} c + ? d + {u} u' },
      { levels:[2], vars:{ n:{int:['lo','hi']}, C:'floor(n/100)', D:'floor(n/10)' }, answer:'C', extras:['D','C+1','n%100','floor(n/10)%10'],
        question:'Combien de paquets de 100 peut-on faire avec {n} cubes ?', sub:'Un paquet de 100, c\'est une centaine.', explain:"{n} = {nb(C, 'centaine')} et {nb(n%100, 'cube restant', 'cubes restants')}.", eq:'{n} cubes' }
    ],
    note:'Nombre de dizaines en tout, unités restantes après des paquets de 10, dizaines restantes après les centaines. Facile : de {lo0} à {hi0} ; Moyen : de {lo1} à {hi1} ; Difficile : de {lo2} à {hi2}, aussi les paquets de 100.' });

  // ---------------------------------------------------------------------------------------------
  // 11. LE CERCLE
  // ---------------------------------------------------------------------------------------------
  // kind : 'centre' (quel point est le centre), 'sur' (quel point est sur le cercle), 'seg' (rayon, diamètre ou ni l'un ni l'autre), 'mesure'
  TEMPLATE_FNS.cercle = function(level){
    var kinds = level === 0 ? ['centre','sur'] : level === 1 ? ['centre','sur','seg'] : ['seg','mesure','mesureR'], k = pick(kinds), R = 66, cx = 100, cy = 100;
    var letters = ['A','B','C','D'], pts = [], ans, wrong, q, seg = null, label = '';
    function onC(a){ return [cx + R*Math.cos(a), cy + R*Math.sin(a)]; }
    if(k === 'centre' || k === 'sur'){
      var good = k === 'centre' ? [cx, cy] : onC(rand(0, 6.28));
      var bad = k === 'centre' ? [[cx + 24, cy - 14], [cx - 20, cy + 26], onC(rand(0, 6.28))] : [[cx, cy], [cx + 30, cy + 10], [cx + R + 14, cy - 20]];
      var all = shuffle([good].concat(bad));
      all.forEach(function(p, i){ pts.push([p[0], p[1], letters[i]]); if(p === good) ans = letters[i]; });
      q = k === 'centre' ? 'Quel point est le centre du cercle ?' : 'Quel point est sur le cercle ?';
      wrong = letters.filter(function(l){ return l !== ans; });
    } else if(k === 'seg'){
      var t = pick(['rayon','diametre','corde']), a0 = rand(0, 6.28);
      seg = t === 'rayon' ? [cx, cy].concat(onC(a0)) : t === 'diametre' ? onC(a0).concat(onC(a0 + Math.PI)) : onC(a0).concat(onC(a0 + 1.6));
      q = 'Le segment rouge est…'; ans = t === 'rayon' ? 'un rayon' : t === 'diametre' ? 'un diamètre' : 'ni un rayon, ni un diamètre';
      wrong = ['un rayon','un diamètre','ni un rayon, ni un diamètre'].filter(function(x){ return x !== ans; });
    } else {
      var r = randInt(2, 9);
      if(k === 'mesure'){ seg = [cx, cy].concat(onC(-0.5)); label = r + ' cm'; q = 'Le rayon mesure ' + r + ' cm. Combien mesure le diamètre ?'; ans = (2*r) + ' cm'; }
      else { seg = onC(Math.PI - 0.3).concat(onC(-0.3)); label = (2*r) + ' cm'; q = 'Le diamètre mesure ' + (2*r) + ' cm. Combien mesure le rayon ?'; ans = r + ' cm'; }
      var n = parseInt(ans, 10);
      wrong = [n + 1, n - 1 > 0 ? n - 1 : n + 3, k === 'mesure' ? r : 4*r].map(function(v){ return v + ' cm'; }).filter(function(x){ return x !== ans; });
      if(wrong.length < 3) wrong.push((n + 2) + ' cm');
    }
    return { pts:pts, seg:seg, label:label, q:q, ans:ans, wrong:wrong.slice(0, 3), centre:k !== 'centre',
      exp:{ centre:'C\'est le point ' + ans + ' : il est au milieu, à la même distance de tous les points du cercle.', sur:'C\'est le point ' + ans + ' : il est posé sur la ligne du cercle.',
        seg:'C\'est ' + ans + '. Le rayon va du centre au cercle ; le diamètre traverse le cercle en passant par le centre.',
        mesure:'Le diamètre vaut 2 rayons : 2 × ' + r + ' = ' + (2*r) + ' cm.', mesureR:'Le rayon est la moitié du diamètre : la moitié de ' + (2*r) + ', c\'est ' + r + ' cm.' }[k] };
  };
  SCENES.cercle = { exprs:['p'], texts:[],
    make:function(a){ return { p:a.p }; },
    draw:function(svg, d){
      var p = d.p;
      svg.appendChild(el('circle', { cx:100, cy:100, r:66, fill:'var(--accent3)', 'fill-opacity':.18, stroke:'var(--accent)', 'stroke-width':3 }));
      if(p.centre) svg.appendChild(el('circle', { cx:100, cy:100, r:3, fill:'var(--text)' }));
      if(p.seg){
        svg.appendChild(el('line', { x1:p.seg[0], y1:p.seg[1], x2:p.seg[2], y2:p.seg[3], stroke:'#c0392b', 'stroke-width':4, 'stroke-linecap':'round' }));
        if(p.label) scText(svg, (p.seg[0] + p.seg[2])/2, (p.seg[1] + p.seg[3])/2 - 8, 14, p.label, '#c0392b', '800');
      }
      p.pts.forEach(function(q){
        svg.appendChild(el('circle', { cx:q[0], cy:q[1], r:4.5, fill:'var(--text)' }));
        scText(svg, q[0] + 11, q[1] - 7, 14, q[2], null, '800');
      });
    } };
  registerTemplateType({ id:'cercle', domain:'formes', label:'Le cercle', longLabel:'Le cercle (centre, rayon, diamètre)', defaultLevels:[0,1,2], tag:'Formes',
    levels:[ {}, {}, {} ],
    forms:[ { vars:{ P:{obj:'cercle(level)', fields:['pts','seg','label','q','ans','wrong','centre','exp']} }, answer:'P.ans', wrong:'P.wrong',
      question:'{P.q}', sub:'Le centre est au milieu ; tous les points du cercle sont à la même distance du centre.',
      explain:'{P.exp}', scene:{ type:'cercle', p:'P' } } ],
    note:'Facile : trouver le centre, ou un point sur le cercle. Moyen : + reconnaître un rayon, un diamètre (ou ni l\'un ni l\'autre). Difficile : rayon ou diamètre, et calculer l\'un à partir de l\'autre (diamètre = 2 rayons).' });

  // ---------------------------------------------------------------------------------------------
  // 12. COMPLÉTER UNE FIGURE (rectangle, carré) sur quadrillage : trouver le 4e sommet
  // ---------------------------------------------------------------------------------------------
  TEMPLATE_FNS.completer = function(level){
    var N = 7, tries = 0, P, dx, dy, ex, ey, kind;
    do {
      tries++;
      kind = level === 0 ? 'rectangle' : level === 1 ? pick(['rectangle','carré']) : pick(['carré','carré penché','rectangle']);
      if(kind === 'carré penché'){ dx = randInt(1, 2); dy = randInt(1, 3); ex = -dy; ey = dx; }
      else { dx = randInt(2, 4); dy = 0; ex = 0; ey = kind === 'carré' ? dx : pick([2, 3, 4].filter(function(v){ return v !== dx; })); }
      var x0 = randInt(0, N-1), y0 = randInt(0, N-1);
      P = [[x0, y0], [x0 + dx, y0 + dy], [x0 + dx + ex, y0 + dy + ey], [x0 + ex, y0 + ey]];
    } while(tries < 200 && P.some(function(p){ return p[0] < 0 || p[1] < 0 || p[0] > N-1 || p[1] > N-1; }));
    var miss = randInt(0, 3), D = P[miss], given = [P[(miss+1)%4], P[(miss+2)%4], P[(miss+3)%4]];
    var cands = [D], g = 0;
    var offs = shuffle([[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,-1],[1,-1],[-1,1],[2,0],[0,2]]);
    for(var i=0;i<offs.length && cands.length < 4;i++){
      var c = [D[0] + offs[i][0], D[1] + offs[i][1]];
      if(c[0] < 0 || c[1] < 0 || c[0] > N-1 || c[1] > N-1) continue;
      if(cands.concat(given).some(function(q){ return q[0] === c[0] && q[1] === c[1]; })) continue;
      cands.push(c);
    }
    var letters = ['A','B','C','D'], order = shuffle(cands.slice()), ans = letters[order.indexOf(D)];
    return { N:N, given:given, cands:order.map(function(c, i){ return [c[0], c[1], letters[i]]; }), ans:ans, kind:kind };
  };
  SCENES.completer = { exprs:['p'], texts:[],
    make:function(a){ return { p:a.p }; },
    draw:function(svg, d){
      var p = d.p, s = 26, x0 = 100 - (p.N - 1)*s/2, y0 = 100 - (p.N - 1)*s/2, i, j;
      function X(v){ return x0 + v*s; } function Y(v){ return y0 + v*s; }
      for(i=0;i<p.N;i++){
        svg.appendChild(el('line', { x1:X(0), y1:Y(i), x2:X(p.N-1), y2:Y(i), stroke:'var(--text-soft)', 'stroke-width':.6, 'stroke-opacity':.6 }));
        svg.appendChild(el('line', { x1:X(i), y1:Y(0), x2:X(i), y2:Y(p.N-1), stroke:'var(--text-soft)', 'stroke-width':.6, 'stroke-opacity':.6 }));
      }
      var g = p.given;
      svg.appendChild(el('polyline', { points:g.map(function(q){ return X(q[0]) + ',' + Y(q[1]); }).join(' '), fill:'none', stroke:'var(--accent)', 'stroke-width':4, 'stroke-linejoin':'round' }));
      g.forEach(function(q){ svg.appendChild(el('circle', { cx:X(q[0]), cy:Y(q[1]), r:5, fill:'var(--accent)', stroke:'var(--text)', 'stroke-width':1.5 })); });
      p.cands.forEach(function(q){
        svg.appendChild(el('circle', { cx:X(q[0]), cy:Y(q[1]), r:4.5, fill:'#c0392b' }));
        scText(svg, X(q[0]) + 9, Y(q[1]) - 6, 13, q[2], '#c0392b', '800');
      });
    } };
  registerTemplateType({ id:'completerForme', domain:'formes', label:'Compléter une figure', longLabel:'Compléter un rectangle ou un carré (4e sommet)', defaultLevels:[0,1,2], tag:'Formes',
    levels:[ {}, {}, {} ],
    forms:[ { vars:{ P:{obj:'completer(level)', fields:['N','given','cands','ans','kind']} }, answer:'P.ans', options:['A','B','C','D'], cols3:false,
      question:'Quel point faut-il relier pour finir le {P.kind == \'carré penché\' ? \'carré\' : P.kind} ?', sub:'Les côtés opposés sont pareils : même longueur, même direction.',
      explain:'C\'est le point {P.ans} : on refait le même chemin que le côté d\'en face{P.kind == \'rectangle\' ? \'\' : \', et les 4 côtés ont la même longueur\'}.', scene:{ type:'completer', p:'P' } } ],
    note:'Trois sommets sont reliés sur le quadrillage : on choisit, parmi 4 points, le 4e sommet. Facile : rectangle. Moyen : rectangle ou carré. Difficile : aussi un carré penché.' });
