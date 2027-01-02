// Les textes de src/contenu/ : bien reliés aux activités, et une erreur d'écriture est signalée avec son fichier et sa ligne.
const fs = require('fs'), path = require('path'), os = require('os'), { spawnSync } = require('child_process');
const { withPage } = require('./lib');
const ROOT = path.resolve(__dirname, '../..');
let bad = 0; const chk = (ok, msg) => { console.log(ok ? '  ok' : '  ✘ ÉCHEC', msg); if (!ok) bad++; };
// Construit le jeu dans un dossier d'essai, après avoir abîmé un fichier.
const copie = fs.mkdtempSync(path.join(os.tmpdir(), 'textes-'));
fs.cpSync(path.join(ROOT, 'src'), path.join(copie, 'src'), { recursive: true }); fs.mkdirSync(path.join(copie, 'tools')); fs.copyFileSync(path.join(ROOT, 'tools/build.py'), path.join(copie, 'tools/build.py'));
const lire = () => spawnSync('python3', ['-c', "import build,re; m=build.M; print(len(build.textes(''.join(build.read(p) for p in m['js'] if p!='@textes'))))"], { cwd: path.join(copie, 'tools'), encoding: 'utf8' });
const essai = (fichier, avant, apres, attendu, quoi) => {
  const f = path.join(copie, 'src/contenu', fichier), s = fs.readFileSync(f, 'utf8'); if (!s.includes(avant)) { chk(false, quoi + ' : « ' + avant + ' » absent de ' + fichier); return; }
  const n = s.slice(0, s.indexOf(avant)).split('\n').length; fs.writeFileSync(f, s.replace(avant, apres)); const r = lire(); fs.writeFileSync(f, s);
  chk(r.status !== 0 && attendu(n).test(r.stderr), quoi + ' → ' + (r.stderr.trim().split('\n')[1] || r.stderr).trim().slice(0, 150));
};
chk(lire().status === 0, 'les textes du jeu sont bien écrits');
const B = '| à couper | à écraser |';
essai('decouverte/ce1.txt', ' # Les incisives coupent', ' Les incisives coupent', n => new RegExp(`decouverte/ce1\\.txt, ligne ${n} : attendu`), 'explication oubliée');
essai('decouverte/ce1.txt', B, '| à couper | à couper |', n => new RegExp(`ligne ${n} : deux réponses identiques`), 'deux fois la même réponse');
essai('decouverte/ce1.txt', '=== dents', '=== dentss', () => /section absente .*decouverte\/ce1\/dents[\s\S]*jamais utilisée : decouverte\/ce1\/dentss/, 'nom de section changé');
essai('decouverte/cp.txt', 'la vache | le veau', 'la vache et le veau', n => new RegExp(`cp\\.txt, ligne ${n} : attendu : « à gauche`), 'paire sans sa barre');
essai('francais/ce1-textes.txt', 'deviner :', 'devine :', n => new RegExp(`ce1-textes\\.txt, ligne ${n} : étiquette inconnue`), 'étiquette inconnue dans un texte');
fs.rmSync(copie, { recursive: true });
withPage({ page: 'index_test.html' }, async page => {
  const T = JSON.parse(await page.evaluate(x => window.__t.__eval(x), `JSON.stringify((function(){ var o = {}; PARCOURS_PRETS.forEach(function(p){ TYPES_PAR_PARCOURS[p].forEach(function(d){ var m = p.split('-'); ((o[m[0]] = o[m[0]] || {})[d.id] = o[m[0]][d.id] || []).push(d.longLabel); }); }); return o; })())`));
  const faux = []; let n = 0, l = 0;
  for (const m of fs.readdirSync(path.join(ROOT, 'src/contenu')).filter(x => !/\./.test(x))) for (const f of fs.readdirSync(path.join(ROOT, 'src/contenu', m))) fs.readFileSync(path.join(ROOT, 'src/contenu', m, f), 'utf8').split('\n').forEach(t => {
    l++; const r = t.match(/^=== ([\w-]+?)(?:-\d)? · (.+)$/); if (!r) return; n++; if (!T[m][r[1]] || !T[m][r[1]].includes(r[2])) faux.push(`${m}/${f} ${r[1]} « ${r[2]} »`); });
  chk(!faux.length && n > 200, `${n} sections portent le nom de leur activité (${l} lignes de texte) ` + faux.slice(0, 8).join(', '));
  // du texte dans le code : ce qui reste doit être une règle, pas une banque
  const longues = []; for (const f of ['decouverte', 'francais-lire-ecrire', 'francais-langue', 'anglais']) fs.readFileSync(path.join(ROOT, 'src/js/contenu', f + '.js'), 'utf8').split('\n').forEach((t, i) => { if (/cBanque\('[^']*', \[|(?:"[^"]* \| [^"]* \| [^"]*",? ?){3}/.test(t)) longues.push(f + ':' + (i + 1)); });
  chk(!longues.length, 'aucune banque de questions restée dans le code ' + longues.join(', '));
  console.log(bad ? `ÉCHEC (${bad})` : 'textes_check OK'); process.exitCode = bad ? 1 : 0;
});
