// L'Heure des Légendes — épisode 4 : le Kelpie (Écosse). Récit à la 1re personne.
// NOUVEAU STYLE (d'après @dreadarchives1) : petits personnages en pied dans de grands décors, caméra qui glisse,
// très peu de coupes, sous-titres en minuscules où le mot prononcé s'allume en rouge.
// `dit` = ce qui est prononcé, `affiche` = le sous-titre (le texte tel quel, en minuscules).
// Vérifié : esprit des eaux d'Écosse qui prend la forme d'un cheval (gris ou blanc), une fois sur son dos on ne peut plus
// descendre et il s'enfonce dans l'eau ; conte des enfants emportés (rapporté par Gregorson Campbell).
// De mémoire (article « Kelpie » de Wikipédia, non revérifié ligne à ligne) : la peau qui colle, le dos qui s'allonge,
// l'enfant qui se coupe le doigt pour s'échapper. Mise en scène : le narrateur, le grand-père, le couteau, l'épilogue.
export const vitesse = 1.1;

export const scenes = [
  {
    id: "regle",
    blocs: [
      { dit: "[serious] En Écosse,", affiche: "En Écosse," },
      { dit: "les enfants apprennent une règle.", affiche: "les enfants apprennent une règle." },
      { dit: "Si tu vois un cheval seul au bord d'un loch,", affiche: "Si tu vois un cheval seul au bord d'un loch," },
      { dit: "ne le touche pas.", affiche: "ne le touche pas." },
      { dit: "Même s'il est magnifique.", affiche: "Même s'il est magnifique." },
      { dit: "Surtout s'il est magnifique.", affiche: "Surtout s'il est magnifique." },
      { dit: "On l'appelle le Kelpie.", affiche: "On l'appelle le Kelpie." },
    ],
  },
  {
    id: "ete",
    blocs: [
      { dit: "J'avais dix ans.", affiche: "J'avais dix ans." },
      { dit: "Je passais l'été chez mon grand-père, au bord du loch.", affiche: "Je passais l'été chez mon grand-père, au bord du loch." },
      { dit: "Un soir, avec mes cousins, on l'a vu.", affiche: "Un soir, avec mes cousins, on l'a vu." },
      { dit: "Un cheval gris.", affiche: "Un cheval gris." },
      { dit: "Seul.", affiche: "Seul." },
      { dit: "Trempé.", affiche: "Trempé." },
      { dit: "Alors qu'il n'avait pas plu.", affiche: "Alors qu'il n'avait pas plu." },
    ],
  },
  {
    id: "cousins",
    blocs: [
      { dit: "Mon cousin est monté dessus.", affiche: "Mon cousin est monté dessus." },
      { dit: "Puis ma cousine.", affiche: "Puis ma cousine." },
      { dit: "Puis le petit.", affiche: "Puis le petit." },
      { dit: "Et son dos s'allongeait.", affiche: "Et son dos s'allongeait." },
      { dit: "Il y avait toujours de la place.", affiche: "Il y avait toujours de la place." },
    ],
  },
  {
    id: "grandpere",
    blocs: [
      { dit: "Mon grand-père me l'avait dit.", affiche: "Mon grand-père me l'avait dit." },
      { dit: "Le Kelpie vit sous l'eau.", affiche: "Le Kelpie vit sous l'eau." },
      { dit: "Il prend la forme d'un cheval.", affiche: "Il prend la forme d'un cheval." },
      { dit: "Sa peau colle comme de la glu.", affiche: "Sa peau colle comme de la glu." },
      { dit: "Et quand tu es dessus, il rentre chez lui.", affiche: "Et quand tu es dessus, il rentre chez lui." },
    ],
  },
  {
    id: "doigt",
    blocs: [
      { dit: "Moi, j'ai juste posé un doigt sur son cou.", affiche: "Moi, j'ai juste posé un doigt sur son cou." },
      { dit: "Un seul doigt.", affiche: "Un seul doigt." },
      { dit: "Il est resté collé.", affiche: "Il est resté collé." },
      { dit: "Et le cheval s'est mis à marcher.", affiche: "Et le cheval s'est mis à marcher." },
      { dit: "Vers l'eau.", affiche: "Vers l'eau." },
    ],
  },
  {
    id: "couteau",
    blocs: [
      { dit: "Dans ma poche, j'avais le couteau de mon grand-père.", affiche: "Dans ma poche, j'avais le couteau de mon grand-père." },
      { dit: "Je n'ai pas réfléchi.", affiche: "Je n'ai pas réfléchi." },
    ],
  },
  {
    id: "loch",
    blocs: [
      { dit: "Le loch s'est refermé.", affiche: "Le loch s'est refermé." },
      { dit: "Sans un bruit.", affiche: "Sans un bruit." },
      { dit: "On n'a jamais retrouvé mes cousins.", affiche: "On n'a jamais retrouvé mes cousins." },
    ],
  },
  {
    id: "epilogue",
    blocs: [
      { dit: "J'ai soixante ans aujourd'hui.", affiche: "J'ai soixante ans aujourd'hui." },
      { dit: "Je ne m'approche plus de l'eau.", affiche: "Je ne m'approche plus de l'eau." },
      { dit: "Et quand mes petits-enfants me demandent", affiche: "Et quand mes petits-enfants me demandent" },
      { dit: "pourquoi je compte jusqu'à neuf…", affiche: "pourquoi je compte jusqu'à neuf…" },
      { dit: "[whispers] je leur montre ma main.", affiche: "je leur montre ma main." },
    ],
  },
];
