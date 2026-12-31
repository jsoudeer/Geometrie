  /* ===================== LECTURE À VOIX HAUTE (🔊) =====================
     Un bouton 🔊 dans la bulle de chaque question la lit avec la voix française de l'appareil (synthèse vocale du
     navigateur : rien n'est envoyé par le jeu, aucune bibliothèque). Avant la réponse : la question, la consigne et les
     réponses écrites. Après la réponse : la correction. Une leçon (« ? ») se lit aussi. Toucher 🔊 pendant la lecture
     l'arrête. Réglages → « Lecture à voix haute » : au toucher (par défaut) ou automatique (clé geo_voix).
     voixTexte(s) transforme l'écriture mathématique en mots : « 7 × 8 = ? » → « 7 fois 8 égale combien ». */
  var VOIX_OK = typeof window.speechSynthesis !== 'undefined' && typeof window.SpeechSynthesisUtterance !== 'undefined';
  var voixAuto = false;
  try{ voixAuto = localStorage.getItem('geo_voix') === 'auto'; }catch(e){}
  var VOIX_UNITES = { mm:'millimètre', cm:'centimètre', dm:'décimètre', m:'mètre', km:'kilomètre', g:'gramme', kg:'kilogramme', L:'litre', cL:'centilitre', mL:'millilitre', h:'heure', min:'minute', c:'centime' };
  var VOIX_FRACTIONS = { '1/2':'un demi', '1/3':'un tiers', '2/3':'deux tiers', '1/4':'un quart', '2/4':'deux quarts', '3/4':'trois quarts' };
  var VOIX_SIGNES = { '<':'plus petit que', '>':'plus grand que', '=':'égal à' };
  function voixTexte(s){
    s = String(s).trim();
    if(VOIX_SIGNES[s]) return VOIX_SIGNES[s];
    if(Object.prototype.hasOwnProperty.call(VOIX_UNITES, s)) return VOIX_UNITES[s];
    s = s.replace(/(\d)[\u00a0\u202f ](?=\d{3}(?!\d))/g, '$1').replace(/\u00a0/g, ' ')            // 1 000 → 1000 ; espaces insécables du retour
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
  function voixFrancaise(){
    var l = window.speechSynthesis.getVoices() || [], fr = l.filter(function(v){ return /^fr/i.test(v.lang); });
    if(!fr.length) return l.length ? false : null;        // false : des voix, mais aucune française ; null : liste pas encore connue
    var best = fr.filter(function(v){ return v.localService && /^fr[-_]FR/i.test(v.lang); })[0] || fr.filter(function(v){ return v.localService; })[0];
    return best || fr[0];
  }
  function voixStop(){
    if(!VOIX_OK) return;
    try{ window.speechSynthesis.cancel(); }catch(e){}
    document.querySelectorAll('.voix-on').forEach(function(b){ b.classList.remove('voix-on'); });
  }
  function voixDire(texte, btn, discret){
    if(!VOIX_OK || !texte) return;
    voixStop();
    var v = voixFrancaise();
    if(v === false){ if(!discret) showSmallToast('🔇 Pas de voix française sur cet appareil (à ajouter dans ses réglages).'); return; }
    var u = new window.SpeechSynthesisUtterance(texte);
    u.lang = 'fr-FR'; u.rate = 0.92; if(v) u.voice = v;
    if(btn){ btn.classList.add('voix-on'); u.onend = u.onerror = function(){ btn.classList.remove('voix-on'); }; }
    window.speechSynthesis.speak(u);
  }
  // Ce qu'il y a à lire dans l'activité affichée.
  function voixQuestion(){
    var fam = document.getElementById('fam-' + currentFamily); if(!fam) return '';
    var fb = fam.querySelector('.feedback.show.tappable');
    if(fb) return [].map.call(fb.children, function(d){ return voixTexte(d.textContent); }).filter(function(t){ return t && !/^Touche ici/.test(t); }).join('. ');
    var parts = [fam.querySelector('.coach-bubble')].concat([].slice.call(fam.querySelectorAll('.coach-row ~ p.muted')).slice(0, 1))
      .filter(function(e){ return e && !e.hidden; }).map(function(e){ return voixTexte(e.getAttribute('data-voix') || e.textContent); }).filter(Boolean);
    var ch = [].filter.call(fam.querySelectorAll('.choice-btn'), function(b){ return !b.classList.contains('visual') && b.textContent.trim(); }).map(function(b){ return voixTexte(b.textContent); });
    if(ch.length > 1) parts.push('Réponses : ' + ch.slice(0, -1).join(', ') + ', ou ' + ch[ch.length - 1] + '.');
    return parts.join(' ');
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
    if(!voixAuto || !VOIX_OK || (splash && !splash.hidden && !splash.classList.contains('splash-hide')) || document.getElementById('tab-practice').hidden || document.getElementById('practice-exercise').hidden) return;
    var fam = document.getElementById('fam-' + currentFamily);
    voixDire(voixQuestion(), fam && fam.querySelector('.read-btn'), true);
  }
  window.addEventListener('pagehide', voixStop);
  document.addEventListener('visibilitychange', function(){ if(document.hidden) voixStop(); });
  if(VOIX_OK) try{ window.speechSynthesis.getVoices(); }catch(e){}      // certains navigateurs ne chargent la liste qu'à la première demande
  (function(){
    var box = document.getElementById('voix-settings'); if(!box) return;
    box.hidden = !VOIX_OK;
    buildLevelRow(document.getElementById('voix-row'), ['Quand je touche 🔊','Automatique'], voixAuto ? 1 : 0, function(i){
      voixAuto = i === 1; try{ localStorage.setItem('geo_voix', voixAuto ? 'auto' : 'touch'); }catch(e){}
      if(!voixAuto) voixStop();
    });
  })();
