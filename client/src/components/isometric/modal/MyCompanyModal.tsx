import React, { useState } from 'react';
import type { BuildingState } from '../types';
import { DEFAULT_CITY_NAME, type WorldSupplierBuilding } from './industrySupplyConfig';

interface CompanyProfile {
  companyName: string;
  ownerName: string;
  logoIcon: string;
  avatarIcon: string;
  foundedDate: string;
}

const STORAGE_KEY = 'sustainable_economy_company_profile_v1';

const LOGO_OPTIONS = ['🏛️', '⚙️', '🚂', '⚓', '🌾', '👑', '⚒️', '🦅'];
const AVATAR_OPTIONS = ['🎩', '🧐', '👩‍💼', '👨‍✈️', '🧔', '👷'];

export const PUBLIC_OR_INFRA_IDS = new Set([
  'town_hall',
  'colonial_factory',
  'bank',
  'marketplace',
  'rural_depot',
  'transport_company_municipal',
  'trade_ship',
  'trade_school',
  'university',
  'cathedral',
  'colonial_church',
  'city_theatre',
  'city_hospital',
  'police_station',
  'fire_station',
  'courthouse',
  'public_baths',
  'public_library',
  'pumping_station',
  'rectory_monastery',
  'railway_station',
  'oak',
  'park_fountain',
  'park_gazebo',
  'park_lawn',
  'park_nelson',
  'road_curb',
  'road_seamless',
  'road_cross',
  'road_dirt',
  'railway_track',
  'tenement_workers',
  'tenement_mumbai',
  'tenement_workers_mumbai',
  'tenement_middle',
  'tenement_elite',
  'slums_east_end',
  'slums_mumbai',
  'city_miniature',
]);

function loadProfile(): CompanyProfile {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      return JSON.parse(raw) as CompanyProfile;
    }
  } catch {
    // ignore storage parse error
  }
  return {
    companyName: 'Imperium Handlowe 1880',
    ownerName: 'Lord Założyciel',
    logoIcon: '🏛️',
    avatarIcon: '🎩',
    foundedDate: '1 Stycznia 1880',
  };
}

interface MyCompanyModalProps {
  gold: number;
  allWorldBuildings: WorldSupplierBuilding[];
  buildingsState: Record<string, BuildingState>;
  onClose: () => void;
  onNavigateToBuilding?: (building: WorldSupplierBuilding) => void;
}

export const MyCompanyModal: React.FC<MyCompanyModalProps> = ({
  gold,
  allWorldBuildings,
  buildingsState,
  onClose,
  onNavigateToBuilding,
}) => {
  const [profile, setProfile] = useState<CompanyProfile>(loadProfile);
  const [isEditing, setIsEditing] = useState(false);

  const updateProfile = (patch: Partial<CompanyProfile>) => {
    const next = { ...profile, ...patch };
    setProfile(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore storage error
    }
  };

  // Wszystkie biznesy należące do gracza (bez dróg, budynków publicznych i konkurencji)
  const myBusinesses = allWorldBuildings.filter((b) => {
    if (PUBLIC_OR_INFRA_IDS.has(b.typeId)) return false;
    const owner = buildingsState[b.id]?.ownerName || b.playerName;
    if (owner && owner !== 'Gracz') return false;
    return true;
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-3 animate-fade-in select-none">
      <div className="victorian-ledger-modal relative w-full max-w-4xl max-h-[90vh] border rounded-2xl p-5 flex flex-col">
        {/* Nagłówek / Winieta spółki */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-[#cfa154]/30 pb-3.5 mb-3 flex-shrink-0">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-12 h-12 rounded-xl bg-[#cfa154]/15 border border-[#cfa154]/50 flex items-center justify-center text-2xl shadow-inner shrink-0">
              {profile.logoIcon}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-mono uppercase tracking-widest px-2 py-0.5 rounded bg-[#cfa154]/15 text-[#eed49d] border border-[#cfa154]/35">
                  Rejestr Spółki • Rok zał. {profile.foundedDate}
                </span>
              </div>
              <h2 className="text-xl sm:text-2xl font-bold font-serif text-[#f7eedc] truncate mt-0.5">
                {profile.companyName}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsEditing((v) => !v)}
              className="px-3 py-1.5 rounded-lg bg-[#2a221c] hover:bg-[#382d25] border border-[#cfa154]/40 text-[#f2e8d5] text-xs font-bold cursor-pointer transition-colors"
            >
              {isEditing ? '✓ Gotowe' : '✏️ Edytuj dane'}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-lg bg-stone-800/80 hover:bg-stone-700 text-stone-300 hover:text-white flex items-center justify-center text-sm font-bold cursor-pointer transition-colors"
            >
              ✕
            </button>
          </div>
        </div>

        {/* Treść */}
        <div className="flex-1 overflow-y-auto space-y-4 pr-1">
          {/* Karta tożsamości spółki */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="bg-stone-950/80 border border-stone-800 rounded-xl p-3.5 flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-[#cfa154]/15 border border-[#cfa154]/40 flex items-center justify-center text-2xl shrink-0">
                {profile.avatarIcon}
              </div>
              <div className="min-w-0">
                <div className="text-[10px] font-mono uppercase tracking-wider text-[#bfae93]">
                  Właściciel / Prezes
                </div>
                <div className="text-sm font-bold text-[#f7eedc] truncate">{profile.ownerName}</div>
                <div className="text-[11px] text-[#c2b298] mt-0.5">
                  Kapitał: <span className="font-mono font-bold text-emerald-300">£{Math.round(gold).toLocaleString('pl-PL')}</span>
                </div>
              </div>
            </div>

            <div className="bg-stone-950/80 border border-stone-800 rounded-xl p-3.5 flex flex-col justify-center">
              <div className="text-[10px] font-mono uppercase tracking-wider text-[#bfae93]">
                Początek działalności
              </div>
              <div className="text-base font-bold font-serif text-[#f7eedc] mt-0.5">
                {profile.foundedDate}
              </div>
              <div className="text-[11px] text-[#c2b298] mt-0.5">Epoka Wiktoriańska — Imperium 1880</div>
            </div>

            <div className="bg-stone-950/80 border border-stone-800 rounded-xl p-3.5 flex flex-col justify-center">
              <div className="text-[10px] font-mono uppercase tracking-wider text-[#bfae93]">
                Posiadane przedsiębiorstwa
              </div>
              <div className="text-2xl font-bold font-mono text-[#eed49d] mt-0.5">
                {myBusinesses.length}
              </div>
              <div className="text-[11px] text-[#c2b298] mt-0.5">Aktywne zakłady, farmy i kopalnie</div>
            </div>
          </div>

          {/* Edytor logo, awataru i nazwy */}
          {isEditing && (
            <div className="bg-stone-950/90 border border-[#cfa154]/40 rounded-xl p-4 space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[10px] font-mono uppercase text-[#bfae93] mb-1">
                    Nazwa firmy
                  </label>
                  <input
                    type="text"
                    value={profile.companyName}
                    onChange={(e) => updateProfile({ companyName: e.target.value })}
                    className="w-full bg-stone-900 border border-[#cfa154]/30 rounded-lg px-2.5 py-1.5 text-xs text-[#f2e8d5] outline-none focus:border-[#cfa154]"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-mono uppercase text-[#bfae93] mb-1">
                    Właściciel
                  </label>
                  <input
                    type="text"
                    value={profile.ownerName}
                    onChange={(e) => updateProfile({ ownerName: e.target.value })}
                    className="w-full bg-stone-900 border border-[#cfa154]/30 rounded-lg px-2.5 py-1.5 text-xs text-[#f2e8d5] outline-none focus:border-[#cfa154]"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-mono uppercase text-[#bfae93] mb-1">
                    Data rozpoczęcia
                  </label>
                  <input
                    type="text"
                    value={profile.foundedDate}
                    onChange={(e) => updateProfile({ foundedDate: e.target.value })}
                    className="w-full bg-stone-900 border border-[#cfa154]/30 rounded-lg px-2.5 py-1.5 text-xs text-[#f2e8d5] outline-none focus:border-[#cfa154]"
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-6 pt-1">
                <div>
                  <span className="block text-[10px] font-mono uppercase text-[#bfae93] mb-1.5">
                    Logo firmy
                  </span>
                  <div className="flex gap-1.5">
                    {LOGO_OPTIONS.map((ico) => (
                      <button
                        key={ico}
                        type="button"
                        onClick={() => updateProfile({ logoIcon: ico })}
                        className={`w-8 h-8 rounded-lg border text-base flex items-center justify-center cursor-pointer transition-colors ${
                          profile.logoIcon === ico
                            ? 'bg-[#cfa154]/30 border-[#cfa154]'
                            : 'bg-stone-900 border-stone-800 hover:border-stone-600'
                        }`}
                      >
                        {ico}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <span className="block text-[10px] font-mono uppercase text-[#bfae93] mb-1.5">
                    Awatar właściciela
                  </span>
                  <div className="flex gap-1.5">
                    {AVATAR_OPTIONS.map((av) => (
                      <button
                        key={av}
                        type="button"
                        onClick={() => updateProfile({ avatarIcon: av })}
                        className={`w-8 h-8 rounded-lg border text-base flex items-center justify-center cursor-pointer transition-colors ${
                          profile.avatarIcon === av
                            ? 'bg-[#cfa154]/30 border-[#cfa154]'
                            : 'bg-stone-900 border-stone-800 hover:border-stone-600'
                        }`}
                      >
                        {av}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Lista wszystkich firm z bezpośrednimi linkami */}
          <div className="bg-stone-950/80 border border-stone-800 rounded-xl overflow-hidden">
            <div className="px-4 py-2.5 border-b border-stone-800 flex items-center justify-between">
              <h3 className="text-sm font-bold font-serif text-[#eed49d]">
                📜 Wykaz Wszystkich Zakładów i Biznesów
              </h3>
              <span className="text-[11px] font-mono text-[#bfae93]">
                Łącznie: {myBusinesses.length}
              </span>
            </div>

            {myBusinesses.length === 0 ? (
              <div className="p-6 text-center text-xs text-[#bfae93] italic">
                Nie wybudowano jeszcze żadnych własnych zakładów produkcyjnych ani handlowych.
              </div>
            ) : (
              <div className="divide-y divide-stone-800/70">
                {myBusinesses.map((b) => (
                  <div
                    key={b.id}
                    className="px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 hover:bg-[#241d17]/70 transition-colors"
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-[#f7eedc] truncate">{b.name}</div>
                      <div className="text-[11px] font-mono text-[#bfae93] flex items-center gap-2">
                        <span>
                          {b.mapType === 'rural'
                            ? `🌾 Wieś (${b.cityName || DEFAULT_CITY_NAME})`
                            : `🏙️ ${b.cityName || DEFAULT_CITY_NAME}`}
                        </span>
                        <span>•</span>
                        <span>
                          Położenie: ({b.x}, {b.y})
                        </span>
                      </div>
                    </div>

                    {onNavigateToBuilding && (
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onNavigateToBuilding(b);
                        }}
                        className="px-3 py-1.5 rounded-lg bg-[#cfa154]/20 hover:bg-[#cfa154]/35 border border-[#cfa154]/50 text-[#f7e4b4] text-xs font-bold cursor-pointer transition-colors shrink-0"
                      >
                        Otwórz biznes →
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Stopka */}
        <div className="flex justify-end pt-3 mt-2 border-t border-[#cfa154]/25 flex-shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-[#cfa154] hover:bg-[#dfb368] text-[#18130e] text-xs font-bold cursor-pointer transition-colors"
          >
            Zamknij
          </button>
        </div>
      </div>
    </div>
  );
};
