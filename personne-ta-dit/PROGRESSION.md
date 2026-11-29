# Progression — L'Heure des Légendes (ancien nom de travail : Personne T'a Dit ; le dossier s'appelle encore personne-ta-dit)

Mode : Production (session Claude en ligne) · Plateformes : TikTok · Ordinateur : Mac

| # | Étape | Statut | Notes |
|---|---|---|---|
| 1 | Concept | ✅ | « Légendes du monde » (légendes qui font peur, 2e personne). Voir BIBLE-FORMAT.md. Abandonnés : éducatif argent, « Sam et son cerveau » |
| 2 | Chaîne | 🟡 | NOM CHOISI : « L'Heure des Légendes » (@lheuredeslegendes à vérifier par l'élève sur TikTok ET YouTube, non vérifiable d'ici). L'élève veut aussi une chaîne YouTube (elle la crée elle-même) : le nom ne doit PAS évoquer seulement la nuit (légendes « tout court »). Comptes PAS encore créés. Logo : 3 propositions autour de l'heure (marque-export/logo-horloge.png, logo-livre.png, logo-sablier.png ; planche out/propositions-logo.png), choix en attente. Bio : à réécrire avec le nouveau nom. Reste aussi : description YouTube + bannière 2560×1440 |
| 3 | Atelier | ✅ | Dossier : personne-ta-dit/ (branche claude/funny-darwin-ikigyn du dépôt car-agreement). Exemple rendu OK. Clé ElevenLabs enregistrée dans l'environnement « Studio video - Personne T'a Dit » : génération de voix et liste des voix OK (forfait payant actif). Musique non testée |
| 4 | Univers visuel | ✅ | Style sombre à plat validé (src/legendes/Kandicha.tsx, aperçu out/apercu-legende.png). Avatar à refaire dans ce style (pas encore fait) |
| 5 | Script épisode 1 | ✅ | Aïcha Kandicha v2 (règle + HISTOIRE du héros, écrite après le rejet de la v1, pas relue par l'élève avant montage) → scripts/episodes/kandicha.mjs |
| 6 | Voix et musique | ✅ | Narrateur = Antoine RINb2PsSYGXD07PG6mx3, vitesse 1.1. Voix off v2 générée. PAS de musique : l'élève l'ajoute sur TikTok |
| 7 | Montage | 🟡 | Épisode 1 (Kandicha) : out/legende-aicha-kandicha.mp4 (62 s), bug de la lune corrigé, l'élève n'a pas redit si c'était bon et est passée à l'épisode 2. Épisode 2 (l'Ankou, Bretagne) : texte validé (scripts/episodes/ankou.mjs), voix générée, 11 scènes montées (src/episodes/ankou/, composition « Ankou », 87 s), rendue : out/legende-ankou.mp4 (87 s, -13,2 LUFS, contrôle image par image OK), envoyée, avis en attente |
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

## Notes techniques (pour Claude)
- Session en ligne : rendre avec `--browser-executable=/opt/pw-browsers/chromium`.
- Bruitages copiés en local dans `public/sfx/` (remotion.media n'est pas joignable pendant le rendu).
- ElevenLabs : clé injectée par l'environnement. Lancer les scripts avec `ELEVENLABS_API_KEY=proxy-injected NODE_USE_ENV_PROXY=1`.
- Rendu de l'épisode : `npx remotion render Kandicha out/legende-aicha-kandicha.mp4 --browser-executable=/opt/pw-browsers/chromium` (≈ 5 min).
- BUG DE RENDU CONNU : ne jamais mettre de zoom CSS (`scale`) par-dessus le grand décor SVG de la promenade, ni redimensionner ce SVG à chaque image : certaines images sortent avec des bandes répétées (« la lune plusieurs fois »). La caméra passe par la `viewBox` (VuePromenade, Scene `vue`).
- Contrôle après chaque rendu : `ffmpeg -i out/x.mp4 -vf "select='gt(scene,0.12)',showinfo" -an -f null -` → chaque image listée doit être un vrai changement de plan.
- NOUVEAU MOTEUR (à réutiliser pour les prochains épisodes) : src/legendes/Moteur.tsx (`Cadre` = un seul SVG, caméra par viewBox, sous-titres, voix ; `useBlocs` ; `entre`), src/legendes/Gens.tsx (PersoFace / PersoProfil avec un `Look` par personnage), src/legendes/Bretagne.tsx (décors + Ankou + charrette + pages de livre).
- Vérification : une image par sous-titre (milieu de chaque bloc) avant le rendu complet ; rendu long (> 8 min) à lancer en arrière-plan.
- Polices et bruitages : rendre avec les fichiers locaux, le navigateur de rendu ne passe pas par le proxy.

## Calendrier
| Date | Épisode | Écrit | Voix | Monté | Publié |
|---|---|---|---|---|---|

## Bilans hebdomadaires
