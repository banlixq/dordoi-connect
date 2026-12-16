import { zones } from '../data/store.js';

// Схема рынка: зоны и точки магазинов. Координаты условные, как в прототипе.
export default function SchemaMap({ shops = [], selectedId, onSelect, onZoneSelect }) {
  return (
    <svg viewBox="0 0 680 480" className="schema" role="img" aria-label="Схема рынка Дордой">
      <rect width="680" height="480" rx="16" fill="#EEF0EB" />

      {zones.map((z) => (
        <g
          key={z.id}
          onClick={() => onZoneSelect?.(z)}
          style={{ cursor: onZoneSelect ? 'pointer' : 'default' }}
        >
          <rect x={z.x} y={z.y} width={z.w} height={z.h} rx="12" fill={z.color} stroke="#fff" strokeWidth="3" />
          <text x={z.x + 14} y={z.y + 26} className="zone-label">{z.name}</text>
        </g>
      ))}

      {shops.map((s) => {
        const on = s.id === selectedId;
        return (
          <g key={s.id} onClick={() => onSelect?.(s.id)} style={{ cursor: 'pointer' }}>
            <circle cx={s.x} cy={s.y} r={on ? 13 : 9} fill="#D9411E" stroke="#fff" strokeWidth="3" />
            <text x={s.x} y={s.y - 18} textAnchor="middle" className="pin-label">{s.name}</text>
          </g>
        );
      })}
    </svg>
  );
}
