import React, { useCallback, useRef, useState } from 'react';
import { screenToTile } from './isoMath';
import type { MapGeometry, MapType } from './mapConfig';
import type { BuildingCatalogItem, PlacedBuilding, TileDef } from './types';
import type { RebuildTarget } from './modal/RebuildDemolishModal';

interface UseCanvasInteractionsParams {
  canvasRef: React.RefObject<HTMLCanvasElement | null>;
  zoom: number;
  setZoom: React.Dispatch<React.SetStateAction<number>>;
  pan: { x: number; y: number };
  setPan: React.Dispatch<React.SetStateAction<{ x: number; y: number }>>;
  activeGeometry: MapGeometry;
  currentMap: MapType;
  placedBuildings: PlacedBuilding[];
  terrainTiles: Record<string, TileDef['type']>;
  selectedType: BuildingCatalogItem | null;
  setSelectedType: React.Dispatch<React.SetStateAction<BuildingCatalogItem | null>>;
  buildRotation: 0 | 90;
  isDemolishMode: boolean;
  setCurrentMap: React.Dispatch<React.SetStateAction<MapType>>;
  setHoverTile: React.Dispatch<React.SetStateAction<{ x: number; y: number } | null>>;
  setHoverCursorPos: React.Dispatch<React.SetStateAction<{ x: number; y: number } | null>>;
  setDemolishTargetBuilding: React.Dispatch<React.SetStateAction<PlacedBuilding | null>>;
  setInspectingBuilding: React.Dispatch<React.SetStateAction<PlacedBuilding | null>>;
  setInspectingTerrain: React.Dispatch<React.SetStateAction<{ x: number; y: number } | null>>;
  setRebuildTarget: React.Dispatch<React.SetStateAction<RebuildTarget | null>>;
  buildOnCoord: (item: BuildingCatalogItem, rot: 0 | 90, coord: { x: number; y: number }) => boolean;
  demolishRoad: (x: number, y: number) => void;
  clearForest: (x: number, y: number) => void;
}

export function useCanvasInteractions({
  canvasRef,
  zoom,
  setZoom,
  pan,
  setPan,
  activeGeometry,
  currentMap,
  placedBuildings,
  terrainTiles,
  selectedType,
  setSelectedType,
  buildRotation,
  isDemolishMode,
  setCurrentMap,
  setHoverTile,
  setHoverCursorPos,
  setDemolishTargetBuilding,
  setInspectingBuilding,
  setInspectingTerrain,
  setRebuildTarget,
  buildOnCoord,
  demolishRoad,
  clearForest,
}: UseCanvasInteractionsParams) {
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const mouseDownPosRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const mousePosRef = useRef<{ clientX: number; clientY: number } | null>(null);

  const findBuildingAtTile = useCallback(
    (tile: { x: number; y: number }) =>
      [...placedBuildings]
        .reverse()
        .find(
          (b) =>
            tile.x >= b.x &&
            tile.x < b.x + b.sizeX &&
            tile.y >= b.y &&
            tile.y < b.y + b.sizeY
        ),
    [placedBuildings]
  );

  const handleMouseDown = useCallback(
    (e: React.MouseEvent) => {
      mouseDownPosRef.current = { x: e.clientX, y: e.clientY };

      const clickedTile = screenToTile(
        e.clientX,
        e.clientY,
        canvasRef.current,
        zoom,
        pan,
        activeGeometry.tileWidth,
        activeGeometry.tileHeight,
        activeGeometry.gridSizeX,
        activeGeometry.gridSizeY
      );

      // 1. TRYB WYBURZANIA
      if (e.button === 0 && isDemolishMode && clickedTile) {
        const clickedBuilding = findBuildingAtTile(clickedTile);
        if (clickedBuilding) {
          setDemolishTargetBuilding(clickedBuilding);
          return;
        }
        if (terrainTiles[`${clickedTile.x},${clickedTile.y}`] === 'road') {
          demolishRoad(clickedTile.x, clickedTile.y);
          return;
        }
        const t = terrainTiles[`${clickedTile.x},${clickedTile.y}`];
        if (t && t.startsWith('forest')) {
          clearForest(clickedTile.x, clickedTile.y);
          return;
        }
        return;
      }

      // 2. STAWIANIE WYBRANEGO BUDYNKU / DROGI (LPM)
      if (e.button === 0 && selectedType && clickedTile) {
        const curRotation = selectedType.isSquare ? 0 : buildRotation;
        buildOnCoord(selectedType, curRotation, clickedTile);
        return;
      }

      // 3. PRAWY PRZYCISK MYSZY -> Anulowanie wyboru
      if (e.button === 2) {
        e.preventDefault();
        if (selectedType) {
          setSelectedType(null);
        }
        return;
      }

      // 4. LEWY LUB ŚRODKOWY PRZYCISK -> Przesuwanie kamery
      if (e.button === 0 || e.button === 1) {
        setIsDragging(true);
        setDragStart({ x: e.clientX - pan.x, y: e.clientY - pan.y });
      }
    },
    [
      canvasRef,
      zoom,
      pan,
      activeGeometry,
      isDemolishMode,
      findBuildingAtTile,
      terrainTiles,
      selectedType,
      buildRotation,
      setDemolishTargetBuilding,
      demolishRoad,
      clearForest,
      buildOnCoord,
      setSelectedType,
    ]
  );

  const handleMouseMove = useCallback(
    (e: React.MouseEvent) => {
      mousePosRef.current = { clientX: e.clientX, clientY: e.clientY };

      if (isDragging) {
        setPan({ x: e.clientX - dragStart.x, y: e.clientY - dragStart.y });
        return;
      }

      const tile = screenToTile(
        e.clientX,
        e.clientY,
        canvasRef.current,
        zoom,
        pan,
        activeGeometry.tileWidth,
        activeGeometry.tileHeight,
        activeGeometry.gridSizeX,
        activeGeometry.gridSizeY
      );
      setHoverTile((prev) => (prev?.x === tile?.x && prev?.y === tile?.y ? prev : tile));
      setHoverCursorPos(tile ? { x: e.clientX, y: e.clientY } : null);
    },
    [isDragging, dragStart, setPan, canvasRef, zoom, pan, activeGeometry, setHoverTile, setHoverCursorPos]
  );

  const openBuildingOrMiniature = useCallback(
    (building: PlacedBuilding) => {
      if (building.typeId === 'city_miniature') {
        setCurrentMap('city');
        setSelectedType(null);
        setInspectingBuilding(null);
        setInspectingTerrain(null);
        setRebuildTarget(null);
        return;
      }
      setInspectingBuilding(building);
      setInspectingTerrain(null);
    },
    [setCurrentMap, setSelectedType, setInspectingBuilding, setInspectingTerrain, setRebuildTarget]
  );

  const handleMouseUp = useCallback(
    (e: React.MouseEvent) => {
      setIsDragging(false);
      const dist = Math.hypot(
        e.clientX - mouseDownPosRef.current.x,
        e.clientY - mouseDownPosRef.current.y
      );
      if (dist < 6 && e.button === 0 && !selectedType && !isDemolishMode) {
        const clickedTile = screenToTile(
          e.clientX,
          e.clientY,
          canvasRef.current,
          zoom,
          pan,
          activeGeometry.tileWidth,
          activeGeometry.tileHeight,
          activeGeometry.gridSizeX,
          activeGeometry.gridSizeY
        );
        if (clickedTile) {
          const clickedBuilding = findBuildingAtTile(clickedTile);
          if (clickedBuilding) {
            openBuildingOrMiniature(clickedBuilding);
          }
        }
      }
    },
    [
      selectedType,
      isDemolishMode,
      canvasRef,
      zoom,
      pan,
      activeGeometry,
      findBuildingAtTile,
      openBuildingOrMiniature,
    ]
  );

  const handleDoubleClick = useCallback(
    (e: React.MouseEvent) => {
      const clickedTile = screenToTile(
        e.clientX,
        e.clientY,
        canvasRef.current,
        zoom,
        pan,
        activeGeometry.tileWidth,
        activeGeometry.tileHeight,
        activeGeometry.gridSizeX,
        activeGeometry.gridSizeY
      );
      if (!clickedTile) return;

      const clickedBuilding = findBuildingAtTile(clickedTile);
      if (clickedBuilding) {
        openBuildingOrMiniature(clickedBuilding);
        return;
      }

      const minWaterX = currentMap === 'rural' ? 2 : 1;
      if (
        clickedTile.x >= minWaterX &&
        clickedTile.x < activeGeometry.gridSizeX &&
        clickedTile.y >= 0 &&
        clickedTile.y < activeGeometry.gridSizeY
      ) {
        setInspectingTerrain({ x: clickedTile.x, y: clickedTile.y });
        setInspectingBuilding(null);
      }
    },
    [
      canvasRef,
      zoom,
      pan,
      activeGeometry,
      findBuildingAtTile,
      openBuildingOrMiniature,
      currentMap,
      setInspectingTerrain,
      setInspectingBuilding,
    ]
  );

  const handleWheel = useCallback(
    (e: React.WheelEvent) => {
      setZoom((prev) => Math.max(0.35, Math.min(3.0, prev - e.deltaY * 0.001)));
    },
    [setZoom]
  );

  return {
    isDragging,
    mousePosRef,
    handleMouseDown,
    handleMouseMove,
    handleMouseUp,
    handleDoubleClick,
    handleWheel,
  };
}
