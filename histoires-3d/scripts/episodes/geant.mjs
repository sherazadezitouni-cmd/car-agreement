// Short 9:16 en blocs 3D : « Dans ma ville, il y a un géant qui ne bouge que dans le noir » (partie 1, fin en suspens).
// Script : SCRIPT-short-geant-noir.md, fin en suspens choisie le 8 déc 2026.
// Adapté de la mécanique d'une vidéo @robloxdafilms (créature, décor, personnages et fin changés).
export const voix = "Jrq4GqCKqYpigdQsZRkP"; // Anatole = Noé (narrateur)
export const vitesse = 1.15;
// Depuis le 8 déc 2026, le narrateur est monté de 3 demi-tons après génération (plus aigu, plus « cartoon », comme les originaux) :
//   node scripts/py.mjs scripts/outils/voix-aigue.py geant 3   (à relancer après chaque node scripts/voix.mjs geant)

export const persos = {
  papa: "fdt56RAJX1p4Y5z5HWxw", // Bruno = Papa, chef de la sécurité
  radio: "DbbNuBL7lf62XwY7arQb", // Hugo = le garde à la radio
};

const b = (dit, affiche, qui) => (qui ? { qui, dit, affiche } : { dit, affiche });

export const scenes = [
  { id: "loi", blocs: [
    b("[mysterious, low, clear] Dans ma ville, il y a un géant qui ne peut bouger que dans le noir.", "BOUGE QUE DANS LE *NOIR*"),
    b("[tense whisper] Et si la lumière s'éteint, ne serait-ce qu'une seconde… c'est fini.", "*UNE SECONDE*"),
  ]},
  { id: "origine", blocs: [
    b("[ominous] Il y a trois ans, il est apparu en plein milieu de la place. Cette nuit-là, sept personnes ont disparu.", "*SEPT* DISPARUS"),
    b("[relieved, then sharp] Au lever du soleil, il s'est figé. On avait trouvé sa faiblesse : la lumière.", "LA *LUMIÈRE*"),
  ]},
  { id: "defenses", blocs: [
    b("[matter-of-fact] La mairie a installé six projecteurs géants autour de lui. Chacun a son générateur de secours.", "*SIX* PROJECTEURS"),
    b("[matter-of-fact] Et chaque nuit, douze gardes le surveillent, lampe torche à la main.", "*DOUZE* GARDES"),
    b("[impressed, quiet] En trois ans, il n'a pas bougé d'un centimètre.", "*0 CM*"),
  ]},
  { id: "cesoir", blocs: [
    b("[proud, excited] Mon papa, c'est le chef de la sécurité. Et ce soir, pour la première fois, il m'a laissé venir.", "*CHEF* DE LA SÉCURITÉ"),
  ]},
  { id: "boum", blocs: [
    b("[calm, then sudden] Tout était calme. Jusqu'à deux heures treize. Boum ! Un projecteur a explosé.", "*02:13*"),
    b("[relaxed, reassuring] T'inquiète. Il en reste cinq.", "« IL EN RESTE *5* »", "papa"),
  ]},
  { id: "panne", blocs: [
    b("[tense] Puis la radio a grésillé.", "LA *RADIO*"),
    b("[panicked, shouting over static] Chef ! Le câble principal a lâché ! Les générateurs chauffent, il faut tout couper !", "« IL FAUT TOUT *COUPER* ! »", "radio"),
    b("[tense] Papa a pris la radio.", "PAPA"),
    b("[commanding, loud] Tout le monde en position !", "« EN *POSITION* ! »", "papa"),
  ]},
  { id: "ville", blocs: [
    b("[fast, building] En deux minutes, les voitures de patrouille ont encerclé la place, phares braqués sur lui. Les gardes ont levé leurs lampes. Même les voisins l'éclairaient depuis leurs fenêtres.", "TOUTE LA *VILLE*"),
    b("[awed, slower] Puis toute la ville s'est éteinte. Sauf lui. Des centaines de lumières, rien que sur lui. Il ne pouvait pas bouger.", "SAUF *LUI*"),
  ]},
  { id: "orage", blocs: [
    b("[relieved, then dread] J'ai cru qu'on était sauvés. Et là, l'orage a éclaté.", "L'*ORAGE*"),
    b("[fast, panicked] Un garde a glissé, sa lampe est tombée. Les phares d'une voiture ont clignoté… et se sont éteints.", "*CLIGNOTÉ*"),
    b("[shouting, desperate] Gardez-le dans la lumière !", "« DANS LA *LUMIÈRE* ! »", "papa"),
  ]},
  { id: "noir", blocs: [
    b("[breathless, fast] J'ai couru aider. Mon pied s'est pris dans un câble. Ma lampe s'est envolée.", "MA *LAMPE*"),
    b("[whispering, slow] Et pendant une seconde… plus rien ne l'éclairait.", "*UNE SECONDE*"),
    b("[shaken] Un cri a traversé toute la place. Toutes les lampes sont revenues sur lui. Il était figé.", "*FIGÉ*"),
  ]},
  { id: "abonne", blocs: [
    b("[close to the listener, low] Abonne-toi. Parce que ce que j'ai vu ensuite…", "ABONNE-TOI"),
  ]},
  { id: "devant", blocs: [
    b("[terrified, whispering] Il n'était plus au milieu de la place. Il était juste devant nous.", "JUSTE *DEVANT NOUS*"),
    b("[breaking voice] Et dans sa main… il tenait mon papa. Vivant.", "MON *PAPA*"),
  ]},
  { id: "lampe", blocs: [
    b("[desperate] J'ai voulu le tirer de là. Mais Papa m'a juste dit :", "PAPA"),
    b("[calm, firm, held in a giant hand] Noé. Ta lampe. Ne la baisse surtout pas.", "« NE LA BAISSE *PAS* »", "papa"),
    b("[whispering, dread] … Et la mienne a commencé à clignoter.", "*3 %*"),
  ]},
];
