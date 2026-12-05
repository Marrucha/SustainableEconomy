import type { BuildingCatalogItem } from './types';

export type MapType = 'city' | 'rural' | 'world';
export type RegionId = 'london' | 'mumbai';

/**
 * Uprawy tropikalne / kolonialne dozwolone wyłącznie w otoczeniu miast kolonialnych (np. Mumbaj),
 * niedostępne w okolicach Londynu.
 */
export const COLONY_ONLY_BUILDINGS = new Set<string>([
  'rubber_plantation',
  'rubber_field',
  'sugar_beet_farm',
  'sugar_cane_field',
  'cotton_plantation',
  'cotton_field',
]);

export interface MapGeometry {
  tileWidth: number;
  tileHeight: number;
  gridSizeX: number;
  gridSizeY: number;
}

export const CITY_GEOMETRY: MapGeometry = {
  tileWidth: 128,
  tileHeight: 64,
  gridSizeX: 27,
  gridSizeY: 24,
};

// Na wsi pola są 2x mniejsze (64x32), więc siatka ma rozmiar 100x100 pól
export const RURAL_GEOMETRY: MapGeometry = {
  tileWidth: 64,
  tileHeight: 32,
  gridSizeX: 100,
  gridSizeY: 100,
};

// Budynki dozwolone wyłącznie w widoku wiejskim (wieś / rolnictwo / surowce)
export const RURAL_ALLOWED_BUILDINGS = new Set([
  'wheat_farm',
  'wheat_field',
  'orchard',
  'orchard_apple',
  'orchard_pear',
  'orchard_plum',
  'orchard_cherry',
  'livestock_farm',
  'pasture_cattle',
  'pasture_sheep',
  'pasture_horses',
  'mine_shaft',
  'clay_pit',
  'stone_quarry',
  'gold_mine',
  'salt_mine',
  'sand_pit',
  'coal_mine',
  'woodcutter',
  'sawmill',
  'flax_farm',
  'flax_field',
  'hop_farm',
  'hop_field',
  'rubber_plantation',
  'rubber_field',
  'sugar_beet_farm',
  'sugar_cane_field',
  'tobacco_plantation',
  'tobacco_field',
  'cotton_plantation',
  'cotton_field',
  'horse_ranch',
  'road_dirt',
  'railway_track',
]);

// Budynki dozwolone w widoku miejskim (miasto / kamienice / przemysł / usługi miejskie)
export const CITY_ALLOWED_BUILDINGS = new Set([
  'mill',
  'coal_plant',
  'bakery',
  'blacksmith',
  'sawmill',
  'spinning_mill',
  'sewing_factory',
  'brewery',
  'tannery',
  'shoemaker',
  'dairy',
  'slaughterhouse',
  'butcher',
  'furniture_factory',
  'huta',
  'cement_plant',
  'brickworks',
  'jeweler',
  'factory',
  'factory_medium',
  'factory_large',
  'sugar_refinery',
  'watchmaker',
  'rolling_mill',
  'newspaper_publisher',
  'tenement_workers',
  'tenement_mumbai',
  'tenement_workers_mumbai',
  'slums_east_end',
  'slums_mumbai',
  'tenement_middle',
  'tenement_elite',
  'meat_shop',
  'grocery_shop',
  'clothing_shop',
  'building_depot',
  'rural_depot',
  'trade_school',
  'university',
  'transport_company',
  'transport_company_municipal',
  'town_hall',
  'colonial_factory',
  'bank',
  'police_station',
  'fire_station',
  'courthouse',
  'city_theatre',
  'cathedral',
  'colonial_church',
  'rectory_monastery',
  'pumping_station',
  'city_hospital',
  'public_baths',
  'public_library',
  'railway_station',
  'oak',
  'park_fountain',
  'park_gazebo',
  'park_lawn',
  'park_nelson',
  'road_curb',
  'road_seamless',
  'road_cross',
  'railway_track',
]);

/**
 * Zwraca wymiary budynku na siatce w zależności od aktywnej mapy.
 * W widoku wiejskim pola są 2x mniejsze, więc budynki wiejskie formalnie zajmują 2x więcej kratek:
 * np. Farma 3x4 -> 6x8, Sad 2x2 -> 4x4.
 */
export function getBuildingGridDimensions(
  item: BuildingCatalogItem,
  mapType: MapType,
  rotation: 0 | 90 = 0
): { sizeX: number; sizeY: number } {
  // Drogi zawsze zajmują dokładnie 1 kratkę siatki (1x1) – na wsi zajmują 1 małą kratkę!
  if (item.typeId.startsWith('road') || item.roadSubType !== undefined) {
    return {
      sizeX: 1,
      sizeY: 1,
    };
  }

  const baseSizeX = rotation === 0 ? item.defaultSizeX : item.defaultSizeY;
  const baseSizeY = rotation === 0 ? item.defaultSizeY : item.defaultSizeX;

  if (mapType === 'rural') {
    // Na wsi duże parcele rolnicze (farma 3x4 -> 6x8, sad 2x2 -> 4x4) zajmują 2x więcej małych pól
    return {
      sizeX: baseSizeX * 2,
      sizeY: baseSizeY * 2,
    };
  }

  return {
    sizeX: baseSizeX,
    sizeY: baseSizeY,
  };
}

export function isBuildingAllowedOnMap(
  typeId: string,
  mapType: MapType,
  region: RegionId = 'london'
): boolean {
  if (mapType === 'rural') {
    if (!RURAL_ALLOWED_BUILDINGS.has(typeId)) return false;
    if (region === 'london' && COLONY_ONLY_BUILDINGS.has(typeId)) return false;
    return true;
  }
  return CITY_ALLOWED_BUILDINGS.has(typeId);
}
