import type { PlacedBuilding, TileDef } from '../types';
import type { MapType } from '../mapConfig';
import { tileToScreen } from '../isoMath';

export interface RoadCartRenderItem {
  id: string;
  vehicleType: 'cart' | 'velocipede' | 'children' | 'dog';
  x: number;
  y: number;
  axis: 'x' | 'y'; // 'x' -> *_norm (wzdłuż +X / SE), 'y' -> *_rot90 (wzdłuż +Y / SW)
  depth: number;
}

const WORKER_AND_SLUM_TYPES = new Set([
  'slums_east_end',
  'slums_mumbai',
  'tenement_workers',
  'tenement_workers_mumbai',
]);

let cachedCartSignature = '';
let cachedCartItems: RoadCartRenderItem[] = [];

/**
 * Wyznacza deterministycznie kilka furmanek, welocypedów oraz grupek dzieci
 * (przy slumsach i kamienicach robotniczych) na drogach.
 */
export function getActiveRoadCartRenderList(
  mapType: MapType,
  terrainTiles: Record<string, TileDef['type']>,
  roadTypes: Record<string, 'curb' | 'seamless' | 'dirt' | 'railway' | 'cross'>,
  placedBuildings: PlacedBuilding[] = []
): RoadCartRenderItem[] {
  if (mapType === 'world') return [];

  const roadCoords: Array<{ x: number; y: number; key: string }> = [];
  const roadSet = new Set<string>();

  for (const [key, tType] of Object.entries(terrainTiles)) {
    if (tType === 'road' && roadTypes[key] !== 'railway' && roadTypes[key] !== 'cross') {
      const [xs, ys] = key.split(',');
      const x = Number(xs);
      const y = Number(ys);
      roadCoords.push({ x, y, key });
      roadSet.add(key);
    }
  }

  const targetBuildings = placedBuildings.filter((b) => WORKER_AND_SLUM_TYPES.has(b.typeId));
  const bldgSig = targetBuildings.map((b) => `${b.id}:${b.x},${b.y}`).join('|');
  const sig = `${mapType}:${roadCoords.length}:${bldgSig}`;
  if (cachedCartSignature === sig) {
    return cachedCartItems;
  }
  cachedCartSignature = sig;

  if (roadCoords.length === 0) {
    cachedCartItems = [];
    return [];
  }

  // Wybierz czyste, proste odcinki (tylko sąsiedzi w jednej osi X lub Y, bez skrzyżowań)
  const candidates: Array<{ x: number; y: number; axis: 'x' | 'y'; score: number }> = [];
  for (const r of roadCoords) {
    const hasX = roadSet.has(`${r.x - 1},${r.y}`) && roadSet.has(`${r.x + 1},${r.y}`);
    const hasY = roadSet.has(`${r.x},${r.y - 1}`) && roadSet.has(`${r.x},${r.y + 1}`);
    const anyX = roadSet.has(`${r.x - 1},${r.y}`) || roadSet.has(`${r.x + 1},${r.y}`);
    const anyY = roadSet.has(`${r.x},${r.y - 1}`) || roadSet.has(`${r.x},${r.y + 1}`);

    if (hasX && !anyY) {
      const score = ((r.x * 73856093) ^ (r.y * 19349663)) >>> 0;
      candidates.push({ x: r.x, y: r.y, axis: 'x', score });
    } else if (hasY && !anyX) {
      const score = ((r.x * 83492791) ^ (r.y * 297121507)) >>> 0;
      candidates.push({ x: r.x, y: r.y, axis: 'y', score });
    }
  }

  // Stabilne sortowanie deterministyczne, żeby furmanki były ładnie rozrzucone po mieście i wsi
  candidates.sort((a, b) => a.score - b.score);

  const maxCarts = mapType === 'rural' ? 6 : 5;
  const maxVelocipedes = mapType === 'rural' ? 2 : 5;
  const minDist = mapType === 'rural' ? 10 : 5;
  const chosen: RoadCartRenderItem[] = [];

  for (const c of candidates) {
    if (chosen.length >= maxCarts) break;
    const tooClose = chosen.some((other) => Math.hypot(other.x - (c.x + 0.5), other.y - (c.y + 0.5)) < minDist);
    if (tooClose) continue;
    // Umieszczenie na 1 połowie jezdni (brytyjski lewy pas względem kierunku jazdy)
    const laneX = c.axis === 'y' ? c.x + 0.7 : c.x + 0.5;
    const laneY = c.axis === 'x' ? c.y + 0.3 : c.y + 0.5;
    chosen.push({
      id: `cart_${c.x}_${c.y}`,
      vehicleType: 'cart',
      x: laneX,
      y: laneY,
      axis: c.axis,
      depth: laneX + laneY + 0.3,
    });
  }

  // Dodaj kilka welocypedów na prostych odcinkach dróg (na tym samym pasie jezdni, z odstępem od furmanek)
  const veloCandidates = [...candidates].sort((a, b) => ((a.score ^ 0x5bd1e995) >>> 0) - ((b.score ^ 0x5bd1e995) >>> 0));
  let veloCount = 0;
  const veloMinDist = mapType === 'rural' ? 8 : 4;
  for (const c of veloCandidates) {
    if (veloCount >= maxVelocipedes) break;
    const laneX = c.axis === 'y' ? c.x + 0.7 : c.x + 0.5;
    const laneY = c.axis === 'x' ? c.y + 0.3 : c.y + 0.5;
    const tooClose = chosen.some((other) => Math.hypot(other.x - laneX, other.y - laneY) < veloMinDist);
    if (tooClose) continue;
    chosen.push({
      id: `velo_${c.x}_${c.y}`,
      vehicleType: 'velocipede',
      x: laneX,
      y: laneY,
      axis: c.axis,
      depth: laneX + laneY + 0.25,
    });
    veloCount++;
  }

  // Dodaj grupki bawiących się dzieci przy slumsach i kamienicach robotniczych
  const childrenPositions: Array<{ x: number; y: number }> = [];
  for (const b of targetBuildings) {
    // Szukaj przyległej drogi wzdłuż przednich krawędzi budynku (najpierw +Y i +X, potem -Y i -X)
    const adjSlots: Array<{ x: number; y: number; axis: 'x' | 'y' }> = [];
    for (let dx = 0; dx < b.sizeX; dx++) {
      if (roadSet.has(`${b.x + dx},${b.y + b.sizeY}`)) {
        adjSlots.push({ x: b.x + dx + 0.5, y: b.y + b.sizeY + 0.28, axis: 'x' });
      }
    }
    for (let dy = 0; dy < b.sizeY; dy++) {
      if (roadSet.has(`${b.x + b.sizeX},${b.y + dy}`)) {
        adjSlots.push({ x: b.x + b.sizeX + 0.28, y: b.y + dy + 0.5, axis: 'y' });
      }
    }
    for (let dx = 0; dx < b.sizeX; dx++) {
      if (roadSet.has(`${b.x + dx},${b.y - 1}`)) {
        adjSlots.push({ x: b.x + dx + 0.5, y: b.y - 0.28, axis: 'x' });
      }
    }
    for (let dy = 0; dy < b.sizeY; dy++) {
      if (roadSet.has(`${b.x - 1},${b.y + dy}`)) {
        adjSlots.push({ x: b.x - 0.28, y: b.y + dy + 0.5, axis: 'y' });
      }
    }

    const pick = adjSlots.find(
      (slot) =>
        !childrenPositions.some((p) => Math.hypot(p.x - slot.x, p.y - slot.y) < 2.2) &&
        !chosen.some((other) => Math.hypot(other.x - slot.x, other.y - slot.y) < 1.1)
    );
    if (pick) {
      childrenPositions.push({ x: pick.x, y: pick.y });
      chosen.push({
        id: `children_${b.id}`,
        vehicleType: 'children',
        x: pick.x,
        y: pick.y,
        axis: pick.axis,
        depth: pick.x + pick.y + 0.2,
      });
    }
  }

  // Dodaj kilkanaście psów biegnących wzdłuż chodników/krawężników (zgodnie ze skalą skill_1880)
  const maxDogs = mapType === 'rural' ? 12 : 16;
  const dogCandidates = [...candidates].sort((a, b) => ((a.score ^ 0x27d4eb2d) >>> 0) - ((b.score ^ 0x27d4eb2d) >>> 0));
  let dogCount = 0;
  const dogMinDist = mapType === 'rural' ? 3.5 : 2.2;
  for (const c of dogCandidates) {
    if (dogCount >= maxDogs) break;
    const laneX = c.axis === 'y' ? c.x + 0.78 : c.x + 0.5;
    const laneY = c.axis === 'x' ? c.y + 0.22 : c.y + 0.5;
    const tooClose = chosen.some((other) => Math.hypot(other.x - laneX, other.y - laneY) < dogMinDist);
    if (tooClose) continue;
    chosen.push({
      id: `dog_${c.x}_${c.y}`,
      vehicleType: 'dog',
      x: laneX,
      y: laneY,
      axis: c.axis,
      depth: laneX + laneY + 0.18,
    });
    dogCount++;
  }

  cachedCartItems = chosen;
  return chosen;
}

export function drawRoadCartSprite(
  ctx: CanvasRenderingContext2D,
  cart: RoadCartRenderItem,
  assets: Record<string, HTMLImageElement>,
  tileW: number,
  tileH: number
) {
  const isVelo = cart.vehicleType === 'velocipede';
  const isChildren = cart.vehicleType === 'children';
  const isDog = cart.vehicleType === 'dog';
  const imgKey = isDog
    ? (cart.axis === 'x' ? 'street_dog_norm' : 'street_dog_rot90')
    : isChildren
      ? (cart.axis === 'x' ? 'street_children_norm' : 'street_children_rot90')
      : isVelo
        ? (cart.axis === 'x' ? 'velocipede_norm' : 'velocipede_rot90')
        : (cart.axis === 'x' ? 'horse_cart_norm' : 'horse_cart_rot90');
  const img = assets[imgKey];
  if (!img || !img.complete || img.naturalWidth === 0) return;

  const { x: centerX, y: centerY } = tileToScreen(cart.x, cart.y, tileW, tileH);
  // Referencja skali dla sprite'ów tight-cropped: 1 dorosły pieszy = ~0.12 * tileW (~15.5 px przy tileW=128)
  if (isDog) {
    // Pies średniej wielkości (~35% dorosłego -> ~7 px z uniesionym ogonem przy tileW=128)
    const drawH = tileW * 0.055;
    const drawW = drawH * (img.naturalWidth / img.naturalHeight);
    const dx = centerX - drawW * 0.5;
    const dy = centerY - drawH * 0.80;
    ctx.drawImage(img, dx, dy, drawW, drawH);
    return;
  }
  if (isChildren) {
    // Dzieci (~65% dorosłego = ~10.5 px stojący chłopiec -> ~14.7 px cały sprite z obręczą)
    const drawH = tileW * 0.115;
    const drawW = drawH * (img.naturalWidth / img.naturalHeight);
    const dx = centerX - drawW * 0.5;
    const dy = centerY - drawH * 0.78;
    ctx.drawImage(img, dx, dy, drawW, drawH);
    return;
  }

  if (isVelo) {
    // Człowiek na wysokim welocypedzie (~22.4 px przy tileW=128)
    const drawH = tileW * 0.175;
    const drawW = drawH * (img.naturalWidth / img.naturalHeight);
    const dx = centerX - drawW * 0.5;
    const dy = centerY - drawH * 0.80;
    ctx.drawImage(img, dx, dy, drawW, drawH);
    return;
  }

  // Skala furmanki dopasowana 1:1 do wysokości przechodniów na ulicach (~22 px przy tileW=128)
  const drawW = tileW * 0.42;
  const drawH = drawW * (img.naturalHeight / img.naturalWidth);

  const dx = centerX - drawW * 0.5;
  const dy = centerY - drawH * 0.64;

  ctx.drawImage(img, dx, dy, drawW, drawH);
}
