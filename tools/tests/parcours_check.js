// Les parcours du CP et du CE1 (les autres classes : parcours_ce2_check, parcours_cm1_check, parcours_cm2_check) sont jouables : chaque activité, à chacun de ses niveaux, s'affiche, tient sur un téléphone,
// accepte la bonne réponse donnée comme un enfant la donnerait (formats.js), et refuse la mauvaise avant de montrer la solution.
const { withPage, SHOTS } = require('./lib');
const TAILLE = { width: +process.env.L || 390, height: +process.env.H || 780 };
// Le joueur de test : il touche l'écran (dans la page) pour répondre juste ou faux.
const JOUEUR = `(function(){
  window.__joue = function(){};
  function clic(b){ b.click(); }
  function parTexte(l, t){ return [].filter.call(l, function(b){ return !b.disabled && b.textContent.trim() === milliers(String(t)).trim(); })[0]; }
  function repondre(c, juste){
    var z = document.getElementById('m4-choices'), b = c.reponse;
    if(c.format === 'choisir'){ clic([].filter.call(z.querySelectorAll('.choice-btn'), function(x){ return x._ok === juste; })[0]); return; }
    if(c.format === 'toucher'){
      var l = juste ? b.slice() : c.choix.filter(function(x){ return b.indexOf(x) === -1; }).slice(0, 1), pris = [];
      if(!l.length) l = b.slice(1);
      l.forEach(function(t){ var x = [].filter.call(z.querySelectorAll('.fo-tuile'), function(e){ return e.textContent === milliers(t) && pris.indexOf(e) === -1; })[0]; pris.push(x); });
      [].forEach.call(z.querySelectorAll('.fo-tuile'), function(e){ if((e.getAttribute('aria-pressed') === 'true') !== (pris.indexOf(e) !== -1)) clic(e); });
    }
    if(c.format === 'ordonner'){
      [].forEach.call(z.querySelectorAll('.fo-case:not(.vide)'), clic);
      var o = b.slice(); if(!juste) o.reverse(); if(!juste && o.join() === b.join()) o[0] = c.etiquettes.filter(function(x){ return b.indexOf(x) === -1; })[0] || o[0];
      o.forEach(function(t){ clic(parTexte(z.querySelectorAll('.fo-reserve .fo-tuile'), t)); });
    }
    if(c.format === 'trier'){
      var p; while((p = z.querySelector('.fo-col-liste .fo-tuile'))) clic(p);
      while((p = z.querySelector('.fo-mot'))){ var k = c.colonnes.indexOf(b[p.textContent]); if(!juste) k = (k + 1) % c.colonnes.length; clic(z.querySelectorAll('.fo-col-titre')[k]); }
    }
    if(c.format === 'relier'){
      var g = z.querySelectorAll('.fo-cote')[0].children, d = z.querySelectorAll('.fo-cote')[1].children;
      c.gauche.forEach(function(x, i){ clic(g[i]); var t = b[juste ? x : c.gauche[(i + 1) % c.gauche.length]]; clic(d[c.droite.indexOf(t)]); });
    }
    if(c.format === 'ecrire'){
      var r = juste ? b : /^\\d+$/.test(b) ? String(+b + 1) : /^\\d+,\\d+$/.test(b) ? String(+b.split(',')[0] + 1) + ',' + b.split(',')[1] : 'zzz'; for(var q=0;q<40;q++) FO.touche('⌫');
      r.split('').forEach(function(ch){
        var t = [].filter.call(z.querySelectorAll('.fo-pave .pave-t, .fo-clavier .fo-t'), function(x){ return (x._l || x.textContent).toLowerCase() === (ch === ' ' ? 'espace' : ch).toLowerCase(); })[0];
        if(!t) throw new Error('touche absente : ' + ch);
        var maj = z.querySelector('.fo-t.large'), haut = ch !== ch.toLowerCase(), la = z.querySelector('.fo-t:not(.large)');
        if(la && /[a-zà-ÿœ]/i.test(ch) && (la.textContent !== la.textContent.toLowerCase()) !== haut) clic(maj);
        clic(t);
      });
    }
    clic(document.getElementById('m4-check'));
  }
  return function(type, lv, juste){
    globalLevel = lv; forcedQcmType = type; generateFamilyQuestion('qcm'); forcedQcmType = null; updateLessonButtons();
    var q = m4Current, c = q.contenu || { format:'choisir' }, carte = document.querySelector('#tab-practice > .card'), deborde = [];
    function mesure(quand){ if(carte.scrollHeight > carte.clientHeight + 2) deborde.push(quand + ' +' + (carte.scrollHeight - carte.clientHeight)); if(document.documentElement.scrollWidth > innerWidth) deborde.push(quand + ' largeur');
      var co = document.querySelector('#m4-choices .fo-courant'), mo = co && co.querySelector('.fo-mot'); if(mo && mo.getBoundingClientRect().height > co.getBoundingClientRect().height + 1) deborde.push(quand + ' étiquette sur la consigne « ' + mo.textContent + ' »');
      [].forEach.call(document.querySelectorAll('#m4-choices .fo-col-titre, #m4-choices .fo-tuile, #m4-choices .choice-btn'), function(b){ if(!b.offsetParent) return; var n = b.firstChild; if(!n || n.nodeType !== 3) return; (n.data.match(/[a-zà-ÿœ]{3,}/gi) || []).forEach(function(w){ var k = n.data.indexOf(w), rg = document.createRange(); rg.setStart(n, k); rg.setEnd(n, k + w.length); if(rg.getClientRects().length > 1) deborde.push(quand + ' mot coupé « ' + w + ' »'); }); });
      var bu = document.getElementById('m4-question'), calc = bu.querySelector('.q-calc'), pb = bu.getBoundingClientRect(), un = [].filter.call(document.querySelectorAll('#m4-choices .fo-tuile, #m4-choices .fo-col'), function(x){ return x.offsetParent; })[0]; if(un && innerHeight > innerWidth && un.getBoundingClientRect().top < pb.bottom - 1) deborde.push(quand + ' réponses sur la question');
      if(bu.scrollHeight > bu.clientHeight + 2 || calc && calc.scrollWidth > bu.clientWidth || pb.right > carte.getBoundingClientRect().right) deborde.push(quand + ' énoncé coupé « ' + bu.textContent + ' »');
      [].forEach.call(document.querySelectorAll('#m4-choices button, #m4-choices .fo-mot, #m4-choices .fo-champ'), function(b){ if(!b.offsetParent || !b.textContent.trim()) return; var rg = document.createRange(); rg.selectNodeContents(b); var t = rg.getBoundingClientRect(), e = b.getBoundingClientRect(); if(t.top < e.top - 1 || t.bottom > e.bottom + 1 || t.right > e.right + 1 || t.left < e.left - 1) deborde.push(quand + ' coupé « ' + b.textContent + ' »'); }); }
    mesure('question');
    var err = '', etapes = [];
    try{
      if(juste){ repondre(c, true); etapes.push(m4Flow.closed && /good/.test(m4Flow.fb.className)); }
      else {
        if(c.format === 'ordonner' && c.etiquettes.every(function(x){ return x === c.etiquettes[0]; })) return { format:c.format, err:'', ok:true, deborde:[], q:'' };      // « bon », « bon » : pas d'ordre faux
        repondre(c, false); if(c.format !== 'choisir'){ etapes.push(!m4Flow.closed && /Pas encore/.test(m4Flow.fb.textContent)); mesure('essai'); repondre(c, false); }
        etapes.push(m4Flow.closed && /bad/.test(m4Flow.fb.className));
      }
    }catch(e){ err = e.message; }
    mesure('réponse');
    return { format:c.format, err:err, ok:etapes.length > 0 && etapes.every(Boolean), deborde:deborde, q:q.question };
  };
})()`;
module.exports = { JOUEUR, jouer };
if (require.main === module) jouer('maths-cp,francais-cp,decouverte-cp,anglais-cp,maths-ce1,francais-ce1,decouverte-ce1,anglais-ce1');      // les autres classes : parcours_ce2_check, parcours_cm1_check, parcours_cm2_check
function jouer(liste) { withPage({ page: 'index_test.html', viewport: TAILLE }, async (page) => {
  let bad = 0; const chk = (ok, m) => { console.log(ok ? '  ok' : '  ✘ ÉCHEC', m); if (!ok) bad++; };
  const ev = c => page.evaluate(x => window.__t.__eval(x), c);
  const PARCOURS = (process.env.P || liste).split(',');
  for (const p of PARCOURS) {
    if (await ev('PARCOURS') !== p) { await ev(`parcoursOuvrir('${p}', 'practice'); 0`).catch(() => {}); await page.waitForFunction(x => window.__t && window.__t.__eval('PARCOURS') === x, p); await page.waitForTimeout(250); }
    await ev(`practiceMode = 'free'; window.__joueur = ${JOUEUR}; 0`);
    // une activité à la fois : la page respire entre deux, et la mémoire se libère
    const r = [], defs = JSON.parse(await ev("JSON.stringify(QCM_TYPE_DEFS.filter(function(d){ return d.contenu || d.reprise; }).map(function(d){ return d.id; }))"));
    for (const id of defs) { r.push(...JSON.parse(await ev(`(function(){ var l = [], d = quizTypeById('${id}'); d.defaultLevels.forEach(function(lv){ for(var k=0;k<3;k++) [true, false].forEach(function(j){ var x = window.__joueur(d.id, lv, j); x.id = d.id + '/' + lv + (j ? '' : ' faux'); l.push(x); }); }); return JSON.stringify(l); })()`))); await page.waitForTimeout(20); }
    const ko = r.filter(x => x.err || !x.ok), debord = r.filter(x => x.deborde.length);
    chk(r.length > 30 && !ko.length, p + ' : ' + r.length + ' réponses données' + (ko.length ? ' — ' + ko.length + ' ko : ' + ko.slice(0, 5).map(x => x.id + ' (' + x.format + ') ' + x.err + ' « ' + x.q + ' »').join(' / ') : ''));
    const parType = [...new Set(debord.map(x => x.id.replace(' faux', '') + ' ' + x.format + ' : ' + x.deborde.join(', ')))];
    chk(!debord.length, p + ' : tout tient dans l\'écran' + (debord.length ? ' — ' + debord.length + ' : ' + parType.slice(0, 14).join(' / ') : ''));
    const themes = JSON.parse(await ev('JSON.stringify(DOMAINS.map(function(d){ return [d.label, domainUnits(d.id).length]; }))'));
    chk(themes.every(t => t[1]), p + ' : ' + themes.map(t => t.join(' ')).join(', '));
    // les jeux posent des questions de la matière ouverte
    const j = JSON.parse(await ev(`(function(){ var q = [], ids = DOMAINS.map(function(d){ return d.id; }); for(var i=0;i<120;i++) q.push(questionCourte(46));
      return JSON.stringify({ q:q.filter(function(x){ return !x.text || x.text.length > 46 || x.options.length < 2 || x.options.filter(function(o){ return o.ok; }).length !== 1; }).map(function(x){ return x.text; }), n:Object.keys(q.reduce(function(o, x){ o[x.text] = 1; return o; }, {})).length,
        lieux:LIEUX.every(function(l){ return ids.indexOf(lieuTheme(l)) !== -1 && uniteDuTheme(lieuTheme(l), 1); }), dip:CAT_SPRITES.concat(BRAINROT_SPRITES).every(function(s){ return !!diplomeActivite(s).label; }) }); })()`));
    chk(!j.q.length && j.n >= 15 && j.lieux && j.dip, p + ' : les jeux suivent la matière (' + j.n + ' questions courtes différentes, expédition, diplômes) ' + j.q.slice(0, 3).join(' / '));
  }
  console.log(bad ? 'ÉCHEC ' + bad : 'OK'); if (bad) process.exitCode = 1;
}).then(e => { if (e.length) process.exitCode = 1; }); }
