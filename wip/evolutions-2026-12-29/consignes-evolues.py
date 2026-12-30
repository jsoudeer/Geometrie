# Évolués de cat01 à cat12 refaits sans fond (e1 = consignes.py)
from e1 import *
Z={
'cat01':"a lavender and white fluffy kitten with a starry night coat, starry blue eyes, plume tail; glowing blue starlight along the fur and a few stars",
'cat02':"a pink and white kitten with a big glittering pink bow and a delicate necklace; floating hearts and rose petals. Show the whole body with all paws and the tail",
'cat03':"a very fluffy white kitten with soft pink patches, a pink bow with a crystal, a thick rose fur collar; floating petals",
'cat04':"a salmon-pink kitten with golden star markings and happily closed eyes, standing, holding a crystal star sceptre; pink shooting stars. Show the whole body with both feet and the tail",
'cat05':"a white and orange tabby kitten with an orange neckerchief running very fast, orange lightning trailing behind. Keep the white and orange fur of image 1. NOT muscular, no suit, no emblem: a cute round chubby kitten with a cheeky happy smile",
'cat06':"a silvery blue tabby kitten leaping out of sparkling blue water with splashes",
'cat07':"a grey tabby kitten tennis player with a white visor and white outfit hitting a ball with a big racket, green energy trails, two glowing tennis balls",
'cat08':"a dark grey kitten in a black hooded cloak with brown leather belts, holding a glowing violet potion, violet smoke ribbons; bright violet rim light so that the dark fur and cloak read clearly on any background. No runes, no letters",
'cat09':"a grey and white tabby kitten football supporter, black shirt with a football, black and white scarf, both arms raised, laughing; confetti and two small sparkling footballs",
'cat10':"a cream-beige kitten wizard with a big violet hat with gems and a violet cape, casting a glowing violet orb between the front paws, determined little frown; violet and gold magic ribbons. No runes, no letters",
'cat11':"a cream and beige tabby kitten sitting among big glowing pink and lilac flowers, soft petals floating",
'cat12':"a fiery orange fluffy kitten made of flames, sitting and waving one paw, happy open mouth, big flaming tail, bright flames around",
}
def job3(k):
  return (k+'-e2',f"Image 2 is the evolved form, level 2, of an original character: {Z[k]}. Image 1 is its level 1. Redraw image 2 as a clean isolated character cut-out on a fully transparent background: same individual, same pose, same colours, same clothes and markings, same luminous painted rendering. Remove the black background completely: no black halo, no dark backdrop, no ground, no floor reflection. The glowing effects stay close to the character as bright, solid, colourful shapes that also look good on a light background.{X}{M}\nVery big round head, chubby little body, short limbs, complete body, nothing cropped.\n{FE}",[P(k),G+k+'-e.png'])
if __name__=='__main__':
  prep();run([job3(k) for k in (sys.argv[1:] or Z)])

# ---- reprise d'Éclairon
from f1 import *
run([('cat05-e2',f"Image 1 is level 1 of an original character: a white and orange tabby kitten with an orange neckerchief, theme lightning speed. Image 2 is its level 3 (ultimate). Draw the same individual as its level 2, between the two: use the luminous, softly painted, detailed fur rendering and sparkling amber eyes of image 2 (NOT the flat cartoon outlines of image 1), but simpler than image 2: no armour, no ear crests, only the orange neckerchief, now long and flying in the wind. NEW POSE: running very fast in three-quarter side view, front paw stretched forward, back legs pushing, cheeky happy smile, golden-orange lightning bolts trailing behind the body and tail. Isolated character on a fully transparent background, no dark halo, no ground.{X}{M}\nVery big round head, chubby little body, short limbs, complete body, nothing cropped. NOT muscular.\n{FL}\n{FE}",[P('cat05'),G+'cat05-u.png'])])
