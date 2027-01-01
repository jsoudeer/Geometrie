// Cohérence d'un écran de question : chaque information une seule fois (question, consigne, figure), la figure sert à répondre,
// la consigne apprend quelque chose sans donner la réponse, et la place va à ce qui compte (ecran.js, ecran.css).
const { withPage } = require('./lib');
let bad = 0; const chk = (ok, msg) => { console.log(ok ? '  ok' : '  ✘ ÉCHEC', msg); if (!ok) bad++; };
const norm = t => String(t).toLowerCase().replace(/[\u00a0\s]+/g, ' ').trim();
const mots = t => norm(t).normalize('NFD').replace(/[\u0300-\u036f]/g, '').match(/[a-z]{4,}|\d+/g) || [];
const montre = (nom, hit, dire) => chk(!hit.length, nom + (hit.length ? ' : ' + hit.length + ' — ' + [...new Set(hit.map(r => r.t))].join(', ') + ' — ' + dire(hit[0]) : ''));

(async () => {
  await withPage({ page: 'index_test.html' }, async page => {
    const ev = c => page.evaluate(x => window.__t.__eval(x), c);
    const L = JSON.parse(await ev(`(function(){ var r=[], svg=document.getElementById('m4Svg');
      QCM_TYPE_DEFS.forEach(function(t){ t.defaultLevels.forEach(function(l){ for(var i=0;i<60;i++){ var q=t.generate(l); svg.innerHTML=''; q.draw();
        var figs = svg.querySelectorAll('*'), txt=[].map.call(svg.querySelectorAll('text'),function(e){return e.textContent;});
        r.push({ t:t.id, l:l, q:q.question, a:q.titre||q.question, titre:q.titre||'', s:q.sub, icon:q.icon||'', vis:q.visuel!==false, n:figs.length, nt:[].filter.call(figs,function(e){return !/^(text|g|defs|title|tspan)$/.test(e.tagName);}).length, txt:txt,
          ko:q.choices.filter(function(c){return !c.ok;}).map(function(c){return c.draw?'':c.label;}), ok:q.choices.filter(function(c){return c.ok;}).map(function(c){return c.draw?'':c.label;})[0]||'' }); } }); }); return JSON.stringify(r); })()`));
    console.log(L.length + ' questions relues');
    montre('la consigne tient en une ligne ou deux courtes (62 caractères)', L.filter(r => r.s.length > 62), r => r.s);
    montre('pas de consigne creuse', L.filter(r => /observe|regarde bien|lis bien|choisis (la|le)|réfléchis|attention|trouve la bonne|compte bien/i.test(r.s)), r => r.s);
    montre('la consigne ne redit pas la question', L.filter(r => { if (r.s.includes('=')) return false; const s = [...new Set(mots(r.s))], q = new Set(mots(r.a)); return s.length > 2 && s.filter(w => q.has(w)).length / s.length >= .6; }), r => r.a + ' | ' + r.s);
    montre('une question abrégée va toujours avec une figure qui montre les nombres', L.filter(r => r.titre && !r.vis), r => r.a);
    const chiffres = t => (t.match(/\d/g) || []).sort().join('');
    montre('… tous les nombres de la question complète sont dans la figure', L.filter(r => { if (!r.titre || r.t === 'milieu') return false; const f = chiffres(r.txt.join('')).split(''); return chiffres(r.q).split('').some(c => { const i = f.indexOf(c); if (i < 0) return true; f.splice(i, 1); return false; }); }), r => r.q + ' | ' + r.txt.join(' '));
    montre('calendrier et durées : la figure montre ce que dit la question, jamais la réponse', L.filter(r => (r.t === 'calendrier' || r.t === 'duree') && r.vis && ((!norm(r.q).includes(norm(r.ok)) && r.txt.some(x => norm(x) === norm(r.ok))) || !r.txt.some(x => x.trim().length > 1 && norm(r.q).includes(norm(x))))), r => r.q + ' | ' + r.txt.join(' ') + ' → ' + r.ok);
    montre('pas de figure vide, ni de « figure » faite seulement de texte', L.filter(r => r.vis && !r.nt && r.txt.every(x => /[a-zà-ÿ0-9]/i.test(x))), r => r.a + ' | ' + r.txt.join(' '));
    montre('pas de figure cachée pour un énoncé seul', L.filter(r => !r.vis && r.n), r => r.a);
    montre('la figure ne recopie pas la question', L.filter(r => { if (r.t === 'barres') return false;   /* chaque barre porte le nom du personnage */ const v = norm(r.txt.join(' ')), q = norm(r.a).split(' '); for (let i = 0; i + 3 <= q.length; i++) { const m = q.slice(i, i + 3).join(' '); if ((q.slice(i, i + 3).every(w => /[a-zà-ÿ]/.test(w)) || /\d.*[+×=−].*\d/.test(m)) && v.includes(m)) return true; } return false; }), r => r.a + ' | ' + r.txt.join(' '));
    montre('pas de calendrier 📅 (il affiche toujours « 17 juillet »)', L.filter(r => /[📅📆🗓]/u.test(r.a + r.icon + r.txt.join(''))), r => r.a);
    // réponse donnée par la consigne : pour une même forme de question, la réponse est toujours écrite dans la consigne
    const g = {}; L.forEach(r => { if (r.s && r.ok) (g[r.t + '§' + r.a.replace(/\d+/g, '#') + '§' + r.s] = g[r.t + '§' + r.a.replace(/\d+/g, '#') + '§' + r.s] || []).push(r); });
    const cite = (s, m) => new RegExp('(^|[^\\p{L}\\d])' + m.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '($|[^\\p{L}\\d])', 'u').test(s.toLowerCase());
    const dans = r => cite(r.s, r.ok) && !r.ko.some(m => m && cite(r.s, m));       // (une légende qui cite toutes les réponses, « g : gramme, kg : … », ne donne rien)
    montre('la consigne ne donne pas la réponse', Object.values(g).filter(x => x.length >= 4 && x.every(dans)).map(x => x[0]), r => r.a + ' | ' + r.s + ' → ' + r.ok);
  });

  for (const [W, H] of [[390, 780], [360, 640], [740, 360]]) await withPage({ page: 'index_test.html', viewport: { width: W, height: H } }, async page => {
    const ev = c => page.evaluate(x => window.__t.__eval(x), c);
    await page.addStyleTag({ content: '*{animation:none!important;transition:none!important}' });
    const T = JSON.parse(await ev(`JSON.stringify(QCM_TYPE_DEFS.map(function(t){return [t.id,t.defaultLevels];}))`)), R = [];
    for (const [id, lv] of T) for (const l of lv) {
      await ev(`globalLevel=${l}; forcedQcmType='${id}'; showFamily('qcm'); generateFamilyQuestion('qcm'); forcedQcmType=null; 0`);
      const mesure = () => page.evaluate(() => {
        const f = document.getElementById('fam-qcm'), bu = f.querySelector('.coach-bubble'), sv = document.getElementById('m4Svg'), bt = [...document.querySelectorAll('#m4-choices .choice-btn')], r = sv.getBoundingClientRect(), t = bu.textContent;
        const box = e => { const c = e.getBBox(), m = e.getScreenCTM(); return [c.width * m.a, c.height * m.d]; }, z = sv.parentElement.getBoundingClientRect(), vis = r.width > 0, b = vis ? box(sv) : [0, 0];
        const read = f.querySelector('.read-btn'), rr = read ? read.getBoundingClientRect() : null, bloc = [...bu.querySelector('.q-bloc').getClientRects()];
        const range = document.createRange(); range.selectNodeContents(bu.querySelector('.q-bloc')); const lignes = [...range.getClientRects()], B = bu.getBoundingClientRect();
        return { t: bu.textContent, vue: f.className.match(/vue-\w+/g), vis, petit: sv.viewBox.baseVal.width <= 120, z: [z.width, z.height], b, sort: lignes.some(x => x.left < B.left - 1 || x.right > B.right + 1 || x.top < B.top - 1 || x.bottom > B.bottom + 1),
          sousBouton: !!rr && lignes.some(x => x.right > rr.left + 2 && x.left < rr.right - 2 && x.bottom > rr.top + 2 && x.top < rr.bottom - 2),
          btn: bt.filter(x => x.scrollWidth > x.clientWidth + 1 || x.scrollHeight > x.clientHeight + 2).map(x => x.textContent || x.getAttribute('aria-label')), dessins: bt.filter(x => x.classList.contains('visual')).map(x => Math.min(...box(x.querySelector('svg')))) , nv: f.querySelectorAll('.choix-dessins, .visual').length, format: window.__t.__eval('m4Current.format') };
      });
      const a = await mesure(); a.id = id + '-' + l; R.push(a);
      if (a.dessins.length) { await page.evaluate(() => [...document.querySelectorAll('#m4-choices .choice-btn')].find(b => !b._ok).click()); a.apres = (await mesure()).dessins; }
    }
    const dit = (nom, h, d) => chk(!h.length, W + '×' + H + ' : ' + nom + (h.length ? ' — ' + h.slice(0, 6).map(r => r.id + ' ' + d(r)).join(' ; ') : ''));
    dit('la mise en page suit le contenu (texte, figure ou dessins à choisir)', R.filter(r => !r.vue || r.vue.length !== 1 || r.vue[0] !== (r.vis ? 'vue-figure' : r.format && !/choisir|ecrire/.test(r.format) ? 'vue-format' : r.dessins.length ? 'vue-choix' : 'vue-texte')), r => r.vue);
    dit('la question reste dans sa bulle', R.filter(r => r.sort), r => r.t);
    dit('le bouton 🔊 ne couvre pas la question', R.filter(r => r.sousBouton), r => r.t);
    dit('les réponses tiennent dans leur bouton', R.filter(r => r.btn.length), r => r.btn.join(', '));
    dit('la figure remplit la place (70 % en largeur ou en hauteur, sauf 2 ou 3 petits objets : zoom limité)', R.filter(r => r.vis && !r.petit && r.b[0] / r.z[0] < .7 && r.b[1] / r.z[1] < .7), r => r.b.map(Math.round) + ' dans ' + r.z.map(Math.round));
    dit('les dessins à choisir restent lisibles (30 px au moins)', R.filter(r => r.dessins.some(x => x < 30)), r => r.dessins.map(Math.round));
    dit('… et ne sont pas écrasés par l\'explication', R.filter(r => (r.apres || []).some(x => x < 22)), r => r.apres.map(Math.round));
  });

  // après la réponse : la phrase du pliage de symétrie est entière dans la figure
  await withPage({ page: 'index_test.html' }, async page => {
    const ev = c => page.evaluate(x => window.__t.__eval(x), c);
    await ev(`globalLevel=2; forcedQcmType='symVrai'; showFamily('qcm'); generateFamilyQuestion('qcm'); forcedQcmType=null; 0`);
    await page.evaluate(() => document.querySelector('#m4-choices .choice-btn').click());
    await page.waitForSelector('#m4Svg .sym-verdict', { timeout: 6000 }).catch(() => {});
    chk(await page.evaluate(() => { const t = document.querySelector('#m4Svg .sym-verdict'), s = document.getElementById('m4Svg'); if (!t) return false; const a = t.getBoundingClientRect(), b = s.getBoundingClientRect(); return a.left >= b.left - 1 && a.right <= b.right + 1 && a.bottom <= b.bottom + 1; }), 'symétrie : le verdict est entier sous la figure');
  });
  console.log(bad ? 'ÉCHEC (' + bad + ')' : 'coherence_check OK'); process.exit(bad ? 1 : 0);
})();
