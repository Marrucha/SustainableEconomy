import type { PlacedBuilding, TileDef } from '../types';
import type { MapType } from '../mapConfig';
import { tileToScreen } from '../isoMath';

export type PedestrianDirection = 0 | 1 | 2 | 3; // 0: SE (+x), 1: SW (+y), 2: NE (-y), 3: NW (-x)

export interface PedestrianRenderItem {
  id: string;
  x: number;
  y: number;
  dir: PedestrianDirection;
  frame: 0;
  bobOffsetPx: number;
  depth: number;
}

const CELL_SIZE = 256;
const FOOT_ANCHOR_Y = 240;
/**
 * Referencyjna skala postaci w mieście (~22.5 px przy tileW = 128, spójna z postaciami na budynkach).
 */
export const PEDESTRIAN_DRAW_SCALE = 0.22;

// Priorytetowe budynki reprezentacyjne, do których wchodzą pary elity
const PRESTIGE_PRIORITY = [
  'town_hall',
  'colonial_factory',
  'bank',
  'cathedral',
  'colonial_church',
  'city_theatre',
  'university',
  'tenement_elite',
  'marketplace',
];

let cachedSignature = '';
let cachedStaticItems: PedestrianRenderItem[] = [];

function buildWalkableRoadSet(
  terrainTiles: Record<string, TileDef['type']>,
  roadTypes: Record<string, 'curb' | 'seamless' | 'dirt' | 'railway' | 'cross'>
): Map<string, { x: number; y: number }> {
  const map = new Map<string, { x: number; y: number }>();
  for (const [key, tType] of Object.entries(terrainTiles)) {
    if (tType === 'road' && roadTypes[key] !== 'dirt') {
      const [xs, ys] = key.split(',');
      map.set(key, { x: Number(xs), y: Number(ys) });
    }
  }
  return map;
}

function findEntranceSpot(
  b: PlacedBuilding,
  roadMap: Map<string, { x: number; y: number }>
): { x: number; y: number; dir: PedestrianDirection } | null {
  const midX = b.x + Math.floor(b.sizeX / 2);
  const midY = b.y + Math.floor(b.sizeY / 2);

  // 1. Przednia lewa krawędź (y = b.y + b.sizeY) -> budynek jest w kierunku NE (-y, dir = 2)
  const frontLeftCandidates: number[] = [];
  for (let x = b.x; x < b.x + b.sizeX; x++) {
    if (roadMap.has(`${x},${b.y + b.sizeY}`)) frontLeftCandidates.push(x);
  }
  if (frontLeftCandidates.length > 0) {
    frontLeftCandidates.sort((a, c) => Math.abs(a - midX) - Math.abs(c - midX));
    const rx = frontLeftCandidates[0];
    const ry = b.y + b.sizeY;
    return { x: rx + 0.5, y: ry + 0.35, dir: 2 };
  }

  // 2. Przednia prawa krawędź (x = b.x + b.sizeX) -> budynek jest w kierunku NW (-x, dir = 3)
  const frontRightCandidates: number[] = [];
  for (let y = b.y; y < b.y + b.sizeY; y++) {
    if (roadMap.has(`${b.x + b.sizeX},${y}`)) frontRightCandidates.push(y);
  }
  if (frontRightCandidates.length > 0) {
    frontRightCandidates.sort((a, c) => Math.abs(a - midY) - Math.abs(c - midY));
    const rx = b.x + b.sizeX;
    const ry = frontRightCandidates[0];
    return { x: rx + 0.35, y: ry + 0.5, dir: 3 };
  }

  return null;
}

export function getActivePedestrianRenderList(
  mapType: MapType,
  terrainTiles: Record<string, TileDef['type']>,
  roadTypes: Record<string, 'curb' | 'seamless' | 'dirt' | 'railway' | 'cross'>,
  placedBuildings: PlacedBuilding[]
): PedestrianRenderItem[] {
  if (mapType !== 'city') return [];

  const roadMap = buildWalkableRoadSet(terrainTiles, roadTypes);
  if (roadMap.size === 0) return [];

  const sig = `${roadMap.size}:${placedBuildings.map((b) => `${b.id}@${b.x},${b.y}`).join('|')}`;
  if (cachedSignature === sig) {
    return cachedStaticItems;
  }
  cachedSignature = sig;

  const prestigeBuildings = placedBuildings
    .filter((b) => PRESTIGE_PRIORITY.includes(b.typeId))
    .sort(
      (a, b) =>
        PRESTIGE_PRIORITY.indexOf(a.typeId) - PRESTIGE_PRIORITY.indexOf(b.typeId)
    );

  const items: PedestrianRenderItem[] = [];
  for (const b of prestigeBuildings) {
    if (items.length >= 6) break;
    const spot = findEntranceSpot(b, roadMap);
    if (!spot) continue;
    items.push({
      id: `elite_couple_entrance_${b.id}`,
      x: spot.x,
      y: spot.y,
      dir: spot.dir,
      frame: 0,
      bobOffsetPx: 0,
      depth: spot.x + spot.y,
    });
  }

  cachedStaticItems = items;
  return items;
}

export function drawPedestrianSprite(
  ctx: CanvasRenderingContext2D,
  ped: PedestrianRenderItem,
  assets: Record<string, HTMLImageElement>,
  tileW: number,
  tileH: number
) {
  const sheet = assets.ped_elite_couple_sheet;
  if (!sheet || !sheet.complete || sheet.naturalWidth === 0) return;

  const { x: footX, y: footY } = tileToScreen(ped.x, ped.y, tileW, tileH);

  // Referencyjna skala postaci w mieście (~17 px wysokości przy tileW=128, równa pracownikom Dużej Fabryki)
  const drawSize = tileW * PEDESTRIAN_DRAW_SCALE;
  const anchorScale = drawSize / CELL_SIZE;

  const sx = ped.frame * CELL_SIZE;
  const sy = ped.dir * CELL_SIZE;

  const dx = footX - drawSize / 2;
  const dy = footY - FOOT_ANCHOR_Y * anchorScale;

  ctx.drawImage(sheet, sx, sy, CELL_SIZE, CELL_SIZE, dx, dy, drawSize, drawSize);
}
