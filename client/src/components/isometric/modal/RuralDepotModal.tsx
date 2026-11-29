import React, { useMemo, useState } from 'react';
import type { BuildingState } from '../types';
import type { WorldSupplierBuilding } from './industrySupplyConfig';
import {
  collectRuralDepotOffers,
  createDefaultRuralDepotCrew,
  type DepotCategory,
  type RegionalProductRow,
} from './ruralDepotGoods';

interface RuralDepotModalProps {
  buildingId: string;
  allWorldBuildings: WorldSupplierBuilding[];
  buildingsState: Record<string, BuildingState>;
}

export const RuralDepotModal: React.FC<RuralDepotModalProps> = ({
  buildingId,
  allWorldBuildings,
  buildingsState,
}) => {
  const [filterCat, setFilterCat] = useState<DepotCategory>('all');
  const [showCrewModal, setShowCrewModal] = useState<boolean>(false);
  const crew = useMemo(() => createDefaultRuralDepotCrew(buildingId), [buildingId]);

  const rows = useMemo<RegionalProductRow[]>(
    () => collectRuralDepotOffers(allWorldBuildings, buildingsState),
    [allWorldBuildings, buildingsState]
  );

  const filtered = rows.filter((r) => {
    if (filterCat !== 'all' && r.category !== filterCat) return false;
    return true;
  });

  const totalKgInRegion = rows
    .filter((r) => r.unit === 'kg')
    .reduce((sum, r) => sum + r.stockValue, 0);
  const activeOffersCount = rows.length;

  return (
    <div className="space-y-3 animate-fade-in">
      {/* Pasek podsumowania skupu i kadry miejskiej */}
      <div className="bg-stone-950/90 border border-[#cfa154]/40 rounded-2xl p-3.5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-bold text-[#f7e4b4] font-serif">
            🏛️ Centralna Giełda Produktów Rolnych Okolicy
          </h3>
          <p className="text-[11px] text-stone-300">
            Wyłącznie surowce dostarczone przez farmy posiadające przypisanego sprzedawcę oraz niezerowy zapas na zbyciu.
          </p>
          <div className="mt-2 relative inline-block">
            <button
              type="button"
              onClick={() => setShowCrewModal((prev) => !prev)}
              className="px-3 py-1 rounded-xl bg-stone-900 hover:bg-stone-800 border border-amber-500/40 text-amber-200 text-[11px] font-bold font-mono cursor-pointer flex items-center gap-1.5 transition-colors"
            >
              <span>👥</span>
              <span>Kadra Skupu ({crew.length}: 1 Zarządca • 4 Robotników)</span>
              <span className="text-[10px] opacity-80">{showCrewModal ? '▲' : '▼'}</span>
            </button>

            {showCrewModal && (
              <div className="absolute left-0 top-full mt-2 z-50 w-80 bg-stone-950 border border-[#cfa154]/60 rounded-2xl p-3 shadow-2xl space-y-2">
                <div className="flex items-center justify-between border-b border-stone-800 pb-1.5">
                  <span className="text-xs font-bold text-[#f7e4b4]">
                    👥 Imienna Kadra Miejska Skupu
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowCrewModal(false)}
                    className="text-stone-400 hover:text-white text-xs font-bold cursor-pointer px-1"
                  >
                    ✕
                  </button>
                </div>
                <div className="space-y-1.5 text-[11px] font-mono">
                  {crew.map((member) => (
                    <div
                      key={member.id}
                      className={`flex items-center justify-between px-2.5 py-1.5 rounded-xl border ${
                        member.profession === 'depot_manager'
                          ? 'bg-amber-950/50 border-amber-500/40 text-amber-200'
                          : 'bg-stone-900/90 border-stone-800 text-stone-200'
                      }`}
                    >
                      <span className="font-semibold">
                        {member.profession === 'depot_manager' ? '👔' : '👷'} {member.name}
                      </span>
                      <span className="text-[10px] text-stone-400">
                        {member.profession === 'depot_manager' ? 'Zarządca · Mieszczanin' : 'Robotnik'}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
        <div className="flex items-center gap-4 font-mono text-xs">
          <div className="bg-stone-900 border border-stone-700 rounded-xl px-3 py-1.5">
            <span className="text-[10px] text-stone-400 block">Dostarczone partie</span>
            <strong className="text-emerald-300 text-sm">{activeOffersCount}</strong>
          </div>
          <div className="bg-stone-900 border border-stone-700 rounded-xl px-3 py-1.5">
            <span className="text-[10px] text-stone-400 block">Łączna masa (kg)</span>
            <strong className="text-amber-300 text-sm">{totalKgInRegion.toLocaleString('pl-PL')} kg</strong>
          </div>
        </div>
      </div>

      {/* Filtry kategorii */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          {[
            { id: 'all', label: '📦 Wszystkie' },
            { id: 'grains', label: '🌾 Zboża i Słoma' },
            { id: 'crops', label: '🌿 Plantacje i Sady' },
            { id: 'livestock', label: '🐄 Hodowla i Obornik' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilterCat(tab.id as DepotCategory)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer border transition-colors ${
                filterCat === tab.id
                  ? 'bg-[#cfa154]/25 border-[#cfa154] text-[#f7e4b4]'
                  : 'bg-stone-900/80 border-stone-700 text-stone-300 hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Tabela produktów rolnych z całej okolicy */}
      <div className="bg-stone-900/85 border border-stone-800 rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono border-collapse">
            <thead>
              <tr className="bg-stone-950 text-stone-400 border-b border-stone-800 text-[11px]">
                <th className="py-2 px-3">Produkt rolny</th>
                <th className="py-2 px-3">Gospodarstwo / Dostawca</th>
                <th className="py-2 px-3">Stan na zbyciu</th>
                <th className="py-2 px-3">Jakość</th>
                <th className="py-2 px-3">Marka</th>
                <th className="py-2 px-3">Cena zakupu</th>
                <th className="py-2 px-3">Cena (+5%)</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-stone-500 italic">
                    Brak dostarczonych produktów w skupie. Przypisz sprzedawcę na farmie z niezerowym zapasem na zbyciu.
                  </td>
                </tr>
              ) : (
                filtered.map((r) => (
                  <tr
                    key={r.id}
                    className="border-b border-stone-800/60 last:border-b-0 hover:bg-stone-950/50"
                  >
                    <td className="py-2 px-3 text-amber-100 font-semibold whitespace-nowrap">
                      {r.icon} {r.productName}
                    </td>
                    <td className="py-2 px-3">
                      <div className="text-stone-200 font-semibold">{r.producerName}</div>
                      <div className="text-[10px] text-sky-300">{r.companyName}</div>
                    </td>
                    <td className="py-2 px-3 whitespace-nowrap">
                      <span className="font-bold text-emerald-300">
                        {r.stockValue.toLocaleString('pl-PL')} {r.unit}
                      </span>
                    </td>
                    <td className="py-2 px-3 text-sky-300">{r.qualityPct}%</td>
                    <td className="py-2 px-3 text-amber-200">{r.brandLevel}/100</td>
                    <td className="py-2 px-3 text-stone-300 whitespace-nowrap">
                      {r.purchasePriceLabel}
                    </td>
                    <td className="py-2 px-3 text-amber-300 font-bold whitespace-nowrap">
                      {r.salePriceLabel}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
