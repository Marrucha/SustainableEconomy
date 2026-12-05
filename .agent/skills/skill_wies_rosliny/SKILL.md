---
name: skill_wies_rosliny
description: Kompletny standard procesu produkcyjnego na farmie zbożowej oraz architektura 5-zakładkowych kart budynków roślinnych na widoku wiejskim (zboża, kauczuk, sad, tytoń, cukier, bawełna, chmiel, len) w projekcie Sustainable Economy.
---

# `SKILL_WIES_ROSLINY` — Standard Procesu Produkcyjnego i Kart Budynków Roślinnych (Wieś)

Ten dokument opisuje wzorcowy proces produkcyjny **Farmy Zbożowej (`wheat_farm`)** oraz jednolity standard interfejsu kart, który obowiązuje dla wszystkich wiejskich budynków produkujących dobra roślinne:
- **Zboża:** `wheat_farm` (pola: `wheat_field`)
- **Kauczuk:** `rubber_plantation` (pola: `rubber_field`)
- **Sad:** `orchard`
- **Tytoń:** `tobacco_plantation` (pola: `tobacco_field`)
- **Cukier (Trzcina cukrowa):** `sugar_beet_farm` (pola: `sugar_cane_field`)
- **Bawełna:** `cotton_plantation` (pola: `cotton_field`)
- **Chmiel:** `hop_farm` (pola: `hop_field`)
- **Len:** `flax_farm` (pola: `flax_field`)

---

## 1. Nagłówek i układ modala (`BuildingModalHeader.tsx` + `BuildingModal.tsx`)

- **Miniaturka budynku (`200×120 px`)** w lewym górnym rogu przed nazwą przedsiębiorstwa.
- **Brak paska daty (`EPOKA 1 • ...`) i przycisków prędkości zegara (`⏸️ / 1x / 2x / 5x`)** w nagłówku karty — zamykanie wyłącznie przyciskiem `✕` (oraz `Zapisz i Zamknij` na dole dla budynków głównych).
- **5 głównych zakładek (`BusinessTabType`):**
  1. `Podsumowanie` (`BusinessSummaryTab.tsx`)
  2. `Produkcja` (`FarmSection.tsx` lub dedykowana sekcja uprawy)
  3. `Produkty` (`FarmLivestockProductsTab.tsx`)
  4. `Zakup/Sprzedaż` (`FarmStorageBins.tsx`)
  5. `Finanse – Zestawienie` (`FarmLivestockFinanceTab.tsx`)

---

## 2. Proces produkcyjny krok po kroku (Rurociąg 2×4)

Cykl roczny składa się z **8 etapów** ułożonych w dwurzędowy wąż (`FarmCycleSnake.tsx`):

| Nr | ID etapu | Nazwa etapu | Miesiące | Rola wymagana | Uwagi |
|---:|---|---|---|---|---|
| 1 | `seed_intake` | Zaopatrzenie w Nasiona | 1–2 | Kupiec / Sprzedawca | Pobór z własnego spichlerza lub zakup ze statku/innej farmy |
| 2 | `fertilizing` | Nawożenie Naturalne 1880 | 3 | Rolnik (Nawoziciel) | Opcjonalne: `0%`, `50%` (+20% plonu), `100%` (+30% plonu) |
| 3 | `plowing` | Orka i Bruzdowanie | 4 | Rolnik (Oracz) | Wymaga koni roboczych (energia) |
| 4 | `sowing` | Zasiew | 5 | Rolnik (Siewca) | Zużycie `300 kg / ha` (rezerwa zasiewowa) |
| 5 | `growing` | Wzrost i Nadzór | 6–7 | Nadzór Agronoma | Opcjonalne nawadnianie (+10% plonu i ochrona przed suszą) |
| 6 | `harvesting` | Żniwa / Zbiór | 8 | Rolnik (Żniwiarz) | Zbiór z obsianego areału |
| 7 | `storing_selling` | Młocka / Obróbka | 9–10 | Rolnik (Młocka) | Automatycznie przypisywany razem z rolami polowymi |
| 8 | `selling` | Dostawa do skupu | 11–12 | Kupiec / Sprzedawca | Automatycznie przypisywany razem z rolami handlowymi; warunkuje widoczność oferty w skupie/na rynku |

### Dedykowane kolejki 8 etapów dla pozostałych upraw (`ruralPlantPipelines.ts`)
- **☁️ Bawełna (`cotton_plantation`):** Nasiona → Nawożenie → Orka i redlenie → Siew bawełny → Wzrost i torebki → Zbiór ręczny → Odziarnianie i belowanie → **Dostawa do skupu**
- **🌳 Kauczuk (`rubber_plantation`):** Narzędzia i kubki → Pielęgnacja i nawożenie → Czyszczenie międzyrzędzi → Nacinanie kory → Zbiór lateksu → Koagulacja i walcowanie → Wędzenie i suszenie → **Dostawa do skupu**
- **🍂 Tytoń (`tobacco_plantation`):** Rozsada/nasiona → Nawożenie → Orka i sadzenie → Ogławianie i pasynkowanie → Dojrzewanie liści → Zbiór liści → Suszenie i fermentacja → **Dostawa do skupu**
- **🎋 Trzcina cukrowa (`sugar_beet_farm`):** Sadzonki trzciny → Nawożenie → Głęboka orka i bruzdowanie → Sadzenie kłączy → Wzrost i nawadnianie → Ścinanie trzciny → Wiązanie i czyszczenie → **Dostawa do skupu**
- **🍺 Chmiel (`hop_farm`):** Sztobry/drut → Nawożenie → Obróbka i tyczkowanie → Naprowadzanie pędów → Wzrost i kwitnienie → Chmielobranie → Suszenie w Oast House → **Dostawa do skupu**
- **🌿 Len (`flax_farm`):** Siemię lniane → Nawożenie → Orka i siew gęsty → Wzrost łanu → Rwanie lnu → Roszenie → Międlenie i trzepanie → **Dostawa do skupu**
- **🍎 Sad (`orchard`):** Bielenie pni → Przycinanie drzewek → Kwitnienie i zapylanie → Pielęgnacja międzyrzędzi → Dojrzewanie owoców → Zbiór owoców → Sortowanie i chłodnia → **Dostawa do skupu**

### Zasady przeliczania zasobów i areału (`farmYieldMath.ts`)
- **Farma `8×6` (`wheat_farm`) i pole `6×6` (`wheat_field`):** `5 ha` bazowo + `5 ha` za każde podpięte pole.
- **Plantacje `4×4` i pola `4×4`:** `2 ha` bazowo + `2 ha` za każde podpięte pole.
- **Zapotrzebowanie na ziarno/sadzonki:** `300 kg / 1 ha` pełnego areału (`Math.round(300 * totalHectares)`).
- **Nawożenie 100%:** `10 000 kg obornika / 1 ha` (50% = `5 000 kg / ha`).
- **Energia:** `1 koń roboczy` obsługuje `5 ha` (`horseWorkCapacityHa = 5`).
- **Praca:** `1 rolnik polowy` obsługuje `5 ha` (`farmerWorkCapacityHa = 5`); `1 agronom` na `20 rolników`.

---

## 3. Standard zakładek szczegółowych

1. **`Podsumowanie` (`productionChecklist.ts` + `BusinessSummaryTab.tsx`):**
   - 4 karty kontrolne: **Energia**, **Załoga** (ze średnim czasem pracy, zadowoleniem, średnią pensją i kosztem miesięcznym), **Surowce do produkcji** oraz **Magazyn wyrobów**.
   - Każda karta ma stały link przenoszący bezpośrednio do właściwej zakładki (`Energia` → `Produkcja: Energia`, `Załoga` → `Produkcja: Kadra`, `Surowce`/`Magazyn` → `Zakup/Sprzedaż`).
2. **`Produkty` (`FarmLivestockProductsTab.tsx`):**
   - **Produkty wytwarzane:** pasek stanu magazynu z czerwoną pionową kreską i etykietą `Rezerwa zasiewowa: X kg` (`300 * totalHectares`).
   - **Produkty zamawiane (Zaopatrzenie):** wyłącznie surowce dostarczane z zewnątrz (np. `Obornik naturalny`), bez powielania własnego ziarna siewnego.
3. **`Zakup/Sprzedaż` (`FarmStorageBins.tsx`):**
   - Karta zakupu ziarna siewnego **znika automatycznie**, gdy stan w magazynie osiągnie pełną rezerwę zasiewową (`siloGrainStockKg >= requiredSeedKg`).
   - Magazyn obornika o bazowej pojemności **`200 000 kg` (200 t)** z kontraktami terminowymi z `industryContracts.ts` (`PAYG`, `3y -10%`, `5y -15%`, `10y -20%`).
   - Sprzedaż nadwyżki ponad nienaruszalną rezerwę zasiewową.
4. **Pola dodatkowe (`*_field` w `BuildingModal.tsx`):**
   - Pola nie posiadają własnych zakładek produkcyjnych ani przycisku `Zapisz i Zamknij` — wyświetlają wyłącznie kompaktową kartę wskazującą budynek macierzysty (`Pole należy do: ...`).

---

## 4. Nakładka na mapie wiejskiej (`farmOverlayRenderer.ts` + `ruralAutoRoad.ts`)

- **Stan zwinięty (domyślny):** kompaktowa ikonka bezpośrednio pod nazwą budynku (`✓`/`!`/`✕` + ikona uprawy + `%` wykorzystania zasobów).
- **Stan rozwinięty (`hover`):** pełny pasek postępu etapu + słupki produkcji rocznej.
- **Logo firmy:** wyświetlane nad nazwą każdego budynku spółki (pomijane dla pól `*_field`, pastwisk `pasture_*` i budynków publicznych).
- **Swobodne stawianie + droga szutrowa:** na widoku wiejskim główne budynki można stawiać w dowolnym wolnym miejscu, a po postawieniu algorytm BFS (`ruralAutoRoad.ts`) automatycznie doprowadza najkrótszą drogę szutrową (`road_dirt`) do miasta w centrum.

---

## 7. Specyfika Upraw na Każdej z 5 Zakładek (Checklist Zgodności)

Każdy budynek roślinny (`wheat_farm`, `rubber_plantation`, `tobacco_plantation`, `cotton_plantation`, `sugar_beet_farm`, `flax_farm`, `hop_farm`, `orchard`) **MUSI** mieć własne, spójne nazewnictwo, surowce i logikę na wszystkich elementach karty:

1. **Nagłówek (`BuildingModalHeader.tsx` & `FarmSection.tsx`):**
   - Automatyczne nadawanie nazwy z nazwiskiem pierwszego pracownika musi używać właściwego prefiksu uprawy (`Plantacja kauczuku ...`, `Plantacja tytoniu ...`, `Plantacja bawełny ...`, `Plantacja trzciny cukrowej ...`, `Farma zbożowa ...`), nigdy `Farma zbożowa` dla plantacji.
2. **Zakładka 1 — `Podsumowanie` (`productionChecklist.ts`):**
   - Wszystkie plantacje muszą przechodzić przez gałąź rolniczo-plantacyjną (zliczanie `crew`, `agronomist`, `ownedHorses`, areału `2 ha` + `2 ha/pole`), a nie fabryczną (`0` pracowników).
   - Uprawy wieloletnie bez zasiewu (`rubber_plantation`, `sugar_beet_farm`, `orchard`) nie wymagają `1200 kg` ziarna siewnego pszenicy i pokazują własną nazwę uprawy.
3. **Zakładka 2 — `Produkcja` (`FarmCycleSnake.tsx` & `FarmStageCard.tsx` & `ruralPlantPipelines.ts`):**
   - Własny 8-etapowy cykl dopasowany do uprawy, z krokiem `8. Dostawa do skupu` (własny transport konny albo wynajem Miejskiej Firmy Transportowej na karcie sprzedawcy).
   - **Plantacja Kauczuku (`rubber_plantation`):** brak ziarna siewnego i obornika — krok 1 to **Zakup narzędzi** (`Stolarnia` / `Statek`), krok 2 to **Oczyszczanie Pni i Kory** (bez suwaków obornika), a podsumowanie na dole pokazuje **`Zbiór lateksu` / `Narzędzi wystarczy na zbiór z X ha`** zamiast `Wysiew` / `Obsiano`.
4. **Zakładka 3 — `Produkty` (`FarmLivestockProductsTab.tsx`):**
   - `wheat_farm`: 3 zboża (`pszenica`, `zyto`, `jeczmien`) + `Słoma` + zamawiany `Obornik naturalny`.
   - Plantacje (`rubber_plantation`, `tobacco_plantation`, `cotton_plantation`, `sugar_beet_farm`): **wyłącznie 1 właściwy produkt plantacji** (bez 3 zbóż, słomy i rezerwy zasiewowej dla kauczuku/trzciny), a w zamawianych na kauczuku **`🛠️ Narzędzia (noże i kubki)`** zamiast obornika.
5. **Zakładka 4 — `Zakup/Sprzedaż` (`FarmStorageBins.tsx`):**
   - Nagłówek magazynu oraz pole `Uprawa stała` dopasowane do typu plantacji (np. `Magazyn Plantacji i Wędzarnia Kauczuku (1880 r.)` / `🌳 Kauczuk naturalny`).
   - Ukryte panele `Ziarno siewne` dla upraw wieloletnich (`rubber_plantation`, `sugar_beet_farm`) oraz `Obornik Naturalny` dla `rubber_plantation`; w zamian dla kauczuku panel **rocznego kontraktu i zakupu narzędzi** ze Statku Handlowego (`narzedzia` w `TradeShipSection.tsx`) lub Stolarni (narzędzia zużywają się po roku w `useFarmAnnualTick.ts`).
6. **Zakładka 5 — `Finanse – Zestawienie` (`FarmLivestockFinanceTab.tsx`):**
   - Wszystkie plantacje muszą być traktowane jako `isFarm` (uprawy roślinne), nigdy jako `livestock_farm` (brak sekcji `Produkcja (Bydło)` i `Wiek zwierząt w zagrodzie`).

---

## 8. Obrazek 2D Uprawy w Rozwiniętym Dymku nad Farmą

- Każda farma roślinna w rozwiniętym dymku nad miniaturą modala wyświetla dedykowany obrazek 2D danej uprawy (np. `wheat_field_thumb.png`).
- **Standard wymiarów (identyczny z farmą hodowlaną w `livestockOverlayRenderer.ts`):**
  - Plik źródłowy 2D: **`800×600` px** (`4:3`).
  - Miniatura w rozwiniętym dymku na mapie: **`100×60` px** (wysokość rozwiniętego dymku: **`88 px`**).


## 6. Ograniczenie klimatyczne — Uprawy kolonialne (Mumbaj)
- **Kauczuk (`rubber_plantation`, `rubber_field`), trzcina cukrowa (`sugar_beet_farm`, `sugar_cane_field`) oraz bawełna (`cotton_plantation`, `cotton_field`)** są zdefiniowane w `COLONY_ONLY_BUILDINGS` (`mapConfig.ts`).
- Budynki te i ich pola satelickie można stawiać **wyłącznie w otoczeniu wiejskim kolonii (Mumbaj)**; w regionie **Londyn** są zablokowane w `isBuildingAllowedOnMap` oraz ukryte w `BuildToolbar`.
