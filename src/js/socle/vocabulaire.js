// ===================== Bibliothèques de vocabulaire =====================
// Prénoms, objets, articles et couleurs utilisés par les problèmes écrits
// (`vie`, `probleme2`). Ajouter un élément = une ligne dans la liste ; les accords
// (il/elle, un/une, pluriel, chacun/chacune) se font par les fonctions ci-dessous,
// jamais à la main dans une phrase.
// Chargé après noyau.js (pickFresh, shuffle, pick).

// Prénoms d'enfants. f:true = fille (accord : elle). Devant un prénom, écrire {w.de} et non « de {w.nom} » (d'Emma).
var PRENOMS = [
  {nom:'Léa',f:true},   {nom:'Tom',f:false},  {nom:'Léo',f:false},   {nom:'Nina',f:true},
  {nom:'Maya',f:true},  {nom:'Emma',f:true},  {nom:'Lucas',f:false}, {nom:'Jade',f:true},
  {nom:'Hugo',f:false}, {nom:'Inès',f:true},  {nom:'Noah',f:false},  {nom:'Zoé',f:true},
  {nom:'Adam',f:false}, {nom:'Lina',f:true}
];

// Objets qu'on compte. genre : 'm' | 'f'. groupe : 'jeu' (paquets de…), 'gourmand' (boîtes de…), 'fruit'.
var OBJETS = [
  {sing:'bille',   plur:'billes',   genre:'f', icon:'🔵', groupe:'jeu'},
  {sing:'carte',   plur:'cartes',   genre:'f', icon:'🃏', groupe:'jeu'},
  {sing:'jeton',   plur:'jetons',   genre:'m', icon:'🪙', groupe:'jeu'},
  {sing:'sticker', plur:'stickers', genre:'m', icon:'⭐', groupe:'jeu'},
  {sing:'gâteau',  plur:'gâteaux',  genre:'m', icon:'🍪', groupe:'gourmand'},
  {sing:'bonbon',  plur:'bonbons',  genre:'m', icon:'🍬', groupe:'gourmand'},
  {sing:'chocolat',plur:'chocolats',genre:'m', icon:'🍫', groupe:'gourmand'},
  {sing:'muffin',  plur:'muffins',  genre:'m', icon:'🧁', groupe:'gourmand'},
  {sing:'pomme',   plur:'pommes',   genre:'f', icon:'🍎', groupe:'fruit'},
  {sing:'poire',   plur:'poires',   genre:'f', icon:'🍐', groupe:'fruit'},
  {sing:'orange',  plur:'oranges',  genre:'f', icon:'🍊', groupe:'fruit'},
  {sing:'banane',  plur:'bananes',  genre:'f', icon:'🍌', groupe:'fruit'},
  {sing:'fraise',  plur:'fraises',  genre:'f', icon:'🍓', groupe:'fruit'},
  {sing:'kiwi',    plur:'kiwis',    genre:'m', icon:'🥝', groupe:'fruit'}
];

// Choses qu'on achète : plausibles entre quelques euros et 35 € (ni gomme, ni stylo).
var ARTICLES = [
  {sing:'livre',   plur:'livres',   genre:'m'}, {sing:'ballon',  plur:'ballons',  genre:'m'},
  {sing:'sac',     plur:'sacs',     genre:'m'}, {sing:'jouet',   plur:'jouets',   genre:'m'},
  {sing:'puzzle',  plur:'puzzles',  genre:'m'}, {sing:'lampe',   plur:'lampes',   genre:'f'},
  {sing:'casquette',plur:'casquettes',genre:'f'}, {sing:'trousse', plur:'trousses', genre:'f'},
  {sing:'raquette',plur:'raquettes',genre:'f'}, {sing:'peluche', plur:'peluches', genre:'f'}
];

// Couleurs au singulier, par genre de l'objet décrit (le pluriel s'obtient avec un « s »).
var COULEURS = [
  {m:'rouge',f:'rouge'}, {m:'bleu',f:'bleue'}, {m:'vert',f:'verte'}, {m:'jaune',f:'jaune'}
];

// Les mascottes du jeu jouent aussi dans les problèmes : les kawaii sont des filles, les brainrots des garçons.
// (lues dans la boutique à l'appel : le catalogue est défini après ce fichier)
function mascottes(){
  var l = [];
  CAT_SPRITES.forEach(function(sp){ l.push({nom:sp.name, f:true, mascotte:true}); });
  BRAINROT_SPRITES.forEach(function(sp){ l.push({nom:sp.name, f:false, mascotte:true}); });
  return l;
}
function toutesLesPersonnes(){ return PRENOMS.concat(mascottes()); }
// Une fois sur deux un prénom d'enfant, une fois sur deux une mascotte (chaque liste sans remise).
function prenomAuHasard(){
  return rnd() < 0.5 ? pickFresh('prenom', PRENOMS) : pickFresh('mascotte', mascottes());
}
function objetAuHasard(groupe){
  var l = OBJETS.filter(function(o){ return o.groupe===groupe; });
  return pickFresh('objet|' + groupe, l);
}
function articleAuHasard(){ return pickFresh('article', ARTICLES); }
// Deux éléments différents d'une liste.
function deuxDifferents(liste){ return shuffle(liste.slice()).slice(0,2); }

// « un livre », « une gomme »
function unArticle(a){ return (a.genre==='f' ? 'une ' : 'un ') + a.sing; }
// « 1 bille », « 5 billes »
function nbObjet(n, o){ return n + ' ' + (n>1 ? o.plur : o.sing); }
// « 1 bille rouge », « 5 billes rouges »
function nbObjetCouleur(n, o, c){ return nbObjet(n, o) + ' ' + c[o.genre] + (n>1 ? 's' : ''); }

// Variables d'accord d'un prénom et d'un objet, utilisables dans phrase() :
//  {nom} {il} {Il} {at} (a-t-il / a-t-elle) {de} (de Léa / d'Emma) {que} (que Léa / qu'Emma)
//  {obj} (pluriel) {deObj} (de billes / d'oranges) {sing} {seuls} (tout seuls / toutes seules) {chacun} (chacun / chacune)
function accords(prenom, objet){
  var v = {};
  if(prenom){
    v.nom = prenom.nom; v.il = prenom.f ? 'elle' : 'il'; v.Il = prenom.f ? 'Elle' : 'Il';
    v.at = 'a-t-' + v.il; v.de = deMot(prenom.nom); v.que = v.de.replace(/^d(e |')/, 'qu$1');
  }
  if(objet){
    v.obj = objet.plur; v.deObj = deMot(objet.plur); v.sing = objet.sing;
    v.seuls = objet.genre==='f' ? 'toutes seules' : 'tout seuls';
    v.chacun = objet.genre==='f' ? 'chacune' : 'chacun';
  }
  return v;
}
// ---- accords et élisions réutilisables partout (textes des questions et des explications) ----
// « 0 cube », « 1 cube », « 5 cubes » : en français, le pluriel commence à 2.
function nb(n, sing, plur){ return n + ' ' + (n >= 2 ? (plur || sing + 's') : sing); }
// « de Léa », « d'Emma », « d'arêtes » (les mots en h gardent « de » : de Hugo)
function deMot(mot){ return (/^[aeiouyàâéèêëîïôöûùœ]/i.test(mot) ? 'd\'' : 'de ') + mot; }
// noms féminins des formes et des solides : « une étoile », « l'étoile », « une boule »
var FORMES_F = ['étoile', 'boule', 'pyramide', 'pyramide à base carrée'];
function unMot(mot){ return (FORMES_F.indexOf(mot) !== -1 ? 'une ' : 'un ') + mot; }
function leMot(mot){ return /^[aeiouyàâéèêëîïôöûùœ]/i.test(mot) ? 'l\'' + mot : (FORMES_F.indexOf(mot) !== -1 ? 'la ' : 'le ') + mot; }
// À partir de 1 000, un espace entre les milliers et les centaines (à l'affichage seulement). Pas en découverte du monde : les nombres de quatre chiffres y sont des années.
function milliers(txt){ return milliersDe(PARCOURS, txt); }
function milliersDe(parcours, txt){ if(/^decouverte/.test(parcours)) return String(txt); return String(txt).replace(/(^|[^\d.,])(\d{4,})(?!\d)/g, function(m, a, n){ return a + n.replace(/\B(?=(\d{3})+$)/g, '\u00a0'); }); }
// L'espace avant ! ? : ; » ou une unité, et après «, ne se coupe pas en fin de ligne (« 2 € 50 c » reste entier).
function insecables(txt){
  return String(txt).replace(/ (?=[!?:;»])/g, '\u00a0').replace(/« /g, '«\u00a0')
    .replace(/(\d) (?=(?:€|c|h|min|cm|m|kg|g|L|cL)(?![\wà-ÿ]))/g, '$1\u00a0').replace(/([€h]) (?=\d+(?:\u00a0c|[^\d+×=-]|$))/g, '$1\u00a0');
}

// Remplace {clé} par vars[clé]. Une clé inconnue est une erreur de gabarit :
// elle est levée tout de suite (les tests parcourent tous les gabarits).
function phrase(tpl, vars){
  return tpl.replace(/\{(\w+)\}/g, function(m, k){
    if(!Object.prototype.hasOwnProperty.call(vars, k)) throw new Error('phrase : {' + k + '} inconnu dans « ' + tpl + ' »');
    return vars[k];
  });
}
// Petits outils communs à plusieurs thèmes (un thème retiré du manifeste ne les emporte pas).
function unique(a){ return a.filter(function(v, i){ return a.indexOf(v) === i; }); }
var COL_LETTERS = ['A','B','C','D','E'];      // quadrillages : colonne en lettre, ligne en chiffre
function coordLabel(col, row){ return COL_LETTERS[col] + (row + 1); }
var SUITE_SYMBOLS = ['🔴','🟦','🔺','⭐','🟩','🔶'];
