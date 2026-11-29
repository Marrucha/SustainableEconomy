import type { StageMeta } from './FarmStageCard';

/**
 * Dedykowane 8-etapowe kolejki produkcyjne (rurociąg 2x4) dla wiejskich budynków roślinnych.
 * Krok 8 dla każdej uprawy to "Dostawa do skupu".
 */
export const RURAL_PLANT_PIPELINES: Record<string, StageMeta[]> = {
  cotton_plantation: [
    { id: 'seed_intake', num: 1, label: 'Zaopatrzenie w Nasiona', shortLabel: 'Nasiona', icon: '🛒', desc: 'Zakup lub pobór nasion bawełny ze spichlerza.', requiredProfessionLabel: 'Kupiec / Sprzedawca' },
    { id: 'fertilizing', num: 2, label: 'Nawożenie Gleby', shortLabel: 'Nawożenie', icon: '🧪', desc: 'Opcjonalne nawożenie obornikiem przed siewem (+20% / +30% plonu).', requiredProfessionLabel: 'Rolnik (Nawoziciel)', isOptional: true },
    { id: 'plowing', num: 3, label: 'Orka i Redlenie', shortLabel: 'Orka i redlenie', icon: '🚜', desc: 'Głęboka orka konna i formowanie redlin pod uprawę bawełny.', requiredProfessionLabel: 'Rolnik (Oracz)' },
    { id: 'sowing', num: 4, label: 'Siew Bawełny', shortLabel: 'Siew bawełny', icon: '🌱', desc: 'Wysiew nasion bawełny w ciepłą, spulchnioną glebę.', requiredProfessionLabel: 'Rolnik (Siewca)' },
    { id: 'growing', num: 5, label: 'Wzrost i Zawiązywanie Torebek', shortLabel: 'Wzrost & Torebki', icon: '☁️', desc: 'Wegetacja krzewów bawełny pod nadzorem agronoma.', requiredProfessionLabel: 'Nadzór Agronoma' },
    { id: 'harvesting', num: 6, label: 'Zbiór Ręczny Bawełny', shortLabel: 'Zbiór bawełny', icon: '🧺', desc: 'Ręczne zbieranie dojrzałego puchu bawełnianego do koszy.', requiredProfessionLabel: 'Rolnik (Zbieracz)' },
    { id: 'storing_selling', num: 7, label: 'Odziarnianie i Belowanie', shortLabel: 'Odziarnianie', icon: '📦', desc: 'Oddzielanie włókna od nasion w odziarniarni i prasowanie w bele.', requiredProfessionLabel: 'Rolnik (Przetwórca)' },
    { id: 'selling', num: 8, label: 'Dostawa do skupu', shortLabel: 'Dostawa do skupu', icon: '🚚', desc: 'Dostawa bel bawełny do miejskiego skupu i w kontraktach.', requiredProfessionLabel: 'Kupiec / Sprzedawca' },
  ],
  rubber_plantation: [
    { id: 'seed_intake', num: 1, label: 'Zaopatrzenie w Narzędzia i Kubki', shortLabel: 'Narzędzia', icon: '🛒', desc: 'Zaopatrzenie w noże do nacinania kory i naczynia na lateks.', requiredProfessionLabel: 'Kupiec / Sprzedawca' },
    { id: 'fertilizing', num: 2, label: 'Oczyszczanie Pni i Kory', shortLabel: 'Oczyszczanie', icon: '🪓', desc: 'Opcjonalne oczyszczanie pni drzew kauczukowych z mchu i pnączy przed nacinaniem.', requiredProfessionLabel: 'Rolnik (Plantator)', isOptional: true },
    { id: 'plowing', num: 3, label: 'Czyszczenie Międzyrzędzi', shortLabel: 'Międzyrzędzia', icon: '🌿', desc: 'Oczyszczanie ścieżek i podszytu wokół drzew kauczukowych.', requiredProfessionLabel: 'Rolnik (Plantator)' },
    { id: 'sowing', num: 4, label: 'Nacinanie Kory (Tapping)', shortLabel: 'Nacinanie kory', icon: '🔪', desc: 'Precyzyjne spiralne nacinanie kory drzew kauczukowych.', requiredProfessionLabel: 'Rolnik (Nacinacz)' },
    { id: 'growing', num: 5, label: 'Zbiór Surowego Lateksu', shortLabel: 'Zbiór lateksu', icon: '🥛', desc: 'Zbieranie soku mlecznego z kubków pod nadzorem agronoma.', requiredProfessionLabel: 'Nadzór Agronoma' },
    { id: 'harvesting', num: 6, label: 'Koagulacja i Walcowanie Płatów', shortLabel: 'Walcowanie', icon: '🪵', desc: 'Ścinanie lateksu i wygniatanie go w cienkie płaty kauczuku.', requiredProfessionLabel: 'Rolnik (Przetwórca)' },
    { id: 'storing_selling', num: 7, label: 'Wędzenie i Suszenie Kauczuku', shortLabel: 'Wędzenie', icon: '🔥', desc: 'Suszenie płatów kauczuku w wędzarni i wiązanie w pakiety.', requiredProfessionLabel: 'Rolnik (Suszarz)' },
    { id: 'selling', num: 8, label: 'Dostawa do skupu', shortLabel: 'Dostawa do skupu', icon: '🚚', desc: 'Dostawa płatów kauczuku do miejskiego skupu i w kontraktach.', requiredProfessionLabel: 'Kupiec / Sprzedawca' },
  ],
  tobacco_plantation: [
    { id: 'seed_intake', num: 1, label: 'Zaopatrzenie w Rozsadę / Nasiona', shortLabel: 'Rozsada', icon: '🛒', desc: 'Zakup lub pobór nasion i rozsady tytoniu szlachetnego.', requiredProfessionLabel: 'Kupiec / Sprzedawca' },
    { id: 'fertilizing', num: 2, label: 'Nawożenie pod Rozsadę', shortLabel: 'Nawożenie', icon: '🧪', desc: 'Opcjonalne nawożenie gleby przed sadzeniem (+20% / +30% plonu).', requiredProfessionLabel: 'Rolnik (Nawoziciel)', isOptional: true },
    { id: 'plowing', num: 3, label: 'Orka i Sadzenie Rozsady', shortLabel: 'Sadzenie', icon: '🚜', desc: 'Przygotowanie grządek i wysadzanie młodych sadzonek tytoniu.', requiredProfessionLabel: 'Rolnik (Oracz)' },
    { id: 'sowing', num: 4, label: 'Ogławianie i Pasynkowanie', shortLabel: 'Ogławianie', icon: '✂️', desc: 'Usuwanie pędów bocznych dla uzyskania dużych, aromatycznych liści.', requiredProfessionLabel: 'Rolnik (Plantator)' },
    { id: 'growing', num: 5, label: 'Dojrzewanie Liści na Polu', shortLabel: 'Dojrzewanie', icon: '🍂', desc: 'Wzrost i dojrzewanie liści tytoniu pod nadzorem agronoma.', requiredProfessionLabel: 'Nadzór Agronoma' },
    { id: 'harvesting', num: 6, label: 'Zbiór Liści Tytoniu', shortLabel: 'Zbiór liści', icon: '🧺', desc: 'Ręczny zbiór dojrzałych liści tytoniu od dolnych pięter.', requiredProfessionLabel: 'Rolnik (Zbieracz)' },
    { id: 'storing_selling', num: 7, label: 'Suszenie i Fermentacja w Szopie', shortLabel: 'Suszenie', icon: '🏚️', desc: 'Powolne suszenie nawleczonych liści w przewiewnej szopie.', requiredProfessionLabel: 'Rolnik (Suszarz)' },
    { id: 'selling', num: 8, label: 'Dostawa do skupu', shortLabel: 'Dostawa do skupu', icon: '🚚', desc: 'Dostawa bel tytoniu do miejskiego skupu i w kontraktach.', requiredProfessionLabel: 'Kupiec / Sprzedawca' },
  ],
  sugar_beet_farm: [
    { id: 'seed_intake', num: 1, label: 'Zaopatrzenie w Sadzonki Trzciny', shortLabel: 'Sadzonki', icon: '🛒', desc: 'Pobór lub zakup pędów sadzonkowych trzciny cukrowej.', requiredProfessionLabel: 'Kupiec / Sprzedawca' },
    { id: 'fertilizing', num: 2, label: 'Nawożenie Obornikiem', shortLabel: 'Nawożenie', icon: '🧪', desc: 'Opcjonalne nawożenie gleby przed sadzeniem (+20% / +30% plonu).', requiredProfessionLabel: 'Rolnik (Nawoziciel)', isOptional: true },
    { id: 'plowing', num: 3, label: 'Głęboka Orka i Bruzdowanie', shortLabel: 'Orka', icon: '🚜', desc: 'Wiosenna głęboka orka pod rzędy trzciny cukrowej.', requiredProfessionLabel: 'Rolnik (Oracz)' },
    { id: 'sowing', num: 4, label: 'Sadzenie Kłączy Trzciny', shortLabel: 'Sadzenie trzciny', icon: '🎋', desc: 'Układanie odcinków trzciny cukrowej w wilgotnych bruzdach.', requiredProfessionLabel: 'Rolnik (Plantator)' },
    { id: 'growing', num: 5, label: 'Wzrost i Nawadnianie Łanu', shortLabel: 'Wzrost & Woda', icon: '🌾', desc: 'Intensywny wzrost wysokich łodyg pod nadzorem agronoma.', requiredProfessionLabel: 'Nadzór Agronoma' },
    { id: 'harvesting', num: 6, label: 'Ścinanie Trzciny Cukrowej', shortLabel: 'Ścinanie trzciny', icon: '🔪', desc: 'Ręczne ścinanie dojrzałych łodyg trzciny maczetami i sierpami.', requiredProfessionLabel: 'Rolnik (Żniwiarz)' },
    { id: 'storing_selling', num: 7, label: 'Wiązanie i Czyszczenie Wiązek', shortLabel: 'Wiązanie', icon: '📦', desc: 'Oczyszczanie łodyg z liści i wiązanie w snopy do transportu.', requiredProfessionLabel: 'Rolnik (Przetwórca)' },
    { id: 'selling', num: 8, label: 'Dostawa do skupu', shortLabel: 'Dostawa do skupu', icon: '🚚', desc: 'Dostawa wiązek trzciny cukrowej do miejskiego skupu i cukrowni.', requiredProfessionLabel: 'Kupiec / Sprzedawca' },
  ],
};
