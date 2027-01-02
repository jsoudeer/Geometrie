  /* ===================== RÉPONDRE AUTREMENT QU'EN CHOISISSANT =====================
     Les questions de contenu.js ont six formats. « choisir » utilise les boutons du Quizz (ecran.js) ; les cinq autres ont leur écran
     ici, dans la même zone de réponse, avec un bouton « Vérifier » :
       toucher    on touche toutes les bonnes réponses (on retouche pour enlever)
       ordonner   on touche les étiquettes dans l'ordre : elles remplissent les cases ; toucher une case la vide
       trier      une étiquette à la fois : on touche sa colonne ; toucher une étiquette rangée la reprend
       relier     on touche à gauche, puis à droite : un trait les relie
       ecrire     un pavé de chiffres ou un clavier de lettres avec les accents (pas celui du téléphone : il corrigerait à sa place)
     Deux essais : après le premier, ce qui est faux est en rouge ; après le deuxième, la solution est montrée.
     Chaque écran rend { pret(), reponse(), marquer(solution) } ; FO garde celui de la question affichée.
     En haut, selon la question : un texte à lire, un mot montré une seconde, ou le bouton pour écouter (voix.js). */
  var FO = null, FO_ESSAIS = 2, FO_ECLAIR_MS = 1200;
  function foBouton(cls, txt, fn){ var b = document.createElement('button'); b.type = 'button'; b.className = cls; b.textContent = milliers(txt); b.addEventListener('click', function(){ if(!m4Flow.closed) fn(b); }); return b; }
  function foDiv(cls, parent){ var d = document.createElement('div'); d.className = cls; if(parent) parent.appendChild(d); return d; }
  function foEmoji(t){ return /^[\p{Extended_Pictographic}\p{Regional_Indicator}\uFE0F\u200D ]+$/u.test(t) && !/\d/.test(t); }
  // « Touche le verbe » : les mots à toucher SONT la phrase, on ne l'écrit pas une deuxième fois.
  function foMots(c){ return c.format === 'toucher' && !!c.texte; }
  // Les réponses ne sont pas lues à voix haute quand l'exercice est de les lire ou de les écouter.
  function formatMuet(){ return currentFamily === 'qcm' && !!m4Current && !!m4Current.contenu && !!m4Current.muet; }
  // Ce qu'il faut faire entendre dès que la question s'affiche.
  function formatEntendu(){
    if(currentFamily !== 'qcm' || !m4Current || !m4Current.contenu || m4Flow.closed) return [];
    var c = m4Current.contenu;
    return c.entendu ? [{ texte:c.entendu, lang:c.langue }] : c.ecoute === 'choix' ? foChoixDits(c) : [];
  }
  // Lecture automatique : après la question, la première étiquette à placer.
  function formatPremier(){
    var c = FO && !m4Flow.closed && !m4Current.muet ? FO.q : null, t = c && (c.format === 'trier' ? c.etiquettes[0] : c.format === 'relier' ? c.gauche[0] : '');
    return t && !foEmoji(t) ? [{ texte:voixTexte(t) }] : [];
  }
  function foChoixDits(c){
    return [].map.call(document.querySelectorAll('#m4-choices .choice-btn'), function(b){ return { texte:b._dit || b.textContent, lang:c.langue, elem:b }; });
  }
  // Une étiquette qu'on touche se dit : en anglais toujours, en français quand la lecture est automatique (CP) et que ce n'est pas un exercice de lecture.
  function foDire(t, elem){
    var c = FO.q, en = c.ecoute === 'etiquettes';
    if(!en && (!voixAuto || m4Current.muet || foEmoji(t))) return;
    voixSuite([{ texte:en ? t : voixTexte(t), lang:en ? c.langue : 'fr', elem:elem }], null, true);
  }

  // ---- le haut de la question ----
  function foHaut(q){
    var c = q.contenu, t = document.getElementById('m4-texte'), e = document.getElementById('m4-ecoute');
    t.hidden = !(c && c.texte && !foMots(c)); t.textContent = t.hidden ? '' : c.texte;
    e.innerHTML = ''; e.hidden = true; clearTimeout(foHaut.minuteur);
    if(!c) return;
    function bouton(txt, fn){ var b = foBouton('btn ghost fo-ecouter', txt, function(x){ if(x.classList.contains('voix-on')) voixStop(); else fn(x); }); e.appendChild(b); e.hidden = false; return b; }
    function montrer(mot, ms, encore){
      var z = foDiv('fo-eclair', e); e.hidden = false; z.setAttribute('aria-live', 'assertive');
      var b = foBouton('btn ghost fo-ecouter', encore, voir); e.appendChild(b);
      function voir(){ clearTimeout(foHaut.minuteur); z.textContent = mot; z.classList.add('vu'); b.disabled = true; foHaut.minuteur = setTimeout(function(){ z.textContent = '…'; z.classList.remove('vu'); b.disabled = false; }, ms); }
      z.textContent = '…'; foHaut.minuteur = setTimeout(voir, 700);
    }
    if(c.eclair) montrer(c.eclair, FO_ECLAIR_MS, '👀 Revoir le mot');
    if(c.entendu){
      if(sonPossible(c.entendu, c.langue)) bouton('🔊 Écouter', function(b){ voixSuite([{ texte:c.entendu, lang:c.langue }], b); });
      else if(c.langue === 'en'){ foDiv('fo-eclair vu', e).textContent = c.entendu; e.hidden = false; }
      else montrer(c.entendu, 2500, '👀 Revoir');        // pas de voix française : on montre, puis on cache
    }
    if(c.ecoute === 'choix' && sonPossible('a', c.langue)) bouton(c.entendu ? '🔊 Les réponses' : '🔊 Écouter', function(b){ voixSuite(foChoixDits(c), b); });
  }

  // ---- affichage : appelé par newQCM, après afficherQuestion ----
  function formatAfficher(q){
    var c = q.contenu, zone = document.getElementById('m4-choices'), ver = document.getElementById('m4-check'), fam = zone.closest('[id^="fam-"]');
    FO = null; foHaut(q);
    ver.hidden = true;
    if(!c){ return; }
    if(c.format === 'choisir'){
      var l = c.choix.map(String);
      zone.classList.toggle('emoji', l.every(foEmoji) && l.every(function(t){ return Array.from(t).length < 6; }));
      zone.classList.toggle('lignes', l.some(function(t){ return t.length > 24; }));
      zone.classList.toggle('trois', l.length === 3);
      zone.classList.toggle('cols3', l.length === 3 && l.every(function(t){ return t.length < 9; }));
      return;
    }
    zone.className = 'qcm-choices fo-zone fo-' + c.format; zone.innerHTML = '';
    FO = { q:c, maj:function(){ ver.disabled = !FO.pret(); } };
    Object.assign(FO, { toucher:foToucher, ordonner:foOrdonner, trier:foTrier, relier:foRelier, ecrire:foEcrire }[c.format](zone, c));
    ver.hidden = false; FO.maj();
  }
  function foPareil(a, b){ return String(a) === String(b); }
  function foJuste(c, r){
    var b = c.reponse;
    if(c.format === 'toucher') return r.length === b.length && r.slice().sort().join('|') === b.slice().sort().join('|');
    if(c.format === 'ordonner') return r.length === b.length && r.every(function(x, i){ return foPareil(x, b[i]); });
    if(c.format === 'ecrire') return /^\d+(,\d+)?$/.test(b) ? foNombre(r) === foNombre(b) : foNet(r, c) === foNet(b, c);
    return Object.keys(b).every(function(k){ return foPareil(r[k], b[k]); });
  }
  // « 3,50 », « 03,5 » et « 3,5 » : le même nombre
  function foNombre(t){ t = String(t).replace(/\s/g, '').replace(/^0+(?=\d)/, ''); return t.indexOf(',') === -1 ? t : t.replace(/,?0*$/, ''); }
  // La casse ne compte que dans une phrase (« Pense à la majuscule »).
  function foNet(t, c){ t = String(t).replace(/[’‘]/g, '\'').replace(/\s+/g, ' ').trim(); return foPhrase(c) ? t : t.toLowerCase(); }
  function foPhrase(c){ return / |[.?!]$/.test(c.reponse); }
  function formatVerifier(){
    if(!FO || m4Flow.closed || !FO.pret()) return;
    var c = FO.q, r = FO.reponse(), ok = foJuste(c, r), dernier = m4Flow.tries + 1 >= m4Flow.maxTries;
    FO.marquer(ok || dernier, ok);
    if(ok) m4Flow.answer(true, { success:'Bravo, c\'est juste !', explain:m4Current.explain });
    else if(dernier) m4Flow.answer(false, { solution:c.format === 'ecrire' ? 'Il fallait écrire : ' + c.reponse : 'Voici la bonne réponse.', explain:m4Current.explain });
    else m4Flow.answer(false, { hint:FO.conseil ? FO.conseil(r) : 'Ce qui est en rouge n\'est pas à sa place.' });
    if(m4Flow.closed){ document.getElementById('m4-check').hidden = true; if(m4Current.reveal) m4Current.reveal(); }
  }
  // Dès qu'on recommence à répondre, le rouge et le conseil s'effacent.
  function foChange(){ if(m4Flow.tries && !m4Flow.closed){ m4Flow.clearHint(); document.querySelectorAll('#m4-choices .faux').forEach(function(e){ e.classList.remove('faux'); }); } FO.maj(); }
  // Un mot trop long pour sa case n'est pas coupé en deux : l'écriture rapetisse (10 px au plus petit)
  function foCoupe(b){
    var n = b.firstChild; if(!n || n.nodeType !== 3) return false;
    return (n.data.match(/[a-zà-ÿœ]{5,}/gi) || []).some(function(m){ var r = document.createRange(), k = n.data.indexOf(m); r.setStart(n, k); r.setEnd(n, k + m.length); return r.getClientRects().length > 1; });
  }
  function foAjuste(l){ l.forEach(function(b){ b.style.fontSize = ''; for(var t = parseFloat(getComputedStyle(b).fontSize); t > 10 && foCoupe(b);) b.style.fontSize = (t -= 0.5) + 'px'; }); }
  function foFige(zone){ zone.querySelectorAll('button').forEach(function(b){ b.disabled = true; }); }

  // ---- toucher ----
  function foToucher(zone, c){
    var mots = foMots(c), pris = [];
    zone.classList.toggle('mots', mots); zone.classList.toggle('emoji', c.choix.every(foEmoji));
    var bs = c.choix.map(function(t, i){
      var sous = /^(\d+) €$/.exec(t), b = foBouton('fo-tuile' + (sous ? ' piece ' + (+sous[1] >= 5 ? 'billet b' + sous[1] : 'p' + sous[1]) : ''), t, function(){
        var k = pris.indexOf(i); if(k === -1) pris.push(i); else pris.splice(k, 1);
        b.setAttribute('aria-pressed', k === -1 ? 'true' : 'false'); if(k === -1) foDire(t, b); foChange();
      });
      b.setAttribute('aria-pressed', 'false'); zone.appendChild(b); return b;
    });
    return {
      pret:function(){ return pris.length > 0; }, reponse:function(){ return pris.map(function(i){ return c.choix[i]; }); },
      conseil:function(r){ return c.reponse.length === 1 ? 'Ce n\'est pas celui-là.' : r.some(function(x){ return c.reponse.indexOf(x) === -1; }) ? 'Il y en a un de trop, en rouge.' : 'C\'est bien, mais il en manque.'; },
      marquer:function(fin){
        var reste = c.reponse.slice();
        // les bonnes réponses touchées d'abord : deux pièces de 2 € se valent
        bs.forEach(function(b, i){ b._bon = false; if(pris.indexOf(i) !== -1){ var k = reste.indexOf(c.choix[i]); if(k !== -1){ reste.splice(k, 1); b._bon = true; } } });
        bs.forEach(function(b, i){
          var la = pris.indexOf(i) !== -1;
          if(la && !b._bon) b.classList.add('faux');
          if(!fin) return;
          if(b._bon) b.classList.add('juste'); else if(!la){ var k = reste.indexOf(c.choix[i]); if(k !== -1){ reste.splice(k, 1); b.classList.add('juste'); } }
        });
        if(fin) foFige(zone);
      }
    };
  }

  // ---- ordonner ----
  function foOrdonner(zone, c){
    var n = c.reponse.length, long = c.etiquettes.some(function(t){ return t.length > 16; }), lettres = c.etiquettes.every(function(t){ return t.length < 5; });
    zone.classList.toggle('lignes', long); zone.classList.toggle('courtes', lettres);
    var cases = foDiv('fo-cases', zone), reserve = foDiv('fo-reserve', zone), ou = new Array(n).fill(null), slots = [], tuiles;
    cases.setAttribute('role', 'group'); cases.setAttribute('aria-label', 'Ta réponse, dans l\'ordre'); reserve.setAttribute('role', 'group'); reserve.setAttribute('aria-label', 'Étiquettes à placer');
    for(var i=0;i<n;i++) (function(i){
      var b = foBouton('fo-case', '', function(){ if(ou[i] === null) return; var t = ou[i]; ou[i] = null; rendre(); tuiles[t].focus({ preventScroll:true }); foChange(); });
      slots.push(b); cases.appendChild(b);
    })(i);
    tuiles = c.etiquettes.map(function(t, k){
      var b = foBouton('fo-tuile', t, function(){ var v = ou.indexOf(null); if(v === -1) return; ou[v] = k; rendre(); foDire(t, slots[v]); foChange(); });
      reserve.appendChild(b); return b;
    });
    function rendre(){
      slots.forEach(function(s, i){ var t = ou[i] === null ? '' : c.etiquettes[ou[i]]; s.textContent = t || String(i + 1); s.classList.toggle('vide', !t); s.classList.remove('faux'); s.setAttribute('aria-label', t ? (i + 1) + ' : ' + t + ', toucher pour l\'enlever' : 'Place ' + (i + 1) + ', vide'); });
      tuiles.forEach(function(b, k){ b.disabled = ou.indexOf(k) !== -1; });
    }
    rendre();
    return {
      pret:function(){ return ou.indexOf(null) === -1; }, reponse:function(){ return ou.map(function(k){ return c.etiquettes[k]; }); },
      marquer:function(fin){
        if(fin && !foJuste(c, this.reponse())){ var libres = c.etiquettes.map(function(t, k){ return k; }); ou = c.reponse.map(function(t){ var k = libres.filter(function(x){ return c.etiquettes[x] === t; })[0]; libres.splice(libres.indexOf(k), 1); return k; }); rendre(); }
        slots.forEach(function(s, i){ s.classList.add(c.etiquettes[ou[i]] === c.reponse[i] ? 'juste' : 'faux'); });
        if(fin){ foFige(zone); reserve.hidden = true; } else slots.forEach(function(s){ s.classList.remove('juste'); });
      }
    };
  }

  // ---- trier ----
  function foTrier(zone, c){
    var file = c.etiquettes.slice(), ou = {}, long = c.colonnes.length > 3 || c.etiquettes.concat(c.colonnes).some(function(t){ return t.length > 17; });
    var lettres = m4Current.exact && c.colonnes.every(function(t){ return t.length < 4; });      // « f », « ph » : pas de majuscule
    zone.classList.toggle('rangs', long); zone.classList.toggle('serre', (long || c.colonnes.length > 2) && c.colonnes.some(function(t){ return t.split(/[ -]/).some(function(m){ return m.length > 10; }); }));      // « Préposition » en entier
    var cour = foDiv('fo-courant', zone), cols = foDiv('fo-colonnes', zone), listes = [];
    cour.setAttribute('aria-live', 'polite'); cols.style.setProperty('--n', c.colonnes.length);
    c.colonnes.forEach(function(nom, i){
      var d = foDiv('fo-col c' + i, cols), b = foBouton('fo-col-titre', lettres ? nom : cMaj(nom), ranger), l = foDiv('fo-col-liste', d);
      d.insertBefore(b, l); listes.push(l);
      function ranger(){ if(!file.length) return; ou[file.shift()] = nom; rendre(); foChange(); if(file.length) foDire(file[0], cour.firstChild); }
      d.addEventListener('click', function(e){ if((e.target === d || e.target === l) && !m4Flow.closed) ranger(); });
      b.setAttribute('aria-label', 'Ranger dans : ' + nom);
    });
    function rendre(faux){
      cour.innerHTML = '';
      var tuiles = [].slice.call(cols.querySelectorAll('.fo-col-titre')), t = document.createElement('p'); t.className = file.length ? 'fo-mot' + (foEmoji(file[0]) ? ' emoji' : file[0].length > 24 ? ' phrase' : '') : 'fo-fini'; t.textContent = file.length ? file[0] : m4Flow.closed ? '' : 'Tout est rangé. Vérifie !'; cour.appendChild(t);
      if(file.length){ var s = document.createElement('small'); s.textContent = file.length > 1 ? 'encore ' + file.length : 'le dernier'; cour.appendChild(s); }
      listes.forEach(function(l, i){
        l.innerHTML = '';
        c.etiquettes.filter(function(x){ return ou[x] === c.colonnes[i]; }).forEach(function(x){
          var b = foBouton('fo-tuile', x, function(){ delete ou[x]; file.unshift(x); rendre(); foChange(); foDire(x, cour.firstChild); });
          b.setAttribute('aria-label', x + ' : reprendre'); if(faux && ou[x] !== c.reponse[x]) b.classList.add('faux');
          l.appendChild(b); tuiles.push(b);
        });
      });
      foAjuste(tuiles);
    }
    rendre();
    return {
      pret:function(){ return !file.length; }, reponse:function(){ return ou; },
      conseil:function(){ return 'Ce qui est en rouge n\'est pas dans la bonne colonne. Touche-le pour le reprendre.'; },
      marquer:function(fin, ok){
        var mal = {}; c.etiquettes.forEach(function(x){ if(ou[x] !== c.reponse[x]) mal[x] = 1; });
        if(fin && !ok) c.etiquettes.forEach(function(x){ ou[x] = c.reponse[x]; });
        rendre(!fin); if(!fin) return;
        cour.hidden = true; foFige(zone);
        zone.querySelectorAll('.fo-col-liste .fo-tuile').forEach(function(b){ b.classList.add('juste'); if(mal[b.textContent]) b.classList.add('corrige'); });
      }
    };
  }

  // ---- relier ----
  function foRelier(zone, c){
    var n = c.gauche.length, lien = {}, sel = 0, gs, ds, etatVu = null;      // etatVu : les traits faux restent en rouge jusqu'à la correction
    var svg = document.createElementNS(svgNS, 'svg'); svg.setAttribute('class', 'fo-traits'); svg.setAttribute('aria-hidden', 'true');
    var g = foDiv('fo-cote', zone), d = foDiv('fo-cote', zone); zone.appendChild(svg);
    zone.classList.toggle('etroit', c.droite.every(foEmoji)); zone.classList.toggle('longs', c.droite.some(function(t){ return t.length > 18; })); zone.classList.toggle('serre', c.gauche.concat(c.droite).some(function(t){ return /[^\s-]{10}/.test(t); }));
    function libre(){ for(var i=0;i<n;i++) if(!(c.gauche[i] in lien)) return i; return null; }
    var cache = c.masque && sonPossible('a', c.langue);      // un mot anglais qu'on ne sait pas encore lire : un haut-parleur
    gs = c.gauche.map(function(t, i){ var b = foBouton('fo-tuile', cache ? '🔊 ' + (i + 1) : t, function(){ sel = i; etatVu = null; rendre(); foDire(t, b); }); g.appendChild(b); return b; });
    ds = c.droite.map(function(t){
      var b = foBouton('fo-tuile' + (foEmoji(t) ? ' emoji' : ''), t, function(){
        etatVu = null;
        if(sel === null){ var av = c.gauche.filter(function(x){ return lien[x] === t; })[0]; if(av) sel = c.gauche.indexOf(av); rendre(); return; }
        Object.keys(lien).forEach(function(k){ if(lien[k] === t) delete lien[k]; });
        lien[c.gauche[sel]] = t; sel = libre(); rendre(); foChange();
        if(sel !== null) foDire(c.gauche[sel], gs[sel]);
      });
      d.appendChild(b); return b;
    });
    function trait(a, b, i, cls){
      var l = document.createElementNS(svgNS, 'line');
      l.setAttribute('x1', a.offsetLeft + a.offsetWidth - 1); l.setAttribute('y1', a.offsetTop + a.offsetHeight/2); l.setAttribute('x2', b.offsetLeft + 1); l.setAttribute('y2', b.offsetTop + b.offsetHeight/2);
      l.setAttribute('class', 'l' + i + (cls || '')); svg.appendChild(l);
    }
    function rendre(etat){
      svg.innerHTML = '';
      gs.forEach(function(b, i){
        var t = lien[c.gauche[i]], k = c.droite.indexOf(t);
        b.className = 'fo-tuile' + (i === sel && !m4Flow.closed ? ' choisi' : '') + (t !== undefined ? ' lie l' + i : ''); b.setAttribute('aria-pressed', i === sel ? 'true' : 'false');
        b.setAttribute('aria-label', (cache && !m4Flow.closed ? 'Mot ' + (i + 1) + ', à écouter' : c.gauche[i]) + (t !== undefined ? ', relié à ' + t : ''));
        if(t !== undefined) trait(b, ds[k], i, etat ? c.reponse[c.gauche[i]] === t ? ' juste' : ' faux' : '');
        if(etat && t !== undefined) b.classList.add(c.reponse[c.gauche[i]] === t ? 'juste' : 'faux');
      });
      ds.forEach(function(b, k){
        var i = c.gauche.map(function(x){ return lien[x]; }).indexOf(c.droite[k]);
        b.className = 'fo-tuile' + (foEmoji(c.droite[k]) ? ' emoji' : '') + (i !== -1 ? ' lie l' + i : '');
        if(etat && i !== -1) b.classList.add(c.reponse[c.gauche[i]] === c.droite[k] ? 'juste' : 'faux');
      });
    }
    foAjuste(gs.concat(ds)); rendre();
    if(window.ResizeObserver){ if(foRelier.obs) foRelier.obs.disconnect(); foRelier.obs = new ResizeObserver(function(){ if(zone.contains(g)){ foAjuste(gs.concat(ds)); rendre(etatVu); } }); foRelier.obs.observe(g); foRelier.obs.observe(d); }
    return {
      pret:function(){ return Object.keys(lien).length === n; }, reponse:function(){ return lien; },
      conseil:function(){ sel = null; c.gauche.some(function(x, i){ if(lien[x] !== c.reponse[x]){ sel = i; return true; } return false; }); return 'Les traits en rouge ne sont pas justes. Touche un mot à gauche, puis sa réponse.'; },
      marquer:function(fin, ok){ if(fin){ sel = null; if(!ok) c.gauche.forEach(function(x){ lien[x] = c.reponse[x]; }); } etatVu = true; rendre(true); if(fin){ foFige(zone); gs.forEach(function(b, i){ b.textContent = c.gauche[i]; }); } }
    };
  }

  // ---- écrire ----
  var FO_LETTRES = ['azertyuiop', 'qsdfghjklm', 'wxcvbn\'-', 'éèêàâçùîôûœ'];
  function foEcrire(zone, c){
    var nombre = /^\d+(,\d+)?$/.test(c.reponse), virgule = nombre && (!!c.virgule || /,/.test(c.reponse)), phrase = !nombre && foPhrase(c), txt = '', maj = false, max = nombre ? 11 : Math.max(14, c.reponse.length + 8);
    var ligne = foDiv('fo-champ', zone), cl = foDiv(nombre ? 'fo-pave' : 'fo-clavier' + (phrase ? ' phrase' : ''), zone), touches = [];
    ligne.setAttribute('role', 'status'); ligne.setAttribute('aria-live', 'polite');
    zone.classList.toggle('phrase', phrase);
    function rendre(etat){
      ligne.className = 'fo-champ' + (etat ? ' ' + etat : ''); ligne.textContent = nombre ? milliers(txt) || '?' : txt; ligne.classList.toggle('vide', !txt);
      ligne.setAttribute('aria-label', txt ? 'Tu as écrit : ' + txt : 'Rien n\'est écrit');
      touches.forEach(function(b){ if(b._l) b.textContent = maj ? b._l.toUpperCase() : b._l; });
    }
    function taper(t){
      if(m4Flow.closed) return;
      if(t === '⌫') txt = txt.slice(0, -1);
      else if(t === '⇧'){ maj = !maj; rendre(); return; }
      else if(t === ',' && nombre){ if(virgule && txt && txt.indexOf(',') === -1) txt += ','; }
      else if(txt.length < max && !(t === ' ' && (!txt || / $/.test(txt)))){ txt += maj && !nombre ? t.toUpperCase() : t; maj = false; }
      rendre(); foChange();
    }
    function touche(t, cls, aria, parent){ var b = foBouton(cls, t, function(){ taper(t === 'espace' ? ' ' : t); }); if(aria) b.setAttribute('aria-label', aria); parent.appendChild(b); touches.push(b); return b; }
    if(virgule) cl.classList.add('virgule');
    if(nombre) ['1','2','3','4','5','⌫','6','7','8','9','0'].concat(virgule ? [','] : []).forEach(function(t){ touche(t, 'pave-t', t === '⌫' ? 'Effacer' : t === ',' ? 'Virgule' : '', cl); });
    else {
      FO_LETTRES.forEach(function(r, i){
        var d = foDiv('fo-rang', cl);
        if(i === 2 && phrase) touche('⇧', 'fo-t large', 'Majuscule', d);
        r.split('').forEach(function(l){ touche(l, 'fo-t', l === '\'' ? 'Apostrophe' : l === '-' ? 'Trait d\'union' : '', d)._l = l; });
        if(i === 2) touche('⌫', 'fo-t large', 'Effacer', d);
      });
      if(phrase){ var d = foDiv('fo-rang', cl); [',', 'espace', '.', '?', '!'].forEach(function(t){ touche(t, 'fo-t' + (t === 'espace' ? ' espace' : ''), { ',':'Virgule', '.':'Point', '?':'Point d\'interrogation', '!':'Point d\'exclamation' }[t] || '', d); }); }
    }
    rendre();
    return {
      touche:taper, nombre:nombre, pret:function(){ return !!txt.trim(); }, reponse:function(){ return txt; },
      conseil:function(r){
        if(nombre) return 'Ce n\'est pas ce nombre. Recommence ton calcul.';
        var a = foNet(r, c), b = foNet(c.reponse, c), i = 0;
        if(phrase && a.replace(/[.?!,]/g, '').toLowerCase() === b.replace(/[.?!,]/g, '').toLowerCase()) return 'Les mots sont justes. Vérifie la majuscule et la ponctuation.';
        while(i < a.length && a.charAt(i) === b.charAt(i)) i++;
        return i > 1 ? 'Le début est juste : « ' + b.slice(0, i).trim() + ' ». Vérifie la suite.' : 'Regarde bien la première lettre.';
      },
      marquer:function(fin, ok){ rendre(ok ? 'juste' : 'faux'); if(fin){ cl.hidden = true; foFige(zone); } }
    };
  }
  // Un vrai clavier (ordinateur, tablette) marche aussi.
  document.addEventListener('keydown', function(e){
    if(!FO || !FO.touche || m4Flow.closed || ecranCourant() !== 'practice' || currentFamily !== 'qcm' || document.getElementById('practice-exercise').hidden || e.ctrlKey || e.metaKey || e.altKey) return;
    if(/^(INPUT|TEXTAREA|SELECT)$/.test((e.target || {}).tagName) || document.querySelector('.settings-overlay:not([hidden])')) return;
    var surBouton = /^(BUTTON|A|SUMMARY)$/.test((e.target || {}).tagName);
    if(e.key === 'Backspace'){ e.preventDefault(); FO.touche('⌫'); }
    else if(e.key === 'Enter' && !surBouton){ e.preventDefault(); formatVerifier(); }
    else if(e.key === ' ' && surBouton) return;
    else if(FO.nombre ? /^[\d,.]$/.test(e.key) : /^[a-zà-ÿœ '\-.,?!]$/i.test(e.key)){ e.preventDefault(); FO.touche(FO.nombre && e.key === '.' ? ',' : e.key); }
  });
