import homeHeroInterior from '../assets/images/home_hero_interior_1797688563722.webp';
import homeUpperSunlight from '../assets/images/bg_home_upper_sunlight_1797691984536.webp';
import homeLinenMacro from '../assets/images/bg_home_linen_macro_1797690575188.webp';
import homeKitchenMarble from '../assets/images/home_kitchen_marble_1797688563563.webp';
import homeBathroomSpa from '../assets/images/home_bathroom_spa_1797688565082.webp';

import businessHeroOffice from '../assets/images/business_hero_office_1797688562879.webp';
import businessUpperGlass from '../assets/images/bg_biz_upper_glass_1797691986627.webp';
import businessMarbleTiles from '../assets/images/bg_biz_marble_tiles_1797691987365.webp';
import businessBoardroomGlass from '../assets/images/business_boardroom_glass_1797688564242.webp';
import businessShowroomAtrium from '../assets/images/business_showroom_atrium_1797688566438.webp';

/**
 * Static ES imports ensure Vite bundles compressed WebP images into dist/assets/
 * so published builds load fast and never depend on raw /src/assets/ paths.
 */
const BUNDLED_ASSETS: Record<string, string> = {
  '/src/assets/images/home_hero_interior_1797688563722.jpg': homeHeroInterior,
  '/src/assets/images/bg_home_upper_sunlight_1797691984536.jpg': homeUpperSunlight,
  '/src/assets/images/bg_home_linen_macro_1797690575188.jpg': homeLinenMacro,
  '/src/assets/images/home_kitchen_marble_1797688563563.jpg': homeKitchenMarble,
  '/src/assets/images/home_bathroom_spa_1797688565082.jpg': homeBathroomSpa,

  '/src/assets/images/business_hero_office_1797688562879.jpg': businessHeroOffice,
  '/src/assets/images/bg_biz_upper_glass_1797691986627.jpg': businessUpperGlass,
  '/src/assets/images/bg_biz_marble_tiles_1797691987365.jpg': businessMarbleTiles,
  '/src/assets/images/business_boardroom_glass_1797688564242.jpg': businessBoardroomGlass,
  '/src/assets/images/business_showroom_atrium_1797688566438.jpg': businessShowroomAtrium,
};

export function resolveAssetUrl(src: string): string {
  return BUNDLED_ASSETS[src] ?? src;
}
