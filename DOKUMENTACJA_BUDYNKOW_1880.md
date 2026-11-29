# Dokumentacja Projektu: Sustainable Economy (Era Wiktoriańska 1880)

## 1. Mapy Świata i Układ Startowy
Gra rozgrywa się na dwóch naprzemiennych widokach w **prawdziwym rzucie dimetrycznym 2:1** (`dy / dx = 0.5000`, `26.565°`):
- **Mapa Wiejska (Produkcja surowców):** `100 × 100` małych pól (`64 × 32 px`; budynki wiejskie skalowane ×2 na siatce, np. `2×2` zajmuje `4×4` małych pól).
- **Mapa Miejska (Przemysł, handel, edukacja, mieszkalnictwo):** Bazowo `27 × 24` pola (`128 × 64 px`) z automatycznym powiększaniem terenu.

### Bazowy Układ Startowy Miasta (`initialWorld.ts`)
Każda nowa mapa miejska startuje z pojedynczymi, 1-polowymi drogami (bez dwupasmówek), infrastrukturą publiczną i bez młyna na starcie:
- **Ratusz (`town_hall`, 3×3):** Budynek miejski stykający się z drogą.
- **Targowisko Miejskie (`marketplace`, 3×3):** Zawsze przylega **prawym bokiem bezpośrednio do Ratusza** oraz styka się z drogą.
- **Szkoła Branżowa (`trade_school`, 2×2)** i **Wiktoriański Uniwersytet (`university`, 3×3):** Budynki edukacyjne stykające się z drogą.
- **Park Miejski (`oak`, 2×2):** Teren zielony przy drodze miejskiej.
- **Elektrociepłownia Węglowa (`coal_plant`, 1×2):** Przylega do drogi miejskiej.
- **Budynki mieszkalne (po 1 sztuce na start):**
  - 1 × Willa Elity (`tenement_elite`, 2×2) – zamieszkiwana na start przez burmistrza.
  - 1 × Kamienica Mieszczańska (`tenement_middle`, 1×2).
  - 1 × Kamienica Robotnicza (`tenement_workers`, 1×2).

---

## 2. Katalog Budynków 1880

### A. Budynki Miejskie, Usługowe, Handlowe, Infrastruktura i Rozrywka (`urbanCatalog.ts`)
| Nazwa budynku | `typeId` | Rozmiar | Koszt (£) | Sprite (`assets_1880`) | Rola w grze |
| :--- | :--- | :---: | :---: | :--- | :--- |
| **Wiktoriański Ratusz Miejski** | `town_hall` | 3×3 | 15 000 *(start)* | `town_hall` | Zarządzanie miastem, podgląd populacji, mieszkań, graczy i automatycznej rozbudowy |
| **Targowisko Miejskie (8 Stoisk)** | `marketplace` | 3×3 | 6 800 *(start)* | `marketplace` | 8 stoisk targowych do wynajęcia w rocznej licytacji |
| **Statek Handlowy** | `trade_ship` | 2×5 | 0 | `trade_ship` | Portowy handel morski i import/eksport towarów |
| **Szkoła Branżowa i Techniczna** | `trade_school` | 2×2 | 4 200 *(start)* | `trade_school` | Roczne kursy podnoszące wydajność pracowników (+10% / kurs) |
| **Wiktoriański Uniwersytet** | `university` | 3×3 | 11 000 *(start)* | `university` | Kształcenie kadr zarządzających i badania |
| **Firma Transportowa (Prywatna)** | `transport_company` | 2×2 | 3 200 | `transport_company` | Prywatny przewoźnik wymagany do dostaw surowców i towarów |
| **Stacja Kolejowa** | `railway_station` | 2×4 | 9 500 | `railway_station` | Transport kolejowy między miastami i ze wsi do miasta |
| **Sklep Mięsny (Rzeźnik)** | `meat_shop` | 1×1 | 1 100 | `meat_shop` | Detaliczna sprzedaż mięsa i wyrobów mięsnych |
| **Sklep Spożywczy** | `grocery_shop` | 1×1 | 1 050 | `grocery_shop` | Detaliczna sprzedaż artykułów spożywczych |
| **Sklep Odzieżowy i Krawiecki** | `clothing_shop` | 2×1 | 2 200 | `clothing_shop` | Detaliczna sprzedaż odzieży i obuwia |
| **Skład Budowlany** | `building_depot` | 2×1 | 2 400 | `building_depot` | Sprzedaż materiałów budowlanych i wyposażenia |
| **Policja** | `police_station` | 1×2 | 1 800 | `police_station` | Bezpieczeństwo publiczne w mieście |
| **Straż Pożarna** | `fire_station` | 1×2 | 2 000 | `fire_station` | Ochrona przeciwpożarowa dzielnic miejskich |
| **Sąd Miejski** | `courthouse` | 1×2 | 2 800 | `courthouse` | Sądownictwo i porządek prawny |
| **Szpital Miejski** | `city_hospital` | 2×2 | 5 400 | `city_hospital` | Opieka zdrowotna dla mieszkańców |
| **Łaźnia i Pralnia** | `public_baths` | 1×2 | 1 600 | `public_baths` | Higiena publiczna w mieście |
| **Stacja Pomp** | `pumping_station` | 2×2 | 3 200 | `pumping_station` | Zaopatrzenie miasta w wodę |
| **Biblioteka Publiczna** | `public_library` | 1×2 | 2 200 | `public_library` | Edukacja i dostęp do wiedzy |
| **Katedra** | `cathedral` | 3×5 | 12 000 | `cathedral` | Główna świątynia i prestiż miasta |
| **Plebania i Klasztor** | `rectory_monastery` | 2×2 | 4 800 | `rectory_monastery` | Zaplecze parafialne i klasztorne |
| **Teatr Miejski** | `city_theatre` | 3×2 | 4 800 | `city_theatre` | Rozrywka i kultura wysoka |
| **Park z Dębem** | `oak` | 1×1 | 1 500 | `oak` | Miejski park z okazałym dębem |
| **Park z Fontanną** | `park_fountain` | 1×1 | 1 650 | `park_fountain` | Skwer miejski z fontanną |
| **Park z Altaną** | `park_gazebo` | 1×1 | 1 750 | `park_gazebo` | Ogród miejski z drewnianą altaną |
| **Park z Alejkami** | `park_lawn` | 1×1 | 1 200 | `park_lawn` | Trawnik i alejki spacerowe |
| **Pomnik Nelsona** | `park_nelson` | 1×1 | 2 800 | `park_nelson` | Kolumna i skwer reprezentacyjny |
| **Wiktoriańskie Średnie Miasto** | `city_miniature` | 6×6 | 12 000 | `city_miniature` | Miniatura miasta na mapie świata |
| **Bruk Miejski (z krawężnikiem)** | `road_curb` | 1×1 | 50 | `tile_road` | Droga miejska z krawężnikiem |
| **Bruk Granitowy (bez krawężnika)** | `road_seamless` | 1×1 | 50 | `tile_road_cobble_seamless` | Plac / nawierzchnia brukowa |
| **Wiejska Droga Ziemna** | `road_dirt` | 1×1 | 15 | `tile_road_dirt` | Droga gruntowa na mapie wiejskiej |
| **Tor Kolejowy** | `railway_track` | 1×1 | 120 | `tile_railway` | Infrastruktura szynowa (miasto i wieś) |

### B. Budynki Wiejskie — Rolnictwo, Hodowla i Wydobycie (`ruralCatalog.ts`)
| Nazwa budynku | `typeId` | Rozmiar | Koszt (£) | Sprite (`assets_1880`) | Główne surowce / rola |
| :--- | :--- | :---: | :---: | :--- | :--- |
| **Farma Zbożowa** | `wheat_farm` | 3×4 | 2 800 | `wheat_farm` | Zaplecze upraw zbożowych |
| **Pole Zboża** | `wheat_field` | 3×3 | 900 | `wheat_field` | Zboże (pszenica, żyto, owies, jęczmień) |
| **Sad Owocowy** | `orchard` | 2×2 | 1 800 | `orchard` | Owoce, cydr |
| **Plantacja Lnu** | `flax_farm` | 2×2 | 2 000 | `flax_farm` | Zaplecze upraw lnu |
| **Pole Lnu** | `flax_field` | 2×2 | 800 | `flax_field` | Włókno lnu, siemię lniane |
| **Farma Chmielu** | `hop_farm` | 2×2 | 2 200 | `hop_farm` | Zaplecze upraw chmielu |
| **Chmielnik** | `hop_field` | 2×2 | 900 | `hop_field` | Chmiel browarny |
| **Plantacja Kauczuku** | `rubber_plantation` | 3×4 | 3 100 | `rubber_plantation` | Zaplecze plantacji kauczuku |
| **Pole Kauczuku** | `rubber_field` | 3×3 | 1 100 | `rubber_field` | Kauczuk surowy (lateks) |
| **Plantacja Buraków Cukrowych** | `sugar_beet_farm` | 2×2 | 2 400 | `sugar_beet_farm` | Buraki cukrowe |
| **Plantacja Tytoniu** | `tobacco_plantation` | 2×2 | 2 400 | `tobacco_plantation` | Zaplecze plantacji tytoniu |
| **Pole Tytoniu** | `tobacco_field` | 2×2 | 2 200 | `tobacco_field` | Liście tytoniu |
| **Plantacja Bawełny** | `cotton_plantation` | 3×4 | 2 600 | `cotton_plantation` | Zaplecze plantacji bawełny |
| **Pole Bawełny** | `cotton_field` | 3×3 | 1 000 | `cotton_field` | Bawełna surowa |
| **Farma Hodowlana** | `livestock_farm` | 3×4 | 2 400 | `livestock_farm` | Zaplecze hodowli zwierząt |
| **Pastwisko Bydła** | `pasture_cattle` | 2×2 | 1 200 | `pasture_cattle` | Mleko, żywiec wołowy |
| **Pastwisko Owiec** | `pasture_sheep` | 2×2 | 1 100 | `pasture_sheep` | Wełna owcza, żywiec |
| **Pastwisko Koni** | `pasture_horses` | 2×2 | 1 300 | `pasture_horses` | Konie pociągowe |
| **Kopalnia** | `mine_shaft` | 4×4 | 5 000 | `mine_shaft_rectified` | Węgiel, ruda żelaza/miedzi, minerały, siarka |
| **Kopalnia Gliny** | `clay_pit` | 2×2 | 2 800 | `clay_pit` | Glina ceramiczna |
| **Kamieniołom** | `stone_quarry` | 2×2 | 3 000 | `stone_quarry` | Kamień budowlany, bloki granitowe |
| **Kopalnia Złota** | `gold_mine` | 2×2 | 4 200 | `gold_mine` | Złoto (kopalnia odkrywkowa i płukanie na korytach) |
| **Kopalnia Soli** | `salt_mine` | 2×2 | 3 200 | `salt_mine` | Sól kamienna (halit) i warzelnia solanki |
| **Piaskarnia** | `sand_pit` | 2×2 | 2 600 | `sand_pit` | Piasek kwarcowy |
| **Wyręb Drewna** | `woodcutter` | 2×4 | 2 200 | `woodcutter_8x4` | Drewno / dłużyca |

### C. Przemysł Miejski — Fabryki, Huty i Przetwórstwo (`industryCatalog.ts`)
| Nazwa budynku | `typeId` | Rozmiar | Koszt (£) | Sprite (`assets_1880`) | Główne produkty i wymagane surowce |
| :--- | :--- | :---: | :---: | :--- | :--- |
| **Młyn Parowy** | `mill` | 1×2 | 3 500 | `mill` | Mąka, płatki, otręby (ze zboża) |
| **Elektrociepłownia Węglowa** | `coal_plant` | 1×2 | 6 200 | `coal_plant` | Energia i para dla miasta (z węgla) |
| **Piekarnia Rzemieślnicza** | `bakery` | 1×1 | 850 | `bakery` | Chleb, bułki, ciasta (z mąki) |
| **Kuźnia i Ślusarnia** | `blacksmith` | 1×1 | 950 | `blacksmith` | Wyroby kowalskie, okucia, narzędzia |
| **Tartak Parowy** | `sawmill` | 1×2 | 2 800 | `sawmill` | Tarcica, deski (z drewna) |
| **Przędzalnia Parowa** | `spinning_mill` | 1×2 | 3 200 | `spinning_mill` | **Materiał Lniany** (len), **Materiał Wełniany** (wełna) |
| **Szwalnia i Manufaktura Odzieżowa** | `sewing_factory` | 1×2 | 2 600 | `sewing_factory` | **Bielizna**, **Koszule**, **Fraki**, **Gorsety** |
| **Browar Parowy** | `brewery` | 2×1 | 3 800 | `brewery` | Piwo, słód (z chmielu i zboża) |
| **Garbarnia Parowa** | `tannery` | 2×1 | 3 400 | `tannery` | Skóra garbowana (ze skór surowych) |
| **Manufaktura Szewska i Obuwnicza** | `shoemaker` | 1×1 | 1 600 | `shoemaker` | Buty skórzane (ze skóry) |
| **Mleczarnia Miejska** | `dairy` | 2×1 | 3 100 | `dairy` | Masło, ser, śmietana (z mleka) |
| **Rzeźnia Miejska** | `slaughterhouse` | 2×1 | 3 600 | `slaughterhouse` | Mięso surowe, skóry surowe, **Tłuszcz Zwierzęcy** |
| **Masarnia i Wędliniarnia** | `butcher` | 1×1 | 1 800 | `butcher` | Wędliny, kiełbasy |
| **Fabryka Mebli i Stolarnia Parowa** | `furniture_factory` | 2×1 | 3 500 | `furniture_factory` | Meble drewniane (z tarcicy) |
| **Huta** | `huta` | 2×2 | 6 800 | `huta` | **Stal**, **Żeliwo**, **Złoto**, **Miedź**, **Szkło** (węgiel + ruda) |
| **Cementownia** | `cement_plant` | 2×1 | 4 200 | `cement_plant` | Cement (z **minerałów** i **gliny**) |
| **Cegielnia** | `brickworks` | 2×1 | 3 400 | `brickworks` | Cegła, dachówka (z gliny i węgla) |
| **Cukrownia** | `sugar_refinery` | 2×1 | 4 400 | `sugar_refinery` | Cukier kryształ, kostki cukru, melasa (z buraków cukrowych i węgla) |
| **Jubiler** | `jeweler` | 1×1 | 4 600 | `jeweler` | Pierścionki, Obrączki, Naszyjniki (złoto + minerały) |
| **Zegarmistrz** | `watchmaker` | 1×1 | 3 800 | `watchmaker` | Zegarki (stal + szkło), Zegarki Luksusowe (złoto + stal + szkło) |
| **Walcownia** | `rolling_mill` | 2×1 | 5 600 | `rolling_mill_objects` | Blachy, szyny, profile stalowe |
| **Wydawca Gazet** | `newspaper_publisher` | 2×1 | 3 200 | `newspaper_publisher` | Gazety i druki miejskie |
| **Fabryka Mała** | `factory` | 2×1 | 5 200 | `factory` | Wyroby przemysłowe, chemia, dobra konsumpcyjne |
| **Fabryka Średnia** | `factory_medium` | 2×2 | 8 400 | `factory_medium` | Rozbudowana produkcja przemysłowa |
| **Fabryka Duża** | `factory_large` | 2×3 | 12 500 | `factory_large` | Wielkoskalowa produkcja przemysłowa |

### D. Mieszkalnictwo i Automatyczny Rozwój Miasta (`urbanCatalog.ts`)
| Budynek mieszkalny | `typeId` | Rozmiar | Koszt (£) | Pojemność | Kto mieszka |
| :--- | :--- | :---: | :---: | :---: | :--- |
| **Kamienica Robotnicza (Klasa R)** | `tenement_workers` | 1×2 | 1 200 | **20 rodzin** | Robotnicy, sprzedawcy, zaopatrzeniowcy, magazynierzy |
| **Slumsy East End 1880** | `slums_east_end` | 2×2 | 800 | Budynek publiczny | Dzielnica robotnicza najniższego standardu |
| **Kamienica Mieszczańska (Klasa M)** | `tenement_middle` | 1×2 | 2 600 | **5 rodzin** | Zarządcy |
| **Willa Arystokracji (Klasa E)** | `tenement_elite` | 2×2 | 5 500 | **1 rodzina** | 1 willa na każdego gracza w mieście + startowo burmistrz |

**Zasady automatycznej rozbudowy (`cityAutoGrowth.ts`, `useCityHousingGrowth.ts`, `useWorldMaps.ts`):**
- Gdy liczba zatrudnionych robotników/sprzedawców/zaopatrzeniowców przekroczy pojemność bloków robotniczych (20 rodzin / blok), miasto **automatycznie buduje nową Kamienicę Robotniczą** przy drodze.
- Gdy liczba zatrudnionych zarządców przekroczy pojemność kamienic mieszczańskich (5 rodzin / kamienica), miasto **automatycznie buduje nową Kamienicę Mieszczańską** przy drodze.
- Gdy w mieście pojawi się nowy gracz, miasto **automatycznie buduje dla niego nową Willę Elity**.
- **Powiększanie mapy przy < 3×3 miejsca:** Gdy na mapie miasta zostaje mniej wolnego miejsca przy drodze niż `3×3`, teren miasta automatycznie powiększa się w dół (`gridSizeY`) o nowy pas z pojedynczą drogą (bez tworzenia dwupasmówek), aby zawsze zmieścił się co najmniej budynek `3×3`.

---

## 3. Zatrudnienie, Dostępność Produktów i Targowisko

### A. Domyślny stan i dostępność towarów
- **Każdy nowo wybudowany budynek jest w 100% nieobsadzony.**
- **Warunek dostępności produktu na rynku (`getProducerMarketAvailability`):** Aby produkt był widoczny u zaopatrzeniowca, fabryka, gospodarstwo lub kopalnia muszą mieć **zatrudnionego sprzedawcę** oraz **zapas towaru na magazynie** (`> 0`). Wybór produktu zawsze pokazuje nazwę firmy/farmy, gracza, lokalizację oraz stan magazynu.

### B. Kolejka Produkcyjna Fabryk i Sklepów
Budynki przemysłowe działają w układzie 4-etapowej linii (`IndustryPipelineCard.tsx`):
1. **Zaopatrzeniowcy (Kupcy):** Zamawiają surowce od dostępnych producentów (wymagają wynajęcia **Firmy Transportowej**).
2. **Magazynierzy:** Wymagany **1 magazynier na każdych 10 robotników**.
3. **Robotnicy Produkcyjni (max 10 na 1 pole budynku):**
   - Bazowa wydajność: **1000 jednostek / miesiąc / pracownika** (`+1% / rok stażu`, `+10% za 1-roczny kurs w Szkole Branżowej`).
   - **Zarządca:** Wymagany przy łącznej załodze `> 5` osób (**1 zarządca na 10 pracowników**).
   - **Kara za brak delegacji zadań (< 10 osób):** `liczba_pracowników × liczba_ról × 10%`.
4. **Sprzedawcy:** Nie generują paska postępu ani sprzedaży, dopóki nie mają zakontraktowanej pojemności / nabywców.

### C. Kontrakty Dostaw i Targowisko Miejskie
- **Kontrakty (`industryContracts.ts`):** `PAY AS YOU GO`, `3 lata (-10%)`, `5 lat (-15%)`, `10 lat (-20%)` (kara za zerwanie: **20% pozostałej wartości kontraktu**).
- **Targowisko (`MarketplaceSection.tsx`, `MarketStallDetailPanel.tsx`):** 8 stoisk w rocznej licytacji (do 4 jednocześnie); 1 zaopatrzeniowiec obsługuje do 4 stoisk i ma 4 sloty zamówień z realnych ofert graczy; do 4 sprzedawców na stoisko wybiera po 1 produkcie zabezpieczonym przez zaopatrzeniowca.

---

## 4. Logistyka Transportu w Roku 1880 (`transportLogistics.ts`)
Każdy zaopatrzeniowiec / kupiec musi wynająć prywatną **Firmę Transportową** (`transport_company`):
- **Wewnątrz tego samego miasta:** wyłącznie **Konie (wozy konne)**.
- **Ze wsi do miasta:** **Konie** lub **Kolej**.
- **Z innego miasta na tym samym kontynencie:** **Kolej**.
- **Z innego miasta na innym kontynencie:** **Statek**.
