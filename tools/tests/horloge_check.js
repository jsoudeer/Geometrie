// Horloges : les chiffres de 1 à 12 sont écrits en Facile et en Moyen (lire, régler, choisir), pas en Difficile ;
// chaque chiffre est à sa place, et aucune aiguille ne le recouvre.
const { withPage, SHOTS } = require('./lib');
let bad = 0; const chk = (ok, msg) => { console.log(ok ? '  ok' : '  ✘ ÉCHEC', msg); if (!ok) bad++; };
withPage({ page: 'index_test.html', viewport: { width: 390, height: 780 } }, async page => {
  const ev = c => page.evaluate(x => window.__t.__eval(x), c);
  await page.addStyleTag({ content: '*{animation:none!important;transition:none!important}' });
  const lire = sel => page.evaluate(sel => [...document.querySelectorAll(sel)].map(svg => {
    const n = [...svg.querySelectorAll('.clock-num')], L = [...svg.querySelectorAll('line')].filter(l => l.getAttribute('stroke-linecap') === 'round');
    const place = n.every(t => { const i = +t.textContent, b = t.getBBox(), a = (i * 30 - 90) * Math.PI / 180; return Math.hypot(b.x + b.width / 2 - 100 - 66 * Math.cos(a), b.y + b.height / 2 - 100 - 66 * Math.sin(a)) < 3; });
    return { n: n.map(t => +t.textContent).sort((a, b) => a - b).join(), place, aig: L.length, px: svg.getBoundingClientRect().width };
  }), sel);
  for (const [nom, prep, sel] of [
    ['Lire l\'heure', l => `showFamily('clock-lire'); generateFamilyQuestion('clock-lire')`, '#m5Svg'],
    ['Lire l\'heure (quiz)', l => `forcedQcmType='heure'; showFamily('qcm'); generateFamilyQuestion('qcm'); forcedQcmType=null`, '#m4Svg'],
    ['Régler l\'heure', l => `showFamily('clock-regler'); generateFamilyQuestion('clock-regler')`, '#m5ClockSvg'],
    ['Choisir l\'horloge', l => `forcedQcmType='horlogeChoix'; showFamily('qcm'); generateFamilyQuestion('qcm'); forcedQcmType=null`, '#m4-choices svg']]) {
    for (const l of [0, 1, 2]) {
      const vus = [];
      for (let i = 0; i < 12; i++) { await ev(`globalLevel=${l}; ${prep(l)}; 0`); vus.push(...await lire(sel)); }
      const veut = l < 2 ? '1,2,3,4,5,6,7,8,9,10,11,12' : '';
      chk(vus.length && vus.every(v => v.n === veut && v.aig === 2), nom + ', ' + ['Facile', 'Moyen', 'Difficile'][l] + ' : ' + (l < 2 ? 'les 12 chiffres' : 'aucun chiffre') + ' (' + vus.length + ' cadrans)');
      if (l < 2) chk(vus.every(v => v.place), nom + ', ' + ['Facile', 'Moyen'][l] + ' : chiffres bien placés');
      await page.screenshot({ path: SHOTS + 'horloge_' + sel.slice(1, 5) + '_' + l + '.png' });
    }
  }
  // les 12 positions, une par une : la pointe des aiguilles reste à distance de l'encre des chiffres (« 10 » est le plus large)
  await ev("globalLevel=0; showFamily('clock-lire'); generateFamilyQuestion('clock-lire'); 0");
  const pire = await ev(`(function(){ var svg = document.getElementById('m5Svg'), min = 99;
    [[CLOCK_H, 2.5], [CLOCK_M, 1.5]].forEach(function(a){ for(var i = 1; i <= 12; i++){
      svg.innerHTML = ''; drawClockFace(svg, angleToXY(i*30-90, CLOCK_H), angleToXY(i*30-90, CLOCK_M), true);
      var p = angleToXY(i*30-90, a[0] + a[1]), t = [...svg.querySelectorAll('.clock-num')].find(function(x){ return +x.textContent === i; });
      var b = t.getBBox(), bas = +t.getAttribute('y'), haut = bas - 15.5*0.72;
      min = Math.min(min, Math.hypot(Math.max(b.x-p[0], 0, p[0]-b.x-b.width), Math.max(haut-p[1], 0, p[1]-bas))); } });
    return min; })()`);
  chk(pire >= 2, 'aucune aiguille ne touche un chiffre, aux 12 positions (au plus près : ' + pire.toFixed(1) + ')');
  console.log(bad ? 'ÉCHEC (' + bad + ')' : 'horloge OK'); process.exitCode = bad ? 1 : 0;
});
