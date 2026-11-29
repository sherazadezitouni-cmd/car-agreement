// Légendes du monde — épisode 2 : l'Ankou (Bretagne). Récit à la 1re personne, avec la grand-mère.
// Narrateur seul (voix de la chaîne). `dit` = ce qui est prononcé, `affiche` = sous-titre (mot entre *étoiles* = en rouge).
// Un bloc = un plan ou une action à l'image.
// Vérifié : « ouvrier de la mort » (Le Braz, 1893), squelette à la faux, charrette aux essieux qui grincent = mort proche,
// le dernier mort de l'année devient l'Ankou de l'année suivante, monts d'Arrée.
// Mise en scène : l'enfant, la grand-mère, les volets, la bougie, les trois coups, la voix.
export const vitesse = 1.1;

export const scenes = [
  {
    id: "regle",
    blocs: [
      { dit: "[serious] En Bretagne,", affiche: "EN *BRETAGNE*," },
      { dit: "les anciens ont une règle.", affiche: "LES ANCIENS ONT *UNE RÈGLE*." },
      { dit: "Si tu entends une charrette grincer, la nuit,", affiche: "UNE CHARRETTE QUI *GRINCE*" },
      { dit: "ne regarde pas qui passe.", affiche: "NE *REGARDE* PAS." },
      { dit: "C'est l'Ankou.", affiche: "C'EST *L'ANKOU*." },
      { dit: "L'ouvrier de la mort.", affiche: "L'OUVRIER DE *LA MORT*." },
      { dit: "Moi, je ne l'ai pas crue.", affiche: "MOI, JE NE L'AI *PAS CRUE*." },
    ],
  },
  {
    id: "hiver",
    blocs: [
      { dit: "J'avais douze ans.", affiche: "J'AVAIS *12 ANS*." },
      { dit: "Je passais l'hiver chez ma grand-mère,", affiche: "CHEZ MA *GRAND-MÈRE*," },
      { dit: "dans les monts d'Arrée.", affiche: "DANS LES *MONTS D'ARRÉE*." },
    ],
  },
  {
    id: "grincement",
    blocs: [
      { dit: "Un soir, j'ai entendu un grincement sur la route.", affiche: "UN *GRINCEMENT* SUR LA ROUTE." },
      { dit: "Lent.", affiche: "*LENT*." },
      { dit: "Régulier.", affiche: "*RÉGULIER*." },
      { dit: "J'ai écarté le rideau.", affiche: "J'AI ÉCARTÉ *LE RIDEAU*." },
    ],
  },
  {
    id: "vu",
    blocs: [
      { dit: "Une charrette.", affiche: "UNE *CHARRETTE*." },
      { dit: "Deux chevaux.", affiche: "*DEUX* CHEVAUX." },
      { dit: "Et debout, un homme très grand, très maigre,", affiche: "TRÈS GRAND, TRÈS *MAIGRE*," },
      { dit: "avec une faux.", affiche: "AVEC UNE *FAUX*." },
      { dit: "Il a tourné la tête.", affiche: "IL A TOURNÉ *LA TÊTE*." },
      { dit: "Vers ma fenêtre.", affiche: "VERS *MA FENÊTRE*." },
    ],
  },
  {
    id: "grandmere",
    blocs: [
      { dit: "Quand je l'ai dit à ma grand-mère,", affiche: "JE L'AI DIT À *GRAND-MÈRE*," },
      { dit: "elle a lâché son bol.", affiche: "ELLE A *LÂCHÉ* SON BOL." },
      { dit: "« Est-ce qu'il t'a vu ? »", affiche: "« EST-CE QU'IL *T'A VU* ? »" },
    ],
  },
  {
    id: "livre",
    blocs: [
      { dit: "Elle a sorti un vieux livre.", affiche: "UN *VIEUX LIVRE*." },
      { dit: "L'Ankou ramasse les morts dans sa charrette.", affiche: "IL RAMASSE *LES MORTS*." },
      { dit: "Quand ses essieux grincent devant une maison,", affiche: "DEVANT *UNE MAISON*," },
      { dit: "quelqu'un va y mourir.", affiche: "QUELQU'UN VA Y *MOURIR*." },
      { dit: "Et le dernier mort de l'année", affiche: "LE *DERNIER MORT* DE L'ANNÉE" },
      { dit: "devient l'Ankou de l'année suivante.", affiche: "DEVIENT *L'ANKOU*." },
    ],
  },
  {
    id: "volets",
    blocs: [
      { dit: "Elle a fermé les volets.", affiche: "ELLE A FERMÉ *LES VOLETS*." },
      { dit: "Soufflé la bougie.", affiche: "SOUFFLÉ *LA BOUGIE*." },
      { dit: "« Quoi que tu entendes, tu n'ouvres pas. »", affiche: "« TU *N'OUVRES PAS*. »" },
    ],
  },
  {
    id: "minuit",
    blocs: [
      { dit: "À minuit, le grincement est revenu.", affiche: "À *MINUIT*, IL EST REVENU." },
      { dit: "Il s'est arrêté devant notre porte.", affiche: "DEVANT *NOTRE PORTE*." },
      { dit: "On a frappé.", affiche: "ON A *FRAPPÉ*." },
      { dit: "Trois coups.", affiche: "*TROIS* COUPS." },
      { dit: "Puis une voix a dit mon prénom.", affiche: "UNE VOIX A DIT *MON PRÉNOM*." },
      { dit: "Doucement.", affiche: "*DOUCEMENT*." },
      { dit: "Trois fois.", affiche: "*TROIS* FOIS." },
    ],
  },
  {
    id: "matin",
    blocs: [
      { dit: "Au matin, la route était vide.", affiche: "AU MATIN, LA ROUTE ÉTAIT *VIDE*." },
      { dit: "Il restait deux traces de roues dans la boue.", affiche: "DEUX *TRACES* DE ROUES." },
      { dit: "Elles s'arrêtaient devant chez nous.", affiche: "DEVANT *CHEZ NOUS*." },
      { dit: "Elles ne repartaient pas.", affiche: "ELLES NE *REPARTAIENT* PAS." },
    ],
  },
  {
    id: "morte",
    blocs: [
      { dit: "Ma grand-mère est morte cet hiver-là.", affiche: "MA GRAND-MÈRE EST *MORTE*." },
      { dit: "Le trente et un décembre.", affiche: "LE *31 DÉCEMBRE*." },
      { dit: "Un peu avant minuit.", affiche: "UN PEU AVANT *MINUIT*." },
      { dit: "La dernière de l'année.", affiche: "LA *DERNIÈRE* DE L'ANNÉE." },
    ],
  },
  {
    id: "fin",
    blocs: [
      { dit: "Depuis, chaque hiver,", affiche: "DEPUIS, CHAQUE *HIVER*," },
      { dit: "j'entends une charrette grincer sous ma fenêtre.", affiche: "SOUS *MA FENÊTRE*." },
      { dit: "Et je ne regarde pas.", affiche: "ET JE NE *REGARDE* PAS." },
      { dit: "Parce que je sais", affiche: "PARCE QUE *JE SAIS*" },
      { dit: "[whispers] qui tient les rênes.", affiche: "QUI TIENT *LES RÊNES*." },
    ],
  },
];
