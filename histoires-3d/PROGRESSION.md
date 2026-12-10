# Progression : Studio Roblox 3D

Mis à jour le : 2026-12-10
Studio : `~/Projets/histoires-3d` (raccourci vers le dépôt `car-agreement/histoires-3d`, branche `claude/bold-fermi-24cku8`)  ·  Ordinateur : session cloud Linux (machine temporaire : studio à sauvegarder)  ·  `node_modules.nosync` : non
Chaîne : nom « Dans cette ville », @danscetteville_roblox (dans `src/chaine.ts`), pastille DCV
Musique de fond : aucune dans le fichier (choix du 2026-12-10) ; le son tendance est ajouté dans TikTok / YouTube Shorts à la publication (étape 9), volume bas
Clé ElevenLabs : ✅ compte déjà branché à la session cloud (forfait Starter, 29 488 caractères restants le 2026-12-10) ; pas de clé dans `.env` : lancer les scripts avec `NODE_USE_ENV_PROXY=1` et une clé factice `ELEVENLABS_API_KEY`
Troupe : ✅ `TROUPE.md` (héros : Kenzo, voix : Corentin `IHngRooVccHyPqB4uQkG`, +3 demi-tons)
Publication : à la main (par défaut) / Upload-Post (option, s'il a déjà une clé)

## Histoire en cours
- **id** : hoquet  (minuscules, sans accent : sert pour `scripts/episodes/<id>.mjs`, `src/voix/<id>.ts`, `public/voix/<id>/`)
- **Titre** : « Dans cette ville, on vit sur le dos d'une tortue qui a le hoquet »
- **Composition** : …  ·  **Couverture** : …  (déclarées dans `src/Root.tsx`)
- **Partie** : 1 / 2 / …
- **Inspiration** : idée originale de la banque (`GEA-1`), aucune vidéo précise

## Les 9 étapes
(L'étape 2 et l'étape 3 ne se font qu'une fois par studio ; pour une nouvelle histoire : 1, puis 4 à 9.)
- [x] 1. L'idée : `HISTOIRE.md`  ·  date : 2026-12-10  ·  porte B ; HISTOIRE.md : La tortue qui a le hoquet (hoquet, GEA-1) ; inspiration : aucune
- [x] 2. Le studio : installé et testé (images, vidéo 3 s, carte d'abonnement), chaîne remplie, ElevenLabs OK, pas de musique dans le fichier (son ajouté dans l'appli)  ·  date : 2026-12-10
- [x] 3. Ta troupe : Kenzo, Romy, Sandra, Mamie Ginette, M. Pognon, Roger ; `out/casting/troupe.jpg` validée ; voix du héros choisie (audition, A) ; autres voix à choisir ; pas de connecteur ElevenLabs  ·  date : 2026-12-10
- [x] 4. Le script : `SCRIPT-hoquet.md` v2 validé (moule A, standard ; 256 mots, ≈ 77 s, 9 scènes, bascule 61 %, CTA 72 %, 1 691 caractères ; accroche « toutes les maisons sautent toutes les neuf secondes » ; `maire` = M. Pognon, voix à choisir ; fin ouverte vers une partie 2)  ·  date : 2026-12-10
- [x] 5. Décor et lieux : lieu prêt `dos-tortue` (`<DosGeant animal="tortue" />`), images `out/galerie/dos-tortue-0.jpg` et `-1.jpg` validées ; à ajouter au montage : fontaine à sec / pleine, maison de mamie au bord, stand de casques, piscine du maire, langue de la tortue, boulanger (perso de passage)  ·  date : 2026-12-10
- [ ] 6. La voix et la musique : voix générée, accélérée ×1,2, montée de 3 demi-tons, bruitages, musique  ·  date : …
- [x] 7. Le montage : planche de contrôle de chaque scène validée  ·  date : …
- [ ] 8. Rendu et relecture : vidéo finale relue, bloquants corrigés (tours de relecture : …)  ·  date : …
- [ ] 9. Miniature et publication : textes + heure validés, publié ou fichier prêt  ·  date : …

## Où on en est
Étape 6 : voix générée (1 691 caractères), accélérée ×1,2, narrateur +3 demi-tons, pas de fichier de musique (son tendance ajouté dans l'appli). Avis de l'élève sur la voix : en attente.
Étape 7 : montage écrit (`src/episodes/hoquet/TortueHoquet.tsx`, composition `TortueHoquet`), planches de contrôle dans `out/controle/`. Les 9 scènes sont validées par l'élève (2026-12-10).
Étape 8 : rendu final lancé (`node out/rendu-final.mjs TortueHoquet CouvertureTortueHoquet hoquet "Tortue hoquet"`), relecture à faire ensuite.

## Fichiers clés
| Quoi | Fichier |
|---|---|
| Troupe | `TROUPE.md` + `src/troupe/ma-troupe.ts` (planche : `out/casting/troupe.jpg`) |
| Concept | `HISTOIRE.md` |
| Script | `SCRIPT-<id>.md` |
| Voix (texte, voix, vitesse) | `scripts/episodes/<id>.mjs` |
| Voix générée | `public/voix/<id>/` (originaux : `public/voix/<id>-original/`) + `src/voix/<id>.ts` |
| Montage | `src/episodes/<id>/<Fichier>.tsx` |
| Décor ajouté ou modifié | `src/blocs/…` / `src/blocs/ville/…` |
| Bruitages créés | `public/sons/…` |
| Images de contrôle | `out/controle/` |
| Vidéo finale | `out/<nom>.mp4` |
| Miniature (1re image) | `out/couverture-<id>.png` |
| Relecture | `out/relecture/` |

## Décisions prises
- 2026-12-10 : session cloud sans carte graphique. Rendu logiciel (≈ 5 min pour 3 s de la ville de nuit) ; navigateur de rendu remplacé par un lanceur (`node_modules/.remotion/…/chrome-headless-shell`) qui passe par le proxy et SwiftShader ; délai de démarrage porté à 180 s dans `remotion.config.ts` (ajouter `--timeout=180000` aux `still`).
(une ligne par décision, avec la date, pour ne pas les redemander)
- Narrateur : le héros de `TROUPE.md` (voix : … , `voice_id` …), vitesse 1,15, accélérée ×1,2, +3 demi-tons
- Autres voix : … (perso de la troupe → voix, comme dans `TROUPE.md`)
- Musique : …, volume …
- Décor : ville de nuit / autre : …  ·  météo : …
- Personnages de l'épisode (pris dans la troupe) : héros …, proches …, créature …
- Choses refusées par l'utilisateur : …

## Publiés
| Date | id | Titre | YouTube | TikTok | Vues à J+2 |
|---|---|---|---|---|---|
| | | | | | |

## Idées de partie 2 (et suivantes)
- … (ce qui se passe juste après la fin en suspens)
- …

## Idées d'histoires en réserve
- `AMO-3` « Dans cette ville, chaque fois que quelqu'un pense à toi, une fleur pousse dans ton jardin. » (quartier, émotion)
- `PHY-5` « Dans cette tour, l'escalier a une marche de plus chaque soir. » (tour, mystère)


## Étape 8 (2026-12-10)
- Vidéo : `out/Tortue hoquet.mp4` (73,5 s, 1080×1920, −14,1 LUFS), couverture `out/couverture-hoquet.png` (validée par l'élève).
- 2 tours de relecture. Corrigé : caméra dans un toit à 0:31 et 0:47 (plan fontaine), barre rouge devant le boulanger à 0:08.
- Mineurs assumés : le maire flotte allongé dans la piscine ; plan de la langue un peu serré.
- Étape 9 en cours : textes proposés (3 variantes), l'élève a demandé des hashtags ; choix des textes en attente.
