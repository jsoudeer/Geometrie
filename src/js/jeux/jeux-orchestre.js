  /* ===================== JEU 6 : L'ORCHESTRE =====================
     Six personnages, huit temps. Toucher une case : le personnage joue à ce moment-là ; la musique tourne en boucle.
     Chaque personnage a SON son : un timbre (les musiciens ont leur instrument, les autres selon leur compétence) et une
     note, toujours prise dans la même gamme de cinq notes : tout sonne bien ensemble. Les sons sont calculés, rien à charger.
     Défi du chef : écouter un rythme, puis le refaire sur la grille (de plus en plus long). */
  var ORCH_TEMPS = 8, ORCH_RANGS = 6, ORCH_VITESSES = [84, 108, 138];
  var ORCH_GAMME = [261.63, 293.66, 329.63, 392, 440];            // do ré mi sol la
  var ORCH_MUSICIENS = { br40:'accordeon', br55:'caisse', br54:'trombone', br41:'piano', br32:'vinyle', br44:'disco', cat58:'guitare' };
  var ORCH_TIMBRES = { boost:'grosse', complement:'marimba', table:'piano', double:'cloche', moitie:'basse', plusgrand:'trombone', heure:'tic', monnaie:'piece', partage:'flute', suite:'marimba' };
  function orchTimbre(s){ return ORCH_MUSICIENS[s.id] || (spriteSide(s) === 'cats' && /^(double|moitie|partage)$/.test(s.skill) ? 'miaou' : ORCH_TIMBRES[s.skill]); }
  function orchNote(s){ var n = parseInt(s.id.replace(/\D/g, ''), 10); return ORCH_GAMME[n % 5] * (n % 3 === 0 ? 0.5 : 1); }
  // Joue le son d'un personnage à l'instant t du contexte ctx.
  function orchSon(ctx, s, t){
    var f = orchNote(s), sortie = ctx.createGain(); sortie.gain.value = 0.5; sortie.connect(ctx.destination);
    function ton(type, f0, f1, d, vol, att, quand){
      var o = ctx.createOscillator(), g = ctx.createGain(), t0 = t + (quand || 0); o.type = type;
      o.frequency.setValueAtTime(f0, t0); if(f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t0 + d);
      g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + (att || 0.005)); g.gain.exponentialRampToValueAtTime(0.0001, t0 + d);
      o.connect(g); g.connect(sortie); o.start(t0); o.stop(t0 + d + 0.02);
    }
    function bruit(d, vol, grave){
      var n = Math.floor(ctx.sampleRate * d), b = ctx.createBuffer(1, n, ctx.sampleRate), x = b.getChannelData(0), src = ctx.createBufferSource(), fl = ctx.createBiquadFilter(), g = ctx.createGain();
      for(var i=0;i<n;i++) x[i] = Math.random() * 2 - 1;      // du souffle, pas une question
      fl.type = 'highpass'; fl.frequency.value = grave || 1200; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
      src.buffer = b; src.connect(fl); fl.connect(g); g.connect(sortie); src.start(t);
    }
    ({
      marimba:function(){ ton('sine', f, f, 0.3, 0.5); ton('sine', f * 4, f * 4, 0.08, 0.15); },
      piano:function(){ ton('triangle', f, f, 0.6, 0.45); ton('sine', f * 2, f * 2, 0.35, 0.12); },
      cloche:function(){ ton('sine', f * 2, f * 2, 0.9, 0.3); ton('sine', f * 5.4, f * 5.4, 0.4, 0.08); },
      basse:function(){ ton('triangle', f / 2, f / 2, 0.35, 0.8); },
      flute:function(){ ton('sine', f * 2, f * 2, 0.35, 0.3, 0.05); bruit(0.06, 0.05, 3000); },
      trombone:function(){ ton('sawtooth', f / 2 * 0.9, f / 2, 0.35, 0.22, 0.04); },
      accordeon:function(){ ton('sawtooth', f, f, 0.32, 0.12, 0.04); ton('square', f * 1.005, f * 1.005, 0.32, 0.07, 0.04); },
      guitare:function(){ ton('sawtooth', f, f, 0.4, 0.2); ton('triangle', f * 1.5, f * 1.5, 0.3, 0.12); },
      miaou:function(){ ton('sine', f * 1.6, f * 2.4, 0.12, 0.32); ton('sine', f * 2.4, f * 1.5, 0.2, 0.28, 0.01, 0.12); },
      tic:function(){ ton('square', 2200, 1800, 0.03, 0.2); },
      piece:function(){ ton('square', 988, 988, 0.07, 0.12); ton('square', 1319, 1319, 0.25, 0.12, 0.005, 0.07); },
      grosse:function(){ ton('sine', 140, 42, 0.3, 1); },
      caisse:function(){ bruit(0.16, 0.5); ton('triangle', 190, 120, 0.1, 0.4); },
      disco:function(){ bruit(0.05, 0.35, 6000); },
      vinyle:function(){ ton('sawtooth', 180, 700, 0.1, 0.15); ton('sawtooth', 700, 160, 0.12, 0.15, 0.005, 0.1); }
    })[orchTimbre(s)]();
  }
  var orch = null;      // { ctx, persos, grille, vit, joue:minuterie, pas, defi }
  function orchCtx(){ var C = window.AudioContext || window.webkitAudioContext; if(!C) return null; if(!orch.ctx) orch.ctx = new C(); if(orch.ctx.state === 'suspended') orch.ctx.resume(); return orch.ctx; }
  function orchArreter(){ if(!orch) return; clearInterval(orch.joue); orch.joue = null; (orch.minuteries || []).forEach(clearTimeout); orch.minuteries = []; document.querySelectorAll('.orch-case.temps, .orch-chef.saute').forEach(function(e){ e.classList.remove('temps', 'saute'); }); orchBoutonJouer(); }
  function orchBoutonJouer(){ var b = document.getElementById('orch-jouer'); if(b){ b.textContent = orch.joue ? '⏹ Stop' : '▶ Jouer'; b.setAttribute('aria-pressed', orch.joue ? 'true' : 'false'); } }
  // Fait tourner une grille ; tours : nombre de boucles (0 = sans fin) ; fini() à la fin.
  function orchJouer(grille, tours, fini){
    var ctx = orchCtx(); if(!ctx) return;
    orchArreter();
    var t0 = ctx.currentTime + 0.1, n = 0;
    function avance(){
      var d = 30 / ORCH_VITESSES[orch.vit];
      while(t0 < ctx.currentTime + 0.15){
        if(tours && n >= tours * ORCH_TEMPS){ clearInterval(orch.joue); orch.joue = null; var fin = setTimeout(function(){ orchArreter(); if(fini) fini(); }, Math.max(0, (t0 - ctx.currentTime) * 1000)); orch.minuteries.push(fin); return; }
        (function(k, t){
          var actifs = orch.persos.filter(function(s, r){ return grille[r] && grille[r][k]; });
          actifs.forEach(function(s){ orchSon(ctx, s, t); });
          orch.minuteries.push(setTimeout(function(){
            document.querySelectorAll('.orch-case').forEach(function(c){ c.classList.toggle('temps', +c.getAttribute('data-t') === k); });
            document.querySelectorAll('.orch-chef').forEach(function(c, r){ c.classList.toggle('saute', !!(grille[r] && grille[r][k])); });
          }, Math.max(0, (t - ctx.currentTime) * 1000)));
        })(n % ORCH_TEMPS, t0);
        if(orch.minuteries.length > 64) orch.minuteries.splice(0, 32);
        t0 += d; n++;
      }
    }
    orch.minuteries = []; orch.joue = setInterval(avance, 40); avance(); orchBoutonJouer();
  }
  function orchVide(){ var g = []; for(var r=0;r<ORCH_RANGS;r++){ g.push([]); for(var i=0;i<ORCH_TEMPS;i++) g[r].push(0); } return g; }
  function orchGarder(){ var o = jeuMem('orchestre'); if(orch.defi) return; o.ids = orch.persos.map(function(s){ return s.id; }); o.g = orch.grille; o.vit = orch.vit; jeuSauver(); }
  function orchOuvrir(){
    var o = jeuMem('orchestre'), persos = jxPersos(), ids = Array.isArray(o.ids) ? o.ids : [];
    var eq = ids.map(jxParId).filter(function(s){ return s && persos.indexOf(s) !== -1; });
    jxTirer(persos, persos.length).forEach(function(s){ if(eq.length < ORCH_RANGS && eq.indexOf(s) === -1) eq.push(s); });
    var g = orchVide();
    if(Array.isArray(o.g)) o.g.forEach(function(l, r){ if(g[r] && Array.isArray(l)) l.forEach(function(x, i){ if(i < ORCH_TEMPS) g[r][i] = x ? 1 : 0; }); });
    orch = { ctx:orch && orch.ctx, persos:eq, grille:g, vit:ORCH_VITESSES[o.vit] ? o.vit : 1, joue:null, minuteries:[], defi:null };
    orchRendre();
  }
  function orchRendre(){
    var z = jeuZone('jeu-orch'), d = orch.defi;
    z.appendChild(jxEl('p', 'muted jx-centre', d ? '🎼 Défi ' + d.niveau + ' : écoute, puis touche les cases pour refaire le même rythme.' : 'Touche une case : le personnage joue à ce moment. Touche son visage pour en changer.'));
    var g = jxEl('div', 'orch-grille'); g.style.setProperty('--rangs', orch.persos.length);
    orch.persos.forEach(function(s, r){
      if(d && r >= d.rangs) return;
      var chef = jxBouton('orch-chef', '', function(){ if(d){ var c = orchCtx(); if(c) orchSon(c, s, c.currentTime); return; } orchChanger(r); });
      chef.appendChild(jxVisage(s)); chef.setAttribute('aria-label', d ? 'Écouter ' + s.name : 'Changer ' + s.name); g.appendChild(chef);
      for(var i=0;i<ORCH_TEMPS;i++) (function(i){
        var c = jxBouton('orch-case' + (i % 4 === 0 ? ' fort' : ''), '', function(){
          orch.grille[r][i] = orch.grille[r][i] ? 0 : 1; c.setAttribute('aria-pressed', orch.grille[r][i] ? 'true' : 'false');
          var x = orchCtx(); if(x && orch.grille[r][i] && !orch.joue) orchSon(x, s, x.currentTime);
          orchGarder();
        });
        c.setAttribute('data-t', i); c.setAttribute('aria-pressed', orch.grille[r][i] ? 'true' : 'false'); c.setAttribute('aria-label', s.name + ', temps ' + (i + 1)); g.appendChild(c);
      })(i);
    });
    z.appendChild(g);
    var b = jxEl('div', 'orch-boutons'), jouer = jxBouton('btn primary', '▶ Jouer', function(){ if(orch.joue) orchArreter(); else orchJouer(orch.grille, d ? 1 : 0); });
    jouer.id = 'orch-jouer';
    if(d) jxMettre(b, jxBouton('btn ghost', '👂 Écouter le modèle', function(){ orchJouer(d.modele, 2); }), jouer, jxBouton('btn primary jx-large', 'Vérifier ✅', orchVerifier), jxBouton('btn ghost', '↩️ Retour à ma musique', orchOuvrir));
    else jxMettre(b, jouer, jxBouton('btn ghost', ['🐢 Lent', '🚶 Normal', '🐇 Rapide'][orch.vit], function(){ orch.vit = (orch.vit + 1) % 3; this.textContent = ['🐢 Lent', '🚶 Normal', '🐇 Rapide'][orch.vit]; orchGarder(); }),
      jxBouton('btn ghost', '🎲 Surprise', function(){ orch.grille = orch.grille.map(function(l, r){ return l.map(function(x, i){ return rnd() < (i % 2 ? 0.14 : 0.34) ? 1 : 0; }); }); orchGarder(); orchRendre(); orchJouer(orch.grille, 0); }),
      jxBouton('btn ghost', '🗑️ Effacer', function(){ orchArreter(); orch.grille = orchVide(); orchGarder(); orchRendre(); }), jxBouton('btn primary jx-large', '🎼 Le défi du chef', orchDefi));
    z.appendChild(b); orchBoutonJouer();
  }
  function orchChanger(r){
    orchArreter();
    var z = jeuZone('jeu-orch');
    z.appendChild(jxEl('p', 'muted jx-centre', 'Qui prend la place ' + deMot(orch.persos[r].name) + ' ?'));
    jeuChoisir(z, { liste:jxPersos().filter(function(s){ return orch.persos.indexOf(s) === -1; }), n:1, repos:[], info:function(){ return '🎵'; }, ok:function(l){
      orch.persos[r] = l[0]; orchGarder(); orchRendre(); var c = orchCtx(); if(c) orchSon(c, l[0], c.currentTime); } });
  }
  // Défi n : 1 personnage (2 à partir du 4e), de 3 à 6 coups ; le premier temps est toujours joué.
  function orchDefi(){
    orchArreter();
    var o = jeuMem('orchestre'), n = Math.max(1, Math.floor(+o.defi) || 1), rangs = Math.min(orch.persos.length, n >= 4 ? 2 : 1), coups = Math.min(6, 2 + Math.ceil(n / 2)), m = orchVide();
    m[0][0] = 1;
    var places = []; for(var r=0;r<rangs;r++) for(var i=0;i<ORCH_TEMPS;i++) if(r || i) places.push([r, i]);
    jxTirer(places, coups - 1).forEach(function(p){ m[p[0]][p[1]] = 1; });
    orch.defi = { niveau:n, rangs:rangs, modele:m }; orch.grille = orchVide(); orch.vit = 0;
    orchRendre(); orchJouer(m, 2);
  }
  function orchVerifier(){
    orchArreter();
    var d = orch.defi, faux = 0;
    for(var r=0;r<d.rangs;r++) for(var i=0;i<ORCH_TEMPS;i++) if(!!d.modele[r][i] !== !!orch.grille[r][i]) faux++;
    if(faux){ playSound('bad'); showSmallToast('👂 Presque : ' + nb(faux, 'case') + ' à changer. Réécoute le modèle.'); return; }
    var o = jeuMem('orchestre'), gain = jeuEtoiles('orchestre', 1); o.defi = d.niveau + 1; jeuSauver();
    jeuFin({ persos:orch.persos.slice(0, d.rangs), gain:gain, titre:'🎼 Même rythme !', texte:'Défi ' + d.niveau + ' réussi.', boutons:[['🎼 Défi suivant', function(){ orchOuvrir(); orchDefi(); }], ['🎵 Ma musique', orchOuvrir]] });
  }
  registerJeu({
    id:'orchestre', icone:'🎺', nom:'L\'orchestre', min:2,
    etat:function(){ return 'Compose ta musique'; },
    regles:['Chaque personnage a **son propre son**.', 'Les cases se lisent de gauche à droite : ce sont les **8 temps** de la musique.', 'Touche une case pour faire jouer le personnage à ce moment, puis **▶ Jouer**.', 'Touche un visage pour inviter quelqu\'un d\'autre.',
      '🎼 **Le défi du chef** : écoute un rythme, et refais le même.'],
    ouvrir:orchOuvrir, fermer:orchArreter
  });
