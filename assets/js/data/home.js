// Slajdy: [zdjęcie, inwestycja, miejsce, id, kadr, HASŁO na zdjęciu]
const HS = [
  ["willowe", "Osiedle Willowe", "Niemcz", "osiedle-willowe", "50% 55%", "Tu jest Twój dom."],
  ["symbio-aerial", "Symbio Park", "Osiedle Leśne", "symbio-park", "50% 60%", "Dobry adres dla Twojej firmy."],
  ["hero", "Adria View", "ul. Toruńska 23", "adria-view", "55% 45%", "Nad Brdą, w samym centrum."],
  ["strzelecka-2", "Strzelecka 55", "Górzyskowo", "strzelecka-55", "50% 50%", "Kameralnie na Górzyskowie."],
  ["przyjaciol", "Przyjaciół 2", "Fordon", "przyjaciol-2", "50% 40%", "Balkon z widokiem na górki."],
  ["awangarda-2", "Awangarda V", "Fordon", "awangarda-v", "50% 50%", "Ostatni dom z ogródkiem."],
];
// ta sama kolejność co na kafelkach inwestycji (ORD w investments.js)
HS.sort((x, y) => ORD.indexOf(x[3]) - ORD.indexOf(y[3]));
const READY = [
  ["przyjaciol-2:M.1.14", "przyjaciol"],
  ["strzelecka-55:M15", "strzelecka"],
  ["strzelecka-55:M35", "strzelecka-2"],
  ["awangarda-v:C4", "awangarda-3"],
];
const M3D = "https://adrianknothe.github.io/adria-view/makieta/#start";
