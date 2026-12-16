// Перевод схемы рынка (единицы ≈ метры, ось Y на юг) в широту и долготу.
// Привязка по контурам Мурас-Спорта и Джунхая из OpenStreetMap. Точность — около 20–40 м.
const LAT0 = 42.93977, Y0 = 323, LAT_PER_Y = 9.17e-6;
const LON0 = 74.62041, X0 = 340, LON_PER_X = 1.356e-5;

export const toLatLng = ([x, y]) => [LAT0 - (y - Y0) * LAT_PER_Y, LON0 + (x - X0) * LON_PER_X];
export const fromLatLng = ([lat, lon]) => [X0 + (lon - LON0) / LON_PER_X, Y0 - (lat - LAT0) / LAT_PER_Y];

// Территория рынка Дордой по OpenStreetMap (amenity=marketplace) с запасом ~150 м
export function inDordoi([lat, lon]) {
  return lat > 42.9289 && lat < 42.948 && lon > 74.6094 && lon < 74.6276;
}

export const DORDOI_BOUNDS = [[42.9325, 74.6150], [42.9430, 74.6260]];
