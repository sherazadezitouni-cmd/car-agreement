# Les personnages

Ils sont tous dans `src/cast.ts`. Un épisode peut ajouter ses propres seconds rôles dans son builder (`'cast': {…}`),
qui s'ajoutent à ceux de `cast.ts`. Pour voir le résultat :
`npx remotion still CharacterLab out/lab/heros.png --props='{"view":"three"}' --gl=angle`
(vues : `close` = visage, `full` = en pied, `three` = trois angles, `lineup` = toute la troupe).

## Les réglages
| Réglage | Valeurs | À quoi ça sert |
|---|---|---|
| `top` | `hoodie` (sweat à capuche), `jacket` (veste), `tee` (t-shirt), `coat` (blouse, manteau long), `dress`, `suit` (costume), `none` | la silhouette |
| `topColor` / `accent` | couleur hexadécimale (`#1f9aa8`) | couleur principale / liserés, cordons, zip |
| `bottom` / `bottomColor` | `pants`, `shorts`, `skirt`, `none` | bas |
| `shoes` | couleur | baskets : un petit détail qui signe le perso |
| `hat` / `hatColor` | `cap`, `beanie` (bonnet), `headband`, `helmet` (casque), `none` | accessoire de tête |
| `hair` | `none`, `spiky`, `bun` (chignon), `afro`, `long`, `ponytail`, `bob`, `curly`, `short`, `bald` | coiffure |
| `glasses` / `glassesColor` | `true` + couleur des verres | lunettes rondes |
| `headphones`, `backpack` | couleur | casque audio, sac à dos |
| `height` | 1 = adulte, 0,7 = enfant, 0,85 = ado | taille |
| `build` | 1 = normal, 1,15 = costaud | carrure |

## Créer son héros (méthode)
1. **Un mot sur sa personnalité** liée à la niche : l'explorateur (casquette + sac à dos), le savant (blouse + lunettes),
   le détective (manteau long + bonnet), le sportif (veste + bandeau), la geek (sweat + casque audio)…
2. **Une couleur signature** franche et rare dans les décors (évite le gris, le beige et le bleu nuit du décor « void ») :
   orange, vert pomme, bleu canard, violet, rouge tomate, jaune moutarde… Elle n'apparaîtra sur personne d'autre.
3. **Un détail** reconnaissable de loin : couleur des baskets, accessoire, coiffure.
4. Rends-le en `three`, montre-le, ajuste jusqu'au « on garde ».
5. Vérifie qu'aucun second rôle de `cast.ts` ne porte sa couleur signature (sinon change ce second rôle).

## Pas de copie
Le héros est **original** : ni la tenue, ni le nom, ni les couleurs d'un personnage d'une autre chaîne ou d'une marque.
