"""Reclassement proposé (29/12/2026) : écrit la liste complète des deux clans, à passer à `tools/equipe.py appliquer`.
Par clan : 40 gardés = 1 offert, 8 communs, 16 rares, 15 défis ; 18 attaquants, 11 archers, 11 soutiens ; chaque défi du boost porté par 4 personnages.
    python3 wip/equipe-proposition.py <sortie.json>"""
import json, os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'tools'))
import equipe
R = {'A': 'classic', 'R': 'archer', 'S': 'support'}
P = {
 'cats': ['Lavandou A double',
  'Carotin A monnaie|Pétale A moitie|Matchou R complement|Cœurette S complement|Footin A plusgrand|Pinceau R suite|Capyglace S monnaie|Châtaigne A moitie',
  'Gouttelette A complement|Fleurette S partage|Flammèche R double|Chamalou A double|Chabatta S monnaie|Merlinou R table|Potapin S partage|Éclairon A double|Étoilou S table|Super Chaussette A plusgrand|Capuche R boost|Capyjama S heure|Soleillou A heure|Abrachat R table|Toubibou S partage|Rockarotte R suite',
  'Pompitou A complement|Chakura S moitie|Lunapin R heure|Zéphyr R suite|Capybulle S moitie|Wafficier A plusgrand|Corgivre A suite|Chapitaine A monnaie|Aurore A heure|Lapin des Bois R boost|Chavalier A plusgrand|Foudrou R boost|Chamane S partage|Pharachat A table|Chamouraï A boost'],
 'brainrot': ['Baguetto Montone A partage',
  'Waffolo Papero A moitie|Pinguino Gelatino S monnaie|Elefantino Aspiro R boost|Maiale Cuvetto A moitie|Procione Pizzaiolo S partage|Colibrì Girasole R boost|Bruco Trenino A heure|Cammello Divano S heure',
  'Spaghettino Orsetto A complement|Tricheco Teiera S partage|Fenicottero Ombrellone R double|Lama Fisarmonica A suite|Polpo Lampadario S table|Televisiogatto R heure|Aragosta Motocicletta A double|Medusa Carosello S heure|Toro Popcornino R monnaie|Cagnolino Ventilo R boost|Alce Biblioteca S table|Pavone Tavolozza R complement|Ragno Batteria A table|Formichiere Trombone R suite|Giraffa Telescopio R plusgrand|Scorpione Escavatore A complement',
  'MiaoStation 5 A double|Leone Spaghettoni A plusgrand|Tucano Frullatore S partage|Armadillo Mappamondo A moitie|Ippopotamo Lavatrice S moitie|Canguro Distributore R monnaie|Koala Tabletto S table|Struzzo Mongolfiera A plusgrand|Pappagallo Webcammo R double|Rinoceronte Betoniera A complement|Pipistrello Discoteca A boost|Gufo Grammofono S suite|Balena Ondina A plusgrand|Zebra Pianoforte A suite|Gorilla Cassaforte A monnaie'],
}


def proposition():
    eq, out = equipe.lire(), {}
    for clan, groupes in P.items():
        par_nom, l = {s['name']: s for s in eq[clan]}, []
        for g, groupe in enumerate(groupes):
            for k, t in enumerate(groupe.split('|')):
                nom, role, skill = t.rsplit(' ', 2)
                l.append(dict(par_nom.pop(nom), on=True, role=R[role], skill=skill, depart=g == 0, rarity=['rare', 'commun', 'rare', 'defi'][g],
                              challenge=k if g == 3 else -1, pts=[20, 10 + k // 2 + (k == 7), 18 + k // 4 + (k == 15), 20 + k][g]))
        out[clan] = l + [dict(s, on=False, depart=False) for s in par_nom.values()]
    return out


if __name__ == '__main__':
    p = proposition()
    equipe.controler(p)
    json.dump(p, open(sys.argv[1], 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
