import { TILE_WIDTH, TILE_HEIGHT, GRID_SIZE_X, GRID_SIZE_Y, CATALOG } from './catalog';
import type { TileDef, BuildingState } from './types';
import { tileToScreen } from './isoMath';
import { type MapType } from './mapConfig';
import type { PlacedBuilding, BuildingCatalogItem } from './types';
import type { GameDate } from './clock/gameClockTypes';
import { renderGhostPreview } from './ghostPreviewRenderer';
import { renderBuildingProgressOverlays } from './buildingProgressOverlays';
import {
  drawPedestrianSprite,
  getActivePedestrianRenderList,
  type PedestrianRenderItem,
} from './pedestrians/pedestrianSystem';
import {
  drawRoadCartSprite,
  getActiveRoadCartRenderList,
  type RoadCartRenderItem,
} from './pedestrians/roadCartSystem';

export interface RenderParams {
  ctx: CanvasRenderingContext2D;
  canvasWidth: number;
  dpr: number;
  zoom: number;
  pan: { x: number; y: number };
  assets: Record<string, HTMLImageElement>;
  terrainTiles: Record<string, TileDef['type']>;
  roadOrientations: Record<string, 0 | 90>;
  roadTypes: Record<string, 'curb' | 'seamless' | 'dirt' | 'railway' | 'cross'>;
  placedBuildings: PlacedBuilding[];
  selectedType: BuildingCatalogItem | null;
  buildRotation: 0 | 90;
  hoverTile: { x: number; y: number } | null;
  gold: number;
  inspectingBuilding: PlacedBuilding | null;
  inspectingRoad: { x: number; y: number } | null;
  mapType?: MapType;
  tileWidth?: number;
  tileHeight?: number;
  gridSizeX?: number;
  gridSizeY?: number;
  buildingsState?: Record<string, BuildingState>;
  clockDate?: GameDate;
  mouseWorldPos?: { x: number; y: number } | null;
  showCoords?: boolean;
}

export function renderIsometricScene(p: RenderParams) {
  const { ctx, canvasWidth, dpr, zoom, pan, assets } = p;
  const tileW = p.tileWidth || TILE_WIDTH;
  const tileH = p.tileHeight || TILE_HEIGHT;
  const gridX = p.gridSizeX || GRID_SIZE_X;
  const gridY = p.gridSizeY || GRID_SIZE_Y;
  const mapType = p.mapType || 'city';

  ctx.save();
  ctx.scale(dpr * zoom, dpr * zoom);
  ctx.translate(canvasWidth / (2 * dpr * zoom) + pan.x, 60 + pan.y);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  // 1. Tło planszy (dostosowane również do wielkich map 100x100)
  ctx.fillStyle = '#141416';
  ctx.fillRect(-10000, -3000, 20000, 12000);

  // 2. Rysowanie kafelków terenu (w mieście x=-1 dokłada 3. pas morza)
  const allTiles: TileDef[] = [];
  const startX = p.mapType === 'rural' ? 0 : -1;
  for (let x = startX; x < gridX; x++) {
    for (let y = 0; y < gridY; y++) {
      const tType = x < 0 ? 'water' : p.terrainTiles[`${x},${y}`] || 'grass';
      allTiles.push({ x, y, type: tType });
    }
  }
  const sortedTiles = allTiles.sort((a, b) => a.x + a.y - (b.x + b.y));

  const cssW = canvasWidth / (dpr || 1);
  const canvasH = p.ctx.canvas.height / (dpr || 1);
  const transX = cssW / (2 * zoom) + pan.x;
  const transY = 60 + pan.y;

  sortedTiles.forEach((tile) => {
    const { x: topX, y: topY } = tileToScreen(tile.x, tile.y, tileW, tileH);

    // Viewport Culling: pomijanie kafelków poza widokiem ekranu (błyskawiczne 60 FPS na mapie 100x100)
    const pixelX = (topX + transX) * zoom;
    const pixelY = (topY + transY) * zoom;
    const margin = tileW * zoom * 1.5;
    if (pixelX < -margin || pixelX > cssW + margin || pixelY < -margin || pixelY > canvasH + margin) {
      return;
    }

    const screenX = topX - tileW / 2;
    const screenY = topY;

    let tileImgKey = 'tile_grass';
    if (tile.type === 'road') {
      const manualOri = p.roadOrientations[`${tile.x},${tile.y}`];
      const subType = p.roadTypes[`${tile.x},${tile.y}`] || 'curb';
      let dir = 'y';

      let isIntersection = false;
      if (manualOri !== undefined) {
        dir = manualOri === 0 ? 'y' : 'x';
      } else {
        const hasRoadY =
          p.terrainTiles[`${tile.x},${tile.y - 1}`] === 'road' ||
          p.terrainTiles[`${tile.x},${tile.y + 1}`] === 'road';
        const hasRoadX =
          p.terrainTiles[`${tile.x - 1},${tile.y}`] === 'road' ||
          p.terrainTiles[`${tile.x + 1},${tile.y}`] === 'road';

        if (hasRoadY && hasRoadX) {
          isIntersection = true;
        } else if (hasRoadY && !hasRoadX) dir = 'x';
        else if (hasRoadX && !hasRoadY) dir = 'y';
        else dir = tile.x === 2 && tile.y !== 2 ? 'x' : 'y';
      }

      if (subType === 'cross') {
        tileImgKey = 'tile_road_cross';
      } else if (subType === 'seamless') {
        tileImgKey = dir === 'x' ? 'tile_road_cobble_seamless_x' : 'tile_road_cobble_seamless_y';
      } else if (subType === 'dirt') {
        tileImgKey = dir === 'x' ? 'tile_road_dirt_x' : 'tile_road_dirt_y';
      } else if (subType === 'railway') {
        tileImgKey = dir === 'x' ? 'tile_railway_x' : 'tile_railway_y';
      } else if (isIntersection) {
        tileImgKey = 'tile_road_cross';
      } else {
        tileImgKey = dir === 'x' ? 'tile_road_x' : 'tile_road_y';
      }
    } else if (tile.type === 'water') {
      tileImgKey = 'tile_water';
    } else if (tile.type === 'quay') {
      if (tile.x === 2) {
        tileImgKey = 'tile_beach_shore';
      } else {
        tileImgKey = 'tile_quay';
      }
    }

    // Rysowanie płaskiego podłoża (trawa, droga, nabrzeże, woda)
    if (tile.type === 'road' && p.roadTypes[`${tile.x},${tile.y}`] === 'railway') {
      const grassImg = assets['tile_grass'];
      if (grassImg && grassImg.complete && grassImg.naturalWidth > 0) {
        ctx.drawImage(grassImg, screenX, screenY, tileW, tileH);
      }
    }
    const isDirtRoad = tile.type === 'road' && p.roadTypes[`${tile.x},${tile.y}`] === 'dirt';
    const waterDrop = 0;
    const tileImg = assets[tileImgKey] || assets['tile_grass'];
    if (tileImg && tileImg.complete && tileImg.naturalWidth > 0) {
      if (isDirtRoad) {
        ctx.drawImage(tileImg, screenX - 0.5, screenY - 0.5, tileW + 1, tileH + 1);
      } else {
        ctx.drawImage(tileImg, screenX, screenY, tileW, tileH);
      }
    }

    // Subtelna siatka (dla wody obniżona do poziomu lustra wody; pomijana na drogach szutrowych, aby nie tworzyć szwów)
    if (!isDirtRoad) {
      const gridOffsetY = tile.type === 'water' ? waterDrop : 0;
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(topX, topY + gridOffsetY);
      ctx.lineTo(topX + tileW / 2, topY + tileH / 2 + gridOffsetY);
      ctx.lineTo(topX, topY + tileH + gridOffsetY);
      ctx.lineTo(topX - tileW / 2, topY + tileH / 2 + gridOffsetY);
      ctx.closePath();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
      ctx.lineWidth = 0.75;
      ctx.stroke();
      ctx.restore();
    }
  });

  // 3. Rysowanie Obiektów Wznoszących się w Pionie (Budynki + Drzewa Leśne)
  // Topologiczne sortowanie głębokości: drzewa i obiekty leżące poniżej krawędzi ogrodzenia
  // są bezwzględnie rysowane PO budynku, dzięki czemu korony drzew naturalnie przykrywają płot.
  type ElevatedItem =
    | {
        kind: 'building';
        bldg: PlacedBuilding;
        x: number;
        y: number;
        sizeX: number;
        sizeY: number;
        depth: number;
      }
    | {
        kind: 'forest';
        tile: TileDef;
        x: number;
        y: number;
        sizeX: number;
        sizeY: number;
        depth: number;
      }
    | {
        kind: 'pedestrian';
        ped: PedestrianRenderItem;
        x: number;
        y: number;
        sizeX: number;
        sizeY: number;
        depth: number;
      }
    | {
        kind: 'cart';
        cart: RoadCartRenderItem;
        x: number;
        y: number;
        sizeX: number;
        sizeY: number;
        depth: number;
      }
    | {
        kind: 'pier';
        x: number;
        y: number;
        sizeX: number;
        sizeY: number;
        depth: number;
      };

  const elevatedItems: ElevatedItem[] = [];

  p.placedBuildings.forEach((bldg) => {
    elevatedItems.push({
      kind: 'building',
      bldg,
      x: bldg.x,
      y: bldg.y,
      sizeX: bldg.sizeX,
      sizeY: bldg.sizeY,
      depth: bldg.x + bldg.sizeX + bldg.y + bldg.sizeY,
    });
  });

  allTiles.forEach((tile) => {
    if (
      tile.type === 'forest_oak' ||
      tile.type === 'forest_pine' ||
      tile.type === 'forest_grove' ||
      tile.type === 'forest_palm' ||
      tile.type === 'forest_banyan' ||
      tile.type === 'forest_bamboo'
    ) {
      // Zabezpieczenie: jeśli na tym kafelku stoi jakikolwiek budynek, las nie może się rysować
      const isUnderBuilding = p.placedBuildings.some(
        (b) =>
          tile.x >= b.x &&
          tile.x < b.x + b.sizeX &&
          tile.y >= b.y &&
          tile.y < b.y + b.sizeY
      );
      if (isUnderBuilding) return;

      elevatedItems.push({
        kind: 'forest',
        tile,
        x: tile.x,
        y: tile.y,
        sizeX: 1,
        sizeY: 1,
        depth: tile.x + 1 + tile.y + 1,
      });
    }
  });

  const pedestrians = getActivePedestrianRenderList(
    p.mapType ?? 'city',
    p.terrainTiles,
    p.roadTypes,
    p.placedBuildings
  );
  pedestrians.forEach((ped) => {
    elevatedItems.push({
      kind: 'pedestrian',
      ped,
      x: ped.x,
      y: ped.y,
      sizeX: 0,
      sizeY: 0,
      depth: ped.depth,
    });
  });

  const roadCarts = getActiveRoadCartRenderList(
    p.mapType ?? 'city',
    p.terrainTiles,
    p.roadTypes,
    p.placedBuildings
  );
  roadCarts.forEach((cart) => {
    elevatedItems.push({
      kind: 'cart',
      cart,
      x: cart.x,
      y: cart.y,
      sizeX: 0,
      sizeY: 0,
      depth: cart.depth,
    });
  });

  if (p.mapType !== 'rural') {
    elevatedItems.push({
      kind: 'pier',
      x: 0,
      y: 5,
      sizeX: 3,
      sizeY: 1,
      depth: 0 + 3 + 5 + 1,
    });
  }

  // Komparator głębokości dla rzutu izometrycznego 2.5D
  elevatedItems.sort((a, b) => {
    // Relacja: Drzewo / Pieszy / Pojazd (cart) vs Budynek
    // Jeżeli obiekt znajduje się poniżej/przed prawą lub lewą przednią krawędzią budynku,
    // to jest PRZED budynkiem i musi być narysowane PO nim (na wierzchu).
    if ((a.kind === 'forest' || a.kind === 'pedestrian' || a.kind === 'cart') && b.kind === 'building') {
      const inFrontOfRightEdge = a.x >= b.x + b.sizeX && a.y >= b.y;
      const inFrontOfLeftEdge = a.y >= b.y + b.sizeY && a.x >= b.x;
      if (inFrontOfRightEdge || inFrontOfLeftEdge) return 1;
      if (a.x < b.x + b.sizeX && a.y < b.y + b.sizeY) return -1;
      return a.depth - b.depth;
    }

    if (a.kind === 'building' && (b.kind === 'forest' || b.kind === 'pedestrian' || b.kind === 'cart')) {
      const inFrontOfRightEdge = b.x >= a.x + a.sizeX && b.y >= a.y;
      const inFrontOfLeftEdge = b.y >= a.y + a.sizeY && b.x >= a.x;
      if (inFrontOfRightEdge || inFrontOfLeftEdge) return -1;
      if (b.x < a.x + a.sizeX && b.y < a.y + a.sizeY) return 1;
      return a.depth - b.depth;
    }

    // Budynek vs Budynek lub Drzewo vs Drzewo
    if (a.x >= b.x + b.sizeX && a.y + a.sizeY > b.y) return 1;
    if (a.y >= b.y + b.sizeY && a.x + a.sizeX > b.x) return 1;
    if (b.x >= a.x + a.sizeX && b.y + b.sizeY > a.y) return -1;
    if (b.y >= a.y + a.sizeY && b.x + b.sizeX > a.x) return -1;

    // Domyślne sortowanie rosnąco po głębokości rzutu
    return a.depth - b.depth;
  });

  elevatedItems.forEach((item) => {
    if (item.kind === 'building') {
      const bldg = item.bldg;
      const catItem = CATALOG.find((c) => c.typeId === bldg.typeId);
      if (!catItem) return;

      const rot: 0 | 90 =
        !catItem.isSquare &&
        catItem.defaultSizeX !== catItem.defaultSizeY &&
        bldg.sizeX === catItem.defaultSizeY &&
        bldg.sizeY === catItem.defaultSizeX
          ? 90
          : !catItem.isSquare &&
            catItem.defaultSizeX !== catItem.defaultSizeY &&
            bldg.sizeX === catItem.defaultSizeX &&
            bldg.sizeY === catItem.defaultSizeY
          ? 0
          : bldg.rotation || 0;
      const spriteKey = `${catItem.spriteBaseName}_${rot === 0 ? 'norm' : 'rot90'}`;
      const img = assets[spriteKey];

      if (img && img.complete && img.naturalWidth > 0) {
        const topX = (bldg.x - bldg.y) * (tileW / 2);
        const topY = (bldg.x + bldg.y) * (tileH / 2);
        const rightX = (bldg.x + bldg.sizeX - bldg.y) * (tileW / 2);
        const rightY = (bldg.x + bldg.sizeX + bldg.y) * (tileH / 2);
        const bottomX = (bldg.x + bldg.sizeX - (bldg.y + bldg.sizeY)) * (tileW / 2);
        const bottomY = (bldg.x + bldg.sizeX + (bldg.y + bldg.sizeY)) * (tileH / 2);
        const leftX = (bldg.x - (bldg.y + bldg.sizeY)) * (tileW / 2);
        const leftY = (bldg.x + (bldg.y + bldg.sizeY)) * (tileH / 2);

        const currentPlotWidth = (bldg.sizeX + bldg.sizeY) * (tileW / 2);
        const scale = currentPlotWidth / catItem.baseWidth;
        const w = img.naturalWidth * scale;
        const h = img.naturalHeight * scale;

        let anchorX = catItem.anchorNormX;
        const anchorY = catItem.anchorNormY;
        if (rot === 90 && !catItem.isSquare) {
          anchorX = img.naturalWidth - catItem.anchorNormX;
        }

        const drawX = bottomX - anchorX * scale;
        const drawY = bottomY - anchorY * scale;

        // Cień pod budynkiem (wyłączony dla obiektów z pełnym podłożem rolniczym, przemysłowym i usługowym)
        if (catItem.category !== 'Budynki rolnicze' && catItem.category !== 'Budynki przemysłowe' && catItem.category !== 'Budynki usługowe') {
          ctx.save();
          ctx.beginPath();
          ctx.moveTo(topX, topY);
          ctx.lineTo(rightX, rightY);
          ctx.lineTo(bottomX, bottomY);
          ctx.lineTo(leftX, leftY);
          ctx.closePath();
          ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
          ctx.fill();
          ctx.restore();
        }

        if (catItem.yardSpriteBaseName && catItem.yardBaseWidth && catItem.yardAnchorNormX !== undefined && catItem.yardAnchorNormY !== undefined) {
          const yardKey = `${catItem.yardSpriteBaseName}_${rot === 0 ? 'norm' : 'rot90'}`;
          const yardImg = assets[yardKey];
          if (yardImg && yardImg.complete && yardImg.naturalWidth > 0) {
            const yScale = currentPlotWidth / catItem.yardBaseWidth;
            const yW = yardImg.naturalWidth * yScale;
            const yH = yardImg.naturalHeight * yScale;
            const yAnchorX = rot === 90 && !catItem.isSquare ? yardImg.naturalWidth - catItem.yardAnchorNormX : catItem.yardAnchorNormX;
            ctx.drawImage(yardImg, bottomX - yAnchorX * yScale, bottomY - catItem.yardAnchorNormY * yScale, yW, yH);
          }
        }

        ctx.drawImage(img, drawX, drawY, w, h);
      } else {
        // Fallback dla płaskich zaślepek lub ładujących się grafik
        const topX = (bldg.x - bldg.y) * (tileW / 2);
        const topY = (bldg.x + bldg.y) * (tileH / 2);
        const rightX = (bldg.x + bldg.sizeX - bldg.y) * (tileW / 2);
        const rightY = (bldg.x + bldg.sizeX + bldg.y) * (tileH / 2);
        const bottomX = (bldg.x + bldg.sizeX - (bldg.y + bldg.sizeY)) * (tileW / 2);
        const bottomY = (bldg.x + bldg.sizeX + (bldg.y + bldg.sizeY)) * (tileH / 2);
        const leftX = (bldg.x - (bldg.y + bldg.sizeY)) * (tileW / 2);
        const leftY = (bldg.x + (bldg.y + bldg.sizeY)) * (tileH / 2);

        ctx.save();
        ctx.beginPath();
        ctx.moveTo(topX, topY);
        ctx.lineTo(rightX, rightY);
        ctx.lineTo(bottomX, bottomY);
        ctx.lineTo(leftX, leftY);
        ctx.closePath();
        ctx.fillStyle = 'rgba(55, 65, 81, 0.92)';
        ctx.fill();
        ctx.lineWidth = 2.5;
        ctx.strokeStyle = '#f59e0b';
        ctx.stroke();

        const centerX = (leftX + rightX) / 2;
        const centerY = (topY + bottomY) / 2;
        ctx.fillStyle = '#fde68a';
        ctx.font = 'bold 13px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(catItem.name.toUpperCase(), centerX, centerY);
        ctx.restore();
      }
    } else if (item.kind === 'pier') {
      const pierImg = assets['pier_3x1'];
      if (pierImg && pierImg.complete && pierImg.naturalWidth > 0) {
        const { x: topX, y: topY } = tileToScreen(-0.8, 5, tileW, tileH);
        const drawW = tileW * 2.03;
        const drawH = drawW * (pierImg.naturalHeight / pierImg.naturalWidth);
        ctx.drawImage(pierImg, topX - tileW * 0.165, topY - tileH * 0.145, drawW, drawH);
      }
    } else if (item.kind === 'pedestrian') {
      drawPedestrianSprite(ctx, item.ped, assets, tileW, tileH);
    } else if (item.kind === 'cart') {
      drawRoadCartSprite(ctx, item.cart, assets, tileW, tileH);
    } else {
      // Rysowanie drzew leśnych
      const tile = item.tile;
      const { x: topX, y: topY } = tileToScreen(tile.x, tile.y, tileW, tileH);
      const forestImg = assets[`tile_${tile.type}`];

      if (forestImg && forestImg.complete && forestImg.naturalWidth > 0) {
        let baseWidth = 702;
        let anchorX = 428;
        let anchorY = 992;
        if (tile.type === 'forest_pine') {
          baseWidth = 509;
          anchorX = 277;
          anchorY = 956;
        } else if (tile.type === 'forest_grove') {
          baseWidth = 702;
          anchorX = 386;
          anchorY = 987;
        } else if (tile.type === 'forest_palm') {
          baseWidth = 621;
          anchorX = 314;
          anchorY = 837;
        } else if (tile.type === 'forest_banyan') {
          baseWidth = 705;
          anchorX = 424;
          anchorY = 895;
        } else if (tile.type === 'forest_bamboo') {
          baseWidth = 794;
          anchorX = 398;
          anchorY = 917;
        }

        const scale = tileW / baseWidth;
        const w = forestImg.naturalWidth * scale;
        const h = forestImg.naturalHeight * scale;
        const bottomX = topX;
        const bottomY = topY + tileH;
        const drawX = bottomX - anchorX * scale;
        const drawY = bottomY - anchorY * scale;

        ctx.drawImage(forestImg, drawX, drawY, w, h);
      }
    }
  });

  // 3.5. Paski postępu i wskaźniki nad budynkami (wieś i miasto)
  renderBuildingProgressOverlays({
    ctx,
    placedBuildings: p.placedBuildings,
    tileW,
    tileH,
    buildingsState: p.buildingsState,
    clockDate: p.clockDate,
    mouseWorldPos: p.mouseWorldPos,
    assets,
  });

  // 4. Podgląd stawiania (Ghost Preview)
  if (p.selectedType && p.hoverTile) {
    renderGhostPreview({
      ctx,
      selectedType: p.selectedType,
      hoverTile: p.hoverTile,
      buildRotation: p.buildRotation,
      mapType,
      tileW,
      tileH,
      gridX,
      gridY,
      placedBuildings: p.placedBuildings,
      terrainTiles: p.terrainTiles,
      gold: p.gold,
      assets,
    });
  }

  // 5. Wyróżnienie inspekcji (Droga)
  if (p.inspectingRoad) {
    const { x: topX, y: topY } = tileToScreen(p.inspectingRoad.x, p.inspectingRoad.y, tileW, tileH);
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(topX, topY);
    ctx.lineTo(topX + tileW / 2, topY + tileH / 2);
    ctx.lineTo(topX, topY + tileH);
    ctx.lineTo(topX - tileW / 2, topY + tileH / 2);
    ctx.closePath();
    ctx.fillStyle = 'rgba(245, 158, 11, 0.35)';
    ctx.fill();
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.restore();
  }

  // 6. Wyróżnienie inspekcji (Budynek)
  if (p.inspectingBuilding) {
    const b = p.inspectingBuilding;
    const topX = (b.x - b.y) * (tileW / 2);
    const topY = (b.x + b.y) * (tileH / 2);
    const rightX = (b.x + b.sizeX - b.y) * (tileW / 2);
    const rightY = (b.x + b.sizeX + b.y) * (tileH / 2);
    const bottomX = (b.x + b.sizeX - (b.y + b.sizeY)) * (tileW / 2);
    const bottomY = (b.x + b.sizeX + (b.y + b.sizeY)) * (tileH / 2);
    const leftX = (b.x - (b.y + b.sizeY)) * (tileW / 2);
    const leftY = (b.x + (b.y + b.sizeY)) * (tileH / 2);

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(topX, topY);
    ctx.lineTo(rightX, rightY);
    ctx.lineTo(bottomX, bottomY);
    ctx.lineTo(leftX, leftY);
    ctx.closePath();
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.restore();
  }

  // 7. Robocza nakładka współrzędnych (x,y) na każdym polu mapy (szybki fillText bez kosztownego strokeText)
  if (p.showCoords && tileW * zoom >= 34) {
    const waterDrop = tileH * 0.14;
    const fontSize = Math.max(9, Math.round(tileH * 0.15));
    ctx.save();
    ctx.font = `bold ${fontSize}px monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    sortedTiles.forEach((tile) => {
      const { x: topX, y: topY } = tileToScreen(tile.x, tile.y, tileW, tileH);
      const pixelX = (topX + transX) * zoom;
      const pixelY = (topY + transY) * zoom;
      const margin = tileW * zoom * 1.5;
      if (pixelX < -margin || pixelX > cssW + margin || pixelY < -margin || pixelY > canvasH + margin) {
        return;
      }
      const offsetY = tile.type === 'water' ? waterDrop : 0;
      const cx = topX;
      const cy = topY + tileH / 2 + offsetY;
      const label = `${tile.x},${tile.y}`;
      ctx.fillStyle = 'rgba(0, 0, 0, 0.72)';
      ctx.fillText(label, cx + 1, cy + 1);
      ctx.fillStyle = '#fef08a';
      ctx.fillText(label, cx, cy);
    });
    ctx.restore();
  }

  ctx.restore();
}
