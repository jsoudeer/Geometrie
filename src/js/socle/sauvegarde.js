  /* ===================== SAUVEGARDER / RESTAURER LA PROGRESSION =====================
     Réglages → « 💾 Sauvegarder ou restaurer » : une copie (fichier, ou code à copier) de tout ce que l'appareil retient
     (stockage.js), à remettre ici ou ailleurs. Format : SAUVEGARDE.md. Une copie a deux parts :
       commun     étoiles, personnages, évolutions, mascotte, bataille, réglages : un autre jeu de la série peut les reprendre ;
       parcours   { 'maths-ce1': … } le travail scolaire, un par matière et par classe. Ceux que ce jeu ne connaît pas encore
                  sont gardés (kvb_autres) et remis dans les copies suivantes.
     Une copie = UN profil, celui qui est ouvert (profils.js) ; son prénom y est écrit.
     Restaurer REMPLACE : on montre d'abord ce que contient la copie, on demande l'accord, et l'état d'avant est gardé de
     côté (kvb_avant) pour pouvoir annuler. */
  var SAVE_APP = 'kawaii-vs-brainrot', SAVE_MAX = 4000000;
  function saveAutres(){ try{ return JSON.parse(stockLire('kvb_autres') || '{}') || {}; }catch(e){ return {}; } }
  // o : { commun, parcours } (stockObjet, ou une copie automatique)
  function saveObjet(o, date){
    var p = saveAutres(); Object.keys(o.parcours).forEach(function(k){ p[k] = o.parcours[k]; });
    return { app:SAVE_APP, v:STOCK_SCHEMA, version:APP_VERSION, date:date, profil:profilNom(), commun:o.commun, parcours:p };
  }
  function saveBuild(){ progSave(); return saveObjet(stockObjet(), new Date().toISOString()); }
  // Lit une copie. Renvoie { date, v, profil, commun, parcours, autres, complet } (complet : elle contient du travail scolaire) ou lève une erreur au message lisible.
  function saveParse(text){
    var o;
    if(String(text).length > SAVE_MAX) throw new Error('Cette copie est trop grosse.');
    try{ o = JSON.parse(String(text).trim()); }catch(e){ throw new Error('Ce n\'est pas une sauvegarde du jeu (ou elle est incomplète).'); }
    if(!o || o.app !== SAVE_APP || !(o.v >= 1)) throw new Error('Ce n\'est pas une sauvegarde du jeu.');
    if(o.v > STOCK_SCHEMA) throw new Error('Cette sauvegarde vient d\'une version plus récente du jeu : mets d\'abord le jeu à jour.');
    function objet(x){ return x && typeof x === 'object' && !Array.isArray(x) ? x : {}; }
    var commun = {}, parcours = {}, autres = {}, tous = objet(o.parcours);
    // la version 1 rangeait tout ensemble, avec une clé qui a disparu depuis : la migration s'en occupe au redémarrage
    var src = o.v === 1 ? objet(o.data) : objet(o.commun);
    Object.keys(src).forEach(function(k){ if((stockValide(k, src[k]) && STOCK_CLES[k][0] === 'commun') || (o.v === 1 && k === 'geo_mascot_id' && /^[a-z]+\d+$/.test(src[k]))) commun[k] = src[k]; });
    if(o.v === 1) tous = { 'maths-ce1':src };
    Object.keys(tous).forEach(function(p){
      if(PARCOURS_PRETS.indexOf(p) === -1){ if(/^[a-z0-9-]{1,40}$/.test(p)) autres[p] = tous[p]; return; }
      var d = {}, t = objet(tous[p]); Object.keys(t).forEach(function(k){ if(stockValide(k, t[k]) && STOCK_CLES[k][0] === 'parcours') d[k] = t[k]; });
      if(Object.keys(d).length) parcours[p] = d;
    });
    if(!Object.keys(commun).length && !Object.keys(parcours).length) throw new Error('Cette sauvegarde est vide.');
    return { date:o.date, v:o.v, profil:typeof o.profil === 'string' ? o.profil.slice(0, 20) : '', commun:commun, parcours:parcours, autres:autres, complet:Object.keys(parcours).length > 0 };
  }
  // « 45 ⭐, 8 personnages, 483 réponses »
  function saveSummary(o, court){
    var data = o.commun, rep = Object.keys(o.parcours).reduce(function(t, p){ try{ return t + JSON.parse(o.parcours[p].geo_history || '[]').length; }catch(e){ return t; } }, 0);
    function liste(k){ try{ var a = JSON.parse(data[k] || '[]'); return Array.isArray(a) ? a : []; }catch(e){ return []; } }
    function n(k, tous){ var a = liste(k); return Math.max(1, tous.filter(function(s){ return a.indexOf(s.id) !== -1; }).length); }      // ceux du jeu d'aujourd'hui (et celui offert)
    var st = parseInt(data.geo_stars, 10) || 0, p = n('geo_owned_cats', CAT_SPRITES) + n('geo_owned_brain', BRAINROT_SPRITES);
    return st + ' ⭐, ' + nb(p, 'personnage') + (court ? '' : ', ' + nb(rep, 'réponse'));
  }
  function saveDate(iso){ var d = new Date(iso); return isNaN(d) ? 'date inconnue' : d.toLocaleDateString('fr-FR', { day:'numeric', month:'long', year:'numeric' }); }
  function saveApply(o){
    stockEcrire('kvb_avant', JSON.stringify(saveBuild()));
    var autres = saveAutres(); Object.keys(o.autres).forEach(function(k){ autres[k] = o.autres[k]; });
    if(Object.keys(autres).length) stockEcrire('kvb_autres', JSON.stringify(autres));
    try{ stockRemplacer(o, o.v); }
    catch(e){ saveErreur('Pas assez de place sur cet appareil : rien n\'a été changé.'); return; }
    var box = document.getElementById('save-confirm');            // visible seulement si le rechargement est bloqué
    if(box) box.innerHTML = '<p class="lesson-p lesson-tip">✔ Copie restaurée. Si le jeu ne redémarre pas tout seul, ferme-le puis rouvre-le.</p>';
    location.reload();
  }
  function saveErreur(txt){
    var box = document.getElementById('save-confirm'), er = document.createElement('p');
    er.className = 'save-error'; er.textContent = '✘ ' + txt; box.innerHTML = ''; box.appendChild(er); box.hidden = false;
  }
  function saveMark(){ stockEcrire('kvb_sauvegarde', new Date().toISOString()); }
  // Jeu affiché dans le cadre d'un autre site (version Claude) : les téléchargements y sont bloqués SANS erreur. On ne
  // propose alors que le code à copier, pour ne jamais annoncer une copie qui n'existe pas.
  var SAVE_FICHIER = window.self === window.top;
  // Donne un fichier à l'utilisateur (JSON si rien n'est dit) : partage du téléphone dans l'application, téléchargement ailleurs.
  function fichierDonner(nom, texte, type){
    if(NATIF) return natifPartager(nom, texte);
    var url = URL.createObjectURL(new Blob([texte], { type:type || 'application/json' })), a = document.createElement('a');
    a.href = url; a.download = nom;
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(function(){ URL.revokeObjectURL(url); }, 5000);
    return Promise.resolve();
  }
  function saveDialog(){
    document.getElementById('settings-overlay').hidden = true;
    openInfoDialog('💾 Sauvegarder ou restaurer', function(body){
      function p(txt, cls){ var e = document.createElement('p'); e.className = cls || 'lesson-p'; e.textContent = txt; body.appendChild(e); return e; }
      function btn(id, txt, cls, fn){ var b = document.createElement('button'); b.type = 'button'; b.id = id; b.className = 'btn ' + cls; b.textContent = txt; b.style.cssText = 'width:100%;margin-bottom:8px;'; b.addEventListener('click', fn); body.appendChild(b); return b; }
      progSave();
      var last = stockLire('kvb_sauvegarde'), before = stockLire('kvb_avant'), tout = stockObjet(), nom = profilNom();
      if(stockPanne) p('⚠️ Cet appareil n\'enregistre plus la progression (mémoire pleine ou navigation privée). Fais une copie maintenant.', 'save-error');
      p('La progression' + (nom ? ' de ' + nom : '') + ' est gardée seulement sur cet appareil. Fais une copie de temps en temps, surtout avant de changer de téléphone ou de tablette.' + (PROFILS.liste.length > 1 ? ' Chaque profil a sa propre copie.' : ''));
      p('Dernière copie : ' + (last ? saveDate(last) : 'jamais') + '. À sauvegarder : ' + saveSummary(tout) + '.', 'muted');
      if(SAVE_FICHIER) btn('save-file', NATIF ? '📤 Enregistrer ou envoyer la copie' : '📥 Enregistrer un fichier', 'primary', function(){
        var o = saveBuild(), fichier = 'kawaii-vs-brainrot-' + o.date.slice(0, 10) + '.json';
        fichierDonner(fichier, JSON.stringify(o)).then(function(){ saveMark(); msg.textContent = NATIF ? '✔ Copie envoyée.' : '✔ Fichier prêt, dans les téléchargements. S\'il n\'y est pas, utilise « Copier le code ».'; },
          function(){ msg.textContent = 'Copie annulée.'; });
      });
      btn('save-copy', '📋 Copier le code', SAVE_FICHIER ? 'ghost' : 'primary', function(){
        var code = JSON.stringify(saveBuild());
        function done(){ saveMark(); msg.textContent = '✔ Code copié : colle-le dans une note ou un message pour toi.'; }
        function manual(){ area.value = code; area.focus(); area.select(); var ok = false; try{ ok = document.execCommand('copy'); }catch(e){} if(ok){ area.value = ''; done(); } else msg.textContent = 'Le code est dans la case ci-dessous : sélectionne-le et copie-le.'; }
        if(navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(code).then(done, manual); else manual();
      });
      var msg = p('', 'muted'); msg.id = 'save-msg'; msg.setAttribute('role', 'status');
      var h = document.createElement('h3'); h.textContent = 'Restaurer une copie'; h.style.margin = '14px 0 6px'; body.appendChild(h);
      var lab = document.createElement('label'); lab.className = 'btn ghost'; lab.style.cssText = 'display:block;text-align:center;margin-bottom:8px;'; lab.htmlFor = 'save-input'; lab.textContent = '📂 Choisir le fichier';
      var file = document.createElement('input'); file.type = 'file'; file.id = 'save-input'; file.accept = '.json,application/json,text/plain'; file.className = 'vh';
      body.appendChild(file); body.appendChild(lab);
      var l2 = document.createElement('label'); l2.className = 'muted'; l2.htmlFor = 'save-code'; l2.textContent = 'ou colle le code ici :'; body.appendChild(l2);
      var area = document.createElement('textarea'); area.id = 'save-code'; area.rows = 3; area.className = 'save-code'; area.spellcheck = false; body.appendChild(area);
      btn('save-read', 'Lire ce code', 'ghost', function(){ ask(area.value); });
      var box = document.createElement('div'); box.id = 'save-confirm'; box.hidden = true; box.setAttribute('role', 'alert'); body.appendChild(box);
      function ask(text){
        var o; try{ o = saveParse(text); }catch(e){ saveErreur(e.message); return; }
        box.innerHTML = ''; box.hidden = false;
        var q = document.createElement('p'); q.className = 'lesson-p lesson-tip';
        q.textContent = o.complet ? 'Copie ' + (o.profil ? 'de ' + o.profil + ', ' : '') + 'du ' + saveDate(o.date) + ' : ' + saveSummary(o) + '. Elle remplace ' + (nom ? 'tout le profil de ' + nom : 'tout ce qui est sur cet appareil') + ' (' + saveSummary(stockObjet()) + '). Continuer ?'
          : 'Copie du ' + saveDate(o.date) + ', faite dans un autre jeu de la série. Tu retrouves ici tes étoiles et tes personnages (' + saveSummary(o, true) + ') ; ton travail scolaire ne change pas. Continuer ?';
        box.appendChild(q);
        var row = document.createElement('div'); row.className = 'btn-row';
        [['save-yes', 'Oui, restaurer', 'primary', function(){ saveApply(o); }], ['save-no', 'Non', 'ghost', function(){ box.hidden = true; area.value = ''; file.value = ''; }]].forEach(function(d){
          var b = document.createElement('button'); b.type = 'button'; b.id = d[0]; b.textContent = d[1]; b.className = 'btn ' + d[2]; b.addEventListener('click', d[3]); row.appendChild(b); });
        box.appendChild(row);
        if(row.scrollIntoView) row.scrollIntoView({ block:'nearest' });
      }
      file.addEventListener('change', function(){
        var f = file.files && file.files[0]; if(!f) return;
        if(f.size > SAVE_MAX){ ask('x'); return; }
        var r = new FileReader(); r.onload = function(){ ask(String(r.result)); }; r.readAsText(f);
      });
      stockCopies().filter(function(c){ return c.v >= 2; }).forEach(function(c, i){
        btn('save-auto-' + i, '🕘 Revenir à la copie automatique du ' + saveDate(c.date), 'ghost', function(){ ask(JSON.stringify(Object.assign(saveObjet(c, c.date), { v:c.v }))); });
      });
      if(before) btn('save-undo', '↩️ Revenir à l\'état d\'avant la dernière restauration', 'ghost', function(){ ask(before); });
    });
  }
  document.getElementById('open-save-btn').addEventListener('click', saveDialog);
  document.getElementById('about-version').textContent = APP_VERSION;
  // Appli installée : on demande au navigateur de ne pas effacer ces données tout seul (sans question à l'utilisateur).
  try{ if(navigator.storage && navigator.storage.persist && window.matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches) navigator.storage.persist(); }catch(e){}
