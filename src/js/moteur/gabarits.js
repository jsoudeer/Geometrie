  /* ===================== GABARITS D'ACTIVITÉS (moteur de fiches) =====================
     Une activité arithmétique = une FICHE de données (voir fiches-calcul.js) lue par ce moteur :
     quoi tirer (variables), quelles contraintes (where), la bonne réponse, les fausses réponses,
     les textes, le dessin. Le jeu, les tests et (plus tard) l'éditeur lisent la même fiche.
     COHÉRENCE DE L'ÉCRAN (coherence_check.js) : chaque information une seule fois. Pas de `scene` si le dessin ne ferait que
     recopier la question (l'énoncé s'affiche alors en grand) ; `sub` seulement s'il apprend quelque chose (définition,
     unité, légende), jamais « observe bien », jamais la réponse ; `titre` = question affichée quand la figure porte déjà les nombres
     (`question`, complète, reste lue à voix haute).
     Les scènes (blocks, scatter, grid, objets, numberline, fraction, clock, cells, money, posee, frise, voisins, sauts) sont dans SCENES ci-dessous. Les expressions (« a+b<=99 », « carry(a,b) ») sont évaluées par NOTRE évaluateur ci-dessous :
     jamais eval ni code saisi, donc une fiche venue d'un fichier ne peut rien exécuter.

     Fiche :
       { id, domain, label, longLabel, defaultLevels, tag?,
         levels:[ {paramètres du niveau 0}, {…1}, {…2} ],      // nombres, textes ou listes : ils entrent dans l'environnement
         forms:[ { w?, levels?, vars:{x:spec,…}, where?:[expr,…], answer:expr, question, sub?, titre?, explain,
                   scene?:{type:'blocks', hu:'hu', …} | icon?:expr (petit dessin au-dessus d'un énoncé sans figure),
                   extras?:[expr,…]  |  options?:['<','=','>'] (réponses non numériques : `answer` vaut alors l'une d'elles)
                   |  wrong:expr (réponses de texte : liste des fausses réponses, ex. others(JOURS, bonne, 3) ; `answer` est la bonne)
                   |  figures:{scene, items:expr, label?} (« quelle figure ? » : items = liste de listes de paramètres de la scène, la 1re est la bonne)
                   suffix? (unité collée aux réponses numériques : '€') } ],
         freshForms:true : les formes sortent sans remise (problèmes écrits). Variables « objet » : {person:true} (w.nom, w.il, w.Il, w.at),
         {thing:'jeu'|'gourmand'|'fruit'|'article'} (o.obj, o.sing, o.un, o.seuls, o.chacun, o.icon, o.genre), {color:true} (c.m, c.f).
         Banques de textes : JOURS, MOIS ; fonctions : at(liste,i) (en tournant), others(liste, sauf, n).
         note:'texte avec {expr}' }                              // la note de réglage est GÉNÉRÉE (voir templateNote)
     spec d'une variable : expr | {int:[lo,hi], step?} | {pick:[valeurs] ou "nomDeParamètre"} | {any:[spec,…]}
       | {obj:expr, fields:[…]} (objet calculé, par ex. par une fonction de TEMPLATE_FNS : on lit ses champs P.champ)
     Dans les textes : {expr}. Dans note : k0, k1, k2 = paramètre k du niveau 0, 1, 2. */

  // ---- évaluateur d'expressions (+ - * / % < <= > >= == != && || ! ?: appels de fonctions) ----
  var EXPR_FNS = {
    min:Math.min, max:Math.max, abs:Math.abs, floor:Math.floor, round:Math.round,
    rand:function(){ return rnd(); },
    // listes lisibles : [2,5,10] -> « 2, 5 et 10 »
    liste:function(a){ return a.length < 2 ? a.join('') : a.slice(0,-1).join(', ') + ' et ' + a[a.length-1]; },
    // élément d'une liste, en tournant : at(JOURS, 7) = le même jour que at(JOURS, 0) ; at(JOURS, -1) = le dernier
    at:function(a, i){ var n = a.length; return a[((Math.floor(i) % n) + n) % n]; },
    // n éléments de la liste, au hasard et différents, sans `except` : les fausses réponses d'une question de texte
    // joindre([5,2], '€ + ') -> « 5€ + 2 » ; total([5,2]) -> 7 ; tirages([1,2,5], 3) -> 3 valeurs au hasard (avec remise)
    joindre:function(a, sep){ return a.join(sep); },
    total:function(a){ return a.reduce(function(x, y){ return x + y; }, 0); },
    tirages:function(a, n){ var o = []; for(var i = 0; i < Math.min(40, n); i++) o.push(pick(a)); return o; },
    // la liste avec « ? » à la place de l'élément i (suites à trou)
    masque:function(a, i){ return a.map(function(v, k){ return k === i ? '?' : String(v); }); },
    // « 1 bille », « 5 billes » ; « 5 billes rouges » (accord de la couleur avec le genre de l'objet)
    nb:function(n, sing, plur){ return nb(n, sing, plur); },   // nb(1, 'cube') -> « 1 cube », nb(3, 'cube') -> « 3 cubes » (vocabulaire.js)
    nbc:function(n, sing, plur, genre, cm, cf){ return n + ' ' + (n > 1 ? plur : sing) + ' ' + (genre === 'f' ? cf : cm) + (n > 1 ? 's' : ''); },
    others:function(a, except, n){ return shuffle(a.filter(function(x, i){ return x !== except && a.indexOf(x) === i; })).slice(0, n); }
  };
  // Banques de textes : listes prêtes à l'emploi, lisibles par toutes les fiches (noms en majuscules).
  var BANKS = {
    JOURS:['lundi','mardi','mercredi','jeudi','vendredi','samedi','dimanche'],
    MOIS:['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre']
  };
  function own(o, k){ return Object.prototype.hasOwnProperty.call(o, k); }
  var EXPR_CACHE = Object.create(null);   // sans prototype : « constructor » ne doit pas être pris pour une expression déjà compilée
  function compileExpr(src){
    src = String(src);
    if(EXPR_CACHE[src]) return EXPR_CACHE[src];
    var toks = [], re = /\s*(?:(\d+(?:\.\d+)?)|([A-Za-z_][\w.]*)|'([^']*)'|(&&|\|\||<=|>=|==|!=|[-+*\/%<>!?:(),\[\]]))/y, m, pos = 0;
    while(pos < src.length){
      re.lastIndex = pos; m = re.exec(src);
      if(!m){ if(/^\s*$/.test(src.slice(pos))) break; throw new Error('expression illisible : ' + src); }
      pos = re.lastIndex;
      if(m[1] !== undefined) toks.push({ t:'n', v:parseFloat(m[1]) });
      else if(m[2] !== undefined) toks.push({ t:'i', v:m[2] });
      else if(m[3] !== undefined) toks.push({ t:'s', v:m[3] });
      else toks.push({ t:'o', v:m[4] });
    }
    var k = 0, idents = {};
    function peek(){ return toks[k]; }
    function eat(v){ var t = toks[k]; if(!t || t.t !== 'o' || t.v !== v) throw new Error('« ' + v + ' » attendu dans : ' + src); k++; }
    function isOp(v){ var t = toks[k]; return t && t.t === 'o' && t.v === v; }
    function ternary(){
      var c = orE();
      if(isOp('?')){ k++; var a = ternary(); eat(':'); var b = ternary(); return function(e){ return c(e) ? a(e) : b(e); }; }
      return c;
    }
    function bin(next, ops){
      return function(){
        var l = next();
        while(toks[k] && toks[k].t === 'o' && ops.indexOf(toks[k].v) !== -1){
          var op = toks[k++].v, r = next(), a = l;
          l = (function(a, r, op){ return function(e){
            var x = a(e), y = r(e);
            switch(op){
              case '||': return x || y; case '&&': return x && y;
              case '==': return x === y; case '!=': return x !== y;
              case '<': return x < y; case '<=': return x <= y; case '>': return x > y; case '>=': return x >= y;
              case '+': return x + y; case '-': return x - y; case '*': return x * y; case '/': return x / y; default: return x % y;
            } }; })(a, r, op);
        }
        return l;
      };
    }
    var orE, andE, eqE, relE, addE, mulE;
    mulE = bin(unary, ['*','/','%']); addE = bin(mulE, ['+','-']); relE = bin(addE, ['<','<=','>','>=']);
    eqE = bin(relE, ['==','!=']); andE = bin(eqE, ['&&']); orE = bin(andE, ['||']);
    function unary(){
      if(isOp('-')){ k++; var u = unary(); return function(e){ return -u(e); }; }
      if(isOp('!')){ k++; var v = unary(); return function(e){ return !v(e); }; }
      return primary();
    }
    function primary(){
      var t = toks[k++];
      if(!t) throw new Error('expression incomplète : ' + src);
      if(t.t === 'n' || t.t === 's') return function(){ return t.v; };
      if(t.t === 'o' && t.v === '('){ var x = ternary(); eat(')'); return x; }
      if(t.t === 'o' && t.v === '['){
        var items = [];
        if(!isOp(']')){ do { items.push(ternary()); if(!isOp(',')) break; k++; } while(true); }
        eat(']'); return function(e){ return items.map(function(f){ return f(e); }); };
      }
      if(t.t !== 'i') throw new Error('« ' + t.v + ' » inattendu dans : ' + src);
      if(isOp('(')){
        k++; var args = [];
        if(!isOp(')')){ do { args.push(ternary()); if(!isOp(',')) break; k++; } while(true); }
        eat(')'); idents['()' + t.v] = 1;
        return function(e){
          var f = own(EXPR_FNS, t.v) ? EXPR_FNS[t.v] : own(e.__fns, t.v) ? e.__fns[t.v] : null;
          if(!f) throw new Error('fonction inconnue : ' + t.v);
          return f.apply(null, args.map(function(a){ return a(e); }));
        };
      }
      idents[t.v] = 1;
      return function(e){ return e[t.v]; };
    }
    var root = ternary();
    if(k < toks.length) throw new Error('reste inattendu dans : ' + src);
    root.idents = idents;
    return (EXPR_CACHE[src] = root);
  }
  function evalExpr(src, env){ return compileExpr(src)(env); }

  // ---- textes : « Combien font {a} + {b} ? » ----
  function compileText(src){
    var parts = String(src).split(/\{([^}]*)\}/), fs = [];
    for(var i=0;i<parts.length;i++) fs.push(i%2 ? compileExpr(parts[i]) : parts[i]);
    var fn = function(env){ return fs.map(function(f){ return typeof f === 'string' ? f : f(env); }).join(''); };
    fn.idents = {};
    fs.forEach(function(f){ if(typeof f !== 'string') for(var k in f.idents) fn.idents[k] = 1; });
    return fn;
  }

  // ---- personnes, choses, couleurs : les champs d'une valeur « objet » sont lus avec un point (w.nom, o.obj, c.m) ----
  var PERSON_FIELDS = ['nom','il','Il','at','de','que'], THING_FIELDS = ['obj','deObj','sing','seuls','chacun','icon','genre','un'], COLOR_FIELDS = ['m','f'];
  // {obj:'expr', fields:['a','b']} : un objet calculé (souvent par une fonction de TEMPLATE_FNS) dont on lit les champs P.a, P.b
  function specFields(spec){ return spec && spec.obj ? spec.fields : spec && spec.person ? PERSON_FIELDS : spec && spec.thing ? THING_FIELDS : spec && spec.color ? COLOR_FIELDS : null; }
  function drawObject(spec){
    if(spec.person) return accords(prenomAuHasard());
    if(spec.thing){
      var o = spec.thing === 'article' ? articleAuHasard() : objetAuHasard(spec.thing), v = accords(null, o);
      v.icon = o.icon || ''; v.genre = o.genre; v.un = unArticle(o);
      return v;
    }
    return pick(COULEURS);
  }

  // ---- tirage d'une variable ----
  function drawVar(spec, env){
    if(typeof spec === 'number' || typeof spec === 'string') return evalExpr(spec, env);
    if(spec.int){
      var lo = evalExpr(spec.int[0], env), hi = evalExpr(spec.int[1], env);
      return randInt(lo, hi) * (spec.step || 1);
    }
    if(spec.pick){ var list = typeof spec.pick === 'string' ? env[spec.pick] : spec.pick; return pick(list); }
    if(spec.any) return drawVar(pick(spec.any), env);
    if(spec.obj) return evalExpr(spec.obj, env);
    if(specFields(spec)) return drawObject(spec);
    throw new Error('variable inconnue : ' + JSON.stringify(spec));
  }
  function specIdents(spec, out){
    if(typeof spec === 'number') return;
    if(typeof spec === 'string'){ var c = compileExpr(spec); for(var k in c.idents) out[k] = 1; return; }
    if(spec.int) spec.int.forEach(function(x){ specIdents(x, out); });
    else if(spec.pick){ if(typeof spec.pick === 'string') out[spec.pick] = 1; }
    else if(spec.any) spec.any.forEach(function(s){ specIdents(s, out); });
    else if(spec.obj){ specIdents(spec.obj, out); if(!Array.isArray(spec.fields) || !spec.fields.length) throw new Error('« fields » manquant pour ' + spec.obj); }
    else if(specFields(spec)){
      if(spec.thing !== undefined && spec.thing !== 'article' && ['jeu','gourmand','fruit'].indexOf(spec.thing) === -1) throw new Error('chose inconnue : ' + spec.thing);
    }
    else throw new Error('variable inconnue : ' + JSON.stringify(spec));
  }

  // ---- SCÈNES : ce qui est dessiné. make(args) tire tout ce qui est aléatoire (une seule fois, à la génération) ;
  // draw(svg, données) dessine, sans rien tirer : redessiner = même image. exprs = paramètres lus comme
  // expressions, texts = paramètres lus comme textes à {trous}.
  // jusqu'à 4 pièces ou billets, sans qu'ils se touchent
  function placesMonnaie(n){ return n === 1 ? [[100,100]] : n === 2 ? [[60,100],[140,100]] : n === 3 ? [[60,74],[140,74],[100,128]] : [[60,74],[140,74],[60,128],[140,128]]; }
  function clampInt(v, lo, hi){ v = Math.floor(+v); return isNaN(v) ? lo : Math.max(lo, Math.min(hi, v)); }
  // un texte d'une scène ; « ? » (ce qu'on cherche) toujours de la même couleur
  function etiquette(svg, x, y, size, txt){
    var t = svgText(x, y, size, txt); if(/^\?/.test(String(txt))) t.setAttribute('fill', '#B3261E'); svg.appendChild(t); return t;
  }
  var SCENES = {
    // opération posée en colonnes : c d u au-dessus, une case vide par chiffre du résultat
    posee: { exprs:['a','b','op'], texts:[],
      make:function(a){ return { a:clampInt(a.a, 0, 9999), b:clampInt(a.b, 0, 9999), op:a.op === '-' ? '−' : '+' }; },
      draw:function(svg, d){
        var A = String(d.a), B = String(d.b), n = Math.max(A.length, B.length), w = 34, x1 = 100 + n*w/2, i;
        function chiffres(txt, y){ for(var j=0;j<txt.length;j++) svg.appendChild(svgText(x1 - w*(txt.length - j) + w/2, y, 34, txt.charAt(j))); }
        for(i=0;i<n;i++){
          var t = svgText(x1 - w*i - w/2, 34, 13, ['u','d','c','m'][i]); t.setAttribute('fill', 'var(--text-soft)'); svg.appendChild(t);
          svg.appendChild(el('rect',{x:x1 - w*(i+1) + 3, y:132, width:w-6, height:36, rx:6, fill:'var(--surface)', stroke:'var(--accent)', 'stroke-width':2, 'stroke-dasharray':'5,4'}));
        }
        chiffres(A, 72); chiffres(B, 114);
        svg.appendChild(svgText(x1 - w*n - 18, 114, 34, d.op));
        svg.appendChild(el('line',{x1:x1 - w*n - 30, y1:124, x2:x1 + 4, y2:124, stroke:'var(--text)', 'stroke-width':3, 'stroke-linecap':'round'}));
      } },
    // n objets rangés en lignes : on peut les entourer du regard pour partager ou faire des paquets
    objets: { exprs:['n','icon'], texts:[],
      make:function(a){ return { n:clampInt(a.n, 1, 60), icon:String(a.icon) }; },
      draw:function(svg, d){
        var per = d.n <= 8 ? 4 : d.n <= 24 ? 6 : 8, s = 24, rows = Math.ceil(d.n/per), x0 = 100 - per*s/2, y0 = 100 - rows*s/2;
        for(var i=0;i<d.n;i++) svg.appendChild(svgText(x0 + (i%per)*s + s/2, y0 + Math.floor(i/per)*s + s*0.8, 19, d.icon));
      } },
    // le temps qui passe : un début, une fin, la durée sur l'arc ; « ? » = ce qu'on cherche
    frise: { exprs:[], texts:['de','a','duree'],
      make:function(a){ return a; },
      draw:function(svg, d){
        var x1 = 34, x2 = 166, y = 120;
        svg.appendChild(el('line',{x1:8,y1:y,x2:190,y2:y,stroke:'var(--text)','stroke-width':3,'stroke-linecap':'round'}));
        svg.appendChild(el('path',{d:'M184,'+(y-6)+' L192,'+y+' L184,'+(y+6),fill:'none',stroke:'var(--text)','stroke-width':3,'stroke-linecap':'round','stroke-linejoin':'round'}));
        svg.appendChild(el('path',{d:'M'+x1+','+(y-8)+' Q100,'+(y-66)+' '+x2+','+(y-8),fill:'none',stroke:'var(--accent)','stroke-width':3.5,'stroke-dasharray':'7,5','stroke-linecap':'round'}));
        svg.appendChild(el('path',{d:'M'+(x2-11)+','+(y-15)+' L'+x2+','+(y-7)+' L'+(x2+1)+','+(y-20),fill:'none',stroke:'var(--accent)','stroke-width':3.5,'stroke-linecap':'round','stroke-linejoin':'round'}));
        [x1, x2].forEach(function(x){ svg.appendChild(el('line',{x1:x,y1:y-8,x2:x,y2:y+8,stroke:'var(--text)','stroke-width':3.5,'stroke-linecap':'round'})); });
        etiquette(svg, x1, y+28, 17, d.de); etiquette(svg, x2, y+28, 17, d.a); etiquette(svg, 100, y-46, 17, d.duree);
      } },
    // trois cases qui se suivent (jours, mois) : celle qu'on connaît au milieu, « ? » avant ou après
    voisins: { exprs:['apres'], texts:['nom'],
      make:function(a){ return { nom:a.nom, apres:!!a.apres }; },
      draw:function(svg, d){
        [[d.apres ? '' : '?', 'avant'], [d.nom, ''], [d.apres ? '?' : '', 'après']].forEach(function(c, i){
          var mid = i === 1, w = mid ? 74 : 50, x = [8, 63, 142][i];
          svg.appendChild(el('rect',{x:x,y:80,width:w,height:36,rx:8,fill:mid ? 'var(--accent2)' : 'var(--surface)','fill-opacity':mid ? .55 : 1,stroke:c[0] === '?' ? 'var(--accent)' : 'var(--text)','stroke-width':c[0] === '?' ? 2.5 : 1.8,'stroke-dasharray':c[0] ? '' : '4,4','stroke-opacity':c[0] ? 1 : .35}));
          etiquette(svg, x+w/2, c[0] === '?' ? 106 : 103, c[0] === '?' ? 22 : 13, c[0]);
          if(c[1] && c[0] === '?'){ var t = svgText(x+w/2, 131, 11, c[1]); t.setAttribute('fill', 'var(--text-soft)'); svg.appendChild(t); }
          if(i) svg.appendChild(el('path',{d:'M'+(x-5)+',98 L'+(x-1)+',98',stroke:'var(--text)','stroke-width':2}));
        });
      } },
    // « dans 4 jours / il y a 3 jours » : une case par jour, un saut par jour qui passe
    sauts: { exprs:['n','avance'], texts:['nom'],
      make:function(a){ return { n:clampInt(a.n, 1, 7), avance:!!a.avance, nom:a.nom }; },
      draw:function(svg, d){
        var w = Math.min(30, 184/(d.n+1)), x0 = 100 - w*(d.n+1)/2, y = 96, i;
        for(i=0;i<=d.n;i++){
          var debut = d.avance ? i === 0 : i === d.n, but = d.avance ? i === d.n : i === 0, x = x0 + i*w;
          svg.appendChild(el('rect',{x:x+1.5,y:y,width:w-3,height:28,rx:5,fill:debut ? 'var(--accent2)' : 'var(--surface)',stroke:but ? 'var(--accent)' : 'var(--text)','stroke-width':but ? 2.5 : 1.5}));
          if(but) etiquette(svg, x+w/2, y+21, 18, '?');
          if(debut) etiquette(svg, Math.max(34, Math.min(166, x+w/2)), y+46, 14, d.nom);
          if(i < d.n){
            var a = d.avance ? x + w/2 : x + w*1.5, b = d.avance ? x + w*1.5 : x + w/2;
            svg.appendChild(el('path',{d:'M'+a+','+(y-3)+' Q'+(a+b)/2+','+(y-26)+' '+b+','+(y-4),fill:'none',stroke:'var(--accent)','stroke-width':2}));
            svg.appendChild(el('circle',{cx:b,cy:y-4,r:2.4,fill:'var(--accent)'}));
          }
        }
      } },
    // plaques (100), barres (10), cubes (1) : « quel nombre est représenté ? »
    blocks: { exprs:['hu','te','un'], texts:[],
      make:function(a){ return { hu:clampInt(a.hu, 0, 20), te:clampInt(a.te, 0, 12), un:clampInt(a.un, 0, 30) }; },
      draw:function(svg, d){
        var hu = d.hu, te = d.te, un = d.un, i, j, s = 30, g = 3;
        for(i=0;i<hu;i++){
          var px = 8 + (i%5)*(s+g+3), py = 6 + Math.floor(i/5)*(s+g);
          svg.appendChild(el('rect',{x:px,y:py,width:s,height:s,fill:'var(--accent2)','fill-opacity':0.6,stroke:'var(--text)','stroke-width':2}));
          for(j=1;j<5;j++){
            svg.appendChild(el('line',{x1:px+j*s/5,y1:py,x2:px+j*s/5,y2:py+s,stroke:'var(--text)','stroke-width':0.5,'stroke-opacity':0.5}));
            svg.appendChild(el('line',{x1:px,y1:py+j*s/5,x2:px+s,y2:py+j*s/5,stroke:'var(--text)','stroke-width':0.5,'stroke-opacity':0.5}));
          }
        }
        var yb = hu>5 ? 82 : hu>0 ? 52 : 30;
        for(i=0;i<te;i++){
          var bx = 10 + i*13;
          svg.appendChild(el('rect',{x:bx,y:yb,width:10,height:90,fill:'var(--accent3)','fill-opacity':0.7,stroke:'var(--text)','stroke-width':1.5}));
          for(j=1;j<10;j++) svg.appendChild(el('line',{x1:bx,y1:yb+j*9,x2:bx+10,y2:yb+j*9,stroke:'var(--text)','stroke-width':0.6}));
        }
        for(i=0;i<un;i++) svg.appendChild(el('rect',{x:138+(i%3)*19,y:yb+4+Math.floor(i/3)*21,width:15,height:15,fill:'var(--accent)','fill-opacity':0.75,stroke:'var(--text)','stroke-width':1.5}));
      } },
    // n objets éparpillés sur une grille 4×4 (positions et petits décalages tirés une fois)
    scatter: { exprs:['n','icon'], texts:[],
      make:function(a){
        var cells = []; for(var i=0;i<16;i++) cells.push(i);
        var chosen = shuffle(cells).slice(0, clampInt(a.n, 0, 16));
        return { icon:a.icon, items: chosen.map(function(c){ return { c:c, dx:randInt(-6,6), dy:randInt(-4,4) }; }) };
      },
      draw:function(svg, d){ d.items.forEach(function(it){ svg.appendChild(svgText(28 + (it.c%4)*48 + it.dx, 52 + Math.floor(it.c/4)*44 + it.dy, 30, d.icon)); }); } },
    // droite graduée : nb graduations de pas `step` depuis `start`, une flèche « ? » à la graduation k
    numberline: { exprs:['start','step','nb','labelEvery','k'], texts:[],
      make:function(a){ var nb = clampInt(a.nb, 2, 20); return { start:a.start, step:a.step, nb:nb, labelEvery:clampInt(a.labelEvery, 1, nb), k:clampInt(a.k, 0, nb) }; },
      draw:function(svg, d){
        var x0 = 16, w = 168, y = 120, i;
        svg.appendChild(el('line',{x1:x0-6,y1:y,x2:x0+w+6,y2:y,stroke:'var(--text)','stroke-width':3,'stroke-linecap':'round'}));
        for(i=0;i<=d.nb;i++){
          var x = x0 + i*w/d.nb, big = i%d.labelEvery===0;
          svg.appendChild(el('line',{x1:x,y1:y-(big?11:7),x2:x,y2:y+(big?11:7),stroke:'var(--text)','stroke-width':big?3:2}));
          if(big) svg.appendChild(svgText(x, y+32, 15, String(d.start + i*d.step)));
        }
        var ax = x0 + d.k*w/d.nb;
        svg.appendChild(el('polygon',{points:(ax-10)+','+(y-52)+' '+(ax+10)+','+(y-52)+' '+ax+','+(y-14),fill:'var(--accent)',stroke:'var(--text)','stroke-width':2.5,'stroke-linejoin':'round'}));
        svg.appendChild(svgText(ax, y-60, 22, '?'));
      } },
    // rows × cols points
    grid: { exprs:['rows','cols'], texts:[],
      make:function(a){ return { rows:clampInt(a.rows, 1, 12), cols:clampInt(a.cols, 1, 12) }; },
      draw:function(svg, d){
        var r = d.rows, c = d.cols, gap = Math.min(30, 170/c, 170/r), x0 = 100 - (c-1)*gap/2, y0 = 100 - (r-1)*gap/2, i, j;
        for(i=0;i<r;i++) for(j=0;j<c;j++) svg.appendChild(el('circle',{cx:x0+j*gap,cy:y0+i*gap,r:Math.min(10,gap*0.36),fill:i%2 ? 'var(--accent2)' : 'var(--accent)',stroke:'var(--text)','stroke-width':1.8}));
      } },
    // une figure partagée en n parts égales dont k sont coloriées : disque (pie) ou bande (bar)
    fraction: { exprs:['n','k','shape'], texts:[],
      make:function(a){ var n = clampInt(a.n, 1, 12); return { n:n, k:clampInt(a.k, 0, n), shape:a.shape === 'bar' ? 'bar' : 'pie' }; },
      draw:function(svg, d){
        var fill = 'var(--accent)', off = 'var(--surface)', i, n = d.n;
        if(d.shape === 'pie'){
          var r = 75;
          for(i=0;i<n;i++){
            var a0 = -Math.PI/2 + i*2*Math.PI/n, a1 = -Math.PI/2 + (i+1)*2*Math.PI/n;
            var p = 'M 100 100 L '+(100+r*Math.cos(a0))+' '+(100+r*Math.sin(a0))+' A '+r+' '+r+' 0 0 1 '+(100+r*Math.cos(a1))+' '+(100+r*Math.sin(a1))+' Z';
            svg.appendChild(el('path',{d:p, fill:i<d.k ? fill : off, stroke:'var(--text)','stroke-width':2.5,'stroke-linejoin':'round'}));
          }
        } else {
          var w = 170, h = 85;
          for(i=0;i<n;i++) svg.appendChild(el('rect',{x:15+i*w/n, y:57.5, width:w/n, height:h, fill:i<d.k ? fill : off, stroke:'var(--text)','stroke-width':2.5}));
        }
      } },
    // une horloge à aiguilles : h (0 à 23, l'horloge ne montre que h mod 12) et m minutes
    clock: { exprs:['h','m'], texts:[],
      make:function(a){ return { h:clampInt(a.h, 0, 23), m:clampInt(a.m, 0, 59) }; },
      draw:function(svg, d){ drawClockFace(svg, angleToXY(((d.h%12) + d.m/60) * 30 - 90, CLOCK_H), angleToXY((d.m/60)*360 - 90, CLOCK_M), globalLevel < 2); } },
    // une rangée de cases contenant les valeurs de la liste (suite de nombres, « ? » pour le trou)
    cells: { exprs:['items'], texts:[],
      make:function(a){ return { items:(a.items || []).slice(0, 8).map(String) }; },
      draw:function(svg, d){
        var n = d.items.length, w = Math.min(34, (190 - (n-1)*5) / n), gap = 5, x0 = (200 - (n*w + (n-1)*gap)) / 2;
        d.items.forEach(function(txt, k){
          var x = x0 + k*(w+gap);
          svg.appendChild(el('rect',{x:x,y:88,width:w,height:34,rx:6,fill:'var(--surface)',stroke:'var(--accent)','stroke-width':2}));
          svg.appendChild(svgText(x+w/2,112,txt.length>2?16:19,txt));
        });
      } },
    // des pièces (valeur < 5) et des billets (valeur ≥ 5), jusqu'à 4
    money: { exprs:['items'], texts:[],
      make:function(a){ return { items:(a.items || []).slice(0, 4).map(function(v){ return clampInt(v, 1, 500); }) }; },
      draw:function(svg, d){
        var pos = placesMonnaie(d.items.length);
        d.items.forEach(function(v, i){
          var cx = pos[i][0], cy = pos[i][1];
          if(v < 5) svg.appendChild(el('circle',{cx:cx,cy:cy,r:26, fill:'var(--accent3)', stroke:'var(--text)','stroke-width':2.5}));
          else svg.appendChild(el('rect',{x:cx-34,y:cy-20,width:68,height:40,rx:4, fill:'var(--accent2)', stroke:'var(--text)','stroke-width':2.5}));
          svg.appendChild(svgText(cx,cy+6,16,v+'€'));
        });
      } }
  };

  var TEMPLATE_FICHES = {};
  var TEMPLATE_FNS = {};   // fonctions nommées utilisables dans les fiches (carry, explainAdd…), déclarées par fiches-calcul.js

  // Vérifie une fiche (erreur claire si elle est mal formée) : toutes les expressions se compilent,
  // tous les noms utilisés existent. Appelée à l'enregistrement.
  function validateFiche(f){
    function bad(msg){ throw new Error('fiche « ' + f.id + ' » : ' + msg); }
    ['id','domain','label','longLabel'].forEach(function(k){ if(!f[k]) bad('« ' + k + ' » manquant'); });
    if(!f.levels || f.levels.length !== 3) bad('3 niveaux attendus (Facile, Moyen, Difficile)');
    if(!f.forms || !f.forms.length) bad('aucune forme de question');
    f.forms.forEach(function(form, fi){
      var known = Object.create(null); known.level = 1; known.tries = 1;
      for(var bk in BANKS) known[bk] = 1;
      f.levels.forEach(function(p){ for(var k in p) known[k] = 1; });
      var vars = form.vars || {};
      try {
        for(var name in vars){ var need = {}; specIdents(vars[name], need); for(var n in need) if(!known[n] && !own(EXPR_FNS, n) && n.charAt(0) !== '(') bad('forme ' + fi + ' : « ' + n + ' » inconnu dans la variable ' + name); known[name] = 1; (specFields(vars[name]) || []).forEach(function(fk){ known[name + '.' + fk] = 1; }); }
        var all = [].concat(form.where || [], form.answer, form.extras || [], form.w === undefined ? [] : [form.w]).map(compileExpr)
          .concat(['question','explain'].map(function(k){ if(typeof form[k] !== 'string') bad('forme ' + fi + ' : « ' + k + ' » manquant'); return compileText(form[k]); }))
          .concat(['sub','titre'].filter(function(k){ return form[k]; }).map(function(k){ return compileText(form[k]); })).concat(form.icon ? [compileExpr(form.icon)] : []);
        if(form.eq !== undefined) bad('forme ' + fi + ' : « eq » n\'existe plus (un dessin ne recopie pas la question)');
        if(form.wrong !== undefined) all.push(compileExpr(form.wrong));
        if(form.figures){
          var fg = form.figures, fdef = own(SCENES, fg.scene) ? SCENES[fg.scene] : null;
          if(!fdef || fdef.texts.length) bad('forme ' + fi + ' : « figures » : scène inconnue ou sans paramètres numériques « ' + fg.scene + ' »');
          if(typeof fg.items !== 'string') bad('forme ' + fi + ' : « figures.items » manquant');
          all.push(compileExpr(fg.items));
        }
        var sc = form.scene, def = !sc ? { exprs:[], texts:[] } : own(SCENES, sc.type) ? SCENES[sc.type] : null;
        if(!def) bad('forme ' + fi + ' : scène inconnue « ' + sc.type + ' »');
        def.exprs.forEach(function(k){ if(sc[k] === undefined) bad('forme ' + fi + ' : scène « ' + sc.type + ' » : « ' + k + ' » manquant'); all.push(compileExpr(sc[k])); });
        def.texts.forEach(function(k){ if(typeof sc[k] !== 'string') bad('forme ' + fi + ' : scène « ' + sc.type + ' » : « ' + k + ' » manquant'); all.push(compileText(sc[k])); });
        all.forEach(function(c){ for(var n in c.idents){
          var fn = n.charAt(0) === '(' ? n.slice(2) : null;
          if(fn ? !(own(EXPR_FNS, fn) || own(TEMPLATE_FNS, fn)) : !known[n]) bad('forme ' + fi + ' : « ' + (fn || n) + ' » inconnu'); } });
      } catch(err){ if(err.message.indexOf('fiche') === 0) throw err; bad(err.message); }
    });
    compileText(f.note || '');
  }

  // Note de réglage GÉNÉRÉE depuis les paramètres de niveau : elle ne peut plus contredire le code.
  function templateNote(f){
    var env = Object.create(null); env.__fns = TEMPLATE_FNS;
    f.levels.forEach(function(p, i){ for(var k in p) env[k + i] = p[k]; });
    return compileText(f.note)(env);
  }

  function genFromFiche(f, level, svgId){
    var params = f.levels[level], base = Object.create(null), k;
    base.level = level; base.__fns = TEMPLATE_FNS;
    for(k in BANKS) base[k] = BANKS[k];
    for(k in params) base[k] = params[k];
    // forme tirée selon ses poids (expressions : « level==2 ? 0.4 : 0 »)
    var cands = [], total = 0;
    f.forms.forEach(function(form){
      if(form.levels && form.levels.indexOf(level) === -1) return;
      var w = form.w === undefined ? 1 : evalExpr(form.w, base);
      if(w > 0){ cands.push([form, w]); total += w; }
    });
    var r = rnd() * total, form = cands[cands.length-1][0];
    if(f.freshForms) form = pickFresh(f.id + '|' + level, cands.map(function(c){ return c[0]; }));      // sans remise : toutes les formes passent avant qu'une revienne
    else for(var i=0;i<cands.length;i++){ r -= cands[i][1]; if(r < 0){ form = cands[i][0]; break; } }
    var env, tries = 0;
    do {
      tries++;
      env = Object.create(base); env.tries = tries;
      for(var name in form.vars){
        var dv = drawVar(form.vars[name], env); env[name] = dv;
        if(specFields(form.vars[name])) for(var fk in dv) env[name + '.' + fk] = dv[fk];
      }
    } while(tries < 200 && (form.where || []).some(function(c){ return !evalExpr(c, env); }));
    var correct = evalExpr(form.answer, env);
    var extras = (form.extras || []).map(function(x){ return evalExpr(x, env); });
    var sc = form.scene, sdef = sc ? SCENES[sc.type] : { exprs:[], texts:[], make:function(){ return null; }, draw:function(){} }, sargs = {};
    sdef.exprs.forEach(function(k){ sargs[k] = evalExpr(sc[k], env); });
    sdef.texts.forEach(function(k){ sargs[k] = compileText(sc[k])(env); });
    var sdata = sdef.make(sargs), choices, cols3 = false;
    if(form.figures){
      // « Quelle figure… ? » : items = liste de listes de paramètres de la scène, la première est la bonne ; ordre mélangé ici
      var fg = form.figures, fdef = SCENES[fg.scene], items = evalExpr(fg.items, env);
      choices = shuffle(items.map(function(args, i){
        var a = {}; fdef.exprs.forEach(function(k, j){ a[k] = args[j]; });
        var data = fdef.make(a);
        return { ok:i === 0, figure:{ type:fg.scene, d:data }, viewBox:'0 0 200 200', draw:function(svg){ fdef.draw(svg, data); } };
      })).map(function(c, i){ c.label = (fg.label || 'Figure') + ' ' + (i + 1); return c; });
    } else if(form.wrong){
      // réponses de texte : la bonne + la liste calculée de fausses réponses, mélangées
      var good = String(correct);
      choices = shuffle([good].concat(evalExpr(form.wrong, env).map(String))).map(function(l){ return { label:l, ok:l === good }; });
    } else if(form.options){
      cols3 = form.cols3 !== false;
      choices = form.options.map(function(l){ return { label:l, ok:l === correct }; });
    } else choices = numChoices(correct, extras, form.suffix);
    return {
      tag: f.tag || 'Calcul',
      question: compileText(form.question)(env),
      titre: form.titre ? compileText(form.titre)(env) : null,
      sub: compileText(form.sub || '')(env),
      visuel: !!sc,                                                   // une figure ? sinon l'énoncé prend la place
      figure: sc ? { type:sc.type, d:sdata } : null,                  // les données dessinées, lisibles par un autre programme (export-questions.js)
      icon: form.icon ? String(evalExpr(form.icon, env)) : '',
      explain: compileText(form.explain)(env),
      draw: function(){
        var svg = document.getElementById(svgId || 'm4Svg'); svg.setAttribute('viewBox','0 0 200 200'); svg.innerHTML = "";
        sdef.draw(svg, sdata);
      },
      // après la réponse : la scène peut s'animer pour expliquer (ex. pliage de symétrie) — SCENES.x.reveal(svg, data)
      reveal: sdef.reveal ? function(){ sdef.reveal(document.getElementById(svgId || 'm4Svg'), sdata); } : null,
      cols3: cols3,
      choices: choices
    };
  }

  // Définition d'un type de Quizz à partir d'une fiche (validée) — sans l'enregistrer.
  function makeTemplateDef(f){
    validateFiche(f);
    return { id:f.id, domain:f.domain, label:f.label, longLabel:f.longLabel, defaultLevels:f.defaultLevels || [0,1,2],
      randomNote: templateNote(f), generate:function(level, svgId){ return genFromFiche(f, level, svgId); } };
  }
  function registerTemplateType(f){
    var def = makeTemplateDef(f);
    TEMPLATE_FICHES[f.id] = f;
    registerQuizType(def);
  }
