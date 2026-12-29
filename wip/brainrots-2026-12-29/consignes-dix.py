import sys,json,os
from gen import go
from concurrent.futures import ThreadPoolExecutor
G='gen/'
from b1 import END
from b2 import ST
# id: (nom, quoi, identité/fusion, geste de base, yeux, évolué, ultime)
C={
'polpo':('Polpo Lampadario','an OCTOPUS fused with a crystal CHANDELIER',
 'Round soft purple-blue octopus head; its eight curling tentacles ARE the brass arms of the chandelier, each tip holding a small glowing light bulb with a tiny lampshade; strings of crystal drops hang between the tentacles; a short brass chain and ceiling hook sprout from the top of its head','standing on two tentacles, one bulb flickering, looking cross-eyed at a bulb that has just gone out','big round GREEN eyes',
 'dancing a wild flamenco on two tentacles, the six others whipping in a spiral around the body; bulbs shine in turquoise, pink and gold; crystals turned into glowing sapphires; skin shimmering with luminous spots; garlands of light swirl around',
 'floating like a majestic star at the centre of its own light: twice as many crystal garlands, tentacles spread in a perfect radiant fan, gold and rose-gold arms with candles and bulbs, a crown of crystals, a sumptuous bell-shaped skirt of diamonds, prismatic rainbow beams and sparkling dust'),
'toro':('Toro Popcornino','a BULL fused with a vintage POPCORN MACHINE',
 'Stocky reddish-brown bull head with cream horns and a gold nose ring; its torso IS a red and gold vintage popcorn cart: big glass box belly full of popping popcorn, striped red-and-white awning as its shoulders, two spoked cart wheels instead of hind legs, two sturdy bull front legs with hooves','holding its breath with puffed cheeks as popcorn bursts out of its ears and nostrils','BROWN eyes',
 'charging forward on its spinning wheels leaning into a curve, head down, laughing; horns turned into golden caramel, glass belly glowing orange like a furnace, a jet of popcorn shooting from the back like a rocket, melted butter ribbons and popcorn swirling around',
 'rearing up like a circus king, front hooves thrown up: a huge mane and beard made of fluffy popcorn, a big-top circus tent as cape in red and gold stripes, horns of glowing caramel spiralling upward, golden wheels, volcano of golden popcorn erupting behind and forming a halo with star-shaped sparks'),
'lama':('Lama Fisarmonica','a LLAMA fused with an ACCORDION',
 'Fluffy cream llama head with a shaggy fringe and big front teeth; its long body IS an accordion: red pleated bellows stretched between a front end with black-and-white piano keys on the chest and a rear end with round pearl buttons on the hip; four woolly legs; small woolly tail','bellows stretched too long and sagging in the middle, front legs and hind legs walking in different directions, confused smile','BLUE eyes',
 'in mid-jump doing the splits, bellows bent in a huge arch like a rainbow, singing loudly with the fringe flying; bellows now with multicoloured folds glowing from inside, golden keys, pompoms on ears and legs, ribbons of luminous air and colourful sparks spiralling around',
 'standing upright on hind legs like a rock star, back arched, with SIX fan-shaped bellows unfolding behind it like peacock wings in sunset colours, majestic mane of curled golden wool, keyboard belt shining, mirror-bead poncho with fringes, crown of small brass bells, waves of coloured light'),
'zebra':('Zebra Pianoforte','a ZEBRA fused with a GRAND PIANO',
 'Zebra head whose mane is made of black and white PIANO KEYS standing up; its black stripes continue as piano keys along the neck and flank; its body IS a glossy black grand piano with the curved lid raised on its back like a wing, golden strings visible inside; three zebra legs ending in polished hooves with small brass casters and a normal tufted tail','very posh pose with one front hoof lifted, but one key of its mane has popped out like a spring and it glances at it, embarrassed','HAZEL eyes',
 'galloping at full speed, keys of the mane flying in a wave, laughing; the piano body is now midnight blue with golden stripes that glow, lid open like a real wing, strings vibrating with light, a flowing ribbon made of piano keys spiralling around the body',
 'winged like a pegasus: TWO huge piano lids open as wings lined with golden strings, body in white and gold lacquer with rainbow-glowing stripes, a very long mane and tail made of cascading piano keys, a candelabra as crown, rearing proudly, a spiral staircase of luminous keys turning around it'),
'rino':('Rinoceronte Betoniera','a RHINOCEROS fused with a CEMENT MIXER TRUCK',
 'Grey wrinkled rhinoceros head with one big horn painted with orange and white stripes like a traffic cone; its body IS a cement mixer: a big tilted rotating drum with spiral orange and yellow stripes on its back, on a small chassis with a ladder on the side; four massive rhino legs; two orange beacon lights as ears tips','trying to stop but skidding, cheeks shaking, a dollop of wet cement dropped on its nose','BLACK shiny eyes',
 'skating joyfully on a wave of glittering liquid cement with one leg in the air; drum spinning so fast it glows orange with light trails, beacons shining, exhaust pipes blowing coloured smoke rings, horn now chrome with neon stripes, fresh concrete splashes in bright colours around',
 'colossal builder king standing on its hind legs with fists on hips and chest out: golden drum like a rising sun behind its shoulders, horn as a jewelled golden drill-shaped cone, armour made of orange road signs without writing and shiny bolts, crown of tiny traffic cones, a swirling ring of rainbow concrete and floating bricks around it'),
'tucano':('Tucano Frullatore','a TOUCAN fused with a BLENDER',
 'Toucan head with an enormous orange, yellow and red beak and black feathers; its body IS a kitchen blender: a tall transparent glass jug with a handle, filled with swirling pink and orange fruit smoothie and pieces of strawberry, kiwi and banana, on a mint-green motor base with chrome buttons; two small black wings; two blue bird feet; a drinking straw stuck in its head feathers','hiccuping, whole jug shaking, the lid jumping off its head with a splash of smoothie','YELLOW eyes with a blue ring',
 'spinning on itself like a tornado dancer, wings spread, beak wide open with joy; jug overflowing in a spiral of glowing tropical juice in three colours, floating fruit slices orbiting around, wing feathers now lime, pink and turquoise, tiny paper umbrella and orange slice on the head',
 'tropical emperor: enormous carnival headdress of rainbow feathers, pineapple leaves and fruit, jug in carved crystal with a glowing galaxy of juice, golden motor base, giant wings fully spread with feathers fading from emerald to magenta, triumphant pose on one leg, fountains of shining juice arching on both sides'),
'pipi':('Pipistrello Discoteca','a BAT fused with a DISCO BALL',
 'Small round bat whose spherical body IS a silver mirror disco ball made of little square mirrors; cute dark violet furry bat head with huge ears and two tiny white fangs; thin violet bat wings with mirror tiles along the edges; two little feet wearing white roller skates; pink star-shaped glasses pushed up on its forehead','striking a disco pose with one wing pointing to the sky but slipping on its roller skates','big ORANGE eyes',
 'gliding low on its skates in a powerful curve, wings wide open and glowing with neon magenta and cyan, star glasses on the nose, mirrors turned into multicoloured glowing tiles, light beams and coloured squares of light spinning around, headphones between the ears',
 'supreme king of the dance floor, hovering with four immense stained-glass bat wings in magenta, violet, cyan and gold, mirror body turned golden, mirror-ball crown with three small disco balls, long glitter cape, arms of light radiating all around like a sunburst, confident singing face'),
'bruco':('Bruco Trenino','a CATERPILLAR fused with a TOY STEAM TRAIN',
 'Long chubby green caterpillar crawling: its head has round cheeks, two antennae ending in small signal lamps and a black steam locomotive chimney on top; its round segments ARE the little wooden wagons of the train, painted red, yellow, blue and orange, each with red wheels and tiny caterpillar feet, joined by golden couplings; body curved in an S so the whole train fits','puffing hard with effort, cheeks red, the last wagon going the wrong way','big BLUE eyes',
 'roaring forward in a dramatic loop-the-loop curve like a roller coaster, the whole body making one big spiral, mouth wide open with excitement; wagons in shiny metallic colours with lit windows, golden wheels throwing sparks, thick rainbow smoke from the chimney, small transparent wings starting to grow',
 'transformed into a magnificent BUTTERFLY-TRAIN: locomotive head, body of golden wagons hanging in an elegant curve, four gigantic butterfly wings like stained-glass station windows with clockwork patterns in blue, orange and gold, chimney like a crown, rainbow steam forming a halo, glowing sparks'),
'trico':('Tricheco Teiera','a WALRUS fused with a TEAPOT',
 'Fat jolly walrus whose round belly and body ARE a glossy white porcelain teapot painted with blue flowers; one flipper is the curved SPOUT, the other flipper is on its hip and forms the round HANDLE; brown walrus head with a huge bushy moustache and two porcelain tusks; the teapot lid with its round knob sits on its head like a little hat; tail flippers at the bottom; steam coming out','extremely polite, pinky up, but tea is boiling inside: cheeks swollen, lid jumping, steam shooting from its nostrils','small BLUE eyes',
 'surfing on a wave of glowing amber tea, body tilted, spout arm raised high pouring a long graceful spiral of tea; porcelain now turquoise with golden flowers that shine, moustache curled into two big loops, biscuits, lemon slices and sugar cubes flying around, steam in the shape of swirls',
 'emperor of tea time sitting majestically on a giant ornate saucer: tall three-tier golden and ruby porcelain body, FOUR elegant spouts pouring luminous arcs of tea like a royal fountain, immense moustache curling up to the sky, crown-shaped jewelled lid, ermine shawl of whipped cream, halo of steam and flower petals'),
'cangu':('Canguro Distributore','a KANGAROO fused with a VENDING MACHINE',
 'Tall sandy-orange kangaroo whose torso IS a red vending machine: glass window on the chest showing rows of colourful snacks and drink cans without any writing, buttons and coin slot on the side, and its kangaroo POUCH is the dispensing hatch at the bottom; long ears, small arms, big hopping legs and a thick tail; a small plush baby kangaroo peeks out of the pouch hatch holding a snack','shaking itself with both arms because a snack is stuck behind the glass, one eye closed with concentration','big BROWN eyes',
 'in a gigantic jump, legs stretched, one fist forward like a superhero, big confident grin; machine now electric blue and chrome with glowing neon tubes, springs under the feet, snacks and cans orbiting in a spiral of light, baby in the pouch wearing goggles with arms up',
 'cosmic champion landing in a wide heroic stance: gold and midnight-blue machine body with a chest window opening on a glowing treasure galaxy of sweets, golden boxing gloves, neon wings made of folding shelves full of snacks, champion belt, crown of coins, shiny coin rain and rainbow rings around, baby in the pouch with a tiny matching crown'),
}
def base(k):
  n,w,f,a,e=C[k][:5]
  return f"Character still from a big-budget 3D animated comedy film. {w[0].upper()+w[1:]}, designed as ONE believable creature. {f}. {e}. {a[0].upper()+a[1:]}. Exaggerated appealing cartoon anatomy, very strong readable silhouette, huge expressive eyes, elastic squash and stretch, rich subsurface skin and detailed fur, polished materials, glossy highlights, warm key light and coloured rim light."+END+' No drool.'
def ident(k): return f"Keep the identity of the reference character ({C[k][1]}): {C[k][2]}; {C[k][4]}."
def ev(k): return f"The attached image is a character. Draw its EVOLVED form, stronger, more flamboyant and more ridiculous. It must NOT be a copy with added effects: redraw it entirely in a NEW POSE from another angle, with a new silhouette. {ident(k)} New pose and look: {C[k][5]}."+ST
def ul(k): return f"The FIRST image is a character, the SECOND is its evolved form. Draw its ULTIMATE final form, majestic and completely absurd, clearly different from both in pose, silhouette and size of the effects. {ident(k)} New pose and look: {C[k][6]}. The head stays BIG and clearly readable, facing the viewer."+ST
def run(jobs):
  with ThreadPoolExecutor(10) as x: [r.result() for r in [x.submit(go,*j) for j in jobs]]
def cout(pre):
  t=n=0;pre=tuple(pre)
  for f in os.listdir('gen'):
    if f.endswith('.json') and f.startswith(pre):
      u=json.load(open(G+f)).get('usageMetadata')
      if u: n+=1;t+=(u['promptTokenCount']*1.5+u.get('thoughtsTokenCount',0)*7.5+u['candidatesTokenCount']*30)/1e6
  return n,round(t,3)
if __name__=='__main__':
  m,ks=sys.argv[1],sys.argv[2:] or list(C)
  R={'b':lambda k:(k+'-b',base(k),[]),'e':lambda k:(k+'-e',ev(k),[G+k+'-b.png']),'u':lambda k:(k+'-u',ul(k),[G+k+'-b.png',G+k+'-e.png'])}[m]
  run([R(k) for k in ks]);print('total',cout(k+'-' for k in C))

# Reprises (retenues) : Évolués de toro et rino
# import c1
# n=list(c1.C['toro']);n[5]+='. Keep the popcorn jet SHORT and curled around the wheels: every puff and kernel ends far from the image edges';c1.C['toro']=n
# c1.run([('toro-e2',c1.ev('toro'),['gen/toro-b.png']),('rino-u',c1.ul('rino'),['gen/rino-b.png','gen/rino-e2.png'])])
