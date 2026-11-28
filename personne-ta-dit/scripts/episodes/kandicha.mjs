// Légendes du monde — épisode 1 : Aïcha Kandicha (Maroc). Version 2 : la règle, puis l'HISTOIRE (« ce soir, tu rentres seul… »).
// Narrateur seul (voix de la chaîne). `dit` = ce qui est prononcé, `affiche` = sous-titre (mot entre *étoiles* = en rouge).
// Un bloc = un plan ou une action à l'image : c'est ce qui donne le rythme.
// Sources : Wikipédia « Aisha Qandicha », Hespress, H24info, Le Petit Journal. L'histoire du héros est une mise en scène.
export const vitesse = 1.1;

export const scenes = [
  {
    id: "accroche",
    blocs: [
      { dit: "[serious] Au Maroc,", affiche: "AU *MAROC*," },
      { dit: "si une femme magnifique", affiche: "UNE FEMME *MAGNIFIQUE*" },
      { dit: "t'attend seule au bord de l'eau, la nuit,", affiche: "AU BORD DE *L'EAU*" },
      { dit: "regarde d'abord ses pieds.", affiche: "REGARDE SES *PIEDS*." },
    ],
  },
  {
    id: "nom",
    blocs: [
      { dit: "Là-bas, on l'appelle", affiche: "ON L'APPELLE" },
      { dit: "Aïcha Kandicha.", affiche: "*AÏCHA KANDICHA*." },
    ],
  },
  {
    id: "soldats",
    blocs: [
      { dit: "Certains disent qu'au seizième siècle,", affiche: "AU *XVIe SIÈCLE*," },
      { dit: "elle attirait les soldats portugais dans la nuit.", affiche: "ELLE ATTIRAIT LES *SOLDATS*" },
      { dit: "Aucun ne revenait.", affiche: "*AUCUN* NE REVENAIT." },
    ],
  },
  {
    id: "suivre",
    blocs: [
      { dit: "Si tu la suis,", affiche: "SI TU LA *SUIS*," },
      { dit: "tu ne reviens pas.", affiche: "TU NE *REVIENS* PAS." },
      { dit: "Ou alors tu reviens…", affiche: "OU ALORS TU REVIENS…" },
      { dit: "mais tu n'es plus jamais le même.", affiche: "PLUS JAMAIS *LE MÊME*." },
    ],
  },
  {
    id: "sabots",
    blocs: [
      { dit: "Elle peut tout cacher.", affiche: "ELLE CACHE *TOUT*." },
      { dit: "Sauf une chose.", affiche: "SAUF *UNE CHOSE*." },
      { dit: "Sous sa robe,", affiche: "SOUS SA *ROBE*," },
      { dit: "elle a des sabots.", affiche: "DES *SABOTS*." },
    ],
  },
  {
    id: "soir",
    blocs: [
      { dit: "Ce soir, à El Jadida,", affiche: "CE SOIR, À *EL JADIDA*," },
      { dit: "tu rentres seul, le long des remparts.", affiche: "TU RENTRES *SEUL*." },
    ],
  },
  {
    id: "devant",
    blocs: [
      { dit: "Devant toi, près de l'eau,", affiche: "*DEVANT* TOI," },
      { dit: "une femme en robe blanche.", affiche: "UNE *FEMME* EN BLANC." },
      { dit: "Elle te tourne le dos.", affiche: "ELLE TE TOURNE *LE DOS*." },
    ],
  },
  {
    id: "retourne",
    blocs: [
      { dit: "Tu ralentis.", affiche: "TU *RALENTIS*." },
      { dit: "Elle se retourne.", affiche: "ELLE SE *RETOURNE*." },
      { dit: "Tu n'as jamais vu un visage pareil.", affiche: "UN *VISAGE* PAREIL." },
    ],
  },
  {
    id: "sourit",
    blocs: [
      { dit: "Elle te sourit.", affiche: "ELLE TE *SOURIT*." },
      { dit: "Elle te tend la main.", affiche: "ELLE TE TEND *LA MAIN*." },
      { dit: "Et toi, tu avances.", affiche: "ET TOI, TU *AVANCES*." },
      { dit: "Un pas.", affiche: "*UN* PAS." },
      { dit: "Deux pas.", affiche: "*DEUX* PAS." },
    ],
  },
  {
    id: "souviens",
    blocs: [
      { dit: "Puis tu te souviens.", affiche: "TU TE *SOUVIENS*." },
      { dit: "Tu baisses les yeux.", affiche: "TU *BAISSES* LES YEUX." },
    ],
  },
  {
    id: "revele",
    blocs: [
      { dit: "Sous la robe blanche…", affiche: "SOUS LA ROBE *BLANCHE*…" },
      { dit: "deux sabots.", affiche: "*DEUX SABOTS*." },
    ],
  },
  {
    id: "cours",
    blocs: [
      { dit: "[fast] Tu cours.", affiche: "TU *COURS*." },
      { dit: "Tu ne te retournes pas.", affiche: "NE TE *RETOURNE* PAS." },
      { dit: "Tu claques ta porte.", affiche: "TU CLAQUES *TA PORTE*." },
      { dit: "Tu respires.", affiche: "TU *RESPIRES*." },
    ],
  },
  {
    id: "fin",
    blocs: [
      { dit: "Et dans le couloir, derrière toi…", affiche: "*DERRIÈRE* TOI…" },
      { dit: "[whispers] tu entends des sabots.", affiche: "DES *SABOTS*." },
    ],
  },
];
