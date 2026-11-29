import React, { useState } from 'react';
import type { BuildingState, PlacedBuilding } from '../types';
import { CATALOG } from '../catalog';
import type { UseGameClockReturn } from '../clock/useGameClock';
import { FRUITS_CONFIG } from './orchard/orchardTypes';
import type { ProductionChecklistResult } from './productionChecklist';
import { ProductionChecklistModal } from './BusinessSummaryTab';

interface BuildingModalHeaderProps {
  building: PlacedBuilding;
  buildingState: BuildingState;
  isFarm?: boolean;
  isOrchard: boolean;
  isMill?: boolean;
  isBakery?: boolean;
  isMine?: boolean;
  checklist?: ProductionChecklistResult;
  onGoToSummary?: () => void;
  clock?: UseGameClockReturn;
  onClose: () => void;
}

export const BuildingModalHeader: React.FC<BuildingModalHeaderProps> = ({
  building,
  buildingState,
  isOrchard,
  checklist,
  onGoToSummary,
  clock: _clock,
  onClose,
}) => {
  const [showChecklistModal, setShowChecklistModal] = useState(false);
  const firstWheatFarmer =
    building.typeId === 'wheat_farm'
      ? (buildingState.farmCapitalism?.crew || []).find(
          (w) => w.profession === 'farmer' || w.profession === 'all_rounder'
        )
      : undefined;
  const firstFarmerSurname = firstWheatFarmer
    ? firstWheatFarmer.name.trim().split(/\s+/).slice(-1)[0]
    : '';

  const PLANTATION_PREFIX: Record<string, string> = {
    rubber_plantation: 'Plantacja kauczuku',
    tobacco_plantation: 'Plantacja tytoniu',
    cotton_plantation: 'Plantacja bawełny',
    sugar_beet_farm: 'Plantacja trzciny cukrowej',
  };

  const displayName =
    building.typeId === 'livestock_farm' && building.name === 'Farma Bydła i Owiec'
      ? 'Farma Hodowlana'
      : building.typeId === 'wheat_farm' && building.name === 'Wielka Farma Zbożowa'
      ? firstFarmerSurname
        ? `Farma zbożowa ${firstFarmerSurname}`
        : 'Farma Zbożowa'
      : PLANTATION_PREFIX[building.typeId] && building.name.startsWith('Farma zbożowa')
      ? building.name.replace(/^Farma zbożowa/, PLANTATION_PREFIX[building.typeId])
      : building.name;

  const fullTitle =
    isOrchard && buildingState.orchardState?.isFruitLocked && buildingState.orchardState?.fruitType
      ? `${displayName} • ${FRUITS_CONFIG[buildingState.orchardState.fruitType]?.name || ''}`
      : displayName;

  const hasActiveWorkingHorses = (buildingState.ownedHorses || []).some((h) => !h.isDeceased);
  const isLivestockNoFeed =
    building.typeId === 'livestock_farm' &&
    (buildingState.livestockState?.supplies?.feedGrainKg ?? 0) <= 0;
  const isWorkingHorseNoFeed =
    hasActiveWorkingHorses && (buildingState.horseFeedStockKg ?? 0) <= 0;
  const isNoFeed = isLivestockNoFeed || isWorkingHorseNoFeed;
  const catItem = CATALOG.find((c) => c.typeId === building.typeId);
  const thumbSrc = catItem?.spriteBaseName
    ? `/sprites/assets_1880/${catItem.spriteBaseName}_norm.png`
    : null;

  return (
    <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-[#cfa154]/30 pb-3 mb-1 flex-shrink-0">
      <div className="flex flex-wrap items-center gap-3 min-w-0">
        {thumbSrc && (
          <div className="w-[200px] h-[120px] rounded-lg bg-stone-950/90 border border-[#cfa154]/50 overflow-hidden flex items-center justify-center shrink-0 shadow-sm p-1">
            <img
              src={thumbSrc}
              alt={fullTitle}
              className="w-full h-full object-contain"
            />
          </div>
        )}
        <h2 className="text-xl sm:text-2xl font-bold font-serif text-[#f7eedc] truncate">
          {fullTitle}
        </h2>
        {checklist &&
          (checklist.allPassed ? (
            <span
              title="Wszystkie warunki produkcji spełnione"
              className="w-6 h-6 rounded-full bg-emerald-500/20 border border-emerald-500 text-emerald-300 flex items-center justify-center text-xs font-bold shrink-0"
            >
              ✓
            </span>
          ) : (
            <button
              type="button"
              onClick={() => setShowChecklistModal(true)}
              title="Kliknij, aby zobaczyć niespełnione warunki produkcji"
              className="w-6 h-6 rounded-full bg-rose-500/20 hover:bg-rose-500/35 border border-rose-500 text-rose-300 flex items-center justify-center text-xs font-bold shrink-0 cursor-pointer transition-colors"
            >
              ✕
            </button>
          ))}
        {isNoFeed && (
          <span
            title="Brak paszy w magazynie — konie tracą zdrowie!"
            className="px-2 py-0.5 rounded-full bg-rose-500/20 border border-rose-500 text-rose-200 text-[11px] font-bold flex items-center gap-1 shrink-0"
          >
            <span>🌾</span>
            <span>Brak paszy</span>
          </span>
        )}
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <button
          onClick={onClose}
          className="w-8 h-8 rounded-full bg-stone-800 hover:bg-stone-700 text-stone-400 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
        >
          ✕
        </button>
      </div>
      {showChecklistModal && checklist && (
        <ProductionChecklistModal
          title={fullTitle}
          checklist={checklist}
          onClose={() => setShowChecklistModal(false)}
          onGoToSummary={() => {
            setShowChecklistModal(false);
            onGoToSummary?.();
          }}
        />
      )}
    </div>
  );
};
