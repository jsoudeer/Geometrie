# Consignes exactes (en anglais) des personnages de ce dossier, envoyées à gemini-nano-banana-3. Voir IMAGES_IA.md § 5 et § 8.
# C = nom: (animal et thème, pose, niveau base, niveau Évolué, niveau Ultime)
STYLE="""Style: Japanese kawaii mascot sticker art, dark brown outline of even medium thickness, flat pastel-warm colours with simple cel shading, chibi proportions with a very big round head (about half of the total height), tiny chubby body, short stubby limbs, huge glossy dark eyes with white highlights set low and wide apart, tiny nose and mouth, pink cheeks. Irresistibly cute, soft and round. Animal paws with paw toes, never human hands or feet."""
END="""One single character, entirely inside the frame with a margin on every side. Transparent background. No ground shadow, no scenery, no loose objects floating around, no sparkles around, no halo, no white sticker border, no text or letters."""
C={
'chataigne':("a round chestnut-brown kitten with a cream belly and muzzle, theme: autumn","standing on all four paws, seen three-quarter, tail up, head tilted",
 "He wears an open chestnut burr as a little hat (soft rounded green spikes) and a tiny orange maple leaf on the tip of the tail.",
 "A bit bigger and fluffier, trotting happily on all fours. Scarf made of red and orange autumn leaves, golden chestnut-burr hat with a small acorn, fluffy tail shaped like a big flame-coloured autumn leaf bunch.",
 "Majestic autumn spirit on all fours, one front paw raised, proud and still adorable. Large mane and huge plume tail made of red, orange and gold maple leaves, small elegant wooden antlers bearing leaves, acorns and red berries, golden chestnut pendant."),
'chamalou':("a very plump marshmallow-white kitten with pale pink ears and paws, theme: fire and toasted marshmallow","lying down flat on the belly like a soft melted marshmallow, front paws forward, blissful smile, eyes open",
 "Ear tips and tail tip lightly toasted golden brown, one tiny cute orange flame on the tip of the tail.",
 "Still lying down, head raised, chin on crossed front paws. Toasted caramel markings on ears, paws and back, a flame tuft on the forehead, a bigger swirling flame tail, two graham biscuits and a melted chocolate drip worn as a little cape on the back.",
 "Majestic fire feline lying like a small sphinx, noble and still adorable. Full mane of soft stylised orange, pink and gold flames, three flame tails, caramel swirl markings, little golden crown with a ruby shaped like an ember, melted chocolate collar."),
'chavalier':("a grey tabby kitten with a cream muzzle, theme: RPG knight","standing upright on the hind legs, brave little stance, chest out",
 "He wears a simple saucepan as a helmet, a round wooden pot lid as a shield and holds a wooden toy sword, a small red scarf.",
 "Real squire turned knight: small shiny silver armour, open helmet with holes for the cat ears and a red plume, blue shield with a golden paw emblem, small silver sword, short red cape. Dynamic charging pose.",
 "Legendary royal paladin, still chibi and adorable: ornate white and gold armour, winged golden helmet with cat ears shape, long red cape, big golden shield with a glowing paw emblem, large luminous blue crystal sword raised to the sky."),
'pimpon':("a Dalmatian puppy, white with round black spots and floppy black ears, theme: firefighter","standing on all four paws, seen three-quarter, tail wagging, tongue slightly out",
 "He wears a red firefighter helmet that is slightly too big and a small red collar with a golden bell.",
 "Running on all fours. Red helmet with golden crest, dark blue firefighter coat with yellow reflective bands on the back, a small rolled yellow fire hose carried on the flank.",
 "Heroic rescue champion on all fours, front paws up on an invisible step, proud. Shiny red and gold helmet with a visor lifted, red and gold armoured firefighter coat, two silver water tanks on the back whose hoses spread like two wings of stylised blue water, blue water swirl around the tail."),
'potapin':("a fluffy cream lop-eared bunny with long hanging ears, theme: vegetable farmer who loves carrots","standing upright on the hind legs, hugging a carrot nearly as big as himself",
 "He wears green dungarees and a small straw hat.",
 "Expert gardener: green dungarees with a patch, larger straw hat decorated with a daisy, red neckerchief, wicker basket on the back full of carrots, radishes and a cabbage, holding a small trowel in one paw and a carrot in the other.",
 "Majestic guardian of the vegetable garden, still chibi and adorable: long cape made of big green cabbage leaves, crown of carrots, flowers and wheat ears, ornate green and gold dungarees, holding a tall sceptre made of a giant golden carrot with lush leaves, small vines and flowers winding around the ears."),
'capybulle':("a chubby light brown baby capybara with a square soft muzzle, tiny round ears and sleepy half-closed happy eyes, theme: water and hot spring bath","lying on the belly, totally relaxed, paws tucked under",
 "He has a small folded white towel on the back and one yellow yuzu orange balanced on the head.",
 "Lying comfortably on a big plump translucent blue bubble cushion of water. Three yuzu stacked on the head, a blue and white Japanese wave pattern scarf, foam bubbles stuck on the back like fluffy wool.",
 "Serene guardian spirit of the hot springs lying on a curled stylised blue wave with white foam that carries him like a throne, still adorable. Flowing mane of water and foam, crown of yuzu, leaves and white blossoms, golden bell collar with thick braided rope, wave-pattern silk cape."),
}

# Assemblage des consignes (fonction go = appel API, § 5) :
# def one(t):
#   k,l=t; a,pose,b,e,u=C[k]; f=f'{S}/gen/'
#   if l=='base': go(f'{k}-base',f"The attached image is only a reference for line work and colouring; do NOT copy its character, animal, clothes or envelope. Create a brand new original character: {a}. {STYLE}\nLevel 1, simple and baby-like: {pose}. {b}\n{END}",[P0])
#   else:
#     d=e if l=='evolue' else u
#     lv='Level 2, evolved: a little older, more dynamic, richer outfit.' if l=='evolue' else 'Level 3, ultimate form: spectacular, with a clearly different and larger silhouette recognisable at a glance.'
#     go(f'{k}-{l}',f"The attached image shows level 1 of an original character: {a}. Draw the same character evolved: same face, same eyes, same fur colours, same line thickness and style. {STYLE}\n{lv} {d}\n{END}",[f+f'{k}-base.png'])
