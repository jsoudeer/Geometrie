#!/usr/bin/env node
// Compare les réponses du jeu et celles d'une autre IA (fichiers de « Exporter des questions », VERIFICATION_QUESTIONS.md).
//   node tools/verifier_questions.js questions.json reponses.json reponse-ia.json [suite-ia.json…]
// L'ordre des fichiers est libre : chacun est reconnu par son champ « type ». Le rapport sort en Markdown.
const fs = require('fs');

// Texte comparable : sans majuscules, accents, article de tête, ni espaces dans les nombres.
function net(t) {
  return String(t).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[’‘]/g, "'").replace(/−/g, '-')
    .replace(/[\s\u00a0\u202f]+/g, ' ').replace(/(\d) (?=\d{3}(?!\d))/g, '$1').replace(/(\d),(?=\d)/g, '$1.')
    .replace(/[.!]$/, '').trim().replace(/^(c'est |il y a |l'|les? |la |une? )/, '')
    .replace(/euros?\b/g, '€').replace(/centimes?\b/g, 'c').replace(/minutes?\b/g, 'min').replace(/heures?\b/g, 'h')
    .replace(/centimetres?\b/g, 'cm').replace(/\bmetres?\b/g, 'm').replace(/kilogrammes?\b/g, 'kg').replace(/\bgrammes?\b/g, 'g')
    .replace(/(\d) (?=[a-z€])/g, '$1').trim();
}
const nombres = t => (t.match(/\d+(?:\.\d+)?/g) || []).join(' ');
const mots = t => t.replace(/[\d.]+/g, ' ').split(/[^a-z€]+/).filter(Boolean);
function valeur(t) { const f = t.match(/^(\d+)\/(\d+)$/); return f ? f[1] / f[2] : null; }

// 'egal', 'proche' (même valeur écrite autrement : à regarder vite) ou 'different'
function comparer(jeu, ia) {
  const a = net(jeu), b = net(ia);
  if (a === b) return 'egal';
  const serre = t => t.replace(/[\ufe0f ]/g, '');
  if (serre(a) === serre(b)) return 'egal';
  if (/^(oui|non|aucune?)$/.test(b) && a.split(/[ ,]/)[0] === b) return 'egal';          // « non » pour « Non, pas alignés »
  const e = a.match(/^(\p{Extended_Pictographic}\ufe0f?) (.+)$/u);                        // « 🐼 » ou « panda » pour « 🐼 panda »
  if (e && (b === e[1] || b === e[2])) return 'egal';
  if (/^[a-z]/.test(a) && b.startsWith(a + ' ')) return 'proche';                        // « triangle équilatéral » pour « triangle »
  if (valeur(a) !== null && valeur(a) === valeur(b)) return 'proche';
  if (/\d/.test(a) && nombres(a) === nombres(b)) {         // « 12 » pour « 12 cm », « 80 et 90 » pour « entre 80 et 90 »
    const ma = mots(a), mb = mots(b);
    if (mb.every(m => ma.includes(m))) return 'egal';
    if (ma.every(m => mb.includes(m))) return 'proche';
  }
  return 'different';
}

function verifier(fichiers) {
  const de = t => fichiers.filter(f => f && f.type === t);
  const jeu = de('reponses-jeu')[0], qs = de('questions')[0], ias = de('reponses-ia');
  if (!jeu) throw new Error('Il manque le fichier des réponses du jeu (reponses-….json).');
  if (!qs) throw new Error('Il manque un fichier de questions.');
  if (!ias.length) throw new Error('Il manque la réponse de l\'autre IA (type « reponses-ia »).');
  [qs, ...ias].forEach(f => { if (f.lot !== jeu.lot) throw new Error('Ces fichiers ne sont pas du même lot : ' + f.lot + ' et ' + jeu.lot + '.'); });
  const noms = new Map(qs.questions.map(q => [q.id, q])), rep = new Map(), inconnues = [], doublons = [];
  ias.forEach(f => (f.reponses || []).forEach(r => {
    if (!noms.has(r.id)) return inconnues.push(r.id);
    if (rep.has(r.id)) doublons.push(r.id);
    rep.set(r.id, r);
  }));
  const out = { lot: jeu.lot, total: jeu.reponses.length, egales: 0, differentes: [], proches: [], signalees: [], commentees: [], sans_reponse: [], inconnues, doublons };
  jeu.reponses.forEach(j => {
    const r = rep.get(j.id), q = noms.get(j.id);
    if (!r) return out.sans_reponse.push(j.id);
    const l = { q, jeu: j, ia: r }, vide = r.reponse === null || r.reponse === undefined || r.reponse === '';
    const c = vide ? null : comparer(j.reponse, r.reponse), signale = vide || (r.etat && r.etat !== 'ok');
    if (c === 'egal') out.egales++;
    if (c === 'different') out.differentes.push(l);
    else if (signale) out.signalees.push(l);
    else if (c === 'proche') out.proches.push(l);
    else if (r.commentaire) out.commentees.push(l);
  });
  return out;
}

function rapport(r) {
  const t = ['# Vérification du lot ' + r.lot, '', `${r.total} questions : ${r.egales} réponses identiques, ${r.differentes.length} différentes, ${r.proches.length} écrites autrement, ${r.signalees.length} signalées, ${r.sans_reponse.length} sans réponse.`];
  const bloc = (titre, l) => {
    if (!l.length) return;
    t.push('', `## ${titre} (${l.length})`);
    l.forEach(({ q, jeu, ia }) => {
      t.push('', `### ${q.id} · ${q.activite} (${q.niveau})`, `- Question : ${q.question}${q.aide ? ' [' + q.aide + ']' : ''}`);
      if (q.figure) t.push('- Figure : ' + q.figure);
      if (q.choix) t.push('- Choix : ' + q.choix.join(' | '));
      t.push(`- Jeu : **${jeu.reponse}** (${jeu.explication})`, `- IA : **${ia.reponse}** [${ia.etat || 'ok'}]${ia.commentaire ? ' ' + ia.commentaire : ''}`);
    });
  };
  bloc('Réponses différentes', r.differentes); bloc('Questions signalées par l\'IA', r.signalees);
  bloc('Écrites autrement', r.proches); bloc('Même réponse, avec un commentaire', r.commentees);
  [['Sans réponse', r.sans_reponse], ['Numéros inconnus', r.inconnues], ['Répondues deux fois (la dernière compte)', r.doublons]].forEach(([n, l]) => { if (l.length) t.push('', `## ${n} (${l.length})`, l.join(', ')); });
  return t.join('\n') + '\n';
}

module.exports = { net, comparer, verifier, rapport };
if (require.main === module) {
  try {
    const f = process.argv.slice(2).map(p => JSON.parse(fs.readFileSync(p, 'utf8').replace(/^\ufeff/, '').replace(/^\s*```(?:json)?\s*|\s*```\s*$/g, '')));
    process.stdout.write(rapport(verifier(f)));
  } catch (e) { console.error('Erreur : ' + e.message); process.exit(1); }
}
