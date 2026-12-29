import json
from gen import go
from concurrent.futures import ThreadPoolExecutor
# (animal + objet, idée de fusion, geste) pour chaque personnage
P={'ippo':dict(
 what='a HIPPOPOTAMUS fused with a front-loading WASHING MACHINE',
 fus='The big boxy white washing machine IS its torso: the round glass porthole door is its belly, with soapy water and colourful socks spinning inside; the control knob and buttons sit on its chest; a grey drain hose is its tail. Hippo head with small round ears, huge square muzzle, two blunt teeth, and four stubby thick hippo legs',
 act='caught in full spin cycle, vibrating and wobbling, eyes going in different directions, foam bubbling out of its nostrils, one sock stuck on an ear'),
 'feni':dict(
 what='a pink FLAMINGO fused with an UMBRELLA',
 fus='The wide open pink umbrella canopy IS its body and wings: the ribs of the umbrella are the bones of its feathers, scalloped edge made of plumes; its extremely long neck is curved exactly like a wooden umbrella handle; its single endless thin leg is the metal umbrella shaft ending in one flamingo foot; black-tipped hooked beak',
 act='balancing on its single leg in a gust of wind, half blown inside-out, with an absurdly dignified, snobbish look, one eyebrow raised')}
END=' Whole character from head to feet, centred, nothing cropped, clear margin all around. One single character only. No text, no letters, no logo, no brand, no watermark, no ground, no scenery, no frame: isolated on a fully transparent background. Funny and weird but friendly for a 7-year-old child: no blood, nothing scary. Original character, not resembling any existing meme or franchise character.'
D={
'1film':lambda c:f"Character still from a big-budget 3D animated comedy film. {c['what'].capitalize()}, designed as ONE believable creature. {c['fus']}. {c['act'].capitalize()}. Exaggerated appealing cartoon anatomy, very strong readable silhouette, huge expressive eyes, elastic squash and stretch, rich subsurface skin, polished enamel, glossy wet highlights, warm key light and coloured rim light.",
'2photo':lambda c:f"Absurd hyper-realistic photograph, deadpan surreal humour, as if this impossible animal really existed and had been photographed for a wildlife magazine with a studio flash. {c['what'].capitalize()}. {c['fus']}. Real animal skin or feathers with pores, wrinkles and moisture, seamlessly growing into real scratched metal, plastic, glass and fabric. It stands perfectly still and stares straight at the camera, completely serious, slightly tired, which makes it hilarious. Natural proportions, real small animal eyes, macro sharpness, no cartoon features at all.",
'3pate':lambda c:f"Handmade stop-motion puppet in coloured modelling clay, for a quirky animated short film. {c['what'].capitalize()}. {c['fus']}. Chunky, clumsy, lopsided shapes, visible fingerprints and tool marks, tiny balls and rolled sausages of clay for details, wire showing slightly, mismatched googly ball eyes with clay eyelids, a big goofy grin with uneven clay teeth. Saturated matte colours, soft miniature-set lighting. It is dancing with silly energy.",
'4graff':lambda c:f"Street-art sticker illustration, 2D, loud and rebellious. {c['what'].capitalize()}. {c['fus']}. {c['act'].capitalize()}. Thick uneven black ink outlines drawn with a brush pen, flat acid colours (hot magenta, lime green, cyan, orange), halftone dots, paint drips, splatters, speed lines and little lightning bolts hugging the body, extreme foreshortening with the head bursting toward the viewer, crazy grin, tongue out. Die-cut thick white sticker border. Strictly flat drawing, no 3D rendering, no soft gradients.",
'5carte':lambda c:f"Hand-painted airbrush and gouache creature in the spirit of 1990s gross-out trading cards and toy packaging. {c['what'].capitalize()}, turned into a mighty ridiculous monster-hero. {c['fus']}. Heroic power pose seen from slightly below, bulging muscles in the wrong places, veins and bumps, shiny drool, wild bulging eyes, triumphant roar. Painterly brush texture, dramatic two-colour lighting (electric purple shadow, orange light), intense saturated colours, crisp highlights, obsessive funny details everywhere.",
}
if __name__=='__main__':
  with ThreadPoolExecutor(10) as x:
    for r in [x.submit(go,f'{p}-{d}',f(P[p])+END,[]) for p in P for d,f in D.items()]: r.result()
  t=0
  for p in P:
    for d in D:
      u=json.load(open(f'gen/{p}-{d}.json')).get('usageMetadata')
      if u: t+=(u['promptTokenCount']*1.5+u.get('thoughtsTokenCount',0)*7.5+u['candidatesTokenCount']*30)/1e6
  print('coût',round(t,3))
