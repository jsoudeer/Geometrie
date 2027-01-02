// Les textes que le jeu fait entendre, avec le nom du fichier à enregistrer (AUDIO.md). Écrit un tableau : langue ; fichier ; texte ; activités.
// Usage (Playwright, comme les tests) : cd tools/tests && node ../liste_audio.js > /tmp/textes.csv
const { withPage } = require('./tests/lib');
const dire = console.log; console.log = () => {};      // lib.js parle : on ne garde que le tableau
withPage({ page: 'index_test.html' }, async page => {
  const l = JSON.parse(await page.evaluate(x => window.__t.__eval(x), `(function(){
    var t = {};
    // phrases fabriquées (« I like cheese, bread and milk… », « four plus seven », grands nombres, heures, prix, lettres épelées) : des centaines de combinaisons, la voix de l'appareil suffit
    function ajout(texte, langue, acte){ if(langue === 'en' && /I like .*(,| and | or )|\\w plus \\w|^\\w+ty-|hundred|thousand|pounds|It's .*(past|to|o'clock)|^The \\w+ is (on|under|behind|in front of) the|^[A-Z], /.test(texte)) return; var k = langue + '/' + pisteNom(texte); if(!t[k]) t[k] = { k:k, texte:texte, a:{} }; t[k].a[acte] = 1; }
    withSeed(1, function(){ PARCOURS_PRETS.forEach(function(p){ TYPES_PAR_PARCOURS[p].forEach(function(d){ if(!d.contenu) return; d.defaultLevels.forEach(function(lv){ for(var i=0;i<250;i++){
      var c = d.generate(lv).contenu, lg = c.langue || 'fr'; if(!c.entendu && !c.ecoute && i > 3) return;
      if(c.entendu) ajout(c.entendu, lg, d.label);
      if(c.ecoute) (c.format === 'choisir' ? c.choix : c.etiquettes || c.gauche).forEach(function(x){ ajout(String(x), lg, d.label); });
    } }); }); }); });
    return JSON.stringify(Object.keys(t).sort().map(function(k){ return t[k]; }));
  })()`));
  dire('langue;fichier;texte;activités');
  l.forEach(x => dire([x.k.split('/')[0], 'docs/audio/' + x.k + '.mp3', '"' + x.texte.replace(/"/g, '""') + '"', Object.keys(x.a).join(', ')].join(';')));
});
