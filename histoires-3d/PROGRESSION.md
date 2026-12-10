# Progression : Studio Roblox 3D

Mis à jour le : 2026-12-10
Studio : `~/Projets/histoires-3d` (raccourci vers le dépôt `car-agreement/histoires-3d`, branche `claude/bold-fermi-24cku8`)  ·  Ordinateur : session cloud Linux (machine temporaire : studio à sauvegarder)  ·  `node_modules.nosync` : non
Chaîne : nom « Dans cette ville », @danscetteville_roblox (dans `src/chaine.ts`), pastille DCV
Musique de fond : `public/musique/fond.mp3` = … (titre, artiste, bibliothèque audio YouTube)  (durée …)  /  à fournir avant l’étape 6
Clé ElevenLabs : ✅ compte déjà branché à la session cloud (forfait Starter, 29 488 caractères restants le 2026-12-10) ; pas de clé dans `.env` : lancer les scripts avec `NODE_USE_ENV_PROXY=1` et une clé factice `ELEVENLABS_API_KEY`
Troupe : ⬜ à créer (étape 3) / ✅ `TROUPE.md` (héros : …, voix : … / à choisir)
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
- [ ] 2. Le studio : installé le 2026-12-10, images test + test vidéo 3 s OK, `src/chaine.ts` rempli, ElevenLabs OK ; reste : musique (A maintenant / B plus tard), validation des images, sauvegarde du studio
- [ ] 3. Ta troupe : prénoms neufs, looks choisis, `out/casting/troupe.jpg` validée, `TROUPE.md`, voix du héros  ·  date : …
- [ ] 4. Le script : `SCRIPT-<id>.md` validé (… s, … plans, CTA vers 75 %)  ·  date : …
- [ ] 5. Décor et lieux : planche du décor et des persos de l'épisode validée  ·  date : …
- [ ] 6. La voix et la musique : voix générée, accélérée ×1,2, montée de 3 demi-tons, bruitages, musique  ·  date : …
- [ ] 7. Le montage : planche de contrôle de chaque scène validée  ·  date : …
- [ ] 8. Rendu et relecture : vidéo finale relue, bloquants corrigés (tours de relecture : …)  ·  date : …
- [ ] 9. Miniature et publication : textes + heure validés, publié ou fichier prêt  ·  date : …

## Où on en est
Étape 2 presque finie : studio installé et testé. On attend de l'utilisateur : « on continue ? », le choix pour la musique, et où sauvegarder le studio (machine cloud temporaire).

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
