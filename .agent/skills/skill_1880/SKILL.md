---
name: skill_1880
description: Kompletny standard tworzenia, rektyfikacji i wdrażania izometrycznych grafik 1880 (budynków, portu, torów, dróg i obiektów dynamicznych) w projekcie Sustainable Economy.
---

# `skill_1880` — Standard Tworzenia Grafik Izometrycznych (Rok 1880)

Ten dokument definiuje jednolity standard techniczny i artystyczny dla wszystkich grafik 2.5D w grze **Sustainable Economy (rok 1880)**.

---

## 1. Układ izometrii i matematyka siatki (`2:1`)

- **Projekcja izometryczna `2:1`:**
  - Nachylenie obu osi działki wynosi dokładnie **`26.565°`** względem poziomu (`slope = dy / dx = 0.5000`).
  - Współrzędne siatki mapy:
    - `+X` biegnie z **góry-lewa** w **dół-prawo** (w grze oś `X`: górny-prawy bok rombu to `+X` od `Top` do `Right`, dolny-lewy bok to `Left` do `Bottom`).
    - `+Y` biegnie z **góry-prawa** w **dół-lewo**.
- **Układ świata i linii brzegowej (Mapa Miejska):**
  - `x = 0, 1`: **Morze** (`water`), lustro wody obniżone o `waterDrop = tileH * 0.14` względem brzegu.
  - `x = 2`: **Nabrzeże** (`quay`), z pionową kamienną ścianą oporową opadającą do obniżonej wody.
  - `x >= 3`: **Miasto** (`grass`, `road`, działki budowlane).
- **Kotwiczenie i skala w silniku (`isometricRenderer.ts`):**
  - `currentPlotWidth = (sizeX + sizeY) * (tileW / 2)`
  - `scale = currentPlotWidth / baseWidth`
  - `drawX = bottomX - anchorX * scale`, `drawY = bottomY - anchorY * scale`
  - `anchorNormX, anchorNormY` wskazują dokładnie **dolny narożnik `B` krawężnika działki** na spricie `_norm`.
  - Dla działek prostokątnych (`isSquare: false`) przy `rotation === 90` silnik używa `_rot90` (`FLIP_LEFT_RIGHT`) i automatycznie odbija kotwicę: `anchorX = naturalWidth - anchorNormX`.

---

## 2. Zasady architektoniczne (Rok 1880 — Wiktoriańska Brytania)

- **Epoka:** Późnowiktoriańska Brytania **1880 r.** (rewolucja przemysłowa, architektura ceglano-kamienna).
- **Paleta materiałów:**
  - Ściany: ciepła czerwona/ochrowa cegła z jasnymi detalami z piaskowca lub granitu (gzymsy, pilastry, narożniki, obramienia okien i portali).
  - Dachy: ciemnoszary łupek dachowy, lukarny, ceglane kominy z glinianymi nasadami.
  - Nawierzchnie: drobna kostka granitowa i jasny granitowy krawężnik.
  - Ogrodzenia: kute czarne żelazo na ceglanym podmurówku ze słupkami.
- **Standard wysokości kondygnacji (Wzorzec: `trade_school_norm.png`):**
  - Na działce `2×2` przy `baseWidth = 1000 px` wysokość **2 kondygnacji** (od gruntu do gzymsu okapu) wynosi **`~133 px`** (ok. `66 px` / kondygnacja, czyli `~17 px` / kondygnacja w grze przy `tileW = 128`).
  - Wszystkie nowe budynki muszą trzymać tę samą skalę pięter, okien, drzwi i latarni, niezależnie od rozmiaru działki (`1×2`, `2×2`, `2×5`, `3×5`).
- **Złote wzorce stylu (Obraz 2 w promptach):**
  - Duże działki (`2×2`, `2×5`, `3×3`, `3×5`): **`town_hall_norm.png`**
  - Wąskie działki (`1×2`, `2×1`): **`fire_station_norm.png`**, **`brickworks_norm.png`**, **`sugar_refinery_norm.png`** — przy działkach o głębokości 1 kratki (`2×1` / `1×2`) układaj zabudowę i plac **obok siebie** (dwie połowy `1×1`, bez upychania kolejnych obiektów w głąb) i podawaj w prompcie wąskie wzorce `2×1` oraz twardy zakaz wychodzenia poza tylne krawędzie szablonu.
- **Unikalność brył i charakterystyka regionu uprawy (OBOWIĄZKOWE):**
  - Nawet jeśli wzorujemy styl, materiały i skalę na innym budynku (np. `rubber_plantation_norm.png`), **nowy budynek NIE może być identyczną kopią bryły**.
  - Każda plantacja i farma musi mieć **własną, odrębną architekturę oraz detale charakterystyczne dla miejsca i specyfiki uprawy** (np. bawełna: odziarniarnia z drewnianą werandą załadunkową, belką wyciągową na poddaszu, belami i koszami; kauczuk: szopa z suszarnią płatów i beczkami lateksu; tytoń: przewiewna szopa suszarnicza z żaluzjami/szczelinami wentylacyjnymi i innym klimatem/podłożem).

---

## 3. Oświetlenie, cienie i podstawy budynków

- **Kierunek światła:** Stałe światło dzienne padające z **lewej-góry** (wyraźne oświetlenie lewych elewacji i dachów, delikatny cień rzucany na prawo-dół wewnątrz działki).
- **Cienie zewnętrzne (ZAKAZ):** Brak jakichkolwiek cieni rzucanych poza zewnętrzny krawężnik działki na białe tło `#FFFFFF`.
- **Płaskie podstawy:** Budynki i nabrzeża muszą leżeć **płasko w płaszczyźnie gruntu** — tylko niski krawężnik (`2–4 px` grubości). Zakaz generowania wysokich kamiennych postumentów lub cokołów pod parcelą.
- **Woda (ZAKAZ w grafikach statków/portów):** Nigdy nie wolno generować wbudowanego niebieskiego morza ani fal na spricie portu/statku. Kadłub statku musi być ucięty równo po linii wody na czystym tle `#FFFFFF`.

---

## 4. Jakość grafiki, wielkość i rozdzielczość

- **Styl renderingu (OBOWIĄZKOWY FOTOREALIZM):** Fotorealistyczny, pre-renderowany izometryczny **3D PBR** w jakości *Anno 1800* (osadzony w realiach **1880 r.**) — fizyczne, postarzane tekstury materiałów (cegła, piaskowiec, łupek, żeliwo, bruk), mikro-nierówności i głębokie ambient occlusion.
- **Bezwzględny zakaz stylów rysunkowych/ilustracyjnych:** Brak jakichkolwiek czarnych lub ciemnych konturów komiksowych, brak rysunkowych obrysów krawędzi architektonicznych (`NO black ink outlines`, `NO line art`, `NO hand-drawn edges`), brak stylu szkicu, akwareli i cel-shadingu.
- **Rozdzielczość generacji:**
  - Budynki: `1024×1024` (`aspectRatio: "1:1"`), obowiązkowy zapas czystego `#FFFFFF` po bokach (`>= 48 px`) i nad dachami/masztami/iglicami.
  - Kafelki `1×1` (drogi, bruk, tory kolejowe): **`480×256` px** (lub `240×128` px) w dokładnej masce rombu `2:1`, bezszwowe łączenie na końcach (`u = 0` i `u = 1`).
- **Warianty orientacji:** Każdy budynek posiada parę `*_norm.png` (`rotation: 0`) oraz `*_rot90.png` (`rotation: 90`, odbicie lustrzane `FLIP_LEFT_RIGHT`).

---

## 5. Elementy dynamiczne i detale otoczenia

- **Pojazdy i jednostki (wystandaryzowana skala):** Powozy konne, wozy towarowe/strażackie, wagony kopalniane, parowce — zawsze dopasowane skalą do szerokości bram (`1:1` z drzwiami/bramą). Postacie ludzkie muszą mieć **jednolitą, wystandaryzowaną wysokość** we wszystkich budynkach: **`~32–38 px` w renderze `1024×1024`** (co daje `~18–22 px` w grze przy `tileW = 128`, wzorzec: `factory_large_norm.png`). Stosować skromne, naturalne akcenty (np. 2–3 robotników, pojedynczy zaprzęg), bez przeładowywania placów.
- **Tory kolejowe (`1×1`, `tile_railway_*`):** Pas torowiska o szerokości `0.49` kratki przyklejony do krawędzi kratki (`v ∈ [0.46, 0.965]`), z wysokością szyn zgraną z nasypem stacji kolejowej i trawą (`tile_grass`) rysowaną pod spodem.
- **Zieleń i rekwizyty:** Przycięte żywopłoty, pojedyncze drzewa liściaste, latarnie gazowe, ławki, skrzynie, beczki, zwoje lin — wszystko ściśle wewnątrz obrysu działki (`HARD FOOTPRINT LOCK`).

---

## 6. Procedura tworzenia i wdrażania nowego obiektu

1. **Szablon 2D (`template_XxY_floorplan.png`, `1024×1024`):**
   - Czyste tło `#FFFFFF`, romb `X×Y` o dokładnym nachyleniu `slope = 0.5000`, rzut fundamentów brył wewnątrz działki, **BEZ żadnych napisów tekstowych na obrazie**.
2. **Opis po polsku i wybór metody generowania:**
   - Domyślnie **zawsze najpierw używamy bezpłatnego `image-generator`** (bez pytania o wybór metody).
   - O zgodę na użycie płatnego **Gemini API z `.env.local`** pytamy dopiero wtedy, gdy bezpłatny generator jest wyczerpany lub nie radzi sobie z danym zadaniem.
   - Generuj tylko **jeden budynek naraz**.
3. **Wycinanie tła i czyszczenie:**
   - Flood-fill z 4 krawędzi (`RGB >= 235`, `ptp <= 22`).
   - Oczyszczenie zamkniętych białych prześwitów (w płotach kutych, olinowaniu masztów, kratownicach żurawi, między gałęziami drzew, kloszach lamp) — z ochroną jasnych ścian (np. biała sterówka) i białego prania.
   - Dekontaminacja 1px obwódki (`halo`) wzdłuż krawędzi alfa.
4. **Rektyfikacja osiowa (`b = 0`) i kontrola obcięcia:**
   - Sprawdź granice `Bounding X` przed rektyfikacją: narożniki `L` i `R` **nie mogą dotykać ani być obcięte o krawędzie płótna** (`min_x >= 15`, `max_x <= 1008` w `1024×1024`). Jeśli są ucięte — wygeneruj ponownie z większym białym marginesem bocznym na szablonie (min. `96–104 px`).
   - Wyłącznie czyste skalowanie osiowe `X/Y` (`scale_y = 0.5000 / avg_slope`, **zero ścinania poziomego `b ≠ 0`**), aby wszystkie ściany, słupki płotu, kominy i maszty pozostały idealnie pionowe (`90°`).
5. **Weryfikacja na siatce `2:1` i wdrożenie:**
   - Wyrenderuj `grid_verify_*.png` na ciemnym tle z siatką `2:1` i sprawdź wizualnie (`read_file`) — **wszystkie 4 rogi (`T`, `R`, `B`, `L`) oraz wszystkie 4 krawędzie działki muszą leżeć dokładnie na rombie siatki `2:1` (`avg_slope ≈ 0.5000`)**, bez wcięć, ucięć narożników ani białych prześwitów między elementami.
   - Zapisz `*_norm.png` i `*_rot90.png` w `client/public/sprites/assets_1880/`.
   - Zarejestruj w `useIsometricAssets.ts` (podbijając `?v=N`) oraz w odpowiednim katalogu (`urbanCatalog.ts` itd.) i zweryfikuj przez `npm run build` (`tsc -b && vite build`).

---

## 7. Referencyjna skala obiektów ulicznych (tight-cropped sprites)

Wszystkie obiekty uliczne przycięte do krawędzi zawartości (`tight-cropped`, `fill_ratio ≈ 0.99`, bez pustych marginesów) **MUSZĄ** być skalowane względem realnej wysokości pojedynczego dorosłego pieszego zmierzonej na ekranie (nie względem rozmiaru komórki spritesheeta!):

- **1 dorosły pieszy (`~1.75 m`):** `0.12 * tileW` (`~15.5 px` przy `tileW = 128`).
- **Dziecko (`7–9 lat`, `~65%` dorosłego):** stojąca sylwetka `~0.082 * tileW` (`~10.5 px`); cała grupka bawiących się dzieci z obręczą: `drawH = tileW * 0.115` (`~14.7 px`).
- **Pies średniej wielkości (`~0.55–0.60 m`, `~35%` dorosłego):** `drawH = tileW * 0.055` (`~7 px` wysokości).
- **Człowiek na wysokim welocypedzie:** `drawH = tileW * 0.175` (`~22.4 px`).
- **Furmanka z koniem:** `drawW = tileW * 0.42` (na pojedynczej połowie jezdni — brytyjski lewy pas: `y + 0.3` dla osi X, `x + 0.7` dla osi Y).
- **Z-sorting:** Wszystkie elementy uliczne (`kind: 'cart'`) MUSZĄ brać udział w komparatorze względem krawędzi budynków w `isometricRenderer.ts` (tak jak `pedestrian`), aby nigdy nie wchodziły pod budynki stojące za ulicą.
