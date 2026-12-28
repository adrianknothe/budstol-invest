# Budstol Invest – nowa strona (koncepcja)

Podgląd: https://adrianknothe.github.io/budstol-invest/

Działający prototyp nowej strony budstol-invest.pl. Działa bez serwera i bez kompilacji,
tak że wykonawca może go potraktować jako gotowy projekt i specyfikację.

## Struktura

```
index.html                   szkielet: nagłówek, stopka, okna (szuflada, galeria)
assets/css/main.css          wszystkie style; na końcu sekcja „v2” z systemem przycisków
assets/js/app.js             logika: routing, widoki, filtry, formularze
assets/js/data/              DANE – jedyne miejsce, które edytuje się przy zmianie oferty
  investments.js             inwestycje: opisy, fakty, galerie, „w pobliżu”
  units.js                   130 lokali: ceny, metraże, ogródki i tarasy, boksy, najem, rzuty (stan z 21.12.2026)
  rentals.js                 najem: rodzaje, przedziały metrażu, opłaty (kwoty przykładowe do podmiany), kroki; nowe mieszkanie na wynajem = wiersz w units.js z polem rent
  rooms.js                   metraże pomieszczeń (z kart PDF)
  local.js                   okolica inwestycji: plan ulic i odległości (OpenStreetMap)
  map.js                     mapa inwestycji: podkład z OpenStreetMap (podpis © wymagany) i punkty (współrzędne)
  reviews.js                 opinie klientów (fragmenty prawdziwych opinii z Google)
  finishing.js               pakiety „pod klucz”, specyfikacja, galeria
  home.js                    slajdy strony głównej, karty „Gotowe do zamieszkania”, link do makiety 3D
img/                         zdjęcia, img/plan = rzuty 3D, img/real = zrealizowane inwestycje (docelowo w wersjach WebP/AVIF, 3 rozmiary)
build-standalone.py          składa wszystko w jeden plik HTML (do prezentacji offline)
```

## Strony (routing)

| Adres w demo      | Docelowy adres (SEO)                | Widok                          |
|-------------------|-------------------------------------|--------------------------------|
| `#start`          | `/`                                 | strona główna                  |
| `#inwestycje`     | `/inwestycje/`                      | lista inwestycji               |
| `#adria-view` itd.| `/inwestycje/adria-view/`           | podstrona inwestycji           |
| `#mieszkania`     | `/mieszkania/`                      | wyszukiwarka lokali            |
| `#wynajem`        | `/wynajem/`                         | ogłoszenia najmu               |
| `#lokal/<inwestycja>/<nr>` | `/inwestycje/adria-view/m02/`     | strona lokalu, rzut 3D do pobrania z img/plan3d |
| `#wynajem/mieszkania`, `#wynajem/lokale` | `/wynajem/mieszkania/`, `/wynajem/lokale/` | listy najmu; kafelki wg pola deal w investments.js |
| `#wynajem/<oferta>` | `/wynajem/przyjaciol-2-47-3/`       | strona oferty najmu (opisy: RENT_INFO w rentals.js) |
| `#pod-klucz`      | `/wykonczenie-pod-klucz/`           | pakiety wykończenia            |
| `#o-nas`, `#kontakt` | `/o-nas/`, `/kontakt/`           |                                |

Demo używa adresów z `#`, bo działa jako jeden plik. W produkcji każda strona i każdy lokal
musi mieć własny adres, tytuł i opis (SEO, udostępnianie linków).

## Co trzeba podpiąć w wersji produkcyjnej

1. **Dane lokali** – `units.js` zastąpić odczytem z systemu sprzedaży, który dziś zasila
   budstol-invest.pl. Opis pól jest na górze pliku. Rzuty 3D w `img/plan` to pomniejszone kopie,
   w produkcji użyć oryginałów. Ceny i historia zmian cen muszą spełniać ustawę o jawności cen
   (Dz.U. 2025 poz. 758): cena lokalu, cena za m², przynależności i data każdej zmiany.
2. **Najem** – oferty powstają z lokali, które mają pole `rent` albo `rentM2`. Docelowo z platformy najmu.
3. **Formularze** – wszystkie formularze (`#hf`, `#cf`, `#pf`, `#rf`, `#rentF`, `#askF`)
   mają dziś tylko komunikat „demo”. Podpiąć do CRM / maila, dodać zgody RODO i link do polityki prywatności.
4. **Opinie** – `reviews.js` przenieść do CMS (ręczny wybór opinii na stronę główną)
   albo pobierać automatycznie z profilu Google przez API.
5. **Makieta 3D Adria View** – przenieść pod domenę Budstol, wtedy można ją osadzić w podstronie.
6. **Typografia** – funkcja `typo()` w app.js wstawia twarde spacje (wiszące „i”, „w”, „z”, liczby z jednostkami).
   W CMS nałożyć ten sam filtr na wyświetlane treści.
7. **Wersje plików** – przy każdej zmianie CSS/JS podnieść `?v=` w index.html, inaczej przeglądarki pokażą stare pliki.
8. Analityka (GA4, Meta Pixel), baner cookies, mapa witryny, dane strukturalne (schema.org).

## Zasady wyglądu

- Przyciski, pola i filtry mają jeden promień: zmienna `--pill` (8 px). Karty: `--r` (12 px).
  - `.btn.pri` pomarańczowy – jedna główna akcja na sekcję
  - `.btn.dk` czarny – akcja na karcie
  - `.btn.ghost` obrysowany, `.btn.lt` szklany na zdjęciach
  - rozmiary: `.btn.sm` 40 px, domyślny 48 px, `.btn.lg` 56 px
- Link tekstowy `.link` – pomarańczowy tekst + strzałka (jak „Dowiedz się więcej” na apple.com).
- Kolory marki: pomarańczowy `#EF7E26`, ciemny `#141414`, tło jasne `#F4F3F1`.
- Fonty: Inter Tight (nagłówki), Inter (tekst).

## Rekomendowana technologia docelowa

WordPress (obecna strona już na nim stoi) z motywem zbudowanym na tym kodzie i polami ACF
dla inwestycji, lokali, ogłoszeń i opinii. Alternatywa: Next.js + headless CMS, jeśli strona
ma być mocno połączona z platformą najmu i CRM.
