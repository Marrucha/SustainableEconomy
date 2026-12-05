import { CATALOG } from './catalog';
import type { PlacedBuilding, BuildingState } from './types';
import type { GameDate } from './clock/gameClockTypes';
import { countAttachedPastures } from './pastureTopology';
import { getCurrentCompanyLogo } from './modal/industrySupplyConfig';
import { PUBLIC_OR_INFRA_IDS } from './modal/MyCompanyModal';
import { renderFarmProgressOverlay } from './farmOverlayRenderer';
import { renderLivestockProgressOverlay } from './livestockOverlayRenderer';
import { renderOrchardProgressOverlay } from './orchardOverlayRenderer';
import { renderMineOverlay } from './mineOverlayRenderer';
import { renderWoodcutterOverlay } from './woodcutterOverlayRenderer';
import { renderFlaxProgressOverlay } from './flaxOverlayRenderer';
import { renderHopProgressOverlay } from './hopOverlayRenderer';
import { renderMarketplaceOverlay } from './marketplaceOverlayRenderer';

export interface ProgressOverlaysParams {
  ctx: CanvasRenderingContext2D;
  placedBuildings: PlacedBuilding[];
  tileW: number;
  tileH: number;
  buildingsState?: Record<string, BuildingState>;
  clockDate?: GameDate;
  mouseWorldPos?: { x: number; y: number } | null;
  assets?: Record<string, HTMLImageElement>;
}

export function renderBuildingProgressOverlays(p: ProgressOverlaysParams) {
  const { ctx, placedBuildings, tileW, tileH, buildingsState, clockDate, mouseWorldPos } = p;

  placedBuildings.forEach((bldg) => {
    // 1. Farma Zbożowa
    if (bldg.typeId === 'wheat_farm') {
      const catItem = CATALOG.find((c) => c.typeId === bldg.typeId);
      if (!catItem) return;
      const currentPlotWidth = (bldg.sizeX + bldg.sizeY) * (tileW / 2);
      const scale = currentPlotWidth / catItem.baseWidth;
      const bottomY = (bldg.x + bldg.sizeX + (bldg.y + bldg.sizeY)) * (tileH / 2);
      const drawY = bottomY - catItem.anchorNormY * scale;
      const topPlotY = (bldg.x + bldg.y) * (tileH / 2);
      const labelY = topPlotY - Math.min(42, Math.max(12, (topPlotY - drawY) * 0.45));

      renderFarmProgressOverlay({
        ctx,
        bldg,
        catItem,
        tileW,
        tileH,
        drawY,
        labelBottomY: labelY + 8,
        farmState: buildingsState?.[bldg.id]?.farmCapitalism,
        ownedHorsesCount: buildingsState?.[bldg.id]?.ownedHorses?.length ?? 0,
        clockDate,
        mouseWorldPos,
        cropThumb: p.assets?.wheat_field_thumb,
      });
    }

    // 2. Plantacja Lnu
    if (bldg.typeId === 'flax_farm') {
      const catItem = CATALOG.find((c) => c.typeId === bldg.typeId);
      if (!catItem) return;
      const currentPlotWidth = (bldg.sizeX + bldg.sizeY) * (tileW / 2);
      const scale = currentPlotWidth / (catItem.baseWidth || 1000);
      const bottomY = (bldg.x + bldg.sizeX + (bldg.y + bldg.sizeY)) * (tileH / 2);
      const drawY = bottomY - (catItem.anchorNormY || 750) * scale;

      renderFlaxProgressOverlay({
        ctx,
        bldg,
        catItem,
        tileW,
        tileH,
        drawY,
        flaxState: buildingsState?.[bldg.id]?.flaxState,
        clockDate,
        mouseWorldPos,
      });
    }

    // 2b. Farma Chmielu
    if (bldg.typeId === 'hop_farm') {
      const catItem = CATALOG.find((c) => c.typeId === bldg.typeId);
      if (!catItem) return;
      const currentPlotWidth = (bldg.sizeX + bldg.sizeY) * (tileW / 2);
      const scale = currentPlotWidth / (catItem.baseWidth || 1000);
      const bottomY = (bldg.x + bldg.sizeX + (bldg.y + bldg.sizeY)) * (tileH / 2);
      const drawY = bottomY - (catItem.anchorNormY || 750) * scale;

      renderHopProgressOverlay({
        ctx,
        bldg,
        catItem,
        tileW,
        tileH,
        drawY,
        hopState: buildingsState?.[bldg.id]?.hopState,
        clockDate,
        mouseWorldPos,
      });
    }

    // 3. Ferma Zwierzęca
    if (bldg.typeId === 'livestock_farm') {
      const catItem = CATALOG.find((c) => c.typeId === bldg.typeId);
      if (!catItem) return;
      const currentPlotWidth = (bldg.sizeX + bldg.sizeY) * (tileW / 2);
      const scale = currentPlotWidth / (catItem.baseWidth || 1095);
      const bottomY = (bldg.x + bldg.sizeX + (bldg.y + bldg.sizeY)) * (tileH / 2);
      const drawY = bottomY - catItem.anchorNormY * scale;
      const topPlotY = (bldg.x + bldg.y) * (tileH / 2);
      const labelY = topPlotY - Math.min(42, Math.max(12, (topPlotY - drawY) * 0.45));

      renderLivestockProgressOverlay({
        ctx,
        bldg,
        catItem,
        tileW,
        tileH,
        drawY,
        labelBottomY: labelY + 8,
        livestockState: buildingsState?.[bldg.id]?.livestockState,
        attachedPasturesCount: countAttachedPastures(bldg, placedBuildings),
        clockDate,
        mouseWorldPos,
        horseThumb: p.assets?.horse_pasture_thumb,
      });
    }

    // 4. Sad Owocowy
    if (bldg.typeId.startsWith('orchard')) {
      const catItem = CATALOG.find((c) => c.typeId === bldg.typeId);
      if (!catItem) return;
      const currentPlotWidth = (bldg.sizeX + bldg.sizeY) * (tileW / 2);
      const scale = currentPlotWidth / (catItem.baseWidth || 1011);
      const bottomY = (bldg.x + bldg.sizeX + (bldg.y + bldg.sizeY)) * (tileH / 2);
      const drawY = bottomY - catItem.anchorNormY * scale;

      renderOrchardProgressOverlay({
        ctx,
        bldg,
        catItem,
        tileW,
        tileH,
        drawY,
        orchardState: buildingsState?.[bldg.id]?.orchardState,
        clockDate,
        mouseWorldPos,
      });
    }

    // 5. Kopalnia
    if (bldg.typeId.startsWith('mine_')) {
      const catItem = CATALOG.find((c) => c.typeId === bldg.typeId);
      if (!catItem) return;
      const currentPlotWidth = (bldg.sizeX + bldg.sizeY) * (tileW / 2);
      const scale = currentPlotWidth / (catItem.baseWidth || 1007);
      const bottomY = (bldg.x + bldg.sizeX + (bldg.y + bldg.sizeY)) * (tileH / 2);
      const drawY = bottomY - (catItem.anchorNormY || 909) * scale;
      const centerX = (bldg.x + bldg.sizeX / 2 - (bldg.y + bldg.sizeY / 2)) * (tileW / 2);

      renderMineOverlay(ctx, bldg, centerX, drawY + 80, buildingsState?.[bldg.id], clockDate);
    }

    // 6. Wyręb Drewna
    if (bldg.typeId === 'woodcutter') {
      const catItem = CATALOG.find((c) => c.typeId === bldg.typeId);
      if (!catItem) return;
      const currentPlotWidth = (bldg.sizeX + bldg.sizeY) * (tileW / 2);
      const scale = currentPlotWidth / (catItem.baseWidth || 1290);
      const bottomY = (bldg.x + bldg.sizeX + (bldg.y + bldg.sizeY)) * (tileH / 2);
      const drawY = bottomY - (catItem.anchorNormY || 671) * scale;
      const centerX = (bldg.x + bldg.sizeX / 2 - (bldg.y + bldg.sizeY / 2)) * (tileW / 2);

      renderWoodcutterOverlay(ctx, bldg, centerX, drawY + 40, buildingsState?.[bldg.id], clockDate, mouseWorldPos);
    }

    // 7. Targowisko Miejskie (wskaźnik naszego straganu i odliczanie do przetargu)
    if (bldg.typeId === 'marketplace') {
      const catItem = CATALOG.find((c) => c.typeId === bldg.typeId);
      if (!catItem) return;
      const currentPlotWidth = (bldg.sizeX + bldg.sizeY) * (tileW / 2);
      const scale = currentPlotWidth / (catItem.baseWidth || 1000);
      const bottomY = (bldg.x + bldg.sizeX + (bldg.y + bldg.sizeY)) * (tileH / 2);
      const drawY = bottomY - (catItem.anchorNormY || 700) * scale;

      renderMarketplaceOverlay({
        ctx,
        bldg,
        catItem,
        tileW,
        drawY,
        buildingState: buildingsState?.[bldg.id],
        clockDate,
      });
    }
    // 8. Mały napis z nazwą nad każdym budynkiem
    if (
      !bldg.typeId.startsWith('road') &&
      bldg.typeId !== 'railway_track' &&
      bldg.typeId !== 'oak'
    ) {
      const catItem = CATALOG.find((c) => c.typeId === bldg.typeId);
      const PLANTATION_PREFIX: Record<string, string> = {
        rubber_plantation: 'Plantacja kauczuku',
        tobacco_plantation: 'Plantacja tytoniu',
        cotton_plantation: 'Plantacja bawełny',
        sugar_beet_farm: 'Plantacja trzciny cukrowej',
      };
      const rawLabel = buildingsState?.[bldg.id]?.enterpriseName || bldg.name || catItem?.name;
      const label =
        rawLabel && PLANTATION_PREFIX[bldg.typeId] && rawLabel.startsWith('Farma zbożowa')
          ? rawLabel.replace(/^Farma zbożowa/, PLANTATION_PREFIX[bldg.typeId])
          : rawLabel;
      if (label) {
        const currentPlotWidth = (bldg.sizeX + bldg.sizeY) * (tileW / 2);
        const baseW = catItem?.baseWidth || 1000;
        const scale = currentPlotWidth / baseW;
        const bottomY = (bldg.x + bldg.sizeX + (bldg.y + bldg.sizeY)) * (tileH / 2);
        const drawY = bottomY - (catItem?.anchorNormY || 750) * scale;
        const topPlotY = (bldg.x + bldg.y) * (tileH / 2);
        const centerX = (bldg.x + bldg.sizeX / 2 - (bldg.y + bldg.sizeY / 2)) * (tileW / 2);
        const labelY =
          bldg.typeId === 'marketplace'
            ? topPlotY - 14
            : topPlotY - Math.min(42, Math.max(12, (topPlotY - drawY) * 0.45));

        ctx.save();
        ctx.font = '600 10px sans-serif';
        const textW = ctx.measureText(label).width;
        const padX = 6;
        const boxW = textW + padX * 2;
        const boxH = 16;
        const boxX = centerX - boxW / 2;
        const boxY = labelY - boxH / 2;

        // Szklana, półprzezroczysta etykieta (glassmorphism)
        const glassGrad = ctx.createLinearGradient(boxX, boxY, boxX, boxY + boxH);
        glassGrad.addColorStop(0, 'rgba(255, 255, 255, 0.26)');
        glassGrad.addColorStop(0.5, 'rgba(30, 41, 59, 0.28)');
        glassGrad.addColorStop(1, 'rgba(15, 23, 42, 0.34)');

        ctx.fillStyle = glassGrad;
        ctx.beginPath();
        ctx.roundRect(boxX, boxY, boxW, boxH, 5);
        ctx.fill();

        // Górny refleks szkła
        ctx.save();
        ctx.clip();
        ctx.fillStyle = 'rgba(255, 255, 255, 0.16)';
        ctx.fillRect(boxX, boxY, boxW, boxH * 0.45);
        ctx.restore();

        // Szklana obwódka
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.roundRect(boxX, boxY, boxW, boxH, 5);
        ctx.stroke();

        // Czytelny tekst z subtelnym cieniem
        ctx.shadowColor = 'rgba(0, 0, 0, 0.85)';
        ctx.shadowBlur = 3;
        ctx.shadowOffsetX = 0;
        ctx.shadowOffsetY = 1;
        ctx.fillStyle = '#ffffff';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(label, centerX, labelY + 0.5);

        // Logo firmy nad nazwą budynku (brak dla budynków publicznych, infrastruktury i startowych obiektów kolonialnych)
        const isPublicBuilding =
          PUBLIC_OR_INFRA_IDS.has(bldg.typeId) ||
          bldg.id.startsWith('mumbai_') ||
          bldg.typeId.endsWith('_field') ||
          bldg.typeId.startsWith('pasture_');
        if (!isPublicBuilding) {
          const logoIcon = getCurrentCompanyLogo();
          const badgeSize = 26;
          const badgeX = centerX - badgeSize / 2;
          const badgeY = boxY - badgeSize - 4;

          ctx.shadowColor = 'rgba(0, 0, 0, 0.75)';
          ctx.shadowBlur = 4;
          ctx.shadowOffsetY = 1;
          ctx.fillStyle = 'rgba(24, 19, 14, 0.92)';
          ctx.beginPath();
          ctx.roundRect(badgeX, badgeY, badgeSize, badgeSize, 7);
          ctx.fill();

          ctx.shadowColor = 'transparent';
          ctx.shadowBlur = 0;
          ctx.shadowOffsetY = 0;
          ctx.strokeStyle = 'rgba(207, 161, 84, 0.8)';
          ctx.lineWidth = 1.2;
          ctx.stroke();

          ctx.font = '16px "Segoe UI Emoji", "Apple Color Emoji", system-ui, sans-serif';
          ctx.fillStyle = '#ffffff';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(logoIcon, centerX, badgeY + badgeSize / 2 + 0.5);
        }
        ctx.restore();
      }
    }
  });
}
