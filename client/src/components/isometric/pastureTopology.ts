import type { PlacedBuilding } from './types';

/**
 * Sprawdza czy dany identyfikator budynku to pastwisko dowolnego typu.
 */
export function isPasture(typeId: string): boolean {
  return typeId === 'pasture_cattle' || typeId === 'pasture_sheep' || typeId === 'pasture_horses';
}

/**
 * Sprawdza czy dany budynek to wiejska ferma hodowlana zwierząt.
 */
export function isLivestockFarm(typeId: string): boolean {
  return typeId === 'livestock_farm';
}

/**
 * Sprawdza czy dany identyfikator budynku to pole pszenicy.
 */
export function isWheatField(typeId: string): boolean {
  return typeId === 'wheat_field';
}

/**
 * Sprawdza czy dany budynek to wielka farma zbożowa.
 */
export function isWheatFarm(typeId: string): boolean {
  return typeId === 'wheat_farm';
}

/**
 * Sprawdza czy dany identyfikator budynku to pole lnu (expansion).
 */
export function isFlaxField(typeId: string): boolean {
  return typeId === 'flax_field';
}

/**
 * Sprawdza czy dany budynek to plantacja lnu.
 */
export function isFlaxFarm(typeId: string): boolean {
  return typeId === 'flax_farm';
}

/**
 * Sprawdza czy dany identyfikator budynku to pole chmielu (expansion).
 */
export function isHopField(typeId: string): boolean {
  return typeId === 'hop_field';
}

/**
 * Sprawdza czy dany budynek to farma chmielu.
 */
export function isHopFarm(typeId: string): boolean {
  return typeId === 'hop_farm';
}

/**
 * Sprawdza czy dany identyfikator budynku to pole kauczuku (expansion).
 */
export function isRubberField(typeId: string): boolean {
  return typeId === 'rubber_field';
}

/**
 * Sprawdza czy dany budynek to plantacja kauczuku.
 */
export function isRubberPlantation(typeId: string): boolean {
  return typeId === 'rubber_plantation';
}

/**
 * Sprawdza czy dany identyfikator budynku to pole bawełny (expansion).
 */
export function isCottonField(typeId: string): boolean {
  return typeId === 'cotton_field';
}

/**
 * Sprawdza czy dany budynek to plantacja bawełny.
 */
export function isCottonPlantation(typeId: string): boolean {
  return typeId === 'cotton_plantation';
}

/**
 * Sprawdza czy dany identyfikator budynku to pole tytoniu (expansion).
 */
export function isTobaccoField(typeId: string): boolean {
  return typeId === 'tobacco_field';
}

/**
 * Sprawdza czy dany budynek to plantacja tytoniu.
 */
export function isTobaccoPlantation(typeId: string): boolean {
  return typeId === 'tobacco_plantation';
}

export function isSugarCaneField(typeId: string): boolean {
  return typeId === 'sugar_cane_field';
}

export function isSugarCanePlantation(typeId: string): boolean {
  return typeId === 'sugar_beet_farm';
}

export interface GridRect {
  x: number;
  y: number;
  sizeX: number;
  sizeY: number;
}

/**
 * Sprawdza czy dwa prostokąty na siatce stykają się co najmniej jedną krawędzią (bokiem).
 * Uwaga: styk wyłącznie w jednym narożniku (wierzchołku po skosie) NIE jest stykiem krawędzią.
 */
export function doRectanglesShareEdge(a: GridRect, b: GridRect): boolean {
  // Styk w pionie (wzdłuż osi X stykają się ściankami, nakładają się w osi Y na co najmniej 1 pole)
  const shareX =
    (a.x + a.sizeX === b.x || b.x + b.sizeX === a.x) &&
    Math.max(a.y, b.y) < Math.min(a.y + a.sizeY, b.y + b.sizeY);

  // Styk w poziomie (wzdłuż osi Y stykają się ściankami, nakładają się w osi X na co najmniej 1 pole)
  const shareY =
    (a.y + a.sizeY === b.y || b.y + b.sizeY === a.y) &&
    Math.max(a.x, b.x) < Math.min(a.x + a.sizeX, b.x + b.sizeX);

  return shareX || shareY;
}

/**
 * Reguła stawiania pastwiska:
 * Pastwisko musi stykać się co najmniej jedną krawędzią z Fermą Zwierzęcą lub z innym istniejącym pastwiskiem.
 */
export function canPlacePasture(
  coord: { x: number; y: number },
  sizeX: number,
  sizeY: number,
  placedBuildings: PlacedBuilding[]
): boolean {
  const newRect: GridRect = { x: coord.x, y: coord.y, sizeX, sizeY };

  return placedBuildings.some((b) => {
    if (isLivestockFarm(b.typeId) || isPasture(b.typeId)) {
      return doRectanglesShareEdge(newRect, b);
    }
    return false;
  });
}

/**
 * Reguła stawiania pola pszenicy:
 * Pole pszenicy musi stykać się co najmniej jedną krawędzią z Farmą Zbożową lub z innym istniejącym polem pszenicy.
 */
export function canPlaceWheatField(
  coord: { x: number; y: number },
  sizeX: number,
  sizeY: number,
  placedBuildings: PlacedBuilding[]
): boolean {
  const newRect: GridRect = { x: coord.x, y: coord.y, sizeX, sizeY };

  return placedBuildings.some((b) => {
    if (isWheatFarm(b.typeId) || isWheatField(b.typeId)) {
      return doRectanglesShareEdge(newRect, b);
    }
    return false;
  });
}

/**
 * Reguła stawiania pola lnu:
 * Pole lnu musi stykać się co najmniej jedną krawędzią z Plantacją Lnu lub z innym istniejącym polem lnu.
 */
export function canPlaceFlaxField(
  coord: { x: number; y: number },
  sizeX: number,
  sizeY: number,
  placedBuildings: PlacedBuilding[]
): boolean {
  const newRect: GridRect = { x: coord.x, y: coord.y, sizeX, sizeY };

  return placedBuildings.some((b) => {
    if (isFlaxFarm(b.typeId) || isFlaxField(b.typeId)) {
      return doRectanglesShareEdge(newRect, b);
    }
    return false;
  });
}

/**
 * Reguła stawiania pola chmielu:
 * Pole chmielu musi stykać się co najmniej jedną krawędzią z Farmą Chmielu lub z innym istniejącym polem chmielu.
 */
export function canPlaceHopField(
  coord: { x: number; y: number },
  sizeX: number,
  sizeY: number,
  placedBuildings: PlacedBuilding[]
): boolean {
  const newRect: GridRect = { x: coord.x, y: coord.y, sizeX, sizeY };

  return placedBuildings.some((b) => {
    if (isHopFarm(b.typeId) || isHopField(b.typeId)) {
      return doRectanglesShareEdge(newRect, b);
    }
    return false;
  });
}

/**
 * Sprawdza, czy pole kauczuku (rubber_field) przylega krawędzią do plantacji kauczuku lub innego pola kauczuku.
 */
export function canPlaceRubberField(
  coord: { x: number; y: number },
  sizeX: number,
  sizeY: number,
  placedBuildings: PlacedBuilding[]
): boolean {
  const newRect: GridRect = { x: coord.x, y: coord.y, sizeX, sizeY };

  return placedBuildings.some((b) => {
    if (isRubberPlantation(b.typeId) || isRubberField(b.typeId)) {
      return doRectanglesShareEdge(newRect, b);
    }
    return false;
  });
}

/**
 * Sprawdza, czy pole bawełny (cotton_field) przylega krawędzią do plantacji bawełny lub innego pola bawełny.
 */
export function canPlaceCottonField(
  coord: { x: number; y: number },
  sizeX: number,
  sizeY: number,
  placedBuildings: PlacedBuilding[]
): boolean {
  const newRect: GridRect = { x: coord.x, y: coord.y, sizeX, sizeY };

  return placedBuildings.some((b) => {
    if (isCottonPlantation(b.typeId) || isCottonField(b.typeId)) {
      return doRectanglesShareEdge(newRect, b);
    }
    return false;
  });
}

/**
 * Sprawdza, czy pole tytoniu (tobacco_field) przylega krawędzią do plantacji tytoniu lub innego pola tytoniu.
 */
export function canPlaceTobaccoField(
  coord: { x: number; y: number },
  sizeX: number,
  sizeY: number,
  placedBuildings: PlacedBuilding[]
): boolean {
  const newRect: GridRect = { x: coord.x, y: coord.y, sizeX, sizeY };

  return placedBuildings.some((b) => {
    if (isTobaccoPlantation(b.typeId) || isTobaccoField(b.typeId)) {
      return doRectanglesShareEdge(newRect, b);
    }
    return false;
  });
}

export function canPlaceSugarCaneField(
  coord: { x: number; y: number },
  sizeX: number,
  sizeY: number,
  placedBuildings: PlacedBuilding[]
): boolean {
  const newRect: GridRect = { x: coord.x, y: coord.y, sizeX, sizeY };

  return placedBuildings.some((b) => {
    if (isSugarCanePlantation(b.typeId) || isSugarCaneField(b.typeId)) {
      return doRectanglesShareEdge(newRect, b);
    }
    return false;
  });
}

/**
 * Sprawdza czy dany budynek przylega przynajmniej jednym polem krawędzi (bok-bok) do kafelka drogi.
 */
export function isBuildingAdjacentToRoad(
  coord: { x: number; y: number },
  sizeX: number,
  sizeY: number,
  terrainTiles: Record<string, string>
): boolean {
  // 1. Górna krawędź (y - 1) oraz dolna krawędź (y + sizeY)
  for (let tx = coord.x; tx < coord.x + sizeX; tx++) {
    if (terrainTiles[`${tx},${coord.y - 1}`] === 'road') return true;
    if (terrainTiles[`${tx},${coord.y + sizeY}`] === 'road') return true;
  }

  // 2. Lewa krawędź (x - 1) oraz prawa krawędź (x + sizeX)
  for (let ty = coord.y; ty < coord.y + sizeY; ty++) {
    if (terrainTiles[`${coord.x - 1},${ty}`] === 'road') return true;
    if (terrainTiles[`${coord.x + sizeX},${ty}`] === 'road') return true;
  }

  // 3. Cztery narożniki stykowe działki (np. zakończenie drogi przy narożniku)
  if (terrainTiles[`${coord.x - 1},${coord.y - 1}`] === 'road') return true;
  if (terrainTiles[`${coord.x + sizeX},${coord.y - 1}`] === 'road') return true;
  if (terrainTiles[`${coord.x - 1},${coord.y + sizeY}`] === 'road') return true;
  if (terrainTiles[`${coord.x + sizeX},${coord.y + sizeY}`] === 'road') return true;

  return false;
}

export interface DemolishValidationResult {
  allowed: boolean;
  reason?: string;
}

/**
 * Pomocniczy algorytm BFS weryfikacji spójności grafu satelitów (pastwisk / pól) względem ich ferm macierzystych.
 */
function validateSatelliteDemolish(
  building: PlacedBuilding,
  placedBuildings: PlacedBuilding[],
  isHub: (typeId: string) => boolean,
  isSatellite: (typeId: string) => boolean,
  hubName: string,
  satelliteName: string
): DemolishValidationResult {
  // 1. Walidacja wyburzenia Farmy Głównej (Hub)
  if (isHub(building.typeId)) {
    const hasAdjacentSatellite = placedBuildings.some(
      (b) => isSatellite(b.typeId) && doRectanglesShareEdge(building, b)
    );
    if (hasAdjacentSatellite) {
      return {
        allowed: false,
        reason: `Nie można wyburzyć ${hubName}: do farmy przylegają ${satelliteName}. Najpierw usuń przylegające ${satelliteName}!`,
      };
    }
    return { allowed: true };
  }

  // 2. Walidacja wyburzenia Obiektu Satelitarnego (np. pastwisko / pole)
  if (isSatellite(building.typeId)) {
    const remainingBuildings = placedBuildings.filter((b) => b.id !== building.id);
    const remainingSatellites = remainingBuildings.filter((b) => isSatellite(b.typeId));

    // Jeśli na mapie nie ma już żadnych innych satelitów tego typu, usunięcie jest bezpieczne
    if (remainingSatellites.length === 0) {
      return { allowed: true };
    }

    const hubs = remainingBuildings.filter((b) => isHub(b.typeId));
    if (hubs.length === 0) {
      return {
        allowed: false,
        reason: `Nie można wyburzyć obiektu: na mapie brak ${hubName} zasilającej pozostałe ${satelliteName}!`,
      };
    }

    // BFS po grafie sąsiedztwa wychodzącym od ferm
    const visitedIds = new Set<string>();
    const queue: PlacedBuilding[] = [];

    for (const sat of remainingSatellites) {
      if (hubs.some((h) => doRectanglesShareEdge(sat, h))) {
        visitedIds.add(sat.id);
        queue.push(sat);
      }
    }

    while (queue.length > 0) {
      const current = queue.shift()!;
      for (const nextSat of remainingSatellites) {
        if (!visitedIds.has(nextSat.id) && doRectanglesShareEdge(current, nextSat)) {
          visitedIds.add(nextSat.id);
          queue.push(nextSat);
        }
      }
    }

    const disconnectedCount = remainingSatellites.filter((s) => !visitedIds.has(s.id)).length;
    if (disconnectedCount > 0) {
      return {
        allowed: false,
        reason: `Nie można wyburzyć obiektu: jego usunięcie odetnie ${
          disconnectedCount === 1 ? `inne ${satelliteName}` : `${disconnectedCount} inne ${satelliteName}`
        } od ${hubName}!`,
      };
    }

    return { allowed: true };
  }

  return { allowed: true };
}

/**
 * Reguły wyburzania dla obiektów wiejskich (Pastwiska <-> Ferma Zwierzęca oraz Pola Pszenicy <-> Farma Zbożowa).
 */
export function canDemolishBuildingWithPastureRules(
  building: PlacedBuilding,
  placedBuildings: PlacedBuilding[]
): DemolishValidationResult {
  // Miasto i Ratusz to obiekty stałe, nienaruszalne
  if (building.typeId === 'city_miniature' || building.typeId === 'town_hall' || building.typeId === 'colonial_factory') {
    return {
      allowed: false,
      reason: 'Ośrodek metropolitalny jest stałym elementem obszaru geograficznego i nie może zostać wyburzony.',
    };
  }

  // Walidacja ekosystemu Fermy Zwierzęcej i Pastwisk
  if (isLivestockFarm(building.typeId) || isPasture(building.typeId)) {
    return validateSatelliteDemolish(
      building,
      placedBuildings,
      isLivestockFarm,
      isPasture,
      'Fermy Zwierzęcej',
      'pastwiska'
    );
  }

  // Walidacja ekosystemu Farmy Zbożowej i Pól Pszenicy
  if (isWheatFarm(building.typeId) || isWheatField(building.typeId)) {
    return validateSatelliteDemolish(
      building,
      placedBuildings,
      isWheatFarm,
      isWheatField,
      'Farmy Zbożowej',
      'pola pszenicy'
    );
  }

  // Walidacja ekosystemu Plantacji Lnu i Pól Lnu
  if (isFlaxFarm(building.typeId) || isFlaxField(building.typeId)) {
    return validateSatelliteDemolish(
      building,
      placedBuildings,
      isFlaxFarm,
      isFlaxField,
      'Plantacji Lnu',
      'pola lnu'
    );
  }

  // Walidacja ekosystemu Farmy Chmielu i Pól Chmielu
  if (isHopFarm(building.typeId) || isHopField(building.typeId)) {
    return validateSatelliteDemolish(
      building,
      placedBuildings,
      isHopFarm,
      isHopField,
      'Farmy Chmielu',
      'pola chmielu'
    );
  }

  // Wszelkie inne budynki nie podlegają tym regułom
  return { allowed: true };
}

function countAttachedAddons(
  rootBuilding: PlacedBuilding,
  placedBuildings: PlacedBuilding[],
  isAddon: (typeId: string) => boolean
): number {
  const addons = placedBuildings.filter((b) => isAddon(b.typeId));
  if (addons.length === 0) return 0;

  const visitedIds = new Set<string>();
  const queue: PlacedBuilding[] = [];

  for (const addon of addons) {
    if (doRectanglesShareEdge(rootBuilding, addon)) {
      visitedIds.add(addon.id);
      queue.push(addon);
    }
  }

  while (queue.length > 0) {
    const current = queue.shift()!;
    for (const nextAddon of addons) {
      if (!visitedIds.has(nextAddon.id) && doRectanglesShareEdge(current, nextAddon)) {
        visitedIds.add(nextAddon.id);
        queue.push(nextAddon);
      }
    }
  }

  return visitedIds.size;
}

/**
 * Zlicza liczbę pól uprawnych (wheat_field) połączonych krawędziowo z daną farmą zbożową.
 */
export function countAttachedWheatFields(
  farmBuilding: PlacedBuilding,
  placedBuildings: PlacedBuilding[]
): number {
  if (!isWheatFarm(farmBuilding.typeId)) return 0;
  return countAttachedAddons(farmBuilding, placedBuildings, isWheatField);
}

/**
 * Zlicza liczbę zagród/pastwisk (pasture_cattle, pasture_sheep) połączonych z fermą hodowlaną.
 */
export function countAttachedPastures(
  livestockBuilding: PlacedBuilding,
  placedBuildings: PlacedBuilding[]
): number {
  if (!isLivestockFarm(livestockBuilding.typeId)) return 0;
  return countAttachedAddons(livestockBuilding, placedBuildings, isPasture);
}

/**
 * Zlicza liczbę pól lnu (flax_field) połączonych z plantacją lnu.
 */
export function countAttachedFlaxFields(
  flaxBuilding: PlacedBuilding,
  placedBuildings: PlacedBuilding[]
): number {
  if (!isFlaxFarm(flaxBuilding.typeId)) return 0;
  return countAttachedAddons(flaxBuilding, placedBuildings, isFlaxField);
}

/**
 * Zlicza liczbę pól chmielu (hop_field) połączonych z farmą chmielu.
 */
export function countAttachedHopFields(
  hopBuilding: PlacedBuilding,
  placedBuildings: PlacedBuilding[]
): number {
  if (!isHopFarm(hopBuilding.typeId)) return 0;
  return countAttachedAddons(hopBuilding, placedBuildings, isHopField);
}

/**
 * Zlicza liczbę pól dodatkowych podpiętych do dowolnego głównego budynku roślinnego.
 */
export function countAttachedRuralPlantFields(
  plantBuilding: PlacedBuilding,
  placedBuildings: PlacedBuilding[]
): number {
  switch (plantBuilding.typeId) {
    case 'wheat_farm':
      return countAttachedAddons(plantBuilding, placedBuildings, isWheatField);
    case 'flax_farm':
      return countAttachedAddons(plantBuilding, placedBuildings, isFlaxField);
    case 'hop_farm':
      return countAttachedAddons(plantBuilding, placedBuildings, isHopField);
    case 'rubber_plantation':
      return countAttachedAddons(plantBuilding, placedBuildings, isRubberField);
    case 'cotton_plantation':
      return countAttachedAddons(plantBuilding, placedBuildings, isCottonField);
    case 'tobacco_plantation':
      return countAttachedAddons(plantBuilding, placedBuildings, isTobaccoField);
    case 'sugar_beet_farm':
      return countAttachedAddons(plantBuilding, placedBuildings, isSugarCaneField);
    default:
      return 0;
  }
}

/**
 * Znajduje nadrzędną farmę zbożową (wheat_farm) połączoną krawędziowo z danym polem uprawnym.
 */
export function findConnectedWheatFarm(
  fieldBuilding: PlacedBuilding,
  placedBuildings: PlacedBuilding[]
): PlacedBuilding | null {
  if (!isWheatField(fieldBuilding.typeId)) return null;
  const farms = placedBuildings.filter((b) => isWheatFarm(b.typeId));
  const fields = placedBuildings.filter((b) => isWheatField(b.typeId));
  const visitedIds = new Set<string>([fieldBuilding.id]);
  const queue: PlacedBuilding[] = [fieldBuilding];

  while (queue.length > 0) {
    const current = queue.shift()!;
    const directFarm = farms.find((f) => doRectanglesShareEdge(current, f));
    if (directFarm) return directFarm;

    for (const nextField of fields) {
      if (!visitedIds.has(nextField.id) && doRectanglesShareEdge(current, nextField)) {
        visitedIds.add(nextField.id);
        queue.push(nextField);
      }
    }
  }
  return null;
}
