// Tire au hasard 3 prénoms par rôle dans la réserve (pour proposer A, B, C sans toujours les mêmes). Mac et Windows.
// Usage (depuis la racine du studio) : node scripts/prenoms.mjs [nombre par rôle]
import "./racine.mjs"; // se place à la racine du studio (lancé depuis n'importe quel dossier)
const R = {
  heros: "Nino Timo Sami Elio Ruben Milo Ilyes Tao Basile Firmin Naël Lenny Oscar Pablo Adam Ewan Sacha Gabin Marius Anas Côme Wassim Kenzo Joris",
  heroine: "Jade Zoé Maya Nora Alma Iris Suzie Rose Romane Sofia Kenza Ava Chloé Elsa Romy Anaïs Yasmine Capucine Salomé Imane Agathe Margot Leïla",
  rival: "Enzo Maxence Victor Dylan Clara Océane Bilal Romain",
  maman: "Sonia Claire Aïcha Vanessa Fatou Laura Hélène Myriam Sandra Coralie Nadège Amel",
  papa: "Karim Thomas Franck Mehdi Olivier Stéphane Didier Rachid Fabrice Pascal Samir Arnaud",
  mamie: "Paulette Ginette Fanfan Nour Jacotte Lulu Dédée Zaza",
  papi: "Jo René Gaston Armand Ali Dédé Fernand",
  maire: "Gratin Bougon Pognon Radin Trognon Lagrogne Rapiat Chipote Magouille Boudin",
  voisin: "Paulo Gérard Josiane Jean-Mi Momo Bertille Ginou Roger",
};
const n = Number(process.argv[2]) || 3;
for (const [role, liste] of Object.entries(R)) {
  const t = liste.split(" ").sort(() => Math.random() - 0.5).slice(0, n);
  console.log(role.padEnd(8), t.join(" · "));
}
