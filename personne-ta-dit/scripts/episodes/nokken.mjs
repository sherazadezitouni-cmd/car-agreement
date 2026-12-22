// L'Heure des Légendes — le Nøkken (Norvège). Format fixe « Dame de midi » : récit à la 1re personne.
// Vérifié : esprit de l'eau qui change de forme ; joue du violon la nuit ; devient un cheval blanc qui laisse les enfants
// monter puis plonge avec eux ; protections : jeter de l'acier (aiguille, couteau) dans l'eau ; dire son nom : il lâche
// prise et disparaît (Store norske leksikon « nøkk », Wikipédia « Nixie », Atlas Obscura, Listverse).
// Inventé : la narratrice, son petit frère, le grand-père, la dernière phrase.
export const vitesse = 1.1;

export const scenes = [
  {
    id: "regle",
    blocs: [
      { dit: "[serious] En Norvège,", affiche: "EN *NORVÈGE*," },
      { dit: "il existe une légende", affiche: "IL EXISTE UNE *LÉGENDE*" },
      { dit: "qui oblige à jeter une aiguille dans le lac avant de se baigner.", affiche: "UNE *AIGUILLE* DANS LE LAC AVANT DE SE BAIGNER." },
      { dit: "À cause de lui.", affiche: "À CAUSE *DE LUI*." },
      { dit: "Le Nøkken.", affiche: "LE *NØKKEN*." },
      { dit: "Il vit dans l'eau. Et il a très faim d'enfants.", affiche: "IL VIT *DANS L'EAU*." },
    ],
  },
  {
    id: "lac",
    blocs: [
      { dit: "J'avais dix ans.", affiche: "J'AVAIS *10 ANS*." },
      { dit: "L'été, chez mon grand-père, au bord d'un lac.", affiche: "L'ÉTÉ, AU BORD *D'UN LAC*." },
      { dit: "Avec mon petit frère.", affiche: "AVEC MON *PETIT FRÈRE*." },
      { dit: "Le soir, on entendait un violon.", affiche: "ON ENTENDAIT *UN VIOLON*." },
      { dit: "Mais il n'y avait personne. Juste l'eau.", affiche: "PERSONNE. *JUSTE L'EAU*." },
    ],
  },
  {
    id: "papi",
    blocs: [
      { dit: "Mon grand-père me l'avait dit.", affiche: "MON GRAND-PÈRE ME *L'AVAIT DIT*." },
      { dit: "Il prend la forme d'un cheval blanc.", affiche: "UN *CHEVAL BLANC*." },
      { dit: "Il laisse les enfants monter sur son dos.", affiche: "IL LAISSE LES ENFANTS *MONTER*." },
      { dit: "Puis il rentre dans le lac. Et il ne ressort jamais.", affiche: "IL NE *RESSORT* JAMAIS." },
      { dit: "Une seule chose le fait lâcher :", affiche: "UNE *SEULE* CHOSE LE FAIT LÂCHER :" },
      { dit: "crier son nom.", affiche: "CRIER *SON NOM*." },
    ],
  },
  {
    id: "cheval",
    blocs: [
      { dit: "Un matin, il y avait du brouillard.", affiche: "UN MATIN, DU *BROUILLARD*." },
      { dit: "Au bord de l'eau, un cheval blanc.", affiche: "UN *CHEVAL BLANC*." },
      { dit: "Trempé. Immobile.", affiche: "TREMPÉ. *IMMOBILE*." },
      { dit: "Mon frère était déjà sur son dos.", affiche: "MON FRÈRE ÉTAIT *SUR SON DOS*." },
      { dit: "Il riait.", affiche: "IL *RIAIT*." },
      { dit: "Le cheval a fait un pas dans le lac.", affiche: "UN PAS *DANS LE LAC*." },
      { dit: "Puis un autre.", affiche: "PUIS *UN AUTRE*." },
      { dit: "L'eau arrivait aux jambes de mon frère.", affiche: "L'EAU ARRIVAIT *AUX JAMBES*." },
      { dit: "Il ne riait plus. Il ne pouvait plus descendre.", affiche: "IL NE POUVAIT PLUS *DESCENDRE*." },
      { dit: "Alors j'ai crié : « Nøkken ! »", affiche: "J'AI CRIÉ : « *NØKKEN* ! »" },
    ],
  },
  {
    id: "lache",
    blocs: [
      { dit: "Le cheval s'est arrêté.", affiche: "LE CHEVAL S'EST *ARRÊTÉ*." },
      { dit: "Mon frère est tombé dans l'eau peu profonde.", affiche: "MON FRÈRE EST *TOMBÉ*." },
      { dit: "Et le cheval a plongé. Sans un bruit.", affiche: "IL A PLONGÉ. *SANS UN BRUIT*." },
    ],
  },
  {
    id: "epilogue",
    blocs: [
      { dit: "Le soir, mon frère grelottait sous la couverture.", affiche: "MON FRÈRE *GRELOTTAIT*." },
      { dit: "Il m'a regardée.", affiche: "IL M'A *REGARDÉE*." },
      { dit: "« Tu sais son nom à lui. »", affiche: "« TU SAIS *SON NOM* À LUI. »" },
      { dit: "« Mais quand on était dans l'eau…", affiche: "« QUAND ON ÉTAIT *DANS L'EAU*…" },
      { dit: "[whispers] il m'a dit le tien. »", affiche: "IL M'A DIT *LE TIEN*. »" },
    ],
  },
];
