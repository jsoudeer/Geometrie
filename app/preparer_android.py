#!/usr/bin/env python3
"""Après `cap add android` : icône et écran d'ouverture du jeu, numéro de version (src/manifest.json).

    python3 app/preparer_android.py
"""
import json, os, re
from PIL import Image

ICI = os.path.dirname(os.path.abspath(__file__))
RES = os.path.join(ICI, 'android', 'app', 'src', 'main', 'res')
ICONES = os.path.join(ICI, '..', 'docs', 'icons')
FOND = '#FFF6F0'

pleine = Image.open(os.path.join(ICONES, 'icon-512.png')).convert('RGBA')
detouree = Image.open(os.path.join(ICONES, 'maskable-512.png')).convert('RGBA')
TAILLES = {'mdpi': 48, 'hdpi': 72, 'xhdpi': 96, 'xxhdpi': 144, 'xxxhdpi': 192}
for nom, t in TAILLES.items():
    d = os.path.join(RES, 'mipmap-' + nom)
    for f in ('ic_launcher.png', 'ic_launcher_round.png'):
        pleine.resize((t, t), Image.LANCZOS).save(os.path.join(d, f))
    detouree.resize((t * 108 // 48, t * 108 // 48), Image.LANCZOS).save(os.path.join(d, 'ic_launcher_foreground.png'))
for racine, _, fichiers in os.walk(RES):
    for f in fichiers:
        if f != 'splash.png':
            continue
        p = os.path.join(racine, f)
        l, h = Image.open(p).size
        c = min(l, h) // 3
        ecran = Image.new('RGB', (l, h), FOND)
        i = pleine.resize((c, c), Image.LANCZOS)
        ecran.paste(i, ((l - c) // 2, (h - c) // 2), i)
        ecran.save(p)

version = json.load(open(os.path.join(ICI, '..', 'src', 'manifest.json'), encoding='utf-8'))['version']
a, b, c = (int(x) for x in version.split('.'))
g = os.path.join(ICI, 'android', 'app', 'build.gradle')
s = open(g, encoding='utf-8').read()
s, n = re.subn(r'versionCode \d+', 'versionCode %d' % (a * 10000 + b * 100 + c), s)
s, m = re.subn(r'versionName "[^"]*"', 'versionName "%s"' % version, s)
if n != 1 or m != 1:
    raise SystemExit('build.gradle : numéro de version introuvable')
open(g, 'w', encoding='utf-8').write(s)
print('Android prêt : version %s, icônes et écran d\'ouverture en place.' % version)
