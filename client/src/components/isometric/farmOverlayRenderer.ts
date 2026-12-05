import type { PlacedBuilding, BuildingCatalogItem } from './types';
import type { FarmCapitalismState, FarmCycleStage } from './modal/farmGridTypes';
import {
  createDefaultFarmCapitalismState,
  checkIsProductionReady,
  CROPS_CONFIG,
} from './modal/farmGridTypes';
import type { GameDate } from './clock/gameClockTypes';
import { getStageForMonth } from './clock/gameClockTypes';

const STAGE_LABELS: Record<FarmCycleStage, { label: string; icon: string }> = {
  seed_intake: { label: 'Nasiona', icon: '🛒' },
  plowing: { label: 'Orka', icon: '🚜' },
  sowing: { label: 'Zasiew', icon: '🌱' },
  fertilizing: { label: 'Nawożenie', icon: '🧪' },
  growing: { label: 'Wzrost', icon: '🌾' },
  harvesting: { label: 'Żniwa', icon: '🚜' },
  storing_selling: { label: 'Młocka', icon: '🌾' },
  selling: { label: 'Dostawa do skupu', icon: '🚚' },
};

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

export interface FarmOverlayParams {
  ctx: CanvasRenderingContext2D;
  bldg: PlacedBuilding;
  catItem: BuildingCatalogItem;
  tileW: number;
  tileH: number;
  drawY: number;
  labelBottomY?: number;
  farmState?: FarmCapitalismState;
  ownedHorsesCount?: number;
  clockDate?: GameDate;
  mouseWorldPos?: { x: number; y: number } | null;
  cropThumb?: HTMLImageElement;
}

/**
 * Rysuje elegancki pasek postępu cyklu produkcji zboża bezpośrednio nad dachem Farmy w widoku wiejskim.
 * W stanie zwiniętym: pokazuje wyłącznie pasek cyklu zbożowego + znacznik [ 📊 ].
 * Po najechaniu (hover): rozwija słupki rocznej produkcji wybranego zboża, słomy (ściółki) i nawozu.
 */
const farmExpandedHoverIds = new Set<string>();

export function renderFarmProgressOverlay(p: FarmOverlayParams) {
  const { ctx, bldg, tileW, drawY, farmState, clockDate } = p;

  const farmCap = farmState || createDefaultFarmCapitalismState();
  const ownedHorses = p.ownedHorsesCount ?? 0;
  const readyCheck = checkIsProductionReady(farmCap, p.ownedHorsesCount);
  const isReady = readyCheck.isReady;

  const date: GameDate = clockDate || { day: 15, month: 4, year: 1880 };
  const currentDayInYear = (date.month - 1) * 30 + date.day;
  const progressPercent = Math.min(100, Math.max(0, Math.round((currentDayInYear / 360) * 100)));

  const currentStage = getStageForMonth(date.month);
  const stageInfo = STAGE_LABELS[currentStage] || { label: 'Produkcja', icon: '🌾' };

  // Wybrany 1 gatunek zboża na fermie zbożowej (Pszenica, Żyto, Owies, Jęczmień)
  const crop = CROPS_CONFIG[farmCap.cropType || 'pszenica'] || CROPS_CONFIG.pszenica;

  // Obliczenia podaży rocznej dla fermy zbożowej (tylko 1 aktywne zboże)
  const yieldMultiplier = (farmCap.agronomist?.hired ? 1.25 : 1.0) * (farmCap.enableFertilizing ? 1.2 : 1.0);
  const annualGrainKg = Math.round(crop.baseYield * 2 * yieldMultiplier);

  // Środek geometryczny działki w rzucie izometrycznym
  const centerX = (2 * bldg.x + bldg.sizeX - 2 * bldg.y - bldg.sizeY) * (tileW / 4);

  // Wymiary i precyzyjna pozycja paska tuż nad dachem budynku
  const currentPlotWidth = (bldg.sizeX + bldg.sizeY) * (tileW / 2);
  const scale = currentPlotWidth / (p.catItem.baseWidth || 1075);
  const roofTopY = drawY + 243 * scale;

  const hasThumb = Boolean(p.cropThumb && p.cropThumb.complete && p.cropThumb.naturalWidth > 0);
  const collapsedW = 86;
  const collapsedH = 26;
  const expandedW = hasThumb ? 404 : 296;
  const expandedH = hasThumb ? 88 : 74;

  // Wykrywanie hover myszy: otwiera się WYŁĄCZNIE po dotknięciu małej miniaturki; utrzymuje otwarcie nad rozwiniętym dymkiem
  const mouse = p.mouseWorldPos;
  const collapsedX = centerX - collapsedW / 2;
  const collapsedY = p.labelBottomY !== undefined ? p.labelBottomY + 4 : roofTopY - collapsedH - 10;
  const testY = p.labelBottomY !== undefined ? collapsedY : roofTopY - expandedH - 12;
  const inCollapsed = Boolean(
    mouse &&
      mouse.x >= collapsedX &&
      mouse.x <= collapsedX + collapsedW &&
      mouse.y >= collapsedY &&
      mouse.y <= collapsedY + collapsedH
  );
  const inExpanded = Boolean(
    mouse &&
      mouse.x >= centerX - expandedW / 2 &&
      mouse.x <= centerX + expandedW / 2 &&
      mouse.y >= testY &&
      mouse.y <= testY + expandedH
  );
  const wasHovered = farmExpandedHoverIds.has(bldg.id);
  const isHovered = inCollapsed || (wasHovered && inExpanded);
  if (isHovered) {
    farmExpandedHoverIds.add(bldg.id);
  } else {
    farmExpandedHoverIds.delete(bldg.id);
  }

  // Wykorzystanie zasobów (energia/konie, praca/załoga, nasiona/obornik)
  const hasEnergy = ownedHorses >= 1;
  const hasCrew = (farmCap.crew?.length ?? 0) >= 1;
  const hasSeed =
    farmCap.seedSource === 'market' ||
    (farmCap.grainStockKg?.[farmCap.cropType || 'pszenica'] ?? farmCap.wheatStockKg ?? 0) > 0;
  const resourceChecks = [hasEnergy ? 100 : 0, hasCrew ? 100 : 0, hasSeed ? 100 : 0];
  const utilizationPct = isReady ? Math.min(...resourceChecks) : Math.min(...resourceChecks, 50);

  if (!isHovered) {
    const hasWarn = Boolean(farmState?.manureShortageWarning);
    const statusBorder = !isReady ? '#f43f5e' : hasWarn ? '#f59e0b' : '#10b981';
    const statusSymbol = !isReady ? '✕' : hasWarn ? '!' : '✓';
    const statusColor = !isReady ? '#fb7185' : hasWarn ? '#fbbf24' : '#34d399';

    ctx.save();
    ctx.shadowColor = !isReady
      ? 'rgba(244, 63, 94, 0.45)'
      : hasWarn
      ? 'rgba(245, 158, 11, 0.45)'
      : 'rgba(16, 185, 129, 0.4)';
    ctx.shadowBlur = 8;
    ctx.shadowOffsetY = 2;

    drawRoundRect(ctx, collapsedX, collapsedY, collapsedW, collapsedH, 13);
    ctx.fillStyle = 'rgba(18, 16, 14, 0.94)';
    ctx.fill();
    ctx.strokeStyle = statusBorder;
    ctx.lineWidth = 1.4;
    ctx.stroke();

    ctx.shadowColor = 'transparent';
    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;

    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    const cy = collapsedY + collapsedH / 2;

    ctx.font = 'bold 12px system-ui, -apple-system, sans-serif';
    ctx.fillStyle = statusColor;
    ctx.fillText(statusSymbol, collapsedX + 9, cy);

    ctx.font = '13px "Segoe UI Emoji", "Apple Color Emoji", system-ui, sans-serif';
    ctx.fillStyle = '#ffffff';
    ctx.fillText(crop.icon, collapsedX + 23, cy + 0.5);

    ctx.font = 'bold 10px "IBM Plex Mono", monospace';
    ctx.fillStyle = '#fef3c7';
    ctx.textAlign = 'right';
    ctx.fillText(`${utilizationPct}%`, collapsedX + collapsedW - 9, cy);

    ctx.restore();
    return;
  }

  const pillW = isHovered ? expandedW : collapsedW;
  const pillH = isHovered ? expandedH : collapsedH;
  const pillX = centerX - pillW / 2;
  const pillY = p.labelBottomY !== undefined ? collapsedY : roofTopY - pillH - 12;

  ctx.save();

  // 1. Zewnętrzny cień / poświata
  ctx.shadowColor = isReady ? 'rgba(16, 185, 129, 0.45)' : 'rgba(244, 63, 94, 0.45)';
  ctx.shadowBlur = isHovered ? 14 : 9;
  ctx.shadowOffsetY = 2;

  // 2. Tło kapsuły (wiktoriańskie ciemne szkło łupkowe)
  drawRoundRect(ctx, pillX, pillY, pillW, pillH, 10);
  ctx.fillStyle = 'rgba(18, 16, 14, 0.95)';
  ctx.fill();

  // 3. Obramowanie kapsuły
  ctx.strokeStyle = isReady ? '#10b981' : '#f43f5e';
  ctx.lineWidth = isHovered ? 1.8 : 1.3;
  ctx.stroke();

  // Reset cienia dla wnętrza
  ctx.shadowColor = 'transparent';
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;

  // 4. Trójkątny wskaźnik skierowany w dół ku dachowi farmy
  ctx.beginPath();
  ctx.moveTo(centerX - 6, pillY + pillH);
  ctx.lineTo(centerX + 6, pillY + pillH);
  ctx.lineTo(centerX, pillY + pillH + 6);
  ctx.closePath();
  ctx.fillStyle = 'rgba(18, 16, 14, 0.95)';
  ctx.fill();
  ctx.strokeStyle = isReady ? '#10b981' : '#f43f5e';
  ctx.lineWidth = 1.4;
  ctx.stroke();

  // 4b. Pop-up nad farmą o braku obornika (zamiast globalnego powiadomienia na ekranie)
  if (farmState?.manureShortageWarning) {
    const warnW = 148;
    const warnH = 22;
    const warnX = centerX - warnW / 2;
    const warnY = pillY - warnH - 6;
    drawRoundRect(ctx, warnX, warnY, warnW, warnH, 6);
    ctx.fillStyle = 'rgba(120, 53, 15, 0.95)';
    ctx.fill();
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'center';
    ctx.font = 'bold 10px system-ui, -apple-system, sans-serif';
    ctx.fillStyle = '#fef3c7';
    ctx.fillText('⚠️ Brak obornika (min. 50%)', centerX, warnY + warnH / 2);
  }

  // ==========================================================================
  // LEWA SEKCJA: MINIATURKA UPRAWY (PO NAJECHANIU) + PASEK CYKLU ZBOŻOWEGO
  // ==========================================================================
  let leftX = pillX + 12;
  if (isHovered && hasThumb && p.cropThumb) {
    const thumbW = 100;
    const thumbH = 60;
    const thumbX = pillX + 10;
    const thumbY = pillY + (pillH - thumbH) / 2;

    ctx.save();
    drawRoundRect(ctx, thumbX, thumbY, thumbW, thumbH, 6);
    ctx.clip();
    ctx.drawImage(p.cropThumb, thumbX, thumbY, thumbW, thumbH);
    ctx.restore();

    ctx.save();
    drawRoundRect(ctx, thumbX, thumbY, thumbW, thumbH, 6);
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 1.3;
    ctx.stroke();
    ctx.restore();

    leftX = thumbX + thumbW + 10;
  }
  const barsW = 188;

  // A. Nagłówek etapu
  ctx.textBaseline = 'top';
  ctx.textAlign = 'left';
  ctx.font = 'bold 11px system-ui, -apple-system, sans-serif';
  ctx.fillStyle = '#fef3c7';
  const stageText = `${crop.icon} ${crop.name.split(' ')[0]}: ${stageInfo.label}`;
  ctx.fillText(stageText, leftX, pillY + 8);

  // Procent postępu
  ctx.textAlign = 'right';
  if (isReady) {
    ctx.font = 'bold 11px monospace';
    ctx.fillStyle = '#34d399';
    ctx.fillText(`${progressPercent}%`, leftX + barsW, pillY + 8);
  } else {
    ctx.font = 'bold 10px system-ui, sans-serif';
    ctx.fillStyle = '#f87171';
    ctx.fillText(ownedHorses < 1 ? '⛔ Brak koni' : '⛔ Brak', leftX + barsW, pillY + 8);
  }

  // Tor postępu
  const trackY = pillY + 24;
  const trackH = 8;
  drawRoundRect(ctx, leftX, trackY, barsW, trackH, 4);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.85)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
  ctx.lineWidth = 1;
  ctx.stroke();

  const fillW = Math.max(0, Math.min(barsW, (barsW * progressPercent) / 100));
  if (fillW > 0) {
    drawRoundRect(ctx, leftX, trackY, fillW, trackH, 4);
    if (isReady) {
      const grad = ctx.createLinearGradient(leftX, 0, leftX + barsW, 0);
      grad.addColorStop(0, '#f59e0b');
      grad.addColorStop(0.5, '#10b981');
      grad.addColorStop(1, '#059669');
      ctx.fillStyle = grad;
    } else {
      ctx.fillStyle = '#e11d48';
    }
    ctx.fill();
  }

  // Wiersz dodatkowy w stanie rozwiniętym
  if (isHovered) {
    ctx.textAlign = 'left';
    ctx.font = '9px system-ui, sans-serif';
    ctx.fillStyle = isReady ? '#6ee7b7' : '#fda4af';
    ctx.fillText(isReady ? '✓ Załoga obsadzona' : '⛔ Wstrzymano: uzupełnij obsadę', leftX, pillY + 44);
  }

  // ==========================================================================
  // PRAWA SEKCJA: ZNACZNIK LUB ROZWINIĘTE SŁUPKI PRODUKCJI ROCZNEJ
  // ==========================================================================
  if (!isHovered) {
    // ZNACZNIK ROZWIJAJĄCY
    const btnX = leftX + barsW + 10;
    const btnY = pillY + 8;
    const btnW = 26;
    const btnH = 28;

    drawRoundRect(ctx, btnX, btnY, btnW, btnH, 6);
    ctx.fillStyle = 'rgba(16, 185, 129, 0.15)';
    ctx.fill();
    ctx.strokeStyle = '#10b981';
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.font = '13px system-ui';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('📊', btnX + btnW / 2, btnY + btnH / 2);
  } else {
    // PIONOWY SEPARATOR
    const sepX = leftX + barsW + 12;
    ctx.beginPath();
    ctx.moveTo(sepX, pillY + 10);
    ctx.lineTo(sepX, pillY + pillH - 10);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // 1 SŁUPEK DLA 1 AKTYWNEGO ZBOŻA
    const pillarCenter = sepX + 38;

    // Ikona aktywnego zboża
    ctx.font = '14px system-ui';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillText(crop.icon, pillarCenter, pillY + 6);

    // Pionowy słupek wskaźnika
    const barW = 8;
    const barH = 22;
    const barX = pillarCenter - barW / 2;
    const barY = pillY + 23;

    drawRoundRect(ctx, barX, barY, barW, barH, 2.5);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.85)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
    ctx.lineWidth = 0.5;
    ctx.stroke();

    const fillH = Math.max(5, Math.round(barH * 0.85));
    drawRoundRect(ctx, barX, barY + (barH - fillH), barW, fillH, 2.5);
    ctx.fillStyle = '#fbbf24';
    ctx.fill();

    // Wartość liczbowa (DUŻA: 12px)
    ctx.font = 'bold 12px monospace';
    ctx.fillStyle = '#ffffff';
    ctx.fillText(`${annualGrainKg}`, pillarCenter, pillY + 49);

    // Jednostka (CZYTELNA: 9px)
    ctx.font = 'bold 9px monospace';
    ctx.fillStyle = '#fbbf24';
    ctx.fillText('kg/r', pillarCenter, pillY + 61);
  }

  ctx.restore();
}
