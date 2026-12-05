import React from 'react';
import type { PlacedBuilding, TileDef, BuildingCatalogItem, BuildingState } from './types';
import { getBuildingGridDimensions, isBuildingAllowedOnMap, type MapType, type RegionId } from './mapConfig';
import {
  hasAdjacentDifferentResidentialType,
  hasBuildingPlacementCollision,
} from './cityAutoGrowth';
import {
  applyDirtRoadTiles,
  computeShortestDirtRoadToCity,
} from './ruralAutoRoad';
import {
  isPasture,
  canPlacePasture,
  isWheatField,
  canPlaceWheatField,
  isFlaxField,
  canPlaceFlaxField,
  isHopField,
  canPlaceHopField,
  isRubberField,
  canPlaceRubberField,
  isCottonField,
  canPlaceCottonField,
  isTobaccoField,
  canPlaceTobaccoField,
  isSugarCaneField,
  canPlaceSugarCaneField,
  isBuildingAdjacentToRoad,
  canDemolishBuildingWithPastureRules,
} from './pastureTopology';

interface UseCityActionsParams {
  placedBuildings: PlacedBuilding[];
  setPlacedBuildings: React.Dispatch<React.SetStateAction<PlacedBuilding[]>>;
  terrainTiles: Record<string, TileDef['type']>;
  setTerrainTiles: React.Dispatch<React.SetStateAction<Record<string, TileDef['type']>>>;
  roadOrientations: Record<string, 0 | 90>;
  setRoadOrientations: React.Dispatch<React.SetStateAction<Record<string, 0 | 90>>>;
  roadTypes: Record<string, 'curb' | 'seamless' | 'dirt' | 'railway' | 'cross'>;
  setRoadTypes: React.Dispatch<React.SetStateAction<Record<string, 'curb' | 'seamless' | 'dirt' | 'railway' | 'cross'>>>;
  gold: number;
  setGold: React.Dispatch<React.SetStateAction<number>>;
  mapType: MapType;
  region?: RegionId;
  gridSizeX: number;
  gridSizeY: number;
  setBuildingsState?: React.Dispatch<React.SetStateAction<Record<string, BuildingState>>>;
}

export function useCityActions(p: UseCityActionsParams) {
  const {
    placedBuildings,
    setPlacedBuildings,
    terrainTiles,
    setTerrainTiles,
    roadOrientations,
    setRoadOrientations,
    roadTypes,
    setRoadTypes,
    gold,
    setGold,
    mapType,
    region = 'london',
    gridSizeX,
    gridSizeY,
    setBuildingsState,
  } = p;

  const demolishBuilding = (buildingId: string): boolean => {
    const b = placedBuildings.find((x) => x.id === buildingId);
    if (!b) return false;

    const validation = canDemolishBuildingWithPastureRules(b, placedBuildings);
    if (!validation.allowed) {
      alert(validation.reason);
      return false;
    }

    setPlacedBuildings((prev) => prev.filter((x) => x.id !== buildingId));
    setGold((g) => g + Math.floor(b.cost * 0.5));
    return true;
  };

  const demolishRoad = (x: number, y: number) => {
    const key = `${x},${y}`;
    const subType = roadTypes[key] || 'curb';
    const refund = subType === 'dirt' ? 8 : 25;
    setTerrainTiles((prev) => ({ ...prev, [key]: 'grass' }));
    setRoadOrientations((prev) => {
      const next = { ...prev };
      delete next[key];
      return next;
    });
    setRoadTypes((prev) => {
      const next = { ...prev };
      delete next[key];
      return next;
    });
    setGold((g) => g + refund);
  };

  const clearForest = (x: number, y: number) => {
    setTerrainTiles((prev) => ({ ...prev, [`${x},${y}`]: 'grass' }));
    setGold((g) => g + 15);
  };

  const changeRoadType = (x: number, y: number, newType: 'curb' | 'seamless' | 'dirt' | 'railway' | 'cross') => {
    setRoadTypes((prev) => ({ ...prev, [`${x},${y}`]: newType }));
  };

  const rotateRoad = (x: number, y: number) => {
    const curOri = roadOrientations[`${x},${y}`] || 0;
    const newOri = curOri === 0 ? 90 : 0;
    setRoadOrientations((prev) => ({ ...prev, [`${x},${y}`]: newOri }));
  };

  const changeTerrainType = (x: number, y: number, newType: TileDef['type'], costDelta: number) => {
    setTerrainTiles((prev) => ({ ...prev, [`${x},${y}`]: newType }));
    setGold((g) => g + costDelta);
  };

  const buildOnCoord = (item: BuildingCatalogItem, rot: 0 | 90, coord: { x: number; y: number }): boolean => {
    // 1. Weryfikacja czy budynek jest dozwolony na aktywnej mapie i w aktywnym regionie
    if (!isBuildingAllowedOnMap(item.typeId, mapType, region)) {
      return false;
    }

    const { sizeX: curSizeX, sizeY: curSizeY } = getBuildingGridDimensions(item, mapType, rot);

    // 2. Walidacja sąsiedztwa pastwisk, pól pszenicy i pól lnu (styk krawędzią z fermą macierzystą lub innym satelitą)
    if (isPasture(item.typeId) && !canPlacePasture(coord, curSizeX, curSizeY, placedBuildings)) {
      return false;
    }
    if (isWheatField(item.typeId) && !canPlaceWheatField(coord, curSizeX, curSizeY, placedBuildings)) {
      return false;
    }
    if (isFlaxField(item.typeId) && !canPlaceFlaxField(coord, curSizeX, curSizeY, placedBuildings)) {
      return false;
    }
    if (isHopField(item.typeId) && !canPlaceHopField(coord, curSizeX, curSizeY, placedBuildings)) {
      return false;
    }
    if (isRubberField(item.typeId) && !canPlaceRubberField(coord, curSizeX, curSizeY, placedBuildings)) {
      return false;
    }
    if (isCottonField(item.typeId) && !canPlaceCottonField(coord, curSizeX, curSizeY, placedBuildings)) {
      return false;
    }
    if (isTobaccoField(item.typeId) && !canPlaceTobaccoField(coord, curSizeX, curSizeY, placedBuildings)) {
      return false;
    }
    if (isSugarCaneField(item.typeId) && !canPlaceSugarCaneField(coord, curSizeX, curSizeY, placedBuildings)) {
      return false;
    }

    // 2b. Zakaz stykania się różnych typów budynków mieszkalnych (min. 1 kratka odstępu)
    if (
      hasAdjacentDifferentResidentialType(
        coord.x,
        coord.y,
        curSizeX,
        curSizeY,
        item.typeId,
        placedBuildings
      )
    ) {
      return false;
    }

    // 3. Walidacja przylegania do drogi: każdy budynek (poza samą drogą, polami/pastwiskami oraz metropolią) musi przylegać do drogi
    const isRoadItem = item.typeId.startsWith('road') || item.roadSubType !== undefined;
    const isAgriculturalModule =
      isPasture(item.typeId) ||
      isWheatField(item.typeId) ||
      isFlaxField(item.typeId) ||
      isHopField(item.typeId) ||
      isRubberField(item.typeId) ||
      isCottonField(item.typeId) ||
      isTobaccoField(item.typeId) ||
      isSugarCaneField(item.typeId);
    const isRoadExempt =
      mapType === 'rural' ||
      isRoadItem ||
      isAgriculturalModule ||
      item.typeId === 'city_miniature' ||
      item.typeId === 'oak' ||
      item.typeId.startsWith('park_');
    if (!isRoadExempt && !isBuildingAdjacentToRoad(coord, curSizeX, curSizeY, terrainTiles)) {
      return false;
    }

    // Walidacja Wyrębu Drewna: można postawić WYŁĄCZNIE na lesie (min. 1 pole leśne pod parcelą)
    let woodcutterForestTiles = 0;
    if (item.typeId === 'woodcutter') {
      for (let tx = coord.x; tx < coord.x + curSizeX; tx++) {
        for (let ty = coord.y; ty < coord.y + curSizeY; ty++) {
          if (terrainTiles[`${tx},${ty}`]?.startsWith('forest')) {
            woodcutterForestTiles++;
          }
        }
      }
      if (woodcutterForestTiles === 0) {
        return false;
      }
    }

    const isCollision = hasBuildingPlacementCollision(
      coord.x,
      coord.y,
      curSizeX,
      curSizeY,
      placedBuildings,
      isRoadItem
    );

    const minWaterX = mapType === 'rural' ? 2 : 1;
    const isWaterOrOut =
      coord.x <= minWaterX ||
      coord.x + curSizeX > gridSizeX ||
      coord.y < 0 ||
      coord.y + curSizeY > gridSizeY;

    if (isRoadItem) {
      if (isWaterOrOut || isCollision || gold < item.cost) return false;
      setTerrainTiles((prev) => ({ ...prev, [`${coord.x},${coord.y}`]: 'road' }));
      setRoadOrientations((prev) => ({ ...prev, [`${coord.x},${coord.y}`]: rot }));
      setRoadTypes((prev) => ({ ...prev, [`${coord.x},${coord.y}`]: item.roadSubType || 'curb' }));
      setGold((g) => g - item.cost);
      return true;
    }

    let isOnRoad = false;
    for (let tx = coord.x; tx < coord.x + curSizeX; tx++) {
      for (let ty = coord.y; ty < coord.y + curSizeY; ty++) {
        if (terrainTiles[`${tx},${ty}`] === 'road') isOnRoad = true;
      }
    }

    if (!isCollision && !isWaterOrOut && !isOnRoad && gold >= item.cost) {
      // Automatyczne wycięcie / wykarczowanie lasu pod nowym budynkiem (poza Wyrębem Drewna, który czerpie z lasu pod sobą)
      if (item.typeId !== 'woodcutter') {
        setTerrainTiles((prev) => {
          let hasForest = false;
          for (let tx = coord.x; tx < coord.x + curSizeX; tx++) {
            for (let ty = coord.y; ty < coord.y + curSizeY; ty++) {
              if (prev[`${tx},${ty}`]?.startsWith('forest')) {
                hasForest = true;
                break;
              }
            }
            if (hasForest) break;
          }

          if (!hasForest) return prev;

          const next = { ...prev };
          for (let tx = coord.x; tx < coord.x + curSizeX; tx++) {
            for (let ty = coord.y; ty < coord.y + curSizeY; ty++) {
              if (next[`${tx},${ty}`]?.startsWith('forest')) {
                next[`${tx},${ty}`] = 'grass';
              }
            }
          }
          return next;
        });
      }

      const newBuildingId = `${item.typeId}_${Date.now()}`;
      if (item.typeId === 'woodcutter' && setBuildingsState) {
        const maxRural = 32;
        const eff = Math.min(100, Math.round((woodcutterForestTiles / maxRural) * 100));
        setBuildingsState((prev) => ({
          ...prev,
          [newBuildingId]: {
            woodcutterForestTiles,
            woodcutterEfficiency: eff,
            woodcutterStock: 0,
          },
        }));
      }

      setPlacedBuildings((prev) => [
        ...prev,
        {
          id: newBuildingId,
          typeId: item.typeId,
          name: item.name,
          x: coord.x,
          y: coord.y,
          sizeX: curSizeX,
          sizeY: curSizeY,
          rotation: rot,
          cost: item.cost,
        },
      ]);

      if (mapType === 'rural' && !isAgriculturalModule && item.typeId !== 'city_miniature') {
        const roadResult = computeShortestDirtRoadToCity({
          buildingCoord: coord,
          sizeX: curSizeX,
          sizeY: curSizeY,
          placedBuildings,
          terrainTiles,
          gridSizeX,
          gridSizeY,
          minWaterX,
        });
        applyDirtRoadTiles(roadResult, setTerrainTiles, setRoadOrientations, setRoadTypes);
      }

      setGold((g) => g - item.cost);
      return true;
    }
    return false;
  };

  return {
    demolishBuilding,
    demolishRoad,
    clearForest,
    changeRoadType,
    rotateRoad,
    changeTerrainType,
    buildOnCoord,
  };
}
