# Atelier 3D (Studio 3D AI Cash Factory)

Cet atelier fabrique des Shorts YouTube / TikTok en 3D : un héros bonhomme à grosse tête noire dans un monde low-poly
coloré, une voix off, des sous-titres incrustés mot à mot, des chiffres et des tampons qui claquent, des caméras qui
bougent tout le temps. Tout est dessiné et animé **en code** (Remotion 4 + Three.js) : aucune image IA, aucun coût par
vidéo à part la voix ElevenLabs.

L'élève est souvent débutant : parle-lui simplement, en français, en le tutoyant, et fais toi-même les commandes.
Sa progression est dans `PROGRESSION.md` (lis-le en début de conversation), sa bible de chaîne dans `BIBLE.md`.

## À lire avant de travailler
- `docs/STYLE.md` : le style maison (personnages, monde, caméra, rythme, textes à l'écran).
- `docs/PERSONNAGES.md` : comment habiller le héros et les seconds rôles (`src/cast.ts`).
- `docs/DECORS.md` : les décors disponibles et comment en créer un nouveau.
- `docs/MOTEUR.md` : le format exact de `episode.json` et les pièges du moteur (en anglais).
- L'épisode modèle : `tools/episodes/demo_micro_ondes.py` (un builder Python qui écrit `episode.json`).

## Fabriquer un Short (le circuit)
Tous les fichiers d'un épisode sont dans `public/episodes/<slug>/`. Le builder est `tools/episodes/<slug_avec_underscores>.py`.

1. **Script** validé par l'élève : `public/episodes/<slug>/script.md` (narration exacte, 65 à 75 s, CTA vers 75 %).
2. **Builder** : copie `demo_micro_ondes.py`, un plan par phrase (2 à 4 s), cadrage avec `cadre(tete(pos), 'gros'|'moyen'|'pied'…)`
   de `tools/episodes/shotkit.py`. Lance-le : `python3 -I tools/episodes/<fichier>.py` (Windows : `.venv\Scripts\python -I …`).
3. **Aperçu sans voix** (gratuit) :
   - `node tools/episode.mjs draft <slug>` (minutage estimé) ;
   - `node tools/valider.mjs <slug>` (0 problème) puis `node tools/qa.cjs audit <slug>` (0 erreur, lis chaque avertissement) ;
   - `node tools/planche.mjs <slug>` → `out/<slug>/planche.jpg` : **regarde chaque image** (visage au-dessus des
     sous-titres, rien coupé, pas de caméra dans un mur, pas de vide, textes lisibles). Corrige, recommence.
4. **Voix** (payante, une seule fois) : `node tools/voix.mjs <slug>` affiche le devis ; après l'accord de l'élève,
   `node tools/voix.mjs <slug> --go` génère, nettoie et cale chaque mot (`align`). Ne relance jamais `--go` pour rien.
   Après une retouche du builder : relance le builder puis `node tools/episode.mjs align <slug>` (gratuit, pas de nouvelle voix).
5. **Planche sur le vrai minutage** (`node tools/planche.mjs <slug>`) et audit, puis **rendu** : `node tools/build-episode.mjs <slug>`
   → `final/<titre>.mp4` (−14 LUFS, bruitages et musique générés). Pour vérifier un passage : `--from 10 --to 20`.
6. **Contrôle** : regarde `out/<slug>/sheet_*.png`, extrais quelques images du MP4 (début, chaque coupe des 10 premières
   secondes, CTA, fin). Corrige et re-rends seulement si besoin.
7. **Miniature = première image** de la vidéo (composition `Cover`, ou un plan fort du Short) ; publication à la main
   ou via l'outil de l'élève. Pas de hashtag dans les titres et descriptions sauf si l'élève le veut.

## Règles maison
- **Une seule voix**, générée en une fois : le narrateur lit tout, y compris les répliques (entre guillemets).
- **Les textes ne changent jamais après la voix** : si une phrase est fausse, on le dit à l'élève avant de repayer.
- **Repères de mots** : tout effet se cale sur un mot dit (`"@mot"`, sans accents : `"@ete"`), pas sur des secondes.
- **Zones sûres** (gérées par le moteur, `src/episode/safe.ts`) : rien d'important dans les 13 % du haut ni les 25 % du bas ;
  visages entre 0,42 et 0,55 de la hauteur ; sous-titres entre 62 et 76 %.
- **La couleur signature du héros** n'est portée par personne d'autre (ni figurants, ni foules, ni décors).
- **Faits vérifiés** : chaque chiffre du script a une source ; on l'écrit en tête du builder.
- **S'inspirer, jamais copier** : on reprend des mécaniques (rythme, structure), jamais les personnages, noms, visuels
  ou textes d'une autre chaîne.
- **Disque** : chaque rendu copie `public/` dans un dossier temporaire ; les outils fournis le nettoient. Ne vide jamais
  le dossier temporaire partagé sans demander.
- Rendu 3D toujours avec `--gl=angle` si tu appelles `npx remotion` toi-même (sinon c'est très lent).
