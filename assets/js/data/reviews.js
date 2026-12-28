/**
 * Opinie klientów – fragmenty prawdziwych opinii 5/5 z wizytówki Google
 * "Budstol Invest Deweloper - Nowe Mieszkania i Domy Bydgoszcz" (pobrane 21.12.2026).
 * Pokazujemy samo imię. Imiona pracowników usunięte z treści.
 * W wersji produkcyjnej: lista zarządzana w CMS (pole "pokaż na stronie głównej").
 */
const REVIEWS_SOURCE = {
  name: "Google",
  url: "https://www.google.com/maps/place/?q=place_id:ChIJiaV3Xu4TA0cRLOZxM0nlDKw",
};
const REVIEWS = [
  {
    name: "Jarek",
    date: "2026-11",
    text: "Po odebraniu kluczy nie unikają odpowiedzialności, jak dzieje się to często u innych firm. Czuć tutaj chęć do pomocy zamiast korporacyjnego podejścia.",
  },
  {
    name: "David",
    date: "2026-09",
    text: "Cały proces zakupu, aż po moment przekazania kluczy, przebiegł bezproblemowo i z poczuciem, że klient jest naprawdę dobrze zaopiekowany.",
  },
  {
    name: "Gosia",
    date: "2026-07",
    text: "Firma na każdym etapie służy czasem i fachowymi radami. Serdecznie polecam dewelopera jako rzetelnego, profesjonalnego i uczciwego.",
  },
  {
    name: "Mateusz",
    date: "2026-07",
    place: "Fordon",
    text: "Odebrałem klucze do mojego wymarzonego mieszkania na Fordonie. Dziękuję za wsparcie i pomoc na każdym etapie.",
  },
  {
    name: "Danuta",
    date: "2025-10",
    text: "Dział sprzedaży prowadził mnie krok po kroku przez cały proces. Mieszkanie jest wprost z moich marzeń.",
  },
  {
    name: "Jolanta",
    date: "2025-07",
    place: "Przyjaciół 2",
    text: "Odbiór przebiegł sprawnie i, ku mojemu zaskoczeniu, nie odnotowaliśmy żadnych poważniejszych usterek.",
  },
  {
    name: "Mariusz",
    date: "2023-02",
    place: "Activ Park",
    text: "Każdy zgłoszony problem zostaje przyjęty, rozwiązany i doprowadzony do samego końca. Każdemu życzę takiego dewelopera.",
  },
  {
    name: "Arek",
    date: "2023-03",
    place: "Awangarda IV",
    text: "Bardzo dobry kontakt z każdym pracownikiem. Mieszkanie odebrane w bardzo dobrym stanie.",
  },
];
