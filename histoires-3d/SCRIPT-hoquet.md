# « La tortue qui a le hoquet » : script v2 (2026-12-10, validé)

Fichier voix : `scripts/episodes/hoquet.mjs` (le texte exact, bloc par bloc).

- **id** : `hoquet`  ·  **code banque** : `GEA-1`
- **Famille** : on vit sur un géant  ·  **Lieu principal** : `dos-tortue` + flashs : boulangerie et place de la même ville, chez mamie
- **Ton** : absurde, humour  ·  **Moule** : A (ville à loi)
- **La loi** : la tortue géante qui porte la ville a le hoquet, et à chaque hoquet tout saute
- **Inspiration** : idée originale de la banque (aucune vidéo précise)
- **Format** : standard 70-80 s
- **Durée estimée** (`node scripts/duree.mjs hoquet`) : 250 mots, 9 scènes ≈ 75 s
- **Bascule** : ≈ 45 s, soit 60 %  ·  **CTA** : ≈ 54 s, soit 72 % : « Abonne-toi avant le prochain hoquet. Il reste neuf secondes. »
- **Coût voix** : ≈ 1 655 caractères ElevenLabs
- **Fin** : histoire complète + porte ouverte vers une partie 2 (« … elle a commencé à éternuer. »)

## Le casting
| Rôle | Perso | Voix | Dans `qui` |
|---|---|---|---|
| Narrateur, 10 ans | Kenzo (`kenzo`) | Corentin `IHngRooVccHyPqB4uQkG` (petite voix, + 3 demi-tons) | (aucun) |
| Le maire | M. Pognon (`pognon`) | à choisir (étape 6) | `maire` |
| La grand-mère | Mamie Ginette (`ginette`) | muette dans cet épisode | |
| Figurants : le boulanger, Romy, Sandra, Roger, les habitants | | (muets) | |

## La loi à l'écran
- « HIC ! » en gros, la tortue tressaute, toutes les maisons et les habitants décollent puis retombent.

## Le son
- Musique : aucune dans le fichier (son tendance ajouté dans l'appli à la publication).
- Bruitages : hoquet géant, maisons qui retombent, crêpe qui claque, « bouh » de foule, eau qui coule, tortue qui boit, reniflement final.
- La bascule : un silence ≈ 1 s avant « Alors j'ai compris ».

## Les textes à l'écran (hors sous-titres)
- « HIC ! », le compteur de Kenzo (7… 8… 9…), le compteur de la maison de mamie (3 m → 2 m → 1 m).

---

## Le script scène par scène (le narrateur, c'est Kenzo)
| # | Scène (`id`) ≈ début | Texte dit (une phrase = un plan) | Qui parle | À l'écran | Mot jaune |
|---|---|---|---|---|---|
| 1 | **La loi** (`loi`) 0 s | « Dans cette ville, toutes les maisons sautent toutes les neuf secondes, parce que notre tortue a le hoquet. » / « Eh oui. On vit sur le dos d'une tortue géante. » / « Et personne ne sait comment l'arrêter. » | Kenzo | La tortue de 3/4, la ville sur son dos ; HIC, tout décolle | SAUTENT, TORTUE, SAIT |
| 2 | **2 exemples** (`exemples`) 8 s | « Le boulanger ne vend plus que des crêpes : elles se retournent toutes seules. » / « Et mamie Ginette a scotché ses douze tasses à la table. » | Kenzo | La boulangerie, crêpe en l'air ; mamie et ses tasses scotchées | CRÊPES, DOUZE |
| 3 | **Sauf moi** (`moi`) 15 s | « Tout le monde tombe dix fois par jour. » / « Sauf moi. Moi, je compte. » / « Neuf secondes entre deux hoquets. Jamais une de plus. » | Kenzo | Les habitants par terre ; Kenzo debout qui compte sur ses doigts | DIX, MOI, NEUF |
| 4 | **Problème + indice** (`probleme`) 22 s | « Le problème, c'est la maison de mamie, tout au bord de la carapace. » / « À chaque hoquet, elle glisse d'un mètre. Il en reste trois. » / « Le maire, lui, vend des casques. » / **« Vingt pièces le casque. C'est pas gratuit ! »** / « Il a même vidé la fontaine pour remplir sa piscine. » | Kenzo / M. Pognon | La maison bleue au bord ; le stand de casques ; la fontaine à sec | CARAPACE, TROIS, CASQUES, GRATUIT, FONTAINE |
| 5 | **2 essais** (`essais`) 36 s | « Alors toute la ville a essayé de lui faire peur. Trois, deux, un… BOUH ! » / « Raté. Double hoquet. » / « On lui a bouché le nez avec un matelas. » / « Triple hoquet. Plus qu'un mètre. » | Kenzo | La foule qui crie ; double saut ; le matelas sur le nez ; triple saut | BOUH, DOUBLE, MATELAS, TRIPLE |
| 6 | **La bascule** (`compris`) 45 s (60 %) | « Et là, la tortue a tourné sa tête énorme vers la place. » / « Elle tirait la langue. Vers la fontaine vide. » / « Alors j'ai compris. Elle n'était pas malade. Elle avait soif. » | Kenzo | La tête de la tortue, sa langue, la fontaine à sec, Kenzo | TÊTE, LANGUE, SOIF |
| 7 | **CTA** (`abonne`) 54 s (72 %) | « Abonne-toi avant le prochain hoquet. Il reste neuf secondes. » | Kenzo | Kenzo de face, carte d'abonnement | |
| 8 | **Toute la ville** (`victoire`) 57 s | « J'ai crié : tous à la piscine du maire ! » / « Toute la ville a fait la chaîne, avec des seaux et même des casques. » / **« Mon eau ! C'est pas gratuit ! »** / « La tortue a bu. Et le hoquet s'est arrêté. » / « La maison de mamie aussi. À un mètre du bord. » | Kenzo / M. Pognon | La chaîne de seaux, le maire trempé, la tortue qui boit, la maison au bord | PISCINE, SEAUX, EAU, ARRÊTÉ, MÈTRE |
| 9 | **La chute** (`chute`) 70 s | « Depuis, plus un seul hoquet. » / « Par contre, hier… elle a commencé à éternuer. » | Kenzo | La ville calme au couchant ; gros plan sur le nez de la tortue qui frémit | SEUL, ÉTERNUER |

## Accroches alternatives (1re phrase)
- « Dans cette ville, on vit sur le dos d'une tortue géante qui a le hoquet. » (accroche de la v1)
- « Dans ma ville, il ne faut jamais poser son verre : on vit sur une tortue géante qui a le hoquet. »

---

## Textes de publication proposés (à valider à l'étape 9)
- **Titre YouTube** :
  1. « Dans cette ville, la tortue géante a le hoquet 🐢 »
  2. « On vit sur une tortue qui a le hoquet 🐢 »
  3. « Toute la ville saute toutes les 9 secondes 😱 »
- **Légende TikTok** : « Dans cette ville, on vit sur une tortue géante qui a le hoquet, et la maison de mamie glisse vers le bord. Et toi, tu ferais quoi pour arrêter le hoquet d'une tortue géante ? »
- **Partie 2** : la tortue éternue, et chaque éternuement envoie une maison dans les airs.
