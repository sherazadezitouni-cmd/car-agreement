// L'Heure des Légendes — l'Aswang (Philippines). Format fixe « Dame de midi » : récit à la 1re personne.
// Vérifié : créature du folklore philippin qui vit en villageois le jour ; le « tik-tik » : plus le bruit est faible, plus
// elle est proche ; s'en prend aux femmes enceintes (langue longue et fine par le toit) ; protections : ail, sel.
// Sources : Wikipédia « Aswang », archives de folklore USC, Philstar, The Culture Trip, GMA.
// Inventé : la narratrice, sa sœur, la grand-mère (lola), la voisine, la main brûlée.
export const vitesse = 1.1;

export const scenes = [
  {
    id: "regle",
    blocs: [
      { dit: "[serious] Aux Philippines,", affiche: "AUX *PHILIPPINES*," },
      { dit: "il existe une légende", affiche: "IL EXISTE UNE *LÉGENDE*" },
      { dit: "qui dit que la nuit, il faut écouter.", affiche: "LA NUIT, IL FAUT *ÉCOUTER*." },
      { dit: "Si tu entends tik-tik, tout va bien.", affiche: "SI TU ENTENDS *TIK-TIK*, TOUT VA BIEN." },
      { dit: "Si le bruit devient faible… elle est là.", affiche: "SI LE BRUIT DEVIENT FAIBLE… *ELLE EST LÀ*." },
      { dit: "L'Aswang.", affiche: "L'*ASWANG*." },
      { dit: "Le jour, elle a un visage comme tout le monde.", affiche: "LE JOUR, UN VISAGE *COMME TOUT LE MONDE*." },
    ],
  },
  {
    id: "village",
    blocs: [
      { dit: "J'avais quinze ans.", affiche: "J'AVAIS *15 ANS*." },
      { dit: "Ma grande sœur attendait un bébé.", affiche: "MA SŒUR ATTENDAIT *UN BÉBÉ*." },
      { dit: "On dormait chez ma lola, au village.", affiche: "CHEZ MA *LOLA*, AU VILLAGE." },
      { dit: "La voisine passait tous les jours.", affiche: "LA *VOISINE* PASSAIT TOUS LES JOURS." },
      { dit: "Elle touchait le ventre de ma sœur. Elle souriait.", affiche: "ELLE TOUCHAIT *LE VENTRE*." },
    ],
  },
  {
    id: "lola",
    blocs: [
      { dit: "Ma lola, elle, ne souriait pas.", affiche: "MA LOLA NE *SOURIAIT PAS*." },
      { dit: "Elle avait accroché de l'ail à chaque fenêtre.", affiche: "DE L'*AIL* À CHAQUE FENÊTRE." },
      { dit: "Et elle m'avait donné un bol de sel.", affiche: "UN BOL DE *SEL*." },
      { dit: "Elle vient par le toit.", affiche: "ELLE VIENT PAR *LE TOIT*." },
      { dit: "Elle a une langue longue comme un fil.", affiche: "UNE LANGUE *COMME UN FIL*." },
      { dit: "Une seule chose la fait fuir : le sel.", affiche: "UNE SEULE CHOSE : *LE SEL*." },
    ],
  },
  {
    id: "nuit",
    blocs: [
      { dit: "Cette nuit-là, j'ai entendu tik-tik.", affiche: "J'AI ENTENDU *TIK-TIK*." },
      { dit: "Fort. Très loin.", affiche: "FORT. *TRÈS LOIN*." },
      { dit: "Puis plus doucement.", affiche: "PUIS *PLUS DOUCEMENT*." },
      { dit: "Encore plus doucement.", affiche: "ENCORE *PLUS DOUCEMENT*." },
      { dit: "Puis plus rien.", affiche: "PUIS *PLUS RIEN*." },
      { dit: "Au-dessus de nous, le toit a craqué.", affiche: "LE TOIT A *CRAQUÉ*." },
      { dit: "Entre deux planches, un fil noir est descendu.", affiche: "UN *FIL NOIR* EST DESCENDU." },
      { dit: "Lentement. Vers le ventre de ma sœur.", affiche: "VERS LE VENTRE DE *MA SŒUR*." },
      { dit: "J'ai jeté tout le sel.", affiche: "J'AI JETÉ *TOUT LE SEL*." },
      { dit: "Sur le toit, quelque chose a hurlé.", affiche: "QUELQUE CHOSE A *HURLÉ*." },
    ],
  },
  {
    id: "matin",
    blocs: [
      { dit: "Puis le coq a chanté.", affiche: "PUIS LE *COQ* A CHANTÉ." },
      { dit: "Ma sœur dormait. Le bébé bougeait.", affiche: "LE BÉBÉ *BOUGEAIT*." },
    ],
  },
  {
    id: "epilogue",
    blocs: [
      { dit: "Le matin, la voisine est passée.", affiche: "LA *VOISINE* EST PASSÉE." },
      { dit: "Comme tous les jours.", affiche: "COMME *TOUS LES JOURS*." },
      { dit: "Mais elle cachait sa bouche avec sa main.", affiche: "ELLE CACHAIT *SA BOUCHE*." },
      { dit: "Et entre ses doigts, j'ai vu.", affiche: "ENTRE SES DOIGTS, *J'AI VU*." },
      { dit: "[whispers] Sa langue était brûlée. Comme par du sel.", affiche: "SA LANGUE ÉTAIT *BRÛLÉE*." },
    ],
  },
];
