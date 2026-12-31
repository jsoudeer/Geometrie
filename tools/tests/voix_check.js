// Lecture à voix haute (voix.js) : bouton 🔊 sur chaque écran, écriture mathématique dite en mots, correction lue après la réponse,
// arrêt au 2e toucher et à la question suivante, leçon, lecture automatique, absence de voix française.
const { withPage } = require('./lib');
const stub = `(function(){ window.__dit=[]; window.__stop=0; window.__voices=[{lang:'en-US',name:'E',localService:true},{lang:'fr-CA',name:'Q',localService:true},{lang:'fr-FR',name:'Google',localService:false},{lang:'fr-FR',name:'F',localService:true}];
  window.SpeechSynthesisUtterance=function(t){ this.text=t; };
  Object.defineProperty(window,'speechSynthesis',{configurable:true,value:{ getVoices:function(){ return window.__voices; }, speak:function(u){ window.__dit.push(u); }, cancel:function(){ window.__stop++; } }}); })()`;
withPage({ page: 'index_test.html', init: stub }, async (page) => {
  let bad = 0; const chk = (ok, msg) => { console.log(ok ? '  ok' : '  ✘ ÉCHEC', msg); if (!ok) bad++; };
  const ev = c => page.evaluate(x => window.__t.__eval(x), c);
  const last = () => page.evaluate(() => (window.__dit[window.__dit.length - 1] || {}).text);
  const T = { '7 × 8 = ?': '7 fois 8 égale combien', '12 - 5 = 7': '12 moins 5 égale 7', '3 + ? = 10': '3 plus combien égale 10', '2 kg = ? g': '2 kilogrammes égale combien grammes', '1\u00a0000 g': '1000 grammes', '1 cm': '1 centimètre',
    '3 h 15': '3 heures 15', '1 h 30': '1 heure 30', '15 min': '15 minutes', '2 € 50 c': '2 euros 50 centimes', '14€': '14 euros', '3/4': 'trois quarts', '5/8': '5 sur 8', '<': 'plus petit que', 'kg': 'kilogramme', 'g': 'gramme',
    '🐱 chat': 'chat', '➡️ ⬆️': 'à droite, en haut,', '42 > 38': '42 plus grand que 38', 'demi-heure': 'demi-heure', 'Le « ? » est là': 'Le point d\'interrogation est là' };
  for (const k in T) { const v = await ev(`voixTexte(${JSON.stringify(k)})`); chk(v === T[k], '« ' + k + ' » → « ' + v + ' »' + (v === T[k] ? '' : ' (attendu : ' + T[k] + ')')); }
  chk(await ev(`voixTexte(insecables('2 € 50 c et 7 h 45 !')) === voixTexte('2 € 50 c et 7 h 45 !')`), 'les espaces insécables ne changent rien à la lecture');
  // un bouton par écran
  const fams = JSON.parse(await ev('JSON.stringify(FAMILIES.map(function(f){ return f.key; }))'));
  chk(await page.evaluate(f => f.every(k => document.querySelectorAll('#fam-' + k + ' .coach-row .read-btn').length === 1), fams), fams.length + ' écrans : un bouton 🔊 chacun');
  // question + réponses
  await ev(`forcedQcmType='vie'; globalLevel=1; generateFamilyQuestion('qcm'); forcedQcmType=null; 0`);
  await page.click('#fam-qcm .read-btn');
  const q = await page.evaluate(() => document.getElementById('m4-question').textContent);
  chk((await last()).startsWith(await ev(`voixTexte(${JSON.stringify(q)})`)) && /Réponses : .*, ou /.test(await last()), 'lit la question et les réponses : ' + (await last()).slice(0, 140));
  const u = await page.evaluate(() => { const x = window.__dit[window.__dit.length - 1]; return [x.lang, x.voice && x.voice.name]; });
  chk(u[0] === 'fr-FR' && u[1] === 'F', 'voix française de l\'appareil choisie');
  chk(await page.evaluate(() => document.querySelector('#fam-qcm .read-btn').classList.contains('voix-on')), 'bouton allumé pendant la lecture');
  const n = await page.evaluate(() => window.__dit.length); await page.click('#fam-qcm .read-btn');
  chk(await page.evaluate(() => window.__dit.length) === n && !(await page.evaluate(() => document.querySelector('.voix-on'))), 'toucher à nouveau : arrêt');
  // après la réponse : la correction
  await page.evaluate(() => [...document.querySelectorAll('#m4-choices .choice-btn')].find(b => !b._ok).click());
  await page.click('#fam-qcm .read-btn');
  chk(/Ce n'est pas ça/.test(await last()) && !/Touche ici/.test(await last()), 'après la réponse : lit la correction (« ' + (await last()).slice(0, 80) + ' »)');
  chk(await ev('m4Flow.closed') === true, 'écouter ne passe pas à la question suivante');
  const s = await page.evaluate(() => window.__stop); await ev('nextPracticeQuestion(); 0');
  chk(await page.evaluate(() => window.__stop) > s, 'question suivante : la lecture s\'arrête');
  // aucune question ne donne un texte vide ou plein de signes
  const odd = JSON.parse(await ev(`(function(){ var bad=[]; for(var l=0;l<3;l++){ globalLevel=l; M4_LEVELS[l].types.forEach(function(t){ for(var i=0;i<4;i++){ forcedQcmType=t; generateFamilyQuestion('qcm'); var v=voixQuestion(); if(v.length<8 || /[×÷=<>€\\u{1F000}-\\u{1FAFF}●]/u.test(v)) bad.push(t+' : '+v.slice(0,90)); } }); } forcedQcmType=null; return JSON.stringify(bad.slice(0,6)); })()`));
  chk(odd.length === 0, 'tous les types de Quizz : texte lisible à voix haute ' + odd.join(' | '));
  // leçon
  await ev(`forcedQcmType='tables'; globalLevel=1; generateFamilyQuestion('qcm'); forcedQcmType=null; updateLessonButtons(); openLesson(); 0`);
  await page.click('#info-body .read-btn');
  chk(/3 fois 5/.test(await last()), 'la leçon se lit aussi'); await page.keyboard.press('Escape');
  // automatique
  const a = await page.evaluate(() => window.__dit.length); await ev('nextPracticeQuestion(); 0');
  chk(await page.evaluate(() => window.__dit.length) === a, 'par défaut : rien n\'est lu tout seul');
  await page.click('#settings-btn'); await page.evaluate(() => document.querySelectorAll('#voix-row .level-btn')[1].click()); await page.click('#settings-close');
  await ev('nextPracticeQuestion(); 0');
  chk(await page.evaluate(() => window.__dit.length) === a + 1 && await page.evaluate(() => localStorage.getItem('geo_voix')) === 'auto', 'réglage Automatique : la question est lue, choix mémorisé');
  // pas de voix française
  await page.evaluate(() => { window.__voices = [{ lang: 'en-US', name: 'E', localService: true }]; }); await ev('voixStop(); 0'); const b = await page.evaluate(() => window.__dit.length);
  await page.evaluate(k => document.querySelector('#fam-' + k + ' .read-btn').click(), await ev('currentFamily'));
  chk(await page.evaluate(() => window.__dit.length) === b && /Pas de voix française/.test(await page.evaluate(() => [...document.querySelectorAll('.auto-advance-toast')].map(t => t.textContent).join())), 'sans voix française : un message, pas de lecture en anglais');
  await page.screenshot({ path: '/tmp/geo_tests/voix.png' });
  console.log(bad ? 'ÉCHEC' : 'voix_check OK'); process.exit(bad ? 1 : 0);
});
