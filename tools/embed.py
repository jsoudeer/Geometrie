#!/usr/bin/env python3
"""Régénère src/js/images-data.js à partir des illustrations de assets/.

Pour chaque personnage qui a DEUX fichiers dans assets/cats/ ou assets/brainrot/ :
    <id>.png        le visage (carré)
    <id>_full.png   le personnage en pied, détouré
(+ facultatif : <id>_evo1.png / <id>_evo1_full.png, <id>_evo2… : images des évolutions, voir tools/nouveaux.py)
le script écrit les images du jeu en WebP dans docs/img/ (un fichier par image, avec une empreinte du contenu
dans le nom : une image inchangée garde son nom et n'est pas retéléchargée), efface celles qui ne servent plus,
écrit leur liste dans src/js/images-data.js, puis relance tools/build.py.

    python3 tools/embed.py

Procédure complète pour ajouter des personnages : voir HISTORIQUE.md §5
(les images brutes vont dans wip/, tools/proc.py les détoure, puis on dépose
les paires <id>.png / <id>_full.png dans assets/, puis on lance ce script).
"""
import glob, hashlib, io, os, subprocess, sys
from concurrent.futures import ProcessPoolExecutor
import equipe
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'src', 'js', 'images-data.js')
IMG = os.path.join(ROOT, 'docs', 'img')


def ecrire(nom, im, **kw):
    """Écrit docs/img/<nom>-<empreinte>.webp ; renvoie (code JS de son adresse, octets, nom du fichier)."""
    bio = io.BytesIO()
    im.save(bio, 'WEBP', **kw)
    data = bio.getvalue()
    fichier = '%s-%s.webp' % (nom, hashlib.sha1(data).hexdigest()[:8])
    chemin = os.path.join(IMG, fichier)
    if not os.path.exists(chemin):
        with open(chemin, 'wb') as f:
            f.write(data)
    return 'IMG_BASE+"%s"' % fichier, len(data), fichier


def ids_with_pair():
    """Personnages illustrés : <id>.png (visage) obligatoire, <id>_full.png (en pied) facultatif."""
    found, actifs = [], {s['id'] for clan in equipe.lire().values() for s in clan if s['on']}   # retirés du jeu : pas embarqués
    for side in ('cats', 'brainrot'):
        for face in sorted(glob.glob(os.path.join(ROOT, 'assets', side, '*.png'))):
            cid = os.path.basename(face)[:-4]
            if '_' in cid or cid not in actifs:
                continue   # _full, _evo1… : rangés avec leur personnage
            found.append((cid, side))
    # cats d'abord (cat01…), puis brainrot (br01…), comme dans le catalogue
    return sorted(found, key=lambda t: (t[1] != 'cats', t[0]))


def personnage(arg):
    """Écrit toutes les images d'un personnage : (ligne JS, octets, fichiers)."""
    cid, side = arg
    faits = []

    def img(suffixe, im, **kw):
        faits.append(ecrire(cid + '-' + suffixe, im, method=6, **kw))
        return faits[-1][0]

    def en_pied(im):
        return im.resize((round(im.width * 400 / im.height), 400), Image.LANCZOS)

    base = os.path.join(ROOT, 'assets', side, cid)
    rec = 'f:' + img('f', Image.open(base + '.png').convert('RGB'), quality=80)
    if os.path.exists(base + '_full.png'):   # sans image en pied : le jeu compose le visage sur un corps générique
        rec += ',u:' + img('u', en_pied(Image.open(base + '_full.png').convert('RGBA')), quality=78)
    # images d'évolution (facultatives) : <id>_evo1.png / <id>_evo1_full.png (Évolué), _evo2 (Ultime) ; voir tools/nouveaux.py
    for lv in (1, 2):
        ef = base + '_evo%d.png' % lv
        if not os.path.exists(ef):
            continue
        eu = base + '_evo%d_full.png' % lv
        plein = Image.open(eu if os.path.exists(eu) else ef)
        detoure = plein.mode == 'RGBA'   # personnage détouré (t:1 dans le jeu) : gardé transparent
        # sinon fond sombre étincelant gardé (bords fondus en CSS : .evo-art-img), sans transparence : bien plus léger
        rec += ',e%d:{f:%s,u:%s%s}' % (
            lv, img('%df' % lv, Image.open(ef).convert('RGB'), quality=74),
            img('%du' % lv, en_pied(plein if detoure else plein.convert('RGB')), quality=60, alpha_quality=40),
            ',t:1' if detoure else '')
    return '"%s":{%s}' % (cid, rec), sum(f[1] for f in faits), [f[2] for f in faits]


os.makedirs(IMG, exist_ok=True)
with ProcessPoolExecutor() as ex:   # même résultat qu'à la suite, plus vite
    faits = list(ex.map(personnage, ids_with_pair()))
splash = ecrire('accueil', Image.open(os.path.join(ROOT, 'assets', 'branding', 'splash.png')).convert('RGB'), quality=80, method=6)
utiles = {splash[2]}.union(*(f[2] for f in faits))
for vieux in set(os.listdir(IMG)) - utiles:
    os.remove(os.path.join(IMG, vieux))

with open(OUT, 'w', encoding='utf-8', newline='') as f:
    f.write("  // Adresses des images du jeu (docs/img) : visage 'f' et plein pied détouré 'u' ; e1 / e2 = évolutions.\n"
            "  // IMG_BASE est adapté par tools/build.py pour le site installable et l'artefact.\n"
            "  // FICHIER GÉNÉRÉ par tools/embed.py à partir de assets/ : ne pas modifier à la main.\n"
            '  var IMG_BASE="docs/img/";\n'
            '  var CUSTOM_IMG={' + ',\n'.join(f[0] for f in faits) + '};\n'
            '  var SPLASH_IMG=' + splash[0] + ';\n')
print('%d personnages, %d images, %d Ko dans docs/img' % (len(faits), len(utiles), (splash[1] + sum(f[1] for f in faits)) // 1024))
subprocess.run([sys.executable, os.path.join(ROOT, 'tools', 'build.py')], check=True)
