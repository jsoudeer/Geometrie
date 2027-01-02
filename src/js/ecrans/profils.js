  /* ===================== PROFILS : plusieurs enfants sur le même appareil =====================
     Un profil = toute une partie (étoiles, personnages, niveaux, réponses, réglages). La partie jouée avant les profils est le
     profil 1. Tout se passe dans Mon espace :
       - première visite : on demande le prénom de la partie en cours ;
       - ensuite, le bouton « 👤 Prénom » ouvre la liste : changer, ajouter, renommer, effacer.
     Le prénom reste sur l'appareil. Rangement : PROFILS et stockCle (stockage.js) ; changer de profil recharge le jeu. */
  var PROFILS_MAX = 6, PROFIL_COULEURS = ['#B59BF2', '#FF9F8A', '#74D3B8', '#7FBDFB', '#FFD166', '#FF8FAE'];
  function profilActif(){ return PROFILS.liste.filter(function(p){ return p.id === PROFILS.actif; })[0]; }
  function profilNom(){ return profilActif().nom; }
  function profilPastille(p){ var e = jxEl('span', 'profil-rond', p.nom ? p.nom.charAt(0).toUpperCase() : '?'); e.style.background = PROFIL_COULEURS[(p.id - 1) % PROFIL_COULEURS.length]; e.setAttribute('aria-hidden', 'true'); return e; }
  function profilEcrire(){ try{ stockProfils(); return true; }catch(e){ showSmallToast('⚠️ Cet appareil ne garde rien en mémoire (navigation privée ?).'); return false; } }
  // Étoiles et personnages d'un profil, lus sans l'ouvrir.
  function profilResume(p){
    var pre = profilPrefixe(p.id), d = stockDuProfil(p.id);
    var n = ['geo_owned_cats', 'geo_owned_brain'].reduce(function(t, k){ try{ return t + Math.max(1, JSON.parse(d[pre + k] || '[]').length); }catch(e){ return t + 1; } }, 0);
    return (parseInt(d[pre + 'geo_stars'], 10) || 0) + ' ⭐ · ' + nb(n, 'personnage');
  }
  // Un prénom à écrire ; fin(prénom) avec un prénom propre, jamais deux fois le même.
  function profilSaisie(body, o){
    var f = jxEl('form', 'profil-form'), lab = jxEl('label', 'lesson-p', o.texte), i = document.createElement('input'), er = jxEl('p', 'save-error');
    f.autocomplete = 'off'; f.noValidate = true;
    i.type = 'text'; i.id = 'profil-nom'; i.maxLength = 20; i.value = o.nom || ''; i.autocapitalize = 'words'; i.spellcheck = false; i.setAttribute('autocomplete', 'off'); lab.htmlFor = i.id;
    er.setAttribute('role', 'alert'); er.hidden = true;
    var ok = jxEl('button', 'btn primary', o.bouton); ok.type = 'submit'; ok.style.width = '100%';
    jxMettre(f, lab, i, er, ok); body.appendChild(f);
    f.addEventListener('submit', function(e){
      e.preventDefault();
      var n = i.value.replace(/\s+/g, ' ').trim(), meme = PROFILS.liste.some(function(p){ return p !== o.profil && p.nom.toLowerCase() === n.toLowerCase(); });
      if(!n || meme){ er.textContent = n ? 'Ce prénom est déjà pris.' : 'Écris un prénom.'; er.hidden = false; i.focus(); return; }
      o.fin(n);
    });
    if(!o.nom) setTimeout(function(){ i.focus(); }, 60);      // à remplir : le clavier s'ouvre ; à modifier : il attend qu'on touche la case
  }
  // Première visite de Mon espace : à qui est cette partie ?
  function profilBienvenue(){
    openInfoDialog('👋 Qui joue ?', function(body){
      profilSaisie(body, { texte:'Écris ton prénom : cette partie sera la tienne, avec tes étoiles et tes personnages.', bouton:'C\'est moi !', profil:profilActif(), fin:function(n){
        profilActif().nom = n; if(!profilEcrire()) return;
        infoReturnFocus = null; closeInfoDialog(); espaceRendre(); showSmallToast('👋 Bonjour ' + n + ' !');
        document.getElementById('esp-profil').focus();
      } });
      body.appendChild(jxEl('p', 'muted settings-hint', 'Le prénom reste sur cet appareil.'));
    });
  }
  function profilOuvrir(id){ stockOuvrir({ profil:id, ecran:'espace' }); }
  function profilsDialogue(){
    if(!profilNom()){ profilBienvenue(); return; }
    openInfoDialog('👤 Qui joue ?', function(body){
      var l = jxEl('div', 'profils');
      PROFILS.liste.forEach(function(p){
        var moi = p.id === PROFILS.actif, rang = jxEl('div', 'profil'), b = jxBouton('profil-choix', '', function(){ if(moi) closeInfoDialog(); else profilOuvrir(p.id); });
        b.setAttribute('aria-pressed', moi ? 'true' : 'false'); b.setAttribute('data-profil', p.id);
        if(moi) progSave();
        jxMettre(b, profilPastille(p), jxMettre(jxEl('span', 'profil-txt'), jxEl('b', '', p.nom || 'Sans prénom'), jxEl('small', '', (moi ? 'Joue maintenant · ' : '') + profilResume(p))));
        var r = jxBouton('profil-plus', '✏️', function(){ profilFiche(p); }); r.setAttribute('aria-label', 'Modifier le profil de ' + (p.nom || 'sans prénom'));
        l.appendChild(jxMettre(rang, b, r));
      });
      body.appendChild(l);
      if(PROFILS.liste.length < PROFILS_MAX){ var a = jxBouton('btn ghost', '➕ Ajouter quelqu\'un', profilAjouter); a.id = 'profil-ajouter'; a.style.width = '100%'; body.appendChild(a); }
      body.appendChild(jxEl('p', 'muted settings-hint', 'Chacun a ses étoiles, ses personnages et ses niveaux.'));
    });
  }
  function profilAjouter(){
    openInfoDialog('➕ Nouveau profil', function(body){
      profilSaisie(body, { texte:'Son prénom :', bouton:'Commencer sa partie', fin:function(n){
        var p = { id:PROFILS.suite, nom:n }; PROFILS.suite++; PROFILS.liste.push(p);
        if(profilEcrire()) stockOuvrir({ profil:p.id, ecran:'home' }); else PROFILS.liste.pop();
      } });
    });
  }
  function profilFiche(p){
    openInfoDialog('✏️ ' + (p.nom || 'Profil'), function(body){
      profilSaisie(body, { texte:'Prénom :', nom:p.nom, bouton:'Enregistrer', profil:p, fin:function(n){ p.nom = n; if(profilEcrire()){ espaceRendre(); profilsDialogue(); } } });
      if(p.id === PROFILS.actif){ body.appendChild(jxEl('p', 'muted settings-hint', 'Pour effacer ce profil, ouvre d\'abord celui de quelqu\'un d\'autre.')); return; }
      var d = jxBouton('btn ghost', '🗑️ Effacer ce profil', function(){
        d.hidden = true;
        var z = jxEl('div'), q = jxEl('p', 'lesson-p lesson-tip', 'Effacer ' + p.nom + ' pour toujours ? Sa partie (' + profilResume(p) + ') sera perdue. Pour la garder, ouvre ce profil et fais une copie dans les réglages.');
        q.setAttribute('role', 'alert'); z.appendChild(q);
        var oui = jxBouton('btn primary', 'Oui, effacer', function(){
          stockEffacerProfil(p.id);
          PROFILS.liste.splice(PROFILS.liste.indexOf(p), 1); profilEcrire(); profilsDialogue();
        }), non = jxBouton('btn ghost', 'Non, le garder', profilsDialogue); oui.id = 'profil-effacer-oui';
        jxMettre(body, jxMettre(z, jxMettre(jxEl('div', 'btn-row'), oui, non))); non.focus();
      });
      d.id = 'profil-effacer'; d.style.cssText = 'width:100%;margin-top:8px;'; body.appendChild(d);
    });
  }
