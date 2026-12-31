// La mascotte a sa place en bas à droite de la question : entière, jamais recouverte, et elle ne recouvre rien,
// avant la réponse comme après, pour chaque activité et sur plusieurs téléphones.
const { withPage, SHOTS } = require('./lib');
let bad = 0; const chk = (ok, msg) => { console.log(ok ? '  ok' : '  ✘ ÉCHEC', msg); if (!ok) bad++; };
const TAILLES = [[393, 780], [360, 640], [360, 740], [430, 932], [1280, 800]];

(async () => {
  for (const [W, H] of TAILLES) await withPage({ page: 'index_test.html', viewport: { width: W, height: H } }, async page => {
    const ev = c => page.evaluate(x => window.__t.__eval(x), c);
    await page.addStyleTag({ content: '*{animation:none!important;transition:none!important}' });
    await ev(`unlockAllSprites(); mascotIds.cats='cat01'; renderMascotDock(); 0`);
    const fams = JSON.parse(await ev(`JSON.stringify(FAMILIES.map(function(f){ return [f.key, f.levels ? f.levels[0] : 1]; }))`));
    const types = JSON.parse(await ev(`JSON.stringify(QCM_TYPE_DEFS.map(function(t){ return [t.id, t.defaultLevels[t.defaultLevels.length-1]]; }))`));
    const jobs = fams.filter(f => f[0] !== 'qcm').map(([k, l]) => ({ k, l, t: null })).concat(types.map(([t, l]) => ({ k: 'qcm', l, t })));
    const defauts = [], petites = [], lignes = [];
    const mesure = k => page.evaluate(k => {
      const d = document.getElementById('mascot-dock'), f = document.getElementById('fam-' + k), r = d.getBoundingClientRect();
      const autres = [...f.querySelectorAll('button, .feedback.show, .coach-bubble, p.muted, .shape-wrap, .stage, .deform-wrap, .ruler-wrap')].filter(e => { const b = e.getBoundingClientRect(); return b.width && b.height; });
      const touche = autres.filter(e => { const b = e.getBoundingClientRect(); return b.left < r.right - 1 && b.right > r.left + 1 && b.top < r.bottom - 1 && b.bottom > r.top + 1; }).map(e => e.id || e.className);
      const rang = [...f.querySelectorAll('.btn-row .btn')].filter(e => e.offsetParent).slice(0, 2).map(e => { const b = e.getBoundingClientRect(); return b.top + b.height / 2; });
      return { w: r.width, dedans: f.contains(d) && r.left >= 0 && r.right <= innerWidth && r.top >= 0 && r.bottom <= innerHeight + 1, touche, ligne: rang.length < 2 || Math.abs(rang[0] - rang[1]) < 4 };
    }, k);
    for (const j of jobs) {
      await ev(`globalLevel=${j.l}; ${j.t ? `forcedQcmType='${j.t}';` : ''} showFamily('${j.k}'); generateFamilyQuestion('${j.k}'); forcedQcmType=null; 0`);
      // le libellé le plus long : pendant le compte à rebours de « Nouvelle activité »
      await page.evaluate(k => { const b = document.querySelector('#fam-' + k + ' .btn-row .btn'); if (b) b.textContent = 'Nouvelle activité (5 s)'; }, j.k);
      const nom = j.t || j.k, a = await mesure(j.k);
      await page.evaluate(k => { const f = document.getElementById('fam-' + k), c = [...f.querySelectorAll('.choice-btn, .qcm-choices button, .choices button')], b = c.find(x => x._ok === false) || c[0] || f.querySelector('[id$="-check"]'); b.click(); }, j.k);
      const b = await mesure(j.k);
      [[a, 'question'], [b, 'retour']].forEach(([m, quand]) => { if (!m.dedans || m.touche.length) defauts.push(nom + ' (' + quand + ') ' + (m.dedans ? 'touche ' + m.touche.join(', ') : 'hors écran')); if (m.w < 56) petites.push(nom + ' ' + Math.round(m.w)); });
      if (!a.ligne) lignes.push(nom);
    }
    const T = W + '×' + H + ' : ';
    chk(!defauts.length, T + 'mascotte entière, sans rien recouvrir ni être recouverte (' + jobs.length + ' activités, question et retour) ' + defauts.slice(0, 6).join(' ; '));
    chk(!petites.length, T + 'elle fait au moins 56 px ' + petites.slice(0, 4).join(' ; '));
    chk(!lignes.length, T + '« Nouvelle activité (5 s) » et « ? » restent sur une ligne ' + lignes.slice(0, 6).join(' ; '));
    // écrans de choix (chrono, manuel) : à la fin de la carte, sous le dernier bouton
    const choix = () => page.evaluate(() => { const d = document.getElementById('mascot-dock').getBoundingClientRect(), c = document.querySelector('#tab-practice > .card'); return d.width >= 56 && d.top >= Math.max(...[...c.querySelectorAll('button')].filter(b => b.offsetParent).map(b => b.getBoundingClientRect().bottom)) - 1; });
    await ev(`practiceModeButton('countdown').click(); 0`); await page.waitForTimeout(50); const c1 = await choix();
    await page.evaluate(() => { document.getElementById('menu-btn').click(); document.querySelector('.tab-btn[data-tab="manuel"]').click(); }); await page.waitForTimeout(50); const c2 = await choix();
    chk(c1 && c2, T + 'réglage du chrono et mode Manuel : sous les boutons, entière');
    await ev(`practiceModeButton('free').click(); 0`);
    if (W === 393) {
      await ev(`forcedQcmType='centimes'; showFamily('qcm'); generateFamilyQuestion('qcm'); forcedQcmType=null; 0`); await page.screenshot({ path: SHOTS + 'mascotte.png' });
      await page.click('#stars-btn'); chk(await page.evaluate(() => !document.getElementById('mascot-dock').offsetParent), 'Boutique : la mascotte de la question ne la suit pas');
    }
  });
  console.log(bad ? 'ÉCHEC (' + bad + ')' : 'mascotte_check OK'); process.exit(bad ? 1 : 0);
})();
