// Accueil, Mon espace et les jeux : tout tient dans l'écran (rien ne défile, rien n'est coupé), portrait et paysage, deux clans.
// Usage : node jeux_fit_check.js [--captures] (images dans /tmp/geo_tests/jeux/)
const fs = require('fs'); const { withPage, SHOTS } = require('./lib');
const TAILLES = [[360, 640, 'cats', 27], [390, 844, 'brainrot', 80], [320, 568, 'cats', 27], [740, 360, 'cats', 27], [915, 412, 'brainrot', 27], [768, 1024, 'cats', 27]];
const CAP = process.argv.includes('--captures'), DOS = SHOTS + 'jeux/';
(async () => {
  let bad = 0; if (CAP) fs.mkdirSync(DOS, { recursive: true });
  for (const [w, h, clan, nb] of TAILLES) {
    await withPage({ page: 'index_test.html', equipe: null, accueil: true, viewport: { width: w, height: h }, init: `try{ localStorage.getItem('geo_theme') === null && localStorage.setItem('geo_theme', '${clan}'); }catch(e){}` }, async p => {
      const ev = c => p.evaluate(x => window.__t.__eval(x), c), clic = s => p.click(s, { timeout: 4000 }); const pb = []; let n = 0;
      await ev(`(function(){ CAT_SPRITES.slice(0, ${nb >> 1}).forEach(function(s){ ownedCats[s.id] = true; }); BRAINROT_SPRITES.slice(0, ${nb >> 1}).forEach(function(s){ ownedBrain[s.id] = true; }); saveOwned(); addStar(1234); showTab('home'); })()`);
      const vue = async nom => {
        await p.waitForTimeout(CAP ? 260 : 40); n++;
        if (CAP) await p.screenshot({ path: `${DOS}${w}x${h}-${String(n).padStart(2, '0')}-${nom}.png` });
        const m = await p.evaluate(() => {
          const r = [], vu = e => e.offsetParent && e.getBoundingClientRect().height > 0, d = document.documentElement;
          if (d.scrollHeight > innerHeight + 1 || d.scrollWidth > innerWidth + 1) r.push('la page défile ' + d.scrollWidth + 'x' + d.scrollHeight);
          document.querySelectorAll('.plein:not([hidden]), .jeu-zone').forEach(e => { if (vu(e) && e.scrollHeight > e.clientHeight + 1) r.push((e.id || e.className) + ' défile ' + e.scrollHeight + '>' + e.clientHeight); });
          const zone = document.querySelector('.plein:not([hidden])'); if (!zone) return r;
          zone.querySelectorAll('button, b, small, p, h3').forEach(e => { if (!vu(e)) return; const b = e.getBoundingClientRect(); if (b.bottom > innerHeight + 1 || b.right > innerWidth + 1 || b.left < -1 || b.top < -1) r.push('hors de l\'écran : ' + (e.textContent || e.className).slice(0, 24)); });
          zone.querySelectorAll('button').forEach(e => { if (vu(e) && !/monde|qui-carte|ma-produit|expe-perso/.test(e.className) && (e.scrollHeight > e.clientHeight + 2 || e.scrollWidth > e.clientWidth + 2)) r.push('texte coupé : ' + e.textContent.slice(0, 26) + ' ' + e.scrollWidth + 'x' + e.scrollHeight + ' > ' + e.clientWidth + 'x' + e.clientHeight); });
          const haut = [...document.querySelectorAll('.topbar button, .topbar .topbar-logo')].filter(vu).map(e => e.getBoundingClientRect());
          haut.forEach((a, i) => haut.forEach((b, k) => { if (k > i && a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1) r.push('la barre du haut se chevauche'); }));
          return [...new Set(r)];
        });
        if (m.length) pb.push(nom + ' : ' + m.slice(0, 5).join(' | '));
      };
      const jeu = id => ev(`jeuOuvrir('${id}')`);
      await vue('accueil'); await clic('#acc-espace'); await vue('espace'); await ev("showTab('jeux')"); await vue('jeux');
      await jeu('equipe'); await vue('equipe');
      await jeu('diplomes'); await vue('diplomes'); await clic('.jx-perso'); await vue('diplome-fiche');
      await ev("jeuFin({ persos:[jxParId('cat01'), jxParId('br01'), jxParId('cat03')], gain:5, titre:'🎒 Plus de provisions', texte:'Vous rentrez après 4 pas sur 6. Essaie avec des personnages qui ont les bonnes compétences.', boutons:[['🗺️ Un autre voyage', jeuRetour], ['📖 Une autre histoire', jeuRetour], ['🎮 Les jeux', jeuRetour]] })"); await vue('fin');
      await jeu('professeur'); await vue('prof'); await ev("(function(){ var c = profPartie.copies[0]; c.lignes[0].faux = true; c.lignes[0].dit = c.lignes[0].q.options.filter(function(o){ return !o.ok; })[0].label; profRendre(true); })()"); await vue('prof-corrige'); await clic('.prof-bas .choice-btn'); await vue('prof-retour');
      await jeu('expedition'); await vue('expe-carte'); await ev("expeEquipe(LIEUX[6])"); await vue('expe-equipe'); for (let i = 1; i < 4; i++) await clic(`.jx-perso:nth-child(${i})`); await clic('.jx-go'); await vue('expe-depart'); await ev("(function(){ var c = jeuMem('expedition').cours; c.pas = 5; c.doux = 1; c.mot = 'Merlinou a repéré un passage : le raccourci sera aussi facile que le sentier.'; expeEtape(); })()"); await vue('expe-milieu');
      await jeu('tour'); await vue('tour'); await clic('.jx-perso'); await vue('tour-combat'); await ev("(function(){ var b = document.querySelector('.tour-bas'); b.innerHTML = ''; jeuQuestion(b, { text:'Il est 11 h 30. Quelle heure sera-t-il dans 1 h 30 ?', options:[{ label:'12 h 30', ok:false }, { label:'2 h', ok:false }, { label:'1 h', ok:true }], explain:'Il sera 1 h.' }, function(){}); })()"); await vue('tour-question'); await clic('.jx-reponses button'); await vue('tour-reponse');
      await jeu('orchestre'); await vue('orchestre'); await ev('orchDefi(); orchArreter()'); await vue('orch-defi');
      await jeu('quiest'); await vue('qui'); await clic('.qui-questions .btn'); await vue('qui-reponse');
      await ev("nivChoisir('problemes', 2)"); await jeu('marche'); await ev("(function(){ do marcheClient(); while(MA.cmd.length < 3); })()"); await vue('marche'); await ev("MA.etape = 1; MA.essais = 1; MA.saisie = '27'; MA.mot = 'Calcule chaque ligne, puis ajoute-les.'; marcheRendre()"); await vue('marche-prix'); await ev("MA.etape = 2; MA.main = [20, 5, 5, 2, 2, 2, 1, 1, 1, 1]; MA.mot = 'Tu me rends 40 €. De 27 à 50, il manque combien ?'; marcheRendre()"); await vue('marche-monnaie'); await ev("MA.etape = 3; MA.mot = ''; marcheRendre()"); await vue('marche-fin');
      await ev('DUEL_COMPTE = 5'); await jeu('duel'); await vue('duel-choix'); await clic('.jeu-zone .jx-large'); await p.waitForTimeout(60); await vue('duel'); await ev('DU = null');
      await jeu('carnet'); await vue('carnet');
      const longues = await ev("Object.keys(HISTOIRES).sort(function(a, b){ return HISTOIRES[b][1].length - HISTOIRES[a][1].length; }).slice(0, 3)");
      for (const id of longues) { await ev(`carnetMem(jxParId('${id}')).ok = 2; carnetLire(jxParId('${id}'), 0)`); await vue('carnet-' + id); await ev(`carnetQuestion(jxParId('${id}'), 1, 0)`); await clic('.jx-reponses button'); await vue('carnet-question-' + id); }
      await ev("carnetSuite(jxParId('cat01'))"); await vue('carnet-suite');
      console.log(pb.length ? '  ✘ ÉCHEC ' : '  ok ', w + '×' + h + ' ' + clan + ' : ' + n + ' écrans'); pb.forEach(x => console.log('      ' + x)); bad += pb.length;
    });
  }
  console.log(bad ? 'ÉCHEC (' + bad + ')' : 'jeux_fit_check OK'); process.exitCode = bad ? 1 : 0;
})();
