import type { BuildingState } from '../types';
import { getProducerMarketAvailability, type WorldSupplierBuilding } from './industrySupplyConfig';
import { BASE_UNIT_MARKET_PRICE } from './industryContracts';

export interface MarketGoodOption {
  id: string;
  label: string;
  icon: string;
  producerTypeIds: string[];
  defaultPrice: number;
}

export const ALL_MARKET_GOODS: MarketGoodOption[] = [
  { id: 'zboze', label: 'Zboże (Pszenica/Żyto)', icon: '🌾', producerTypeIds: ['wheat_farm'], defaultPrice: 1.1 },
  { id: 'owoce', label: 'Owoce i Cydr', icon: '🍎', producerTypeIds: ['orchard'], defaultPrice: 1.4 },
  { id: 'len', label: 'Len i Siemię Lniane', icon: '🌿', producerTypeIds: ['flax_farm'], defaultPrice: 1.3 },
  { id: 'chmiel', label: 'Chmiel Browarny', icon: '🍺', producerTypeIds: ['hop_farm'], defaultPrice: 1.6 },
  { id: 'mleko', label: 'Świeże Mleko', icon: '🥛', producerTypeIds: ['livestock_farm', 'pasture_cattle', 'dairy'], defaultPrice: 1.2 },
  { id: 'welna', label: 'Wełna Owcza', icon: '🐑', producerTypeIds: ['livestock_farm', 'pasture_sheep'], defaultPrice: 1.5 },
  { id: 'konie', label: 'Konie', icon: '🐎', producerTypeIds: ['horse_ranch', 'livestock_farm'], defaultPrice: 180.0 },
  { id: 'drewno', label: 'Drewno i Dłużyca', icon: '🪵', producerTypeIds: ['woodcutter'], defaultPrice: 1.8 },
  { id: 'wegiel_ruda', label: 'Węgiel, Ruda i Siarka', icon: '⛏️', producerTypeIds: ['mine_shaft'], defaultPrice: 2.4 },
  { id: 'maka', label: 'Mąka i Kasza', icon: '🥖', producerTypeIds: ['mill'], defaultPrice: 1.5 },
  { id: 'chleb_pszenny', label: 'Chleb Pszenny', icon: '🥖', producerTypeIds: ['bakery'], defaultPrice: 1.7 },
  { id: 'chleb_zytni', label: 'Chleb Żytni na Zakwasie', icon: '🍞', producerTypeIds: ['bakery'], defaultPrice: 1.55 },
  { id: 'wypieki_cukiernicze', label: 'Rogaliki', icon: '🥐', producerTypeIds: ['bakery'], defaultPrice: 2.4 },
  { id: 'suchary', label: 'Bułka Tarta', icon: '🥣', producerTypeIds: ['bakery'], defaultPrice: 0.65 },
  { id: 'tarcica', label: 'Tarcica i Deski', icon: '🪚', producerTypeIds: ['sawmill'], defaultPrice: 3.2 },
  { id: 'material_lniany', label: 'Materiał Lniany', icon: '🧶', producerTypeIds: ['spinning_mill'], defaultPrice: 4.5 },
  { id: 'material_welniany', label: 'Materiał Wełniany', icon: '🧵', producerTypeIds: ['spinning_mill'], defaultPrice: 6.0 },
  { id: 'bielizna', label: 'Bielizna', icon: '🩲', producerTypeIds: ['sewing_factory'], defaultPrice: 4.5 },
  { id: 'gorsety', label: 'Gorsety', icon: '👗', producerTypeIds: ['sewing_factory'], defaultPrice: 22.0 },
  { id: 'koszule', label: 'Koszule', icon: '👔', producerTypeIds: ['sewing_factory'], defaultPrice: 8.5 },
  { id: 'fraki', label: 'Fraki', icon: '🤵', producerTypeIds: ['sewing_factory'], defaultPrice: 48.0 },
  { id: 'piwo', label: 'Piwo (Ale & Stout)', icon: '🍻', producerTypeIds: ['brewery'], defaultPrice: 2.2 },
  { id: 'skora', label: 'Skóra Wyprawiona', icon: '🐄', producerTypeIds: ['tannery'], defaultPrice: 7.5 },
  { id: 'obuwie', label: 'Buty Skórzane', icon: '👞', producerTypeIds: ['shoemaker'], defaultPrice: 14.0 },
  { id: 'torba', label: 'Torba Skórzana', icon: '👜', producerTypeIds: ['shoemaker'], defaultPrice: 18.0 },
  { id: 'kozuch', label: 'Kożuch', icon: '🧥', producerTypeIds: ['shoemaker'], defaultPrice: 38.0 },
  { id: 'nabial', label: 'Masło i Sery', icon: '🧀', producerTypeIds: ['dairy'], defaultPrice: 2.1 },
  { id: 'mieso_tusze', label: 'Mięso, Tusze i Tłuszcz Zwierzęcy', icon: '🥩', producerTypeIds: ['slaughterhouse'], defaultPrice: 2.8 },
  { id: 'wedliny', label: 'Wędliny i Kiełbasy', icon: '🥓', producerTypeIds: ['butcher'], defaultPrice: 3.4 },
  { id: 'krzesla', label: 'Krzesła', icon: '🪑', producerTypeIds: ['furniture_factory'], defaultPrice: 18.0 },
  { id: 'kanapy', label: 'Kanapy', icon: '🛋️', producerTypeIds: ['furniture_factory'], defaultPrice: 75.0 },
  { id: 'stoly', label: 'Stoły', icon: '🪵', producerTypeIds: ['furniture_factory'], defaultPrice: 36.0 },
  { id: 'zegar_z_kukulka', label: 'Zegar z Kukułką', icon: '🕰️', producerTypeIds: ['furniture_factory'], defaultPrice: 55.0 },
  { id: 'narzedzia', label: 'Narzędzia (noże i kubki)', icon: '🛠️', producerTypeIds: ['furniture_factory', 'blacksmith'], defaultPrice: 12.0 },
  { id: 'blacha', label: 'Blacha', icon: '🪙', producerTypeIds: ['rolling_mill'], defaultPrice: 6.5 },
  { id: 'blacha_ocynkowana', label: 'Blacha Ocynkowana', icon: '🛡️', producerTypeIds: ['rolling_mill'], defaultPrice: 8.0 },
  { id: 'prety_zbrojeniowe', label: 'Pręty Zbrojeniowe', icon: '📏', producerTypeIds: ['rolling_mill'], defaultPrice: 7.2 },
  { id: 'drut', label: 'Drut', icon: '〰️', producerTypeIds: ['rolling_mill'], defaultPrice: 5.5 },
  { id: 'papier', label: 'Papier', icon: '📄', producerTypeIds: ['factory', 'sawmill'], defaultPrice: 2.6 },
  { id: 'tusz', label: 'Tusz / Atrament', icon: '🖋️', producerTypeIds: ['factory'], defaultPrice: 4.0 },
  { id: 'gazety', label: 'Gazety', icon: '📰', producerTypeIds: ['newspaper_publisher'], defaultPrice: 1.4 },
  { id: 'plakaty_reklamowe', label: 'Plakaty Reklamowe', icon: '🪧', producerTypeIds: ['newspaper_publisher'], defaultPrice: 5.5 },
  { id: 'stal', label: 'Stal', icon: '🔩', producerTypeIds: ['huta'], defaultPrice: 7.5 },
  { id: 'zeliwo', label: 'Żeliwo', icon: '⚙️', producerTypeIds: ['huta'], defaultPrice: 5.5 },
  { id: 'zloto', label: 'Złoto', icon: '🪙', producerTypeIds: ['huta'], defaultPrice: 250.0 },
  { id: 'miedz', label: 'Miedź', icon: '🟠', producerTypeIds: ['huta'], defaultPrice: 9.0 },
  { id: 'szklo', label: 'Szkło', icon: '🪟', producerTypeIds: ['huta'], defaultPrice: 4.8 },
  { id: 'cement', label: 'Cement', icon: '🏗️', producerTypeIds: ['cement_plant'], defaultPrice: 3.4 },
  { id: 'cegla', label: 'Cegła', icon: '🧱', producerTypeIds: ['brickworks'], defaultPrice: 2.6 },
  { id: 'kauczuk', label: 'Kauczuk Surowy', icon: '🌳', producerTypeIds: ['rubber_plantation'], defaultPrice: 4.5 },
  { id: 'buraki_cukrowe', label: 'Trzcina Cukrowa', icon: '🎋', producerTypeIds: ['sugar_beet_farm'], defaultPrice: 1.2 },
  { id: 'tyton', label: 'Tytoń', icon: '🌿', producerTypeIds: ['tobacco_field'], defaultPrice: 3.2 },
  { id: 'bawelna', label: 'Bawełna', icon: '☁️', producerTypeIds: ['cotton_plantation'], defaultPrice: 2.8 },
  { id: 'cukier', label: 'Cukier', icon: '🍬', producerTypeIds: ['sugar_refinery'], defaultPrice: 2.4 },
  { id: 'guma', label: 'Guma', icon: '🛞', producerTypeIds: ['factory'], defaultPrice: 5.5 },
  { id: 'rowery', label: 'Rowery', icon: '🚲', producerTypeIds: ['factory'], defaultPrice: 120.0 },
  { id: 'fajerki', label: 'Fajerki Żeliwne', icon: '⭕', producerTypeIds: ['factory'], defaultPrice: 6.5 },
  { id: 'lampy_naftowe', label: 'Lampy Naftowe', icon: '🪔', producerTypeIds: ['factory'], defaultPrice: 9.5 },
  { id: 'zelazko_na_dusze', label: 'Żelazko na Duszę', icon: '🔥', producerTypeIds: ['factory'], defaultPrice: 12.0 },
  { id: 'magiel', label: 'Magiel', icon: '🪵', producerTypeIds: ['factory'], defaultPrice: 65.0 },
  { id: 'gramofon', label: 'Gramofon', icon: '📻', producerTypeIds: ['factory'], defaultPrice: 160.0 },
  { id: 'konserwy', label: 'Konserwy Mięsne', icon: '🥫', producerTypeIds: ['factory'], defaultPrice: 3.6 },
  { id: 'okulary', label: 'Okulary', icon: '👓', producerTypeIds: ['factory'], defaultPrice: 16.0 },
  { id: 'zapalki', label: 'Zapałki', icon: '🔥', producerTypeIds: ['factory'], defaultPrice: 1.2 },
  { id: 'kwas_siarkowy', label: 'Kwas Siarkowy', icon: '🧪', producerTypeIds: ['factory'], defaultPrice: 5.2 },
  { id: 'soda', label: 'Soda', icon: '⚗️', producerTypeIds: ['factory'], defaultPrice: 3.8 },
  { id: 'mydlo', label: 'Mydło', icon: '🧼', producerTypeIds: ['factory'], defaultPrice: 2.2 },
  { id: 'fajki', label: 'Fajki', icon: '🪈', producerTypeIds: ['factory'], defaultPrice: 8.0 },
  { id: 'tabaka', label: 'Tabaka', icon: '🥫', producerTypeIds: ['factory'], defaultPrice: 6.5 },
  { id: 'celuloid', label: 'Celuloid', icon: '🎞️', producerTypeIds: ['factory'], defaultPrice: 5.8 },
  { id: 'grzebienie', label: 'Grzebienie', icon: '💇', producerTypeIds: ['factory'], defaultPrice: 3.5 },
  { id: 'lalki', label: 'Lalki', icon: '🪆', producerTypeIds: ['factory'], defaultPrice: 11.0 },
  { id: 'kule_bilardowe', label: 'Kule Bilardowe', icon: '🎱', producerTypeIds: ['factory'], defaultPrice: 28.0 },
  { id: 'ebonit', label: 'Ebonit', icon: '⬛', producerTypeIds: ['factory'], defaultPrice: 5.4 },
  { id: 'guziki', label: 'Guziki', icon: '🔘', producerTypeIds: ['factory'], defaultPrice: 1.8 },
  { id: 'piora_wieczne', label: 'Pióra Wieczne', icon: '✒️', producerTypeIds: ['factory'], defaultPrice: 15.0 },
  { id: 'ustniki_do_fajek', label: 'Ustniki do Fajek', icon: '🔸', producerTypeIds: ['factory'], defaultPrice: 3.2 },
  { id: 'zegarki', label: 'Zegarki', icon: '⌚', producerTypeIds: ['watchmaker'], defaultPrice: 45.0 },
  { id: 'zegarki_luksusowe', label: 'Zegarki Luksusowe', icon: '🕰️', producerTypeIds: ['watchmaker'], defaultPrice: 220.0 },
  { id: 'pierscionki', label: 'Pierścionki', icon: '💍', producerTypeIds: ['jeweler'], defaultPrice: 110.0 },
  { id: 'obraczki', label: 'Obrączki Złote', icon: '🟡', producerTypeIds: ['jeweler'], defaultPrice: 85.0 },
  { id: 'naszyjniki', label: 'Naszyjniki', icon: '📿', producerTypeIds: ['jeweler'], defaultPrice: 145.0 },
  { id: 'wyroby_kowalskie', label: 'Narzędzia i Żelazo', icon: '⚒️', producerTypeIds: ['blacksmith'], defaultPrice: 12.0 },
];

export interface AvailableMarketOffer {
  offerKey: string;
  good: MarketGoodOption;
  building: WorldSupplierBuilding;
  ownerName: string;
  enterpriseName: string;
  locationLabel: string;
  price: number;
}

function isGoodInProductionForBuilding(
  b: WorldSupplierBuilding,
  st: BuildingState | undefined,
  goodId: string,
  matchingGoods: MarketGoodOption[]
): boolean {
  if (b.typeId === 'bakery') {
    const activeTarget = st?.bakeryState?.productTarget || 'chleb_pszenny';
    if (goodId === 'suchary') {
      return (st?.bakeryState?.rusksStockKg ?? 0) > 0;
    }
    return goodId === activeTarget;
  }
  if (b.typeId === 'mill' && matchingGoods.length > 1) {
    const activeTarget = st?.millState?.productTarget || 'maka_pszenna';
    return goodId === activeTarget || goodId === 'maka';
  }
  if (
    st?.productionTarget &&
    matchingGoods.some((g) => g.id === st.productionTarget)
  ) {
    return goodId === st.productionTarget;
  }
  return true;
}

export function getAvailableMarketOffers(
  allWorldBuildings: WorldSupplierBuilding[],
  buildingsState: Record<string, BuildingState>
): AvailableMarketOffer[] {
  const offers: AvailableMarketOffer[] = [];
  for (const b of allWorldBuildings) {
    const matchingGoods = ALL_MARKET_GOODS.filter((g) => g.producerTypeIds.includes(b.typeId));
    if (matchingGoods.length === 0) continue;
    const st = buildingsState[b.id];
    const availability = getProducerMarketAvailability(b, st);
    if (!availability.isAvailable) continue;
    const ownerName = st?.ownerName || 'Gracz 1';
    const enterpriseName = st?.enterpriseName || b.name;
    const area = b.mapType === 'rural' ? 'Wieś' : 'Miasto';
    const locationLabel = `${area} (${b.x}, ${b.y}) • Magazyn: ${availability.stockLabel}`;
    for (const good of matchingGoods) {
      if (!isGoodInProductionForBuilding(b, st, good.id, matchingGoods)) continue;
      offers.push({
        offerKey: `${good.id}::${b.id}`,
        good,
        building: b,
        ownerName,
        enterpriseName,
        locationLabel,
        price: st?.productPrice ?? good.defaultPrice ?? BASE_UNIT_MARKET_PRICE,
      });
    }
  }
  return offers;
}

export function getProducersForMarketGood(
  goodId: string,
  allWorldBuildings: WorldSupplierBuilding[],
  buildingsState: Record<string, BuildingState>
): Array<{
  building: WorldSupplierBuilding;
  ownerName: string;
  enterpriseName: string;
  locationLabel: string;
  price: number;
}> {
  const good = ALL_MARKET_GOODS.find((g) => g.id === goodId);
  if (!good) return [];
  return allWorldBuildings
    .filter((b) => {
      if (!good.producerTypeIds.includes(b.typeId)) return false;
      return getProducerMarketAvailability(b, buildingsState[b.id]).isAvailable;
    })
    .map((b) => {
      const st = buildingsState[b.id];
      const availability = getProducerMarketAvailability(b, st);
      const ownerName = st?.ownerName || 'Gracz 1';
      const enterpriseName = st?.enterpriseName || b.name;
      const area = b.mapType === 'rural' ? 'Wieś' : 'Miasto';
      return {
        building: b,
        ownerName,
        enterpriseName,
        locationLabel: `${area} (${b.x}, ${b.y}) • Magazyn: ${availability.stockLabel}`,
        price: st?.productPrice ?? good.defaultPrice ?? BASE_UNIT_MARKET_PRICE,
      };
    });
}
