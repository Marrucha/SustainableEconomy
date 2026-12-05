import type React from 'react';
import type { PlacedBuilding, TerrainType } from './types';

export interface RuralAutoRoadParams {
  buildingCoord: { x: number; y: number };
  sizeX: number;
  sizeY: number;
  placedBuildings: PlacedBuilding[];
  terrainTiles: Record<string, string>;
  gridSizeX: number;
  gridSizeY: number;
  minWaterX: number;
}

export interface RuralAutoRoadResult {
  tiles: Array<{ key: string; orientation: 0 | 90 }>;
}

/**
 * Wyznacza najkrótszą trasę drogi szutrowej (BFS 4-kierunkowy) od obwodu nowego budynku
 * do centralnego miasta (city_miniature) lub istniejącej sieci dróg połączonej z tym miastem.
 */
export function computeShortestDirtRoadToCity(
  params: RuralAutoRoadParams
): RuralAutoRoadResult {
  const {
    buildingCoord,
    sizeX,
    sizeY,
    placedBuildings,
    terrainTiles,
    gridSizeX,
    gridSizeY,
    minWaterX,
  } = params;

  const isInBounds = (x: number, y: number) =>
    x > minWaterX && x < gridSizeX && y >= 0 && y < gridSizeY;

  // Zajęte pola przez budynki (w tym nowo postawiony budynek)
  const occupied = new Set<string>();
  for (const b of placedBuildings) {
    for (let tx = b.x; tx < b.x + b.sizeX; tx++) {
      for (let ty = b.y; ty < b.y + b.sizeY; ty++) {
        occupied.add(`${tx},${ty}`);
      }
    }
  }
  for (let tx = buildingCoord.x; tx < buildingCoord.x + sizeX; tx++) {
    for (let ty = buildingCoord.y; ty < buildingCoord.y + sizeY; ty++) {
      occupied.add(`${tx},${ty}`);
    }
  }

  const city = placedBuildings.find((b) => b.typeId === 'city_miniature');
  const dirs: Array<[number, number]> = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ];

  // Zbiór celów: istniejące drogi połączone z miastem w centrum + pola bezpośrednio przyległe do miasta
  const targetRoads = new Set<string>();
  const targetPerimeter = new Set<string>();

  if (city) {
    const roadQueue: Array<[number, number]> = [];
    for (let tx = city.x; tx < city.x + city.sizeX; tx++) {
      for (let ty = city.y; ty < city.y + city.sizeY; ty++) {
        for (const [dx, dy] of dirs) {
          const nx = tx + dx;
          const ny = ty + dy;
          if (!isInBounds(nx, ny)) continue;
          const k = `${nx},${ny}`;
          if (occupied.has(k)) continue;
          targetPerimeter.add(k);
          if (terrainTiles[k] === 'road' && !targetRoads.has(k)) {
            targetRoads.add(k);
            roadQueue.push([nx, ny]);
          }
        }
      }
    }
    while (roadQueue.length > 0) {
      const [cx, cy] = roadQueue.shift()!;
      for (const [dx, dy] of dirs) {
        const nx = cx + dx;
        const ny = cy + dy;
        const k = `${nx},${ny}`;
        if (terrainTiles[k] === 'road' && !targetRoads.has(k)) {
          targetRoads.add(k);
          roadQueue.push([nx, ny]);
        }
      }
    }
  } else {
    // Awaryjnie: dowolna istniejąca droga na mapie
    for (const [k, v] of Object.entries(terrainTiles)) {
      if (v === 'road') targetRoads.add(k);
    }
  }

  if (targetRoads.size === 0 && targetPerimeter.size === 0) {
    return { tiles: [] };
  }

  // Zbierz pola startowe bezpośrednio przyległe do nowego budynku
  const queue: Array<[number, number]> = [];
  const parent = new Map<string, string | null>();

  for (let tx = buildingCoord.x; tx < buildingCoord.x + sizeX; tx++) {
    for (let ty = buildingCoord.y; ty < buildingCoord.y + sizeY; ty++) {
      for (const [dx, dy] of dirs) {
        const nx = tx + dx;
        const ny = ty + dy;
        if (!isInBounds(nx, ny)) continue;
        const k = `${nx},${ny}`;
        if (occupied.has(k)) continue;
        // Jeśli budynek już styka się z drogą prowadzącą do miasta (lub z samym miastem), nic nie dokładamy
        if (targetRoads.has(k) || targetPerimeter.has(k)) {
          if (terrainTiles[k] === 'road' || targetPerimeter.has(k)) {
            return terrainTiles[k] === 'road'
              ? { tiles: [] }
              : { tiles: [{ key: k, orientation: dx !== 0 ? 90 : 0 }] };
          }
        }
        if (!parent.has(k)) {
          parent.set(k, null);
          queue.push([nx, ny]);
        }
      }
    }
  }

  let foundKey: string | null = null;
  while (queue.length > 0) {
    const [cx, cy] = queue.shift()!;
    const ck = `${cx},${cy}`;
    if (targetRoads.has(ck) || targetPerimeter.has(ck)) {
      foundKey = ck;
      break;
    }
    for (const [dx, dy] of dirs) {
      const nx = cx + dx;
      const ny = cy + dy;
      if (!isInBounds(nx, ny)) continue;
      const nk = `${nx},${ny}`;
      if (occupied.has(nk) || parent.has(nk)) continue;
      parent.set(nk, ck);
      queue.push([nx, ny]);
    }
  }

  if (!foundKey) return { tiles: [] };

  const pathKeys: string[] = [];
  let cur: string | null = foundKey;
  while (cur) {
    pathKeys.push(cur);
    cur = parent.get(cur) ?? null;
  }
  pathKeys.reverse();

  const tiles: Array<{ key: string; orientation: 0 | 90 }> = [];
  for (let i = 0; i < pathKeys.length; i++) {
    const k = pathKeys[i];
    if (terrainTiles[k] === 'road') continue;
    const [x] = k.split(',').map(Number);
    const refKey = pathKeys[i + 1] ?? pathKeys[i - 1];
    let orientation: 0 | 90 = 0;
    if (refKey) {
      const [rx] = refKey.split(',').map(Number);
      if (rx !== x) orientation = 90;
    } else if (x < buildingCoord.x || x >= buildingCoord.x + sizeX) {
      orientation = 90;
    }
    tiles.push({ key: k, orientation });
  }

  return { tiles };
}

export function applyDirtRoadTiles(
  result: RuralAutoRoadResult,
  setTerrainTiles: React.Dispatch<React.SetStateAction<Record<string, TerrainType>>>,
  setRoadOrientations: React.Dispatch<React.SetStateAction<Record<string, 0 | 90>>>,
  setRoadTypes: React.Dispatch<React.SetStateAction<Record<string, 'curb' | 'seamless' | 'dirt' | 'railway' | 'cross'>>>
) {
  if (result.tiles.length === 0) return;
  setTerrainTiles((prev) => {
    const next = { ...prev };
    for (const t of result.tiles) next[t.key] = 'road';
    return next;
  });
  setRoadOrientations((prev) => {
    const next = { ...prev };
    for (const t of result.tiles) next[t.key] = t.orientation;
    return next;
  });
  setRoadTypes((prev) => {
    const next = { ...prev };
    for (const t of result.tiles) next[t.key] = 'dirt';
    return next;
  });
}
