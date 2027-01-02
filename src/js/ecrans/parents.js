  /* ===================== POUR LES PARENTS =====================
     Réglages → Pour les parents. Deux documents à lire, imprimer ou partager :
       1) LE COMPTE RENDU (rapportDonnees, puis rapportEcrire) : ce que l'enfant a fait sur une période, toutes matières et
          toutes classes, ce qu'il sait, ce qui progresse, et les efforts à continuer. Tout se calcule à partir de
          l'historique (geo_history de chaque parcours) ; rien n'est envoyé.
       2) LES OBJECTIFS (guideEcrire) : pour une classe et une matière, ce que chaque activité fait apprendre, et une vraie
          question de chaque niveau.
     Les phrases sont dans src/contenu/parents/ : « activité | objectif | classe : précision ». parents_check vérifie que
     chaque activité a le sien. */
  var PARENTS_TEXTES = { maths:[txt('parents/maths/objectifs'), txt('parents/maths/conseils')], francais:[txt('parents/francais/objectifs'), txt('parents/francais/conseils')],
    decouverte:[txt('parents/decouverte/objectifs'), txt('parents/decouverte/conseils')], anglais:[txt('parents/anglais/objectifs'), txt('parents/anglais/conseils')] };
  var PARENTS_OBJ = {}, PARENTS_CONSEIL = {};      // 'maths/calc' → { tous, ce1… } ; 'maths/calcul' → conseil
  Object.keys(PARENTS_TEXTES).forEach(function(m){
    PARENTS_TEXTES[m][0].forEach(function(t){ var p = t.split('|'), o = PARENTS_OBJ[m + '/' + p[0]] = { tous:p[1] }; p.slice(2).forEach(function(x){ o[x.split(' : ')[0]] = x.slice(x.indexOf(' : ') + 3); }); });
    PARENTS_TEXTES[m][1].forEach(function(t){ var p = t.split('|'); PARENTS_CONSEIL[m + '/' + p[0]] = p[1]; });
  });
  // Ce qui change d'un niveau à l'autre : écrit pour les parents (section « niveaux »), sinon lu dans la note de réglage de l'activité.
  var PARENTS_DITS = {}; txt('parents/maths/niveaux').forEach(function(t){ var p = t.split('|'); PARENTS_DITS[p[0]] = p.slice(1); });
  function niveauDit(a, lv){
    if(a.dits) return a.dits[lv] || '';
    var m = a.note.match(new RegExp('(?:^|[.;:] |, )(?:En )?' + LEVEL_NAMES[lv] + ' ?(?::|,) (.*?)(?=(?: ?;|\\.|,) (?:En )?(?:Facile|Moyen|Difficile) ?[:,]|\\. [A-ZÀÉ]|\\.?$)'));
    return m ? m[1].replace(/^\+ /, 'et aussi ').replace(/ ?\(Facile, si activé.*/, '') : '';
  }
  function objectifDe(parcours, id){ var p = parcours.split('-'), o = PARENTS_OBJ[p[0] + '/' + id]; return o ? o.tous + (o[p[1]] ? ' (' + o[p[1]] + ')' : '') : ''; }
  function paMk(tag, cls, t){ return progMk(tag, cls, t === undefined ? t : insecables(t).replace(/(\d) %/g, '$1\u00a0%')); }      // jamais de « ? » ou de « % » seul en début de ligne
  function paMinus(t){ return t.charAt(0).toLowerCase() + t.slice(1); }

  // ---- Les activités d'un parcours, ouvert ou non : { id, nom, theme, niveaux, gen ou rien, note } ----
  function activitesDe(parcours){
    return TOUTES_FAMILLES.filter(function(f){ return f.key !== 'qcm' && (f.parcours || ['maths-ce1']).indexOf(parcours) !== -1; }).map(function(f){ return { id:f.key, nom:f.tag, theme:f.domain, niveaux:f.levels || [0, 1, 2], note:f.note || '', dits:PARENTS_DITS[f.key] }; })
      .concat(TYPES_PAR_PARCOURS[parcours].map(function(d){ return { id:d.id, nom:d.longLabel || d.label, theme:d.domain, niveaux:d.defaultLevels, gen:d.generate, contenu:d.contenu, note:d.contenu || d.reprise ? '' : d.note || d.randomNote || '', dits:parcours === 'maths-ce1' && PARENTS_DITS[d.id] }; }));
  }

  /* ---- 1) Le compte rendu ---- */
  var RAPPORT_MINI = 10;                 // en dessous, trop peu de réponses pour en dire quelque chose
  var RAPPORT_PAUSE = 3*60000;           // au-delà de 3 minutes entre deux réponses : l'enfant faisait autre chose
  function rapportHistorique(p){
    if(p === PARCOURS) return progEvents;
    try{ var l = JSON.parse(stockLire('geo_history', p) || '[]'); return Array.isArray(l) ? l.filter(function(e){ return Array.isArray(e) && e.length >= 6; }) : []; }catch(e){ return []; }
  }
  function rapportNiveau(p, th){
    if(p === PARCOURS) return domLevel(th);
    try{ var o = JSON.parse(stockLire('geo_dom_levels', p) || '{}')[th]; return o && (o.lv === 1 || o.lv === 2) ? o.lv : 0; }catch(e){ return 0; }
  }
  // Le temps passé : les écarts entre deux réponses, sans les pauses ; une demi-minute pour la première d'une série.
  function rapportTemps(l){ var t = 0; l.forEach(function(e, i){ var d = i ? e[0] - l[i - 1][0] : Infinity; t += d <= RAPPORT_PAUSE ? d : 30000; }); return t; }
  function rapportJour(t){ var d = new Date(t); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
  // jours : 7, 30, ou 0 (depuis le début). Une activité est « acquise » comme dans la Séance : 4 bonnes réponses sur les 5 dernières.
  function rapportDonnees(jours, maintenant){
    var fin = maintenant || Date.now(), debut = jours ? fin - jours*86400000 : 0, o = { nom:profilNom(), jours:jours, fin:fin, parcours:[], sait:[], progres:[], efforts:[], n:0 }, tout = [], arrivee = fin;
    PARCOURS_PRETS.forEach(function(p){
      var h = rapportHistorique(p), ici = h.filter(function(e){ return e[0] >= debut && e[0] <= fin; }); if(h.length) arrivee = Math.min(arrivee, h[0][0]); if(!ici.length) return;
      var defs = {}, actes = {}, pr = { id:p, n:ici.length, taux:progRate(ici), themes:[] };
      activitesDe(p).forEach(function(a){ defs[a.id] = a; });
      h.forEach(function(e){ var id = e[2] === 'qcm' ? e[3] : e[2]; if(e[0] <= fin && defs[id]) (actes[id] = actes[id] || []).push(e); });
      var faits = ici.reduce(function(s, e){ s[e[2] === 'qcm' ? e[3] : e[2]] = 1; return s; }, {}), th = {};
      Object.keys(actes).forEach(function(id){
        var l = actes[id], d = defs[id], cinq = l.slice(-5), dix = l.slice(-10), avant = l.slice(0, -5).slice(-10), a = { parcours:p, id:id, nom:d.nom, theme:d.theme, objectif:objectifDe(p, id), n:l.length, taux:progRate(dix), niveau:l[l.length - 1][4],
          acquis:cinq.length >= 5 && progRate(cinq) >= 0.8, avant:avant.length >= 4 ? progRate(avant) : null, apres:progRate(cinq) };
        a.fragile = !a.acquis && l.length >= 3 && a.taux < 0.7;
        (th[d.theme] = th[d.theme] || []).push(a);
        if(!faits[id]) return;
        if(a.acquis) o.sait.push(a);
        if(a.avant !== null && a.apres - a.avant >= 0.25) o.progres.push(a);
        if(a.fragile) o.efforts.push(a);
      });
      themesDe(p).forEach(function(d){
        var l = ici.filter(function(e){ var x = defs[e[2] === 'qcm' ? e[3] : e[2]]; return (x ? x.theme : e[1]) === d.id; }), toutes = activitesDe(p).filter(function(a){ return a.theme === d.id; });
        pr.themes.push({ d:d, n:l.length, taux:progRate(l), niveau:rapportNiveau(p, d.id), acquis:(th[d.id] || []).filter(function(a){ return a.acquis; }).length, sur:toutes.length });
      });
      o.parcours.push(pr); tout = tout.concat(ici);
    });
    tout.sort(function(a, b){ return a[0] - b[0]; });
    var vus = {}; tout.forEach(function(e){ vus[rapportJour(e[0])] = (vus[rapportJour(e[0])] || 0) + 1; });
    o.n = tout.length; o.taux = progRate(tout); o.joursActifs = Object.keys(vus).length; o.temps = rapportTemps(tout); o.premier = tout.length ? tout[0][0] : fin;
    o.semaine = []; for(var i=13;i>=0;i--){ var d = new Date(fin); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() - i); o.semaine.push({ t:d.getTime(), n:vus[rapportJour(d.getTime())] || 0 }); }
    o.sait.sort(function(a, b){ return b.niveau - a.niveau || b.n - a.n; });
    o.progres.sort(function(a, b){ return (b.apres - b.avant) - (a.apres - a.avant); });
    // les efforts : les moins réussies d'abord, deux au plus par thème, cinq en tout
    var parTheme = {}; o.efforts = o.efforts.sort(function(a, b){ return a.taux - b.taux || b.n - a.n; }).filter(function(a){ var k = a.parcours + a.theme; parTheme[k] = (parTheme[k] || 0) + 1; return parTheme[k] <= 2; }).slice(0, 5);
    var duree = Math.max(1, Math.ceil((fin - Math.max(debut, arrivee))/86400000)), parSemaine = o.joursActifs / Math.max(1, duree/7);
    o.rythme = o.joursActifs && o.temps/o.joursActifs > 35*60000 ? 'long' : parSemaine < 3 ? 'rare' : 'bien';
    return o;
  }
  function paDuree(ms){ var m = Math.max(1, Math.round(ms/60000)), h = Math.floor(m/60); return h ? h + ' h' + (m % 60 ? ' ' + (m % 60 < 10 ? '0' : '') + m % 60 : '') : nb(m, 'minute'); }
  function paDate(t, court){ return new Date(t).toLocaleDateString('fr-FR', court ? { day:'numeric', month:'long' } : { day:'numeric', month:'long', year:'numeric' }); }
  function paParcours(p){ var x = p.split('-'); return MATIERES.filter(function(m){ return m.id === x[0]; })[0].nom + ' ' + CLASSES.filter(function(c){ return c.id === x[1]; })[0].nom; }
  // Une phrase à dire à l'enfant : elle parle de l'effort, pas du talent.
  function rapportMot(r){
    var a = r.progres[0];
    if(a) return '« Tu as repris “' + a.nom + '” plusieurs fois, et maintenant tu y arrives. C\'est ton travail qui a payé. »';
    if(r.joursActifs >= 4) return '« Tu t\'y es mis ' + r.joursActifs + ' jours différents. Cette régularité, c\'est ce qui fait avancer. »';
    return '« Tu as cherché la réponse à ' + r.n + ' questions. Montre-moi celle qui t\'a le plus fait réfléchir. »';
  }
  function rapportEcrire(body, r){
    var qui = r.nom || 'Votre enfant', plusieurs = r.parcours.length > 1;
    body.appendChild(paEntete(r.nom ? 'Compte rendu de ' + r.nom : 'Compte rendu', r.jours ? 'Du ' + paDate(r.fin - (r.jours - 1)*86400000, true) + ' au ' + paDate(r.fin) : r.n ? 'Du ' + paDate(r.premier) + ' au ' + paDate(r.fin) : paDate(r.fin)));
    if(r.n < RAPPORT_MINI){ body.appendChild(paMk('p', 'pa-vide', r.n ? 'Seulement ' + nb(r.n, 'réponse') + ' sur cette période : c\'est trop peu pour un compte rendu. Choisissez une période plus longue, ou revenez après deux ou trois Séances.' : 'Pas encore de réponses sur cette période. Le compte rendu se remplit tout seul, dès les premières Séances.')); return; }
    // en bref
    var b = paMk('div', 'pa-bref'); [[r.n, 'questions'], [nb(r.joursActifs, 'jour'), 'de travail'], [paDuree(r.temps), 'environ'], [progPct(r.taux), 'de réussite']].forEach(function(x){ var c = paMk('div'); c.appendChild(paMk('b', '', String(x[0]))); c.appendChild(paMk('span', '', x[1])); b.appendChild(c); });
    body.appendChild(b);
    var s = paMk('div', 'pa-jours'); s.setAttribute('role', 'img'); s.setAttribute('aria-label', 'Jours de travail sur les deux dernières semaines : ' + r.semaine.filter(function(d){ return d.n; }).length + ' sur 14');
    r.semaine.forEach(function(d){ var c = paMk('span', d.n ? 'oui' : ''); c.appendChild(paMk('i', '', d.n ? String(d.n) : '·')); c.appendChild(paMk('small', '', ['D', 'L', 'M', 'M', 'J', 'V', 'S'][new Date(d.t).getDay()])); s.appendChild(c); });
    body.appendChild(s); body.appendChild(paMk('p', 'pa-petit', 'Questions par jour sur les deux dernières semaines.'));
    // ce qu'il sait
    function liste(l, max, ecrire){ var ul = paMk('ul', 'pa-liste'); l.slice(0, max).forEach(function(a){ var li = paMk('li'); ecrire(li, a); ul.appendChild(li); }); body.appendChild(ul); if(l.length > max) body.appendChild(paMk('p', 'pa-petit', 'Et ' + nb(l.length - max, 'autre') + '.')); }
    function ou(a){ return plusieurs ? paParcours(a.parcours) + ', ' : ''; }
    body.appendChild(paMk('h3', '', '✅ ' + (r.nom ? 'Ce que ' + r.nom + ' sait faire' : 'Ce qui est acquis')));
    if(r.sait.length) liste(r.sait, 8, function(li, a){ li.appendChild(paMk('b', '', a.objectif || a.nom)); li.appendChild(paMk('span', 'pa-petit', ' · ' + ou(a) + LEVEL_NAMES[a.niveau])); });
    else body.appendChild(paMk('p', '', 'Rien n\'est encore acquis sur cette période : il faut quatre bonnes réponses sur les cinq dernières. Cela vient vite, séance après séance.'));
    if(r.progres.length){
      body.appendChild(paMk('h3', '', '📈 Ce qui progresse'));
      liste(r.progres, 4, function(li, a){ li.appendChild(paMk('b', '', a.nom)); li.appendChild(paMk('span', '', ' : ' + progPct(a.avant) + ' de réussite avant, ' + progPct(a.apres) + ' maintenant.')); });
    }
    // les efforts à continuer
    body.appendChild(paMk('h3', '', '💪 Les efforts à continuer'));
    if(r.efforts.length){
      var dits = {}, suite = r.efforts.slice(3);
      r.efforts.slice(0, 3).forEach(function(a){
        var k = a.parcours.split('-')[0] + '/' + a.theme, d = paMk('div', 'pa-effort'); d.appendChild(paMk('b', '', a.nom)); d.appendChild(paMk('span', 'pa-petit', ' · ' + ou(a) + progPct(a.taux) + ' de réussite sur ses ' + Math.min(10, a.n) + ' dernières réponses'));
        d.appendChild(paMk('p', '', 'À apprendre : ' + paMinus(a.objectif || a.nom) + '.'));
        d.appendChild(paMk('p', '', '🎮 Dans le jeu : ' + (plusieurs ? 'en ' + paParcours(a.parcours) + ', ' : '') + 'lire la leçon « ? » de cette activité. Puis, dans « Mon espace », toucher le thème « ' + themesDe(a.parcours).filter(function(x){ return x.id === a.theme; })[0].short + ' » et faire 5 questions.'));
        if(PARENTS_CONSEIL[k] && !dits[k]){ dits[k] = 1; d.appendChild(paMk('p', '', '🏠 À la maison : ' + PARENTS_CONSEIL[k])); }
        body.appendChild(d);
      });
      if(suite.length) body.appendChild(paMk('p', '', 'Ensuite : ' + suite.map(function(a){ return a.nom + ' (' + progPct(a.taux) + ')'; }).join(', ') + '.'));
      body.appendChild(paMk('p', 'pa-petit', 'Une seule chose à la fois : commencez par la première. Le jeu, lui, repose déjà ces notions dans la Séance du jour.'));
    } else body.appendChild(paMk('p', '', 'Aucune difficulté marquée sur cette période. ' + qui + ' peut découvrir de nouvelles activités, ou monter d\'un niveau dans « Mon espace ».'));
    txt('parents/general/rythme').forEach(function(t){ if(t.split('|')[0] === r.rythme) body.appendChild(paMk('p', 'pa-rythme', '⏰ ' + t.split('|')[1])); });
    body.appendChild(paMk('h3', '', '💬 À lui dire')); body.appendChild(paMk('p', 'pa-mot', rapportMot(r)));
    // matière par matière
    r.parcours.forEach(function(p){
      body.appendChild(paMk('h3', '', MATIERES.filter(function(m){ return m.id === p.id.split('-')[0]; })[0].icone + ' ' + paParcours(p.id)));
      body.appendChild(paMk('p', 'pa-petit', nb(p.n, 'question') + ', ' + progPct(p.taux) + ' de réussite.'));
      var t = paMk('table', 'pa-table'), h = paMk('tr'); ['Thème', 'Niveau', 'Réussite', 'Acquis'].forEach(function(x){ var c = paMk('th', '', x); c.scope = 'col'; h.appendChild(c); }); t.appendChild(h);
      p.themes.filter(function(x){ return x.n; }).forEach(function(x){ var tr = paMk('tr'), n = paMk('td', 'pa-points', '●●●'.slice(0, x.niveau + 1) + '○○○'.slice(0, 2 - x.niveau)); n.setAttribute('aria-label', LEVEL_NAMES[x.niveau]);
        tr.appendChild(paMk('td', '', x.d.icon + ' ' + x.d.short)); tr.appendChild(n); tr.appendChild(paMk('td', '', progPct(x.taux))); tr.appendChild(paMk('td', '', x.acquis + ' sur ' + x.sur)); t.appendChild(tr); });
      body.appendChild(t); var rien = p.themes.filter(function(x){ return !x.n; });
      if(rien.length) body.appendChild(paMk('p', 'pa-petit', 'Pas vus sur cette période : ' + rien.map(function(x){ return x.d.short; }).join(', ') + '.'));
    });
    body.appendChild(paMk('p', 'pa-petit', 'Niveau : ●○○ Facile, ●●○ Moyen, ●●● Difficile. Acquis : activités réussies au moins 4 fois sur les 5 dernières, sur toutes celles du thème.'));
    body.appendChild(paMk('p', 'pa-petit', 'Ce compte rendu vient des réponses données dans le jeu. Il ne remplace pas l\'avis de l\'enseignant ou de l\'enseignante. Rien n\'a été envoyé : tout reste sur cet appareil.'));
  }

  /* ---- 2) Les objectifs des activités ---- */
  // Une vraie question d'un niveau, en une ligne. Hasard fixé : la même à chaque ouverture, et la mémoire du jeu n'y touche pas.
  function guideExemple(parcours, a, lv){
    return withSeed(40 + lv, function(){
      var q = a.gen(lv), c = q.contenu || { format:'choisir', question:q.question, figure:q.visuel !== false || q.choices.some(function(x){ return x.draw; }), reponse:String(q.choices.filter(function(x){ return x.ok; })[0].label) }, r = c.reponse, t = [];
      if(c.format === 'trier' || c.format === 'relier') r = Object.keys(r).slice(0, 2).map(function(k){ return k.replace(/[.!]$/, '') + ' → ' + r[k]; }).join(' ; ') + '…';
      else if(Array.isArray(r)) r = r.join(c.format === 'ordonner' && !r.some(function(x){ return / /.test(x); }) && parcours.indexOf('maths') ? ' ' : ', ');
      if(c.texte) t.push('texte à lire'); if(c.entendu || c.ecoute) t.push('à écouter'); if(c.figure && !c.figure.cachee) t.push('dessin');
      return { question:milliersDe(parcours, c.question), reponse:milliersDe(parcours, String(r)), avec:t.join(', ') };
    });
  }
  function guideEcrire(body, parcours){
    body.appendChild(paEntete('Ce que l\'enfant apprend', paParcours(parcours)));
    var dem = paMk('details', 'pa-demarche'); dem.appendChild(paMk('summary', '', '🧭 Comment le jeu fait apprendre'));
    txt('parents/general/demarche').forEach(function(t){ var p = t.split('|'), e = paMk('p'); e.appendChild(paMk('b', '', p[0] + '. ')); e.appendChild(document.createTextNode(insecables(p[1]))); dem.appendChild(e); });
    body.appendChild(dem);
    var toutes = activitesDe(parcours);
    body.appendChild(paMk('p', 'pa-petit', nb(toutes.length, 'activité') + '.')).appendChild(paMk('span', 'pa-ecran', ' Touchez une activité pour voir ce que demande chaque niveau, avec une vraie question.'));
    themesDe(parcours).forEach(function(d){
      var l = toutes.filter(function(a){ return a.theme === d.id; }); if(!l.length) return;
      body.appendChild(paMk('h3', '', d.icon + ' ' + d.label));
      l.forEach(function(a){
        var e = paMk('details', 'pa-act'), s = paMk('summary'); s.appendChild(paMk('b', '', a.nom)); s.appendChild(paMk('span', '', objectifDe(parcours, a.id).replace(/([^…])$/, '$1.'))); e.appendChild(s);
        a.niveaux.forEach(function(lv){
          var p = paMk('p', 'pa-ex'), dit = niveauDit(a, lv); p.appendChild(paMk('b', '', LEVEL_NAMES[lv])); p.appendChild(paMk('span', '', ' ' + (dit ? dit.replace(/[.]$/, '') + '. ' : ''))); e.appendChild(p); if(!a.gen) return;
          var x = guideExemple(parcours, a, lv); p.appendChild(paMk('span', 'pa-q', (dit ? 'Exemple : ' : '') + x.question + (x.avec ? ' (' + x.avec + ')' : '') + ' ')).appendChild(paMk('i', '', '→ ' + x.reponse));
        });
        body.appendChild(e);
      });
      var c = PARENTS_CONSEIL[parcours.split('-')[0] + '/' + d.id]; if(c) body.appendChild(paMk('p', 'pa-rythme', '🏠 À la maison : ' + c));
    });
  }

  /* ---- La fenêtre, l'impression et le partage ---- */
  var PA = { onglet:0, jours:30, parcours:PARCOURS };
  function paEntete(titre, sous){ var h = paMk('header', 'pa-entete'); h.appendChild(paMk('h2', '', titre)); h.appendChild(paMk('p', '', sous)); return h; }
  function paRendre(){
    var body = document.getElementById('parents-body'), choix = document.getElementById('parents-choix'), bas = document.getElementById('parents-bas'); body.innerHTML = choix.innerHTML = bas.innerHTML = '';
    var tabs = document.getElementById('parents-tabs'); tabs.innerHTML = ''; buildLevelRow(tabs, ['📝 Compte rendu', '📘 Objectifs'], PA.onglet, function(i){ PA.onglet = i; paRendre(); });
    function liste(nom, l, v, fn){ var e = paMk('label', 'pa-choix', nom), s = document.createElement('select'); l.forEach(function(x){ var o = paMk('option', '', x[1]); o.value = x[0]; s.appendChild(o); }); s.value = String(v); s.addEventListener('change', function(){ fn(s.value); paRendre(); choix.querySelectorAll('select')[nom === 'Matière' ? 1 : 0].focus(); }); e.appendChild(s); choix.appendChild(e); }
    function ouvrir(o){ body.querySelectorAll('details').forEach(function(d){ d.open = o; }); tout.textContent = o ? 'Tout fermer' : 'Tout ouvrir'; }
    function bouton(t, fn){ var b = paMk('button', 'btn ghost', t); b.type = 'button'; b.addEventListener('click', fn); bas.appendChild(b); return b; }
    if(PA.onglet){
      var p = PA.parcours.split('-');
      liste('Classe', CLASSES.map(function(c){ return [c.id, c.nom]; }), p[1], function(v){ PA.parcours = p[0] + '-' + v; });
      liste('Matière', MATIERES.map(function(m){ return [m.id, m.nom]; }), p[0], function(v){ PA.parcours = v + '-' + p[1]; });
      guideEcrire(body, PA.parcours);
      var tout = bouton('Tout ouvrir', function(){ ouvrir(!body.querySelector('details[open]')); });
    } else {
      liste('Période', [[7, '7 derniers jours'], [30, '30 derniers jours'], [0, 'Depuis le début']], PA.jours, function(v){ PA.jours = +v; });
      var r = rapportDonnees(PA.jours); rapportEcrire(body, r); if(r.n < RAPPORT_MINI) return;
    }
    if(!NATIF && SAVE_FICHIER) bouton('🖨️ Imprimer ou PDF', function(){ if(tout) ouvrir(true); window.print(); });      // sur le papier, rien ne reste replié
    if(SAVE_FICHIER) bouton('📤 Partager', function(){ documentDonner(paNom(), paPage()); });
    else bouton('📋 Copier le texte', function(){ if(tout) ouvrir(true); paCopier(body, this); });
  }
  function paCopier(el, b){
    function fait(){ b.textContent = '✔ Copié'; }
    function secours(){ var s = getSelection(), z = document.createRange(), ok = false; z.selectNodeContents(el); s.removeAllRanges(); s.addRange(z); try{ ok = document.execCommand('copy'); }catch(e){} s.removeAllRanges(); if(ok) fait(); else showSmallToast('La copie n\'a pas marché.'); }
    if(navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(el.innerText).then(fait, secours); else secours();
  }
  function paNom(){ return (PA.onglet ? 'objectifs-' + PA.parcours : 'compte-rendu-' + sansAccent(profilNom() || 'enfant').replace(/[^a-z0-9]+/g, '-')) + '-' + new Date().toISOString().slice(0, 10) + '.html'; }
  // Le document tout seul, lisible partout : le texte affiché et sa mise en page (celle de l'impression).
  function paPage(){
    var css = ''; [].forEach.call(document.styleSheets, function(s){ try{ [].forEach.call(s.cssRules, function(r){ if(r.selectorText && /\.pa-/.test(r.selectorText)) css += r.cssText + '\n'; }); }catch(e){} });
    return '<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>' + document.querySelector('#parents-body h2').textContent.replace(/[<&]/g, '') + '</title><style>:root{--text:#2b2230;--text-soft:#63566b;--surface:#fff;--surface2:#f7f2f8;--border:#ddd0e2;--accent:#c23b78;--good:#1f7a4d;--bad:#b3372f;--control-border:#8d7a95}body{font:16px/1.5 system-ui,sans-serif;color:var(--text);max-width:720px;margin:0 auto;padding:20px}h3{margin:22px 0 6px}' + css + '</style></head><body class="pa-doc">' + document.getElementById('parents-body').innerHTML + '</body></html>';
  }
  // Feuille de partage du téléphone quand elle existe, sinon téléchargement.
  function documentDonner(nom, html){
    if(NATIF) return natifPartager(nom, html);
    var f; try{ f = new File([html], nom, { type:'text/html' }); }catch(e){}
    if(f && navigator.canShare && navigator.canShare({ files:[f] })) return navigator.share({ files:[f], title:nom }).catch(function(){});
    return fichierDonner(nom, html, 'text/html');
  }
  function parentsOuvrir(onglet){
    document.getElementById('settings-overlay').hidden = true; PA.onglet = onglet; PA.parcours = PARCOURS; paRendre();
    document.getElementById('parents-overlay').hidden = false; document.querySelector('.parents-panel').scrollTop = 0; document.getElementById('parents-close').focus();
  }
  function parentsFermer(){ document.getElementById('parents-overlay').hidden = true; document.getElementById('settings-btn').focus(); }
  document.getElementById('open-rapport-btn').addEventListener('click', function(){ parentsOuvrir(0); });
  document.getElementById('open-objectifs-btn').addEventListener('click', function(){ parentsOuvrir(1); });
  document.getElementById('parents-close').addEventListener('click', parentsFermer);
  document.getElementById('parents-overlay').addEventListener('click', function(e){ if(e.target.id === 'parents-overlay') parentsFermer(); });
