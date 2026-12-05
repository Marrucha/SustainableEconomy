---
name: sustainable_economy
description: Główny rejestr ustaleń, zasad ekonomii, rozgrywki i promptów użytkownika dla projektu Sustainable Economy. Każdy nowy prompt musi być weryfikowany pod kątem spójności z tym dokumentem.
---

# `sustainable_economy` — Rejestr Ustaleń i Zasad Rozgrywki

> **Zasada nadrzędna (Obowiązkowa):**
> Zawsze porównuj każdy nowy prompt użytkownika z ustaleniami zapisanymi w tym skillu.
> W przypadku jakiejkolwiek niespójności, sprzeczności lub niedopowiedzenia z wcześniejszymi zasadami — **zatrzymaj się i zapytaj lub zamonituj użytkownikowi przed zmianą logiki**.
> Każdy nowy prompt i zatwierdzone ustalenie dopisuj do tego dokumentu.
> **Każdy nowy parametr ekonomiczny, produkcyjny, logistyczny, demograficzny lub podatkowy dodawaj od razu do Panelu Admina (`gameParameters.ts` + `AdminParametersModal.tsx`).**

---

## 1. Gospodarka Wiejska, Uprawy i Powierzchnie

- **Powierzchnie bazowe i pola:**
  - Budynki uprawowe o rozmiarze `8×6` (wiejskie) mają bazowo **5 ha**, a dołączane pola `6×6` też **5 ha**.
  - Plantacje o rozmiarze `4×4` (wiejskie, `2×2` w skali miejskiej) mają bazowo **2 ha**, a dołączane pola `4×4` też **2 ha**.
- **Plantacja Trzciny Cukrowej (`sugar_beet_farm`) i Pole Trzciny (`sugar_cane_field`):**
  - Zamiast buraków cukrowych w grze jest **Plantacja Trzciny Cukrowej** oraz **Pole Trzciny Cukrowej** (`2×2` / wiejskie `4×4`).
- **8-etapowe cykle produkcyjne na farmach roślinnych:**
  - Każdy budynek uprawowy ma własny 8-etapowy cykl dopasowany do specyfiki uprawy (np. sad nie ma zasiewu ani nasion, bawełna ma własny cykl).
  - Krok 8 w cyklu na farmach uprawowych to **`Dostawa do skupu`** (zamiast „Sprzedaż”).
  - **Plantacja Kauczuku (`rubber_plantation`):** brak ziarna siewnego i obornika; krok 1 to **zakup narzędzi** (kontraktem rocznym w **Stolarni** lub na **Statku Handlowym**, zużycie narzędzi po roku), a krok 2 to **Oczyszczanie Pni i Kory**. Produkt `Narzędzia` jest dostępny na Statku Handlowym.
- **Cykl hodowli koni (`HorsePipeline`):**
  - Musi zawierać okienko **`6. Dostawa do skupu`** (`branch_sale`) z przypisywanym **Handlarzem / Kupcem** (`trader`), aby konie na sprzedaż mogły trafić do Skupu.
  - Nowo narodzony koń otrzymuje od razu imię dopasowane do płci (nigdy techniczną etykietę `Źrebię X`).
  - Maksymalna długość życia konia wynosi **20 lat**.

---

## 5. Podatki od Budynków i Pól

- **Podatek stały (pobierany miesięcznie):**
  - Budynek prywatny: **`£ 10` tygodniowo** (`£ 40` / miesiąc).
  - Pole uprawne lub pastwisko: **`£ 5` tygodniowo** (`£ 20` / miesiąc).
  - Budynki publiczne/miejskie (`PUBLIC_OR_INFRA_IDS`) są zwolnione z podatku.
- **Podatek od zysków (`10%` od dodatniego zysku):**
  - Pobierany **miesięcznie** dla przemysłu, handlu i usług.
  - Pobierany **rocznie** (1 stycznia) dla **rolnictwa**.
- **Regulacja w Panelu Admina (`AdminParametersModal`):**
  - Stawki podatków (`taxWeeklyBuildingGbp`, `taxWeeklyFieldGbp`, `taxProfitPercent`, `taxAgricultureProfitPercent`) są edytowalne w zakładce `⚖️ Podatki` w panelu admina.

---

## 2. Skup Surowców Wiejskich (`rural_depot`) i Przepływ Towarów

- **Status budynku:**
  - Skup jest **budynkiem miejskim (publicznym)** — nie jest własnością prywatną gracza i **nie może mieć ikonki firmy gracza** nad budynkiem.
- **Kadra Skupu (mieszka w mieście):**
  - Zatrudniony jest **1 Zarządca (Mieszczanin)** oraz **4 Robotników Skupu**.
  - Pracownicy mają pełne **imiona i nazwiska** i są wliczani do mieszkańców domów w mieście (`residentialResidents.ts`).
  - Na karcie Skupu lista pracowników jest **rozwijanym modalem** nad/pod przyciskiem kadry (nie może chować się pod tytułem okna).
- **Widoczność produktów w Skupie (`RuralDepotModal`):**
  - W Skupie znajdują się **wyłącznie** produkty, które spełniają oba warunki:
    1. Na farmie jest przypisany sprzedawca/kupiec na etapie zbytu/dostawy do skupu,
    2. Ilość produktu na zbyciu jest niezerowa (`> 0`).
  - Tabela nie zawiera zbędnej kolumny „Status dostawy” (skoro produkt jest w Skupie, to już został dostarczony).
  - Tabela Skupu zawiera informację o **Marce** produktu (`0–100`).
  - Skup nalicza sztywną **prowizję +5%**: w tabeli widoczne są dwie kolumny — **`Cena zakupu`** (płacona dostawcy) oraz **`Cena (+5%)`** (dla fabryki/odbiorcy miejskiego).
- **Priorytet wsi i Skup jako brama do miasta:**
  - **Skup jest bramą do miasta.**
  - Na początku każdego miesiąca **w pierwszej kolejności realizowane są kontrakty wiejskie** (wieś zamawia bezpośrednio u producenta i zawsze ma priorytet na ten sam produkt).
  - Dopiero to, co **zostanie sprzedawcom po realizacji kontraktów wiejskich**, trafia do Skupu dla budynków miejskich.
  - Na **kartach kontraktów budynków miejskich** w danej kategorii pojawiają się dokładnie te surowce i dostawcy, którzy są widoczni w Skupie.

---

## 3. Logistyka i Firma Transportowa

- **Firma Transportowa Miejska vs Prywatna:**
  - **Miejska Firma Transportowa** (`transport_company_municipal`) jest obecna w mieście **od początku gry** (budynek publiczny, bez ikonki firmy gracza, ukryty w menu budowy).
  - **Prywatną Firmę Transportową** (`transport_company`) gracz może **wybudować samodzielnie**.
- **Zabudowa startowa przy porcie:**
  - Od początku gry przy porcie stoją **2 budynki slumsów** (`slums_east_end` na `(4,0)` i `(4,2)`).
- **Dostawa własna farmy końmi vs Miejska Firma Transportowa:**
  - Jeżeli farma **ma konie** (`ownedHorses` / konie na fermie), sama dostarcza produkty do Skupu (własny transport konny).
  - Jeżeli farma **nie ma koni**, musi wynająć **Miejską Firmę Transportową** na karcie sprzedawcy (`Dostawa do skupu`), aby jej produkty trafiły do Skupu.
  - **Sprzedawca na farmie jest zawsze wymagany** na etapie `Dostawa do skupu` (sam koń bez sprzedawcy nie zawiezie towaru).
  - **Koniec roku na farmie:** Farma mająca przypisanego sprzedawcę (i transport konny lub wynajętą Miejską Firmę Transportową) na koniec roku dostarcza nadwyżki plonów i słomy ze spichlerza do Skupu, aby magazyn farmy nie ulegał przepełnieniu.

---

## 4. Grafika Izometryczna (`skill_1880`)

- Wszystkie obiekty w `assets_1880` muszą trzymać ścisły rzut `2:1` (`avg_slope ≈ 0.5000`), mieć pełne, nieobcięte narożniki (`min_x >= 15`, `max_x <= 1008` w `1024×1024`), brak białych artefaktów przy płotkach/roślinach oraz weryfikację na `grid_verify_*.png`.
- Referencją rozmiaru dla plantacji i pól `2×2` (wiejskie `4×4`) jest `tobacco_plantation_norm.png` / `sugar_beet_farm_norm.png` (z ludźmi w pełnej skali i jednolitym łanem na polach).


## 9. Regiony Świata i Uprawy Kolonialne (Mumbaj, Indie Brytyjskie)
- Na **Mapie Świata (`WorldMapView`)** poza **Londynem (Wielka Brytania)** znajduje się małe miasto kolonialne **Mumbaj (Indie Brytyjskie)** z własną mapą miasta oraz otoczeniem wiejskim (`activeRegion: 'london' | 'mumbai'`).
- **Zasada klimatyczna (`COLONY_ONLY_BUILDINGS` w `mapConfig.ts`):**
  - Plantacje **kauczuku (`rubber_plantation`, `rubber_field`)**, **trzciny cukrowej (`sugar_beet_farm`, `sugar_cane_field`)** oraz **bawełny (`cotton_plantation`, `cotton_field`)** mogą być budowane **wyłącznie w otoczeniu wiejskim miast kolonialnych (Mumbaj)**.
  - W okolicach Londynu (Wielka Brytania) te uprawy nie są dostępne w menu budowy ani w walidacji `isBuildingAllowedOnMap`.


## 10. Historyczny Standard Cen Bazowych (Wielka Brytania 1880 — prawdziwa skala `1:1`)
- Wszystkie bazowe ceny towarów, surowców, zwierząt, podatków i płac w grze MUSZĄ być ustalane w **prawdziwych, historycznych cenach Wielkiej Brytanii z 1880 r. (`1:1`, w funtach szterlingach £)** — bez sztucznego mnożenia `10×`:
  - **Pszenica:** `£11 / t` *(~44s / kwarter)*, **Żyto:** `£9.50 / t`, **Jęczmień:** `£13 / t`
  - **Słoma (ściółka):** `£2 / t` (`£0.20 / 100 kg`)
  - **Obornik naturalny:** `£0.50 / t` (`£0.05 / 100 kg`) — nawożenie `50%` i `100%` jest lekko opłacalne i podnosi marżę Farmy Zbożowej
  - **Dorosły koń roboczy (Shire):** `£80 / szt.` *(historyczny przedział £40–80+/szt.)*
  - **Płace dzienne (1880):** robotnik rolny / obsługa `£0.15–0.18 / dzień`, kupiec / hodowca `£0.25–0.26 / dzień`, weterynarz / agronom `£0.48–0.55 / dzień`
  - **Podatki stałe:** budynek `£1 / tydz.` (`£4 / msc`), pole / pastwisko `£0.50 / tydz.` (`£2 / msc`), podatek od zysku `10%`, nawadnianie `£0.80 / ha / rok`
  - **Żywienie koni na fermie:** dorosły koń **`1.5 kg/dzień`** ziarna (`horseDailyFeedKg = 1.5`), **źrebaki (`group === 'growth'`) zużywają dokładnie `1/2` paszy dorosłego konia (`0.75 kg/dzień`)**, ściółka **`1.5 kg/dzień`**, produkcja obornika **`28 kg/dzień`** (`~10 t/rok`).
- Zakaz mieszania skal cenowych między budynkami.
