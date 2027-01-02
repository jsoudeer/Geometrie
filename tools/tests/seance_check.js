// Séance du jour (seance.js) : démarrage, composition, question ratée reposée 3 ou 4 questions plus loin, bilan, bonus une fois
// par jour, reprise après fermeture ; mémoire des erreurs (demain, puis 3, 7, 15 jours) ; retour des erreurs en Aléatoire.
const { withPage } = require('./lib');
withPage({ page: 'index_test.html', depart: true }, async (page) => {
  let bad = 0; const chk = (ok, msg) => { console.log(ok ? '  ok' : '  ✘ ÉCHEC', msg); if (!ok) bad++; };
  const ev = c => page.evaluate(x => window.__t.__eval(x), c);
  const J = async c => JSON.parse(await ev('JSON.stringify(' + c + ')'));
  const vis = id => page.evaluate(i => !document.getElementById(i).hidden, id);
  // 1. démarrage
  chk(await ev('practiceMode') === 'seance' && await ev('levelMode') === 'auto', 'au démarrage : séance du jour, à mon niveau');
  chk(await page.evaluate(() => document.querySelector('#practice-mode .active').textContent) === 'Séance', 'bouton « Séance » actif');
  chk(await page.evaluate(() => document.getElementById('seance-pill').textContent) === '📅 1 / 10', 'compteur 1 / 10');
  // 2. composition, sur un historique d'enfant réaliste
  await ev(`(function(){ progEvents=[]; var u=levelUnits(); u.slice(0,30).forEach(function(x,i){ for(var k=0;k<6;k++) progEvents.push([Date.now()-86400000*3, DOMAINS[0].id, x.key, x.type||'', 0, (i%3===0 ? k%3===0 : 1) ? 1 : 0]); });
    memo={}; memo[u[31].id]={due:dayNumber()-1,step:0}; memo[u[32].id]={due:dayNumber(),step:1}; memo[u[33].id]={due:dayNumber()+2,step:1}; seanceInfo.focus=[]; seance=null; nextPracticeQuestion(); })()`);
  let p = await J('seance.plan.map(function(x){ return x.id + "~" + x.why; })');
  const count = w => p.filter(x => x.split('~')[1] === w).length;
  chk(p.length === 10 && count('suivi') === 4 && new Set(p.filter(x => /~suivi/.test(x))).size === 2, '10 questions, 2 notions suivies posées 2 fois chacune');
  chk(count('raté') === 2, 'les 2 activités prévues aujourd\'hui par la mémoire, pas celle d\'après-demain');
  chk(count('nouveau') === 1, 'une activité jamais faite');
  chk(/~réussi/.test(p[0]) && /~réussi/.test(p[9]), 'on commence et on finit par une activité réussie');
  chk(p.every((x, i) => i === 0 || x.split('~')[0] !== p[i - 1].split('~')[0]), 'jamais deux fois la même activité de suite');
  const weak = await J('seanceInfo.focus.map(function(f){ var u=levelUnits().filter(function(x){return x.id===f.id;})[0]; return progRate(progUnitEvents(u)); })');
  chk(weak.every(r => r < 0.8), 'notions suivies : parmi les moins réussies (' + weak.map(r => Math.round(r * 100) + ' %').join(', ') + ')');
  const doms = await J('seanceInfo.focus.map(function(f){ return unitDomain(levelUnits().filter(function(x){return x.id===f.id;})[0]); })');
  chk(doms[0] !== doms[1], 'deux thèmes différents : ' + doms.join(', '));
  // 3. ce qui s'affiche est ce qui est prévu ; une ratée revient 3 ou 4 questions plus loin, une seule fois
  const seen = []; let missed = null, back = null;
  for (let i = 0; i < 10; i++) {
    const st = await J('{ i:seance.i, id:seance.plan[seance.i].id, shown:lessonUnitNow(), retry:!!seance.plan[seance.i].retry }');
    if (st.id !== st.shown || st.i !== i) chk(false, 'question ' + i + ' : prévue ' + st.id + ', affichée ' + st.shown);
    seen.push(st.id); if (missed && back === null && st.id === missed.id) back = i - missed.i;
    if (st.retry) await ev('onPracticeAnswered(false); 0');        // la reprise est encore ratée : pas de 3e fois
    else { const ko = i === 0; if (ko) missed = st; await ev(`onPracticeAnswered(${!ko}); 0`); }
    if (i < 9) await ev('nextPracticeQuestion(); 0');
  }
  chk(back === 4 || back === 3, 'la question ratée revient ' + back + ' questions plus loin');
  chk(seen.filter(x => x === missed.id).length === 2, 'une seule reprise, même ratée à nouveau');
  const most = await J(`(function(){ var mx=0, keep=seance; for(var n=0;n<40;n++){ seance=null; seanceBuild(); for(var i=0;i<10;i++){ seance.answered=false; seance.i=i; seanceRecord(false); } var c={}; seance.plan.forEach(function(x){ c[x.id]=(c[x.id]||0)+1; mx=Math.max(mx,c[x.id]); }); if(seance.plan.length!==10) mx=99; } seance=keep; return mx; })()`);
  chk(most <= 2, 'même si tout est raté : jamais plus de 2 fois la même activité, toujours 10 questions');
  await ev(`seance={ plan:seance.plan, i:9, res:[0,1,1,1,0,1,1,1,1,1], answered:true, done:false, retries:1 }; 0`);
  const stars = await ev('stars');
  await ev('nextPracticeQuestion(); 0'); await page.waitForTimeout(100);
  // 4. bilan
  chk(await vis('seance-results') && !(await vis('practice-exercise')), 'bilan affiché à la place de l\'exercice');
  const txt = await page.evaluate(() => document.getElementById('seance-results').innerText);
  chk(/8 bonnes réponses sur 10/.test(txt) && /\+5 ⭐/.test(txt) && /Demain, on reverra/.test(txt), 'bilan : ' + txt.replace(/\s+/g, ' ').slice(0, 150));
  chk(await ev('stars') === stars + 5, 'bonus de 5 ⭐');
  await page.screenshot({ path: '/tmp/geo_tests/seance_bilan.png' });
  await page.click('#stars-btn'); await page.click('#stars-btn'); await page.waitForTimeout(100);
  chk(await vis('seance-results'), 'retour de la boutique : toujours le bilan, pas une nouvelle séance');
  // 5. deuxième séance : pas de bonus
  await page.click('#seance-again');
  chk(!(await vis('seance-results')) && await ev('seance.i') === 0, '« Encore une séance » en relance une');
  for (let i = 0; i < 10; i++) await ev('onPracticeAnswered(true); nextPracticeQuestion(); 0');
  chk(await ev('stars') === stars + 5 && !/⭐/.test(await page.evaluate(() => document.getElementById('seance-score').textContent)), 'deuxième séance du jour : pas de second bonus');
  // 6. démarrage suivant : Aléatoire, la séance du jour est faite
  await page.reload(); await page.waitForFunction(() => window.__t);
  chk(await ev('practiceMode') === 'free', 'séance déjà faite aujourd\'hui : on démarre en Aléatoire');
  // 7. séance interrompue : reprise
  await ev('seanceInfo.doneDay=0; seance=null; seanceSave(); practiceModeButton("seance").click(); for(var i=0;i<3;i++){ onPracticeAnswered(true); nextPracticeQuestion(); } 0');
  const before = await J('seance.plan.map(function(x){return x.id;})');
  await page.reload(); await page.waitForFunction(() => window.__t);
  chk(await ev('practiceMode') === 'seance' && await ev('seance.i') === 3 && JSON.stringify(await J('seance.plan.map(function(x){return x.id;})')) === JSON.stringify(before), 'séance fermée au milieu : elle reprend à la 4e question');
  // 8. passer une question ne la fait pas compter
  const it = await ev('seance.plan[3].id');
  await ev('seanceSkip(); nextPracticeQuestion(); 0');
  chk(await ev('seance.i') === 3 && await ev('seance.plan[3].id') !== it && await ev('seance.plan[9].id') === it, 'question passée : elle revient à la fin, le compteur n\'avance pas');
  // 9. mémoire : demain, puis 3, 7, 15 jours, puis acquise
  const steps = await J(`(function(){ var out=[], id='qcm|tables', realDay=dayNumber(), day=realDay; dayNumber=function(){ return day; };
    currentFamily='qcm'; m4Current={typeId:'tables'}; memo={}; memoRecord(false); out.push(memo[id].due-day);
    memoRecord(true); out.push(memo[id].due-day);                    // réussie le jour même : toujours demain
    for(var k=0;k<4;k++){ day=memo[id].due; memoRecord(true); out.push(memo[id] ? memo[id].due-day : 'acquise'); }
    memoRecord(false); day+=1; memoRecord(true); memoRecord(false); out.push(memo[id].due-day); return out; })()`);
  chk(JSON.stringify(steps) === '[1,1,3,7,15,"acquise",1]', 'mémoire : ' + steps.join(' → '));
  // 10. « Effacer l'historique » efface aussi la mémoire et les notions suivies
  await ev('progEvents=[]; seanceReset(); 0');
  chk(await ev('Object.keys(memo).length') === 0, 'effacer l\'historique vide la mémoire');
  console.log(bad ? 'ÉCHEC' : 'seance_check OK'); process.exitCode = bad ? 1 : 0;
}).then(() => withPage({ page: 'index_test.html' }, async (page) => {
  // Aléatoire : une activité ratée revient vite, une seule fois, sans envahir la partie
  let bad = 0; const chk = (ok, msg) => { console.log(ok ? '  ok' : '  ✘ ÉCHEC', msg); if (!ok) bad++; };
  const r = JSON.parse(await page.evaluate(x => window.__t.__eval(x), `(function(){ practiceMode='free'; appMode='auto'; levelMode='auto'; progEvents=[]; memo={}; retryQueue=[]; freeStreak=0; levelUnits();
    var last={}, pend={}, gaps=[], prio=0, afterMiss=0, N=2000, run=[], prevOk=1;
    for(var i=0;i<N;i++){ nextPracticeQuestion(); var id=lessonUnitNow(), tag=document.getElementById('practice-family-tag').textContent;
      if(/🔁|🌱|✨/.test(tag)){ prio++; run.push(i); if(!prevOk) afterMiss++; }
      if(pend[id]!==undefined){ gaps.push(i-pend[id]); delete pend[id]; }
      var ok=Math.random()<0.7; if(!ok) pend[id]=i; prevOk=ok; onPracticeAnswered(ok); }
    gaps.sort(function(a,b){return a-b;}); var minRun=99; for(var k=1;k<run.length;k++) minRun=Math.min(minRun, run[k]-run[k-1]);
    return JSON.stringify({ med:gaps[Math.floor(gaps.length/2)], vite:gaps.filter(function(g){ return g <= 30; }).length/gaps.length, tot:gaps[0], prio:prio/N, minRun:minRun, afterMiss:afterMiss }); })()`));
  console.log('Aléatoire', JSON.stringify(r));
  chk(r.vite >= 0.48 && r.tot >= 8, 'une activité ratée revient vite (' + Math.round(100 * r.vite) + ' % en 30 questions au plus), mais jamais avant ' + r.tot + ' questions');
  chk(r.prio <= 0.21 && r.minRun >= 5 && r.afterMiss === 0, 'priorités : ' + Math.round(r.prio * 100) + ' % des questions, espacées d\'au moins ' + r.minRun + ', jamais juste après une faute');
  console.log(bad ? 'ÉCHEC' : 'OK'); process.exit(bad || process.exitCode ? 1 : 0);
}));
