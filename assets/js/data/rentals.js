/**
 * Wynajem. Same oferty powstają z units.js
 * (lokale ze statusem "a", które mają pole rent albo rentM2).
 */
const RENT_TYPES = { m: "Mieszkania", l: "Lokale biurowo-usługowe" };

/* Adresy podstron i kafelki w menu: rodzaj -> [adres, zdjęcie, nagłówek strony, opis]. */
const RENT_PAGES = {
  m: ["mieszkania", "najem-47-3", "Mieszkania na wynajem", "Wykończone mieszkania w budynkach, które sami budujemy. Umowę podpisujesz z nami, bez pośrednika."],
  l: ["lokale", "symbio-main", "Lokale na wynajem", "Lokale biurowo-usługowe na gabinet, biuro, salon albo sklep. Umowę podpisujesz z nami, bez pośrednika."],
};

/* Od ilu mieszkań pokazać wybór liczby pokoi. */
const RENT_FILTER_FROM = 6;

/* Przedziały metrażu lokali: nazwa, od, do (m²). */
const RENT_SIZES = [
  ["Wszystkie", 0, 1e9],
  ["do 70 m²", 0, 70],
  ["70–150 m²", 70, 150],
  ["ponad 150 m²", 150, 1e9],
];

/* Miesięczne opłaty przy mieszkaniach. KWOTY PRZYKŁADOWE: wpisz prawdziwe i ustaw sample: false. */
const RENT_COST = { fees: 250, garage: 200, sample: true };

const RENT_STEPS = [
  ["Oglądanie", "Wybierasz termin, a my pokazujemy lokal i odpowiadamy na pytania."],
  ["Umowa", "Podpisujesz ją bezpośrednio z nami, bez pośrednika."],
  ["Kaucja", "Jej wysokość ustalamy z Tobą, zanim cokolwiek podpiszesz."],
  ["Klucze", "Wspólnie spisujemy protokół i stan liczników. Możesz się wprowadzać."],
];

/* Warunki najmu pokazywane przy każdym mieszkaniu. */
const RENT_TERMS = [
  ["Umowa", "Bezpośrednio z Budstol Invest"],
  ["Kaucja", "Ustalana indywidualnie przed podpisaniem umowy"],
  ["Media", "Rozliczane według zużycia"],
  ["Miejsce w garażu", "Można dobrać, w miarę dostępności"],
  ["Wykup", "Możliwy po czasie najmu, bez obowiązku"],
];

/**
 * Rozszerzony opis oferty najmu. Klucz: "inwestycja:numer".
 * Wszystkie pola są opcjonalne. Bez nich strona oferty bierze opis i zdjęcia z inwestycji.
 *   title, lead, desc[], layout [wartość, podpis], rooms [[nazwa, m², opis]], shared, plan (klucz z RENT_PLAN),
 *   gal [[plik, podpis]], inside[], building[]
 */
const RENT_INFO = {
  "przyjaciol-2:47/3": {
    title: "Kawalerka z osobną kuchnią",
    lead: "Wykończona pod klucz, na trzecim piętrze gotowego budynku w centrum Fordonu.",
    layout: ["Osobna", "kuchnia"],
    desc: [
      "Na 20 metrach zmieściły się pokój, wydzielona kuchnia i łazienka z prysznicem. Kuchnia ma własne miejsce, więc w pokoju mieszczą się sofa, stół i duża szafa.",
      "Mieszkanie jest wykończone pod klucz. To dobry wybór dla jednej osoby, na przykład na studia albo pierwszą pracę.",
    ],
    plan: "47-3",
    rooms: [
      ["Pokój", 11.41, "okno, miejsce na sofę, stół i szafę"],
      ["Kuchnia", 5.36, "wydzielona, z przejściem z pokoju"],
      ["Łazienka", 3.29, "prysznic, umywalka, toaleta"],
    ],
    shared: "Prowadzi do trzech kawalerek i ma 11,98 m². Projekt przewiduje w nim szafy oraz miejsce na pralkę i suszarkę. Każde mieszkanie ma własne drzwi i dzwonek.",
    gal: [
      ["najem-47-3", "Pokój"],
      ["przyjaciol-klatka", "Klatka schodowa z windą"],
      ["przyjaciol-dziedziniec", "Dziedziniec z placem zabaw"],
      ["przyjaciol-korytarz", "Korytarz w części wspólnej"],
      ["przyjaciol-lotu", "Budynek i okolica z lotu ptaka"],
      ["przyjaciol", "Budynek od strony ulicy"],
    ],
    inside: ["Wykończone pod klucz", "Wydzielona kuchnia", "Własna łazienka z prysznicem", "Gniazda internetowe i RTV w pokoju"],
    building: ["Winda", "Garaż podziemny", "Plac zabaw na dziedzińcu", "Lokale usługowe na parterze"],
  },
};

/* Rzuty narysowane na podstawie kart mieszkań (PDF). */
const RENT_PLAN = {
  "47-3": `<svg class="rpl" viewBox="20 -24 990 1010" role="img" aria-label="Rzut mieszkania 47/3: pokój, kuchnia, łazienka i wspólny przedpokój"><defs><linearGradient id="rpf" x1="0" y1="0" x2="0" y2="1"><stop offset=".7" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="var(--plan-bg)"/></linearGradient></defs><path class="fl" d="M95 122L795 24L828 180L868 433H131Z M133 460H449V848H133Z M467 460H667V848H467Z M298 430H449V462H298Z"/><path class="sh" d="M693 460H965V985H693Z"/><g class="fu"><path d="M316 100L645 56L664 188L336 234Z M342 120L632 81M129 215L234 199L250 303L145 320Z M151 164L207 155L215 224L160 234Z M165 300L220 291L228 356L173 366Z M705 38L782 27L805 180L725 194Z M705 38L805 180M782 27L725 194M462 376H690V430H462Z M133 460V848H449V757H223V460Z M133 549H223M133 640H223M142 656H218V740H142Z M309 764H397V840H309Z M530 468H660V596A130 128 0 0 1 530 468Z M595 662H663V746H595Z M484 846V822H552V846Z"/><ellipse cx="518" cy="787" rx="27" ry="36"/><circle cx="333" cy="785" r="14"/><circle cx="376" cy="785" r="11"/><circle cx="333" cy="821" r="11"/><circle cx="376" cy="821" r="14"/><path d="M693 612H785V985M693 850H785M693 612L785 850M785 612L693 850"/></g><g class="dr"><path d="M845 433V295A138 138 0 0 0 709 433M449 735H328A122 122 0 0 1 449 612"/></g><path class="wa" d="M62 98L868 -14V20L795 24L95 122L98 134L62 134Z M80 378H131V433H298V460H80Z M449 433H700V460H449Z M855 433H993V462H855Z M795 24L820 18L850 178L893 433H866L828 180Z M106 460H133V875H106Z M106 848H667V875H106Z M449 460H467V612H449Z M449 735H467V848H449Z M667 460H693V985H667Z M965 460H993V985H965Z"/><path class="wi" d="M64 134L98 378M80 132L114 378"/><g class="tx"><text x="430" y="300">Pokój</text><text x="430" y="332" class="s">11,41 m²</text><text x="322" y="610">Kuchnia</text><text x="322" y="642" class="s">5,36 m²</text><text x="566" y="625">Łazienka</text><text x="566" y="655" class="s">3,29 m²</text><text x="876" y="640">Wspólny</text><text x="876" y="670">przedpokój</text></g><rect x="660" y="860" width="340" height="126" fill="url(#rpf)"/></svg>`,
};
