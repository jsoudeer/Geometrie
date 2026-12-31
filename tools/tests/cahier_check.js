// Activités du programme du cahier CE1 (fiches-cahier.js) : schéma en barres, masses, contenances, situer un objet,
// euros et centimes, tableau de multiplication, maisons des nombres, tableau des nombres, multiplier par 10,
// dizaines en tout, le cercle, compléter une figure (+ table de 6 et doubles des centaines en Difficile).
// Pour chaque type × niveau proposé, 60 tirages : textes propres, une seule bonne réponse, réponses distinctes,
// la bonne réponse est juste (recalculée ici quand c'est possible) ; captures de chaque type.
const { withPage } = require('./lib');
const TYPES = ['barres','masses','contenances','situer','centimes','tableMul','maisons','tableau100','fois10','dizainesTout','cercle','completerForme'];
withPage({ page: 'index_test.html' }, async (page) => {
  let bad = 0; const chk = (ok, msg) => { if (!ok) { console.log('  ✘ ÉCHEC', msg); bad++; } };
  const ev = c => page.evaluate(x => window.__t.__eval(x), c);
  for (const t of TYPES) {
    const r = JSON.parse(await ev(`(function(){ var out=[], def=quizTypeById('${t}'); if(!def) return JSON.stringify({missing:true});
      for(var lv=0; lv<3; lv++){ if(M4_LEVELS[lv].types.indexOf('${t}')===-1 && def.defaultLevels.indexOf(lv)===-1) continue;
        for(var i=0;i<60;i++){ var q=def.generate(lv); var svg=document.getElementById('m4Svg'); svg.innerHTML=''; q.draw();
          out.push({ vis:q.visuel!==false, lv:lv, q:q.question, sub:q.sub, ex:q.explain, ch:q.choices.map(function(c){ return c.label; }), ok:q.choices.filter(function(c){ return c.ok; }).length,
            svg:svg.innerHTML.length, txt:svg.textContent }); } }
      return JSON.stringify({ items:out, domain:def.domain }); })()`));
    if (r.missing) { chk(false, t + ' : type absent'); continue; }
    const forms = new Set();
    r.items.forEach(it => {
      const all = [it.q, it.sub, it.ex, it.txt].concat(it.ch).join(' | ');
      chk(!/undefined|NaN|null|\[object|\{|\}/.test(all), t + ' niveau ' + it.lv + ' : texte cassé — ' + all.slice(0, 200));
      chk(it.ok === 1, t + ' : une seule bonne réponse — ' + it.q + ' ' + it.ch.join(','));
      chk(new Set(it.ch).size === it.ch.length, t + ' : réponses en double — ' + it.q + ' ' + it.ch.join(','));
      chk(it.ch.length >= 2, t + ' : au moins 2 réponses');
      chk(it.vis ? it.svg > 50 : it.svg === 0, t + ' : une figure annoncée est dessinée, un énoncé seul n\'en a pas');
      forms.add(it.q.replace(/\d+/g, '#').slice(0, 30));
    });
    console.log(t, '(' + r.domain + ') :', r.items.length, 'questions,', forms.size, 'tournures');
  }
  // justesse : on recalcule la réponse à partir des données tirées
  const just = JSON.parse(await ev(`(function(){ var errs=[];
    for(var i=0;i<200;i++){
      var p=TEMPLATE_FNS.tabmul(i%3); if(p.rows[p.qr]*p.cols[p.qc]!==p.ans) errs.push('tabmul');
      var t=TEMPLATE_FNS.tab100(i%3); var cells=t.cells, n=t.n; for(var a=0;a<3;a++) for(var b=0;b<3;b++){ if(cells[a][b]==='?' && n+(a-1)*10+(b-1)!==t.ans) errs.push('tab100'); if(cells[a][b] && cells[a][b]!=='?' && +cells[a][b]!==n+(a-1)*10+(b-1)) errs.push('tab100 voisin'); }
      var c=TEMPLATE_FNS.completer(i%3), g=c.given, D=c.cands.filter(function(q){ return q[2]===c.ans; })[0];
      if(D[0]!==g[0][0]+g[2][0]-g[1][0] || D[1]!==g[0][1]+g[2][1]-g[1][1]) errs.push('completer');   // parallélogramme : D = A + C - B
      var s=TEMPLATE_FNS.situer(i%3); if(s.wrong.indexOf(s.ans)!==-1) errs.push('situer');
      var b=TEMPLATE_FNS.balance(i%3); if(!b.tot) errs.push('balance');
      var pc=TEMPLATE_FNS.pieces(i%3); if(pc.items.reduce(function(x,y){return x+y;},0)!==pc.tot || pc.good!==euroTxt(pc.tot)) errs.push('pieces');
      var bo=TEMPLATE_FNS.bouteilles(i%3); if(bo.tot%1) errs.push('bouteilles entier');
    }
    return JSON.stringify(errs.slice(0,10)); })()`));
  chk(just.length === 0, 'réponses recalculées justes : ' + just.join(', '));
  // table de 6 et doubles des centaines en Difficile
  const d = JSON.parse(await ev(`(function(){ var six=0, cent=0; for(var i=0;i<400;i++){ var q=quizTypeById('tables').generate(2); if(/\\b6 ×|× 6\\b/.test(q.question)) six++;
    var m=quizTypeById('doubleMoitie').generate(2); if(/[1-9]00\\b/.test(m.question)) cent++; } return JSON.stringify({six:six, cent:cent}); })()`));
  chk(d.six > 10, 'Difficile : la table de 6 sort (' + d.six + '/400)');
  chk(d.cent > 20, 'Difficile : doubles et moitiés des centaines (' + d.cent + '/400)');
  // captures
  for (const t of TYPES) {
    await ev(`globalLevel=${t === 'tableMul' ? 1 : 2}; forcedQcmType='${t}'; generateFamilyQuestion('qcm'); forcedQcmType=null; 0`);
    await page.waitForTimeout(900); await page.screenshot({ path: '/tmp/geo_tests/cahier_' + t + '.png' });
  }
  console.log(bad ? 'ÉCHEC' : 'cahier_check OK'); process.exit(bad ? 1 : 0);
});
