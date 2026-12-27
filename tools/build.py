#!/usr/bin/env python3
"""Assemble index.html à partir des sources de src/.

    python3 tools/build.py            écrit index.html
    python3 tools/build.py --check    vérifie que index.html est à jour (sans l'écrire)
    python3 tools/build.py --page F   écrit dans F (hors du dépôt) la page complète à publier comme artefact Claude

Les fichiers à assembler, et leur ordre, sont dans src/manifest.json.

Le build écrit aussi le SITE installable (dossier docs/, servi par GitHub Pages ou tout hébergeur
statique) : docs/index.html (page complète : doctype, viewport, manifeste, polices locales),
docs/manifest.webmanifest et docs/sw.js (mode hors ligne). Les polices (docs/fonts) et les icônes
(docs/icons) sont des fichiers fixes. index.html reste le fragment de l'artefact.
L'ordre compte : le JS tient dans une seule fonction (les fonctions peuvent
être appelées avant leur définition, pas les variables `var`).
"""
import hashlib, json, os, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'src')


def read(rel):
    with open(os.path.join(SRC, rel), encoding='utf-8', newline='') as f:
        return f.read()


def build():
    m = json.loads(read('manifest.json'))
    tpl = read(m['template'])
    for marker in ('@@CSS@@\n', '@@JS@@\n'):
        if tpl.count(marker) != 1:
            raise SystemExit('Le gabarit doit contenir exactement une ligne %r' % marker.strip())
    css = ''.join(read(p) for p in m['css'])
    js = ''.join(read(p) for p in m['js'])
    return tpl.replace('@@CSS@@\n', css).replace('@@JS@@\n', js), os.path.normpath(os.path.join(SRC, m['output']))


DOCS = os.path.join(ROOT, 'docs')
FONTS = [  # (famille, graisse, fichier)
    ('Baloo 2', 500), ('Baloo 2', 600), ('Baloo 2', 700), ('Baloo 2', 800),
    ('Nunito', 400), ('Nunito', 600), ('Nunito', 700), ('Nunito', 800),
    ('Rubik', 400), ('Rubik', 600), ('Rubik', 700), ('Rubik', 800), ('Bungee', 400)]
PRECACHE_ICONS = ['icons/icon-192.png', 'icons/icon-512.png', 'icons/maskable-512.png', 'icons/apple-touch-icon.png']


def font_files():
    return ['fonts/%s-latin-%d-normal.woff2' % (fam.lower().replace(' ', '-'), w) for fam, w in FONTS]


def site(fragment):
    """Les fichiers du site installable : {chemin relatif à docs/: texte}."""
    lines = fragment.split('\n')
    # le site embarque ses polices : on retire la feuille Google Fonts (l'artefact, lui, la garde)
    frag = '\n'.join(l for l in lines if 'fonts.googleapis.com' not in l)
    # onglet et appli : la même image (le chat Lavandou) partout, pas l'emoji du fragment
    frag = '\n'.join('<link rel="icon" type="image/png" href="icons/icon-192.png">' if l.startswith('<link rel="icon"') else l for l in frag.split('\n'))
    faces = ''.join("@font-face{font-family:'%s';font-weight:%d;font-style:normal;font-display:swap;src:url(%s) format('woff2')}\n" % (fam, w, f)
                    for (fam, w), f in zip(FONTS, font_files()))
    head = ('<!doctype html>\n<html lang="fr">\n<head>\n<meta charset="utf-8">\n'
            '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n'
            '<meta name="theme-color" content="#CAC0E2">\n'
            '<meta name="description" content="Le grand jeu de maths du CE1 : nombres, calcul, formes, mesures, heure.">\n'
            '<meta name="mobile-web-app-capable" content="yes">\n<meta name="apple-mobile-web-app-capable" content="yes">\n'
            '<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">\n<meta name="apple-mobile-web-app-title" content="Kawaii vs Brainrot">\n'
            '<link rel="manifest" href="manifest.webmanifest">\n<link rel="apple-touch-icon" href="icons/apple-touch-icon.png">\n'
            '<style>\n' + faces + 'html,body{margin:0}\n</style>\n'
            # Écran de démarrage : on attend la vérification des mises à jour AVANT de lancer l'animation du choc
            # (sinon elle se jouait deux fois : au lancement, puis après le rechargement de la nouvelle version).
            # Pas de version en mémoire (1re visite) : rien à attendre. Pas de mise à jour : on part (au plus 2,5 s).
            # Mise à jour trouvée : le service worker recharge la page (voir sw.js, activate) ; au pire on part au bout de 8 s.
            '<script>\n'

            'window.KVB_READY = new Promise(function(go){\n'
            '  var sw = navigator.serviceWorker, done = false;\n'
            '  function ok(){ if(!done){ done = true; go(); } }\n'
            '  if(!sw || !sw.controller) return ok();\n'
            '  var t = setTimeout(ok, 2500);\n'
            # nouvelle version restée « en attente » : on lui demande de prendre la main tout de suite
            '  function skip(reg){\n'
            '    if(reg.waiting) reg.waiting.postMessage("skip");\n'
            # encore en attente 1,5 s plus tard (une requête de la page la retient) : on recharge, ce qui la libère
            '    setTimeout(function(){ if(reg.waiting){ reg.waiting.postMessage("skip"); location.reload(); } }, 1500);\n'
            '    var w = reg.installing; if(w) w.addEventListener("statechange", function(){ if(w.state === "installed") w.postMessage("skip"); });\n'
            '  }\n'
            '  function check(reg, again){\n'
            '    reg.update().then(function(){\n'
            '      if(reg.installing || reg.waiting){ clearTimeout(t); setTimeout(ok, 8000); skip(reg); } else ok();\n'
            '    }, function(){ if(again) setTimeout(function(){ check(reg, false); }, 300); else ok(); });\n'   # vérification déjà en cours : on réessaie une fois
            '  }\n'
            '  sw.getRegistration().then(function(reg){ if(!reg) return ok(); check(reg, true); }).catch(ok);\n'
            '});\n</script>\n')
    # Mise à jour : à chaque ouverture (et retour au premier plan) on demande au serveur s'il y a une nouvelle version ;
    # quand la nouvelle version a pris la main, le service worker recharge la page une fois (pas besoin de désinstaller).
    reg = ('<script>\nif("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost")){\n'

           '  window.addEventListener("load", function(){ navigator.serviceWorker.register("sw.js", { updateViaCache:"none" }).then(function(reg){\n'
           '    document.addEventListener("visibilitychange", function(){ if(document.visibilityState === "visible") reg.update().catch(function(){}); });\n'
           '  }).catch(function(){}); });\n}\n</script>\n')
    page = head + frag.rstrip('\n') + '\n' + reg
    # le titre et l'icône du fragment vont dans <head> : ils y sont déjà (premières lignes du fragment)
    page = page.replace('</style>\n<title>', '</style>\n<title>', 1)
    page = page.replace('\n</style>\n\n<div', '\n</style>\n</head>\n<body>\n<div', 1)
    page = page.rstrip('\n') + '\n</body>\n</html>\n'
    manifest = json.dumps({
        'name': 'Kawaii vs Brainrot', 'short_name': 'Kawaii vs Brainrot', 'lang': 'fr',
        'description': 'Le grand jeu de maths du CE1',
        'start_url': './', 'scope': './', 'id': './',
        'display': 'fullscreen', 'display_override': ['fullscreen', 'standalone'],
        'orientation': 'any', 'background_color': '#FFF6F0', 'theme_color': '#CAC0E2', 'categories': ['education', 'games'],
        'icons': [
            {'src': 'icons/icon-192.png', 'sizes': '192x192', 'type': 'image/png', 'purpose': 'any'},
            {'src': 'icons/icon-512.png', 'sizes': '512x512', 'type': 'image/png', 'purpose': 'any'},
            {'src': 'icons/maskable-512.png', 'sizes': '512x512', 'type': 'image/png', 'purpose': 'maskable'}]},
        ensure_ascii=False, indent=2) + '\n'
    files = ['./', 'index.html', 'manifest.webmanifest'] + PRECACHE_ICONS + font_files()
    version = hashlib.sha1((page + manifest).encode('utf-8')).hexdigest()[:10]
    sw = ('// Généré par tools/build.py : ne pas modifier à la main.\n'
          'var CACHE = "kvb-%s", FILES = %s;\n'
          'self.addEventListener("install", function(e){ e.waitUntil(caches.open(CACHE).then(function(c){ return c.addAll(FILES); }).then(function(){ return self.skipWaiting(); })); });\n'
          # activation : on efface les anciennes versions ; s'il y en avait (= mise à jour), on recharge les pages ouvertes
          # (une seule fois, côté service worker : ne dépend pas du moment où la page a commencé à écouter)
          'self.addEventListener("activate", function(e){ e.waitUntil(caches.keys().then(function(ks){\n'
          '  var old = ks.filter(function(k){ return k !== CACHE; });\n'
          '  return Promise.all(old.map(function(k){ return caches.delete(k); })).then(function(){ return self.clients.claim(); }).then(function(){\n'
          '    if(!old.length) return;\n'
          '    return self.clients.matchAll({ type:"window" }).then(function(cs){ cs.forEach(function(c){ c.navigate(c.url).catch(function(){}); }); });\n'
          '  });\n'
          '})); });\n'
          'self.addEventListener("message", function(e){ if(e.data === "skip") self.skipWaiting(); });\n'
          'self.addEventListener("fetch", function(e){\n'
          '  if(e.request.method !== "GET") return;\n'
          '  e.respondWith(caches.match(e.request, { ignoreSearch:true }).then(function(r){ return r || fetch(e.request); }));\n'
          '});\n') % (version, json.dumps(files))
    return {'index.html': page, 'manifest.webmanifest': manifest, 'sw.js': sw}


def artefact(html):
    """Page complète pour l'artefact Claude (index.html n'est qu'un fragment, sans doctype ni viewport)."""
    head, body = html.split('\n</style>\n\n<div', 1)
    search = ('Jeu de maths pour le CE1 : nombres, calcul, géométrie, mesures, heure et logique, avec une séance de 10 questions par jour. '
              'Les bonnes réponses donnent des étoiles pour débloquer des personnages kawaii ou brainrot et livrer des batailles de cartes.')
    return ('<!doctype html>\n<html lang="fr">\n<head>\n<meta charset="utf-8">\n'
            '<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">\n'
            '<style>:root{color-scheme:light;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)}</style>\n'
            + head.replace('</title>\n', '</title>\n<meta name="claude:search" content="%s">\n' % search, 1)
            + '\n</style>\n</head>\n<body>\n<div' + body.rstrip('\n') + '\n</body>\n</html>\n')


def main():
    html, out = build()
    if '--page' in sys.argv:
        dest = sys.argv[sys.argv.index('--page') + 1]
        with open(dest, 'w', encoding='utf-8', newline='') as f:
            f.write(artefact(html))
        print('Page complète écrite : ' + dest)
        return
    wanted = {out: html}
    for name, text in site(html).items():
        wanted[os.path.join(DOCS, name)] = text
    missing = [f for f in font_files() + PRECACHE_ICONS if not os.path.exists(os.path.join(DOCS, f))]
    if missing:
        raise SystemExit('Fichiers fixes manquants dans docs/ : ' + ', '.join(missing))
    if '--check' in sys.argv:
        bad = [os.path.relpath(p, ROOT) for p, t in wanted.items()
               if not os.path.exists(p) or open(p, encoding='utf-8', newline='').read() != t]
        if bad:
            print('Fichiers générés PAS à jour : %s : lancer python3 tools/build.py' % ', '.join(bad))
            sys.exit(1)
        print('index.html est à jour (%d octets), site docs/ à jour.' % len(html.encode('utf-8')))
    else:
        os.makedirs(DOCS, exist_ok=True)
        open(os.path.join(DOCS, '.nojekyll'), 'w').close()
        for p, t in wanted.items():
            with open(p, 'w', encoding='utf-8', newline='') as f:
                f.write(t)
        print('index.html écrit (%d octets) ; site docs/ écrit.' % len(html.encode('utf-8')))


if __name__ == '__main__':
    main()
