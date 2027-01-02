#!/usr/bin/env python3
"""Pistes audio enregistrées : écrit src/js/socle/audio-data.js d'après les fichiers de docs/audio/.

    python3 tools/audio.py          à lancer après avoir ajouté ou retiré une piste, puis tools/build.py

Une piste = docs/audio/<langue>/<nom>.mp3 (langue : fr ou en). Le nom est le texte dit, en minuscules, sans accents, le reste
remplacé par des tirets : « How are you? » → en/how-are-you.mp3 (pisteNom, voix.js). Voir AUDIO.md.
"""
import json, os, re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DOSSIER = os.path.join(ROOT, 'docs', 'audio')


def pistes():
    out = []
    for langue in ('fr', 'en'):
        d = os.path.join(DOSSIER, langue)
        for f in sorted(os.listdir(d)) if os.path.isdir(d) else []:
            if not re.fullmatch(r'[a-z0-9-]+\.mp3', f):
                raise SystemExit('Nom de piste incorrect : %s/%s (minuscules sans accents, chiffres et tirets, .mp3)' % (langue, f))
            out.append('%s/%s' % (langue, f[:-4]))
    return out


if __name__ == '__main__':
    p = os.path.join(ROOT, 'src', 'js', 'socle', 'audio-data.js')
    with open(p, encoding='utf-8') as f:
        s = f.read()
    l = pistes()
    s = re.sub(r'var PISTES=\{.*?\};', lambda m: 'var PISTES=' + json.dumps({k: 1 for k in l}, separators=(',', ':')) + ';', s, flags=re.S)
    with open(p, 'w', encoding='utf-8') as f:
        f.write(s)
    print('%d piste(s) audio.' % len(l))
