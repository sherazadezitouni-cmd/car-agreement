// L'Heure des Légendes — épisode 5 : le Chat de Noël, Jólakötturinn (Islande). Style 2. Récit à la 1re personne.
// Inspiré de la construction d'une vidéo Krampus (date + règle avec un objet + narrateur fautif + épilogue qui recommence),
// sans en reprendre la légende ni les phrases.
// Vérifié : chat géant (souvent « grand comme une maison ») qui mange ceux qui n'ont pas reçu de vêtement neuf avant Noël ;
// recueil de Jón Árnason (1862), poème de Jóhannes úr Kötlum (1932) ; associé à Grýla ; menace liée au travail de la laine.
// Mise en scène : l'enfant, la grand-mère, le bonnet, les yeux à la fenêtre (non sourcé), l'épilogue.
export const vitesse = 1.1;

export const scenes = [
  {
    id: "regle",
    blocs: [
      { dit: "[serious] En Islande, il y a une nuit que tous les enfants redoutent :", affiche: "En Islande, il y a une nuit que tous les enfants redoutent :" },
      { dit: "le vingt-quatre décembre.", affiche: "le 24 décembre." },
      { dit: "Et une seule règle.", affiche: "Et une seule règle." },
      { dit: "Avant Noël, tu dois recevoir un vêtement neuf.", affiche: "Avant Noël, tu dois recevoir un vêtement neuf." },
      { dit: "Un bonnet, des chaussettes, n'importe quoi.", affiche: "Un bonnet, des chaussettes, n'importe quoi." },
      { dit: "Sinon, le Chat de Noël vient te chercher.", affiche: "Sinon, le Chat de Noël vient te chercher." },
    ],
  },
  {
    id: "creature",
    blocs: [
      { dit: "Jólakötturinn.", affiche: "Jólakötturinn." },
      { dit: "On dit qu'il est grand comme une maison.", affiche: "On dit qu'il est grand comme une maison." },
      { dit: "Noir.", affiche: "Noir." },
      { dit: "Des yeux jaunes qui brillent dans la neige.", affiche: "Des yeux jaunes qui brillent dans la neige." },
      { dit: "Il rôde dans la campagne pendant les fêtes.", affiche: "Il rôde dans la campagne pendant les fêtes." },
      { dit: "Et ceux qui n'ont rien de neuf à porter…", affiche: "Et ceux qui n'ont rien de neuf à porter…" },
      { dit: "il les mange.", affiche: "il les mange." },
    ],
  },
  {
    id: "origine",
    blocs: [
      { dit: "Autrefois, les fermiers le disaient à ceux qui travaillaient la laine.", affiche: "Autrefois, les fermiers le disaient à ceux qui travaillaient la laine." },
      { dit: "Ceux qui finissaient leur ouvrage avant Noël recevaient des vêtements neufs.", affiche: "Ceux qui finissaient leur ouvrage avant Noël recevaient des vêtements neufs." },
      { dit: "Les autres…", affiche: "Les autres…" },
      { dit: "le chat s'en occupait.", affiche: "le chat s'en occupait." },
    ],
  },
  {
    id: "ferme",
    blocs: [
      { dit: "J'avais onze ans.", affiche: "J'avais onze ans." },
      { dit: "On passait Noël à la ferme de mes grands-parents, au nord de l'Islande.", affiche: "On passait Noël à la ferme de mes grands-parents, au nord de l'Islande." },
      { dit: "Cette année-là, ma grand-mère tricotait des pulls pour toute la famille.", affiche: "Cette année-là, ma grand-mère tricotait des pulls pour toute la famille." },
      { dit: "Elle m'avait demandé de l'aider à préparer la laine.", affiche: "Elle m'avait demandé de l'aider à préparer la laine." },
      { dit: "Je ne l'ai jamais fait.", affiche: "Je ne l'ai jamais fait." },
      { dit: "Je jouais dehors.", affiche: "Je jouais dehors." },
    ],
  },
  {
    id: "paquet",
    blocs: [
      { dit: "Le soir du vingt-quatre, ma sœur a ouvert son paquet :", affiche: "Le soir du 24, ma sœur a ouvert son paquet :" },
      { dit: "un pull rouge, tout neuf.", affiche: "un pull rouge, tout neuf." },
      { dit: "Pour moi, il n'y avait rien.", affiche: "Pour moi, il n'y avait rien." },
      { dit: "Grand-mère n'avait pas eu le temps de finir.", affiche: "Grand-mère n'avait pas eu le temps de finir." },
      { dit: "Parce que je ne l'avais pas aidée.", affiche: "Parce que je ne l'avais pas aidée." },
      { dit: "Elle m'a regardé et elle a dit :", affiche: "Elle m'a regardé et elle a dit :" },
      { dit: "« Il le sait. »", affiche: "« Il le sait. »" },
    ],
  },
  {
    id: "nuit",
    blocs: [
      { dit: "Ce soir-là, elle a fermé tous les volets.", affiche: "Ce soir-là, elle a fermé tous les volets." },
      { dit: "« Quoi que tu voies à la fenêtre, ne bouge pas. »", affiche: "« Quoi que tu voies à la fenêtre, ne bouge pas. »" },
      { dit: "Vers minuit, les lumières du village se sont éteintes, une par une.", affiche: "Vers minuit, les lumières du village se sont éteintes, une par une." },
      { dit: "Puis la neige a crissé dehors.", affiche: "Puis la neige a crissé dehors." },
      { dit: "Quelque chose de très lourd.", affiche: "Quelque chose de très lourd." },
      { dit: "Un ronronnement, si grave que les vitres tremblaient.", affiche: "Un ronronnement, si grave que les vitres tremblaient." },
      { dit: "Et deux yeux jaunes se sont allumés derrière ma fenêtre.", affiche: "Et deux yeux jaunes se sont allumés derrière ma fenêtre." },
      { dit: "Ma fenêtre du premier étage.", affiche: "Ma fenêtre du premier étage." },
      { dit: "Chaque œil était plus grand que ma tête.", affiche: "Chaque œil était plus grand que ma tête." },
    ],
  },
  {
    id: "sommet",
    blocs: [
      { dit: "Une griffe a gratté le carreau.", affiche: "Une griffe a gratté le carreau." },
      { dit: "Le verre s'est fendu.", affiche: "Le verre s'est fendu." },
      { dit: "Je me suis caché sous la couverture, et j'ai senti son souffle.", affiche: "Je me suis caché sous la couverture, et j'ai senti son souffle." },
      { dit: "Chaud.", affiche: "Chaud." },
      { dit: "Puis la porte s'est ouverte.", affiche: "Puis la porte s'est ouverte." },
      { dit: "Grand-mère.", affiche: "Grand-mère." },
      { dit: "Elle m'a enfilé quelque chose sur la tête.", affiche: "Elle m'a enfilé quelque chose sur la tête." },
      { dit: "Un bonnet.", affiche: "Un bonnet." },
      { dit: "Elle l'avait tricoté toute la nuit.", affiche: "Elle l'avait tricoté toute la nuit." },
      { dit: "Les aiguilles étaient encore dedans.", affiche: "Les aiguilles étaient encore dedans." },
      { dit: "Le ronronnement s'est arrêté.", affiche: "Le ronronnement s'est arrêté." },
      { dit: "Et les yeux se sont éteints.", affiche: "Et les yeux se sont éteints." },
    ],
  },
  {
    id: "matin",
    blocs: [
      { dit: "Au matin, il y avait des empreintes dans la neige, tout autour de la maison.", affiche: "Au matin, il y avait des empreintes dans la neige, tout autour de la maison." },
      { dit: "Des empreintes de chat.", affiche: "Des empreintes de chat." },
      { dit: "Chacune plus grande que la porte.", affiche: "Chacune plus grande que la porte." },
    ],
  },
  {
    id: "epilogue",
    blocs: [
      { dit: "Ça fait vingt ans.", affiche: "Ça fait vingt ans." },
      { dit: "Aujourd'hui, c'est moi qui tricote pour mes enfants.", affiche: "Aujourd'hui, c'est moi qui tricote pour mes enfants." },
      { dit: "Mais cette année, je n'ai pas fini.", affiche: "Mais cette année, je n'ai pas fini." },
      { dit: "Il me manque un bonnet.", affiche: "Il me manque un bonnet." },
      { dit: "Celui de mon fils.", affiche: "Celui de mon fils." },
      { dit: "Il est minuit moins dix.", affiche: "Il est minuit moins dix." },
      { dit: "[whispers] Et dehors, j'entends ronronner.", affiche: "Et dehors, j'entends ronronner." },
    ],
  },
];
