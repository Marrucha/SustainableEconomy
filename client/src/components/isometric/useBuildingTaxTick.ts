import { useEffect, useRef } from 'react';
import type React from 'react';
import type { BuildingState, PlacedBuilding } from './types';
import type { GameDate } from './clock/gameClockTypes';
import { PUBLIC_OR_INFRA_IDS } from './modal/MyCompanyModal';
import { computeBuildingFinanceNumbers } from './modal/financeSummaryMath';
import { loadGameParameters } from './admin/gameParameters';

export const WEEKLY_BUILDING_TAX_GBP = 1;
export const WEEKLY_FIELD_TAX_GBP = 0.5;
export const MONTHLY_BUILDING_TAX_GBP = WEEKLY_BUILDING_TAX_GBP * 4; // 40 £ / msc
export const MONTHLY_FIELD_TAX_GBP = WEEKLY_FIELD_TAX_GBP * 4;       // 20 £ / msc
export const PROFIT_TAX_RATE = 0.1;                                  // 10% od zysków

const AGRICULTURE_PRODUCER_TYPES = new Set([
  'wheat_farm',
  'flax_farm',
  'hop_farm',
  'orchard',
  'cotton_plantation',
  'rubber_plantation',
  'tobacco_plantation',
  'sugar_beet_farm',
  'livestock_farm',
]);

function isFieldOrPasture(typeId: string): boolean {
  return typeId.endsWith('_field') || typeId.startsWith('pasture_');
}

interface UseBuildingTaxTickParams {
  clockDate: GameDate;
  allBuildings: PlacedBuilding[];
  buildingsState: Record<string, BuildingState>;
  setGold: React.Dispatch<React.SetStateAction<number>>;
}

/**
 * Miesięczne i roczne rozliczanie podatków od budynków prywatnych i pól:
 * - Podatek stały (miesięcznie): £10/tydz. (£40/msc) od budynku, £5/tydz. (£20/msc) od pola.
 * - Podatek od zysków (10%): miesięcznie dla przemysłu/handlu/usług, rocznie (1 stycznia) dla rolnictwa.
 */
export function useBuildingTaxTick({
  clockDate,
  allBuildings,
  buildingsState,
  setGold,
}: UseBuildingTaxTickParams) {
  const monthKey = clockDate.year * 12 + clockDate.month;
  const lastMonthKeyRef = useRef<number>(monthKey);
  const lastYearRef = useRef<number>(clockDate.year);

  useEffect(() => {
    const isNewMonth = monthKey > lastMonthKeyRef.current;
    const isNewYear = clockDate.year > lastYearRef.current && clockDate.month === 1;
    if (!isNewMonth && !isNewYear) return;

    lastMonthKeyRef.current = monthKey;
    if (isNewYear) {
      lastYearRef.current = clockDate.year;
    }

    // Deduplikacja po ID na wypadek powtórzeń między placedBuildings i cityBuildings
    const uniqueMap = new Map<string, PlacedBuilding>();
    for (const b of allBuildings) {
      if (!uniqueMap.has(b.id)) uniqueMap.set(b.id, b);
    }
    const uniqueBuildings = Array.from(uniqueMap.values());

    const params = loadGameParameters();
    const monthlyBuildingTaxGbp = (params.taxWeeklyBuildingGbp ?? WEEKLY_BUILDING_TAX_GBP) * 4;
    const monthlyFieldTaxGbp = (params.taxWeeklyFieldGbp ?? WEEKLY_FIELD_TAX_GBP) * 4;
    const stdProfitRate = (params.taxProfitPercent ?? 10) / 100;
    const agriProfitRate = (params.taxAgricultureProfitPercent ?? 10) / 100;

    let totalTaxGbp = 0;

    for (const b of uniqueBuildings) {
      if (PUBLIC_OR_INFRA_IDS.has(b.typeId)) continue;

      if (isFieldOrPasture(b.typeId)) {
        if (isNewMonth) {
          totalTaxGbp += monthlyFieldTaxGbp;
        }
        continue;
      }

      if (isNewMonth) {
        totalTaxGbp += monthlyBuildingTaxGbp;
      }

      const isAgriculture = AGRICULTURE_PRODUCER_TYPES.has(b.typeId);
      const shouldCollectProfitTax = isAgriculture ? isNewYear : isNewMonth;
      const rate = isAgriculture ? agriProfitRate : stdProfitRate;
      if (shouldCollectProfitTax && rate > 0) {
        const fin = computeBuildingFinanceNumbers(
          b,
          buildingsState[b.id],
          uniqueBuildings,
          buildingsState
        );
        if (fin.profit > 0) {
          totalTaxGbp += fin.profit * rate;
        }
      }
    }

    if (totalTaxGbp > 0) {
      setGold((g) => Math.max(0, Number((g - totalTaxGbp).toFixed(2))));
    }
  }, [clockDate.year, clockDate.month, monthKey, allBuildings, buildingsState, setGold]);
}
