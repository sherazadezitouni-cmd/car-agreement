// L'Heure des Légendes — Kuchisake-onna (Japon). Format fixe « Dame de midi » : récit à la 1re personne.
// Vérifié : femme au masque qui demande « Suis-je belle ? » ; « non » = elle tue, « oui » = elle enlève le masque et
// montre une bouche fendue d'une oreille à l'autre ; échappatoires : répondre « moyenne », jeter des bonbons (bekko ame)
// qu'elle ramasse, dire « pommade » trois fois. Panique de 1979 (presse de Gifu, janv. 1979), écoliers raccompagnés.
// Sources : Wikipédia « Kuchisake-onna », nippon.com, yokai.jp, Tokyo Weekender.
// Inventé : la narratrice, la grand-mère, le casier.
export const vitesse = 1.1;

export const scenes = [
  {
    id: "regle",
    blocs: [
      { dit: "[serious] Au Japon,", affiche: "AU *JAPON*," },
      { dit: "il existe une légende", affiche: "IL EXISTE UNE *LÉGENDE*" },
      { dit: "qui interdit de répondre à une femme masquée.", affiche: "NE RÉPONDS PAS À UNE FEMME *MASQUÉE*." },
      { dit: "En 1979, les écoles raccompagnaient les enfants.", affiche: "EN *1979*, LES ÉCOLES RACCOMPAGNAIENT LES ENFANTS." },
      { dit: "À cause d'elle.", affiche: "À CAUSE *D'ELLE*." },
      { dit: "Kuchisake-onna.", affiche: "*KUCHISAKE-ONNA*." },
      { dit: "La femme à la bouche fendue.", affiche: "LA FEMME À LA *BOUCHE FENDUE*." },
    ],
  },
  {
    id: "retour",
    blocs: [
      { dit: "J'avais douze ans.", affiche: "J'AVAIS *12 ANS*." },
      { dit: "Ce soir-là, j'ai raté le groupe.", affiche: "J'AI RATÉ *LE GROUPE*." },
      { dit: "Je suis rentrée seule.", affiche: "JE SUIS RENTRÉE *SEULE*." },
      { dit: "Au coin de la rue, sous le lampadaire,", affiche: "SOUS LE *LAMPADAIRE*," },
      { dit: "une femme m'attendait.", affiche: "UNE FEMME *M'ATTENDAIT*." },
      { dit: "Grande. Un long manteau. Un masque blanc.", affiche: "UN *MASQUE* BLANC." },
    ],
  },
  {
    id: "mamie",
    blocs: [
      { dit: "Ma grand-mère me l'avait dit.", affiche: "MA GRAND-MÈRE ME *L'AVAIT DIT*." },
      { dit: "Elle te pose une seule question.", affiche: "UNE *SEULE* QUESTION." },
      { dit: "Si tu dis non, elle te tue.", affiche: "SI TU DIS NON, *ELLE TE TUE*." },
      { dit: "Si tu dis oui, elle enlève son masque.", affiche: "SI TU DIS OUI, ELLE ENLÈVE *SON MASQUE*." },
      { dit: "Et elle te fait la même bouche qu'elle.", affiche: "ET TE FAIT *LA MÊME BOUCHE*." },
      { dit: "Une seule chose la retient :", affiche: "UNE *SEULE* CHOSE LA RETIENT :" },
      { dit: "des bonbons. Elle ne peut pas s'empêcher de les ramasser.", affiche: "DES *BONBONS*. ELLE LES RAMASSE." },
    ],
  },
  {
    id: "question",
    blocs: [
      { dit: "Elle s'est penchée vers moi.", affiche: "ELLE S'EST *PENCHÉE*." },
      { dit: "[whispers] « Est-ce que je suis belle ? »", affiche: "« EST-CE QUE JE SUIS *BELLE* ? »" },
      { dit: "J'ai fouillé mon cartable.", affiche: "J'AI FOUILLÉ MON *CARTABLE*." },
      { dit: "Mes bonbons n'étaient plus là.", affiche: "MES BONBONS N'ÉTAIENT *PLUS LÀ*." },
      { dit: "Alors j'ai dit : « Tu es… moyenne. »", affiche: "« TU ES… *MOYENNE*. »" },
      { dit: "Elle n'a pas bougé.", affiche: "ELLE N'A PAS *BOUGÉ*." },
      { dit: "Elle penchait la tête. Comme si elle réfléchissait.", affiche: "ELLE *RÉFLÉCHISSAIT*." },
      { dit: "Et moi, j'ai couru.", affiche: "ET MOI, J'AI *COURU*." },
    ],
  },
  {
    id: "maison",
    blocs: [
      { dit: "Je ne me suis pas retournée.", affiche: "SANS ME *RETOURNER*." },
      { dit: "Pas une seule fois.", affiche: "PAS UNE *SEULE* FOIS." },
      { dit: "J'ai claqué la porte de la maison.", affiche: "J'AI CLAQUÉ *LA PORTE*." },
    ],
  },
  {
    id: "epilogue",
    blocs: [
      { dit: "Le lendemain, j'ai ouvert mon casier.", affiche: "LE LENDEMAIN, MON *CASIER*." },
      { dit: "Mes bonbons étaient là.", affiche: "MES BONBONS ÉTAIENT *LÀ*." },
      { dit: "Tous. Bien rangés.", affiche: "TOUS. *BIEN RANGÉS*." },
      { dit: "Avec un mot.", affiche: "AVEC *UN MOT*." },
      { dit: "[whispers] « La prochaine fois, réponds vraiment. »", affiche: "« LA PROCHAINE FOIS, *RÉPONDS VRAIMENT*. »" },
    ],
  },
];
