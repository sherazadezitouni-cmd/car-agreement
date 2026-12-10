// Short 9:16 en blocs 3D : « La tortue qui a le hoquet » (partie 1). Script : SCRIPT-hoquet.md.
export const voix = "IHngRooVccHyPqB4uQkG"; // le narrateur = Kenzo (Corentin, TROUPE.md ; montée de 3 demi-tons à l'étape 6)
export const vitesse = 1.15;
export const persos = {
  maire: "aQROLel5sQbj1vuIVi6B", // M. Pognon : Nicolas - Narrator (TROUPE.md)
};
const b = (dit, affiche, qui) => (qui ? { qui, dit, affiche } : { dit, affiche });
export const scenes = [
  { id: "loi", blocs: [
    b("[playful, clear] Dans cette ville, toutes les maisons sautent toutes les neuf secondes, parce que notre tortue a le hoquet.", "LES MAISONS *SAUTENT*"),
    b("[amused] Eh oui. On vit sur le dos d'une tortue géante.", "UNE *TORTUE* GÉANTE"),
    b("[low] Et personne ne sait comment l'arrêter.", "PERSONNE NE *SAIT*"),
  ]},
  { id: "exemples", blocs: [
    b("[amused] Le boulanger ne vend plus que des crêpes : elles se retournent toutes seules.", "DES *CRÊPES*"),
    b("[deadpan] Et mamie Ginette a scotché ses douze tasses à la table.", "*DOUZE* TASSES"),
  ]},
  { id: "moi", blocs: [
    b("[matter of fact] Tout le monde tombe dix fois par jour.", "*DIX* FOIS PAR JOUR"),
    b("[proud] Sauf moi. Moi, je compte.", "SAUF *MOI*"),
    b("[confident] Neuf secondes entre deux hoquets. Jamais une de plus.", "*NEUF* SECONDES"),
  ]},
  { id: "probleme", blocs: [
    b("[worried] Le problème, c'est la maison de mamie, tout au bord de la carapace.", "AU BORD DE LA *CARAPACE*"),
    b("[tense] À chaque hoquet, elle glisse d'un mètre. Il en reste trois.", "IL EN RESTE *TROIS*"),
    b("[annoyed] Le maire, lui, vend des casques.", "DES *CASQUES*"),
    b("[greedy, smug] Vingt pièces le casque. C'est pas gratuit !", "« C'EST PAS *GRATUIT* »", "maire"),
    b("[suspicious] Il a même vidé la fontaine pour remplir sa piscine.", "LA *FONTAINE* VIDE"),
  ]},
  { id: "essais", blocs: [
    b("[excited] Alors toute la ville a essayé de lui faire peur. Trois, deux, un… BOUH !", "*BOUH* !"),
    b("[flat] Raté. Double hoquet.", "*DOUBLE* HOQUET"),
    b("[fast] On lui a bouché le nez avec un matelas.", "UN *MATELAS*"),
    b("[panicked] Triple hoquet. Plus qu'un mètre.", "*TRIPLE* HOQUET"),
  ]},
  { id: "compris", blocs: [
    b("[slow, intrigued] Et là, la tortue a tourné sa tête énorme vers la place.", "SA *TÊTE* ÉNORME"),
    b("[quiet] Elle tirait la langue. Vers la fontaine vide.", "ELLE TIRAIT LA *LANGUE*"),
    b("[realizing] Alors j'ai compris. Elle n'était pas malade. Elle avait soif.", "ELLE AVAIT *SOIF*"),
  ]},
  { id: "abonne", blocs: [
    b("[cheeky, fast] Abonne-toi avant le prochain hoquet. Il reste neuf secondes.", "ABONNE-TOI"),
  ]},
  { id: "victoire", blocs: [
    b("[shouting] J'ai crié : tous à la piscine du maire !", "TOUS À LA *PISCINE*"),
    b("[energetic] Toute la ville a fait la chaîne, avec des seaux et même des casques.", "DES *SEAUX*"),
    b("[outraged, whiny] Mon eau ! C'est pas gratuit !", "« MON *EAU* ! »", "maire"),
    b("[relieved] La tortue a bu. Et le hoquet s'est arrêté.", "LE HOQUET S'EST *ARRÊTÉ*"),
    b("[warm] La maison de mamie aussi. À un mètre du bord.", "À UN *MÈTRE* DU BORD"),
  ]},
  { id: "chute", blocs: [
    b("[calm, happy] Depuis, plus un seul hoquet.", "PLUS UN *SEUL*"),
    b("[uneasy, slow] Par contre, hier… elle a commencé à éternuer.", "*ÉTERNUER*"),
  ]},
];
