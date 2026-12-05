import React from 'react';
import type { MapType, RegionId } from './mapConfig';

interface MapSwitcherProps {
  currentMap: MapType;
  activeRegion?: RegionId;
  onChangeMap: (map: MapType) => void;
  onChangeRegion?: (region: RegionId) => void;
}

export const MapSwitcher: React.FC<MapSwitcherProps> = ({
  currentMap,
  activeRegion = 'london',
  onChangeMap,
  onChangeRegion,
}) => {
  const regionLabel = activeRegion === 'mumbai' ? 'MUMBAJ (KOLONIA)' : 'LONDYN';
  return (
    <div className="absolute top-12 left-1/2 -translate-x-1/2 z-30 flex items-center gap-2 bg-stone-900/95 border-2 border-amber-600/60 rounded-full p-1 backdrop-blur-md shadow-2xl select-none">
      <button
        onClick={() => onChangeMap('world')}
        className={`flex items-center gap-2 px-5 py-1.5 rounded-full font-serif font-bold text-xs tracking-wider transition-all cursor-pointer whitespace-nowrap ${
          currentMap === 'world'
            ? 'bg-gradient-to-r from-sky-500 to-indigo-600 text-white shadow-lg font-extrabold'
            : 'text-stone-300 hover:text-white hover:bg-stone-800/80'
        }`}
      >
        <span className="text-base">🌍</span>
        <span>WIDOK ŚWIATA</span>
      </button>

      <button
        onClick={() => onChangeMap('city')}
        className={`flex flex-col items-center justify-center px-5 py-1 rounded-full font-serif font-bold tracking-wider transition-all cursor-pointer whitespace-nowrap leading-tight ${
          currentMap === 'city'
            ? 'bg-gradient-to-r from-amber-500 to-amber-600 text-stone-950 shadow-lg font-extrabold'
            : 'text-stone-300 hover:text-white hover:bg-stone-800/80'
        }`}
      >
        <span className="flex items-center gap-1.5 text-xs">
          <span className="text-sm">🏙️</span>
          <span>WIDOK MIASTA</span>
        </span>
        <span className={`text-[9px] tracking-[0.2em] ${currentMap === 'city' ? 'text-stone-900' : 'text-amber-300/80'}`}>
          {regionLabel}
        </span>
      </button>

      <button
        onClick={() => onChangeMap('rural')}
        className={`flex flex-col items-center justify-center px-5 py-1 rounded-full font-serif font-bold tracking-wider transition-all cursor-pointer whitespace-nowrap leading-tight ${
          currentMap === 'rural'
            ? 'bg-gradient-to-r from-emerald-500 to-emerald-600 text-stone-950 shadow-lg font-extrabold'
            : 'text-stone-300 hover:text-white hover:bg-stone-800/80'
        }`}
      >
        <span className="flex items-center gap-1.5 text-xs">
          <span className="text-sm">🌾</span>
          <span>WIDOK WIEJSKI</span>
        </span>
        <span className={`text-[9px] tracking-[0.2em] ${currentMap === 'rural' ? 'text-stone-900' : 'text-emerald-300/80'}`}>
          {regionLabel}
        </span>
      </button>

      {onChangeRegion && (
        <div className="flex items-center gap-1 pl-1 border-l border-stone-700/80">
          <button
            type="button"
            onClick={() => onChangeRegion('london')}
            className={`px-2.5 py-1 rounded-full text-[10px] font-bold transition-all cursor-pointer whitespace-nowrap ${
              activeRegion === 'london'
                ? 'bg-amber-500/25 text-amber-200 border border-amber-400/60'
                : 'text-stone-400 hover:text-stone-200 hover:bg-stone-800'
            }`}
            title="Przełącz region na Londyn (Wielka Brytania)"
          >
            🇬🇧 Londyn
          </button>
          <button
            type="button"
            onClick={() => onChangeRegion('mumbai')}
            className={`px-2.5 py-1 rounded-full text-[10px] font-bold transition-all cursor-pointer whitespace-nowrap ${
              activeRegion === 'mumbai'
                ? 'bg-emerald-500/25 text-emerald-200 border border-emerald-400/60'
                : 'text-stone-400 hover:text-stone-200 hover:bg-stone-800'
            }`}
            title="Przełącz region na Mumbaj (Kolonia: kauczuk, trzcina, bawełna)"
          >
            🇮🇳 Mumbaj
          </button>
        </div>
      )}
    </div>
  );
};
