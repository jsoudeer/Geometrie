  /* ===================== LECTURE À VOIX HAUTE (🔊) =====================
     Un bouton 🔊 dans la bulle de chaque question la lit avec la voix française de l'appareil (synthèse vocale du
     navigateur : rien n'est envoyé par le jeu, aucune bibliothèque). Avant la réponse : la question, la consigne et les
     réponses écrites. Après la réponse : la correction. Une leçon (« ? ») se lit aussi. Toucher 🔊 pendant la lecture
     l'arrête. Réglages → « Lecture à voix haute » : au toucher (par défaut) ou automatique (clé geo_voix) ; au CP, automatique
     tant qu'on n'a rien choisi : l'enfant apprend encore à lire.
     Ce qui doit être ENTENDU (dictées, sons, anglais : `entendu` et `ecoute`, contenu.js) passe par voixSuite([{ texte, lang }, …]) :
     la piste enregistrée si elle existe (PISTES, AUDIO.md), sinon la voix de l'appareil dans la bonne langue.
     Dans l'application Android, la page n'a pas de synthèse vocale : on passe par celle du téléphone (NATIF.TextToSpeech).
     voixTexte(s) transforme l'écriture mathématique en mots : « 7 × 8 = ? » → « 7 fois 8 égale combien ». */
  var VOIX_WEB = typeof window.speechSynthesis !== 'undefined' && typeof window.SpeechSynthesisUtterance !== 'undefined';
  var VOIX_NATIVE = NATIF && NATIF.TextToSpeech ? NATIF.TextToSpeech : null;
  var VOIX_OK = VOIX_WEB || !!VOIX_NATIVE;
  var voixAuto = (stockLire('geo_voix') || (/-cp$/.test(PARCOURS) ? 'auto' : 'touch')) === 'auto';
  var VOIX_UNITES = { mm:'millimètre', cm:'centimètre', dm:'décimètre', m:'mètre', km:'kilomètre', g:'gramme', kg:'kilogramme', L:'litre', cL:'centilitre', mL:'millilitre', h:'heure', min:'minute', c:'centime' };
  var VOIX_FRACTIONS = { '1/2':'un demi', '1/3':'un tiers', '2/3':'deux tiers', '1/4':'un quart', '2/4':'deux quarts', '3/4':'trois quarts' };
  var VOIX_SIGNES = { '<':'plus petit que', '>':'plus grand que', '=':'égal à' };
  function voixTexte(s){
    s = String(s).trim();
    if(VOIX_SIGNES[s]) return VOIX_SIGNES[s];
    if(Object.prototype.hasOwnProperty.call(VOIX_UNITES, s)) return VOIX_UNITES[s];
    s = s.replace(/(\d)[\u00a0\u202f ](?=\d{3}(?!\d))/g, '$1').replace(/ ?÷ ?/g, ' divisé par ').replace(/(\d) ?(c|d|k)?m²/g, function(m, a, u){ return a + ' ' + ({ c:'centi', d:'déci', k:'kilo' }[u] || '') + 'mètres carrés'; }).replace(/\u00a0/g, ' ')            // 1 000 → 1000 ; espaces insécables du retour
      .replace(/➡️?/g, ' à droite, ').replace(/⬅️?/g, ' à gauche, ').replace(/⬆️?/g, ' en haut, ').replace(/⬇️?/g, ' en bas, ')
      .replace(/→/g, ' vers ')
      .replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}\u{FE0F}\u{200D}●○]/gu, ' ')
      .replace(/(\d+)\/(\d+)/g, function(m, a, b){ return VOIX_FRACTIONS[m] || a + ' sur ' + b; })
      .replace(/« ?\? ?»/g, 'point d\'interrogation')
      .replace(/(^|[+×÷=<>−-]\s*)\?(?=\s*([+×÷=<>−-]|$|dizaine|cm|cL|g\b|m\b))/g, '$1combien')      // une case à trouver
      .replace(/(\d+)\s*€\s*(\d+)\s*c\b/g, '$1 euros $2 centimes').replace(/€/g, ' euros')
      .replace(/(\d+) h (\d+)/g, function(m, h, mn){ return h + ' heure' + (+h > 1 ? 's ' : ' ') + mn; })
      .replace(/(\d+)\s?(mm|cm|dm|km|kg|cL|mL|min|m|g|L|h|c)(?![\wÀ-ÿ])/g, function(m, n, u){ return n + ' ' + VOIX_UNITES[u] + (+n > 1 ? 's' : ''); })
      .replace(/(combien|de|en) (mm|cm|km|kg|cL|g|m|L)(?![\wÀ-ÿ'’])/g, function(m, a, u){ return a + ' ' + VOIX_UNITES[u] + 's'; })
      .replace(/×/g, ' fois ').replace(/÷/g, ' divisé par ').replace(/\+/g, ' plus ').replace(/≈/g, ' environ ')
      .replace(/(\d|combien)\s*[−-]\s*(?=\d|combien)/g, '$1 moins ')
      .replace(/=/g, ' égale ').replace(/</g, ' plus petit que ').replace(/>/g, ' plus grand que ')
      .replace(/[«»"()\[\]]/g, ' ').replace(/ …/g, ' … ');
    return s.replace(/\s+/g, ' ').replace(/ ([.,])/g, '$1').trim();
  }
  // La meilleure voix de l'appareil pour une langue. false : des voix, mais aucune dans cette langue ; null : liste pas encore connue.
  function voixChoisir(lang){
    if(!VOIX_WEB) return null;
    var re = lang === 'en' ? /^en/i : /^fr/i, ici = lang === 'en' ? /^en[-_]GB/i : /^fr[-_]FR/i;
    var l = window.speechSynthesis.getVoices() || [], v = l.filter(function(x){ return re.test(x.lang); });
    if(!v.length) return l.length ? false : null;
    return v.filter(function(x){ return x.localService && ici.test(x.lang); })[0] || v.filter(function(x){ return x.localService; })[0] || v[0];
  }
  function voixDispo(lang){ return VOIX_OK && (!!VOIX_NATIVE || voixChoisir(lang || 'fr') !== false); }
  // « How are you? » → « how-are-you » : le nom de la piste enregistrée
  function pisteNom(t){ return t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/œ/g, 'oe').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); }
  function pisteDe(t, lang){ var k = (lang || 'fr') + '/' + pisteNom(t); return PISTES[k] ? AUDIO_BASE + k + '.mp3' : null; }
  // Peut-on faire entendre ce texte ? (sinon formats.js l'écrit)
  function sonPossible(t, lang){ return !!pisteDe(t, lang) || voixDispo(lang); }
  var voixNumero = 0, voixPiste = null;      // chaque lecture a son numéro : une lecture arrêtée ne lance pas sa suite
  function voixStop(){
    voixNumero++;
    if(voixPiste){ try{ voixPiste.pause(); }catch(e){} voixPiste = null; }
    if(VOIX_WEB) try{ window.speechSynthesis.cancel(); }catch(e){}
    if(VOIX_NATIVE) try{ VOIX_NATIVE.stop().catch(function(){}); }catch(e){}
    document.querySelectorAll('.voix-on, .voix-dit').forEach(function(b){ b.classList.remove('voix-on', 'voix-dit'); });
  }
  // Dit une suite de textes [{ texte, lang, elem (allumé pendant qu'on le dit) }] ; btn : le bouton allumé du début à la fin.
  function voixSuite(liste, btn, discret){
    voixStop();
    liste = liste.filter(function(x){ return x.texte; });
    var manque = liste.filter(function(x){ return !sonPossible(x.texte, x.lang); })[0];
    if(manque && !discret) showSmallToast('🔇 Pas de voix ' + (manque.lang === 'en' ? 'anglaise' : 'française') + ' sur cet appareil (à ajouter dans ses réglages).');
    liste = liste.filter(function(x){ return sonPossible(x.texte, x.lang); });
    if(!liste.length) return;
    var moi = voixNumero, i = 0;
    if(btn) btn.classList.add('voix-on');
    function suite(){
      if(moi !== voixNumero) return;
      if(i) { var fini = liste[i - 1].elem; if(fini) fini.classList.remove('voix-dit'); }
      if(i >= liste.length){ if(btn) btn.classList.remove('voix-on'); return; }
      var x = liste[i++], piste = pisteDe(x.texte, x.lang);
      if(x.elem) x.elem.classList.add('voix-dit');
      if(piste){
        var a = voixPiste = new Audio(piste); a.onended = suite; a.onerror = function(){ parler(x); };
        var p = a.play(); if(p && p.catch) p.catch(function(e){ if(e && e.name === 'NotAllowedError' && moi === voixNumero) voixStop(); });      // son refusé avant le premier toucher
      } else parler(x);
    }
    function parler(x){
      if(moi !== voixNumero) return;
      var en = x.lang === 'en';
      if(VOIX_NATIVE){ VOIX_NATIVE.speak({ text:x.texte, lang:en ? 'en-GB' : 'fr-FR', rate:en ? 0.85 : 0.92 }).then(suite, suite); return; }
      if(!VOIX_WEB){ suite(); return; }
      var u = new window.SpeechSynthesisUtterance(x.texte), v = voixChoisir(x.lang);
      u.lang = en ? 'en-GB' : 'fr-FR'; u.rate = en ? 0.8 : 0.92; if(v) u.voice = v;
      u.onend = u.onerror = suite;
      window.speechSynthesis.speak(u);
    }
    suite();
  }
  function voixDire(texte, btn, discret){ if(VOIX_OK && texte) voixSuite([{ texte:texte }], btn, discret); }
  // Ce qu'il y a à lire dans l'activité affichée ; sans : la question seule, sans les réponses.
  function voixQuestion(sans){
    var fam = document.getElementById('fam-' + currentFamily); if(!fam) return '';
    var fb = fam.querySelector('.feedback.show.tappable');
    if(fb) return [].map.call(fb.children, function(d){ return voixTexte(d.textContent); }).filter(function(t){ return t && !/^Touche ici/.test(t); }).join('. ');
    var parts = [fam.querySelector('.coach-bubble')].concat([].slice.call(fam.querySelectorAll('.coach-row ~ p.muted')).slice(0, 1))
      .filter(function(e){ return e && !e.hidden; }).map(function(e){ return voixTexte(e.getAttribute('data-voix') || e.textContent); }).filter(Boolean);
    var ch = sans ? '' : voixReponses(fam); if(ch) parts.push(ch);
    return parts.join(' ');
  }
  // « Réponses : 3, 4, ou 5. » ; rien quand l'exercice est justement de les lire ou de les écouter (formats.js)
  function voixReponses(fam){
    var ch = formatMuet() ? [] : [].filter.call(fam.querySelectorAll('.choice-btn'), function(b){ return !b.classList.contains('visual') && b.textContent.trim(); }).map(function(b){ return voixTexte(b.textContent); }).filter(Boolean);      // un dessin ne se lit pas
    return ch.length > 1 ? 'Réponses : ' + ch.slice(0, -1).join(', ') + ', ou ' + ch[ch.length - 1] + '.' : '';
  }
  function voixBouton(label, texte){
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'read-btn'; b.textContent = '🔊';
    b.setAttribute('aria-label', label); b.title = label;
    b.addEventListener('click', function(e){
      e.stopPropagation();
      if(b.classList.contains('voix-on')){ voixStop(); return; }
      voixDire(texte(), b);
    });
    return b;
  }
  // Ajouté à la bulle de la question de chaque écran (appelé par registerFamily).
  function addReadButton(wrap){
    var row = wrap.querySelector('.coach-row'); if(!row || !VOIX_OK) return;
    row.classList.add('has-read');
    row.appendChild(voixBouton('Écouter la question', voixQuestion));
  }
  // Nouvelle question : la lecture en cours s'arrête ; en automatique, on lit la nouvelle (une fois le jeu commencé).
  function voixNouvelleQuestion(){
    voixStop();
    var splash = document.getElementById('splash-overlay');
    if(!VOIX_OK && !formatEntendu().length) return;
    if((splash && !splash.hidden && !splash.classList.contains('splash-hide')) || document.getElementById('tab-practice').hidden || document.getElementById('practice-exercise').hidden) return;
    if(!voixAuto){ voixSuite(formatEntendu(), null, true); return; }      // « Écoute… » : ce qu'il faut entendre est dit tout de suite, même sans lecture automatique
    var fam = document.getElementById('fam-' + currentFamily), dit = formatEntendu();
    // dans l'ordre : la question, ce qu'il faut écouter, puis les réponses
    voixSuite(dit.length ? [{ texte:voixQuestion(true) }].concat(dit, { texte:voixReponses(fam) }) : [{ texte:voixQuestion() }].concat(formatPremier()), fam && fam.querySelector('.read-btn'), true);
  }
  window.addEventListener('pagehide', voixStop);
  document.addEventListener('visibilitychange', function(){ if(document.hidden) voixStop(); });
  if(VOIX_WEB) try{ window.speechSynthesis.getVoices(); }catch(e){}      // certains navigateurs ne chargent la liste qu'à la première demande
  (function(){
    var box = document.getElementById('voix-settings'); if(!box) return;
    box.hidden = !VOIX_OK;
    buildLevelRow(document.getElementById('voix-row'), ['Quand je touche 🔊','Automatique'], voixAuto ? 1 : 0, function(i){
      voixAuto = i === 1; stockEcrire('geo_voix', voixAuto ? 'auto' : 'touch');
      if(!voixAuto) voixStop();
    });
  })();
