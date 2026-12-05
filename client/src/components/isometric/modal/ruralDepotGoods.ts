import type { BuildingState } from '../types';
import {
  CROPS_CONFIG,
  getStageAssignedWorkerIds,
  canWorkerHandleStage,
  type CropType,
} from './farmGridTypes';
import { FRUITS_CONFIG, type FruitType } from './orchard/orchardTypes';
import { getCurrentCompanyName, type WorldSupplierBuilding } from './industrySupplyConfig';
import { loadGameParameters } from '../admin/gameParameters';

export type DepotCategory = 'all' | 'grains' | 'crops' | 'livestock';

export interface RegionalProductRow {
  id: string;
  buildingId: string;
  buildingTypeId: string;
  category: Exclude<DepotCategory, 'all'>;
  icon: string;
  productName: string;
  producerName: string;
  companyName: string;
  stockValue: number;
  unit: string;
  qualityPct: number;
  brandLevel: number;
  purchasePriceLabel: string;
  salePriceLabel: string;
  deliveryReady: boolean;
}

export const RURAL_DEPOT_COMMISSION_RATE = 0.05;

function makeDepotPriceLabels(basePrice: number, unitSuffix: string): {
  purchasePriceLabel: string;
  salePriceLabel: string;
} {
  const commissionRate = (loadGameParameters().ruralDepotCommissionPercent ?? 5) / 100;
  const salePrice = Number((basePrice * (1 + commissionRate)).toFixed(2));
  return {
    purchasePriceLabel: `£ ${basePrice.toFixed(2)} ${unitSuffix}`,
    salePriceLabel: `£ ${salePrice.toFixed(2)} ${unitSuffix}`,
  };
}

export const RURAL_DEPOT_PRODUCER_TYPES = new Set([
  'wheat_farm',
  'rubber_plantation',
  'tobacco_plantation',
  'cotton_plantation',
  'sugar_beet_farm',
  'flax_farm',
  'hop_farm',
  'orchard',
  'livestock_farm',
  'pasture_cattle',
  'pasture_sheep',
]);

const PLANTATION_LABELS: Record<string, { icon: string; name: string; basePricePerTon: number }> = {
  rubber_plantation: { icon: '🌳', name: 'Kauczuk naturalny', basePricePerTon: 210 },
  tobacco_plantation: { icon: '🍂', name: 'Tytoń szlachetny', basePricePerTon: 240 },
  cotton_plantation: { icon: '☁️', name: 'Bawełna włóknista', basePricePerTon: 195 },
  sugar_beet_farm: { icon: '🎋', name: 'Trzcina cukrowa', basePricePerTon: 90 },
};

export interface RuralDepotCrewMember {
  id: string;
  name: string;
  profession: 'depot_manager' | 'worker';
  role: string;
}

const DEPOT_FIRST_NAMES = [
  'George', 'Arthur', 'Thomas', 'Edward', 'William', 'Henry', 'Charles', 'Walter',
];
const DEPOT_LAST_NAMES = [
  'Miller', 'Turner', 'Carter', 'Cooper', 'Wright', 'Walker', 'Clark', 'Baker',
];

function deterministicDepotName(seed: string, offset: number): string {
  let h = 2166136261 + offset * 131;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  const f = DEPOT_FIRST_NAMES[Math.abs(h) % DEPOT_FIRST_NAMES.length];
  const l = DEPOT_LAST_NAMES[Math.abs(h >> 4) % DEPOT_LAST_NAMES.length];
  return `${f} ${l}`;
}

export function createDefaultRuralDepotCrew(depotId: string): RuralDepotCrewMember[] {
  const crew: RuralDepotCrewMember[] = [
    {
      id: `${depotId}_manager`,
      name: deterministicDepotName(depotId, 0),
      profession: 'depot_manager',
      role: 'Zarządca Skupu',
    },
  ];
  for (let i = 1; i <= 4; i++) {
    crew.push({
      id: `${depotId}_worker_${i}`,
      name: deterministicDepotName(depotId, i),
      profession: 'worker',
      role: 'Robotnik Skupu',
    });
  }
  return crew;
}

interface RuralCommitment {
  grain: number;
  straw: number;
  manure: number;
  general: number;
}

function computeRuralCommittedByProducer(
  allWorldBuildings: WorldSupplierBuilding[],
  buildingsState: Record<string, BuildingState>
): Record<string, RuralCommitment> {
  const map: Record<string, RuralCommitment> = {};
  const ensure = (id: string): RuralCommitment => {
    if (!map[id]) map[id] = { grain: 0, straw: 0, manure: 0, general: 0 };
    return map[id];
  };

  for (const b of allWorldBuildings) {
    // Priorytet mają wyłącznie budynki wiejskie
    const isRuralBuyer = b.mapType === 'rural' || RURAL_DEPOT_PRODUCER_TYPES.has(b.typeId);
    if (!isRuralBuyer) continue;
    const st = buildingsState[b.id];
    if (!st) continue;

    // 1. Zamówienia paszy i słomy przez fermy zwierzęce na wsi
    const ls = st.livestockState;
    if (ls) {
      const feedOrders = Array.isArray(ls.feedOrders)
        ? ls.feedOrders
        : ls.feedOrder
        ? [ls.feedOrder]
        : [];
      for (const ord of feedOrders) {
        if (ord?.supplierId && ord.monthlyQuantityKg > 0) {
          ensure(ord.supplierId).grain += ord.monthlyQuantityKg;
        }
      }
      const strawOrders = Array.isArray(ls.strawOrders)
        ? ls.strawOrders
        : ls.strawOrder
        ? [ls.strawOrder]
        : [];
      for (const ord of strawOrders) {
        if (ord?.supplierId && ord.monthlyQuantityKg > 0) {
          ensure(ord.supplierId).straw += ord.monthlyQuantityKg;
        }
      }
    }

    // 2. Zamówienia obornika przez farmy zbożowe na wsi
    const manureOrd = st.farmCapitalism?.manureOrder;
    if (manureOrd?.supplierId && manureOrd.monthlyQuantityKg > 0) {
      ensure(manureOrd.supplierId).manure += manureOrd.monthlyQuantityKg;
    }

    // 3. Ogólne kontrakty kupieckie zawierane przez budynki wiejskie
    if (st.merchantSupplierId && (st.merchantContractUnitsPerMonth ?? 0) > 0) {
      ensure(st.merchantSupplierId).general += st.merchantContractUnitsPerMonth ?? 0;
    }
  }

  return map;
}

export function hasRuralDepotDeliveryTransport(
  b: WorldSupplierBuilding,
  st?: BuildingState
): boolean {
  if (!st) return false;
  const hasOwnedHorses = (st.ownedHorses || []).some((h) => !h.isDeceased);
  const hasLivestockHorses =
    b.typeId === 'livestock_farm' &&
    (st.livestockState?.herd?.horses || []).some((h) => !h.isDeceased);
  if (hasOwnedHorses || hasLivestockHorses) return true;
  return Boolean(st.ruralDepotTransportHired);
}

export function collectRuralDepotOffers(
  allWorldBuildings: WorldSupplierBuilding[],
  buildingsState: Record<string, BuildingState>
): RegionalProductRow[] {
  const out: RegionalProductRow[] = [];
  const currentCompany = getCurrentCompanyName();
  const ruralCommitted = computeRuralCommittedByProducer(allWorldBuildings, buildingsState);

  for (const b of allWorldBuildings) {
    const st = buildingsState[b.id];
    if (!st) continue;
    if (!hasRuralDepotDeliveryTransport(b, st)) continue;
    const producerName = st.enterpriseName || b.name;
    const companyName = st.ownerName || b.playerName || currentCompany;
    const committed = ruralCommitted[b.id] || { grain: 0, straw: 0, manure: 0, general: 0 };

    // 1. Farma Zbożowa — tylko gdy jest sprzedawca na etapie 'selling' i niezerowy zapas
    if (b.typeId === 'wheat_farm') {
      const farm = st.farmCapitalism;
      const crew = farm?.crew || [];
      const sellingIds = getStageAssignedWorkerIds(farm?.stageAssignments, 'selling');
      const hasMerchant =
        Boolean(st.factorySellerHired) ||
        sellingIds.some((id) =>
          crew.some((w) => w.id === id && canWorkerHandleStage(w, 'selling'))
        );

      if (hasMerchant) {
        let remainingRuralGrain = committed.grain + committed.general;
        (['pszenica', 'zyto', 'jeczmien'] as CropType[]).forEach((cropId) => {
          const cfg = CROPS_CONFIG[cropId];
          const rawQty = Math.round(
            (farm?.grainStockKg?.[cropId] ??
              (cropId === 'pszenica' ? farm?.wheatStockKg ?? 0 : 0)) +
              (st.ruralDepotStock?.grains?.[cropId] ?? 0)
          );
          const deducted = Math.min(rawQty, remainingRuralGrain);
          remainingRuralGrain -= deducted;
          const qty = rawQty - deducted;
          if (qty <= 0) return;
          const price =
            cropId === (farm?.cropType || 'pszenica')
              ? farm?.grainSalePricePerTon ?? cfg.marketPricePerTon
              : cfg.marketPricePerTon;
          out.push({
            id: `${b.id}_${cropId}`,
            buildingId: b.id,
            buildingTypeId: b.typeId,
            category: 'grains',
            icon: cfg.icon,
            productName: cfg.name,
            producerName,
            companyName,
            stockValue: qty,
            unit: 'kg',
            qualityPct: farm?.grainQualityPercent ?? 78,
            brandLevel: farm?.grainBrandLevel ?? 0,
            ...makeDepotPriceLabels(price, '/ t'),
            deliveryReady: true,
          });
        });

        const rawStrawQty = Math.round(
          (farm?.strawStockKg ?? 0) + (st.ruralDepotStock?.strawKg ?? 0)
        );
        const strawQty = Math.max(0, rawStrawQty - committed.straw);
        if (strawQty > 0) {
          out.push({
            id: `${b.id}_straw`,
            buildingId: b.id,
            buildingTypeId: b.typeId,
            category: 'grains',
            icon: '🟨',
            productName: 'Słoma / Ściółka zbożowa',
            producerName,
            companyName,
            stockValue: strawQty,
            unit: 'kg',
            qualityPct: farm?.strawQualityPercent ?? 80,
            brandLevel: farm?.strawBrandLevel ?? 0,
            ...makeDepotPriceLabels(farm?.strawPricePerTon ?? 2, '/ t'),
            deliveryReady: true,
          });
        }
      }
    }

    // 2. Plantacje (Kauczuk, Tytoń, Bawełna, Trzcina Cukrowa)
    if (b.typeId in PLANTATION_LABELS) {
      const meta = PLANTATION_LABELS[b.typeId];
      const farm = st.farmCapitalism;
      const cropId = farm?.cropType || 'pszenica';
      const qty = Math.round(farm?.grainStockKg?.[cropId] ?? farm?.wheatStockKg ?? 0);
      const crew = farm?.crew || [];
      const sellingIds = getStageAssignedWorkerIds(farm?.stageAssignments, 'selling');
      const hasMerchant =
        Boolean(st.factorySellerHired) ||
        sellingIds.some((id) =>
          crew.some((w) => w.id === id && canWorkerHandleStage(w, 'selling'))
        );
      if (hasMerchant && qty > 0) {
        out.push({
          id: `${b.id}_plant`,
          buildingId: b.id,
          buildingTypeId: b.typeId,
          category: 'crops',
          icon: meta.icon,
          productName: meta.name,
          producerName,
          companyName,
          stockValue: qty,
          unit: 'kg',
          qualityPct: farm?.grainQualityPercent ?? 82,
          brandLevel: farm?.grainBrandLevel ?? 0,
          ...makeDepotPriceLabels(meta.basePricePerTon, '/ t'),
          deliveryReady: true,
        });
      }
    }

    // 3. Plantacja Lnu
    if (b.typeId === 'flax_farm') {
      const flax = st.flaxState;
      const sellerId = flax?.stageAssignments?.processing_selling;
      const hasSeller =
        Boolean(st.factorySellerHired) ||
        Boolean(sellerId && flax?.crew?.some((w) => w.id === sellerId));
      if (hasSeller) {
        const fiberKg = Math.round(flax?.fiberStockKg ?? 0);
        const linseedKg = Math.round(flax?.linseedStockKg ?? 0);
        if (fiberKg > 0) {
          out.push({
            id: `${b.id}_flax_fiber`,
            buildingId: b.id,
            buildingTypeId: b.typeId,
            category: 'crops',
            icon: '🌿',
            productName: 'Włókno lniane',
            producerName,
            companyName,
            stockValue: fiberKg,
            unit: 'kg',
            qualityPct: 85,
            brandLevel: 0,
            ...makeDepotPriceLabels(180, '/ t'),
            deliveryReady: true,
          });
        }
        if (linseedKg > 0) {
          out.push({
            id: `${b.id}_flax_seed`,
            buildingId: b.id,
            buildingTypeId: b.typeId,
            category: 'crops',
            icon: '🌰',
            productName: 'Siemię lniane',
            producerName,
            companyName,
            stockValue: linseedKg,
            unit: 'kg',
            qualityPct: 84,
            brandLevel: 0,
            ...makeDepotPriceLabels(110, '/ t'),
            deliveryReady: true,
          });
        }
      }
    }

    // 4. Farma Chmielu
    if (b.typeId === 'hop_farm') {
      const hop = st.hopState;
      const sellerId = hop?.stageAssignments?.drying_selling;
      const hasSeller =
        Boolean(st.factorySellerHired) ||
        Boolean(sellerId && hop?.crew?.some((w) => w.id === sellerId));
      const driedKg = Math.round(hop?.driedConesStockKg ?? 0);
      if (hasSeller && driedKg > 0) {
        out.push({
          id: `${b.id}_hop`,
          buildingId: b.id,
          buildingTypeId: b.typeId,
          category: 'crops',
          icon: '🍺',
          productName: 'Szyszki chmielowe (suszone)',
          producerName,
          companyName,
          stockValue: driedKg,
          unit: 'kg',
          qualityPct: 88,
          brandLevel: 0,
          ...makeDepotPriceLabels(270, '/ t'),
          deliveryReady: true,
        });
      }
    }

    // 5. Sad Owocowy
    if (b.typeId.startsWith('orchard')) {
      const orchard = st.orchardState;
      const sellerId = orchard?.stageAssignments?.storing_selling;
      const hasSeller =
        Boolean(st.factorySellerHired) ||
        Boolean(sellerId && orchard?.crew?.some((w) => w.id === sellerId));
      if (hasSeller) {
        const fruitType: FruitType = orchard?.fruitType || 'jablko';
        const cfg = FRUITS_CONFIG[fruitType] || FRUITS_CONFIG.jablko;
        const fruitKg = Math.round(orchard?.fruitStockKg?.[fruitType] ?? 0);
        const ciderL = Math.round(orchard?.ciderStockL ?? 0);
        if (fruitKg > 0) {
          out.push({
            id: `${b.id}_fruit`,
            buildingId: b.id,
            buildingTypeId: b.typeId,
            category: 'crops',
            icon: cfg.icon,
            productName: cfg.name,
            producerName,
            companyName,
            stockValue: fruitKg,
            unit: 'kg',
            qualityPct: 86,
            brandLevel: 0,
            ...makeDepotPriceLabels(cfg.marketPricePerTon, '/ t'),
            deliveryReady: true,
          });
        }
        if (ciderL > 0) {
          out.push({
            id: `${b.id}_cider`,
            buildingId: b.id,
            buildingTypeId: b.typeId,
            category: 'crops',
            icon: '🧃',
            productName: 'Cydr / Sok tłoczony',
            producerName,
            companyName,
            stockValue: ciderL,
            unit: 'L',
            qualityPct: 88,
            brandLevel: 0,
            ...makeDepotPriceLabels(45, '/ 100 L'),
            deliveryReady: true,
          });
        }
      }
    }

    // 6. Ferma Zwierzęca / Pastwiska
    if (
      b.typeId === 'livestock_farm' ||
      b.typeId === 'pasture_cattle' ||
      b.typeId === 'pasture_sheep'
    ) {
      const ls = st.livestockState;
      const sellerId = ls?.stageAssignments?.branch_sale;
      const hasSeller =
        Boolean(st.factorySellerHired) ||
        Boolean(sellerId && ls?.crew?.some((w) => w.id === sellerId));
      if (hasSeller) {
        const storage = ls?.storage;
        const herd = ls?.herd;
        const horsesSale = (herd?.horses || []).filter(
          (h) => !h.isDeceased && h.group === 'sale'
        ).length;

        const livestockItems: Array<{
          key: string;
          icon: string;
          name: string;
          val: number;
          unit: string;
          basePrice: number;
          unitSuffix: string;
        }> = [
          {
            key: 'manure',
            icon: '💩',
            name: 'Obornik naturalny',
            val: Math.max(0, Math.round(storage?.manureKg ?? 0) - committed.manure),
            unit: 'kg',
            basePrice: ls?.manurePricePer100Kg ?? 0.05,
            unitSuffix: '/ 100 kg',
          },
          {
            key: 'milk',
            icon: '🥛',
            name: 'Mleko świeże',
            val: Math.round(storage?.milkLiters ?? 0),
            unit: 'L',
            basePrice: ls?.milkPricePer100L ?? 18,
            unitSuffix: '/ 100 L',
          },
          {
            key: 'beef',
            icon: '🥩',
            name: 'Wołowina',
            val: Math.round(storage?.beefKg ?? 0),
            unit: 'kg',
            basePrice: 28,
            unitSuffix: '/ 50 kg',
          },
          {
            key: 'mutton',
            icon: '🍖',
            name: 'Baranina',
            val: Math.round(storage?.muttonKg ?? 0),
            unit: 'kg',
            basePrice: 22,
            unitSuffix: '/ 50 kg',
          },
          {
            key: 'wool',
            icon: '🧶',
            name: 'Wełna owcza',
            val: Math.round(storage?.woolKg ?? 0),
            unit: 'kg',
            basePrice: ls?.woolPricePer50Kg ?? 34,
            unitSuffix: '/ 50 kg',
          },
          {
            key: 'leather',
            icon: '🥾',
            name: 'Skóry surowe',
            val: Math.round(storage?.leatherPcs ?? 0),
            unit: 'szt.',
            basePrice: 16,
            unitSuffix: '/ 10 szt.',
          },
          {
            key: 'horses_sale',
            icon: '🐎',
            name: 'Konie robocze (na sprzedaż)',
            val: horsesSale,
            unit: 'szt.',
            basePrice: ls?.horseSalePrice ?? 80,
            unitSuffix: '/ szt.',
          },
          {
            key: 'cattle_sale',
            icon: '🐄',
            name: 'Bydło (na sprzedaż)',
            val: herd?.cattleForSale ?? 0,
            unit: 'szt.',
            basePrice: ls?.cattleSalePrice ?? 65,
            unitSuffix: '/ szt.',
          },
          {
            key: 'sheep_sale',
            icon: '🐑',
            name: 'Owce (na sprzedaż)',
            val: herd?.sheepForSale ?? 0,
            unit: 'szt.',
            basePrice: ls?.sheepSalePrice ?? 28,
            unitSuffix: '/ szt.',
          },
        ];

        for (const item of livestockItems) {
          if (item.val <= 0) continue;
          out.push({
            id: `${b.id}_${item.key}`,
            buildingId: b.id,
            buildingTypeId: b.typeId,
            category: 'livestock',
            icon: item.icon,
            productName: item.name,
            producerName,
            companyName,
            stockValue: item.val,
            unit: item.unit,
            qualityPct: 82,
            brandLevel: 0,
            ...makeDepotPriceLabels(item.basePrice, item.unitSuffix),
            deliveryReady: true,
          });
        }
      }
    }
  }

  return out;
}

export function getRuralDepotAvailabilityForBuilding(
  supplier: WorldSupplierBuilding,
  st?: BuildingState,
  allWorldBuildings?: WorldSupplierBuilding[],
  allBuildingsState?: Record<string, BuildingState>
): { hasSeller: boolean; stockUnits: number; isAvailable: boolean; stockLabel: string } {
  if (!st) {
    return { hasSeller: false, stockUnits: 0, isAvailable: false, stockLabel: '0' };
  }
  const offers = collectRuralDepotOffers(
    allWorldBuildings || [supplier],
    allBuildingsState || { [supplier.id]: st }
  ).filter((o) => o.buildingId === supplier.id);
  if (offers.length === 0) {
    return { hasSeller: false, stockUnits: 0, isAvailable: false, stockLabel: '0' };
  }
  const totalUnits = offers.reduce((sum, o) => sum + o.stockValue, 0);
  const firstUnit = offers[0].unit;
  return {
    hasSeller: true,
    stockUnits: totalUnits,
    isAvailable: totalUnits > 0,
    stockLabel: `${Math.round(totalUnits)} ${firstUnit}`,
  };
}
