  /* ===================== ÉCRAN D'UNE QUESTION À CHOIX : la place va à ce qui compte =====================
     Quizz et « Lire l'heure » passent par afficherQuestion(). Chaque information n'est montrée qu'une fois, et la mise en
     page dépend de ce que la question contient :
       vue-texte    pas de figure : l'énoncé (calcul, problème, énigme) s'affiche en grand, au milieu
       vue-figure   une figure à lire : la question reste compacte, la figure prend toute la place libre
       vue-choix    les réponses sont des dessins et il n'y a pas d'autre figure : ce sont eux qui prennent la place
       vue-lire     un texte à lire ; vue-ecoute : quelque chose à écouter, ou un mot montré une seconde (contenu.js)
       vue-format   trier, relier, ordonner, toucher : la zone de réponse prend la place (formats.js)
     Les textes ne changent pas (mêmes caractères) : seules la taille et les coupures de ligne sont réglées ici. */
  var UNITE_RE = /^(?:mm|cm|dm|m|km|cm²|dm²|m²|mg|g|kg|t|cL|dL|L|hL|mL|h|min|s|c|€|ans|fois)[.,?!]?$/;
  function echappe(s){ return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  // Un calcul dans la phrase (« 8 + 2 ? », « 7 + ? = 10 », « 3 kg … 500 g », « ⬆ ⬅ ») : mis en valeur, jamais coupé.
  var CALC_RE = (function(){
    var nb = '\\(?\\d[\\d\\u00a0]*(?:,\\d+)?(?:/[\\d?]+)?\\)?', un = '(?:\\s(?:cm²|dm²|m²|mm|cm|dm|dam|hm|km|mg|kg|cL|mL|dL|hL|min|m|g|t|L|€|c|h|s)(?![\\wÀ-ÿ²]))?\\)?', terme = '(?:(?:' + nb + un + '(?:\\s\\d+' + un + ')?)|\\(?\\?(?:/\\d+)?' + un + '|x(?![\\wÀ-ÿ]))';
    return new RegExp(terme + '(?:\\s*[+\\-×÷=<>…]\\s*' + terme + ')+(?:\\s\\?|\\.)?|[⬆⬇⬅➡](?:[\\s\\uFE0F]*[⬆⬇⬅➡])*\\.?', 'g');
  })();
  // Pas de coupure au milieu de « 7 h 45 », « 9 cm », « mesure-t-on », ni avant « ? » ou « : ».
  function sansCoupure(txt){
    var mots = txt.split(' '), blocs = [];
    mots.forEach(function(m, i){
      var b = blocs[blocs.length - 1], prec = mots[i - 1] || '';
      var colle = b && (/^[:;?!»]/.test(m) || /«$/.test(prec) || (UNITE_RE.test(m) && /\d$/.test(prec)) || (/^\d\d[.,?!]?$/.test(m) && prec === 'h') || /^[ÀàAaYy]$/.test(prec));   // « À quelle », « y a-t-il »
      if(colle && (b.join(' ') + ' ' + m).length <= 24) b.push(m); else blocs.push([m]);
    });
    return blocs.map(function(b){
      var t = b.join(' ');
      if(t.length > 18 && /[^\s-]-[^\s-]/.test(t)) return echappe(t).replace(/ /g, '\u00a0');      // « quatre-vingt-quatorze » : se coupe à un trait d'union
      return t.length <= 24 && (b.length > 1 || /[^\s-]-[^\s-]/.test(t)) ? '<span class="q-lie">' + echappe(t) + '</span>' : echappe(t);
    }).join(' ');
  }
  function questionHtml(txt){
    var out = '', at = 0, m;
    CALC_RE.lastIndex = 0;
    while((m = CALC_RE.exec(txt))){
      out += sansCoupure(txt.slice(at, m.index)) + '<span class="' + (/[⬆⬇⬅➡]/.test(m[0]) ? 'q-fleches' : 'q-calc' + (m[0].length > 15 ? ' q-long q-tres-long' : m[0].length > (/[a-z]/i.test(m[0]) ? 11 : 12) ? ' q-long' : '')) + '">' + echappe(m[0]) + '</span>';
      at = m.index + m[0].length;
    }
    return out + sansCoupure(txt.slice(at));
  }
  // Recadre un dessin sur son contenu : la figure remplit la place, au lieu de flotter au milieu d'un carré vide.
  // (jamais plus d'un certain zoom : un petit dessin ne devient pas énorme)
  function cadrer(svg, minimum){
    var b; try{ b = svg.getBBox(); }catch(e){ return; }
    if(!b || b.width < 1 || b.height < 1) return;
    var M = 7, min = minimum || 120, w = Math.max(b.width + 2*M, min), h = Math.max(b.height + 2*M, Math.min(min, 60));
    svg.setAttribute('viewBox', [b.x + b.width/2 - w/2, b.y + b.height/2 - h/2, w, h].map(function(v){ return Math.round(v*10)/10; }).join(' '));
  }
  // Réponses dessinées : un même cadre pour toutes (la plus grande des figures), donc une même échelle : sa taille ne trahit rien.
  function cadrerEnsemble(svgs){
    var bs = svgs.map(function(s){ try{ return s.getBBox(); }catch(e){ return null; } }).filter(function(b){ return b && b.width >= 1 && b.height >= 1; });
    if(bs.length !== svgs.length) return 1;
    var w = Math.max.apply(null, bs.map(function(b){ return b.width; })) + 8, h = Math.max.apply(null, bs.map(function(b){ return b.height; })) + 8;
    svgs.forEach(function(s, i){
      var b = bs[i];
      s.setAttribute('viewBox', [b.x + b.width/2 - w/2, b.y + b.height/2 - h/2, w, h].map(function(v){ return Math.round(v*10)/10; }).join(' '));
    });
    return h / w;
  }
  // ids : { question, sub, svg, choices } ; onChoix(choix, bouton)
  function afficherQuestion(q, ids, onChoix){
    var bulle = document.getElementById(ids.question), sub = document.getElementById(ids.sub), svg = document.getElementById(ids.svg), wrap = document.getElementById(ids.choices);
    var fam = bulle.closest('[id^="fam-"]'), visuels = q.choices.some(function(c){ return !!c.draw; });
    var c = q.contenu, vue = c && c.texte && !foMots(c) ? 'lire' : q.visuel !== false ? 'figure' : visuels ? 'choix' : c && (c.entendu || c.ecoute === 'choix' || c.eclair) ? 'ecoute' : c && c.format !== 'choisir' && c.format !== 'ecrire' ? 'format' : 'texte', texte = milliers(q.titre || q.question);
    fam.classList.remove('vue-texte', 'vue-figure', 'vue-choix', 'vue-lire', 'vue-ecoute', 'vue-format', 'a-clavier'); fam.classList.add('vue-' + vue);
    fam.classList.toggle('a-clavier', !!c && c.format === 'ecrire');
    fam.classList.toggle('choix-dessins', visuels);
    // (un seul bloc dans la bulle : il est centré ; l'icône de l'énoncé est décorative, posée en CSS)
    bulle.innerHTML = '<span class="q-bloc"' + (vue === 'texte' && q.icon ? ' data-icon="' + echappe(q.icon) + '"' : '') + '>' + questionHtml(texte) + '</span>';
    bulle.setAttribute('data-long', texte.length > 125 ? '3' : texte.length > 75 ? '2' : texte.length > 38 ? '1' : '0');
    // question abrégée à l'écran (la figure montre les nombres) : la version complète est lue à voix haute
    if(q.titre) bulle.setAttribute('data-voix', milliers(q.question)); else bulle.removeAttribute('data-voix');
    svg.setAttribute('aria-label', q.titre ? milliers(q.question) : ids.aria || 'Illustration de la question');
    sub.textContent = milliers(q.sub || '');
    q.draw();
    if(vue === 'figure') cadrer(svg);
    wrap.className = 'qcm-choices' + (q.cols3 ? ' cols3' : '');
    wrap.innerHTML = '';
    q.choices.forEach(function(c){
      var b = document.createElement('button');
      b.className = 'choice-btn'; b.type = 'button'; b._ok = !!c.ok;
      if(c.draw){
        // Réponse VISUELLE : le bouton contient un petit dessin ; c.label ne sert qu'à l'accessibilité.
        b.className += ' visual';
        b.setAttribute('aria-label', c.label);
        var csvg = document.createElementNS(svgNS, 'svg');
        csvg.setAttribute('viewBox', c.viewBox || '0 0 200 200');
        b.appendChild(csvg);
        c.draw(csvg);
      } else {
        // majuscule au début, sauf pour un symbole d'unité (g, kg, cm, cL…) : « G » ou « Cm » seraient faux
        b.textContent = milliers(q.exact || /^(mm|cm|dm|m|km|mg|g|kg|t|cL|dL|hL|L|mL|s|min|h)(?![\wÀ-ÿ'’])/.test(c.label) ? c.label : c.label.charAt(0).toUpperCase()+c.label.slice(1));
      }
      b.addEventListener('click', function(){ onChoix(c, b); });
      wrap.appendChild(b);
    });
    wrap.classList.toggle('longs', q.choices.some(function(c){ return !c.draw && c.label.length > 12; }));
    // dessins étroits et hauts (demi-grilles de symétrie) : les quatre sur une rangée, ils sont deux fois plus grands
    if(visuels) wrap.classList.toggle('rangee', cadrerEnsemble([].slice.call(wrap.querySelectorAll('svg'))) > 1.4);
  }
