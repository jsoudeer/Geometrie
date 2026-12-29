#!/usr/bin/env python3
"""Personnages détourés de wip/personnages-2026-12-29/ -> assets/cats/cat36…cat47 (trois niveaux).

    python3 tools/nouveaux.py

Visage : carré recadré (boîte cx, cy, côté en fractions, dans <nom>.json) posé sur le décor de son thème (<nom>-<niveau>.png,
dessinés par la maquette wip/maquette-2026-12-29/), 256 px. En pied : l'image détourée, rognée au contenu, 560 px de haut au plus.
Ensuite : python3 tools/embed.py."""
import json, os
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'wip', 'personnages-2026-12-29')
OUT = os.path.join(ROOT, 'assets', 'cats')
NOMS = ['chataigne', 'chamalou', 'chavalier', 'abrachat', 'chaussette', 'chabatta', 'pimpon', 'corgivre', 'potapin', 'lunapin', 'capybulle', 'capyjama']

if __name__ == '__main__':
    decors = os.path.join(SRC, "decors")
    for i, nom in enumerate(NOMS):
        boites = json.load(open(os.path.join(decors, nom + '.json')))
        for lv, niveau in enumerate(('base', 'evolue', 'ultime')):
            im = Image.open(os.path.join(SRC, '%s-%s.png' % (nom, niveau))).convert('RGBA')
            w, h = im.size
            cx, cy, s = boites[lv]
            box = tuple(round(v) for v in ((cx - s / 2) * w, (cy - s / 2) * h, (cx + s / 2) * w, (cy + s / 2) * h))
            fond = Image.open(os.path.join(decors, '%s-%d.png' % (nom, lv))).convert('RGBA').resize((256, 256), Image.LANCZOS)
            fond.alpha_composite(im.crop(box).resize((256, 256), Image.LANCZOS))
            base = os.path.join(OUT, 'cat%d%s' % (36 + i, '_evo%d' % lv if lv else ''))
            fond.convert('RGB').save(base + '.png', optimize=True)
            plein = im.crop(im.getchannel('A').point(lambda a: 255 if a > 12 else 0).getbbox())
            plein.thumbnail((560, 560), Image.LANCZOS)
            plein.save(base + '_full.png', optimize=True)
