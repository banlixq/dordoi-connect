import { shops } from '../data/store.js';

export const minPrice = (shop) => Math.min(...shop.products.map((p) => p.price));

// Поиск по магазинам. Понимает разные окончания («куртки» → «куртка»),
// синонимы категорий (p.tags приходят с сервера) и «до 3000» прямо в запросе.
const stem = (w) => (w.length > 5 ? w.slice(0, -2) : w.length > 3 ? w.slice(0, -1) : w);
const STOP = new Set(['для', 'на', 'в', 'и', 'с', 'до', 'сом', 'мне', 'нужна', 'нужен', 'хочу', 'где', 'купить']);

export function searchShops({ q = '', gender = '', zone = '', maxPrice = '' } = {}) {
  const text = q.toLowerCase().replace(/ё/g, 'е');
  const priceInText = text.match(/до\s*(\d[\d\s]*)/);
  const max = Number(maxPrice) || (priceInText ? Number(priceInText[1].replace(/\s/g, '')) : Infinity);
  const tokens = text
    .replace(/до\s*\d[\d\s]*/, '')
    .split(/[^\p{L}\d-]+/u)
    .filter((t) => t && !STOP.has(t))
    .map(stem);

  return shops
    .filter((shop) => !zone || shop.zoneId === zone)
    .map((shop) => ({
      ...shop,
      products: shop.products.filter((p) => {
        const hay = `${p.title} ${p.category} ${p.tags || ''} ${shop.name} ${shop.description} ${shop.row}`
          .toLowerCase()
          .replace(/ё/g, 'е');
        return tokens.every((t) => hay.includes(t)) && (!gender || p.gender === gender) && p.price <= max;
      }),
    }))
    .filter((shop) => shop.products.length > 0)
    .sort((a, b) => minPrice(a) - minPrice(b));
}
