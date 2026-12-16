// Схема Дордоя. Единицы — примерно метры, ось Y направлена на юг.
// Основа: OpenStreetMap (части рынка, проходы Мурас-Спорта), названия проходов сверены с подписями 2ГИС.
// conf: 'map'  — название проверено по карте
//       'guess' — проход есть, номер восстановлен по соседним, нужно проверить на месте
//       'none'  — проход есть, названия на карте нет
// Как дописать: поменяйте name и conf у нужного прохода. Настоящие номера контейнеров — в data/containers.json.

export const ZONES = [
  { id: 'kerben-n', ru: 'Кербен', en: 'Kerben', tint: '#dfe9f3', poly: [[30,66],[172,66],[172,339],[30,339]], label: [101, 135] },
  { id: 'alkan', ru: 'Алкан базары', en: 'Alkan Bazary', tint: '#e4eddc', poly: [[222,70],[331,70],[331,339],[222,339]], label: [290, 148] },
  { id: 'azs', ru: 'АЗС Север', en: 'AZS Sever', tint: '#efe6f1', poly: [[341,66],[400,66],[512,86],[512,192],[400,192],[400,312],[341,312]], label: [455, 130] },
  { id: 'aksuu', ru: 'Ак-Суу', en: 'Ak-Suu', tint: '#f5e7d6', poly: [[592,0],[706,46],[624,262],[522,226],[522,192],[545,100],[560,60]], label: [606, 140] },
  { id: 'vostok', ru: 'Восток', en: 'Vostok', tint: '#dcecea', poly: [[538,262],[614,262],[614,314],[538,314]], label: [576, 288] },
  { id: 'kerben-s', ru: 'Кербен-Юг', en: 'Kerben South', tint: '#dfe9f3', poly: [[108,350],[208,350],[208,555],[108,555]], label: [158, 452] },
  { id: 'europe', ru: 'Европа', en: 'Europe', tint: '#f6e3df', poly: [[209,350],[330,350],[330,555],[209,555]], label: [270, 452] },
  { id: 'muras', ru: 'Мурас-Спорт', en: 'Muras-Sport', tint: '#f3edcf', poly: [[340,323],[593,323],[549,710],[340,710]], label: [447, 512] },
  { id: 'oberon', ru: 'Оберон', en: 'Oberon', tint: '#e8e6f3', poly: [[106,566],[212,566],[212,709],[106,709]], label: [159, 638] },
  { id: 'china', ru: 'Китай', en: 'China', tint: '#f8e2e6', poly: [[214,566],[330,566],[330,709],[214,709]], label: [272, 638] },
  { id: 'a-rows', ru: 'Ряды А', en: 'A Rows', tint: '#e3eedf', poly: [[341,721],[477,721],[477,794],[341,794]], label: [409, 758] },
  { id: 'eurasia', ru: 'Евразия', en: 'Eurasia', tint: '#efe9dd', poly: [[296,724],[320,724],[320,926],[296,926]], label: [308, 870] },
  { id: 'junhai', ru: 'Джунхай', en: 'Junhai', tint: '#dbeaf0', poly: [[341,806],[443,806],[443,1034],[341,1034]], label: [392, 920] },
]

// Главные дороги и проезды: по ним ходит маршрут, контейнеров на них нет.
const u = (ru, en) => ({ ru, en })
const SIDE = u('боковой проезд', 'side lane')
const lane = (id, name, pts, w = 5) => ({ id, zone: null, ...name, pts, w, kind: 'lane', conf: 'map' })
export const LANES = [
  lane('central', u('Центральный проход', 'Central passage'), [[335,48],[335,715]], 7),
  lane('kojev-v', u('Кожевенная улица', 'Kozhevennaya street'), [[335,715],[335,1060]], 9),
  lane('europe-cross', u('Европа проход', 'Europe passage'), [[0,345],[335,345]], 6),
  lane('bokovoy', u('Боковой ряд', 'Bokovoy row'), [[100,560],[335,560]], 5),
  lane('kojev-h', u('Кожевенная улица', 'Kozhevennaya street'), [[40,715],[575,715]], 9),
  lane('kishka', u('Кишка проход', 'Kishka passage'), [[558,318],[512,715]], 5),
  lane('north', SIDE, [[14,60],[335,60],[404,47]], 5),
  lane('kerben-mid', SIDE, [[30,205],[172,205]], 4),
  lane('alyaska', u('Аляска проход', 'Alyaska passage'), [[262,60],[262,172]], 5),
  lane('gostiny', u('Гостиный двор проход', 'Gostiny Dvor passage'), [[232,172],[232,345]], 5),
  lane('azs-kishka', u('АЗС большая кишка', 'AZS Bolshaya Kishka'), [[404,47],[514,72],[551,74]], 5),
  lane('azs-low', SIDE, [[404,197],[529,197]], 5),
  lane('park', SIDE, [[335,318],[632,318]], 5),
  lane('aksuu-w', SIDE, [[590,3],[579,28],[568,47],[551,74],[546,105],[541,136],[535,167],[529,197],[529,222],[531,257],[531,318]], 5),
  lane('aksuu-e', SIDE, [[705,52],[696,77],[685,99],[672,123],[662,150],[652,178],[641,206],[631,233],[622,255],[620,318]], 5),
  lane('vostok-top', SIDE, [[531,257],[622,257]], 4),
  lane('south', SIDE, [[308,800],[565,800]], 6),
  lane('junhai-low', SIDE, [[335,1040],[445,1040]], 5),
]

const P = (zone, n, ru, en, a, b, conf = 'map') => ({ id: `${zone}-${n}`, zone, ru, en, pts: [a, b], w: 4, kind: 'row', conf })
const ord = n => `${n}`
const rows = []

for (const [n, x] of [[9,45],[7,72],[5,99],[3,126],[1,153]])
  rows.push(P('kerben-n', n, `Кербен рынок ${n}-й проход`, `Kerben market, passage ${n}`, [x,60], [x,345]))

rows.push(P('alkan', 'sever2', 'Север 2-й ряд', 'Sever row 2', [262,130], [335,130]))
rows.push(P('alkan', 'top', 'Алкан, проход без названия', 'Alkan, unnamed passage', [262,94], [335,94], 'none'))
rows.push(P('alkan', 'germes', 'Гермес проход', 'Germes passage', [232,172], [335,172]))
for (const [i, y] of [[1,204],[2,235],[3,266]])
  rows.push(P('alkan', `x${i}`, 'Алкан, проход без названия', 'Alkan, unnamed passage', [232,y], [335,y], 'none'))
rows.push(P('alkan', 'old-sever', 'Старый север проход', 'Stary Sever passage', [232,295], [335,295]))
rows.push(P('alkan', 'beeline2', 'Билайн-2 проход', 'Beeline-2 passage', [232,321], [335,321]))

rows.push(P('azs', 'alkan-east', 'Алкан восточный проход', 'Alkan East passage', [404,47], [404,318]))
for (const [n, x, y] of [[1,434,53.8],[2,460,59.7],[3,486,65.6]])
  rows.push(P('azs', n, `АЗС север ${n}-й ряд`, `AZS Sever row ${n}`, [x,y], [x,197]))

for (const [n, a, b, c] of [
  [0,[529,222],[622,255],'map'], [1,[529,197],[631,233],'map'], [2,[535,167],[641,206],'guess'], [3,[541,136],[652,178],'guess'],
  [4,[546,105],[662,150],'guess'], [5,[551,74],[672,123],'map'], [6,[568,47],[685,99],'map'], [7,[579,28],[696,77],'map'], [8,[590,3],[705,52],'guess']])
  rows.push(P('aksuu', n, `Ак-Суу ${n}-й проход`, `Ak-Suu passage ${n}`, a, b, c))

for (const [n, x] of [[4,549],[3,567],[2,585],[1,603]])
  rows.push(P('vostok', n, `Восток ${n}-й проход`, `Vostok passage ${n}`, [x,257], [x,318]))

const south = [
  ['kerben-s',8,'Кербен 8-й ряд','Kerben row 8'], ['kerben-s',7,'Кербен 7-й проход','Kerben passage 7'], ['kerben-s',5,'Кербен 5-й ряд','Kerben row 5'],
  ['kerben-s',2,'Кербен 2-й ряд','Kerben row 2'], ['kerben-s','m1','Кербен −1-й проход','Kerben passage −1'],
  ['europe','pants','Новый брючный ряд','New Trousers row'], ['europe',3,'Европа 3-й проход','Europe passage 3'], ['europe','turkey2','Турция 2-й проход','Turkey passage 2'],
  ['europe',1,'Европа 1-й проход','Europe passage 1'], ['europe',0,'Европа 0-й ряд','Europe row 0'], ['europe','m1','Европа −1-й проход','Europe passage −1'],
]
south.forEach(([z, n, ru, en], i) => rows.push(P(z, n, ru, en, [118 + i * 20, 345], [118 + i * 20, 560])))

for (let n = -4; n <= 17; n++) {
  const y = 334 + (n + 4) * 17.4
  const x = 558 - 46 * (y - 318) / 397
  rows.push(P('muras', n < 0 ? `m${-n}` : n, `Мурас-Спорт ${ord(String(n).replace('-', '−'))}-й проход`, `Muras-Sport passage ${String(n).replace('-', '−')}`, [335,y], [x,y], n === -2 ? 'guess' : 'map'))
}
rows.push(P('muras', 'shoes', 'Мир обуви проход', 'Mir Obuvi (shoes) passage', [583,318], [540,715]))

for (let i = 0; i < 8; i++) {
  const x = 118 + i * 27, last = i === 7
  if (i < 4) rows.push(P('oberon', i + 1, 'Оберон, проход без названия', 'Oberon, unnamed passage', [x,560], [x,715], 'none'))
  else rows.push(P('china', last ? 0 : `x${i - 3}`, last ? 'Китай 0-й ряд' : 'Китай, проход без названия', last ? 'China row 0' : 'China, unnamed passage', [x,560], [x,715], last ? 'map' : 'none'))
}
for (let n = 1; n <= 7; n++) rows.push(P('a-rows', n, `А ${n}-й ряд`, `A row ${n}`, [334 + n * 19, 715], [334 + n * 19, 800], n === 2 || n === 7 ? 'map' : 'guess'))
rows.push(P('eurasia', 1, 'Евразия', 'Eurasia', [308,715], [308,930]))
for (let n = 1; n <= 5; n++) rows.push(P('junhai', n, `Джунхай ${n}-й проход`, `Junhai passage ${n}`, [332 + n * 20, 800], [332 + n * 20, 1040], n > 2 ? 'map' : 'guess'))

export const ROWS = rows
export const LINES = [...LANES, ...ROWS]
export const rowById = new Map(ROWS.map(r => [r.id, r]))
export const zoneById = new Map(ZONES.map(z => [z.id, z]))

export const ROADS = [
  { ru: 'ул. Ибраимова', en: 'Ibraimov St', pts: [[760,-30],[700,160],[650,318],[612,560],[592,720],[572,860],[560,1080]], w: 16 },
  { ru: 'ул. Жусупа Абдрахманова', en: 'Jusup Abdrakhmanov St', pts: [[40,-30],[14,60],[-10,200],[-40,345],[-60,520]], w: 13 },
]

// Откуда можно начать маршрут. Положение входов примерное.
export const STARTS = [
  { id: 'stop', ru: 'Остановка «Дордой»', en: '“Dordoi” bus stop', at: [335,790] },
  { id: 'west', ru: 'Вход с ул. Абдрахманова (Кербен)', en: 'Abdrakhmanov St entrance (Kerben)', at: [0,345] },
  { id: 'east', ru: 'Вход с ул. Ибраимова (Ак-Суу)', en: 'Ibraimov St entrance (Ak-Suu)', at: [672,123] },
  { id: 'east2', ru: 'Вход с ул. Ибраимова (Мурас-Спорт)', en: 'Ibraimov St entrance (Muras-Sport)', at: [575,715] },
  { id: 'south', ru: 'Южный вход (Джунхай)', en: 'South entrance (Junhai)', at: [335,1060] },
]

// ---------- Контейнеры: места по обе стороны каждого прохода ----------
const PITCH = 5
const distSeg = ([px, py], [ax, ay], [bx, by]) => {
  const dx = bx - ax, dy = by - ay
  const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1)))
  return Math.hypot(px - ax - t * dx, py - ay - t * dy)
}
export const SLOTS = []
export const slotById = new Map()
for (const r of ROWS) {
  const [a, b] = r.pts
  const len = Math.hypot(b[0] - a[0], b[1] - a[1])
  const ux = (b[0] - a[0]) / len, uy = (b[1] - a[1]) / len
  const depth = r.zone === 'muras' ? 5.8 : 6.6
  const off = 2.2 + depth / 2
  let n = 0
  for (let s = 6; s <= len - 6; s += PITCH) {
    for (const side of [1, -1]) {
      n++ // нечётные — с одной стороны, чётные — с другой
      const c = [a[0] + ux * s - uy * off * side, a[1] + uy * s + ux * off * side]
      const clash = LINES.some(l => l !== r && l.pts.some((p, i) => i && distSeg(c, l.pts[i - 1], p) < l.w / 2 + 3.2))
      if (clash) continue
      const slot = { id: `${r.id}/${n}`, row: r, n, c, door: [a[0] + ux * s, a[1] + uy * s], angle: Math.atan2(uy, ux), w: PITCH - 0.5, d: depth }
      SLOTS.push(slot)
      slotById.set(slot.id, slot)
    }
  }
}
