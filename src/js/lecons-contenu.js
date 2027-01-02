  /* ===================== LEÇONS DES ACTIVITÉS DE CONTENU (bouton « ? », voir lecons.js) =====================
     Une leçon = quelques lignes séparées par « | » ; **gras** ; une ligne qui commence par « ! » est l'astuce.
     { cp:…, ce1:…, ce2:…, cm1:…, cm2:… } quand les classes n'apprennent pas la même chose. Le titre est le nom de l'activité.
     Une activité reprise du CE1 au CP (reprise) garde la leçon du CE1. lecons_check vérifie que chacune a la sienne. */
  var LECON_TEXTES = {}, LECON_CLASSES = ['cp', 'ce1', 'ce2', 'cm1', 'cm2'];
  // t : un texte pour toutes les classes, ou { classe: texte } ; appelée deux fois, les classes s'ajoutent
  function leconContenu(id, t){
    var c = CONTENUS.filter(function(x){ return x.id === id; })[0], avant = LECON_TEXTES[id] ? null : lessonFor('qcm|' + id);      // avant : une leçon de mots (leconMots), gardée pour les petites classes
    LECON_TEXTES[id] = Object.assign(LECON_TEXTES[id] || {}, typeof t === 'string' ? { cp:t } : t);
    registerLesson({ title:c.nom, build:function(body, U){
      if(avant && !LECON_CLASSES.slice(0, LECON_CLASSES.indexOf(PARCOURS.split('-')[1]) + 1).some(function(x){ return LECON_TEXTES[id][x]; })) return avant.build(body, U);
      var l = leconTexte(id).split('|').map(function(x){ return insecables(milliers(x.trim())); });
      U.list(body, l.filter(function(x){ return x.charAt(0) !== '!'; }));
      l.forEach(function(x){ if(x.charAt(0) === '!') U.tip(body, x.slice(1)); });
    } }, ['qcm|' + id]);
  }
  // celle de la classe ouverte, sinon de la classe d'avant la plus proche, sinon la première écrite
  function leconTexte(id){
    var t = LECON_TEXTES[id], k = LECON_CLASSES.indexOf(PARCOURS.split('-')[1]), i;
    for(i=k;i>=0;i--) if(t[LECON_CLASSES[i]]) return t[LECON_CLASSES[i]];
    for(i=k;i<5;i++) if(t[LECON_CLASSES[i]]) return t[LECON_CLASSES[i]];
  }
  (function(l){ for(var id in l) leconContenu(id, l[id]); })({
    // ---- français : sons et lettres ----
    sonEntendu:'Dis chaque mot doucement, à voix haute.|Cherche le son avec tes **oreilles**, pas avec les lettres : on entend [o] dans « moto », « chaud » et « bateau ».|!Ferme les yeux pour mieux écouter.',
    sonPlace:'Coupe le mot en syllabes : **ba – teau**.|Dis-le lentement et lève un doigt à chaque syllabe.|Le son est dans la syllabe où tu l\'entends : la première, la deuxième ou la troisième.',
    syllabesCompter:'Une **syllabe**, c\'est un morceau de mot qu\'on dit d\'un seul coup.|Frappe dans tes mains à chaque morceau : **cho – co – lat**.|Trois frappes : trois syllabes.',
    syllabeLire:'Une consonne et une voyelle font une syllabe : **m** et **a** font **ma**.|Écoute la syllabe, puis lis chaque réponse tout bas.|!Attention aux lettres qui se ressemblent : **b** et **d**, **p** et **q**.',
    syllabesAssembler:'Regarde le dessin et dis son nom lentement : **gi – ra – fe**.|Touche la première syllabe, puis la deuxième, et ainsi de suite.|Certaines étiquettes ne servent pas.|!Relis tout le mot avant de vérifier.',
    vraiMot:'Un mot **existe** s\'il veut dire quelque chose.|Lis-le en entier, puis essaie de faire une phrase avec.|!Un mot inventé se lit, mais on ne peut rien en dire.',
    muettes:'Une **lettre muette** s\'écrit, mais ne s\'entend pas : le **t** de « petit ».|Pour la trouver, mets le mot au féminin : petit, peti**t**e.|Ou cherche un mot de la même famille : dent, den**t**iste.',
    sonsComplexes:{ cp:'Plusieurs lettres ensemble peuvent faire **un seul son**.|**ou** : loup. **on** : bonbon. **oi** : roi.|**an** et **en** : maman, dent. **in** et **ain** : lapin, main.|**au** et **eau** : jaune, bateau.',
      ce1:'Plusieurs lettres ensemble peuvent faire **un seul son**.|**ill** : famille. **eil** : soleil. **ail** : travail. **ouill** : grenouille.|**gn** : montagne. **ph** : photo.|!Dis le mot lentement et cherche les lettres qui font le son.' },
    lettresSon:'**c** fait [k] devant a, o, u (cabane) et [s] devant e, i, y (cerise).|**ç** fait toujours [s] : garçon.|**g** fait [g] devant a, o, u (gâteau) et [j] devant e, i, y (girafe).|**gu** fait [g] : guitare. **ge** fait [j] : pigeon.',
    ecrituresSon:'Un même son peut s\'écrire de plusieurs façons.|[o] s\'écrit **o** (moto), **au** (jaune) ou **eau** (bateau).|Lis le mot, trouve le son, puis regarde les lettres qui le font.',
    alphabet:'a b c d e f g h i j k l m|n o p q r s t u v w x y z|Compare la **première lettre** des mots.|Si elle est pareille, regarde la **deuxième**, puis la troisième.',
    // ---- français : lire ----
    eclairs:'Le mot ne reste qu\'une seconde : regarde-le en entier.|Touche « Revoir le mot » autant de fois que tu veux.|!Retiens la première lettre, la dernière, et la longueur du mot.',
    motImage:'Lis chaque mot **en entier**, pas seulement le début.|Touche le mot, puis son dessin : un trait les relie.|Pour changer, touche encore le mot, puis un autre dessin.',
    phraseImage:'Lis toute la phrase.|Vérifie chaque mot sur le dessin : **qui ?** **combien ?** **où ?**|!Un petit mot change tout : sur, sous, devant, derrière.',
    consigne:'Lis la consigne **jusqu\'au bout** avant de toucher.|« Mais pas… », « sauf… » : il faut en laisser.|Touche une deuxième fois pour enlever.',
    texteQuestions:'Lis le texte une première fois en entier.|Lis la question, puis cherche dans le texte la phrase qui répond.|!Pas besoin de tout retenir : le texte reste là. Fais-le glisser pour lire la suite.',
    texteQui:'**Il, elle, ils, elles, lui, le, la**… remplacent quelqu\'un ou quelque chose qu\'on a déjà nommé.|Relis la phrase d\'avant : de qui parlait-on ?|!Remplace le petit mot par ce nom : la phrase garde son sens.',
    texteDeviner:'La réponse n\'est pas écrite : le texte donne des **indices**.|« Tom ouvre son parapluie » : on devine qu\'il pleut.|Choisis la réponse qui va avec tous les indices.',
    texteOrdre:'Cherche ce qui arrive **en premier**, puis ce qui suit.|Des mots aident : d\'abord, puis, ensuite, le lendemain, enfin.|Touche les phrases dans l\'ordre. Touche une phrase placée pour l\'enlever.',
    texteVrai:'**Vrai** : le texte le dit.|**Faux** : le texte dit autre chose.|**On ne sait pas** : le texte n\'en parle pas.|!On répond avec le texte, pas avec ce qu\'on imagine.',
    texteTitre:'Un bon **titre** parle de toute l\'histoire, pas d\'un seul détail.|Un bon **résumé** dit qui est là, ce qui se passe et comment cela finit.|!Élimine d\'abord ce qui est faux.',
    documents:'Une recette, une affiche, une lettre : on ne les lit pas comme une histoire.|Lis d\'abord la question.|Cherche ensuite au bon endroit : le titre, la liste, la date, la signature.',
    // ---- français : écrire ----
    copier:{ cp:'Lis le mot en entier.|Copie-le lettre par lettre, sans oublier les **accents**.|!Avant de vérifier, compare avec le modèle.', ce1:'Lis la phrase en entier, puis copie-la mot par mot.|Elle commence par une **majuscule** : touche ⇧ avant la lettre.|Elle finit par un **point** (. ? !).|!Avant de vérifier, compare avec le modèle.' },
    dicteeChoix:'Écoute le mot, puis lis chaque réponse tout bas.|Les réponses se ressemblent : cherche ce qui change.|!Devant **m**, **b** et **p**, on écrit souvent **m** : timbre, champignon.',
    dicteeMots:'Écoute le mot autant de fois que tu veux.|Dis-le lentement et écris chaque son.|Les accents sont sur la dernière ligne du clavier.|!Relis ce que tu as écrit avant de vérifier.',
    dicteePhrases:'Écoute la phrase, puis répète-la dans ta tête.|Écris-la mot par mot, avec un **espace** entre les mots.|Une **majuscule** au début (touche ⇧), un **point** à la fin.|!Tu peux réécouter autant de fois que tu veux.',
    chercherErreur:'Lis la phrase mot par mot.|Chaque mot est-il bien **écrit** ?|Est-il bien **accordé** : pluriel, féminin ?|Est-ce **a** ou **à**, **et** ou **est** ?',
    ponctuation:'Le **point .** finit une phrase qui raconte.|Le **point d\'interrogation ?** finit une question.|Le **point d\'exclamation !** montre la joie, la surprise, la peur ou la colère.|!Lis la phrase à voix haute : ta voix te le dit.',
    fabriquerPhrase:'Le premier mot a une **majuscule**, le dernier a un **point**.|Cherche **qui** fait l\'action, puis ce qu\'il fait, puis le reste.|!Relis : la phrase doit vouloir dire quelque chose.',
    allongerPhrase:'On peut ajouter un mot à une phrase, mais pas n\'importe où.|**Très** se place devant l\'adjectif : un **très** grand chien.|!Lis chaque réponse à voix basse : une seule se dit bien.',
    // ---- français : vocabulaire ----
    contraires:'Deux mots **contraires** disent l\'opposé : grand et petit, monter et descendre.|!Pour trouver le contraire, dis « pas… » : pas grand, c\'est petit.',
    synonymes:'Deux **synonymes** veulent dire presque la même chose : content et heureux.|Remplace un mot par l\'autre dans une phrase : le sens reste presque le même.',
    familles:'Les mots d\'une **famille** ont un morceau en commun **et** parlent de la même chose : dent, dentiste, dentifrice.|« Marmotte » commence comme « mare », mais ne parle pas d\'eau : ce n\'est pas la même famille.',
    prefixes:'Au **début** du mot : **dé-**, **in-** et **im-** donnent le contraire (décoller, impossible) ; **re-** veut dire encore (refaire).|À la **fin** du mot : **-ette** veut dire petite (maisonnette), **-eur** celui qui fait (danseur), **-ier** un métier ou un arbre (fermier, pommier).',
    motRange:'Un mot peut en **ranger** d\'autres : la pomme, la poire et la banane sont des **fruits**.|!Vérifie que le mot choisi convient à tous, pas seulement au premier.',
    sens:'Un même mot peut vouloir dire **plusieurs choses** : une souris est un animal, ou un objet pour l\'ordinateur.|Lis toute la phrase : les autres mots disent lequel c\'est.',
    dictionnaire:'Le dictionnaire range les mots dans l\'**ordre alphabétique**.|En haut de la page, on lit son premier et son dernier mot.|Un mot est sur cette page s\'il se range **entre les deux**.',
    motsCroises:'Lis la définition et pense à un mot.|Compte ses lettres : il en faut juste le bon nombre.|La première lettre est donnée.|!N\'oublie pas les accents.',
    // ---- français : grammaire, accords, conjugaison ----
    estPhrase:'Une **phrase** veut dire quelque chose.|Elle commence par une **majuscule**.|Elle finit par un **point** (. ? !).|!Il faut les trois à la fois.',
    typesPhrases:{ cp:'Une phrase qui **raconte** finit souvent par un point : Le chat dort.|Une phrase qui **pose une question** finit par un point d\'interrogation : Où est le chat ?|!Une question attend une réponse.', ce1:'Elle **raconte** : Le chat dort.|Elle **pose une question** : Où est le chat ?|Elle **donne un ordre** ou un conseil : Ferme la porte.|Elle est **négative** avec ne… pas, ne… plus, ne… jamais : Le chat **ne** dort **pas**.' },
    trouverVerbe:{ cp:'Le **verbe** dit ce qu\'on fait : il **court**, elle **mange**.|Mets la phrase à hier ou à demain : le mot qui change, c\'est le verbe.|!Il mange. Hier, il a mangé. Demain, il mangera.', ce1:'Le **verbe** dit ce qu\'on fait ou ce qui se passe.|Mets la phrase à hier ou à demain : le mot qui change, c\'est le verbe.|Ou ajoute **ne… pas** autour de lui : il **ne** court **pas**.' },
    trouverSujet:'Le **sujet** dit **qui** fait l\'action.|Pose la question « Qui est-ce qui… ? » devant le verbe.|Léa chante. Qui est-ce qui chante ? **Léa**.|!On peut dire : c\'est Léa qui chante.',
    natureMots:{ cp:'Un **nom** nomme une personne, un animal ou une chose : un chat, une école.|Un **verbe** dit ce qu\'on fait : courir, manger.|!Essaie « un » ou « une » devant : si cela se dit bien, c\'est un nom.', ce1:'Le **nom** nomme une personne, un animal, une chose : chat, école.|Le **verbe** dit ce qu\'on fait : courir, manger.|L\'**adjectif** dit comment c\'est : grand, rouge.|Le **déterminant** est le petit mot devant le nom : le, une, mes.' },
    pronom:'Un garçon ou un nom masculin : **il**. Une fille ou un nom féminin : **elle**.|Plusieurs : **ils** ou **elles**.|S\'il y a au moins un masculin : **ils**.|… et moi : **nous**. … et toi : **vous**.',
    direNon:'Pour dire non, on entoure le verbe : il **ne** dort **pas**.|Devant une voyelle, **ne** devient **n\'** : il **n\'**aime pas.|Pour poser une question : **Est-ce que** tu viens **?** ou Viens-tu **?**',
    genre:{ cp:'On dit **un** chat : c\'est masculin.|On dit **une** maison : c\'est féminin.|!Essaie les deux dans ta tête : un seul se dit bien.', ce1:'Le féminin prend souvent un **e** : un ami, une ami**e**.|Parfois la lettre double : un lion, une li**onne**.|Parfois la fin change : un boulang**er**, une boulang**ère** ; un dans**eur**, une dans**euse** ; un act**eur**, une act**rice**.' },
    pluriel:{ cp:'Plusieurs : on ajoute souvent un **s**, qui ne s\'entend pas.|Un chat, des chat**s**.|!Regarde le petit mot devant : **des**, **les**, **deux**, c\'est plusieurs.', ce1:'Plusieurs : on ajoute souvent un **s** : des chat**s**.|Les mots en **-eau** et **-eu** prennent un **x** : des bateau**x**.|Beaucoup de mots en **-al** finissent par **-aux** : un cheval, des chev**aux**.|Un mot qui finit par s, x ou z ne change pas : un nez, des nez.' },
    accordNom:'Le déterminant, le nom et l\'adjectif vont **ensemble**.|Au féminin, l\'adjectif prend souvent un **e** ; au pluriel, un **s**.|un petit chat, une petit**e** chatte, des petit**s** chats, des petit**es** chattes',
    presentEcrire:{ cp:'je chant**e**, tu chant**es**, il chant**e**|nous chant**ons**, vous chant**ez**, ils chant**ent**|!Avec **tu**, il y a un **s**. Avec **ils** et **elles**, il y a **ent**, qu\'on n\'entend pas.', ce1:'je chant**e**, tu chant**es**, il chant**e**, nous chant**ons**, vous chant**ez**, ils chant**ent**|être : je suis, tu es, il est, nous sommes, vous êtes, ils sont|avoir : j\'ai, tu as, il a, nous avons, vous avez, ils ont|!nous man**ge**ons, nous commen**ç**ons : pour garder le son.' },
    imparfaitFutur:'**Imparfait** (avant) : je chant**ais**, tu chant**ais**, il chant**ait**, nous chant**ions**, vous chant**iez**, ils chant**aient**.|**Futur** (plus tard) : je chanter**ai**, tu chanter**as**, il chanter**a**, nous chanter**ons**, vous chanter**ez**, ils chanter**ont**.',
    passeCompose:'Le passé composé a **deux mots** : avoir (ou être) au présent, puis le verbe qui finit par **é**.|j\'**ai** chant**é**, tu **as** chanté, il **a** chanté|nous **avons** chanté, vous **avez** chanté, ils **ont** chanté',
    machineVerbes:'Garde la **même personne** : je, tu, nous…|Change seulement le **temps** : je chantais (avant), je chante (maintenant), je chanterai (plus tard).|!Dis « hier », « maintenant » ou « demain » devant.',
    infinitif:'L\'**infinitif**, c\'est le nom du verbe : chanter, finir, prendre.|Pour le trouver, dis « il faut… » : nous dansons, il faut **danser**.|!Certains verbes changent beaucoup : je vais, il faut **aller** ; tu es, il faut **être**.',
    accordVerbe:'Cherche d\'abord le **sujet** : qui fait l\'action ?|Un seul : il chant**e**. Plusieurs : ils chant**ent**.|Tom et Léa, cela fait deux : comme **ils**.|!Remplace le sujet par il, elle, ils ou elles.',
    homophones:'**a** : on peut dire « avait ». Sinon, **à**.|**est** : on peut dire « était ». **et** : on peut dire « et puis ».|**son** : on peut dire « mon ». **sont** : on peut dire « étaient ».|**on** : on peut dire « il ». **ont** : on peut dire « avaient ».',
    quand:'**Avant** : c\'est fini. Hier, il a plu.|**Maintenant** : il pleut.|**Plus tard** : ce n\'est pas encore arrivé. Demain, il pleuvra.|!Regarde bien le verbe : c\'est lui qui dit quand.',
    // ---- mathématiques ----
    rang:'Le **1er** est au début de la file, le **2e** juste après, puis le 3e…|Pars du premier et compte avec ton doigt.|!« Le 4e » est une place, « 4 » est une quantité.',
    former:'Une **plaque** vaut 100, une **barre** vaut 10, un **petit cube** vaut 1.|Lis le nombre : 352, c\'est 3 centaines, 5 dizaines, 2 unités.|Donc 3 plaques, 5 barres, 2 petits cubes.',
    decomposer:'Chaque chiffre a une valeur : dans 352, le 3 vaut **300**, le 5 vaut **50**, le 2 vaut **2**.|352 = 300 + 50 + 2|!Un zéro veut dire : rien à cette place. 307 = 300 + 7.',
    fracComparer:'Même nombre **en bas** : les parts ont la même taille. 3/5 est plus grand que 2/5.|Même nombre **en haut** : plus on partage, plus les parts sont **petites**. 1/6 est plus petit que 1/5.|!La pointe du signe montre le plus petit : 1/6 < 1/5.',
    fracAjouter:'2 cinquièmes et 1 cinquième font 3 cinquièmes : 2/5 + 1/5 = 3/5.|On ajoute les nombres **du haut**. Celui **du bas** ne change pas.|!5/5, c\'est l\'unité entière : 1.',
    tablesAdd:'Apprends d\'abord les **doubles** : 6 + 6 = 12. Puis les presque doubles : 6 + 7 = 12 + 1.|Passe par **10** : 8 + 5 = 8 + 2 + 3 = 13.|!On peut changer l\'ordre : 3 + 9 = 9 + 3.',
    tablesMul:'4 × 3, c\'est 4 fois 3 : 3 + 3 + 3 + 3 = 12.|× 2, c\'est le **double**. × 10 : on écrit un zéro à droite.|× 5 finit toujours par 0 ou 5.|!On peut changer l\'ordre : 4 × 3 = 3 × 4.',
    poser:{ cp:'Écris les unités sous les unités, les dizaines sous les dizaines.|Commence toujours par les **unités**, à droite.|Si cela fait 10 ou plus, écris les unités et **retiens 1** dizaine.', ce1:'Écris les unités sous les unités, les dizaines sous les dizaines.|Commence toujours par les **unités**, à droite.|Addition : à partir de 10, écris les unités et **retiens 1**.|Soustraction : si le chiffre du haut est trop petit, échange une dizaine contre 10 unités.' },
    mystere:'Lis tous les indices avant de répondre.|Écris dans ta tête les nombres possibles, puis enlève ceux qui ne vont pas.|« 10 de plus que 23 » : 33. « 10 de moins que 23 » : 13. « Le double de 12 » : 24.|!Vérifie ta réponse avec chaque indice.',
    ajouter9:'Ajouter 9, c\'est ajouter **10** puis enlever **1**.|45 + 9 : 45 + 10 = 55, et 55 – 1 = 54.|Ajouter 19 : + 20 – 1. Ajouter 29 : + 30 – 1.',
    mult25:'25, 50, 75, 100 : apprends-les par cœur.|2 × 25 = 50 et **4 × 25 = 100**.|6 × 25, c\'est 4 × 25 et encore 2 × 25 : 100 + 50 = 150.',
    mult11a19:'Coupe le nombre en deux : 14 = 10 + 4.|3 × 14, c\'est 3 × 10 et 3 × 4.|30 + 12 = 42',
    prixVirgule:'Avant la virgule : les **euros**. Après la virgule : les **centimes**.|2,30 € = 2 € 30 c|1 € = 100 c|!2,05 €, c\'est 2 euros et 5 centimes, pas 50.',
    payer:'Commence par le **plus grand** billet qui ne dépasse pas le prix.|Regarde ce qu\'il reste à payer, et recommence.|!Recompte tout avant de vérifier.',
    tableau:'Une **ligne** va de gauche à droite, une **colonne** de haut en bas.|Pose un doigt sur la bonne ligne, un autre sur la bonne colonne.|La réponse est dans la case où ils se rencontrent.',
    diagramme:'Le nom de chaque barre est écrit en bas.|Monte jusqu\'en haut de la barre, puis lis le nombre à gauche.|« Combien de plus ? » : on fait une soustraction.',
    motifs:'Cherche le morceau qui se **répète** : 🔴🟦🔺 puis encore 🔴🟦🔺.|Continue en comptant sur tes doigts.|!Un motif de 3 : la 3e, la 6e et la 9e forme sont les mêmes.',
    balance2:'Le plateau qui **descend** porte le plus lourd.|Le plateau qui **monte** porte le plus léger.|!À la même hauteur : ils pèsent pareil.',
    convertir:'1 m = 100 cm|1 cm = 10 mm|1 kg = 1000 g|1 km = 1000 m|!3 m, c\'est 3 fois 100 cm : 300 cm.',
    cmOuM:'Le **centimètre** sert pour les petites longueurs : ton doigt est large d\'environ 1 cm.|Le **mètre** sert pour les grandes : une porte est haute d\'environ 2 m.|!Imagine l\'objet à côté de toi.',
    programmer:'Mets-toi à la place du robot : il avance du côté de la flèche.|« Avance de 2 » : deux cases.|« Tourne » : il pivote sur place, sans changer de case.|!Suis chaque programme avec ton doigt.',
    empiler:'Compte **pile par pile**, sans en oublier.|Un cube posé en haut a toujours des cubes dessous, même si on ne les voit pas.|!Additionne ensuite toutes les piles.',
    enigmesCP:'Lis tous les indices.|Regarde chaque réponse : est-ce qu\'elle va avec **chaque** indice ?|!Élimine celles qui ne vont pas : il n\'en reste qu\'une.',
    // ---- découverte : vivant, corps ----
    vivantOuNon:'Un être **vivant** naît, se nourrit, grandit et meurt.|Les animaux, les plantes et les champignons sont vivants.|!Une voiture bouge, mais elle ne grandit pas : elle n\'est pas vivante.',
    quiVitOu:'Chaque animal vit là où il trouve à **manger** et où il peut se **protéger**.|Regarde son corps : des nageoires pour nager, des pattes palmées pour la mare, une épaisse graisse contre le froid.',
    queMange:'**Herbivore** : il mange des plantes.|**Carnivore** : il mange d\'autres animaux.|**Omnivore** : il mange un peu de tout, comme nous.|!Les dents et le bec donnent un indice.',
    besoinsPlante:'Une plante verte a besoin d\'**eau**, de **lumière** et d\'**air**.|Elle prend aussi dans la terre ce qui l\'aide à grandir.|!S\'il lui manque une seule de ces choses, elle s\'affaiblit.',
    partiesPlante:'Les **racines** sont sous la terre.|La **tige** monte et porte tout le reste.|Les **feuilles** sont tournées vers la lumière.|La **fleur** devient un fruit, qui cache des graines.',
    natureSaisons:'**Printemps** : tout repousse. **Été** : il fait chaud, les jours sont longs.|**Automne** : les feuilles tombent. **Hiver** : il fait froid, les jours sont courts.|!Pense à ce que tu vois dehors.',
    petitsAnimaux:'Le petit a souvent un nom qui **ressemble** à celui de sa maman : la chatte et le chaton.|Parfois, le nom est **très différent** : la vache et le veau, la jument et le poulain.|!Commence par ceux que tu connais : il en restera moins.',
    aliments:'**Fruits et légumes** : ils poussent dans un jardin ou un verger.|**Produits laitiers** : ils sont faits avec du lait.|**Viandes, poissons, œufs** : ils viennent des animaux.|**Pain et féculents** : ils viennent souvent des céréales, comme le blé.',
    articulations:'Une **articulation**, c\'est l\'endroit où deux os se rejoignent et où le corps plie.|Le bras : épaule, coude, poignet.|La jambe : hanche, genou, cheville.|!Plie ton corps pour les trouver.',
    dents:'Les **incisives**, devant, coupent.|Les **canines**, pointues, déchirent.|Les **molaires**, au fond, écrasent.|Les dents de lait tombent et sont remplacées.',
    hygiene:{ cp:'Imagine que tu le fais pour de vrai.|Qu\'est-ce qu\'on fait **en premier** ? Et juste après ?|!On rince toujours après avoir savonné, et on sèche à la fin.', ce1:'Les **microbes** sont trop petits pour être vus.|L\'eau et le savon les enlèvent des mains.|Dormir, bouger et manger de tout aide le corps à rester en forme.' },
    cinqSens:'La **vue** : les yeux. L\'**ouïe** : les oreilles.|L\'**odorat** : le nez. Le **goût** : la langue.|Le **toucher** : la peau.',
    sensAnimaux:'Les animaux ont des sens, comme nous, mais certains sont bien **plus forts** que les nôtres.|La vue, l\'ouïe, l\'odorat, le goût, le toucher.|!Demande-toi : dans la nuit, dans l\'eau, de très loin, quel sens sert le mieux ?',
    // ---- découverte : matière, objets, planète ----
    plusLourd:'Imagine que tu portes chaque chose.|Avec deux doigts : très léger. À deux bras : lourd. Impossible à soulever : très lourd.|!Un objet plus gros n\'est pas toujours plus lourd.',
    peser:'La balance est en **équilibre** quand les deux plateaux portent la même masse.|Choisis des masses dont la **somme** fait le bon nombre.|!Commence par la plus grande qui ne dépasse pas.',
    thermometre:'Regarde où s\'arrête le **liquide rouge**.|Lis le nombre en face. Un petit trait vaut **1 degré**.|À 0 °C, l\'eau gèle. À 20 °C, il fait bon. À 30 °C, il fait chaud.',
    glaceEau:'L\'eau **liquide** coule et prend la forme du verre.|L\'eau **solide**, c\'est de la glace : on peut la prendre dans la main.|!La neige, la grêle et le givre sont de la glace.',
    fondre:'La glace **fond** : elle devient de l\'eau liquide.|L\'eau **gèle** : elle devient de la glace.|Cela se passe à **0 °C**.|!Chaud, ça fond ; très froid, ça gèle.',
    air:'L\'air est **partout**, même si on ne le voit pas.|Il prend de la place : dans un verre « vide », il y a de l\'air.|Le **vent**, c\'est de l\'air qui bouge.',
    ampoule:'Pour que l\'ampoule s\'allume, il faut une **boucle fermée** : pile, fil, ampoule, fil, pile.|Les deux fils partent des **deux bornes** de la pile.|!Suis la boucle avec ton doigt : si elle est coupée, rien ne s\'allume.',
    circuit:'La **pile** donne l\'électricité. Elle a deux bornes : + et –.|Les **fils** relient la pile à l\'ampoule.|L\'**interrupteur** ferme ou ouvre la boucle.|!Ne joue jamais avec les prises de la maison : leur courant est dangereux.',
    conducteur:'**Conducteur** : il laisse passer le courant. C\'est le cas des métaux.|**Isolant** : il ne le laisse pas passer. Le plastique, le bois sec, le verre, la laine.|!Demande-toi : est-ce du métal ?',
    fabrique:'**Naturel** : on le trouve dans la nature, tel quel.|**Fabriqué** : quelqu\'un l\'a fait, avec ses mains ou une machine.|!Un pull est fabriqué, même si la laine vient du mouton.',
    aQuoiSert:'Pense au moment où l\'on prend cet objet.|Que fait-on avec ? Que peut-on faire **grâce à lui** ?|!Commence par les objets que tu connais le mieux.',
    partiesObjet:'Un objet a plusieurs **parties**, et chacune a son travail.|Imagine-toi sur un vélo : que touches-tu pour tourner ? pour avancer ? pour t\'arrêter ?',
    electrique:'Avec **électricité** : il a une prise, une pile ou une batterie.|Sans électricité : il marche avec nos mains, ou tout seul.|!Un téléphone n\'est pas toujours branché, mais il a une batterie.',
    robot:'Mets-toi à la place du robot : il avance du côté de la flèche.|« Avance » : une case.|« Tourne » : il pivote sur place, sans changer de case.|!Suis les ordres un par un avec ton doigt.',
    gestesPlanete:'Économiser l\'**eau** et l\'**électricité**.|Jeter moins, **trier** et réutiliser.|Marcher ou prendre le vélo quand c\'est possible.|!Demande-toi : et si tout le monde faisait pareil ?',
    // ---- découverte : temps ----
    jourNuit:'Le **jour**, le soleil nous éclaire.|La **nuit**, on ne voit plus le soleil : on voit les étoiles, et souvent la lune.|!Certains travaillent la nuit, comme le boulanger.',
    saisons:'Il y a **quatre saisons**, toujours dans le même ordre.|le printemps, l\'été, l\'automne, l\'hiver|Après l\'hiver, le printemps revient.',
    joursMois:'La semaine : lundi, mardi, mercredi, jeudi, vendredi, samedi, dimanche.|L\'année : janvier, février, mars, avril, mai, juin, juillet, août, septembre, octobre, novembre, décembre.|!Récite-les dans ta tête.',
    lireCalendrier:{ cp:'Trouve le nombre dans le calendrier.|Remonte tout en haut de la colonne : tu lis le **jour**.|lun = lundi, mar = mardi, mer = mercredi…', ce1:'Trouve le nombre, puis remonte en haut de la colonne : tu lis le **jour**.|Une semaine plus tard, c\'est **juste en dessous** : 7 jours de plus.|!Dans 2 semaines : 14 jours de plus.' },
    avantApres:{ cp:'Qu\'est-ce qu\'il faut faire **en premier** ? Sans cela, le reste est impossible.|Et juste après ?|!Raconte-toi l\'histoire avant de toucher.', ce1:'**Avant** : cela arrive plus tôt. **Après** : cela arrive plus tard.|**Pendant que** : les deux se passent en même temps.|!Imagine la scène : qu\'est-ce qu\'on voit d\'abord ?' },
    maJournee:'Le **matin**, on se réveille. À **midi**, on déjeune.|L\'**après-midi**, on goûte. Le **soir**, on dîne et on se couche.',
    famille:'Les parents de tes parents sont tes **grands-parents**.|Le frère ou la sœur d\'un parent est un **oncle** ou une **tante**.|Leurs enfants sont tes **cousins** et tes **cousines**.',
    mesurerTemps:'Un temps **court** : le sablier, le chronomètre.|L\'**heure** : la montre, l\'horloge, le réveil.|Les **jours** et les mois : le calendrier.',
    siecles:'Un **siècle** dure 100 ans. Un **millénaire** dure 1 000 ans.|Le plus petit nombre est l\'année la plus **ancienne** : 1950 vient avant 1980.|!Pour trouver un âge : une année moins l\'autre.',
    // ---- découverte : histoire ----
    autrefois:'Il y a longtemps, il n\'y avait ni électricité, ni téléphone, ni voiture.|On faisait beaucoup de choses à la main, ou avec des animaux.|!Demande-toi : faut-il une prise, un moteur ou un écran ?',
    periodes:'la **Préhistoire** : avant l\'écriture|l\'**Antiquité** : les Romains, les arènes|le **Moyen Âge** : les châteaux forts|les **Temps modernes** : Versailles|l\'**Époque contemporaine** : la tour Eiffel, et nous',
    traces:'Une **trace** du passé, c\'est ce qui reste d\'autrefois.|Un objet, un bâtiment, une peinture, une lettre, une photo.|Nos grands-parents peuvent aussi raconter ce qu\'ils ont vécu.',
    metiersHistoire:'Dans **archiviste**, on entend « archives » : les vieux papiers gardés.|L\'**archéologue** travaille sur des chantiers de fouilles, dehors.|L\'**historien** lit, compare et raconte.',
    quiSuisJe:'Cherche les mots importants : un **métier**, un **objet**, une **époque**.|!Élimine ceux qui ne vont pas avec l\'indice : il n\'en reste qu\'un.',
    // ---- découverte : espace ----
    planClasse:'Un **plan**, c\'est la classe vue d\'en haut.|**À gauche** et **à droite** : comme ta main gauche et ta main droite quand tu regardes le plan.|**Au-dessus** et **en dessous** : plus haut ou plus bas sur le plan.',
    devantDerriere:'**Devant** : il passe en premier. **Derrière** : il vient après.|**Entre** : il y en a un de chaque côté.|!Montre ta main gauche, puis ta main droite, avant de répondre.',
    vuDenHaut:'**Vu de face** : tu es devant l\'objet.|**Vu d\'en haut** : tu le regardes comme un oiseau qui vole au-dessus.|!Essaie chez toi avec un verre : d\'en haut, on voit un rond.',
    trajetPlan:'Mets-toi à la place de la personne : elle avance du côté de la flèche.|« Avance » : une case. « Tourne » : elle pivote sur place.|!Fais le trajet avec ton doigt, un ordre à la fois.',
    continents:'Un **continent** est une très grande terre : l\'Europe, l\'Afrique, l\'Asie…|Un **océan** est une très grande étendue d\'eau salée : l\'Atlantique, le Pacifique…|La France est en **Europe**.',
    cardinaux:'Le **nord** est en haut, le **sud** en bas.|L\'**est** est à droite, l\'**ouest** à gauche.|Pars du lieu donné, puis regarde de quel côté est l\'autre.|!Le soleil se lève à l\'est et se couche à l\'ouest.',
    climats:'Près des **pôles**, il fait très froid.|Près de l\'**équateur**, il fait chaud toute l\'année.|**Entre les deux**, comme en France, il y a quatre saisons : c\'est tempéré.',
    paysages:'**Ville** : beaucoup d\'immeubles, de magasins et de rues.|**Village** : quelques maisons, souvent autour d\'une place.|**Campagne** : des champs, des prés, des fermes.',
    reliefs:'Une **montagne** est très haute.|Un **fleuve** est un grand cours d\'eau qui se jette dans la mer.|Un **désert** est un endroit où il ne pleut presque jamais.',
    villesMonde:'Une **ville** est dans un **pays**.|Commence par celles que tu connais : Paris est en France.|!Cherche-les sur une carte ou un globe avec un adulte.',
    drapeaux:'Chaque pays a son **drapeau** et sa **capitale**.|La capitale est souvent la ville où travaille le gouvernement : Paris, pour la France.|!Commence par les pays que tu connais.',
    // ---- découverte : vivre ensemble ----
    emotions:'La **joie**, la **tristesse**, la **colère**, la **peur** : tout le monde les ressent.|Le visage et le corps les montrent : les yeux, la bouche, les poings.|!Toutes les émotions sont permises. Les dire avec des mots aide beaucoup.',
    reglesClasse:'Les règles servent à **bien vivre ensemble** et à apprendre au calme.|On écoute, on lève la main, on partage.|!Demande-toi : est-ce que cela gêne les autres ?',
    queFerais:'Mets-toi **à la place de l\'autre** : qu\'est-ce qui l\'aiderait ?|Dire la vérité, demander pardon, aider : cela demande du courage.|!Si c\'est grave, on prévient toujours un adulte.',
    harcelement:'Le **harcèlement**, c\'est quand on fait du mal à quelqu\'un encore et encore.|Ce n\'est **jamais** la faute de celui qui le subit.|On en parle à un adulte de confiance, ou on appelle le **3018** : c\'est gratuit.|!Celui qui voit peut aider, en allant le dire.',
    ideesFaites:'Une **idée toute faite**, c\'est croire que tout un groupe est pareil : « toutes les filles… », « tous les garçons… ».|Chacun a le droit d\'aimer ce qu\'il veut.|!Cherche un exemple qui montre que c\'est faux.',
    droits:'Tous les enfants du monde ont des **droits** : apprendre, être soigné, être protégé, donner son avis…|Ils sont écrits dans un texte de 1989, accepté par presque tous les pays.',
    republique:'La France est une **République**. Son drapeau est bleu, blanc, rouge.|Sa devise : **Liberté, Égalité, Fraternité**.|Sa fête : le **14 juillet**. Son visage : **Marianne**.',
    rue:'On traverse sur le **passage piéton**, quand le bonhomme est **vert**.|On regarde à gauche, à droite, puis encore à gauche.|On marche sur le **trottoir**, loin du bord.|À vélo, on met un **casque**.',
    secours:'**15** : le SAMU, les médecins. **17** : la police. **18** : les pompiers.|**112** : toutes les urgences, partout en Europe.|**114** : par SMS, pour les personnes sourdes.|!On dit où l\'on est, ce qui se passe, et on ne raccroche pas le premier.',
    // ---- découverte : arts ----
    melanger:'Trois couleurs de base : le **bleu**, le **jaune**, le **rouge**.|bleu + jaune = vert ; rouge + jaune = orange ; bleu + rouge = violet|Avec du **blanc**, c\'est plus clair. Avec du **noir**, c\'est plus foncé.',
    chaudesFroides:'Couleurs **chaudes** : celles du feu et du soleil. Rouge, orange, jaune.|Couleurs **froides** : celles de l\'eau et de la glace. Bleu, vert, violet.',
    clairFonce:'Une couleur **claire** ressemble au blanc.|Une couleur **foncée** ressemble au noir.|!Commence par la plus claire, puis cherche celle qui vient juste après.',
    instruments:'**On souffle** : flûte, trompette.|**On frappe ou on secoue** : tambour, maracas.|**On pince ou on frotte des cordes** : guitare, violon.',
    graveAigu:'Un son **aigu** est haut et fin : un sifflet, un oiseau.|Un son **grave** est bas et profond : un gros tambour, le tonnerre.|!Ce n\'est pas pareil que fort et doux.',
    // ---- anglais : comprendre ----
    rimesEn:'Deux mots **riment** quand ils finissent par le même son : c**at**, h**at**.|Écoute surtout la **fin** de chaque mot.|!L\'écriture peut être différente : bl**ue** et sh**oe** riment.',
    simon:'« **Simon says** » veut dire « Jacques a dit ».|Écoute le premier mot, le verbe : touch (toucher), jump (sauter), sit down (s\'asseoir), stand up (se lever).|!En Difficile, si on n\'entend pas « Simon says », on ne fait rien.',
    jaime:'**I like** : j\'aime.|**I don\'t like** : je n\'aime pas.|!Écoute bien s\'il y a « don\'t ».',
    saluer:'**Hello!** bonjour. **Goodbye!** au revoir.|**Please** : s\'il te plaît. **Thank you** : merci.|**My name is…** : je m\'appelle… **I am six.** : j\'ai six ans.',
    dialogue:'**What\'s your name?** On demande ton prénom : My name is…|**How old are you?** On demande ton âge : I am seven.|**How are you?** On demande comment tu vas : I\'m fine, thank you.',
    comptines:'Écoute le début, puis chante la suite dans ta tête.|Le mot qui manque **rime** souvent avec un mot entendu juste avant.|!Réécoute autant de fois que tu veux.'
  });
  // Anglais : la leçon est la liste des mots ; on touche un mot pour l'entendre.
  function leconMots(id, listes){
    registerLesson({ title:CONTENUS.filter(function(x){ return x.id === id; })[0].nom, build:function(body, U){
      U.p(body, sonPossible('a', 'en') ? 'Touche un mot pour l\'entendre, puis répète-le.' : 'Lis les mots avec un adulte.');
      var d = foDiv('lecon-mots', body);
      ((EN_LISTES[id] || {})[PARCOURS.split('-')[1]] || listes[/-cp$/.test(PARCOURS) ? 0 : listes.length - 1]).forEach(function(x){
        var b = document.createElement('button'); b.type = 'button'; b.className = 'lecon-mot'; b.lang = 'en'; b.textContent = (x.ico !== x.fr ? x.ico + ' ' : '') + x.en;
        var s = document.createElement('small'); s.lang = 'fr'; s.textContent = x.fr; b.appendChild(s);
        b.addEventListener('click', function(){ voixSuite([{ texte:x.en, lang:'en', elem:b }], null); }); d.appendChild(b);
      });
    } }, ['qcm|' + id]);
  }
  (function(){
    function mots(l, fr){ return l.map(function(t, i){ return { en:t, fr:String(fr[i]), ico:String(fr[i]) }; }); }
    var nb = mots(EN_NB, EN_NB.map(function(x, i){ return i; }));
    leconMots('ecouteTouche', [EN_BASE, EN_PLUS]); leconMots('motImageEn', [EN_BASE, EN_PLUS]); leconMots('couleursEn', [EN.couleurs]); leconMots('nombresEn', [nb.slice(0, 11), nb]);
    leconMots('animauxEn', [EN.animaux]); leconMots('ecoleEn', [EN.ecole]); leconMots('mangerEn', [EN.manger]); leconMots('corpsEn', [EN.corps]); leconMots('vetementsEn', [EN.vetements]);
    leconMots('emotionsEn', [EN.emotions.slice(0, 6), EN.emotions]); leconMots('meteoEn', [EN.meteo]); leconMots('familleEn', [EN.famille]);
    leconMots('joursEn', [mots(EN_JOURS, BANKS.JOURS).concat(mots(EN_MOIS, BANKS.MOIS))]);
  })();
