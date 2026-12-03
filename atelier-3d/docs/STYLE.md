# Le style maison

Le but : qu'en une demi-seconde, sans le son, on reconnaisse ta chaîne. Ce qui est fixe (le moteur s'en occupe) et ce
qui est à toi (ta niche, ton héros, tes couleurs, tes décors).

## Fixe : le rendu
- **Personnages** : grosse tête sphérique noire mate avec un liseré crème sur le bord, visage en petits traits blancs
  (yeux ovales, bouche fine, sourcils seulement quand ça compte), corps en bâtons noirs, vêtements « gonflés » en
  aplats de couleur avec un contour noir. Code : `src/engine/Stickman.tsx`.
- **Monde** : low-poly, couleurs pastel franches, ombres douces d'un seul soleil, pas de photo-réalisme.
  Le grain et le vignettage final sont dans `src/overlays/Grade.tsx`.
- **Textes à l'écran** : bandeau titre en haut (2 lignes en capitales), sous-titres mot à mot au milieu-bas avec le mot
  fort en jaune, tampons (« FONDU ! »), étiquettes (« ÉTATS-UNIS · 1945 »), chiffres dorés qui comptent, cartes plein écran.

## Fixe : le rythme d'un Short
- **65 à 75 secondes** (au-delà d'une minute, mieux pour la monétisation), 18 à 25 plans.
- **Un plan toutes les 2 à 4 secondes**, jamais deux plans identiques de suite : alterne gros plan, plan moyen, en pied,
  plan large du décor, insert sur un objet, carte chiffrée.
- **La caméra bouge toujours** un peu : on s'approche (tension), on recule (révélation), on glisse (respiration),
  zoom brutal (choc). Contre-plongée pour un moment fort, plongée pour un perso écrasé.
- **Un décor par lieu de l'histoire** : 3 à 6 décors par Short. Plus c'est riche et varié, mieux ça retient.
- **Le son** : bruitages générés (whoosh, pop, impact, battement de cœur…) calés sur les mots, musique d'ambiance
  sous la voix, volume final −14 LUFS.

## À toi : ce qui fait ta chaîne
- **Ton héros** : sa tenue et surtout **sa couleur signature** (`src/cast.ts`, voir `PERSONNAGES.md`). Il ouvre et ferme
  chaque épisode, c'est lui qu'on reconnaît.
- **Ta niche et ton ton** : sérieux et mystérieux, drôle et moqueur, épique… Il change la voix, la musique, les décors.
- **Tes décors récurrents** : un lieu « maison » où ton héros revient (son bureau, son labo, son vaisseau…).
- **Ton bandeau** : même structure à chaque vidéo (ligne 1 = la promesse, ligne 2 = le teaser).
