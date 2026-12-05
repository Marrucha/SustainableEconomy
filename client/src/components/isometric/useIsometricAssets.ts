import { useEffect, useRef, useState } from 'react';

export function useIsometricAssets() {
  const assetsRef = useRef<Record<string, HTMLImageElement>>({});
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const loadedAssets: Record<string, HTMLImageElement> = {};
    const assetUrls: Record<string, string> = {
      // 1. Farma Zbożowa 3x4 (oraz obrót 4x3) i Pole Pszenicy 6x6
      wheat_farm_norm: '/sprites/assets_1880/wheat_farm_norm.png',
      wheat_farm_rot90: '/sprites/assets_1880/wheat_farm_rot90.png',
      wheat_field_norm: '/sprites/assets_1880/wheat_field_norm.png',
      wheat_field_rot90: '/sprites/assets_1880/wheat_field_rot90.png',

      // 2. Sad Owocowy 2x2
      orchard_norm: '/sprites/assets_1880/orchard_norm.png',
      orchard_rot90: '/sprites/assets_1880/orchard_rot90.png',

      // 2a. Plantacja Lnu 2x2 i Pole Lnu 2x2 (4x4 wiejskie)
      flax_farm_norm: '/sprites/assets_1880/flax_farm_norm.png?v=2',
      flax_farm_rot90: '/sprites/assets_1880/flax_farm_rot90.png?v=2',
      flax_field_norm: '/sprites/assets_1880/flax_field_norm.png',
      flax_field_rot90: '/sprites/assets_1880/flax_field_rot90.png',

      // 2aa. Farma Chmielu 2x2 i Chmielnik 2x2 (4x4 wiejskie)
      hop_farm_norm: '/sprites/assets_1880/hop_farm_norm.png?v=2',
      hop_farm_rot90: '/sprites/assets_1880/hop_farm_rot90.png?v=2',
      hop_field_norm: '/sprites/assets_1880/hop_field_norm.png?v=2',
      hop_field_rot90: '/sprites/assets_1880/hop_field_rot90.png?v=2',

      // 2b. Farma Hodowlana i Pastwiska
      livestock_farm_norm: '/sprites/assets_1880/livestock_farm_norm.png',
      livestock_farm_rot90: '/sprites/assets_1880/livestock_farm_rot90.png',
      pasture_cattle_norm: '/sprites/assets_1880/pasture_cattle_norm.png',
      pasture_cattle_rot90: '/sprites/assets_1880/pasture_cattle_rot90.png',
      pasture_sheep_norm: '/sprites/assets_1880/pasture_sheep_norm.png',
      pasture_sheep_rot90: '/sprites/assets_1880/pasture_sheep_rot90.png',
      pasture_horses_norm: '/sprites/assets_1880/pasture_horses_norm.png?v=1',
      pasture_horses_rot90: '/sprites/assets_1880/pasture_horses_rot90.png?v=1',

      // 2c. Średnie Miasto 12x12 (Dla widoku wiejskiego)
      city_miniature_norm: '/sprites/assets_1880/city_miniature_norm.png',
      city_miniature_rot90: '/sprites/assets_1880/city_miniature_rot90.png',
      city_medium_12x12_norm: '/sprites/assets_1880/city_medium_12x12_norm.png',
      city_medium_12x12_rot90: '/sprites/assets_1880/city_medium_12x12_rot90.png',

      // 2d. Kopalnia Węgla i Rudy (Wiejska 8x8)
      mine_shaft_norm: '/sprites/assets_1880/mine_shaft_rectified_norm.png?v=3',
      mine_shaft_rot90: '/sprites/assets_1880/mine_shaft_rectified_rot90.png?v=3',
      mine_shaft_rectified_norm: '/sprites/assets_1880/mine_shaft_rectified_norm.png?v=3',
      mine_shaft_rectified_rot90: '/sprites/assets_1880/mine_shaft_rectified_rot90.png?v=3',
      clay_pit_norm: '/sprites/assets_1880/clay_pit_norm.png?v=2',
      clay_pit_rot90: '/sprites/assets_1880/clay_pit_rot90.png?v=2',
      stone_quarry_norm: '/sprites/assets_1880/stone_quarry_norm.png?v=3',
      stone_quarry_rot90: '/sprites/assets_1880/stone_quarry_rot90.png?v=3',
      gold_mine_norm: '/sprites/assets_1880/gold_mine_norm.png?v=2',
      gold_mine_rot90: '/sprites/assets_1880/gold_mine_rot90.png?v=2',
      salt_mine_norm: '/sprites/assets_1880/salt_mine_norm.png?v=1',
      salt_mine_rot90: '/sprites/assets_1880/salt_mine_rot90.png?v=1',
      sand_pit_norm: '/sprites/assets_1880/sand_pit_norm.png?v=4',
      sand_pit_rot90: '/sprites/assets_1880/sand_pit_rot90.png?v=4',
      ped_elite_couple_sheet: '/sprites/assets_1880/pedestrians/elite_couple_sheet.png?v=2',
      horse_cart_norm: '/sprites/assets_1880/horse_cart_norm.png?v=1',
      horse_cart_rot90: '/sprites/assets_1880/horse_cart_rot90.png?v=1',
      velocipede_norm: '/sprites/assets_1880/velocipede_norm.png?v=1',
      velocipede_rot90: '/sprites/assets_1880/velocipede_rot90.png?v=1',
      street_children_norm: '/sprites/assets_1880/street_children_norm.png?v=1',
      street_children_rot90: '/sprites/assets_1880/street_children_rot90.png?v=1',
      street_dog_norm: '/sprites/assets_1880/street_dog_norm.png?v=1',
      street_dog_rot90: '/sprites/assets_1880/street_dog_rot90.png?v=1',

      // 2e. Wyręb Drewna 8x4 wiejski (4x2 miejski)
      woodcutter_8x4_norm: '/sprites/assets_1880/woodcutter_8x4_norm.png?v=2',
      woodcutter_8x4_rot90: '/sprites/assets_1880/woodcutter_8x4_rot90.png?v=2',
      woodcutter_norm: '/sprites/assets_1880/woodcutter_8x4_norm.png?v=2',
      woodcutter_rot90: '/sprites/assets_1880/woodcutter_8x4_rot90.png?v=2',

      // 3. Wiktoriański Młyn Parowy 1x2
      mill_norm: '/sprites/assets_1880/mill_norm.png',
      mill_rot90: '/sprites/assets_1880/mill_rot90.png',

      // 3b. Wiktoriański Tartak Parowy 1x2
      sawmill_norm: '/sprites/assets_1880/sawmill_norm.png?v=solid4',
      sawmill_rot90: '/sprites/assets_1880/sawmill_rot90.png?v=solid4',

      // 3c. Wiktoriańska Przędzalnia Parowa 1x2
      spinning_mill_norm: '/sprites/assets_1880/spinning_mill_norm.png?v=v5',
      spinning_mill_rot90: '/sprites/assets_1880/spinning_mill_rot90.png?v=v5',

      // 3d. Wiktoriańska Szwalnia i Manufaktura Odzieżowa 1x2
      sewing_factory_norm: '/sprites/assets_1880/sewing_factory_norm.png?v=solid3',
      sewing_factory_rot90: '/sprites/assets_1880/sewing_factory_rot90.png?v=solid3',

      // 3e. Wiktoriański Browar Parowy 2x1
      brewery_norm: '/sprites/assets_1880/brewery_norm.png?v=solid3',
      brewery_rot90: '/sprites/assets_1880/brewery_rot90.png?v=solid3',

      // 3f. Wiktoriańska Garbarnia Parowa 2x1
      tannery_norm: '/sprites/assets_1880/tannery_norm.png?v=solid6',
      tannery_rot90: '/sprites/assets_1880/tannery_rot90.png?v=solid6',

      // 3g. Wiktoriańska Manufaktura Szewska 1x1
      shoemaker_norm: '/sprites/assets_1880/shoemaker_norm.png?v=solid3',
      shoemaker_rot90: '/sprites/assets_1880/shoemaker_rot90.png?v=solid3',

      // 3h. Wiktoriańska Mleczarnia Miejska 2x1
      dairy_norm: '/sprites/assets_1880/dairy_norm.png?v=solid5',
      dairy_rot90: '/sprites/assets_1880/dairy_rot90.png?v=solid5',

      // 3i. Wiktoriańska Rzeźnia Miejska 2x1
      slaughterhouse_norm: '/sprites/assets_1880/slaughterhouse_norm.png?v=solid3',
      slaughterhouse_rot90: '/sprites/assets_1880/slaughterhouse_rot90.png?v=solid3',

      // 3j. Wiktoriańska Masarnia i Wędliniarnia 1x1
      butcher_norm: '/sprites/assets_1880/butcher_norm.png?v=solid3',
      butcher_rot90: '/sprites/assets_1880/butcher_rot90.png?v=solid3',

      // 3k. Wiktoriańska Fabryka Mebli 2x1
      furniture_factory_norm: '/sprites/assets_1880/furniture_factory_norm.png?v=solid4',
      furniture_factory_rot90: '/sprites/assets_1880/furniture_factory_rot90.png?v=solid4',

      // 3l. Huta 2x2 (zaślepka miejska)
      huta_norm: '/sprites/assets_1880/huta_norm.png?v=2',
      huta_rot90: '/sprites/assets_1880/huta_rot90.png?v=2',

      // 3m. Cementownia 2x1 i Cegielnia 2x1 (zaślepki miejskie)
      cement_plant_norm: '/sprites/assets_1880/cement_plant_norm.png?v=3',
      cement_plant_rot90: '/sprites/assets_1880/cement_plant_rot90.png?v=3',
      brickworks_norm: '/sprites/assets_1880/brickworks_norm.png?v=5',
      brickworks_rot90: '/sprites/assets_1880/brickworks_rot90.png?v=5',
      jeweler_norm: '/sprites/assets_1880/jeweler_norm.png?v=2',
      jeweler_rot90: '/sprites/assets_1880/jeweler_rot90.png?v=2',
      factory_norm: '/sprites/assets_1880/factory_norm.png?v=3',
      factory_rot90: '/sprites/assets_1880/factory_rot90.png?v=3',
      factory_medium_norm: '/sprites/assets_1880/factory_medium_norm.png?v=1',
      factory_medium_rot90: '/sprites/assets_1880/factory_medium_rot90.png?v=1',
      factory_large_norm: '/sprites/assets_1880/factory_large_norm.png?v=6',
      factory_large_rot90: '/sprites/assets_1880/factory_large_rot90.png?v=6',
      rubber_plantation_norm: '/sprites/assets_1880/rubber_plantation_norm.png?v=8',
      rubber_plantation_rot90: '/sprites/assets_1880/rubber_plantation_rot90.png?v=8',
      rubber_field_norm: '/sprites/assets_1880/rubber_field_norm.png?v=3',
      rubber_field_rot90: '/sprites/assets_1880/rubber_field_rot90.png?v=3',
      sugar_beet_farm_norm: '/sprites/assets_1880/sugar_beet_farm_norm.png?v=4',
      sugar_beet_farm_rot90: '/sprites/assets_1880/sugar_beet_farm_rot90.png?v=4',
      sugar_cane_field_norm: '/sprites/assets_1880/sugar_cane_field_norm.png?v=4',
      sugar_cane_field_rot90: '/sprites/assets_1880/sugar_cane_field_rot90.png?v=4',
      sugar_refinery_norm: '/sprites/assets_1880/sugar_refinery_norm.png?v=2',
      sugar_refinery_rot90: '/sprites/assets_1880/sugar_refinery_rot90.png?v=2',
      tobacco_plantation_norm: '/sprites/assets_1880/tobacco_plantation_norm.png?v=1',
      tobacco_plantation_rot90: '/sprites/assets_1880/tobacco_plantation_rot90.png?v=1',
      tobacco_field_norm: '/sprites/assets_1880/tobacco_field_norm.png?v=2',
      tobacco_field_rot90: '/sprites/assets_1880/tobacco_field_rot90.png?v=2',
      cotton_plantation_norm: '/sprites/assets_1880/cotton_plantation_norm.png?v=8',
      cotton_plantation_rot90: '/sprites/assets_1880/cotton_plantation_rot90.png?v=8',
      cotton_field_norm: '/sprites/assets_1880/cotton_field_norm.png?v=3',
      cotton_field_rot90: '/sprites/assets_1880/cotton_field_rot90.png?v=3',
      watchmaker_norm: '/sprites/assets_1880/watchmaker_norm.png?v=3',
      watchmaker_rot90: '/sprites/assets_1880/watchmaker_rot90.png?v=3',
      rolling_mill_norm: '/sprites/assets_1880/rolling_mill_norm.png?v=8',
      rolling_mill_rot90: '/sprites/assets_1880/rolling_mill_rot90.png?v=8',
      rolling_mill_objects_norm: '/sprites/assets_1880/rolling_mill_objects_norm.png?v=14',
      rolling_mill_objects_rot90: '/sprites/assets_1880/rolling_mill_objects_rot90.png?v=14',
      yard_2x1_norm: '/sprites/assets_1880/yard_2x1_norm.png?v=2',
      yard_2x1_rot90: '/sprites/assets_1880/yard_2x1_rot90.png?v=2',
      yard_2x1_medium_norm: '/sprites/assets_1880/yard_2x1_medium_norm.png?v=1',
      yard_2x1_medium_rot90: '/sprites/assets_1880/yard_2x1_medium_rot90.png?v=1',
      yard_2x1_clean_norm: '/sprites/assets_1880/yard_2x1_clean_norm.png?v=1',
      yard_2x1_clean_rot90: '/sprites/assets_1880/yard_2x1_clean_rot90.png?v=1',
      yard_2x2_norm: '/sprites/assets_1880/yard_2x2_norm.png?v=1',
      yard_2x2_rot90: '/sprites/assets_1880/yard_2x2_norm.png?v=1',
      yard_2x2_medium_norm: '/sprites/assets_1880/yard_2x2_medium_norm.png?v=1',
      yard_2x2_medium_rot90: '/sprites/assets_1880/yard_2x2_medium_norm.png?v=1',
      yard_2x2_clean_norm: '/sprites/assets_1880/yard_2x2_clean_norm.png?v=1',
      yard_2x2_clean_rot90: '/sprites/assets_1880/yard_2x2_clean_norm.png?v=1',
      newspaper_publisher_norm: '/sprites/assets_1880/newspaper_publisher_norm.png?v=2',
      newspaper_publisher_rot90: '/sprites/assets_1880/newspaper_publisher_rot90.png?v=2',
      horse_ranch_norm: '/sprites/assets_1880/horse_ranch_norm.png?v=1',
      horse_ranch_rot90: '/sprites/assets_1880/horse_ranch_rot90.png?v=1',

      // 4. Elektrociepłownia Węglowa 1x2
      coal_plant_norm: '/sprites/assets_1880/coal_plant_norm.png',
      coal_plant_rot90: '/sprites/assets_1880/coal_plant_rot90.png',

      // 5. Rzemiosło miejskie 1x1
      bakery_norm: '/sprites/assets_1880/bakery_norm.png',
      bakery_rot90: '/sprites/assets_1880/bakery_rot90.png',
      blacksmith_norm: '/sprites/assets_1880/blacksmith_norm.png',
      blacksmith_rot90: '/sprites/assets_1880/blacksmith_rot90.png',

      // 6. Kamienica Robotnicza 1x2 / 2x1
      tenement_workers_norm: '/sprites/assets_1880/tenement_workers_norm.png',
      tenement_workers_rot90: '/sprites/assets_1880/tenement_workers_rot90.png',
      tenement_mumbai_norm: '/sprites/assets_1880/tenement_mumbai_norm.png?v=1',
      tenement_mumbai_rot90: '/sprites/assets_1880/tenement_mumbai_rot90.png?v=1',
      tenement_workers_mumbai_norm: '/sprites/assets_1880/tenement_workers_mumbai_norm.png?v=1',
      tenement_workers_mumbai_rot90: '/sprites/assets_1880/tenement_workers_mumbai_rot90.png?v=1',
      slums_east_end_norm: '/sprites/assets_1880/slums_east_end_norm.png?v=1',
      slums_east_end_rot90: '/sprites/assets_1880/slums_east_end_rot90.png?v=1',
      slums_mumbai_norm: '/sprites/assets_1880/slums_mumbai_norm.png?v=1',
      slums_mumbai_rot90: '/sprites/assets_1880/slums_mumbai_rot90.png?v=1',

      // 7. Kamienica Mieszczańska 1x2
      tenement_middle_norm: '/sprites/assets_1880/tenement_middle_norm.png?v=2',
      tenement_middle_rot90: '/sprites/assets_1880/tenement_middle_rot90.png?v=2',

      // 8. Willa Arystokracji 2x2
      tenement_elite_norm: '/sprites/assets_1880/tenement_elite_norm.png?v=2',
      tenement_elite_rot90: '/sprites/assets_1880/tenement_elite_rot90.png?v=2',

      // 9. Wiktoriański Ratusz Miejski 3x3 i Faktoria Kolonialna 3x3
      town_hall_norm: '/sprites/assets_1880/town_hall_norm.png?v=3',
      town_hall_rot90: '/sprites/assets_1880/town_hall_rot90.png?v=3',
      colonial_factory_norm: '/sprites/assets_1880/colonial_factory_norm.png?v=1',
      colonial_factory_rot90: '/sprites/assets_1880/colonial_factory_rot90.png?v=1',
      bank_norm: '/sprites/assets_1880/bank_norm.png?v=4',
      bank_rot90: '/sprites/assets_1880/bank_rot90.png?v=4',

      // 9b. Handel i Składy Miejskie 1880
      marketplace_norm: '/sprites/assets_1880/marketplace_norm.png?v=v2',
      marketplace_rot90: '/sprites/assets_1880/marketplace_rot90.png?v=v2',
      meat_shop_norm: '/sprites/assets_1880/meat_shop_norm.png?v=1',
      meat_shop_rot90: '/sprites/assets_1880/meat_shop_rot90.png?v=1',
      grocery_shop_norm: '/sprites/assets_1880/grocery_shop_norm.png?v=1',
      grocery_shop_rot90: '/sprites/assets_1880/grocery_shop_rot90.png?v=1',
      clothing_shop_norm: '/sprites/assets_1880/clothing_shop_norm.png?v=1',
      clothing_shop_rot90: '/sprites/assets_1880/clothing_shop_rot90.png?v=1',
      building_depot_norm: '/sprites/assets_1880/building_depot_norm.png?v=2',
      building_depot_rot90: '/sprites/assets_1880/building_depot_rot90.png?v=2',

      // 9c. Edukacja Miejska 1880
      trade_school_norm: '/sprites/assets_1880/trade_school_norm.png?v=1',
      trade_school_rot90: '/sprites/assets_1880/trade_school_rot90.png?v=1',
      university_norm: '/sprites/assets_1880/university_norm.png?v=5',
      university_rot90: '/sprites/assets_1880/university_rot90.png?v=5',
      transport_company_norm: '/sprites/assets_1880/transport_company_norm.png?v=1',
      transport_company_rot90: '/sprites/assets_1880/transport_company_rot90.png?v=1',
      railway_station_norm: '/sprites/assets_1880/railway_station_norm.png?v=4',
      railway_station_rot90: '/sprites/assets_1880/railway_station_rot90.png?v=4',
      cathedral_norm: '/sprites/assets_1880/cathedral_norm.png?v=6',
      cathedral_rot90: '/sprites/assets_1880/cathedral_rot90.png?v=6',
      colonial_church_norm: '/sprites/assets_1880/colonial_church_norm.png?v=1',
      colonial_church_rot90: '/sprites/assets_1880/colonial_church_rot90.png?v=1',
      city_theatre_norm: '/sprites/assets_1880/city_theatre_norm.png?v=3',
      city_theatre_rot90: '/sprites/assets_1880/city_theatre_rot90.png?v=3',
      pumping_station_norm: '/sprites/assets_1880/pumping_station_norm.png?v=4',
      pumping_station_rot90: '/sprites/assets_1880/pumping_station_rot90.png?v=4',
      police_station_norm: '/sprites/assets_1880/police_station_norm.png?v=5',
      police_station_rot90: '/sprites/assets_1880/police_station_rot90.png?v=5',
      fire_station_norm: '/sprites/assets_1880/fire_station_norm.png?v=3',
      fire_station_rot90: '/sprites/assets_1880/fire_station_rot90.png?v=3',
      courthouse_norm: '/sprites/assets_1880/courthouse_norm.png?v=10',
      courthouse_rot90: '/sprites/assets_1880/courthouse_rot90.png?v=10',
      city_hospital_norm: '/sprites/assets_1880/city_hospital_norm.png?v=3',
      city_hospital_rot90: '/sprites/assets_1880/city_hospital_rot90.png?v=3',
      rural_depot_norm: '/sprites/assets_1880/rural_depot_norm.png?v=6',
      rural_depot_rot90: '/sprites/assets_1880/rural_depot_rot90.png?v=6',
      horse_pasture_thumb: '/sprites/assets_1880/horse_pasture_thumb.png?v=1',
      wheat_field_thumb: '/sprites/assets_1880/wheat_field_thumb.png?v=1',
      trade_ship_norm: '/sprites/assets_1880/trade_ship_norm.png?v=7',
      trade_ship_rot90: '/sprites/assets_1880/trade_ship_rot90.png?v=7',
      public_library_norm: '/sprites/assets_1880/public_library_norm.png?v=1',
      public_library_rot90: '/sprites/assets_1880/public_library_rot90.png?v=1',
      public_baths_norm: '/sprites/assets_1880/public_baths_norm.png?v=1',
      public_baths_rot90: '/sprites/assets_1880/public_baths_rot90.png?v=1',
      rectory_monastery_norm: '/sprites/assets_1880/rectory_monastery_norm.png?v=1',
      rectory_monastery_rot90: '/sprites/assets_1880/rectory_monastery_rot90.png?v=1',

      // 10. Park z Dębem 2x2
      oak_norm: '/sprites/assets_1880/oak_norm.png',
      oak_rot90: '/sprites/assets_1880/oak_rot90.png',
      park_fountain_norm: '/sprites/assets_1880/park_fountain_norm.png?v=2',
      park_fountain_rot90: '/sprites/assets_1880/park_fountain_rot90.png?v=2',
      park_gazebo_norm: '/sprites/assets_1880/park_gazebo_norm.png?v=2',
      park_gazebo_rot90: '/sprites/assets_1880/park_gazebo_rot90.png?v=2',
      park_lawn_norm: '/sprites/assets_1880/park_lawn_norm.png?v=1',
      park_lawn_rot90: '/sprites/assets_1880/park_lawn_rot90.png?v=1',
      park_nelson_norm: '/sprites/assets_1880/park_nelson_norm.png?v=1',
      park_nelson_rot90: '/sprites/assets_1880/park_nelson_rot90.png?v=1',

      // 11. Kafelki terenu i 3 rodzaje dróg
      tile_grass: '/sprites/assets_1880/tile_grass.png',
      tile_road_x: '/sprites/assets_1880/tile_road_x.png?v=6',
      tile_road_y: '/sprites/assets_1880/tile_road_y.png?v=6',
      tile_road_cross: '/sprites/assets_1880/tile_road_cross.png?v=3',
      tile_road_norm: '/sprites/assets_1880/tile_road_y.png?v=6',
      tile_road_rot90: '/sprites/assets_1880/tile_road_x.png?v=6',
      tile_road_cobble_seamless_x: '/sprites/assets_1880/tile_road_cobble_seamless_x.png',
      tile_road_cobble_seamless_y: '/sprites/assets_1880/tile_road_cobble_seamless_y.png',
      tile_road_cobble_seamless_norm: '/sprites/assets_1880/tile_road_cobble_seamless_y.png',
      tile_road_cobble_seamless_rot90: '/sprites/assets_1880/tile_road_cobble_seamless_x.png',
      tile_road_dirt_x: '/sprites/assets_1880/tile_road_dirt_x.png?v=2',
      tile_road_dirt_y: '/sprites/assets_1880/tile_road_dirt_y.png?v=2',
      tile_road_dirt_norm: '/sprites/assets_1880/tile_road_dirt_y.png?v=2',
      tile_road_dirt_rot90: '/sprites/assets_1880/tile_road_dirt_x.png?v=2',
      tile_railway_x: '/sprites/assets_1880/tile_railway_x.png?v=5',
      tile_railway_y: '/sprites/assets_1880/tile_railway_y.png?v=5',
      tile_railway_norm: '/sprites/assets_1880/tile_railway_y.png?v=5',
      tile_railway_rot90: '/sprites/assets_1880/tile_railway_x.png?v=5',
      tile_water: '/sprites/assets_1880/tile_water.png',
      tile_quay: '/sprites/assets_1880/tile_quay.png?v=2',
      tile_beach_shore: '/sprites/assets_1880/tile_beach_shore.png?v=1',
      tile_pier: '/sprites/assets_1880/tile_pier.png?v=1',
      pier_3x1: '/sprites/assets_1880/pier_3x1.png?v=17',
      tile_forest_oak: '/sprites/assets_1880/tile_forest_oak.png',
      tile_forest_pine: '/sprites/assets_1880/tile_forest_pine.png',
      tile_forest_grove: '/sprites/assets_1880/tile_forest_grove.png',
      tile_forest_palm: '/sprites/assets_1880/tile_forest_palm.png?v=2',
      tile_forest_banyan: '/sprites/assets_1880/tile_forest_banyan.png?v=2',
      tile_forest_bamboo: '/sprites/assets_1880/tile_forest_bamboo.png?v=2',
    };

    const entries = Object.entries(assetUrls);
    if (entries.every(([key]) => Boolean(assetsRef.current[key]))) {
      return;
    }

    const ts = Date.now() + 2000;
    let loadedCount = 0;
    const totalCount = entries.length;

    entries.forEach(([key, url]) => {
      const existing = assetsRef.current[key];
      if (existing && existing.complete && existing.naturalWidth > 0) {
        loadedAssets[key] = existing;
        loadedCount++;
        if (loadedCount >= totalCount) {
          setIsLoaded(true);
        }
        return;
      }
      const img = new Image();
      const sep = url.includes('?') ? '&' : '?';
      img.src = `${url}${sep}t=${ts}`;
      img.onload = () => {
        loadedCount++;
        if (loadedCount >= totalCount) {
          setIsLoaded(true);
        }
      };
      loadedAssets[key] = img;
    });

    assetsRef.current = loadedAssets;
  });

  return { assetsRef, isLoaded };
}
