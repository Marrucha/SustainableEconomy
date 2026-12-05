import type { PlacedBuilding, BuildingCatalogItem } from './types';
import type { LivestockCapitalismState } from './modal/livestock/livestockTypes';
import {
  createDefaultLivestockState,
} from './modal/livestock/livestockTypes';
import type { GameDate } from './clock/gameClockTypes';
import { loadGameParameters } from './admin/gameParameters';

function drawRoundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  if (typeof ctx.roundRect === 'function') {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
  } else {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }
}

export interface LivestockOverlayParams {
  ctx: CanvasRenderingContext2D;
  bldg: PlacedBuilding;
  catItem: BuildingCatalogItem;
  tileW: number;
  tileH: number;
  drawY: number;
  labelBottomY?: number;
  livestockState?: LivestockCapitalismState;
  attachedPasturesCount?: number;
  clockDate?: GameDate;
  mouseWorldPos?: { x: number; y: number } | null;
  horseThumb?: HTMLImageElement;
}

/**
 * Rysuje elegancki panel HUD nad dachem Fermy Zwierzęcej na widoku wiejskim:
 * - Zielony pasek postępu rozrodu (ciąża 9 msc bydło / 5 msc owce)
 * - Żółty pasek postępu wzrostu (odchów 2 lata bydło / 15 msc jagnię)
 * - Słupki wskaźnikowe podaży dziennej (mleko, obornik) i rocznej (wełna, mięso, skóry)
 */
const livestockExpandedHoverIds = new Set<string>();

export function renderLivestockProgressOverlay(p: LivestockOverlayParams) {
  const { ctx, bldg, tileW, drawY, livestockState } = p;

  const state = livestockState || createDefaultLivestockState();
  const herd = state.herd;
  const isSheep = state.activeSpecies === 'sheep';
  const isHorses = state.activeSpecies === 'horses';
  const isPoultry = state.activeSpecies === 'poultry';

  // Szacunki podaży dziennej i rocznej spójne z kartą produkcji
  const totalCattle =
    (herd.milkingGroupCows || 0) + (herd.growingGroupCalves || 0) + (herd.cattleForSale ?? 0);
  const totalHorses =
    herd.horses && herd.horses.length > 0
      ? herd.horses.filter((x) => !x.isDeceased).length
      : (herd.adultDraftHorses ?? 0) + (herd.growingFoalsCount ?? 0) + (herd.horsesForSale ?? 0);

  const totalSheep =
    (herd.adultSheepCount || 0) + (herd.growingLambsCount || 0) + (herd.sheepForSale ?? 0);
  const totalPoultry =
    (herd.adultHensCount || 0) + (herd.growingChicksCount || 0) + (herd.poultryForSale ?? 0);
  const totalAnimals = isHorses
    ? totalHorses
    : isSheep
    ? totalSheep
    : isPoultry
    ? totalPoultry
    : totalCattle;

  const baseBarnCap = isSheep ? 30 : isPoultry ? 50 : 20;
  const maxAnimals = baseBarnCap * (1 + Math.max(0, p.attachedPasturesCount ?? 0));
  const herdFillPct = Math.min(100, Math.round((totalAnimals / Math.max(1, maxAnimals)) * 100));

  const params = loadGameParameters();
  const recoveringHorses = isHorses
    ? (herd.horses || []).filter((x) => !x.isDeceased && (x.vitalityPercent ?? 100) < 100).length
    : 0;
  const dailyFeedPerAnimal = isHorses
    ? params.horseDailyFeedKg || 10
    : isSheep || isPoultry
    ? 2
    : 8;
  const monthlyFeedNeedKg =
    (isHorses ? totalHorses + recoveringHorses : totalAnimals) * dailyFeedPerAnimal * 30;
  const feedOrdersList =
    state.feedOrders && state.feedOrders.length > 0
      ? state.feedOrders
      : state.feedOrder
      ? [state.feedOrder]
      : [];
  const regularFeedOrderedKg = feedOrdersList.reduce(
    (sum, o) => sum + Math.max(0, o?.monthlyQuantityKg || 0),
    0
  );
  const feedGrainKg = state.supplies?.feedGrainKg ?? 0;
  const isStarving = totalAnimals > 0 && feedGrainKg <= 0;
  const isFeedOrdersBelowDemand = totalAnimals > 0 && regularFeedOrderedKg < monthlyFeedNeedKg;
  const hasCrew = (state.crew?.length ?? 0) >= 1;

  const crewScore = hasCrew ? 100 : 0;
  const herdScore = totalAnimals > 0 ? 100 : 0;
  const feedScore =
    monthlyFeedNeedKg <= 0
      ? 100
      : feedGrainKg > 0
      ? Math.min(100, Math.round((feedGrainKg / monthlyFeedNeedKg) * 100))
      : 0;
  const utilizationPct = Math.min(crewScore, herdScore, feedScore);

  // Środek geometryczny i kalenica dachu (w sprite livestock_farm_norm.png y=220 to szczyt dachu)
  const centerX = (2 * bldg.x + bldg.sizeX - 2 * bldg.y - bldg.sizeY) * (tileW / 4);
  const currentPlotWidth = (bldg.sizeX + bldg.sizeY) * (tileW / 2);
  const scale = currentPlotWidth / (p.catItem.baseWidth || 1095);
  const roofTopY = drawY + 220 * scale;

  const collapsedW = 122;
  const collapsedH = 26;
  const collapsedX = centerX - collapsedW / 2;
  const collapsedY = p.labelBottomY !== undefined ? p.labelBottomY + 4 : roofTopY - collapsedH - 10;

  const pillH = isHorses ? 116 : 88;
  const pillW = isHorses ? 410 : 376;
  const pillX = centerX - pillW / 2;
  const pillY = p.labelBottomY !== undefined ? collapsedY : roofTopY - pillH - 12;

  const mouse = p.mouseWorldPos;
  const inCollapsed = Boolean(
    mouse &&
      mouse.x >= collapsedX &&
      mouse.x <= collapsedX + collapsedW &&
      mouse.y >= collapsedY &&
      mouse.y <= collapsedY + collapsedH
  );
  const inExpanded = Boolean(
    mouse &&
      mouse.x >= pillX &&
      mouse.x <= pillX + pillW &&
      mouse.y >= pillY &&
      mouse.y <= pillY + pillH
  );
  const wasHovered = livestockExpandedHoverIds.has(bldg.id);
  const isHovered = inCollapsed || (wasHovered && inExpanded);
  if (isHovered) {
    livestockExpandedHoverIds.add(bldg.id);
  } else {
    livestockExpandedHoverIds.delete(bldg.id);
  }

  const speciesIcon = isSheep ? '🐑' : isHorses ? '🐎' : isPoultry ? '🐓' : '🐄';

  if (!isHovered) {
    const isAllOk = !isStarving && !isFeedOrdersBelowDemand && totalAnimals > 0 && hasCrew;
    const statusBorder = isStarving || !hasCrew || totalAnimals === 0
      ? '#f43f5e'
      : isFeedOrdersBelowDemand
      ? '#f59e0b'
      : '#10b981';
    const statusSymbol = isStarving ? '!!' : isFeedOrdersBelowDemand ? '!' : isAllOk ? '✓' : '✕';
    const statusColor = isStarving
      ? '#fb7185'
      : isFeedOrdersBelowDemand
      ? '#fbbf24'
      : isAllOk
      ? '#34d399'
      : '#fb7185';

    ctx.save();
    ctx.shadowColor = isStarving
      ? 'rgba(244, 63, 94, 0.5)'
      : isFeedOrdersBelowDemand
      ? 'rgba(245, 158, 11, 0.45)'
      : 'rgba(16, 185, 129, 0.4)';
    ctx.shadowBlur = 8;
    ctx.shadowOffsetY = 2;

    drawRoundRect(ctx, collapsedX, collapsedY, collapsedW, collapsedH, 13);
    ctx.fillStyle = 'rgba(17, 15, 13, 0.94)';
    ctx.fill();
    ctx.strokeStyle = statusBorder;
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.shadowColor = 'transparent';
    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;

    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    const cy = collapsedY + collapsedH / 2;

    // Status symbol (✓ / ! / !!)
    ctx.font = 'bold 12px system-ui, -apple-system, sans-serif';
    ctx.fillStyle = statusColor;
    ctx.fillText(statusSymbol, collapsedX + 9, cy);

    // Species icon
    ctx.font = '13px "Segoe UI Emoji", "Apple Color Emoji", system-ui, sans-serif';
    ctx.fillStyle = '#ffffff';
    ctx.fillText(speciesIcon, collapsedX + (isStarving ? 23 : 21), cy + 0.5);

    // Utilization % & Barn fill %
    ctx.font = 'bold 10px "IBM Plex Mono", monospace';
    ctx.fillStyle = '#fef3c7';
    ctx.textAlign = 'right';
    ctx.fillText(`${utilizationPct}% · ${herdFillPct}%`, collapsedX + collapsedW - 9, cy);

    ctx.restore();
    return;
  }

  ctx.save();

  // 1. Zewnętrzny cień / poświata
  ctx.shadowColor = 'rgba(16, 185, 129, 0.45)';
  ctx.shadowBlur = 12;
  ctx.shadowOffsetY = 2;

  // 2. Tło kapsuły
  drawRoundRect(ctx, pillX, pillY, pillW, pillH, 12);
  ctx.fillStyle = 'rgba(17, 15, 13, 0.96)';
  ctx.fill();

  // 3. Obramowanie kapsuły
  ctx.strokeStyle = '#10b981';
  ctx.lineWidth = 1.6;
  ctx.stroke();

  // Reset cienia
  ctx.shadowColor = 'transparent';
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;

  // 4. Trójkątny wskaźnik ku dachowi obory
  ctx.beginPath();
  ctx.moveTo(centerX - 7, pillY + pillH);
  ctx.lineTo(centerX + 7, pillY + pillH);
  ctx.lineTo(centerX, pillY + pillH + 7);
  ctx.closePath();
  ctx.fillStyle = 'rgba(17, 15, 13, 0.96)';
  ctx.fill();
  ctx.strokeStyle = '#10b981';
  ctx.lineWidth = 1.6;
  ctx.stroke();

  // ==========================================================================
  // ZDJĘCIE ZWIERZĘCIA (100x60 px) + WYRÓŻNIONE STADO OBOK ZDJĘCIA
  // ==========================================================================
  const speciesLabel = isSheep ? 'OWCE' : isHorses ? 'STADO KONI' : isPoultry ? 'DRÓB' : 'BYDŁO';
  const photoX = pillX + 10;
  const photoY = pillY + 10;
  const photoW = 202;
  const photoH = 68;
  const accentColor = isSheep ? '#f472b6' : isHorses ? '#f59e0b' : '#38bdf8';

  if (isHorses && p.horseThumb && p.horseThumb.complete && p.horseThumb.naturalWidth > 0) {
    const thumbW = 100;
    const thumbH = 60;
    const thumbX = photoX;
    const thumbY = photoY + (photoH - thumbH) / 2;

    ctx.save();
    drawRoundRect(ctx, thumbX, thumbY, thumbW, thumbH, 6);
    ctx.clip();
    ctx.drawImage(p.horseThumb, thumbX, thumbY, thumbW, thumbH);
    ctx.restore();

    ctx.save();
    drawRoundRect(ctx, thumbX, thumbY, thumbW, thumbH, 6);
    ctx.strokeStyle = accentColor;
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.restore();

    const infoX = thumbX + thumbW + 10;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.font = 'bold 9.5px "IBM Plex Mono", monospace';
    ctx.fillStyle = accentColor;
    ctx.fillText(speciesLabel, infoX, photoY + 8);

    // Wyróżniona liczba sztuk w stadzie
    drawRoundRect(ctx, infoX, photoY + 24, 86, 32, 7);
    ctx.fillStyle = 'rgba(245, 158, 11, 0.18)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(245, 158, 11, 0.55)';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    ctx.font = 'bold 16px "IBM Plex Mono", monospace';
    ctx.fillStyle = '#fef3c7';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`${totalHorses} szt.`, infoX + 43, photoY + 40);
  } else {
    drawRoundRect(ctx, photoX, photoY, photoW, photoH, 8);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.04)';
    ctx.fill();
    ctx.save();
    ctx.setLineDash([4, 3]);
    ctx.strokeStyle = 'rgba(245, 158, 11, 0.45)';
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.restore();

    ctx.beginPath();
    ctx.arc(photoX + 28, photoY + photoH / 2, 16, 0, Math.PI * 2);
    ctx.fillStyle = isSheep
      ? 'rgba(236, 72, 153, 0.18)'
      : isHorses
      ? 'rgba(245, 158, 11, 0.18)'
      : 'rgba(14, 165, 233, 0.18)';
    ctx.fill();
    ctx.strokeStyle = accentColor;
    ctx.lineWidth = 1.2;
    ctx.stroke();

    ctx.font = '20px "Segoe UI Emoji", "Apple Color Emoji", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#ffffff';
    ctx.fillText(speciesIcon, photoX + 28, photoY + photoH / 2 + 1);

    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.font = 'bold 9.5px "IBM Plex Mono", monospace';
    ctx.fillStyle = accentColor;
    ctx.fillText(speciesLabel, photoX + 54, photoY + 12);

    ctx.font = 'bold 15px "IBM Plex Mono", monospace';
    ctx.fillStyle = '#fef3c7';
    ctx.fillText(`${totalAnimals} szt.`, photoX + 54, photoY + 30);
  }

  // ==========================================================================
  // PIONOWY SEPARATOR
  // ==========================================================================
  const sepX = photoX + photoW + 10;
  ctx.beginPath();
  ctx.moveTo(sepX, pillY + 10);
  ctx.lineTo(sepX, pillY + 76);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
  ctx.lineWidth = 1.2;
  ctx.stroke();

  // ==========================================================================
  // PRAWA SEKCJA: WYKRES ZAPEŁNIENIA MAGAZYNÓW OBORNIKA (ZAGRODA & HAŁDA)
  // ==========================================================================
  const perAnimalCap = params.manurePenCapacityKg || 1000;
  const penCap = Math.max(perAnimalCap, totalAnimals * perAnimalCap);
  const penManureKg = Math.round(Math.min(penCap, state.penManureKg ?? 0));
  const penManurePct = Math.min(100, Math.round((penManureKg / penCap) * 100));
  const heapCap = params.manureBinBaseCapacityKg || 100000;
  const heapManureKg = Math.round(state.storage?.manureKg ?? 0);
  const heapManurePct = Math.min(100, Math.round((heapManureKg / heapCap) * 100));

  const chartX = sepX + 10;
  const chartW = pillX + pillW - chartX - 10;

  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.font = 'bold 9px "IBM Plex Mono", monospace';
  ctx.fillStyle = '#fde68a';
  ctx.fillText('💩 MAGAZYN OBORNIKA', chartX, pillY + 10);

  const drawManureBar = (label: string, pct: number, subLabel: string, y: number, color: string) => {
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.font = 'bold 9.5px "IBM Plex Mono", monospace';
    ctx.fillStyle = '#e7e5e4';
    ctx.fillText(label, chartX, y);

    ctx.textAlign = 'right';
    ctx.fillStyle = color;
    ctx.fillText(`${pct}% (${subLabel})`, chartX + chartW, y);

    const trackY = y + 13;
    const trackH = 7;
    drawRoundRect(ctx, chartX, trackY, chartW, trackH, 3.5);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.85)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
    ctx.lineWidth = 0.8;
    ctx.stroke();

    const fillW = Math.max(0, Math.min(chartW, (chartW * pct) / 100));
    if (fillW > 0) {
      drawRoundRect(ctx, chartX, trackY, fillW, trackH, 3.5);
      ctx.fillStyle = color;
      ctx.fill();
    }
  };

  drawManureBar(
    'Zagroda',
    penManurePct,
    `${penManureKg}/${penCap} kg`,
    pillY + 25,
    penManurePct >= 90 ? '#fb7185' : '#f59e0b'
  );
  drawManureBar(
    'Hałda',
    heapManurePct,
    `${heapManureKg} kg`,
    pillY + 51,
    heapManurePct >= 90 ? '#fb7185' : '#10b981'
  );

  if (isHorses) {
    const activeHorsesList = (herd.horses || []).filter((h) => !h.isDeceased);
    const breedingHorses = activeHorsesList.filter((h) => h.group === 'breeding');
    const growthHorses = activeHorsesList.filter((h) => h.group === 'growth');
    const saleHorses = activeHorsesList.filter((h) => h.group === 'sale');

    const breedingCount = breedingHorses.length;
    const growthCount = growthHorses.length;
    const saleCount = saleHorses.length;

    const avgBreedingAge =
      breedingCount > 0
        ? (
            breedingHorses.reduce((sum, h) => sum + (h.ageYears || 0) + (h.ageMonths || 0) / 12, 0) /
            breedingCount
          ).toFixed(1)
        : null;

    const gestationMax = Math.max(1, params.horseGestationMonths || 11);
    const pregnantMonthsLeft = breedingHorses
      .filter((h) => h.breedingStatus === 'pregnant')
      .map((h) => Math.max(1, gestationMax - (h.pregnancyMonths || 0)));
    const nearestBirthMonths = pregnantMonthsLeft.length > 0 ? Math.min(...pregnantMonthsLeft) : null;

    const maturityMonths = Math.max(12, (params.horseMaturityYears || 3) * 12);
    const growthMonthsLeft = growthHorses.map((h) =>
      Math.max(1, maturityMonths - ((h.ageYears || 0) * 12 + (h.ageMonths || 0)))
    );
    const nearestMaturityMonths = growthMonthsLeft.length > 0 ? Math.min(...growthMonthsLeft) : null;

    ctx.beginPath();
    ctx.moveTo(pillX + 10, pillY + 82);
    ctx.lineTo(pillX + pillW - 10, pillY + 82);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.font = 'bold 9.5px "IBM Plex Mono", monospace';
    ctx.fillStyle = '#fef3c7';
    ctx.fillText(
      `Rozród: ${breedingCount} (śr. ${avgBreedingAge !== null ? `${avgBreedingAge} l.` : '—'}) · Dorasta: ${growthCount} · Sprzedaż: ${saleCount}`,
      pillX + 10,
      pillY + 87
    );

    ctx.fillStyle = '#a7f3d0';
    ctx.fillText(
      `Najbl. narodziny: ${nearestBirthMonths !== null ? `${nearestBirthMonths} msc` : '—'} · Dojrzenie źreb.: ${
        nearestMaturityMonths !== null ? `${nearestMaturityMonths} msc` : '—'
      }`,
      pillX + 10,
      pillY + 101
    );
  }

  ctx.restore();
}
