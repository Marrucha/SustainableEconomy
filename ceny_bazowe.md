# Ceny Bazowe — Sustainable Economy (Wielka Brytania, 1880 r., skala 1:1)

Dokument stanowi referencyjną tabelę historycznych cen bazowych (`1:1` w funtach szterlingach **£** z 1880 r.), płac, podatków oraz norm zużycia wdrożonych w grze i zweryfikowanych 10-letnią symulacją Bota.

---

## 1. Zboża, Słoma i Obornik (Farma Zbożowa ↔ Ferma Koni ↔ Skup)

| Towar | Jednostka | Cena bazowa (Skup) | Cena w kontrakcie bezpośrednim | Uwagi / źródło w kodzie |
| :--- | :--- | ---: | ---: | :--- |
| **Pszenica Złocista** | `1 tona` (`1 000 kg`) | **£11.00** | **£10.00** *(£1.00 / 100 kg)* | `farmGridTypes.ts`, `livestockMonthlySupply.ts` *(1880: ~44s / kwarter)* |
| **Żyto Ozime** | `1 tona` | **£9.50** | — | `farmGridTypes.ts` |
| **Jęczmień Browarny** | `1 tona` | **£13.00** | — | `farmGridTypes.ts` |
| **Słoma (Ściółka)** | `1 tona` | **£2.00** | **£2.00** *(£0.20 / 100 kg)* | `ruralDepotGoods.ts`, `livestockMonthlySupply.ts` *(import ze statku: £2.20/t)* |
| **Obornik naturalny** | `1 tona` (`10 × 100 kg`) | **£0.50** *(£0.05 / 100 kg)* | **£0.50** *(£0.05 / 100 kg)* | `livestockTypes.ts`, `ruralDepotGoods.ts` *(1880: 5–10s/t z transportem)* |

- **Prowizja Skupu Surowców Wiejskich (`rural_depot`):** `+5%` od ceny bazowej.
- **Narzucona marża importu ze Statku Handlowego:** `+10%` (interwencyjny zakup z brakiem zapasu dodatkowo `+10%`).
- **Rabaty kontraktów terminowych (`industryContracts.ts`):** Bez kontraktu `0%`, 3-letni `-10%`, 5-letni `-15%`, 10-letni `-20%`.

---

## 2. Zwierzęta Hodowlane i Konie Robocze

| Zwierzę | Cena bazowa (Skup / Ferma) | Cena ze Statku | Uwagi / źródło w kodzie |
| :--- | ---: | ---: | :--- |
| **Dorosły koń roboczy (Shire, 3+ lata)** | **£80 / szt.** | **£85–95 / szt.** | `ruralDepotGoods.ts`, `HorsePipeline.tsx`, `LivestockAnimalPurchaseCard.tsx` |
| **Krowa mleczna / Buhaj** | **£38 / £55** | **£45 / £65** | `LivestockAnimalPurchaseCard.tsx` |
| **Owca / Baran** | **£10 / £18** | **£12 / £22** | `LivestockAnimalPurchaseCard.tsx` |
| **Kura / Kogut** | **£2 / £4** | **£3 / £5** | `LivestockAnimalPurchaseCard.tsx` |

### Normy żywienia i produkcji Fermy Koni (`useLivestockWorldTick.ts`, `gameParameters.ts`)
- **Pasza (ziarno) — dorosły koń:** **`1.5 kg / dzień`** (`horseDailyFeedKg = 1.5`, dokarmianie przy wypasie pastwiskowym).
- **Pasza (ziarno) — źrebak (`group === 'growth'`):** **`0.75 kg / dzień`** (**dokładnie `1/2` paszy dorosłego konia**).
- **Ściółka (słoma):** **`1.5 kg / dzień`** na konia.
- **Produkcja obornika:** **`28 kg / dzień`** na dorosłego konia (`~10 t / rok`, wg *Board of Agriculture 1880*).

---

## 3. Płace Dzienne Kadry (Anglia 1880, 1:1)

| Zawód | Budynek | Stawka dzienna | Koszt roczny (`360 dni`) | Źródło w kodzie |
| :--- | :--- | ---: | ---: | :--- |
| **Rolnik Polowy** | Farma Zbożowa | **£0.15 / d** | £54.00 | `farmGridTypes.ts` |
| **Kupiec / Sprzedawca** | Farma Zbożowa | **£0.25 / d** | £90.00 | `farmGridTypes.ts` |
| **Agronom (`+20%` plonu)** | Farma Zbożowa | **£0.55 / d** | £198.00 | `farmGridTypes.ts` |
| **Obsługa Fermy** | Ferma Hodowlana | **£0.18 / d** | £64.80 | `livestockTypes.ts` |
| **Kupiec / Handlarz** | Ferma Hodowlana | **£0.25 / d** | £90.00 | `livestockTypes.ts` |
| **Hodowca** | Ferma Hodowlana | **£0.26 / d** | £93.60 | `livestockTypes.ts` |
| **Lekarz Weterynarii** | Ferma Hodowlana | **£0.48 / d** | £172.80 | `livestockTypes.ts` |
| **Agronom Zwierzęcy** | Ferma Hodowlana | **£0.52 / d** | £187.20 | `livestockTypes.ts` |

---

## 4. Podatki i Koszty Agrotechniczne (`gameParameters.ts`, `useBuildingTaxTick.ts`)

| Pozycja | Stawka | Częstotliwość |
| :--- | ---: | :--- |
| **Podatek stały od budynku prywatnego** | **£1.00 / tydz.** (`£4 / msc`, `£48 / rok`) | Miesięcznie |
| **Podatek stały od pola / pastwiska** | **£0.50 / tydz.** (`£2 / msc`, `£24 / rok`) | Miesięcznie |
| **Podatek od zysku (rolnictwo)** | **10%** od dodatniego zysku | Rocznie (1 stycznia) |
| **Nawadnianie pól** | **£0.80 / ha / rok** | Rocznie |
| **Zabieg nawożenia (`50%` / `100%`)** | **£0.70 / £1.40** *(+ koszt obornika)* | Rocznie |
| **Ziarno siewne z rynku (awaryjnie)** | **£2.20** | Rocznie |

---

## 5. Zweryfikowane Marże (Symulacja Bota — 10 lat, 200 przebiegów)

- **Farma Pszenicy `5 ha` (baza, bez agronoma):** `-22.7%` (S1) → **`-0.4%` (S6)** *(motywacja do rozbudowy o pola)*.
- **Farma Pszenicy `10 ha` (1 pole, bez agronoma):** `12.4%` (S1) → **`24.7%` (S6, zysk +£1 143)**.
- **Farma Pszenicy `20 ha` (3 pola):**
  - bez agronoma: `30.7%` (S1) → **`38.5%` (S4)** / **`37.4%` (S6, zysk +£3 521)**,
  - z agronomem: `17.9%` (S1) → **`28.0%` (S4)** / **`27.7%` (S6, zysk +£3 010, plon 778 t)**.
- **Ferma Koni (`3 pastwiska`, start `30%` = 24 szt., pełna kadra):** marża **`~13–15%`** po 10 latach.
