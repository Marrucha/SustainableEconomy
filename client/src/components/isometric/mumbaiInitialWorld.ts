import { CITY_GEOMETRY, RURAL_GEOMETRY } from './mapConfig';
import type { TileDef, PlacedBuilding } from './types';

// ==========================================
// MUMBAJ (INDIE BRYTYJSKIE) — MAŁE MIASTO KOLONIALNE (27x24)
// ==========================================
export function createInitialMumbaiCityTerrain(): Record<string, TileDef['type']> {
  const initial: Record<string, TileDef['type']> = {};
  for (let x = 0; x < CITY_GEOMETRY.gridSizeX; x++) {
    for (let y = 0; y < CITY_GEOMETRY.gridSizeY; y++) {
      let type: TileDef['type'] = 'grass';
      const isTownRoads =
        (y === 5 && x >= 3 && x <= 16) ||
        (y === 9 && x >= 3 && x <= 16) ||
        (y === 13 && x >= 3 && x <= 16) ||
        (x === 7 && y >= 0 && y <= 16) ||
        (x === 11 && y >= 4 && y <= 16) ||
        (x === 15 && y >= 5 && y <= 13);

      if (x === 0 || x === 1) type = 'water';
      else if (x === 2) type = 'quay';
      else if (isTownRoads) {
        type = 'road';
      } else {
        const isSeEdgeDepth1 = x === 26;
        const isSeEdgeDepth2 = x === 25 && (x * 29 + y * 11) % 4 === 0;
        const isTownPalmAccent = x === 3 && (y === 6 || y === 10 || y === 14);
        if (isSeEdgeDepth1 || isSeEdgeDepth2 || isTownPalmAccent) {
          const hash = (x * 31 + y * 13) % 3;
          type = hash === 0 ? 'forest_palm' : hash === 1 ? 'forest_banyan' : 'forest_bamboo';
        }
      }
      initial[`${x},${y}`] = type;
    }
  }
  return initial;
}

export const INITIAL_MUMBAI_CITY_BUILDINGS: PlacedBuilding[] = [
  {
    id: 'mumbai_trade_ship_init',
    typeId: 'trade_ship',
    name: 'Statek Handlowy (Port Mumbaj)',
    x: 1,
    y: 0,
    sizeX: 2,
    sizeY: 5,
    rotation: 0,
    cost: 0,
  },
  {
    id: 'mumbai_slums_1_init',
    typeId: 'slums_mumbai',
    name: 'Dzielnica Portowa (Mumbaj)',
    x: 4,
    y: 0,
    sizeX: 2,
    sizeY: 2,
    rotation: 0,
    cost: 800,
  },
  {
    id: 'mumbai_slums_2_init',
    typeId: 'slums_mumbai',
    name: 'Dzielnica Portowa (Mumbaj)',
    x: 4,
    y: 2,
    sizeX: 2,
    sizeY: 2,
    rotation: 0,
    cost: 800,
  },
  {
    id: 'mumbai_market_init',
    typeId: 'marketplace',
    name: 'Bazar Miejski (Mumbaj)',
    x: 12,
    y: 6,
    sizeX: 3,
    sizeY: 3,
    rotation: 0,
    cost: 3000,
  },
  {
    id: 'mumbai_town_hall_init',
    typeId: 'colonial_factory',
    name: 'Faktoria Kolonialna (Mumbaj)',
    x: 12,
    y: 10,
    sizeX: 3,
    sizeY: 3,
    rotation: 0,
    cost: 15000,
  },
  {
    id: 'mumbai_depot_init',
    typeId: 'rural_depot',
    name: 'Skup Kolonialny (Mumbaj)',
    x: 16,
    y: 6,
    sizeX: 2,
    sizeY: 2,
    rotation: 0,
    cost: 3200,
  },
  {
    id: 'mumbai_workers_init',
    typeId: 'tenement_mumbai',
    name: 'Kamienica Mieszczańska (Mumbaj)',
    x: 8,
    y: 10,
    sizeX: 2,
    sizeY: 1,
    rotation: 90,
    cost: 2600,
  },
  {
    id: 'mumbai_police_init',
    typeId: 'police_station',
    name: 'Policja (Mumbaj)',
    x: 10,
    y: 10,
    sizeX: 1,
    sizeY: 2,
    rotation: 0,
    cost: 1800,
  },
  {
    id: 'mumbai_fire_init',
    typeId: 'fire_station',
    name: 'Straż Pożarna (Mumbaj)',
    x: 8,
    y: 11,
    sizeX: 2,
    sizeY: 1,
    rotation: 90,
    cost: 2000,
  },
  {
    id: 'mumbai_park_1_init',
    typeId: 'park_lawn',
    name: 'Park z Alejkami',
    x: 8,
    y: 12,
    sizeX: 1,
    sizeY: 1,
    rotation: 0,
    cost: 1200,
  },
  {
    id: 'mumbai_park_2_init',
    typeId: 'park_lawn',
    name: 'Park z Alejkami',
    x: 9,
    y: 12,
    sizeX: 1,
    sizeY: 1,
    rotation: 0,
    cost: 1200,
  },
  {
    id: 'mumbai_park_fountain_init',
    typeId: 'park_fountain',
    name: 'Park z Fontanną',
    x: 10,
    y: 12,
    sizeX: 1,
    sizeY: 1,
    rotation: 0,
    cost: 1650,
  },
  {
    id: 'mumbai_workers_port_1_init',
    typeId: 'tenement_workers_mumbai',
    name: 'Domy Robotnicze (Mumbaj)',
    x: 6,
    y: 0,
    sizeX: 1,
    sizeY: 2,
    rotation: 0,
    cost: 600,
  },
  {
    id: 'mumbai_workers_port_2_init',
    typeId: 'tenement_workers_mumbai',
    name: 'Domy Robotnicze (Mumbaj)',
    x: 6,
    y: 2,
    sizeX: 1,
    sizeY: 2,
    rotation: 0,
    cost: 600,
  },
  {
    id: 'mumbai_church_init',
    typeId: 'colonial_church',
    name: 'Kościół Kolonialny (Mumbaj)',
    x: 8,
    y: 7,
    sizeX: 3,
    sizeY: 2,
    rotation: 90,
    cost: 6500,
  },
];

// ==========================================
// OTOCZENIE WIEJSKIE MUMBAJU (100x100) — UPRAWY TROPIKALNE
// ==========================================
export function createInitialMumbaiRuralTerrain(): Record<string, TileDef['type']> {
  const initial: Record<string, TileDef['type']> = {};
  for (let x = 0; x < RURAL_GEOMETRY.gridSizeX; x++) {
    for (let y = 0; y < RURAL_GEOMETRY.gridSizeY; y++) {
      let type: TileDef['type'] = 'grass';
      const isMainCrossRoad = x === 45 || y === 45;

      if (isMainCrossRoad) {
        type = 'road';
      } else {
        // Widok wiejski Mumbaju: losowe gęste zalesienie (~2/3 pól) poza miastem i drogami
        const densityHash = ((x * 73856093) ^ (y * 19349663) ^ 0x5f3759df) >>> 0;
        if (densityHash % 3 !== 0) {
          const treeHash = ((x * 41 + y * 23) ^ (densityHash >>> 4)) % 3;
          type = treeHash === 0 ? 'forest_palm' : treeHash === 1 ? 'forest_banyan' : 'forest_bamboo';
        }
      }
      initial[`${x},${y}`] = type;
    }
  }

  for (let tx = 40; tx <= 57; tx++) {
    for (let ty = 42; ty <= 57; ty++) {
      initial[`${tx},${ty}`] = 'grass';
    }
  }

  for (let x = 42; x <= 43; x++) initial[`${x},45`] = 'road';
  for (let x = 56; x <= 57; x++) initial[`${x},48`] = 'road';
  for (let y = 42; y <= 43; y++) initial[`45,${y}`] = 'road';
  for (let y = 56; y <= 57; y++) initial[`48,${y}`] = 'road';

  return initial;
}

export const INITIAL_MUMBAI_RURAL_BUILDINGS: PlacedBuilding[] = [
  {
    id: 'mumbai_rural_city_center',
    typeId: 'city_miniature',
    name: 'Mumbaj (Kolonia Brytyjska)',
    x: 44,
    y: 44,
    sizeX: 12,
    sizeY: 12,
    rotation: 0,
    cost: 12000,
  },
];
