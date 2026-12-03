# Les décors

Chaque décor a une clé (à mettre dans `'set'` d'un plan), des repères (`marks` : endroits où placer les personnages)
et une `description` précise pour Claude (dimensions, où sont les murs, les caméras qui marchent). Les définitions sont
dans `src/sets/index.ts`, `src/sets/indoor.ts` et `src/sets/outdoor.ts`. Pour voir un décor :
`npx remotion still SetLab out/lab/decor.png --props='{"set":"park"}' --gl=angle`.

## Ce qu'il y a dans le kit
| Clé | Décor | Idéal pour |
|---|---|---|
| `void` | scène bleu nuit, grille et halo : l'espace « explication » | accroches face caméra, chiffres, comparaisons |
| `suburb` | rue de banlieue pastel, maisons, trottoir infini | vie quotidienne, marches, poursuites |
| `city` | centre-ville, magasins, tours, passage piéton, parking | actualité, foule, travail |
| `paris` | rue haussmannienne | histoires en France |
| `park` | parc, fontaine, bancs, étang | rencontres, moments calmes |
| `home` | maison ouverte : cuisine + salon (canapé, télé) | quotidien, famille, « et toi chez toi » |
| `bedroom` | chambre d'ado | réveil, écran, secrets |
| `classroom` | salle de classe (tableau, pupitres, élèves) | école, explications, examens |
| `cafeteria` | cantine | école, foule d'élèves |
| `shop` | petite boutique avec comptoir | achat, vente, marchandage |
| `salon` | salon d'hôtel de luxe années 1920 | histoire, riches, intrigues |
| `cellblock` | couloir de prison | crime, punition |
| `alcatraz` | île-prison dans la baie | évasions, histoire |
| `gare` | gare années 1920 avec quai et voie | voyages, époque |
| `tour` | pied d'une grande tour de fer en métal, esplanade | monument, foule, époque |
| `monaco` | place d'un casino avec palmiers | luxe, jeu |
| `dubai`, `palm`, `desert`, `port`, `crique` | ville du Golfe, île en palmier vue du ciel, autoroute du désert, port à conteneurs, vieux port | voyages, économie, records |
| `fond` | fond marin (sable, coraux, poissons, rayons de lumière) | mer, plongée, animaux |
| `foot`, `stadium` | stade de foot, stade de football américain | sport, foule |
| `apartments` | immeuble avec balcons (scène d'incendie possible) | secours, voisins |
| `rooftop` | toit-terrasse en ville | moment fort, vue, nuit |

Les éclairages se changent avec `'time'` sur un plan (ex. `golden`, `dusk`, `night` : voir `src/sets/look.tsx`).
Les accessoires (`'props'`) et les objets dans les mains (`'hold'`) sont listés dans `src/sets/props.tsx`.

## Créer un décor pour ta niche
Un nouveau décor se fait en code, dans **un fichier par sujet** : `src/sets/<sujet>.tsx`, qui exporte
`<SUJET>_SETS` (et `<SUJET>_PROPS` pour ses accessoires), branché dans `src/sets/batch.ts`.
- Modèles à lire : `src/sets/park.tsx` (extérieur), `src/sets/shop.tsx` (intérieur avec `room`), `src/sets/period.tsx`
  (décors d'époque détaillés), `src/sets/dubai.tsx` (plusieurs décors d'un même sujet avec leurs palettes).
- Chaque décor donne : `component`, `palette`, `marks` (repères), `room` pour un intérieur (la caméra reste dedans),
  `description` (une ligne précise : dimensions, murs, repères, caméras conseillées).
- Règles : low-poly, couleurs franches, beaucoup de détails près de la caméra ; aucun texte de marque ; jamais la couleur
  du héros ; la géométrie se crée avec `useMemo` (sinon fuite de mémoire au rendu).
- Vérifie avec `SetLab` sous 3 angles, puis dans un vrai plan vertical (`node tools/planche.mjs`).
