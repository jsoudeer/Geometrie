#!/usr/bin/env python3
"""Personnages détourés de wip/ -> assets/ (trois niveaux) : douze Kawaii (cat36…cat47), douze Brainrots (br36…br47),
puis la série 3, douze de chaque (cat48…cat59, br48…br59), et les évolutions des anciens.

    python3 tools/nouveaux.py [cats|brainrot]      sans argument : les deux clans

Visage : carré recadré (boîte cx, cy, côté en fractions de l'image) posé sur le décor de son thème, 256 px. Décors dessinés par la
maquette wip/maquette-2026-12-29/. En pied : l'image détourée, rognée au contenu, 560 px au plus. Ensuite : python3 tools/embed.py."""
import json, os, sys
from concurrent.futures import ProcessPoolExecutor
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CATS = ['chataigne', 'chamalou', 'chavalier', 'abrachat', 'chaussette', 'chabatta', 'pimpon', 'corgivre', 'potapin', 'lunapin', 'capybulle', 'capyjama']
BRAINROT = ['ippo', 'feni', 'polpo', 'toro', 'lama', 'zebra', 'rino', 'tucano', 'pipi', 'bruco', 'trico', 'cangu']


def travaux(clan):
    """(image, décor, boîte, sortie) pour chaque personnage et chaque niveau."""
    src = os.path.join(ROOT, 'wip', 'personnages-2026-12-29' if clan == 'cats' else 'brainrots-2026-12-29')
    decors = os.path.join(src, 'decors')
    cadres = None if clan == 'cats' else json.load(open(os.path.join(decors, 'cadres.json')))
    for i, nom in enumerate(CATS if clan == 'cats' else BRAINROT):
        decor, boites = (cadres[nom]['decor'], cadres[nom]['boites']) if cadres else (nom, json.load(open(os.path.join(decors, nom + '.json'))))
        for lv, niveau in enumerate(('base', 'evolue', 'ultime')):
            sortie = '%s%d%s' % ('cat' if clan == 'cats' else 'br', 36 + i, '_evo%d' % lv if lv else '')
            yield os.path.join(src, '%s-%s.png' % (nom, niveau)), os.path.join(decors, '%s-%d.png' % (decor, lv)), boites[lv], os.path.join(ROOT, 'assets', clan, sortie)
    # série 3 : mêmes décors que les Brainrots de la série 2, ordre et cadrages dans cadres.json
    src = os.path.join(ROOT, 'wip', 'serie3-2026-12-29')
    for i, (nom, c) in enumerate(json.load(open(os.path.join(src, 'cadres.json')))[clan].items()):
        for lv, niveau in enumerate(('base', 'evolue', 'ultime')):
            sortie = '%s%d%s' % ('cat' if clan == 'cats' else 'br', 48 + i, '_evo%d' % lv if lv else '')
            yield (os.path.join(src, '%s-%s.webp' % (nom, niveau)), os.path.join(ROOT, 'wip', 'brainrots-2026-12-29', 'decors', '%s-%d.png' % (c['decor'], lv)),
                   c['boites'][lv], os.path.join(ROOT, 'assets', clan, sortie))
    # évolutions ajoutées aux anciens (images de base inchangées) : { id: { decor, boites: { niveau: boîte } } }
    src = os.path.join(ROOT, 'wip', 'evolutions-2026-12-29')
    for cid, c in json.load(open(os.path.join(src, 'cadres.json'))).items():
        if cid.startswith('cat') == (clan == 'cats'):
            for lv, boite in c['boites'].items():
                yield (os.path.join(src, '%s-%s.webp' % (cid, lv)), os.path.join(ROOT, 'wip', 'brainrots-2026-12-29', 'decors', '%s-%s.png' % (c['decor'], lv)),
                       boite, os.path.join(ROOT, 'assets', clan, '%s_evo%s' % (cid, lv)))


def fabriquer(t):
    image, decor, (cx, cy, s), base = t
    im = Image.open(image).convert('RGBA')
    w, h = im.size
    box = tuple(round(v) for v in ((cx - s / 2) * w, (cy - s / 2) * h, (cx + s / 2) * w, (cy + s / 2) * h))
    fond = Image.open(decor).convert('RGBA').resize((256, 256), Image.LANCZOS)
    fond.alpha_composite(im.crop(box).resize((256, 256), Image.LANCZOS))
    fond.convert('RGB').save(base + '.png', optimize=True)
    plein = im.crop(im.getchannel('A').point(lambda a: 255 if a > 12 else 0).getbbox())
    plein.thumbnail((560, 560), Image.LANCZOS)
    plein.save(base + '_full.png', optimize=True)


if __name__ == '__main__':
    clans = sys.argv[1:] or ['cats', 'brainrot']
    if set(clans) - {'cats', 'brainrot'}: raise SystemExit(__doc__)
    with ProcessPoolExecutor() as ex:
        list(ex.map(fabriquer, [t for c in clans for t in travaux(c)]))
