# Progression — L'Heure des Légendes (ancien nom de travail : Personne T'a Dit ; le dossier s'appelle encore personne-ta-dit)

Mode : Production (session Claude en ligne) · Plateformes : TikTok · Ordinateur : Mac

| # | Étape | Statut | Notes |
|---|---|---|---|
| 1 | Concept | ✅ | « Légendes du monde » (légendes qui font peur, 2e personne). Voir BIBLE-FORMAT.md. Abandonnés : éducatif argent, « Sam et son cerveau » |
| 2 | Chaîne | 🟡 | Nom : « L'Heure des Légendes » (@lheuredeslegendes, à vérifier par l'élève sur TikTok ET YouTube). Logo choisi : A, l'horloge à l'œil rouge → marque-export/logo.png. Bannière YouTube → marque-export/banniere-youtube.png. Bio, description YouTube, mots-clés → marque-export/kit-chaine.md (bio : 3 options, choix en attente). Comptes TikTok et YouTube PAS encore créés (c'est l'élève qui les crée) ; chauffe 3 jours pas commencée |
| 3 | Atelier | ✅ | Dossier : personne-ta-dit/ (branche claude/funny-darwin-ikigyn du dépôt car-agreement). Exemple rendu OK. Clé ElevenLabs enregistrée dans l'environnement « Studio video - Personne T'a Dit » : génération de voix et liste des voix OK (forfait payant actif). Musique non testée |
| 4 | Univers visuel | ✅ | Style sombre à plat validé (src/legendes/Kandicha.tsx, aperçu out/apercu-legende.png). Avatar à refaire dans ce style (pas encore fait) |
| 5 | Script épisode 1 | ✅ | Aïcha Kandicha v2 (règle + HISTOIRE du héros, écrite après le rejet de la v1, pas relue par l'élève avant montage) → scripts/episodes/kandicha.mjs |
| 6 | Voix et musique | ✅ | Narrateur = Antoine RINb2PsSYGXD07PG6mx3, vitesse 1.1. Voix off v2 générée. PAS de musique : l'élève l'ajoute sur TikTok |
| 7 | Montage | 🟡 | Ép. 1 Kandicha (62 s), ép. 2 l'Ankou (87 s), ép. 3 la Dame de midi (78 s) : rendus dans out/, envoyés ; couvertures dans couvertures/ (Kandicha, Dame de midi ; l'Ankou reste à faire). Ép. 4 le Kelpie (Écosse) : NOUVEAU STYLE 2 demandé par l'élève le 02/12 (« plus comme » @dreadarchives1) : scripts/episodes/kelpie.mjs (écrit et monté sans relecture préalable, l'élève a dit « épisode 4 » directement), voix générée, 8 scènes (src/episodes/kelpie/, composition « Kelpie », 69 s), rendue avec scripts/rendre-et-controler.sh : out/legende-kelpie.mp4 (69 s, 41 Mo, -13,3 LUFS, aucune image suspecte), envoyée, avis en attente |
| 8 | Publication | ⬜ | Liens : |
| 9 | Routine | ⬜ | |
| 10 | Bilan | ⬜ | |

## Références envoyées par l'élève le 28/11 (« on va faire ça »)
5 vidéos TikTok analysées (images + transcription). Deux familles :
- Légendes qui font peur, 2D à plat sombre : @lenvers_ (FR, Kuchisake-onna, 67 s), @darkatlastales (EN, Jiangshi 135 s, Manananggal 72 s).
  Recette : « Au/En [pays], si [signe], ne fais surtout pas [réflexe] » → nom de la créature → description → la légende →
  « mais voici le pire » (règle contre-intuitive) → faiblesse → retour à « toi » ce soir → dernière phrase qui glace.
  Narrateur seul à la 2e personne, sous-titres 2-3 mots avec un mot rouge/jaune, décors nuit, peu de mouvements.
- Histoires en 3D façon blocs : @zaylento.yt (ninja sans pouvoir, 141 s), @pawranoid.pets (le facteur, 71 s).
  Recette : « Dans cette ville, tout le monde est X, sauf moi » → 1re personne → indices → retournement. Sous-titres 1 mot jaune.
  Le rendu 3D n'est PAS faisable avec l'atelier (2D) ; la structure d'histoire, si.
Le concept « Sam et son cerveau » (sketch + voix déjà générés) est en pause tant que l'élève n'a pas choisi.

## Référence pour la vidéo n°2 (envoyée le 29/11 : « inspire-toi de cette vidéo pour la suivante »)
@dreadarchives1, Hachishakusama (Japon), 177 s, en anglais. Ce qui la distingue des références précédentes :
- Récit à la 1re personne (« j'ai appris cette règle trop tard ») : une vraie histoire avec des personnages secondaires
  (grands-parents, oncles), des dialogues courts cités, plusieurs lieux.
- Structure : règle + nom (0-15 s) → la rencontre (15-45) → la légende racontée par la grand-mère, en CARTES ILLUSTRÉES
  façon vieux livre + carte du village (45-75) → les protections (sel, amulette, « n'ouvre pas avant 7 h ») et la nuit
  enfermé : horloge, coups à la fenêtre, fausse voix du grand-père, le sel qui noircit (75-120) → la fuite en camionnette,
  elle marche à côté (120-155) → épilogue qui glace : une statue est cassée, « ma chambre est au 2e étage » (155-177).
- Visuel : décors détaillés et colorés, scènes de JOUR aussi (pas seulement la nuit), beaucoup de personnages, objets
  qui changent (sel, amulette), sous-titres 2-3 mots avec un mot rouge, carton titre avec le nom.
- On NE reprend PAS cette légende, ses personnages ni ses phrases : on garde la structure et les procédés.
L'élève n'a pas répondu sur la vidéo n°1 corrigée (bug de la lune) : elle est passée directement à la suivante.

## Décision du 02/12 : STYLE 2 CONFIRMÉ
L'élève a vu l'épisode 4 (le Kelpie) et a dit : « on reste sur ce style pour le futur ». Tous les prochains épisodes se font en style 2 (src/legendes/Style2.tsx). Couvertures : même gabarit pour tous (nom, règle avec un mot rouge, créature en grand, héros petit, étiquette du pays) dans couvertures/ ; faites : Kandicha, l'Ankou, Dame de midi, Kelpie (les quatre).

## 02/12 (suite) : l'Ankou refait en style 2
L'élève : « refais l'Ankou, les autres sont publiées » → Kandicha, Dame de midi et Kelpie sont EN LIGNE (comptes créés par l'élève ; identifiant exact non communiqué). L'Ankou v1 n'a pas été publié. Refonte : src/episodes/ankou2/ (composition « Ankou2 »), décors src/legendes/Bretagne2.tsx, même voix (src/voix/ankou2.ts = sous-titres en minuscules générés par scripts/sous-titres-minuscules.mjs), rendue : out/legende-ankou-v2.mp4 (87 s, 35 Mo, -13,2 LUFS, aucune image suspecte), envoyée. Couverture couvertures/ankou.png refaite en style 2. Avis de l élève en attente.

## 03/12 : épisode 5, le Chat de Noël (Islande)
Référence envoyée : vidéo Krampus (@alexs.stories, 3 min 08). Repris : date + règle avec un objet + narrateur fautif + grand-mère protectrice + épilogue qui recommence. Texte validé (« a »), scripts/episodes/chat.mjs, voix générée (≈ 2 300 caractères, 2 min 05 de parole), src/episodes/chat/ (composition « ChatDeNoel », 131 s), décors src/legendes/Islande.tsx. Caméra : fonction `plan` (clé = « à partir de cette image, glisse vers cette vue ») — à préférer à `glisse` (qui ARRIVE à la clé, donc montre la phrase suivante trop tôt). Rendue : out/legende-chat-de-noel.mp4 (131 s, 43 Mo, -13,1 LUFS ; images signalées = vrais mouvements, aucune cassée), envoyée. Couverture : couvertures/chat-de-noel.png. Caption donnée dans la conversation.

## 04-05/12 : passage à la 3D (atelier-3d/, skill Studio 3D)
- Ép. 6 le Wendigo (Canada) en 3D : atelier-3d/tools/episodes/wendigo.py, décors src/sets/canada.tsx, 84 s, rendu
  atelier-3d/final/Le Wendigo.mp4, miniature « AU CANADA, NE RÉPONDS JAMAIS » (final/Le Wendigo (miniature).png), caption donnée.
- Le Kelpie a failli être refait par erreur (déjà publié en 2D) : TOUJOURS vérifier la banque de sujets ci-dessous avant de proposer.
  Le décor 3D du loch (src/sets/ecosse.tsx) reste disponible.
- Ép. 7 la Llorona (Mexique) en 3D : tools/episodes/llorona.py, décors src/sets/mexique.tsx (rivière + pont, cellule du
  moine, Tenochtitlan ; accessoire llorona), 23 plans, voix générée (≈ 1 080 crédits, 62 s). Citation de Sahagún corrigée
  (« Ô mes enfants, où vais-je vous emmener ? »).
- Technique 3D : rendu en un seul onglet (concurrency 1, sinon images cassées) ; calage des mots par ElevenLabs
  (`ALIGN=elevenlabs`, huggingface bloqué) ; audio mp3_44100_128 (le 192 est réservé au forfait Creator) ;
  un accessoire ne doit pas contenir de grande sphère transparente (le contour noir du moteur en fait une boule noire).

## Notes techniques (pour Claude)
- Session en ligne : rendre avec `--browser-executable=/opt/pw-browsers/chromium`.
- Bruitages copiés en local dans `public/sfx/` (remotion.media n'est pas joignable pendant le rendu).
- ElevenLabs : clé injectée par l'environnement. Lancer les scripts avec `ELEVENLABS_API_KEY=proxy-injected NODE_USE_ENV_PROXY=1`.
- Rendu de l'épisode : `npx remotion render Kandicha out/legende-aicha-kandicha.mp4 --browser-executable=/opt/pw-browsers/chromium` (≈ 5 min).
- BUG DE RENDU CONNU : ne jamais mettre de zoom CSS (`scale`) par-dessus le grand décor SVG de la promenade, ni redimensionner ce SVG à chaque image : certaines images sortent avec des bandes répétées (« la lune plusieurs fois »). La caméra passe par la `viewBox` (VuePromenade, Scene `vue`).
- RENDRE AVEC `scripts/rendre-et-controler.sh <Composition> <sortie.mp4> "<images attendues>"` : le défaut des images cassées est ALÉATOIRE (pas lié au zoom CSS comme cru d'abord) ; le script repère les changements brusques hors liste, re-rend ces images en `still` et les recolle. Éviter les mouvements de caméra très rapides (pages du livre = coupes). Grain FIXE (un grain animé donne des fichiers de 350 Mo). Le navigateur chromium_headless_shell ne marche pas ici (certificat des polices Google refusé).
- Contrôle après chaque rendu : `ffmpeg -i out/x.mp4 -vf "select='gt(scene,0.12)',showinfo" -an -f null -` → chaque image listée doit être un vrai changement de plan.
- STYLE 2 (à utiliser à partir de l'épisode 4) : src/legendes/Style2.tsx (`Monde` = plan avec caméra `glisse(frame, clés)`, grain public/grain.png, sous-titres en minuscules avec le mot prononcé en rouge, `Petit` = petits personnages en pied avec une `Tenue`), src/legendes/Ecosse.tsx (grand décor large `Loch`, `Kelpie`). Principes : personnages petits dans un grand décor détaillé, UNE coupe par scène de voix, la caméra glisse, presque pas de gros plans de visage.
- ANCIEN MOTEUR style 1 (épisodes 2 et 3) (à réutiliser pour les prochains épisodes) : src/legendes/Moteur.tsx (`Cadre` = un seul SVG, caméra par viewBox, sous-titres, voix ; `useBlocs` ; `entre`), src/legendes/Gens.tsx (PersoFace / PersoProfil avec un `Look` par personnage), src/legendes/Bretagne.tsx (décors + Ankou + charrette + pages de livre).
- Vérification : une image par sous-titre (milieu de chaque bloc) avant le rendu complet ; rendu long (> 8 min) à lancer en arrière-plan.
- Polices et bruitages : rendre avec les fichiers locaux, le navigateur de rendu ne passe pas par le proxy.

## Calendrier
| Date | Épisode | Écrit | Voix | Monté | Publié |
|---|---|---|---|---|---|

## Bilans hebdomadaires

## Épisode 8 (3D) — La Pontianak (Malaisie) — TEST nouveau format
- Format testé : recette du compte de référence @monsieur.minuit0 (question au spectateur en 1re seconde, deux phrases d'annonce, heure + prénom + lieu, horloge à l'écran, héroïne qui pense tout haut, règle cachée, dernière phrase qui retourne tout, coupe sèche).
- Livré : `atelier-3d/final/La Pontianak.mp4` (63,6 s, sans musique) + miniature « EN MALAISIE, UN BÉBÉ PLEURE ? N'OUVRE PAS ».
- Si le test ne prend pas : l'élève choisira l'option A (5 idées d'histoires originales en situation moderne, même recette).
- Pontianak est maintenant faite : ne plus la proposer.

## Épisode 9 (3D) — Teke Teke (Japon)
- Le format « question + histoire » est VALIDÉ par l'élève (07/12 : « ce format est parfait », plus de vues et de likes sur la Pontianak). C'est le format par défaut.
- Demande de l'élève : image plus dynamique. Fait : pluie, train qui passe, feux rouges, caméras qui suivent la marche et la course, coupes sèches, héros en jaune.
- Livré : `atelier-3d/final/Teke Teke.mp4` (63,3 s, sans musique) + miniature « AU JAPON, TEKE… TEKE… ? COURS ».
- Teke Teke est faite : ne plus la proposer. Restent dans la banque : Banshee, Baba Yaga, Nøkken.
- Technique : `ALIGN=elevenlabs` + proxy aussi pour `episode.mjs align` ; l'accessoire train s'appelle `densha` (« train » est déjà pris).

## Épisode 10 (3D) — La Banshee (Irlande)
- Demande de l'élève (11/12) : même format « question + histoire », mais images à améliorer (« c'est bof »), en s'inspirant de vidéos 3D virales.
- TikTok et YouTube ne sont pas joignables depuis la session, vidIQ et Composio n'ont plus de crédits : référence utilisée = les images déjà capturées du compte @monsieur.minuit0 (sombre, très contrasté, taches de lumière colorée, cadrages serrés).
- Nouveau look « cinéma » : palettes de nuit sombres avec lune forte (`lande`, `chaumiere`, `chaumiereNuit` dans `src/sets/look.tsx`), halos lumineux (`Halo` dans `src/sets/irlande.tsx`), rayon de lune, brume, flaques, herbes, étalonnage `cine` / `cineChaud` (vignette + grain) dans `ShotView.tsx`.
- Livré : `atelier-3d/final/La Banshee.mp4` (65,3 s, sans musique) + miniature.
- La Banshee est faite : ne plus la proposer. Restent dans la banque : Baba Yaga, Nøkken.
- Piège : sur le chemin, le muret sud est à z = 2.0 ; une caméra basse à z > 1.7 se retrouve dans le mur (premier plan refait pour ça).

## 12/12 : changement de cap — THREAD HORREUR en 2D
- L'élève : les 3 dernières vidéos 3D ont fait un flop (la mieux : la Pontianak, « un bébé pleure »), « le graphisme c'est bof ». Décision de l'élève : on repasse en 2D (style 2) et on fait du « thread horreur » (histoire inventée, 1re personne) sur le même compte.
- TOUJOURS ouvrir la skill `histoires-originales-tiktok-ia` avant de proposer une histoire (l'élève l'a demandé) : proposer plusieurs histoires au format de la skill (la phrase à deux moitiés, qui on aime, ce que le public sait, dernière réplique), elle choisit un numéro.
- Thread n°1 : « La soupe du 4e » (choisie parmi 3 ; non retenues : « Le 3e étage », « Les deux garçons » ; rejetée : « Le babyphone », jugée nulle). Texte scripts/episodes/soupe.mjs, voix générée (975 caractères, 58 s), scènes src/episodes/soupe/ (composition « Soupe », 61 s), décor src/legendes/Immeuble.tsx (Palier, Salon, Hall, Bol, Ombre), bruitages public/sfx/horreur/ (faits avec ffmpeg), étiquette « THREAD HORREUR » en haut de la vidéo.
- Livré : out/thread-soupe-du-4e.mp4 + couvertures/soupe-du-4e.png (refaite sans spoiler : « THREAD HORREUR · LA SOUPE DU 4E · TOUS LES SOIRS »). Avis de l'élève en attente.
- Cadrage : les sous-titres couvrent l'écran de 62 à 76 % ; placer le sol du palier vers 60 % (vue.y ≈ 1230 pour z 1,3).

## RÈGLE DES MINIATURES (demandée par l'élève le 12/12, valable pour TOUTES les prochaines)
- La miniature ne spoile JAMAIS : pas de créature, pas d'indice de la chute (œil au judas, silhouette, mot), pas de question ou de phrase qui met sur la piste (« QUI LAVE LE BOL ? », « NE RAMASSE JAMAIS CE PEIGNE », « N'OUVRE PAS »).
- Elle montre seulement la situation de départ (ce qu'on voit dans les 5 premières secondes) + l'étiquette du format (« THREAD HORREUR » ou « LÉGENDE ») + le nom de l'histoire, 2 à 5 mots.
- Même règle pour la légende TikTok et le titre YouTube : ne pas écrire la chute.

## 13/12 : retour aux LÉGENDES en 2D
- L'élève : le thread horreur « La soupe du 4e » n'a pas marché → on revient aux légendes du monde, en 2D (style 2), format « question + histoire ». Mettre « LÉGENDE » sur la miniature (demande du 12/12), sans spoiler.
- Jamais faites : Baba Yaga, Nøkken, Tokoloshe. Proposées le 13/12 : Tokoloshe, la Dame blanche (France), Nøkken.
- Légende « La Dame blanche » (France, affaire de Palavas, 20 mai 1981) : choisie par l'élève (n°2). Texte + sources scripts/episodes/dameblanche.mjs, voix générée (1 058 caractères, 59 s), scènes src/episodes/dameblanche/ (composition « DameBlanche », 62 s), décors src/legendes/Route.tsx (Route, R5, Dame, Habitacle, Parebrise, Commissariat). Étiquette « LÉGENDE · FRANCE » en haut.
- Livré : out/legende-dame-blanche.mp4 + couvertures/dame-blanche.png (sans spoiler : « LÉGENDE · LA DAME BLANCHE · FRANCE, 1981 », la voiture seule). Avis de l'élève en attente. La Dame blanche est faite : ne plus la proposer.
- Outil de contrôle : une image par phrase (remotion still --scale=0.4 au milieu de chaque bloc, assemblées avec ffmpeg tile) avant le rendu complet.

## 13/12 (suite) : FORMAT FIXE = celui de la Dame de midi (demande de l'élève, valable pour toutes les prochaines vidéos)
- Chaque vidéo COMMENCE par la phrase « Il existe une légende où… » (toujours ces mots-là en premier).
- Ensuite, la construction de l'épisode 3 (scripts/episodes/midi.mjs) : la règle + le nom de la créature (≈ 10 s) → récit à la 1re personne (« J'avais 14 ans… ») → ce que l'ancien avait dit (comment elle attaque, la seule chose qui la retient) → l'épreuve → la délivrance → l'épilogue qui glace. 70 à 80 s.
- Sous-titres comme dans cet épisode : courts, en MAJUSCULES, un mot en rouge (champ `affiche` avec *étoiles*), un plan ou une action par phrase.
- Mon interprétation (à confirmer par l'élève) : « format » = la construction du texte + les sous-titres + l'image de cet épisode (moteur style 1 : src/legendes/Moteur.tsx, Gens.tsx, Champs.tsx).
- Toujours : miniature sans spoiler, étiquette « LÉGENDE », faits vérifiés avec sources, voix après accord.
- Précision de l'élève : la phrase d'ouverture peut commencer par le pays : « En [pays], il existe une légende… » (ou « Il existe une légende où… »). Les mots « il existe une légende » sont toujours dans la première phrase.

## 13/12 (suite) : légende « Le Tokoloshe » (Afrique du Sud) — premier épisode au format fixe
- Choisie par l'élève (n°1). Ouverture : « En Afrique du Sud, il existe une légende qui interdit de dormir près du sol. »
- Texte + sources : scripts/episodes/tokoloshe.mjs (1 189 caractères, voix 71 s, vidéo 75 s). Vérifié : petit esprit mauvais, lits surélevés sur des briques car il ne sait pas grimper. Inventé : la fille, la grand-mère, la voix imitée, la brique retirée.
- Scènes : src/episodes/tokoloshe/ (composition « Tokoloshe »), décors src/legendes/Chambre.tsx (Chambre, Lit, Pile, Brique, Tok, Yeux, Main, Dehors, looks FILLE et MAMIE). Moteur style 1 (comme la Dame de midi).
- Livré : out/legende-tokoloshe.mp4 + couvertures/tokoloshe.png (sans spoiler : « LÉGENDE · LE TOKOLOSHE · AFRIQUE DU SUD », la fille dans le lit sur briques, pas de créature). Le Tokoloshe est fait : ne plus le proposer. Restent jamais faites : Baba Yaga, Nøkken.

## 13/12 (suite) : YouTube
- L'élève a des légendes pas encore sur YouTube. Chaîne @lheuredeslegendes reliée via Composio (compte « youtube_cade-widish »), mais l'API YouTube a répondu « quota dépassé » (quota partagé de l'outil). Repli : vidéos SANS musique + fiche YOUTUBE-BROUILLONS.md (titres, descriptions sans spoiler) envoyées ; l'élève les met elle-même en brouillon. Elle ajoute sa musique elle-même (ne pas ajouter de musique).
- Musique d'horreur originale possible : scripts/musique_horreur.py (wav régénérables, non versionnés).

## 22-23/12 : trois légendes 2D au format fixe (demande « 3 légendes qui font peur en 2D »)
- Le skill histoires-originales-tiktok-ia n'était plus disponible dans la session : textes écrits dans le format habituel.
- Kuchisake-onna (Japon, 1979) : scripts/episodes/kuchisake.mjs, décors src/legendes/Japon.tsx (Rue, Masquee, Cartable, Bonbon, Ecole, Casiers, Maison), composition « Kuchisake », out/legende-kuchisake-onna.mp4 (70 s), couvertures/kuchisake-onna.png.
- L'Aswang (Philippines) : scripts/episodes/aswang.mjs, décors src/legendes/Philippines.tsx (Interieur, Dehors, Couchee, Fil, Sel, BolSel, Ail, Oiseau), composition « Aswang », out/legende-aswang.mp4, couvertures/aswang.png.
- Le Nøkken (Norvège) : scripts/episodes/nokken.mjs, décors src/legendes/Norvege.tsx (Lac, Cheval, Notes, EauDevant), composition « Nokken », out/legende-nokken.mp4, couvertures/nokken.png.
- Les trois sont faites : ne plus les proposer. Reste jamais faite dans la banque : Baba Yaga.
