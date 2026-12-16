import { ROWS, SLOTS, LANES } from './market-data.js';

// Ставим магазин из базы на место схемы: ищем его ряд по адресу,
// а внутри ряда — контейнер по номеру. Место примерное, пока номера не сверены на рынке.
const norm = (s) => s.toLowerCase().replace(/ё/g, 'е').replace(/[−–]/g, '-').replace(/\s+/g, ' ');
const RULES = [
  [/европа.*-1-й проход/, 'europe-m1'],
  [/европа.*0-й ряд/, 'europe-0'],
  [/европа.*1-й проход/, 'europe-1'],
  [/европа.*3-й проход/, 'europe-3'],
  [/китай.*0-й ряд/, 'china-0'],
  [/кербен.*2-й ряд/, 'kerben-s-2'],
  [/кербен.*5-й ряд/, 'kerben-s-5'],
  [/кербен.*8-й ряд/, 'kerben-s-8'],
  [/брючн/, 'europe-pants'],
  [/старый север/, 'alkan-old-sever'],
];

const slotsByRow = new Map();
for (const s of SLOTS) {
  if (!slotsByRow.has(s.row.id)) slotsByRow.set(s.row.id, []);
  slotsByRow.get(s.row.id).push(s);
}

function pickSlot(list, container, used) {
  const n = parseInt(String(container).match(/\d+/)?.[0] ?? '1', 10);
  const free = list.filter((s) => !used.has(s.id));
  if (!free.length) return null;
  return free[Math.min(free.length - 1, Math.max(0, (n * 7) % free.length))];
}

export function placeShops(shops) {
  const used = new Set();
  for (const shop of shops) {
    const loc = norm(`${shop.row}`);
    let rowId = RULES.find(([re]) => re.test(loc))?.[1];
    let list = rowId && slotsByRow.get(rowId);
    if (!list && /центральн/.test(loc)) {
      // контейнеры вдоль Центрального прохода: места рядов Мурас-Спорта у прохода
      const lane = LANES.find((l) => l.id === 'central');
      list = SLOTS.filter((s) => s.row.zone === 'muras' && Math.abs(s.c[0] - lane.pts[0][0]) < 12);
    }
    const slot = list ? pickSlot(list, shop.container, used) : null;
    if (slot) used.add(slot.id);
    shop.slotId = slot?.id ?? null;
    shop.slotRow = slot?.row.ru ?? null;
  }
  return shops;
}

export { ROWS };
