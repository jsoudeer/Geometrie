// Les icônes du jeu (docs/icons), tirées de src/logo.svg. À relancer si le dessin change, puis python3 tools/build.py
// Usage (Playwright, comme les tests) : cd tools/tests && node ../icones.js
const fs = require('fs'), path = require('path'); const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..'), svg = fs.readFileSync(path.join(ROOT, 'src/logo.svg'), 'utf8');
// nom, taille, coins arrondis (en part du côté ; 0 : le téléphone les coupe lui-même), largeur du dessin
const L = [['icon-192.png', 192, .23, .88], ['icon-512.png', 512, .23, .88], ['maskable-512.png', 512, 0, .68], ['apple-touch-icon.png', 180, 0, .84]];
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
  for (const [nom, t, coin, l] of L) {
    const p = await b.newPage({ viewport: { width: t, height: t } });
    await p.setContent(`<style>body{margin:0;background:transparent}div{width:${t}px;height:${t}px;border-radius:${t * coin}px;background:linear-gradient(160deg,#C3ABFF,#7C5CFF);display:flex;align-items:center;justify-content:center}svg{width:${t * l}px}</style><div>${svg}</div>`);
    await p.screenshot({ path: path.join(ROOT, 'docs/icons', nom), omitBackground: true }); await p.close();
  }
  await b.close(); console.log(L.length + ' icônes écrites.');
})();
