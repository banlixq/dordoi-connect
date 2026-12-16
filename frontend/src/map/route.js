import { LINES } from './market-data.js'

// Граф проходов: узлы в точках пересечения линий, рёбра вдоль линий.
const key = p => `${p[0].toFixed(1)},${p[1].toFixed(1)}`
const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1])

function project(p, a, b) {
  const dx = b[0] - a[0], dy = b[1] - a[1]
  const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy || 1)))
  return { t, p: lerp(a, b, t) }
}
function cross(a, b, c, d) {
  const r = [b[0] - a[0], b[1] - a[1]], s = [d[0] - c[0], d[1] - c[1]]
  const den = r[0] * s[1] - r[1] * s[0]
  if (Math.abs(den) < 1e-6) return null
  const t = ((c[0] - a[0]) * s[1] - (c[1] - a[1]) * s[0]) / den
  const u = ((c[0] - a[0]) * r[1] - (c[1] - a[1]) * r[0]) / den
  return t > -1e-3 && t < 1.001 && u > -1e-3 && u < 1.001 ? t : null
}

const segs = LINES.flatMap(line => line.pts.slice(1).map((b, i) => ({ line, a: line.pts[i], b, cuts: [0, 1] })))
for (let i = 0; i < segs.length; i++) for (let j = 0; j < segs.length; j++) {
  if (i === j) continue
  const s = segs[i], o = segs[j]
  const t = cross(s.a, s.b, o.a, o.b)
  if (t !== null) s.cuts.push(t)
  for (const end of [o.a, o.b]) { // концы, которые почти касаются линии
    const q = project(end, s.a, s.b)
    if (dist(q.p, end) < 1.5) s.cuts.push(q.t)
  }
}

function build(extra) {
  const nodes = [] // {p, edges}
  const grid = new Map()
  const node = p => {
    // склеиваем точки ближе 1.6 м
    const gx = Math.round(p[0] / 2), gy = Math.round(p[1] / 2)
    for (let x = gx - 1; x <= gx + 1; x++) for (let y = gy - 1; y <= gy + 1; y++)
      for (const n of grid.get(`${x},${y}`) ?? []) if (dist(n.p, p) < 1.6) return n
    const n = { p, edges: [] }
    nodes.push(n)
    const k = `${gx},${gy}`
    grid.has(k) ? grid.get(k).push(n) : grid.set(k, [n])
    return n
  }
  const ends = extra.map(p => {
    let best = null
    for (const s of segs) {
      const q = project(p, s.a, s.b), d = dist(q.p, p)
      if (!best || d < best.d) best = { d, s, t: q.t, p: q.p }
    }
    return best
  })
  for (const s of segs) {
    const cuts = [...s.cuts, ...ends.filter(e => e.s === s).map(e => e.t)].sort((x, y) => x - y)
    for (let i = 1; i < cuts.length; i++) {
      const a = node(lerp(s.a, s.b, cuts[i - 1])), b = node(lerp(s.a, s.b, cuts[i]))
      if (a === b) continue
      const w = dist(a.p, b.p)
      a.edges.push({ to: b, w, line: s.line })
      b.edges.push({ to: a, w, line: s.line })
    }
  }
  return { nodes, ends: ends.map(e => node(e.p)) }
}

export function findRoute(from, to) {
  const { nodes, ends: [src, dst] } = build([from, to])
  const open = new Set(nodes)
  for (const n of nodes) { n.g = Infinity; n.prev = null }
  src.g = 0
  while (open.size) {
    let cur = null
    for (const n of open) if (!cur || n.g < cur.g) cur = n
    if (cur.g === Infinity) return null
    if (cur === dst) break
    open.delete(cur)
    for (const e of cur.edges) {
      // небольшой штраф за смену прохода: маршрут с меньшим числом поворотов легче запомнить
      const turn = cur.prev && cur.prev.line !== e.line ? 6 : 0
      if (cur.g + e.w + turn < e.to.g) { e.to.g = cur.g + e.w + turn; e.to.prev = { from: cur, line: e.line, w: e.w } }
    }
  }
  const hops = []
  for (let n = dst; n.prev; n = n.prev.from) hops.unshift({ a: n.prev.from.p, b: n.p, line: n.prev.line, w: n.prev.w })
  const points = [src.p, ...hops.map(h => h.b)]
  const legs = []
  for (const h of hops) {
    const last = legs.at(-1)
    if (last && last.line === h.line) { last.len += h.w; last.out = h } else legs.push({ line: h.line, len: h.w, in: h, out: h })
  }
  legs.forEach((leg, i) => {
    if (!i) return void (leg.turn = 'start')
    const p = legs[i - 1].out, q = leg.in
    const v = [p.b[0] - p.a[0], p.b[1] - p.a[1]], w = [q.b[0] - q.a[0], q.b[1] - q.a[1]]
    const ang = Math.atan2(v[0] * w[1] - v[1] * w[0], v[0] * w[0] + v[1] * w[1])
    leg.turn = Math.abs(ang) < 0.5 ? 'straight' : ang > 0 ? 'right' : 'left' // ось Y вниз
  })
  const length = hops.reduce((s, h) => s + h.w, 0)
  return { points, legs: legs.filter((l, i) => l.len > 1 || i === 0), length, minutes: Math.max(1, Math.round(length / 65)) }
}
