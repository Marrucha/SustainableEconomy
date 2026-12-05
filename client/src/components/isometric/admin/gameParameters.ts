export interface GameParametersConfig {
  // Hodowla — Rozród i Inseminacja
  inseminationSuccessFarmerPercent: number;
  inseminationSuccessVetPercent: number;
  horseRecoveryMonths: number;
  cattleRecoveryMonths: number;
  sheepRecoveryMonths: number;
  horseInseminationRetryWaitMonths: number;

  // Hodowla — Ciąża, Wzrost i Żywienie
  horseDailyFeedKg: number;
  horseWorkCapacityHa: number;
  farmerWorkCapacityHa: number;
  horseGestationMonths: number;
  cattleGestationMonths: number;
  sheepGestationMonths: number;
  horseMaturityYears: number;
  cattleMaturityMonths: number;
  sheepMaturityMonths: number;
  horseMaxAgeYears: number;
  cattleMaxAgeYears: number;
  sheepMaxAgeYears: number;
  foalMonthlyMortalityPercent: number;
  foalMonthlyMortalityVetPercent: number;
  deceasedRemovalMonths: number;
  horseDailyVitalityLossNoFeedPercent: number;

  // Domyślne pojemności magazynowe, areały i koszty farmy
  manurePenCapacityKg: number;
  grainSiloBaseCapacityKg: number;
  strawStackBaseCapacityKg: number;
  manureBinBaseCapacityKg: number;
  manurePerHa100Kg: number;
  farmBaseHectares: number;
  plantationBaseHectares: number;
  farmSeedCostMarketGbp: number;
  farmIrrigationCostPerHaGbp: number;
  farmGrainMonthlyQualityLossPercent: number;
  rubberToolsPerHaYear: number;
  rubberToolUnitPriceGbp: number;

  // Młyn, Piekarnia, Skup i Handel
  millBaseDailyGrainKg: number;
  bakeryBaseDailyFlourKg: number;
  ruralDepotCommissionPercent: number;
  tradeShipImportMarkupPercent: number;
  workersPerTenement: number;
  managersPerMiddleTenement: number;
  elitePerVilla: number;

  // Podatki od budynków i zysków
  taxWeeklyBuildingGbp: number;
  taxWeeklyFieldGbp: number;
  taxProfitPercent: number;
  taxAgricultureProfitPercent: number;
}

export const DEFAULT_GAME_PARAMETERS: GameParametersConfig = {
  inseminationSuccessFarmerPercent: 30,
  inseminationSuccessVetPercent: 50,
  horseRecoveryMonths: 3,
  cattleRecoveryMonths: 3,
  sheepRecoveryMonths: 2,
  horseInseminationRetryWaitMonths: 1,

  horseDailyFeedKg: 1.5,
  horseWorkCapacityHa: 5,
  farmerWorkCapacityHa: 5,
  horseGestationMonths: 11,
  cattleGestationMonths: 9,
  sheepGestationMonths: 5,
  horseMaturityYears: 3,
  cattleMaturityMonths: 24,
  sheepMaturityMonths: 15,
  horseMaxAgeYears: 20,
  cattleMaxAgeYears: 12,
  sheepMaxAgeYears: 10,
  foalMonthlyMortalityPercent: 2,
  foalMonthlyMortalityVetPercent: 1,
  deceasedRemovalMonths: 3,
  horseDailyVitalityLossNoFeedPercent: 0.28,

  manurePenCapacityKg: 1000,
  grainSiloBaseCapacityKg: 50000,
  strawStackBaseCapacityKg: 20000,
  manureBinBaseCapacityKg: 200000,
  manurePerHa100Kg: 10000,
  farmBaseHectares: 5,
  plantationBaseHectares: 2,
  farmSeedCostMarketGbp: 2.2,
  farmIrrigationCostPerHaGbp: 0.8,
  farmGrainMonthlyQualityLossPercent: 1,
  rubberToolsPerHaYear: 10,
  rubberToolUnitPriceGbp: 12,

  millBaseDailyGrainKg: 2500,
  bakeryBaseDailyFlourKg: 120,
  ruralDepotCommissionPercent: 5,
  tradeShipImportMarkupPercent: 10,
  workersPerTenement: 20,
  managersPerMiddleTenement: 10,
  elitePerVilla: 4,

  taxWeeklyBuildingGbp: 1,
  taxWeeklyFieldGbp: 0.5,
  taxProfitPercent: 10,
  taxAgricultureProfitPercent: 10,
};

const STORAGE_KEY = 'sustainable_economy_admin_params_v2';

export function loadGameParameters(): GameParametersConfig {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_GAME_PARAMETERS };
    const parsed = JSON.parse(raw) as Partial<GameParametersConfig>;
    return { ...DEFAULT_GAME_PARAMETERS, ...parsed };
  } catch {
    return { ...DEFAULT_GAME_PARAMETERS };
  }
}

export function saveGameParameters(params: GameParametersConfig): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(params));
  } catch {
    // Ignore storage quota errors
  }
}

export function resetGameParameters(): GameParametersConfig {
  const fresh = { ...DEFAULT_GAME_PARAMETERS };
  saveGameParameters(fresh);
  return fresh;
}
