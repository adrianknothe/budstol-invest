const PK = [
  {
    id: "std",
    n: "Standard",
    short: "Gotowy projekt i sprawdzone materiały. Najszybsza droga do przeprowadzki.", // krótki opis na stronie mieszkania
    rate: 1200,
    img: "adria-room",
    who: "Dla osób, które chcą szybko zamieszkać, i dla inwestorów pod wynajem.",
    inc: [
      "Jeden z gotowych projektów wnętrz",
      "Panele laminowane w pokojach",
      "Gres w przedpokoju, kuchni i łazience",
      "Gładzie i malowanie na biało",
      "Kompletna łazienka z armaturą",
    ],
    note: "Pakiet zamknięty: wybierasz gotowy projekt",
  },
  {
    id: "kom",
    n: "Komfort",
    short: "Lepsze podłogi, gres w dużym formacie i kolory, które wybierasz sam.", // krótki opis na stronie mieszkania
    rate: 1400,
    img: "svc-finish",
    who: "Dla osób, które chcą lepszych materiałów, ale bez wybierania każdego detalu.",
    inc: [
      "Gotowy projekt, w którym zmieniasz kolory i dodatki",
      "Panele winylowe w pokojach",
      "Gres w dużym formacie",
      "Jedna ściana w wybranym kolorze",
      "Drzwi w macie, do wyboru 3 kolory",
      "Lustro z oświetleniem w łazience",
    ],
    note: "Pakiet z wyborem: decydujesz w kilku punktach",
  },
  {
    id: "prm",
    n: "Premium",
    short: "Każdy materiał dobierasz z projektantem, od deski po armaturę.", // krótki opis na stronie mieszkania
    rate: 1650,
    img: "adria-kitchen",
    who: "Dla osób, które chcą wybrać każdy materiał z projektantem.",
    inc: [
      "Wybór materiałów z katalogu na spotkaniu",
      "Deska warstwowa w pokojach",
      "Szeroki wybór płytek i gresów",
      "Ściany w maksymalnie 3 kolorach",
      "Drzwi z ościeżnicą bezprzylgową",
      "Armatura podtynkowa w kilku kolorach",
    ],
    note: "Pakiet otwarty: dobierasz elementy z katalogu",
  },
];
const PKGAL = [
  ["adria-room", "Salon, wizualizacja"],
  ["adria-kitchen", "Kuchnia z jadalnią, wizualizacja"],
  ["svc-finish", "Otwarta strefa dzienna"],
  ["design", "Detal aranżacji"],
];
// wartości w kolejności pakietów: Standard, Komfort, Premium (1 – tak, 0 – nie)
const SPEC = [
  [
    "Zakres usługi",
    [
      ["Projekt aranżacji", 1, 1, 1],
      ["Wizualizacje 3D łazienki", 1, 1, 1],
      ["Materiały wykończeniowe", 1, 1, 1],
      ["Wykonawstwo i koordynacja prac", 1, 1, 1],
      ["Odbiór z inżynierem Budstol", 1, 1, 1],
    ],
  ],
  [
    "Podłogi",
    [
      ["Pokoje", "panele laminowane", "panele winylowe", "deska warstwowa"],
      ["Przedpokój, kuchnia, łazienka", "gres", "gres w dużym formacie", "gres z szerszego katalogu"],
      ["Listwy przypodłogowe", 1, 1, 1],
    ],
  ],
  [
    "Drzwi wewnętrzne",
    [
      ["Wykończenie", "okleina", "okleina mat", "lakier lub okleina mat"],
      ["Ościeżnica", "przylgowa", "przylgowa", "bezprzylgowa"],
      ["Klamki", 1, 1, 1],
    ],
  ],
  [
    "Łazienka",
    [
      ["Płytki ścienne i podłogowe", 1, 1, 1],
      ["WC podwieszane", 1, 1, 1],
      ["Kabina prysznicowa lub wanna", 1, 1, 1],
      ["Lustro z oświetleniem", 0, 1, 1],
      ["Sufit podwieszany", 0, 0, 1],
    ],
  ],
  [
    "Ściany",
    [
      ["Gładzie i malowanie na biało", 1, 1, 1],
      ["Kolory ścian", "nie", "1 ściana w kolorze", "do 3 kolorów"],
    ],
  ],
  [
    "Armatura",
    [
      ["Bateria umywalkowa", "sztorcowa", "sztorcowa", "podtynkowa"],
      ["Bateria prysznicowa", "natynkowa", "podtynkowa", "podtynkowa"],
      ["Kolor armatury", "chrom", "chrom, czarny", "chrom, czarny, złoty"],
    ],
  ],
];
