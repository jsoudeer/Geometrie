// La variété (variete.js) : assez de matière dans chaque activité, et un jeu qui
// se souvient, d'un jour à l'autre, de ce qui a déjà été posé. Hasard fixé : le résultat est le même à chaque fois.
const { withPage } = require('./lib');
let bad = 0; const chk = (ok, msg) => { console.log(ok ? '  ok' : '  ✘ ÉCHEC', msg); if (!ok) bad++; };
const graine = g => `try{ var __s=${g}+(+localStorage.getItem('zz')||0)*101; localStorage.setItem('zz',(+localStorage.getItem('zz')||0)+1); Math.random=function(){ __s=__s*16807%2147483647; return __s/2147483647; }; }catch(e){}`;
const MATIERES = ['maths', 'francais', 'decouverte', 'anglais'], CLASSES = ['cp', 'ce1', 'ce2', 'cm1', 'cm2'];
// Douze ouvertures du jeu, dix questions à chaque fois (trois bonnes réponses sur quatre).
async function douzeJours(mode, g) {
  let acts = [], quest = [], prio = [], vus = 0;
  await withPage({ page: 'index_test.html', parcours: 'decouverte-ce1', init: `try{ if(!localStorage.getItem('geo_parcours')) localStorage.setItem('geo_parcours','decouverte-ce1'); }catch(e){} ` + graine(g) }, async page => {
    const ev = c => page.evaluate(x => window.__t.__eval(x), c);
    for (let s = 0; s < 12; s++) {
      if (s) { await page.reload(); await page.waitForFunction(() => window.__t); }
      JSON.parse(await ev(`(function(){ practiceMode='${mode}'; appMode='auto'; levelMode='auto'; seance=null; seanceInfo.doneDay=0; var o=[];
        for(var i=0;i<10;i++){ nextPracticeQuestion(); o.push([currentFamily==='qcm'?m4Current.typeId:currentFamily, familyDef(currentFamily).signature(), /🔁|🌱|✨|🎯/.test(document.getElementById('practice-family-tag').textContent)]); onPracticeAnswered(rnd()<.75); }
        progSave(); return JSON.stringify(o); })()`)).forEach(x => { acts.push(x[0]); quest.push(x[1]); prio.push(x[2]); });
      vus = await ev(`JSON.parse(stockLire('geo_vus')).length`);
    }
    const sujets = JSON.parse(await ev('JSON.stringify(SUJETS)')), n = {}; acts.forEach(a => n[a] = (n[a] || 0) + 1);
    const total = await ev('levelUnits().length'), max = Object.entries(n).sort((a, b) => b[1] - a[1])[0], rep = quest.length - new Set(quest).size;
    let pres = 0; for (let i = 1; i < acts.length; i++) for (let k = Math.max(0, i - 3); k < i; k++) if (!prio[i] && (sujets[acts[i]] || acts[i]) === (sujets[acts[k]] || acts[k])) pres++;
    chk(Object.keys(n).length >= total * 0.9, `${mode}, 120 questions en 12 fois : ${Object.keys(n).length} activités vues sur ${total}`);
    chk(max[1] <= (mode === 'free' ? 6 : 10), `la plus vue (${max[0]}) : ${max[1]} fois`);
    chk(rep <= 3, `questions posées deux fois : ${rep}`);
    chk(mode !== 'free' || pres === 0, `deux activités du même sujet à moins de trois questions : ${pres}`);
    chk(vus > 100 && vus <= 600, `mémoire des contenus : ${vus} lignes`);
  });
}
(async () => {
  let ids = [], sujets = null, peu = [], nb = 0;
  for (const c of CLASSES) for (const m of MATIERES) await withPage({ page: 'index_test.html', init: `try{ localStorage.setItem('geo_parcours','${m}-${c}'); }catch(e){} ` + graine(11) }, async page => {
    const r = JSON.parse(await page.evaluate(x => window.__t.__eval(x), `(function(){ var o = { ids:FAMILIES.map(function(f){ return f.key; }).concat(QCM_TYPE_DEFS.map(function(d){ return d.id; })), sujets:SUJETS, l:[] };
      QCM_TYPE_DEFS.forEach(function(d){ if(!d.contenu) return; d.defaultLevels.forEach(function(lv){
        var vus = {}, n = 0, N = 24;
        for(var i=0;i<N;i++){ var q = d.generate(lv).contenu, e = (q.etiquettes || []).concat(q.gauche || []).map(String), s = JSON.stringify([q.question, q.texte, q.figure, q.entendu, q.ecoute, q.reponse, e.slice().sort()]);
          if(!e.length) e = [s]; n += e.length; e.forEach(function(x){ vus[x] = 1; }); }
        o.l.push([d.id, lv, Object.keys(vus).length / (n/N)]); }); });
      return JSON.stringify(o); })()`));
    ids = ids.concat(r.ids); sujets = r.sujets; nb += r.l.length;
    r.l.forEach(([id, lv, n]) => { if (n < 3) peu.push(`${m}-${c} ${id} niveau ${lv} : ${n.toFixed(1)}`); });
  });
  const inconnus = Object.keys(sujets).filter(id => !ids.includes(id));
  chk(!inconnus.length, 'chaque activité nommée dans SUJETS existe ' + inconnus.join(', '));
  chk(peu.length <= 20, `sur ${nb} activités × niveaux, moins de trois questions sans rien revoir : ${peu.length} (jours, couleurs… : des listes courtes par nature) ` + peu.join(' ; '));
  for (const g of [7, 21]) { await douzeJours('free', g); await douzeJours('seance', g); }
  console.log(bad ? `ÉCHEC (${bad})` : 'variete_check OK'); process.exitCode = bad ? 1 : 0;
})();
