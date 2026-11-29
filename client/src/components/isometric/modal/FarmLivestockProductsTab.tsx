import React from 'react';
import type { BuildingState, PlacedBuilding } from '../types';
import { countAttachedRuralPlantFields } from '../pastureTopology';
import type { WorldSupplierBuilding } from './industrySupplyConfig';
import {
  createDefaultFarmCapitalismState,
  CROPS_CONFIG,
  getGrainSiloCapacityKg,
  getManureBinCapacityKg,
  getStrawStackCapacityKg,
  type CropType,
} from './farmGridTypes';
import { createDefaultLivestockState } from './livestock/livestockTypes';
import { loadGameParameters } from '../admin/gameParameters';
import { computeFarmYieldSummary } from './farmYieldMath';

interface FarmLivestockProductsTabProps {
  building: PlacedBuilding;
  buildingState: BuildingState;
  allWorldBuildings: WorldSupplierBuilding[];
  buildingsState: Record<string, BuildingState>;
}

interface ProductRow {
  id: string;
  icon: string;
  name: string;
  quantityValue: number;
  capacityValue: number;
  quantityLabel: string;
  capacityLabel: string;
  demandValue?: number;
  demandLabel?: string;
  markerPrefix?: string;
  qualityPercent: number;
  brand: number;
  avgBrand: number;
  unitPriceLabel: string;
}

const ProductTable: React.FC<{ title: string; badge: string; rows: ProductRow[] }> = ({
  title,
  badge,
  rows,
}) => (
  <div className="bg-stone-900/85 border border-stone-800 rounded-2xl p-3 space-y-2">
    <div className="flex items-center justify-between gap-2">
      <h4 className="text-xs font-bold text-amber-300 uppercase tracking-wider">{title}</h4>
      <span className="text-[10px] font-mono text-stone-400">{badge}</span>
    </div>
    <div className="overflow-x-auto rounded-xl border border-stone-800">
      <table className="w-full text-left text-xs font-mono border-collapse">
        <thead>
          <tr className="bg-stone-950 text-stone-400 border-b border-stone-800 text-[11px]">
            <th className="py-1.5 px-2.5">Produkt</th>
            <th className="py-1.5 px-2.5 min-w-[155px]">Aktualna ilość</th>
            <th className="py-1.5 px-2.5">Jakość</th>
            <th className="py-1.5 px-2.5">Marka</th>
            <th className="py-1.5 px-2.5">Średnia marka</th>
            <th className="py-1.5 px-2.5">Cena jednostkowa</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => {
            const isZero = r.quantityValue <= 0;
            const pct =
              r.capacityValue > 0
                ? Math.min(100, Math.round((r.quantityValue / r.capacityValue) * 100))
                : 0;
            const demandPct =
              typeof r.demandValue === 'number' && r.demandValue > 0 && r.capacityValue > 0
                ? Math.min(100, Math.round((r.demandValue / r.capacityValue) * 1000) / 10)
                : null;
            return (
              <tr key={r.id} className="border-b border-stone-800/60 last:border-b-0 hover:bg-stone-950/50">
                <td className="py-1.5 px-2.5 text-amber-100 font-semibold whitespace-nowrap">
                  {r.icon} {r.name}
                </td>
                <td className="py-1.5 px-2.5">
                  <div className="flex items-center justify-between gap-2 text-[11px]">
                    <span className={`font-bold whitespace-nowrap ${isZero ? 'text-rose-400' : 'text-emerald-300'}`}>
                      {r.quantityLabel}
                    </span>
                    <span className="text-[9px] text-stone-400 whitespace-nowrap">
                      / {r.capacityLabel} ({pct}%)
                    </span>
                  </div>
                  <div className="relative w-full h-2 bg-stone-800 rounded-full mt-1">
                    <div
                      className={`h-full rounded-full transition-all ${
                        isZero ? 'bg-rose-500/60' : pct >= 85 ? 'bg-amber-400' : 'bg-emerald-500'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                    {demandPct !== null && (
                      <div
                        title={r.demandLabel ? `${r.markerPrefix ?? 'Zapotrzebowanie'}: ${r.demandLabel}` : undefined}
                        className="absolute -top-0.5 -bottom-0.5 w-[2px] bg-rose-500 shadow-[0_0_4px_rgba(244,63,94,0.9)] pointer-events-none"
                        style={{ left: `calc(${demandPct}% - 1px)` }}
                      />
                    )}
                  </div>
                  {r.demandLabel && (
                    <div className="mt-1 flex items-center gap-1 text-[10px] font-mono text-rose-400 font-semibold">
                      <span className="inline-block w-2 h-0.5 bg-rose-500" />
                      <span>{r.markerPrefix ?? 'Zapotrzebowanie'}: {r.demandLabel}</span>
                    </div>
                  )}
                </td>
                <td className="py-1.5 px-2.5 text-sky-300">{r.qualityPercent}%</td>
                <td className="py-1.5 px-2.5 text-amber-200">{r.brand}/100</td>
                <td className="py-1.5 px-2.5 text-stone-300">{r.avgBrand.toFixed(1)}/100</td>
                <td className="py-1.5 px-2.5 text-amber-300 font-bold whitespace-nowrap">{r.unitPriceLabel}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  </div>
);

export const FarmLivestockProductsTab: React.FC<FarmLivestockProductsTabProps> = ({
  building,
  buildingState,
  allWorldBuildings,
  buildingsState,
}) => {
  const isRuralPlant =
    building.typeId === 'wheat_farm' ||
    building.typeId === 'flax_farm' ||
    building.typeId === 'hop_farm' ||
    building.typeId.startsWith('orchard') ||
    building.typeId === 'rubber_plantation' ||
    building.typeId === 'tobacco_plantation' ||
    building.typeId === 'cotton_plantation' ||
    building.typeId === 'sugar_beet_farm';

  if (isRuralPlant) {
    const farm = buildingState.farmCapitalism || createDefaultFarmCapitalismState();
    const farms = allWorldBuildings.filter((b) => b.typeId === building.typeId);
    const activeCropId = farm.cropType || 'pszenica';

    const attachedFields = countAttachedRuralPlantFields(building, allWorldBuildings);
    const farmYield = computeFarmYieldSummary(
      farm,
      attachedFields,
      false,
      undefined,
      undefined,
      building.typeId
    );
    const seedReserveKg = Math.round(300 * farmYield.totalHectares);
    const siloCapKg = getGrainSiloCapacityKg(farm.siloLevel, attachedFields);
    const strawCapKg = getStrawStackCapacityKg(farm.strawLevel);
    const manureCapKg = getManureBinCapacityKg(farm.manureLevel);

    const avgGrainBrand =
      farms.length > 0
        ? farms.reduce((s, f) => s + (buildingsState[f.id]?.farmCapitalism?.grainBrandLevel ?? 0), 0) / farms.length
        : (farm.grainBrandLevel ?? 0);
    const avgStrawBrand =
      farms.length > 0
        ? farms.reduce((s, f) => s + (buildingsState[f.id]?.farmCapitalism?.strawBrandLevel ?? 0), 0) / farms.length
        : (farm.strawBrandLevel ?? 0);
    const avgManureBrand =
      farms.length > 0
        ? farms.reduce((s, f) => s + (buildingsState[f.id]?.farmCapitalism?.manureBrandLevel ?? 0), 0) / farms.length
        : (farm.manureBrandLevel ?? 0);

    const grainQuality = farm.grainQualityPercent ?? 78;
    const grainBrand = farm.grainBrandLevel ?? 0;

    const getGrainQty = (cropId: CropType): number =>
      farm.grainStockKg?.[cropId] ?? (cropId === 'pszenica' ? farm.wheatStockKg ?? 0 : 0);

    const PLANTATION_PROD_META: Record<string, { icon: string; name: string; price: number }> = {
      rubber_plantation: { icon: '🌳', name: 'Kauczuk naturalny', price: 210 },
      tobacco_plantation: { icon: '🍂', name: 'Tytoń szlachetny', price: 240 },
      cotton_plantation: { icon: '☁️', name: 'Bawełna włóknista', price: 195 },
      sugar_beet_farm: { icon: '🎋', name: 'Trzcina cukrowa', price: 90 },
    };
    const plantProd = PLANTATION_PROD_META[building.typeId];

    const producedRows: ProductRow[] = plantProd
      ? [
          {
            id: building.typeId,
            icon: plantProd.icon,
            name: plantProd.name,
            quantityValue: getGrainQty(activeCropId),
            capacityValue: siloCapKg,
            quantityLabel: `${getGrainQty(activeCropId).toLocaleString()} kg`,
            capacityLabel: `${(siloCapKg / 1000).toFixed(0)} t`,
            qualityPercent: grainQuality,
            brand: grainBrand,
            avgBrand: avgGrainBrand,
            unitPriceLabel: `£ ${plantProd.price.toFixed(2)} / t`,
          },
        ]
      : (['pszenica', 'zyto', 'jeczmien'] as CropType[]).map((cropId) => {
          const cfg = CROPS_CONFIG[cropId];
          const qty = getGrainQty(cropId);
          const price =
            cropId === activeCropId
              ? (farm.grainSalePricePerTon ?? cfg.marketPricePerTon)
              : cfg.marketPricePerTon;
          return {
            id: cropId,
            icon: cfg.icon,
            name: cfg.name,
            quantityValue: qty,
            capacityValue: siloCapKg,
            quantityLabel: `${qty.toLocaleString()} kg`,
            capacityLabel: `${(siloCapKg / 1000).toFixed(0)} t`,
            ...(cropId === activeCropId
              ? {
                  demandValue: seedReserveKg,
                  markerPrefix: 'Rezerwa zasiewowa',
                  demandLabel: `${seedReserveKg.toLocaleString('pl-PL')} kg`,
                }
              : {}),
            qualityPercent: grainQuality,
            brand: grainBrand,
            avgBrand: avgGrainBrand,
            unitPriceLabel: `£ ${price.toFixed(2)} / t`,
          };
        });

    if (!plantProd) {
      const strawQty = farm.strawStockKg ?? 0;
      producedRows.push({
        id: 'straw',
        icon: '🌾',
        name: 'Słoma / Ściółka zbożowa',
        quantityValue: strawQty,
        capacityValue: strawCapKg,
        quantityLabel: `${strawQty.toLocaleString()} kg`,
        capacityLabel: `${(strawCapKg / 1000).toFixed(0)} t`,
        qualityPercent: farm.strawQualityPercent ?? 80,
        brand: farm.strawBrandLevel ?? 0,
        avgBrand: avgStrawBrand,
        unitPriceLabel: `£ ${(farm.strawPricePerTon ?? 60).toFixed(2)} / t`,
      });
    }

    const manureQty = farm.manureStockKg ?? 0;
    const toolsRequiredYear = Math.max(10, Math.round(farmYield.totalHectares * 10));
    const toolsStock = farm.toolsStockCount ?? 0;
    const orderedRows: ProductRow[] =
      building.typeId === 'rubber_plantation'
        ? [
            {
              id: 'narzedzia',
              icon: '🛠️',
              name: 'Narzędzia (noże i kubki)',
              quantityValue: toolsStock,
              capacityValue: Math.max(toolsRequiredYear * 2, toolsStock || 100),
              quantityLabel: `${toolsStock.toLocaleString()} szt.${
                farm.toolsOrder ? ` (+${farm.toolsOrder.annualQuantity}/rok)` : ''
              }`,
              capacityLabel: `${toolsRequiredYear} szt./rok`,
              qualityPercent: 90,
              brand: 0,
              avgBrand: 0,
              unitPriceLabel: '£ 12.00 / szt.',
            },
          ]
        : [
            {
              id: 'manure',
              icon: '💩',
              name: 'Obornik naturalny',
              quantityValue: manureQty,
              capacityValue: manureCapKg,
              quantityLabel: `${manureQty.toLocaleString()} kg${
                farm.manureOrder ? ` (+${farm.manureOrder.monthlyQuantityKg}/msc)` : ''
              }`,
              capacityLabel: `${(manureCapKg / 1000).toFixed(0)} t`,
              qualityPercent: farm.manureQualityPercent ?? 82,
              brand: farm.manureBrandLevel ?? 0,
              avgBrand: avgManureBrand,
              unitPriceLabel: `£ ${(farm.manurePricePer100Kg ?? 12).toFixed(2)} / 100 kg`,
            },
          ];

    return (
      <div className="space-y-3">
        <ProductTable
          title="🌾 Produkty Wytwarzane na Farmie"
          badge={`${producedRows.length} pozycji`}
          rows={producedRows}
        />
        <ProductTable
          title="🛒 Produkty Zamawiane (Zaopatrzenie)"
          badge={`${orderedRows.length} pozycji`}
          rows={orderedRows}
        />
      </div>
    );
  }

  // FERMA ZWIERZĘCA
  const ls = buildingState.livestockState || createDefaultLivestockState();
  const livestockFarms = allWorldBuildings.filter((b) => b.typeId === 'livestock_farm');
  const brand = buildingState.productBrand ?? 45;
  const avgBrand =
    livestockFarms.length > 0
      ? livestockFarms.reduce((s, f) => s + (buildingsState[f.id]?.productBrand ?? 45), 0) / livestockFarms.length
      : brand;

  const horsesForSaleCount = (ls.herd.horses || []).filter((h) => h.group === 'sale').length || (ls.herd.horsesForSale ?? 0);
  const milkQty = ls.storage.milkLiters ?? 0;
  const woolQty = ls.storage.woolKg ?? 0;
  const manureQty = ls.storage.manureKg ?? 0;
  const cattleSaleQty = ls.herd.cattleForSale ?? 4;
  const sheepSaleQty = ls.herd.sheepForSale ?? 4;

  const producedRows: ProductRow[] = [
    {
      id: 'milk',
      icon: '🥛',
      name: 'Mleko świeże',
      quantityValue: milkQty,
      capacityValue: 2000,
      quantityLabel: `${milkQty.toLocaleString()} l`,
      capacityLabel: '2 000 l',
      qualityPercent: 82,
      brand,
      avgBrand,
      unitPriceLabel: `£ ${(ls.milkPricePer100L ?? 14).toFixed(2)} / 100 l`,
    },
    {
      id: 'wool',
      icon: '🧶',
      name: 'Wełna owcza',
      quantityValue: woolQty,
      capacityValue: 1000,
      quantityLabel: `${woolQty.toLocaleString()} kg`,
      capacityLabel: '1 000 kg',
      qualityPercent: 80,
      brand,
      avgBrand,
      unitPriceLabel: `£ ${(ls.woolPricePer50Kg ?? 24).toFixed(2)} / 50 kg`,
    },
    {
      id: 'manure',
      icon: '💩',
      name: 'Obornik naturalny',
      quantityValue: manureQty,
      capacityValue: 2000,
      quantityLabel: `${manureQty.toLocaleString()} kg`,
      capacityLabel: '2 000 kg',
      qualityPercent: 84,
      brand,
      avgBrand,
      unitPriceLabel: `£ ${(ls.manurePricePer100Kg ?? 12).toFixed(2)} / 100 kg`,
    },
    {
      id: 'horses',
      icon: '🐎',
      name: 'Konie (na sprzedaż)',
      quantityValue: horsesForSaleCount,
      capacityValue: 20,
      quantityLabel: `${horsesForSaleCount} szt.`,
      capacityLabel: '20 szt.',
      qualityPercent: 85,
      brand,
      avgBrand,
      unitPriceLabel: `£ ${(ls.horseSalePrice ?? 85).toFixed(2)} / szt.`,
    },
    {
      id: 'cattle',
      icon: '🐄',
      name: 'Bydło (na sprzedaż)',
      quantityValue: cattleSaleQty,
      capacityValue: 20,
      quantityLabel: `${cattleSaleQty} szt.`,
      capacityLabel: '20 szt.',
      qualityPercent: 82,
      brand,
      avgBrand,
      unitPriceLabel: `£ ${(ls.cattleSalePrice ?? 65).toFixed(2)} / szt.`,
    },
    {
      id: 'sheep',
      icon: '🐑',
      name: 'Owce (na sprzedaż)',
      quantityValue: sheepSaleQty,
      capacityValue: 30,
      quantityLabel: `${sheepSaleQty} szt.`,
      capacityLabel: '30 szt.',
      qualityPercent: 80,
      brand,
      avgBrand,
      unitPriceLabel: `£ ${(ls.sheepSalePrice ?? 28).toFixed(2)} / szt.`,
    },
  ];

  const feedQty = ls.supplies?.feedGrainKg ?? 0;
  const strawQty = ls.supplies?.strawBeddingKg ?? 0;
  const livestockParams = loadGameParameters();
  const feedCapKg = livestockParams.grainSiloBaseCapacityKg || 50000;
  const strawCapKg = livestockParams.strawStackBaseCapacityKg || 20000;

  const species = ls.activeSpecies || 'cattle';
  const h = ls.herd;
  const activeHorses = (h.horses || []).filter((x) => !x.isDeceased);
  const recoveringHorses = activeHorses.filter((x) => (x.vitalityPercent ?? 100) < 100).length;
  const animalCount =
    species === 'horses'
      ? activeHorses.length || (h.adultDraftHorses ?? 10) + (h.growingFoalsCount ?? 4) + (h.horsesForSale ?? 2)
      : species === 'cattle'
      ? (h.milkingGroupCows || 0) + (h.growingGroupCalves || 0) + (h.cattleForSale ?? 4)
      : species === 'sheep'
      ? (h.adultSheepCount || 0) + (h.growingLambsCount || 0) + (h.sheepForSale ?? 4)
      : (h.adultHensCount ?? 20) + (h.growingChicksCount ?? 10);

  const monthlyFeedNeedKg =
    (species === 'horses'
      ? (animalCount + recoveringHorses) * (livestockParams.horseDailyFeedKg || 10)
      : species === 'cattle'
      ? animalCount * 8
      : animalCount * 2) * 30;
  const monthlyStrawNeedKg = species === 'horses' ? animalCount * 15 * 30 : 0;

  const orderedRows: ProductRow[] = [
    {
      id: 'feed',
      icon: '🌾',
      name: 'Pasza zbożowa',
      quantityValue: feedQty,
      capacityValue: feedCapKg,
      quantityLabel: `${feedQty.toLocaleString()} kg${
        ls.feedOrder ? ` (+${ls.feedOrder.monthlyQuantityKg}/msc)` : ''
      }`,
      capacityLabel: `${feedCapKg.toLocaleString('pl-PL')} kg`,
      demandValue: monthlyFeedNeedKg,
      demandLabel: `${monthlyFeedNeedKg.toLocaleString('pl-PL')} kg/msc`,
      qualityPercent: 78,
      brand: 0,
      avgBrand: 0,
      unitPriceLabel: '£ 10.00 / 100 kg',
    },
    {
      id: 'straw',
      icon: '🛏️',
      name: 'Ściółka (słoma)',
      quantityValue: strawQty,
      capacityValue: strawCapKg,
      quantityLabel: `${strawQty.toLocaleString()} kg${
        ls.strawOrder ? ` (+${ls.strawOrder.monthlyQuantityKg}/msc)` : ''
      }`,
      capacityLabel: `${strawCapKg.toLocaleString('pl-PL')} kg`,
      demandValue: monthlyStrawNeedKg,
      demandLabel: `${monthlyStrawNeedKg.toLocaleString('pl-PL')} kg/msc`,
      qualityPercent: 80,
      brand: 0,
      avgBrand: 0,
      unitPriceLabel: '£ 6.00 / 100 kg',
    },
  ];

  return (
    <div className="space-y-3">
      <ProductTable
        title="🐄 Produkty Wytwarzane na Fermie"
        badge={`${producedRows.length} pozycji`}
        rows={producedRows}
      />
      <ProductTable
        title="🛒 Produkty Zamawiane (Zaopatrzenie)"
        badge={`${orderedRows.length} pozycji`}
        rows={orderedRows}
      />
    </div>
  );
};
