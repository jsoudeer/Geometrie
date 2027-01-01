// Écouter (voix.js, formats.js) : ce qui doit être entendu passe par la piste enregistrée si elle existe, sinon par la voix de
// l'appareil dans la bonne langue, sinon s'écrit à l'écran. Lecture automatique au CP. Application Android : la voix du téléphone.
const { withPage, SHOTS } = require('./lib');
const stub = (voix, plus) => `(function(){ window.__dit=[]; window.__pistes=[]; window.__voix=${JSON.stringify(voix)};
  window.SpeechSynthesisUtterance=function(t){ this.text=t; };
  Object.defineProperty(window,'speechSynthesis',{configurable:true,value:{ getVoices:function(){ return window.__voix.map(function(l){ return { lang:l, name:l, localService:true }; }); }, speak:function(u){ window.__dit.push(u); }, cancel:function(){} }});
  window.Audio=function(src){ this.src=src; var a=this; this.play=function(){ window.__pistes.push(a); return Promise.resolve(); }; this.pause=function(){ a.arret=1; }; };
  ${plus || ''} })()`;
let bad = 0; const chk = (ok, m) => { console.log(ok ? '  ok' : '  ✘ ÉCHEC', m); if (!ok) bad++; };
const avec = (parcours, voix, fn, plus) => withPage({ page: 'index_test.html', depart: true, accueil: true, init: stub(voix, plus) + `;try{ if(!localStorage.getItem('geo_parcours')){ localStorage.setItem('geo_parcours','${parcours}'); localStorage.setItem('geo_classe','${parcours.split('-')[1]}'); } }catch(e){}` }, async page => {
  const ev = c => page.evaluate(x => window.__t.__eval(x), c);
  await ev("showTab('auto'); practiceMode = 'free'; 0");
  const poser = async (t, lv) => { await page.evaluate(() => { window.__dit = []; window.__pistes = []; window.__tts = []; }); await ev(`globalLevel = ${lv || 0}; forcedQcmType = '${t}'; lastFamily = null; showFamily('qcm'); generateFamilyQuestion('qcm'); forcedQcmType = null; voixNouvelleQuestion(); 0`); };
  const dit = () => page.evaluate(() => window.__dit.map(u => [u.text, u.lang, u.voice && u.voice.name])), fini = () => page.evaluate(() => { const u = window.__dit[window.__dit.length - 1]; u.onend(); });
  await fn({ page, ev, poser, dit, fini, c: async () => JSON.parse(await ev('JSON.stringify(m4Current.contenu)')) });
}).then(e => { if (e.length) { chk(false, 'erreurs : ' + e.slice(0, 2)); } });
(async () => {
  console.log('— Anglais du CP, voix de l\'appareil');
  await avec('anglais-cp', ['fr-FR', 'en-US', 'en-GB'], async ({ page, ev, poser, dit, fini, c }) => {
    chk(await ev('voixAuto') === true, 'au CP, la lecture est automatique d\'origine');
    await poser('ecouteTouche'); let q = await c(), d = await dit();
    chk(d.length === 1 && d[0][1] === 'fr-FR' && /Écoute/.test(d[0][0]), 'd\'abord la consigne, en français');
    await fini(); d = await dit();
    chk(d.length === 2 && d[1].join() === [q.entendu, 'en-GB', 'en-GB'].join(), 'puis le mot, avec la voix britannique : ' + d[1]);
    chk(!new RegExp(q.entendu).test(await page.textContent('#fam-qcm')), 'le mot n\'est pas écrit : il faut l\'écouter');
    await page.click('.fo-ecouter'); d = await dit(); chk(d.length === 3 && d[2][0] === q.entendu, 'le bouton Écouter le redit');
    await page.click('.fo-ecouter'); chk(!(await page.$('.fo-ecouter.voix-on')), 'retoucher arrête');
    // une piste enregistrée passe avant la voix ; si le fichier manque, la voix prend le relais
    await ev(`PISTES['en/' + pisteNom(${JSON.stringify(q.entendu)})] = 1; 0`); await page.evaluate(() => { window.__dit = []; window.__pistes = []; }); await page.click('.fo-ecouter');
    chk((await dit()).length === 0 && await page.evaluate(() => window.__pistes.map(a => a.src).join()) === 'docs/audio/en/' + await ev(`pisteNom(${JSON.stringify(q.entendu)})`) + '.mp3', 'une piste enregistrée existe : c\'est elle qu\'on entend');
    await page.evaluate(() => window.__pistes[0].onerror()); chk((await dit())[0][0] === q.entendu, 'piste introuvable : la voix de l\'appareil prend le relais');
    chk(await ev("pisteNom('How are you?')") === 'how-are-you' && await ev("pisteNom('Où est le cœur ?')") === 'ou-est-le-coeur', 'nom des pistes');
    await poser('motImageEn'); chk(await page.$$eval('.fo-cote:first-of-type .fo-tuile', l => l.every(b => /^🔊 \d$/.test(b.textContent))), 'relier : les mots anglais sont des haut-parleurs');
    await poser('dialogue'); chk(await page.$$eval('.fo-ecouter', l => l.length) === 2, 'répondre : on peut aussi écouter les réponses');
  });
  console.log('— Pas de voix anglaise');
  await avec('anglais-ce1', ['fr-FR'], async ({ page, ev, poser, dit, c }) => {
    chk(await ev('voixAuto') === false, 'au CE1, la lecture se touche d\'origine');
    await poser('saluer'); const q = await c();
    chk((await page.textContent('#m4-ecoute')).includes(q.entendu) && !(await dit()).some(x => x[0] === q.entendu), 'la phrase est écrite, jamais lue par une voix française');
    await page.screenshot({ path: SHOTS + 'ecoute_sans_voix.png' });
  });
  console.log('— Dictée');
  await avec('francais-ce1', ['fr-FR'], async ({ page, poser, dit, c }) => {
    await poser('dicteeMots', 1); const q = await c();
    chk((await dit()).length === 1 && (await dit())[0][0] === q.entendu, 'le mot de la dictée est dit tout de suite, même sans lecture automatique');
    chk(!(await page.textContent('#fam-qcm')).includes(q.entendu), 'et il n\'est écrit nulle part');
    await poser('sonEntendu', 0); const s = await c(), n = s.choix.length;
    for (let i = 1; i < n; i++) await page.evaluate(() => window.__dit[window.__dit.length - 1].onend());
    chk((await dit()).length === n && await page.$$eval('.choice-btn.voix-dit', l => l.length) === 1, 'les ' + n + ' mots sont dits l\'un après l\'autre, celui qu\'on entend est entouré');
  });
  await avec('francais-ce1', ['en-GB'], async ({ page, poser, c }) => {
    await poser('dicteeMots', 1); const q = await c(); await page.waitForTimeout(900);
    chk((await page.textContent('#m4-ecoute')).includes(q.entendu), 'pas de voix française : le mot se montre'); await page.waitForTimeout(2700);
    chk(!(await page.textContent('#m4-ecoute')).includes(q.entendu) && /Revoir/.test(await page.textContent('#m4-ecoute')), 'puis se cache ; « Revoir » le remontre');
  });
  console.log('— Application Android : la voix du téléphone');
  await avec('anglais-cp', [], async ({ page, poser, c }) => {
    await poser('ecouteTouche'); const q = await c(); await page.waitForTimeout(200);
    const t = await page.evaluate(() => window.__tts); chk(t.length === 2 && t[0].lang === 'fr-FR' && t[1].lang === 'en-GB' && t[1].text === q.entendu, 'consigne en français, puis le mot en anglais : ' + t.map(x => x.lang + ' ' + x.text).join(' | '));
  }, `delete window.speechSynthesis; delete window.SpeechSynthesisUtterance; window.__tts=[]; var rien=function(){ return Promise.resolve({ value:null }); };
    window.Capacitor={ isNativePlatform:function(){ return true; }, Plugins:{ Preferences:{ set:rien, get:function(){ return Promise.resolve({ value:null }); } }, App:{ addListener:rien }, TextToSpeech:{ speak:function(o){ window.__tts.push(o); return Promise.resolve(); }, stop:rien } } };`);
  console.log(bad ? 'ÉCHEC ' + bad : 'OK'); if (bad) process.exitCode = 1;
})();
