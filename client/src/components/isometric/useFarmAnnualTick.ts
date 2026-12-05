import { useEffect, useRef } from 'react';
import type { PlacedBuilding, BuildingState } from './types';
import type { GameDate } from './clock/gameClockTypes';
import { getStageForMonth } from './clock/gameClockTypes';
import {
  canWorkerHandleStage,
  checkIsProductionReady,
  getGrainSiloCapacityKg,
  getGrainSiloDailyCostPence,
  getStageAssignedWorkerIds,
  getStrawStackCapacityKg,
  type CropType,
  type FarmCapitalismState,
  type FarmWeatherType,
} from './modal/farmGridTypes';
import { getContractMeta } from './modal/industryContracts';
import { hasRuralDepotDeliveryTransport } from './modal/ruralDepotGoods';
import { computeFarmYieldSummary } from './modal/farmYieldMath';
import { loadGameParameters } from './admin/gameParameters';
import { countAttachedRuralPlantFields } from './pastureTopology';

interface UseFarmAnnualTickParams {
  clockDate: GameDate;
  placedBuildings: PlacedBuilding[];
  buildingsState: Record<string, BuildingState>;
  setBuildingsState: React.Dispatch<React.SetStateAction<Record<string, BuildingState>>>;
  setGold: React.Dispatch<React.SetStateAction<number>>;
}

/**
 * Globalny cykl wegetacyjny dla wszystkich farm zbożowych (działa nawet przy zamkniętym oknie farmy):
 * - Synchronizuje aktywny etap z kalendarzem 1880 r.
 * - W dniu zbiorów (1 Września, tuż po sierpniowych żniwach) nalicza plon ziarna (do spichlerza lub sprzedaż),
 *   proporcjonalną ściółkę słomy (2x plon ziarna) oraz pobiera zużyty obornik naturalny i nasiona z magazynu.
 */
export function useFarmAnnualTick({
  clockDate,
  placedBuildings,
  buildingsState,
  setBuildingsState,
  setGold,
}: UseFarmAnnualTickParams) {
  const placedRef = useRef(placedBuildings);
  placedRef.current = placedBuildings;
  const stateRef = useRef(buildingsState);
  stateRef.current = buildingsState;

  useEffect(() => {
    const FARM_TYPES = new Set([
      'wheat_farm',
      'rubber_plantation',
      'tobacco_plantation',
      'cotton_plantation',
      'sugar_beet_farm',
    ]);
    const farms = placedRef.current.filter((b) => FARM_TYPES.has(b.typeId));
    if (farms.length === 0) return;

    const isNewYearDay = clockDate.month === 1 && clockDate.day === 1 && clockDate.year > 1880;
    const isHarvestSettlementSeason = clockDate.month === 1 && clockDate.year > 1880;
    const completedYear = clockDate.year - 1;
    let totalMarketRevenue = 0;
    let totalDailyStorageCostGbp = 0;

    setBuildingsState((prev) => {
      let changed = false;
      const next = { ...prev };

      for (const farm of farms) {
        const bState = prev[farm.id];
        const farmCap = bState?.farmCapitalism;
        if (!farmCap || !Array.isArray(farmCap.crew) || farmCap.crew.length === 0) continue;

        const ownedHorsesCount = bState?.ownedHorses?.length ?? 0;
        const patch: Partial<FarmCapitalismState> = {};

        const rollGrowthWeather = (): FarmWeatherType => {
          const opts: FarmWeatherType[] = ['rainy', 'cloudy', 'sunny', 'stormy'];
          return opts[Math.floor(Math.random() * opts.length)];
        };
        const rollHarvestWeather = (): FarmWeatherType => {
          const opts: FarmWeatherType[] = ['sunny', 'partly_cloudy', 'cloudy', 'rainy'];
          return opts[Math.floor(Math.random() * opts.length)];
        };

        if (isNewYearDay) {
          if (farmCap.growingWeather !== undefined) patch.growingWeather = undefined;
          if (farmCap.harvestWeather !== undefined) patch.harvestWeather = undefined;
        }

        const readyCheck = checkIsProductionReady(farmCap, ownedHorsesCount);
        if (!readyCheck.isReady) {
          if (Object.keys(patch).length > 0) {
            changed = true;
            next[farm.id] = { ...bState, farmCapitalism: { ...farmCap, ...patch } };
          }
          continue;
        }

        const extraFields = countAttachedRuralPlantFields(farm, placedRef.current);
        const yieldSummary = computeFarmYieldSummary(farmCap, extraFields, false, ownedHorsesCount, bState?.ownedHorses, farm.typeId);

        let scheduledStage = getStageForMonth(clockDate.month);
        if (
          scheduledStage === 'fertilizing' &&
          (!farmCap.enableFertilizing || !yieldSummary.hasFertWorker || !yieldSummary.hasEnoughManure)
        ) {
          scheduledStage = 'plowing';
        }
        if (scheduledStage !== farmCap.currentStage) {
          patch.currentStage = scheduledStage;
        }
        if (
          (scheduledStage === 'growing' || scheduledStage === 'harvesting' || scheduledStage === 'storing_selling' || scheduledStage === 'selling') &&
          !farmCap.growingWeather &&
          !isNewYearDay
        ) {
          patch.growingWeather = rollGrowthWeather();
        }
        if (
          (scheduledStage === 'harvesting' || scheduledStage === 'storing_selling' || scheduledStage === 'selling') &&
          !farmCap.harvestWeather &&
          !isNewYearDay
        ) {
          patch.harvestWeather = rollHarvestWeather();
        }

        if (farmCap.sowingCompletedForCurrentCycle && (farmCap.lastSowingSeedsUsedKg ?? 0) === 0) {
          patch.sowingCompletedForCurrentCycle = false;
        }

        // Pobranie ziarna siewnego bezpośrednio ze spichlerza w momencie wejścia w zasiew (Maj)
        if (
          scheduledStage === 'sowing' &&
          !farmCap.sowingCompletedForCurrentCycle &&
          farmCap.lastSowingYear !== clockDate.year
        ) {
          const activeCrop: CropType = farmCap.cropType || 'pszenica';
          const rawGrainMap = farmCap.grainStockKg || { pszenica: 0, zyto: 0, jeczmien: 0 };
          const currentCropKg =
            rawGrainMap[activeCrop] ?? (activeCrop === 'pszenica' ? farmCap.wheatStockKg ?? 0 : 0);
          const usedSeedsKg = Math.min(currentCropKg, yieldSummary.seedRequiredKg);
          if (usedSeedsKg > 0) {
            const nextCropKg = Math.max(0, currentCropKg - usedSeedsKg);

            patch.grainStockKg = {
              ...rawGrainMap,
              [activeCrop]: nextCropKg,
            };
            if (activeCrop === 'pszenica') {
              patch.wheatStockKg = nextCropKg;
            }
            patch.sowingCompletedForCurrentCycle = true;
            patch.lastSowingYear = clockDate.year;
            patch.lastSowingSeedsUsedKg = usedSeedsKg;
          }
        }

        // Miesięczna utrata jakości składowanego ziarna (-1% / miesiąc, 1. dnia miesiąca) oraz dzienny koszt składowania
        const storedGrainMap = farmCap.grainStockKg || { pszenica: 0, zyto: 0, jeczmien: 0 };
        const totalStoredKg =
          (storedGrainMap.pszenica || 0) +
          (storedGrainMap.zyto || 0) +
          (storedGrainMap.jeczmien || 0);
        if (totalStoredKg > 0) {
          if (clockDate.day === 1) {
            const curQuality = farmCap.grainQualityPercent ?? 100;
            const lossPct = loadGameParameters().farmGrainMonthlyQualityLossPercent ?? 1;
            if (curQuality > 0 && lossPct > 0) {
              patch.grainQualityPercent = Math.max(0, Math.round(curQuality - lossPct));
            }
          }
          totalDailyStorageCostGbp += getGrainSiloDailyCostPence(farmCap.siloLevel) / 100;
        }

        // Powiadomienie o niewystarczającej ilości obornika (nie pobieramy obornika poniżej progu 50%)
        if (
          farmCap.enableFertilizing &&
          yieldSummary.hasFertWorker &&
          yieldSummary.manureUsedKg === 0 &&
          yieldSummary.manureRequiredKg > 0 &&
          clockDate.month === 3 &&
          clockDate.day === 1
        ) {
          patch.manureShortageWarning = `Farma (${farm.name}): Niewystarczająca ilość obornika (wymagane min. ${100 * (1 + extraFields)} kg dla trybu 50%). Obornik nie został pobrany.`;
        } else if (yieldSummary.hasEnoughManure && farmCap.manureShortageWarning) {
          patch.manureShortageWarning = undefined;
        }

        let depotStockPatch: BuildingState['ruralDepotStock'] | undefined;

        // Rozliczenie zbiorów 1 stycznia po zakończeniu etapu 8. Młocka (złożenie ziarna do magazynu)
        if (isHarvestSettlementSeason && farmCap.lastHarvestYear !== completedYear) {
          const activeCrop: CropType = farmCap.cropType || 'pszenica';
          const totalYieldKg = yieldSummary.totalYieldKg;
          const strawYieldKg = totalYieldKg * 2; // 3 t ziarna -> 6 t ściółki (proporcjonalnie z mnożnikami)

          // Pobranie obornika naturalnego z magazynu
          const currentManure = farmCap.manureStockKg ?? farmCap.fertilizerStockKg ?? 0;
          const nextManure = Math.max(0, currentManure - yieldSummary.manureUsedKg);
          patch.manureStockKg = nextManure;
          patch.fertilizerStockKg = nextManure;

          // Reset flagi zasiewu na nowy cykl roczny (ziarno siewne było już pobrane ze spichlerza w maju)
          patch.sowingCompletedForCurrentCycle = false;
          patch.lastSowingSeedsUsedKg = 0;

          // Plantacja kauczuku: roczne zużycie narzędzi i odnowienie rocznego kontraktu na narzędzia
          if (farm.typeId === 'rubber_plantation') {
            const adminP = loadGameParameters();
            const toolsPerHa = adminP.rubberToolsPerHaYear ?? 10;
            const requiredTools = Math.max(10, Math.round(yieldSummary.totalHectares * toolsPerHa));
            const currentTools = farmCap.toolsStockCount ?? 0;
            let nextTools = Math.max(0, currentTools - requiredTools);
            const ord = farmCap.toolsOrder;
            if (ord && ord.annualQuantity > 0) {
              const isShip = ord.supplierId.startsWith('trade_ship');
              const baseUnit = (adminP.rubberToolUnitPriceGbp ?? 12) * (isShip ? 1 + (adminP.tradeShipImportMarkupPercent ?? 10) / 100 : 1);
              const meta = getContractMeta(ord.contractType);
              const orderCost = Number((ord.annualQuantity * baseUnit * (1 - meta.discountPercent / 100)).toFixed(2));
              totalMarketRevenue -= orderCost;
              nextTools += ord.annualQuantity;
              if (ord.monthsRemaining > 0) {
                const rem = Math.max(0, ord.monthsRemaining - 12);
                patch.toolsOrder = rem > 0 ? { ...ord, monthsRemaining: rem } : undefined;
              }
            }
            patch.toolsStockCount = nextTools;
          }

          // Dodanie słomy (ściółki) do stogu/magazynu (limit bazowy 20 t, rozbudowa do 80 t)
          const strawCapKg = getStrawStackCapacityKg(farmCap.strawLevel);
          patch.strawStockKg = Math.min(strawCapKg, (farmCap.strawStockKg || 0) + strawYieldKg);

          const adminParams = loadGameParameters();
          const seedCost = farmCap.seedSource === 'market' ? (adminParams.farmSeedCostMarketGbp ?? 2.2) : 0;
          const fertCost = yieldSummary.manureUsedKg > 0 ? (yieldSummary.fertilizerBonusPct === 30 ? 1.4 : 0.7) : 0;
          const sprayCost =
            (yieldSummary.hasWeedWorker && farmCap.enableWeeding ? 0.9 : 0) +
            (farmCap.enableIrrigation
              ? Number(((adminParams.farmIrrigationCostPerHaGbp ?? 0.8) * yieldSummary.totalHectares).toFixed(2))
              : 0);
          const crewCost = farmCap.crew.reduce((acc, w) => acc + w.wageDaily, 0) * 360;
          const agroCost = (farmCap.agronomist?.hired ? farmCap.agronomist.wageDaily : 0) * 360;
          const siloCostGbp = getGrainSiloDailyCostPence(farmCap.siloLevel) / 100;
          const totalCosts = Number((seedCost + fertCost + sprayCost + crewCost + agroCost + siloCostGbp).toFixed(2));

          // W cyklu zamkniętym brak automatycznej sprzedaży NPC — przychód wynosi £0 bez realnego nabywcy/kontraktu
          const revenue = 0;

          patch.totalCyclesCompleted = (farmCap.totalCyclesCompleted || 0) + 1;
          patch.lastHarvestYear = completedYear;
          patch.lastCycleYieldKg = totalYieldKg;
          patch.annualYieldHistory = [
            ...(farmCap.annualYieldHistory || []),
            {
              year: completedYear,
              cropType: activeCrop,
              yieldKg: totalYieldKg,
              hectares: yieldSummary.totalHectares,
            },
          ];
          patch.lastCycleRevenue = revenue;
          patch.lastCycleCost = totalCosts;

          // Zawsze składujemy zbiory do spichlerza (jednokomorowego do 10 t), dopóki nie zostaną sprzedane graczowi/młynowi
          const rawGrainMap = farmCap.grainStockKg || { pszenica: 0, zyto: 0, jeczmien: 0 };
          const isLegacyDummy =
            activeCrop === 'pszenica' && rawGrainMap.zyto === 120;
          const grainMap = isLegacyDummy
            ? { ...rawGrainMap, zyto: 0 }
            : rawGrainMap;
          const currentCropKg = grainMap[activeCrop] ?? 0;
          const otherGrainKg = (Object.entries(grainMap) as [CropType, number][])
            .filter(([crop]) => crop !== activeCrop)
            .reduce((sum, [, kg]) => sum + (kg || 0), 0);

          const siloCapKg = getGrainSiloCapacityKg(farmCap.siloLevel, extraFields);
          const availableCapKg = Math.max(0, siloCapKg - otherGrainKg);
          if (availableCapKg > currentCropKg && totalYieldKg > 0) {
            const nextAmount = Math.min(availableCapKg, currentCropKg + totalYieldKg);
            const addedKg = Math.max(0, nextAmount - currentCropKg);
            const oldQuality = patch.grainQualityPercent ?? farmCap.grainQualityPercent ?? 100;
            const harvestQuality = yieldSummary.harvestQualityPercent;
            if (nextAmount > 0 && addedKg > 0) {
              const blendedQuality = (currentCropKg * oldQuality + addedKg * harvestQuality) / nextAmount;
              patch.grainQualityPercent = Math.min(100, Math.round(blendedQuality * 10) / 10);
            }
            patch.wheatStockKg = nextAmount;
            patch.grainStockKg = {
              ...grainMap,
              [activeCrop]: nextAmount,
            };
          }
        }

        // Farma ze sprzedawcą i transportem (konie lub Miejska Firma Transp.) dostarcza nadwyżki ze spichlerza do Skupu
        const activeCropForDelivery: CropType = farmCap.cropType || 'pszenica';
        const crew = farmCap.crew || [];
        const sellingIds = getStageAssignedWorkerIds(farmCap.stageAssignments, 'selling');
        const hasSeller =
          Boolean(bState.factorySellerHired) ||
          sellingIds.some((id) =>
            crew.some((w) => w.id === id && canWorkerHandleStage(w, 'selling'))
          );
        if (hasSeller && hasRuralDepotDeliveryTransport(farm, bState)) {
          const finalGrainMap =
            patch.grainStockKg || farmCap.grainStockKg || { pszenica: 0, zyto: 0, jeczmien: 0 };
          const currentActiveKg =
            finalGrainMap[activeCropForDelivery] ??
            (activeCropForDelivery === 'pszenica' ? (patch.wheatStockKg ?? farmCap.wheatStockKg ?? 0) : 0);
          const isPerennialNoSeeds =
            farm.typeId === 'rubber_plantation' || farm.typeId === 'sugar_beet_farm';
          const seedReserveKg = isPerennialNoSeeds
            ? 0
            : Math.min(currentActiveKg, yieldSummary.seedRequiredKg);
          const deliveredGrainKg = Math.max(0, currentActiveKg - seedReserveKg);
          const currentStrawKg = patch.strawStockKg ?? farmCap.strawStockKg ?? 0;

          if (deliveredGrainKg > 0 || currentStrawKg > 0) {
            if (activeCropForDelivery === 'pszenica') {
              patch.wheatStockKg = seedReserveKg;
            }
            patch.grainStockKg = {
              ...finalGrainMap,
              [activeCropForDelivery]: seedReserveKg,
            };
            if (currentStrawKg > 0) {
              patch.strawStockKg = 0;
            }
            const prevDepot = bState.ruralDepotStock || {};
            const prevDepotGrains = prevDepot.grains || {};
            depotStockPatch = {
              grains: {
                ...prevDepotGrains,
                [activeCropForDelivery]:
                  (prevDepotGrains[activeCropForDelivery] ?? 0) + deliveredGrainKg,
              },
              strawKg: (prevDepot.strawKg ?? 0) + currentStrawKg,
            };
          }
        }

        if (Object.keys(patch).length > 0 || depotStockPatch) {
          changed = true;
          next[farm.id] = {
            ...bState,
            ...(depotStockPatch ? { ruralDepotStock: depotStockPatch } : {}),
            farmCapitalism: {
              ...farmCap,
              ...patch,
            },
          };
        }
      }

      return changed ? next : prev;
    });

    const netGoldDelta = totalMarketRevenue - totalDailyStorageCostGbp;
    if (netGoldDelta !== 0) {
      setGold((g) => Math.max(0, Number((g + netGoldDelta).toFixed(2))));
    }
  }, [clockDate.year, clockDate.month, clockDate.day, setBuildingsState, setGold]);
}
