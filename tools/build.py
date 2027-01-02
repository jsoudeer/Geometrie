#!/usr/bin/env python3
"""Assemble index.html à partir des sources de src/.

    python3 tools/build.py            écrit index.html
    python3 tools/build.py --check    vérifie que index.html est à jour (sans l'écrire)
    python3 tools/build.py --page D   écrit dans le dossier D (hors du dépôt) l'artefact Claude : index.html et 6 paquets d'images
    python3 tools/build.py --app      écrit app/www/ : la page de l'application Android / iPhone (voir app/README.md) ; --app --magasin : sans les outils de test

Les fichiers à assembler, et leur ordre, sont dans src/manifest.json.

Le build écrit aussi le SITE installable (dossier docs/, servi par GitHub Pages ou tout hébergeur
statique) : docs/index.html (page complète : doctype, viewport, manifeste, polices locales),
docs/manifest.webmanifest et docs/sw.js (mode hors ligne). Les polices (docs/fonts) et les icônes
(docs/icons) sont des fichiers fixes. index.html reste le fragment de l'artefact.
L'ordre compte : le JS tient dans une seule fonction (les fonctions peuvent
être appelées avant leur définition, pas les variables `var`).
"""
import base64, hashlib, json, os, re, shutil, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'src')


def read(rel):
    with open(os.path.join(SRC, rel), encoding='utf-8', newline='') as f:
        return f.read()


M = json.loads(read('manifest.json'))
ETIQUETTES = {'faux titres': 'f', 'question': 'q', 'deviner': 'i', 'qui': 'r', 'vrai ou faux': 'v', 'ordre': 'o', 'résumé': 's'}


def textes(js=''):
    """Les phrases, les mots et les questions de src/contenu/ (mode d'emploi : src/contenu/README.md), rangés par chemin :
    'decouverte/ce1/dents' → { l:[lignes] } ou { c:{ colonne:[lignes] } }, avec question et explication ;
    'francais/ce1-textes' → { l:[textes à lire] }. « js » : le code, pour savoir ce qu'il fait de chaque section.
    Une erreur d'écriture arrête tout, avec le nom du fichier et le numéro de la ligne."""
    sortie, erreurs, base = {}, [], os.path.join(SRC, 'contenu')
    usages = {}      # chemin → les fonctions qui le lisent
    for fn, ch in re.findall(r"\b(txt|cBanque|cTri|cRelier|cOrdre|fTrous|aTrou)\('([a-z]+/[^']+)'", js):
        usages.setdefault(ch, set()).add(fn)
    for dossier in sorted(os.listdir(base)):
        if not os.path.isdir(os.path.join(base, dossier)):
            continue
        for nom in sorted(os.listdir(os.path.join(base, dossier))):
            fichier, rel = '%s/%s' % (dossier, nom), 'contenu/%s/%s' % (dossier, nom)
            if not nom.endswith('.txt'):
                continue
            cle, lire = fichier[:-4], re.search(r'-(textes|documents)\.txt$', nom)
            sec, ch, col = None, None, None
            if lire:
                sortie[cle] = {'l': []}

            def faute(n, quoi):
                erreurs.append('src/%s, ligne %d : %s' % (rel, n, quoi))

            for n, brut in enumerate(read(rel).split('\n'), 1):
                t = re.sub(r'\s*\|\s*', '|', brut).strip(' \t\r')
                if not t or t.startswith('//'):
                    continue
                if t.startswith('==='):
                    titre = brut.strip()[3:].strip()
                    if lire:
                        sec, ch = {'t': titre, 'x': ''}, cle
                        sortie[cle]['l'].append(sec)
                        continue
                    ch, col = '%s/%s' % (cle, titre.split(' · ')[0].strip()), None
                    if ch in sortie:
                        faute(n, 'la section « %s » existe déjà' % titre)
                    sec = sortie[ch] = {}
                    continue
                if sec is None:
                    faute(n, 'une ligne avant la première section « === »')
                    continue
                champ = re.match(r'(%s) : (.+)$' % ('|'.join(ETIQUETTES) if lire else 'question|explication'), t)
                if lire:
                    if not champ:
                        if len(sec) > 2:
                            faute(n, 'étiquette inconnue (attendu : %s)' % ', '.join(ETIQUETTES))
                        sec['x'] = (sec['x'] + ' ' + t).strip()
                    elif champ[1] in ('faux titres', 'ordre', 'résumé'):
                        sec[ETIQUETTES[champ[1]]] = champ[2].split('|')
                    else:
                        q = champ[2].split(' # ')
                        if len(q) != 2 or len(q[0].split('|')) != (2 if champ[1] == 'vrai ou faux' else 4):
                            faute(n, 'attendu : « affirmation | Vrai # pourquoi »' if champ[1] == 'vrai ou faux' else 'attendu : « question | bonne réponse | fausse | fausse # pourquoi »')
                        sec.setdefault(ETIQUETTES[champ[1]], []).append(q[0].split('|') + q[1:])
                elif champ:
                    sec[champ[1]] = champ[2]
                elif re.match(r'\[[^\]]+\]$', t):
                    col = t[1:-1]
                    if col in sec.setdefault('c', {}) or 'l' in sec:
                        faute(n, 'colonne en double, ou lignes placées avant la première [colonne]')
                    sec['c'][col] = []
                else:
                    (sec['c'][col] if col else sec.setdefault('l', [])).append(t)
                    f = usages.get(ch, set())
                    if f & {'cBanque', 'fTrous', 'aTrou'}:
                        p = t.split('#')
                        c = p[0].strip().split('|')
                        if len(p) != 2 or not p[1].strip() or len(c) < 3 or '' in [x.strip() for x in c]:
                            faute(n, 'attendu : « question | bonne réponse | fausse | fausse # explication »')
                        elif len(set(c[1:])) != len(c) - 1:
                            faute(n, 'deux réponses identiques')
                    if 'cRelier' in f and (t.count('|') != 1 or t.startswith('|') or t.endswith('|')):
                        faute(n, 'attendu : « à gauche | à droite »')
                    if 'cOrdre' in f and ' : ' not in t:
                        faute(n, 'attendu : « titre : étape | étape | étape »')
    for ch, f in sorted(usages.items()):
        s = sortie.get(ch)
        if s is None:
            erreurs.append('section absente de src/contenu/ : %s' % ch)
        elif f & {'cTri', 'cRelier', 'cOrdre'} and not s.get('question') or 'cTri' in f and (len(s.get('c', {})) < 2 or not all(s['c'].values())):
            erreurs.append('section incomplète (question, ou colonnes vides) : %s' % ch)
    if js:
        erreurs += ['section jamais utilisée : %s' % ch for ch in sortie if ch not in usages]
    if erreurs:
        raise SystemExit('Textes à corriger :\n  ' + '\n  '.join(erreurs))
    return '  var TXT = ' + json.dumps(sortie, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/') + ';\n'


NOM = M['nom'].replace('|', '')      # nom du jeu, à un seul endroit : src/manifest.json (« | » : là où le logo change de couleur)
ACCROCHE = 'Apprendre en jouant, avec des personnages à débloquer'


def logo():
    """Le cerveau (src/logo.svg, dont tools/icones.js tire aussi les icônes) et le nom en deux couleurs."""
    a, b = (M['nom'].split('|') + [''])[:2]
    return read('logo.svg').strip() + '<span class="logo"><span class="logo-a">%s</span><span class="logo-b">%s</span></span>' % (a, b)


def build():
    m = M
    tpl = insecables(read(m['template'])).replace('@@LOGO@@', logo()).replace('@@NOM@@', NOM).replace('@@ACCROCHE@@', ACCROCHE)
    for marker in ('@@CSS@@\n', '@@JS@@\n'):
        if tpl.count(marker) != 1:
            raise SystemExit('Le gabarit doit contenir exactement une ligne %r' % marker.strip())
    css = ''.join(read(p) for p in m['css'])
    code = {p: read(p) for p in m['js'] if p != '@textes'}
    code['@textes'] = textes(''.join(code.values()))
    js = ''.join(code[p] for p in m['js'])
    if js.count('@@VERSION@@') != 1:
        raise SystemExit('stockage.js doit contenir exactement une fois @@VERSION@@')
    js = js.replace('@@VERSION@@', m['version']).replace('@@NOM@@', NOM)
    return tpl.replace('@@CSS@@\n', css).replace('@@JS@@\n', js), os.path.normpath(os.path.join(SRC, m['output']))


def insecables(tpl):
    """Textes du gabarit : l'espace avant ! ? : ; » et après « ne se coupe pas en fin de ligne (comme insecables, vocabulaire.js)."""
    def texte(t):
        return re.sub(r' (?=[!?:;»])', '\u00a0', t).replace('« ', '«\u00a0')
    haut, bas = tpl.split('</style>', 1)
    page, script = bas.split('<script>', 1)
    morceaux = re.split(r'(<!--.*?-->|<[^>]+>)', page, flags=re.S)
    return haut + '</style>' + ''.join(m if m.startswith('<') else texte(m) for m in morceaux) + '<script>' + script


DOCS = os.path.join(ROOT, 'docs')
FONTS = [  # (famille, graisse, fichier)
    ('Baloo 2', 500), ('Baloo 2', 600), ('Baloo 2', 700), ('Baloo 2', 800),
    ('Nunito', 400), ('Nunito', 600), ('Nunito', 700), ('Nunito', 800),
    ('Rubik', 400), ('Rubik', 600), ('Rubik', 700), ('Rubik', 800), ('Bungee', 400)]
PRECACHE_ICONS = ['icons/icon-192.png', 'icons/icon-512.png', 'icons/maskable-512.png', 'icons/apple-touch-icon.png']


def images(html):
    """Images du jeu citées par la page (docs/img, écrites par tools/embed.py) ; l'image d'accueil en premier."""
    noms = re.findall(r'IMG_BASE\+"([\w.-]+\.webp)"', html)
    return sorted(noms, key=lambda n: not n.startswith('accueil'))


def images_a_cote(html):
    """Site : le dossier img/ est à côté de la page (index.html du dépôt, lui, lit docs/img/)."""
    if html.count('var IMG_BASE="docs/img/";') != 1:
        raise SystemExit('IMG_BASE introuvable dans images-data.js')
    return html.replace('var IMG_BASE="docs/img/";', 'var IMG_BASE="img/";').replace('var AUDIO_BASE="docs/audio/";', 'var AUDIO_BASE="audio/";')


def pistes(html):
    """Pistes audio du jeu (docs/audio, listées par tools/audio.py)."""
    return ['audio/%s.mp3' % k for k in json.loads(re.search(r'var PISTES=(\{.*?\});', html, re.S).group(1))]


def font_files():
    return ['fonts/%s-latin-%d-normal.woff2' % (fam.lower().replace(' ', '-'), w) for fam, w in FONTS]


def site(fragment):
    """Les fichiers du site installable : {chemin relatif à docs/: texte}."""
    lines = images_a_cote(fragment).split('\n')
    # le site embarque ses polices : on retire la feuille Google Fonts (l'artefact, lui, la garde)
    frag = '\n'.join(l for l in lines if 'fonts.googleapis.com' not in l)
    # onglet et appli : la même image (le chat Lavandou) partout, pas l'emoji du fragment
    frag = '\n'.join('<link rel="icon" type="image/png" href="icons/icon-192.png">' if l.startswith('<link rel="icon"') else l for l in frag.split('\n'))
    faces = ''.join("@font-face{font-family:'%s';font-weight:%d;font-style:normal;font-display:swap;src:url(%s) format('woff2')}\n" % (fam, w, f)
                    for (fam, w), f in zip(FONTS, font_files()))
    head = ('<!doctype html>\n<html lang="fr">\n<head>\n<meta charset="utf-8">\n'
            '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n'
            '<meta name="theme-color" content="#CAC0E2">\n'
            '<meta name="description" content="%s.">\n' % ACCROCHE +
            '<meta name="mobile-web-app-capable" content="yes">\n<meta name="apple-mobile-web-app-capable" content="yes">\n'
            '<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">\n<meta name="apple-mobile-web-app-title" content="%s">\n' % NOM +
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
           '    navigator.serviceWorker.ready.then(function(r){ r.active.postMessage("images"); });\n'
           '    document.addEventListener("visibilitychange", function(){ if(document.visibilityState === "visible") reg.update().catch(function(){}); });\n'
           '  }).catch(function(){}); });\n}\n</script>\n')
    page = head + frag.rstrip('\n') + '\n' + reg
    # le titre et l'icône du fragment vont dans <head> : ils y sont déjà (premières lignes du fragment)
    page = page.replace('</style>\n<title>', '</style>\n<title>', 1)
    page = page.replace('\n</style>\n\n<div', '\n</style>\n</head>\n<body>\n<div', 1)
    page = page.rstrip('\n') + '\n</body>\n</html>\n'
    manifest = json.dumps({
        'name': NOM, 'short_name': NOM, 'lang': 'fr',
        'description': ACCROCHE,
        'start_url': './', 'scope': './', 'id': './',
        'display': 'fullscreen', 'display_override': ['fullscreen', 'standalone'],
        'orientation': 'any', 'background_color': '#FFF6F0', 'theme_color': '#CAC0E2', 'categories': ['education', 'games'],
        'icons': [
            {'src': 'icons/icon-192.png', 'sizes': '192x192', 'type': 'image/png', 'purpose': 'any'},
            {'src': 'icons/icon-512.png', 'sizes': '512x512', 'type': 'image/png', 'purpose': 'any'},
            {'src': 'icons/maskable-512.png', 'sizes': '512x512', 'type': 'image/png', 'purpose': 'maskable'}]},
        ensure_ascii=False, indent=2) + '\n'
    imgs = ['img/' + n for n in images(page)] + pistes(page)      # une piste remplacée change de nom ou attend la version suivante
    files = ['./', 'index.html', 'manifest.webmanifest'] + PRECACHE_ICONS + font_files()
    version = hashlib.sha1((page + manifest).encode('utf-8')).hexdigest()[:10]
    sw = ('// Généré par tools/build.py : ne pas modifier à la main.\n'
          'var CACHE = "kvb-%s", FILES = %s;\n'
          # images : une mémoire à part, gardée d'une version à l'autre. Leur nom contient une empreinte du contenu :
          # une mise à jour ne télécharge que les images nouvelles. Elles arrivent APRÈS le jeu, sans le retarder
          # (à chaque ouverture, on reprend celles qui manquent) ; ensuite tout marche hors ligne.
          'var IMAGES = "images-kvb", IMGS = %s, enCours = null;\n'
          'function chargerImages(){\n'
          '  return enCours || (enCours = caches.open(IMAGES).then(function(c){\n'
          '    return c.keys().then(function(ks){\n'
          '      var la = {}, veut = {};\n'
          '      IMGS.forEach(function(p){ veut[new URL(p, self.registration.scope).href] = 1; });\n'
          '      ks.forEach(function(r){ la[r.url] = 1; });\n'
          '      var file = Object.keys(veut).filter(function(u){ return !la[u]; });\n'
          '      function suite(){ var u = file.shift(); return u ? c.add(u).catch(function(){}).then(suite) : null; }\n'
          '      return Promise.all([suite(), suite(), suite(), suite(), suite(), suite()]).then(function(){\n'
          '        return Promise.all(ks.filter(function(r){ return !veut[r.url]; }).map(function(r){ return c.delete(r); }));\n'
          '      });\n'
          '    });\n'
          '  }).catch(function(){}).then(function(){ enCours = null; }));\n'
          '}\n'
          'self.addEventListener("install", function(e){ e.waitUntil(caches.open(CACHE).then(function(c){ return c.addAll(FILES); }).then(function(){ return self.skipWaiting(); })); });\n'
          # activation : on efface les anciennes versions ; s'il y en avait (= mise à jour), on recharge les pages ouvertes
          # (une seule fois, côté service worker : ne dépend pas du moment où la page a commencé à écouter)
          'self.addEventListener("activate", function(e){ e.waitUntil(caches.keys().then(function(ks){\n'
          '  var old = ks.filter(function(k){ return k !== CACHE && k !== IMAGES; });\n'
          '  return Promise.all(old.map(function(k){ return caches.delete(k); })).then(function(){ return self.clients.claim(); }).then(function(){\n'
          '    if(!old.length) return;\n'
          '    return self.clients.matchAll({ type:"window" }).then(function(cs){ cs.forEach(function(c){ c.navigate(c.url).catch(function(){}); }); });\n'
          '  });\n'
          '})); });\n'
          'self.addEventListener("message", function(e){ if(e.data === "skip") self.skipWaiting(); if(e.data === "images") e.waitUntil(chargerImages()); });\n'
          'self.addEventListener("fetch", function(e){\n'
          '  if(e.request.method !== "GET") return;\n'
          '  e.respondWith(caches.match(e.request, { ignoreSearch:true }).then(function(r){ return r || fetch(e.request); }));\n'
          '});\n') % (version, json.dumps(files), json.dumps(imgs))
    return {'index.html': page, 'manifest.webmanifest': manifest, 'sw.js': sw}


def sans_debug(html):
    """Retire ce qui est entre @debug et @fin-debug : les outils de test (un magasin refuse les fonctions cachées)."""
    html, n = re.subn(r'[ \t]*(?:<!--|/\*) @debug\b.*?@fin-debug (?:-->|\*/)\n', '', html, flags=re.S)
    if n != 3 or any(x in html for x in ('debug-open-btn', 'EXPORT_CONSIGNES', 'DEBUG_CODE')):
        raise SystemExit('Outils de test mal repérés (@debug … @fin-debug)')
    return html


def application(fragment):
    """app/www/ : la page du site, sans service worker ni manifeste, et sans aucune connexion possible.
    Application familiale : les outils de test restent (Réglages, derrière leur code : tout débloquer…) ; --magasin les retire."""
    page = site(fragment)['index.html']
    if '--magasin' in sys.argv:
        page = sans_debug(page)
    page, n = re.subn(r'<script>\n(?:window\.KVB_READY|if\("serviceWorker").*?</script>\n', '', page, flags=re.S)
    page, k = re.subn(r'<link rel="manifest"[^>]*>\n|<link rel="apple-touch-icon"[^>]*>\n', '', page)
    if n != 2 or k != 2 or 'serviceWorker' in page:
        raise SystemExit('Page de l\'application : service worker ou manifeste non retiré')
    csp = ('<meta http-equiv="Content-Security-Policy" content="default-src \'self\'; script-src \'self\' \'unsafe-inline\'; style-src \'self\' \'unsafe-inline\'; '
           'img-src \'self\' data: blob:; connect-src \'self\'; form-action \'none\'; frame-src \'none\'">\n')
    return page.replace('<meta charset="utf-8">\n', '<meta charset="utf-8">\n' + csp, 1)


def config_application():
    """app/capacitor.config.json : le nom affiché sous l'icône suit src/manifest.json. appId ne change JAMAIS (c'est l'identité de l'application installée)."""
    return json.dumps({'appId': 'io.github.jsoudeer.kvb', 'appName': NOM, 'webDir': 'www', 'backgroundColor': '#FFF6F0', 'zoomEnabled': False}, ensure_ascii=False, indent=2) + '\n'


def ecrire_application(fragment):
    www = os.path.join(ROOT, 'app', 'www')
    shutil.rmtree(www, ignore_errors=True)
    for f in ['img/' + n for n in images(fragment)] + pistes(fragment) + font_files() + PRECACHE_ICONS[:1]:
        os.makedirs(os.path.dirname(os.path.join(www, f)), exist_ok=True)
        shutil.copyfile(os.path.join(DOCS, f), os.path.join(www, f))
    with open(os.path.join(www, 'index.html'), 'w', encoding='utf-8', newline='') as f:
        f.write(application(fragment))
    poids = sum(os.path.getsize(os.path.join(d, n)) for d, _, ns in os.walk(www) for n in ns)
    print('app/www écrit : %.1f Mo, version %s.' % (poids / 1e6, json.loads(read('manifest.json'))['version']))


def paquet(nom):
    """Paquet d'une image dans l'artefact : clan et niveau (images-cat-0.js … images-br-2.js)."""
    m = re.match(r'(cat|br)\d+-([12]?)', nom)
    return 'images-%s-%s.js' % (m.group(1), m.group(2) or '0') if m else 'images-ui.js' if nom.startswith('ui-') else 'images-cat-0.js'


def artefact(html):
    """L'artefact Claude : {fichier: texte}. Page complète (index.html n'est qu'un fragment, sans doctype ni viewport) et
    images regroupées en 6 paquets (en publier des centaines une par une serait trop lourd), chargés avant le jeu."""
    paquets = {}
    for nom in images(html):
        with open(os.path.join(DOCS, 'img', nom), 'rb') as f:
            paquets.setdefault(paquet(nom), []).append('KVB_IMG["%s"]="data:image/webp;base64,%s";\n' % (nom, base64.b64encode(f.read()).decode()))
    html = re.sub(r'IMG_BASE\+("[\w.-]+\.webp")', r'KVB_IMG[\1]', html)
    html = re.sub(r'var PISTES=\{.*?\};', 'var PISTES={};', html, flags=re.S)      # pas de pistes audio dans l'artefact : la voix de l'appareil
    if html.count('\n<script>\n') != 1:
        raise SystemExit('Script du jeu introuvable')
    html = html.replace('\n<script>\n', ''.join('\n<script src="%s"></script>' % p for p in sorted(paquets)) + '\n<script>\n')
    head, body = html.split('\n</style>\n\n<div', 1)
    search = ('Jeu éducatif pour le CP et le CE1 : maths, français, découverte du monde et anglais, avec une séance de 10 questions par jour. '
              'Les bonnes réponses donnent des étoiles pour débloquer des personnages kawaii ou brainrot et livrer des batailles de cartes.')
    page = ('<!doctype html>\n<html lang="fr">\n<head>\n<meta charset="utf-8">\n'
            '<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">\n'
            '<style>:root{color-scheme:light;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)}</style>\n'
            + head.replace('</title>\n', '</title>\n<meta name="claude:search" content="%s">\n' % search, 1)
            + '\n</style>\n</head>\n<body>\n<div' + body.rstrip('\n') + '\n</body>\n</html>\n')
    return dict({p: 'window.KVB_IMG = window.KVB_IMG || {};\n' + ''.join(L) for p, L in paquets.items()}, **{'index.html': page})


def main():
    html, out = build()
    if '--page' in sys.argv:
        dest = sys.argv[sys.argv.index('--page') + 1]
        os.makedirs(dest, exist_ok=True)
        for nom, texte in sorted(artefact(html).items()):
            with open(os.path.join(dest, nom), 'w', encoding='utf-8', newline='') as f:
                f.write(texte)
            print('%s : %d octets, sha256 %s' % (nom, len(texte.encode('utf-8')), hashlib.sha256(texte.encode('utf-8')).hexdigest()))
        return
    if '--app' in sys.argv:
        ecrire_application(html)
        return
    wanted = {out: html, os.path.join(ROOT, 'app', 'capacitor.config.json'): config_application()}
    for name, text in site(html).items():
        wanted[os.path.join(DOCS, name)] = text
    missing = [f for f in font_files() + PRECACHE_ICONS + ['img/' + n for n in images(html)] + pistes(html) if not os.path.exists(os.path.join(DOCS, f))]
    if missing:
        raise SystemExit('Fichiers manquants dans docs/ (images : python3 tools/embed.py) : ' + ', '.join(missing))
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
