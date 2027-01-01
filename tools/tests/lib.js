// Petit utilitaire de test : sert /home/claude/geometrie avec le bon charset
// (le fichier index.html est un fragment sans <meta charset>) sur un port libre,
// dans le même processus (les serveurs en arrière-plan ne survivent pas aux appels).
const http = require('http');
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '../..');
// Équipe des tests : fixe (equipe_reference.json), pour que les réglages de l'équipe (src/js/equipe.js) ne cassent pas les
// tests des autres sujets. withPage({ equipe:null }) = la vraie équipe ; withPage({ equipe:{…} }) = une équipe d'essai.
let EQUIPE = JSON.parse(fs.readFileSync(path.join(__dirname, 'equipe_reference.json'), 'utf8'));
const TYPES = { '.html':'text/html; charset=utf-8', '.svg':'image/svg+xml', '.png':'image/png', '.webp':'image/webp', '.jpg':'image/jpeg', '.jpeg':'image/jpeg', '.js':'text/javascript', '.css':'text/css' };

function serve() {
  return new Promise(resolve => {
    const srv = http.createServer((req, res) => {
      let p = decodeURIComponent(req.url.split('?')[0]);
      if (p === '/') p = '/index.html';
      if (p === '/index_test.html') {
        // Copie de test virtuelle (aucun fichier écrit dans le dépôt) : expose quelques fonctions internes.
        let html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
        const hook = "\n  window.__t = { onPracticeAnswered:onPracticeAnswered, completeChallenge:completeChallenge, checkTimedChallenge:checkTimedChallenge, resetProgress:resetProgress, CAT_REWARDS:CAT_REWARDS, BRAIN_REWARDS:BRAIN_REWARDS, CAT_SPRITES:CAT_SPRITES, BRAINROT_SPRITES:BRAINROT_SPRITES, ownedCats:ownedCats, ownedBrain:ownedBrain, setGlobalLevel:setGlobalLevel, startCountdown:startCountdown, endCountdown:endCountdown, getStreak:function(){return freeStreak;}, __eval:function(c){ return eval(c); } };\n  SKIP_COOLDOWN_MS = 0;   // tests : pas d'attente sur « Nouvelle activité » (cooldown_check la remet à 5 s)\n  if(location.search.indexOf('depart') === -1){ practiceModeButton('free').click(); showTab('facile'); }   // tests : Aléatoire en Facile, sauf ?depart (vrai démarrage : séance, à mon niveau)\n";
        if (EQUIPE) { const a = html.indexOf('var EQUIPE = {'), z = html.indexOf('\n  };\n', a); if (a < 0 || z < 0) throw new Error('EQUIPE introuvable'); html = html.slice(0, a) + 'var EQUIPE = ' + JSON.stringify(EQUIPE) + ';\n' + html.slice(z + 6); }
        const i = html.lastIndexOf('\n})();\n</script>');
        html = html.slice(0, i) + hook + html.slice(i);
        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' }); res.end(html); return;
      }
      const f = path.join(ROOT, p);
      if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end('nf'); return; }
      res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' });
      fs.createReadStream(f).pipe(res);
    });
    srv.listen(0, () => resolve({ srv, port: srv.address().port }));
  });
}

async function withPage(opts, fn) {
  if (typeof opts === 'function') { fn = opts; opts = {}; }
  if ('equipe' in opts) EQUIPE = opts.equipe;
  const { srv, port } = await serve();
  const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
  const ctx = await browser.newContext({ viewport: opts.viewport || { width: 390, height: 780 } });
  // Les guides (tutoriels) se lancent tout seuls et voilent l'écran : on les marque « déjà vus »,
  // sauf pour un test de guide (opts.guides === true).
  if (!opts.guides) await ctx.addInitScript(() => { try { if (localStorage.getItem('geo_guides') === null) localStorage.setItem('geo_guides', '{"accueil":1,"boutique":1,"bataille":1,"serie":1}'); } catch (e) {} });
  // Le prénom demandé à la première visite de Mon espace voilerait l'écran : déjà donné, sauf withPage({ profil:null }).
  if (opts.profil !== null) await ctx.addInitScript(() => { try { if (localStorage.getItem('kvb_profils') === null) localStorage.setItem('kvb_profils', '{"actif":1,"suite":2,"liste":[{"id":1,"nom":"Zoé"}]}'); } catch (e) {} });
  if (opts.init) await ctx.addInitScript(opts.init);
  const page = await ctx.newPage();
  const errors = [];
  // La Bataille : ouverte depuis l'écran affiché (dans le jeu, on y va par les Jeux) ; refermée si elle est déjà là.
  page.bataille = async () => { if (await page.$('#tab-battle:not([hidden])')) await page.click('#tab-battle [data-back]'); else await page.evaluate(() => window.__t.__eval("showTab('battle')")); };
  page.on('pageerror', e => { errors.push(e.message); console.log('PAGEERROR:', e.message); });
  await page.goto(`http://localhost:${port}/${opts.page || 'index.html'}${opts.depart ? '?depart' : ''}`);
  await page.waitForTimeout(250);
  const startBtn = await page.$('#splash-start-btn');
  if (startBtn && !opts.splash) { await startBtn.click(); await page.waitForTimeout(250); }
  // l'accueil (classe, matière) : on entre dans les maths du CE1, sauf withPage({ accueil:true })
  if (!opts.splash && !opts.accueil && await page.$('#tab-home:not([hidden])')) { await page.click('.monde:not(.bientot)'); await page.waitForTimeout(150); }
  try { await fn(page, port); } finally {
    await browser.close(); srv.close();
  }
  console.log('PAGE ERRORS:', errors.length);
  return errors;
}
const SHOTS = '/tmp/geo_tests/';
module.exports = { withPage, SHOTS };
