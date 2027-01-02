#!/usr/bin/env python3
"""L'équipe du jeu : src/js/personnages/equipe.js (qui est dans le jeu, ordre, rôle, défi du boost, obtention, points).

    python3 tools/equipe.py appliquer <reglages.json>   reporte les choix de la page de réglages, vérifie, refait le jeu
    python3 tools/equipe.py page <dossier>              fabrique la page de réglages (index.html, equipe.json, 3 planches d'images) à publier
    python3 tools/equipe.py verifier                    vérifie seulement src/js/personnages/equipe.js

reglages.json : { "cats": [ {id, on, name, role, skill, rarity, challenge, pts, depart}… ], "brainrot": […] } ; l'ordre de la
liste est l'ordre dans le jeu ; un champ absent garde sa valeur ; un personnage absent garde sa place à la fin."""
import json, os, re, shutil, subprocess, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FICHIER = os.path.join(ROOT, 'src', 'js', 'personnages', 'equipe.js')
CHAMPS = ['id', 'on', 'name', 'role', 'skill', 'rarity', 'challenge', 'pts', 'depart', 'colorIdx', 'accessory']
MODIFIABLES = CHAMPS[1:9]
ROLES = {'classic': 'attaquant', 'support': 'soutien', 'archer': 'archer'}
ENTETE = """  /* ===================== L'ÉQUIPE : TOUS LES PERSONNAGES =====================
     Une ligne par personnage, dans l'ordre d'affichage du jeu. Écrit par tools/equipe.py (page de réglages) ;
     modifiable à la main, puis `python3 tools/embed.py`.
       on        false = retiré du jeu (images non embarquées ; s'il avait été gagné, il revient en le remettant)
       role      classic (attaquant), support (soutien), archer
       skill     défi de maths posé en Bataille avant un boost (SKILLS, competences.js)
       rarity    commun (10 ⭐), rare (20 ⭐) ou defi : il se gagne avec le défi n° challenge (0 à 14), sinon -1
       pts       points de base ; depart = offert au début (un par clan)
       colorIdx, accessory   dessin de secours, sans image */
"""


def lire():
    s = open(FICHIER, encoding='utf-8').read()
    return json.loads(s[s.index('var EQUIPE = ') + 13:s.rindex(';')])


def ecrire(eq):
    lignes = ['"%s": [\n%s\n  ]' % (clan, ',\n'.join('    ' + json.dumps({k: s[k] for k in CHAMPS}, ensure_ascii=False) for s in eq[clan]))
              for clan in ('cats', 'brainrot')]
    with open(FICHIER, 'w', encoding='utf-8', newline='') as f:
        f.write(ENTETE + '  var EQUIPE = {\n  ' + ',\n  '.join(lignes) + '\n  };\n')


def competences():
    s = open(os.path.join(ROOT, 'src', 'js', 'personnages', 'competences.js'), encoding='utf-8').read()
    return [dict(zip(('id', 'icon', 'name', 'theme', 'desc'), (v.replace("\\'", "'") for v in m))) for m in re.findall(
        r"id:'(\w+)', icon:'([^']+)', name:'([^']+)', theme:'((?:[^'\\]|\\.)+)',\s*desc:'((?:[^'\\]|\\.)+)'", s)]


def verifier(eq):
    err, skills, noms, ids = [], {c['id'] for c in competences()}, set(), set()
    for clan, l in eq.items():
        actifs = [s for s in l if s['on']]
        for s in l:
            q = s['name'] or s['id']
            if s['id'] in ids: err.append('%s est en double' % s['id'])
            ids.add(s['id'])
            if type(s['on']) is not bool or type(s['depart']) is not bool: err.append('%s : on et depart valent vrai ou faux' % q)
            if type(s['name']) is not str or not 1 <= len(s['name'].strip()) <= 26 or re.search(r'[<>&"\\]', s['name']): err.append('%s : nom vide, trop long ou avec un signe interdit' % q)
            if s['role'] not in ROLES: err.append('%s : rôle inconnu' % q)
            if s['skill'] not in skills: err.append('%s : défi du boost inconnu' % q)
            if s['rarity'] not in ('commun', 'rare', 'defi'): err.append('%s : obtention inconnue' % q)
            if type(s['pts']) is not int or not 5 <= s['pts'] <= 60: err.append('%s : points entre 5 et 60' % q)
            if type(s['challenge']) is not int or not (0 <= s['challenge'] <= 14 if s['rarity'] == 'defi' else s['challenge'] == -1): err.append('%s : numéro de défi incohérent' % q)
        for s in actifs:
            if s['name'] in noms: err.append('le nom %s est pris deux fois' % s['name'])
            noms.add(s['name'])
        for r, nom in ROLES.items():
            if sum(s['role'] == r for s in actifs) < 3: err.append('%s : il faut au moins 3 personnages « %s »' % (clan, nom))
        d = [s['challenge'] for s in actifs if s['rarity'] == 'defi']
        if len(d) != len(set(d)): err.append('%s : deux personnages pour le même défi' % clan)
        dep = [s for s in l if s['depart']]
        if len(dep) != 1 or not dep[0]['on'] or dep[0]['rarity'] == 'defi': err.append('%s : il faut un personnage offert au départ, gardé et hors défi' % clan)
    return err


def controler(eq):
    err = verifier(eq)
    if err:
        raise SystemExit('Équipe refusée, rien n\'est écrit :\n- ' + '\n- '.join(err))


def appliquer(chemin):
    nouveau, eq = json.load(open(chemin, encoding='utf-8')), lire()
    for clan in ('cats', 'brainrot'):
        avant = {s['id']: s for s in eq[clan]}
        inconnus = [r['id'] for r in nouveau.get(clan, []) if r['id'] not in avant]
        if inconnus: raise SystemExit('Personnages inconnus : ' + ', '.join(inconnus))
        ordre = [dict(avant[r['id']], **{k: r[k] for k in MODIFIABLES if k in r}) for r in nouveau.get(clan, [])]
        vus = {s['id'] for s in ordre}
        for i, s in enumerate(ordre + [s for s in eq[clan] if s['id'] not in vus], 1):
            a = avant[s['id']]
            diff = ['%s : %s → %s' % (k, a[k], s[k]) for k in MODIFIABLES if a[k] != s[k]]
            if diff: print('%s (%s) %s' % (s['name'], s['id'], ' ; '.join(diff)))
        eq[clan] = ordre + [s for s in eq[clan] if s['id'] not in vus]
    controler(eq)
    ecrire(eq)
    subprocess.run([sys.executable, os.path.join(ROOT, 'tools', 'embed.py')], check=True)


def page(dest):
    from PIL import Image
    eq = lire()
    os.makedirs(dest, exist_ok=True)
    shutil.copy(os.path.join(ROOT, 'tools', 'equipe.html'), os.path.join(dest, 'index.html'))
    # visages : une planche de 10 colonnes (128 px) ; vues en pied : une planche par clan, 12 colonnes (300 px). s['v'], s['p'] = rang.
    tous = [(clan, s) for clan in eq for s in eq[clan]]
    visages = Image.new('RGB', (1280, 128 * -(-len(tous) // 10)))
    for n, (clan, s) in enumerate(tous):
        s['v'] = n
        im = Image.open(os.path.join(ROOT, 'assets', clan, s['id'] + '.png')).convert('RGB').resize((128, 128), Image.LANCZOS)
        visages.paste(im, (n % 10 * 128, n // 10 * 128))
    visages.save(os.path.join(dest, 'visages.webp'), quality=80)
    for clan, l in eq.items():
        vues = []
        for s in l:
            base = os.path.join(ROOT, 'assets', clan, s['id'])
            f = [f for f in (base + '_full.png' if os.path.exists(base + '_full.png') else base + '.png', base + '_evo1_full.png', base + '_evo2_full.png') if os.path.exists(f)]
            s['p'], s['vues'] = len(vues), len(f)
            vues += f
        planche = Image.new('RGBA', (3600, 300 * -(-len(vues) // 12)))
        for i, f in enumerate(vues):
            im = Image.open(f).convert('RGBA')
            im.thumbnail((296, 296), Image.LANCZOS)
            planche.alpha_composite(im, (i % 12 * 300 + (300 - im.width) // 2, i // 12 * 300 + 298 - im.height))
        planche.save(os.path.join(dest, 'vues-%s.webp' % clan), quality=76, alpha_quality=70)
    defis = []
    for k in range(15):
        n = ['Facile', 'Moyen', 'Difficile'][k // 4 if k < 12 else k - 12]
        defis.append('Chrono %s, %d min' % (n, [1, 2, 3, 5][k % 4]) if k < 12 else 'Série sans faute de %d' % [20, 25, 30][k - 12])
    with open(os.path.join(dest, 'equipe.json'), 'w', encoding='utf-8') as f:
        json.dump([{'equipe': eq, 'competences': competences(), 'defis': defis}], f, ensure_ascii=False)
    print('Page de réglages écrite : ' + dest)


if __name__ == '__main__':
    a = sys.argv[1:]
    if a[:1] == ['appliquer'] and len(a) == 2: appliquer(a[1])
    elif a[:1] == ['page'] and len(a) == 2: page(a[1])
    elif a == ['verifier']: controler(lire()); print('Équipe valide.')
    else: raise SystemExit(__doc__)
