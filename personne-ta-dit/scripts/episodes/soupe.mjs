// L'Heure des Légendes — thread horreur n°1 : « La soupe du 4e ». Histoire inventée, 1re personne. Style 2 (2D), décor src/legendes/Immeuble.tsx.
// La phrase : tous les soirs, je monte une soupe à ma voisine de 84 ans… sans savoir qu'on l'a enterrée il y a trois semaines.
// Règles suivies (skill histoires-originales) : un seul fil qui monte, le public sait avant le héros, coupe sur la bascule.
export const vitesse = 1.1;

const b = (dit, affiche = dit) => ({ dit, affiche: affiche.replace(/^\[[^\]]*\]\s*/, "") });

export const scenes = [
  {
    id: "accroche",
    blocs: [
      b("[serious] Tous les soirs, je montais une soupe à ma voisine du quatrième."),
      b("Je ne savais pas qu'on l'avait enterrée."),
    ],
  },
  {
    id: "rituel",
    blocs: [
      b("Madame Colette. Quatre-vingt-quatre ans. Seule.", "Madame Colette. 84 ans. Seule."),
      b("Elle ne pouvait plus se lever pour ouvrir."),
      b("Alors je posais le bol sur son paillasson, et je frappais trois fois."),
      b("Et chaque matin, le bol était devant ma porte."),
      b("Vide. Lavé."),
    ],
  },
  {
    id: "oubli",
    blocs: [
      b("Un soir, je rentre tard. J'oublie la soupe."),
      b("À minuit, on frappe chez moi. Trois fois."),
      b("J'ouvre. Personne."),
      b("Juste le bol vide, sur mon paillasson."),
    ],
  },
  {
    id: "gardien",
    blocs: [
      b("Le lendemain, je croise le gardien."),
      b("« Dites à Madame Colette que je suis désolé pour hier. »"),
      b("Il me regarde."),
      b("« Madame Colette ? On l'a enterrée le deux. »", "« Madame Colette ? On l'a enterrée le 2. »"),
      b("On est le vingt-trois.", "On est le 23."),
      b("« Impossible. Elle me rend mon bol tous les matins. »"),
      b("Il devient tout blanc."),
      b("« L'appartement est vide. C'est moi qui ai les clés. »"),
    ],
  },
  {
    id: "minuit",
    blocs: [
      b("[whispers] Ce soir, je n'ai pas monté de soupe.", "Ce soir, je n'ai pas monté de soupe."),
      b("Minuit. Trois coups."),
      b("Sur mon paillasson, le bol. Et un mot."),
      b("« Merci. Ce soir, c'est moi qui descends. »"),
      b("Dans l'escalier, j'entends des pas."),
    ],
  },
];
