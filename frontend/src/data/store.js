// Данные приходят с бэкенда (GET /api/bootstrap) один раз при загрузке сайта.
// Массивы заполняются в loadData(), поэтому страницы импортируют их как раньше.

export const zones = [];
export const categories = [];
export const shops = [];
export const support = { contacts: [], hours: '' };

export async function loadData() {
  const res = await fetch('/api/bootstrap');
  if (!res.ok) throw new Error('Сервер не ответил');
  const data = await res.json();
  zones.splice(0, zones.length, ...data.zones);
  categories.splice(0, categories.length, ...data.categories);
  shops.splice(0, shops.length, ...placeShops(data.shops));
  Object.assign(support, data.support);
}

// Магазин, созданный в кабинете продавца, сразу появляется в поиске
export function addShop(shop) {
  shops.push(...placeShops([shop]));
}

import { placeShops } from '../map/place.js';

export const formatPrice = (n) => `${Number(n).toLocaleString('ru-RU')} сом`;
