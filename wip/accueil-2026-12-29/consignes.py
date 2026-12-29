# Trois propositions d'image d'accueil (16:9, 2K) ; gen.py = envoi à l'API
import gen,sys,json,re
from concurrent.futures import ThreadPoolExecutor
src=open('gen.py').read().replace("'aspectRatio':'1:1','imageSize':'1K','background':'TRANSPARENT'","'aspectRatio':'16:9','imageSize':'2K'")
ns={'__name__':'x'};exec(src.split("if __name__")[0],ns);go=ns['go']
A='/home/user/geometrie/assets/'
eq=json.load(open('prop.json'));ID={s['name']:(c,s['id']) for c,l in eq.items() for s in l}
R=lambda n,l:A+'%s/%s'%ID[n]+(f'_evo{l}' if l else '')+'_full.png'
T="""Key art for the home screen of a cheerful children's game (age 7), 16:9, full-bleed illustration, premium modern mobile game splash art.
The reference images are the REAL characters: images 1 to 3 are the KAWAII team, images 4 to 6 are the BRAINROT team. Keep each one instantly recognisable: same species, colours, face, costume. Kawaii characters keep their soft luminous painted fur and big sparkling eyes; brainrot characters keep their 3D animated film look. Exactly these six characters, each appearing only once, no other character.
It will be seen very small (300 pixels wide): BIG characters filling the frame, large faces, clear silhouettes, strong contrast with a simple background, nobody's face hidden or cropped. Keep the important content away from the outer 5 percent of the picture.
Playful friendly rivalry, joyful, no weapons pointed, nothing scary. %s
Composition: %s
Light and colour: %s"""
N="No text, no letters, no numbers, no logo anywhere."
J={
'acA':(T%("The only text is a round golden emblem with the two letters VS in the centre top; no other text or numbers.","face to face. Kawaii team on the left, brainrot team on the right, the two leaders (image 1 and image 4) in the foreground nose to nose with cheeky grins, their teammates just behind, seen slightly from below. A bright zigzag of golden energy separates the two worlds in the middle.","left world candy pink, lavender and gold sky with soft clouds and hearts; right world electric turquoise, lime and violet with crazy swirls and stars; saturated, bright and fresh, never dark."),[R('Lavandou',2),R('Flammèche',2),R('Cœurette',2),R('Leone Spaghettoni',2),R('MiaoStation 5',2),R('Gorilla Cassaforte',1)]),
'acB':(T%(N,"wild race straight towards the viewer. All six characters burst out of the picture running, flying and jumping, wide-angle dynamic perspective, laughing, the kawaii on the left half and the brainrots on the right half, the closest ones very big, a shower of golden stars around them.","sunny blue sky, rainbow track under their feet, radial speed lines, warm golden light; very bright and happy."),[R('Chavalier',1),R('Étoilou',2),R('Pompitou',1),R('Aragosta Motocicletta',1),R('Cagnolino Ventilo',2),R('Procione Pizzaiolo',1)]),
'acC':(T%(N,"group portrait like an animated film poster. The six characters squeezed together in a tight pyramid, cheek to cheek, looking at us, funny faces, the kawaii on the left and the brainrots on the right, all holding or surrounding one giant glowing golden star in the middle, some simple big colourful 3D geometric shapes (cube, sphere, triangle, cone) floating around.","background split softly from pastel pink on the left to vivid violet and turquoise on the right, big soft glow behind the star, glossy, clean and modern."),[R('Lavandou',2),R('Chamouraï',1),R('Capybulle',1),R('Pipistrello Discoteca',1),R('Koala Tabletto',1),R('Waffolo Papero',1)]),
}
if __name__=='__main__':
  L=sys.argv[1:] or list(J)
  with ThreadPoolExecutor(3) as p: list(p.map(lambda k:go(k,*J[k]),L))
