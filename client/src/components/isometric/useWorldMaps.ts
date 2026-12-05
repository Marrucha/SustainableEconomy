import { useEffect, useState } from 'react';
import { loadPersistedState, savePersistedState } from './gamePersistence';
import type { TileDef, PlacedBuilding } from './types';
import type { MapType, MapGeometry, RegionId } from './mapConfig';
import { CITY_GEOMETRY, RURAL_GEOMETRY } from './mapConfig';
import {
  createInitialCityTerrain,
  INITIAL_CITY_BUILDINGS,
  createInitialRuralTerrain,
  INITIAL_RURAL_BUILDINGS,
} from './initialWorld';
import {
  createInitialMumbaiCityTerrain,
  INITIAL_MUMBAI_CITY_BUILDINGS,
  createInitialMumbaiRuralTerrain,
  INITIAL_MUMBAI_RURAL_BUILDINGS,
} from './mumbaiInitialWorld';
import {
  ensureCitySpaceFor3x3,
  placeCityBuildingWithAutoExpand,
  type CityExpandSide,
} from './cityAutoGrowth';

export interface WorldMapData {
  gridSizeX: number;
  gridSizeY: number;
  terrainTiles: Record<string, TileDef['type']>;
  roadOrientations: Record<string, 0 | 90>;
  roadTypes: Record<string, 'curb' | 'seamless' | 'dirt' | 'railway' | 'cross'>;
  placedBuildings: PlacedBuilding[];
  nextExpandSide?: CityExpandSide;
}

export function useWorldMaps() {
  const [currentMap, setCurrentMap] = useState<MapType>('city');
  const [activeRegion, setActiveRegion] = useState<RegionId>(() =>
    loadPersistedState<RegionId>('activeRegion', 'london')
  );
  const [cityPlayersCount, setCityPlayersCount] = useState<number>(() =>
    loadPersistedState('cityPlayersCount', 1)
  );

  // Stan mapy miejskiej (dynamiczny rozmiar siatki, powiększa się z 3 stron przy braku miejsca 3x3)
  const [cityData, setCityData] = useState<WorldMapData>(() => {
    const loaded = loadPersistedState<WorldMapData>('cityData', {
      gridSizeX: CITY_GEOMETRY.gridSizeX,
      gridSizeY: CITY_GEOMETRY.gridSizeY,
      terrainTiles: createInitialCityTerrain(),
      roadOrientations: { '13,23': 0 },
      roadTypes: { '13,23': 'railway' },
      placedBuildings: INITIAL_CITY_BUILDINGS,
    });
    const nextTerrain = { ...loaded.terrainTiles };
    const nextRoadOrientations = { ...loaded.roadOrientations };
    const nextRoadTypes = { ...loaded.roadTypes };
    if (nextTerrain['13,23'] !== 'road' || !nextRoadTypes['13,23']) {
      nextTerrain['13,23'] = 'road';
      nextRoadTypes['13,23'] = 'railway';
      nextRoadOrientations['13,23'] = 0;
    }
    for (const key of ['8,9', '9,9', '10,9', '7,6', '7,7', '7,8']) {
      if (nextTerrain[key] === 'grass') nextTerrain[key] = 'road';
    }
    for (const key of ['7,10', '7,11', '7,12']) {
      if (nextTerrain[key] === 'road') nextTerrain[key] = 'grass';
    }
    const migratedBuildings = loaded.placedBuildings
      .filter((b) => b.id !== 'building_depot_init')
      .map((b) => {
      if (b.typeId === 'cathedral') {
        if (b.id === 'cathedral_init' && (b.x !== 6 || b.y !== 10 || b.sizeX !== 5 || b.sizeY !== 3)) {
          return { ...b, x: 6, y: 10, sizeX: 5, sizeY: 3, rotation: 90 as const };
        }
        if (b.sizeX === 2 || b.sizeY === 2) {
          return { ...b, sizeX: 5, sizeY: 3, rotation: 90 as const };
        }
      }
      if ((b.id === 'hospital_init' || b.id === 'pumping_station_init') && b.rotation !== 90) {
        return { ...b, rotation: 90 as const };
      }
      if (b.id === 'trade_ship_init' && (b.sizeX !== 2 || b.sizeY !== 5)) {
        return { ...b, sizeX: 2, sizeY: 5 };
      }
      if (b.id === 'park_init' && b.x === 11 && b.y === 8 && b.typeId !== 'park_nelson') {
        return { ...b, typeId: 'park_nelson', name: 'Pomnik Nelsona', cost: 2800 };
      }
      if (b.id === 'park_init_11_7' && b.x === 11 && b.y === 7 && b.typeId !== 'oak') {
        return { ...b, typeId: 'oak', name: 'Park z Dębem', cost: 1500 };
      }
      return b;
    });
    const hasShip = migratedBuildings.some((b) => b.typeId === 'trade_ship');
    const hasRectory = migratedBuildings.some((b) => b.typeId === 'rectory_monastery');
    let finalBuildings = migratedBuildings;
    if (!hasShip) {
      const ship = INITIAL_CITY_BUILDINGS.find((b) => b.typeId === 'trade_ship');
      if (ship) finalBuildings = [ship, ...finalBuildings];
    }
    if (!hasRectory) {
      const rectory = INITIAL_CITY_BUILDINGS.find((b) => b.typeId === 'rectory_monastery');
      if (rectory) finalBuildings = [...finalBuildings, rectory];
    }
    const depotInit = INITIAL_CITY_BUILDINGS.find((b) => b.id === 'rural_depot_init');
    if (depotInit && !finalBuildings.some((b) => b.id === depotInit.id)) {
      const collides = finalBuildings.some(
        (b) =>
          depotInit.x < b.x + b.sizeX &&
          depotInit.x + depotInit.sizeX > b.x &&
          depotInit.y < b.y + b.sizeY &&
          depotInit.y + depotInit.sizeY > b.y
      );
      if (!collides) finalBuildings = [...finalBuildings, depotInit];
    }
    const bankInit = INITIAL_CITY_BUILDINGS.find((b) => b.id === 'bank_init');
    if (bankInit && !finalBuildings.some((b) => b.id === bankInit.id)) {
      const collides = finalBuildings.some(
        (b) =>
          bankInit.x < b.x + b.sizeX &&
          bankInit.x + bankInit.sizeX > b.x &&
          bankInit.y < b.y + b.sizeY &&
          bankInit.y + bankInit.sizeY > b.y
      );
      if (!collides) finalBuildings = [...finalBuildings, bankInit];
    }
    for (const park of INITIAL_CITY_BUILDINGS.filter((b) => b.id.startsWith('park_init_'))) {
      if (!finalBuildings.some((b) => b.id === park.id || (b.x <= park.x && park.x < b.x + b.sizeX && b.y <= park.y && park.y < b.y + b.sizeY))) {
        finalBuildings = [...finalBuildings, park];
      }
    }
    return { ...loaded, terrainTiles: nextTerrain, roadOrientations: nextRoadOrientations, roadTypes: nextRoadTypes, placedBuildings: finalBuildings };
  });

  // Stan mapy wiejskiej (z usunięciem przestarzałej mniejszej plantacji kauczuku 4x4 z dawnych zapisów)
  const [ruralData, setRuralData] = useState<WorldMapData>(() => {
    const loaded = loadPersistedState<WorldMapData>('ruralData', {
      gridSizeX: RURAL_GEOMETRY.gridSizeX,
      gridSizeY: RURAL_GEOMETRY.gridSizeY,
      terrainTiles: createInitialRuralTerrain(),
      roadOrientations: {},
      roadTypes: {},
      placedBuildings: INITIAL_RURAL_BUILDINGS,
    });
    const PLANTATION_NAME_FIX: Record<string, string> = {
      rubber_plantation: 'Plantacja kauczuku',
      tobacco_plantation: 'Plantacja tytoniu',
      cotton_plantation: 'Plantacja bawełny',
      sugar_beet_farm: 'Plantacja trzciny cukrowej',
    };
    return {
      ...loaded,
      placedBuildings: loaded.placedBuildings
        .filter(
          (b) =>
            !(b.typeId === 'rubber_plantation' && (b.sizeX < 6 || b.sizeY < 6)) &&
            !(b.typeId === 'cotton_plantation' && (b.sizeX < 6 || b.sizeY < 8))
        )
        .map((b) =>
          PLANTATION_NAME_FIX[b.typeId] && b.name.startsWith('Farma zbożowa')
            ? { ...b, name: b.name.replace(/^Farma zbożowa/, PLANTATION_NAME_FIX[b.typeId]) }
            : b
        ),
    };
  });

  const [mumbaiCityData, setMumbaiCityData] = useState<WorldMapData>(() => {
    const loaded = loadPersistedState<WorldMapData>('mumbaiCityData', {
      gridSizeX: CITY_GEOMETRY.gridSizeX,
      gridSizeY: CITY_GEOMETRY.gridSizeY,
      terrainTiles: createInitialMumbaiCityTerrain(),
      roadOrientations: {},
      roadTypes: {},
      placedBuildings: INITIAL_MUMBAI_CITY_BUILDINGS,
    });
    const migratedBuildings = loaded.placedBuildings
      .filter((b) => b.id !== 'mumbai_workers_shacks_init')
      .map((b) => {
      if (b.id === 'mumbai_town_hall_init' && (b.typeId !== 'colonial_factory' || b.sizeX !== 3 || b.sizeY !== 3)) {
        return { ...b, typeId: 'colonial_factory', sizeX: 3, sizeY: 3, cost: 15000 };
      }
      if (b.id === 'mumbai_workers_init' && (b.typeId !== 'tenement_mumbai' || b.sizeX !== 2 || b.sizeY !== 1)) {
        return { ...b, typeId: 'tenement_mumbai', name: 'Kamienica Mieszczańska (Mumbaj)', sizeX: 2, sizeY: 1, rotation: 90 as const, cost: 2600 };
      }
      if (b.id === 'mumbai_church_init' && (b.x !== 8 || b.y !== 7 || b.sizeX !== 3 || b.sizeY !== 2 || b.rotation !== 90)) {
        return { ...b, x: 8, y: 7, sizeX: 3, sizeY: 2, rotation: 90 as const };
      }
      if ((b.id === 'mumbai_slums_1_init' || b.id === 'mumbai_slums_2_init') && b.typeId !== 'slums_mumbai') {
        return { ...b, typeId: 'slums_mumbai' };
      }
      if (b.id === 'mumbai_depot_init' && (b.typeId !== 'rural_depot' || b.sizeX !== 2 || b.sizeY !== 2)) {
        return { ...b, typeId: 'rural_depot', name: 'Skup Kolonialny (Mumbaj)', x: 16, y: 6, sizeX: 2, sizeY: 2, cost: 3200 };
      }
      return b;
    });
    let finalBuildings = migratedBuildings;
    for (const initB of INITIAL_MUMBAI_CITY_BUILDINGS) {
      const exists = finalBuildings.some((b) => b.id === initB.id);
      if (!exists) {
        const collides = finalBuildings.some(
          (b) =>
            initB.x < b.x + b.sizeX &&
            initB.x + initB.sizeX > b.x &&
            initB.y < b.y + b.sizeY &&
            initB.y + initB.sizeY > b.y
        );
        if (!collides) {
          finalBuildings = [...finalBuildings, initB];
        }
      }
    }
    const nextTerrain = { ...loaded.terrainTiles };
    for (const [key, val] of Object.entries(nextTerrain)) {
      if (val === 'forest_oak' || val === 'forest_pine' || val === 'forest_grove') {
        nextTerrain[key] = val === 'forest_oak' ? 'forest_banyan' : val === 'forest_pine' ? 'forest_palm' : 'forest_bamboo';
      }
    }
    return {
      ...loaded,
      terrainTiles: nextTerrain,
      placedBuildings: finalBuildings,
    };
  });

  const [mumbaiRuralData, setMumbaiRuralData] = useState<WorldMapData>(() => {
    const loaded = loadPersistedState<WorldMapData>('mumbaiRuralData', {
      gridSizeX: RURAL_GEOMETRY.gridSizeX,
      gridSizeY: RURAL_GEOMETRY.gridSizeY,
      terrainTiles: createInitialMumbaiRuralTerrain(),
      roadOrientations: {},
      roadTypes: {},
      placedBuildings: INITIAL_MUMBAI_RURAL_BUILDINGS,
    });
    const finalBuildings = loaded.placedBuildings.filter((b) => b.id !== 'mumbai_rural_depot_init');
    const nextTerrain = { ...loaded.terrainTiles };
    const defaultRuralTerrain = createInitialMumbaiRuralTerrain();
    for (const [key, val] of Object.entries(nextTerrain)) {
      if (val === 'forest_oak' || val === 'forest_pine' || val === 'forest_grove') {
        nextTerrain[key] = val === 'forest_oak' ? 'forest_banyan' : val === 'forest_pine' ? 'forest_palm' : 'forest_bamboo';
      } else if (val === 'grass' && defaultRuralTerrain[key]?.startsWith('forest_')) {
        const [kx, ky] = key.split(',').map(Number);
        const occupied = finalBuildings.some(
          (b) => kx >= b.x && kx < b.x + b.sizeX && ky >= b.y && ky < b.y + b.sizeY
        );
        if (!occupied) {
          nextTerrain[key] = defaultRuralTerrain[key];
        }
      }
    }
    return {
      ...loaded,
      terrainTiles: nextTerrain,
      placedBuildings: finalBuildings,
    };
  });

  useEffect(() => {
    savePersistedState('activeRegion', activeRegion);
  }, [activeRegion]);

  useEffect(() => {
    savePersistedState('cityPlayersCount', cityPlayersCount);
  }, [cityPlayersCount]);

  useEffect(() => {
    savePersistedState('cityData', cityData);
  }, [cityData]);

  useEffect(() => {
    savePersistedState('ruralData', ruralData);
  }, [ruralData]);

  useEffect(() => {
    savePersistedState('mumbaiCityData', mumbaiCityData);
  }, [mumbaiCityData]);

  useEffect(() => {
    savePersistedState('mumbaiRuralData', mumbaiRuralData);
  }, [mumbaiRuralData]);

  const activeCityData = activeRegion === 'mumbai' ? mumbaiCityData : cityData;
  const activeRuralData = activeRegion === 'mumbai' ? mumbaiRuralData : ruralData;
  const setActiveCityData = activeRegion === 'mumbai' ? setMumbaiCityData : setCityData;
  const setActiveRuralData = activeRegion === 'mumbai' ? setMumbaiRuralData : setRuralData;

  const baseGeo = currentMap === 'rural' ? RURAL_GEOMETRY : CITY_GEOMETRY;
  const activeData: WorldMapData = currentMap === 'rural' ? activeRuralData : activeCityData;
  const activeGeometry: MapGeometry = {
    tileWidth: baseGeo.tileWidth,
    tileHeight: baseGeo.tileHeight,
    gridSizeX: activeData.gridSizeX,
    gridSizeY: activeData.gridSizeY,
  };

  const setActiveData = (updater: (prev: WorldMapData) => WorldMapData) => {
    if (currentMap === 'rural') {
      setActiveRuralData(updater);
    } else {
      setActiveCityData((prev) => {
        const next = updater(prev);
        const ensured = ensureCitySpaceFor3x3(
          next.gridSizeX,
          next.gridSizeY,
          next.terrainTiles,
          next.placedBuildings,
          next.nextExpandSide || 'bottom',
          next.roadOrientations,
          next.roadTypes
        );
        return {
          ...next,
          gridSizeX: ensured.gridSizeX,
          gridSizeY: ensured.gridSizeY,
          terrainTiles: ensured.terrainTiles,
          placedBuildings: ensured.placedBuildings,
          roadOrientations: ensured.roadOrientations,
          roadTypes: ensured.roadTypes,
          nextExpandSide: ensured.nextExpandSide,
        };
      });
    }
  };

  const setTerrainTiles = (
    updater: React.SetStateAction<Record<string, TileDef['type']>>
  ) => {
    setActiveData((prev) => ({
      ...prev,
      terrainTiles: typeof updater === 'function' ? updater(prev.terrainTiles) : updater,
    }));
  };

  const setRoadOrientations = (
    updater: React.SetStateAction<Record<string, 0 | 90>>
  ) => {
    setActiveData((prev) => ({
      ...prev,
      roadOrientations:
        typeof updater === 'function' ? updater(prev.roadOrientations) : updater,
    }));
  };

  const setRoadTypes = (
    updater: React.SetStateAction<Record<string, 'curb' | 'seamless' | 'dirt' | 'railway' | 'cross'>>
  ) => {
    setActiveData((prev) => ({
      ...prev,
      roadTypes: typeof updater === 'function' ? updater(prev.roadTypes) : updater,
    }));
  };

  const setPlacedBuildings = (updater: React.SetStateAction<PlacedBuilding[]>) => {
    setActiveData((prev) => ({
      ...prev,
      placedBuildings:
        typeof updater === 'function' ? updater(prev.placedBuildings) : updater,
    }));
  };

  const autoPlaceCityBuildings = (
    specs: Array<{
      typeId: string;
      name: string;
      sizeX: number;
      sizeY: number;
      cost: number;
      maxTotalOfType?: number;
    }>
  ) => {
    if (specs.length === 0) return;
    setCityData((prev) => {
      let gx = prev.gridSizeX;
      let gy = prev.gridSizeY;
      let tiles = prev.terrainTiles;
      let buildings = prev.placedBuildings;
      let nextSide: CityExpandSide = prev.nextExpandSide || 'bottom';
      let anyPlaced = false;

      for (const spec of specs) {
        if (typeof spec.maxTotalOfType === 'number') {
          const existingOfType = buildings.filter((b) => b.typeId === spec.typeId).length;
          if (existingOfType >= spec.maxTotalOfType) continue;
        }
        const res = placeCityBuildingWithAutoExpand(gx, gy, tiles, buildings, spec, nextSide);
        gx = res.gridSizeX;
        gy = res.gridSizeY;
        tiles = res.terrainTiles;
        buildings = res.placedBuildings;
        nextSide = res.nextExpandSide;
        anyPlaced = true;
      }

      if (!anyPlaced) return prev;

      const ensured = ensureCitySpaceFor3x3(
        gx,
        gy,
        tiles,
        buildings,
        nextSide,
        prev.roadOrientations,
        prev.roadTypes
      );
      return {
        ...prev,
        gridSizeX: ensured.gridSizeX,
        gridSizeY: ensured.gridSizeY,
        terrainTiles: ensured.terrainTiles,
        placedBuildings: ensured.placedBuildings,
        roadOrientations: ensured.roadOrientations,
        roadTypes: ensured.roadTypes,
        nextExpandSide: ensured.nextExpandSide,
      };
    });
  };

  const removeCityBuildingsByIds = (ids: string[]) => {
    if (ids.length === 0) return;
    const idSet = new Set(ids);
    setCityData((prev) => {
      const nextPlaced = prev.placedBuildings.filter((b) => !idSet.has(b.id));
      if (nextPlaced.length === prev.placedBuildings.length) return prev;
      return { ...prev, placedBuildings: nextPlaced };
    });
  };

  const addNewCityPlayer = () => {
    const nextPlayerNum = cityPlayersCount + 1;
    setCityPlayersCount(nextPlayerNum);
    autoPlaceCityBuildings([
      {
        typeId: 'tenement_elite',
        name: `Willa Elity (Gracz #${nextPlayerNum})`,
        sizeX: 2,
        sizeY: 2,
        cost: 5500,
      },
    ]);
  };

  const allWorldBuildings: Array<PlacedBuilding & { mapType: MapType; region?: RegionId }> = [
    ...cityData.placedBuildings.map((b) => ({ ...b, mapType: 'city' as MapType, region: 'london' as RegionId })),
    ...ruralData.placedBuildings.map((b) => ({ ...b, mapType: 'rural' as MapType, region: 'london' as RegionId })),
    ...mumbaiCityData.placedBuildings.map((b) => ({ ...b, mapType: 'city' as MapType, region: 'mumbai' as RegionId })),
    ...mumbaiRuralData.placedBuildings.map((b) => ({ ...b, mapType: 'rural' as MapType, region: 'mumbai' as RegionId })),
  ];

  return {
    currentMap,
    setCurrentMap,
    activeRegion,
    setActiveRegion,
    activeGeometry,
    terrainTiles: activeData.terrainTiles,
    setTerrainTiles,
    roadOrientations: activeData.roadOrientations,
    setRoadOrientations,
    roadTypes: activeData.roadTypes,
    setRoadTypes,
    placedBuildings: activeData.placedBuildings,
    setPlacedBuildings,
    cityBuildings: activeCityData.placedBuildings,
    allWorldBuildings,
    autoPlaceCityBuildings,
    removeCityBuildingsByIds,
    cityPlayersCount,
    addNewCityPlayer,
  };
}
