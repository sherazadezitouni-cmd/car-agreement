// L'Heure des Légendes — la Dame blanche (France). Légende en 2D (style 2), format « question + histoire ».
// Faits vérifiés (affaire de Palavas) :
// - 20 mai 1981, quatre jeunes Montpelliérains (17 à 25 ans) rentrent de la mer ; une femme d'une cinquantaine d'années fait du stop
//   près de Palavas ; un kilomètre plus loin elle crie « Attention au virage, attention au virage ! » puis disparaît, voiture en marche,
//   portes fermées ; ils vont au commissariat central de Montpellier ; récit paru dans Midi Libre le 28 mai 1981.
//   → Cercle zététique, http://www.zetetique.ldh.org/palavas.html ; Wikipédia « Auto-stoppeuse fantôme ».
// - La voiture : une vieille R5 d'occasion (deux portes) ; imperméable et foulard blancs → France Bleu, « La Dame Blanche de Palavas ».
// - Un sociologue a consulté le procès-verbal (donc la déposition existe) ; il pense que le témoignage a été influencé par le mythe.
// Dit comme légende (« la légende dit ») : elle serait morte dans un virage et préviendrait les automobilistes.
// Non vérifié, donc pas dans le texte : le nom du commissaire, l'heure exacte.
export const vitesse = 1.1;

const b = (dit, affiche = dit) => ({ dit, affiche: affiche.replace(/^\[[^\]]*\]\s*/, "") });

export const scenes = [
  {
    id: "question",
    blocs: [
      b("[serious] Une femme fait du stop, la nuit, au bord de la route. Tu t'arrêtes ?"),
      b("Eux, ils se sont arrêtés."),
      b("Et c'est écrit dans un rapport de police."),
    ],
  },
  {
    id: "route",
    blocs: [
      b("Vingt mai mille neuf cent quatre-vingt-un. En pleine nuit.", "20 mai 1981. En pleine nuit."),
      b("Quatre jeunes rentrent de la plage de Palavas, dans une vieille Renault cinq.", "Quatre jeunes rentrent de la plage de Palavas, dans une vieille Renault 5."),
      b("Au bord de la route, une femme."),
      b("Imperméable blanc. Foulard blanc."),
      b("« On va à Montpellier. » Elle fait oui de la tête."),
    ],
  },
  {
    id: "voiture",
    blocs: [
      b("Elle monte derrière, entre les deux filles."),
      b("Elle ne parle pas. Elle regarde droit devant."),
      b("Un kilomètre plus loin, elle hurle :"),
      b("« Attention au virage ! Attention au virage ! »"),
      b("Le conducteur freine. Le virage passe."),
    ],
  },
  {
    id: "vide",
    blocs: [
      b("Il se retourne."),
      b("La place du milieu est vide."),
      b("La voiture roulait. Les portes étaient fermées."),
      b("Et à l'arrière, il n'y a pas de porte."),
    ],
  },
  {
    id: "legende",
    blocs: [
      b("Ils foncent au commissariat de Montpellier."),
      b("Les policiers pensent à une blague. Mais les quatre racontent la même chose."),
      b("En France, on l'appelle la Dame blanche."),
      b("La légende dit qu'elle est morte dans un virage."),
      b("Et qu'elle fait du stop pour prévenir ceux qui vont y passer."),
      b("[whispers] Alors si elle crie… freine.", "Alors si elle crie… freine."),
    ],
  },
];
