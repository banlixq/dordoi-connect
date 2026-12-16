// Простые линейные иконки в стиле макета
const P = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round', strokeLinejoin: 'round' };

export const Pin = (p) => (
  <svg viewBox="0 0 24 24" width="18" height="18" {...p}><path {...P} d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z" /><circle {...P} cx="12" cy="9.5" r="2.5" /></svg>
);
export const Search = (p) => (
  <svg viewBox="0 0 24 24" width="20" height="20" {...p}><circle {...P} cx="11" cy="11" r="6.5" /><path {...P} d="m16 16 4 4" /></svg>
);
export const Arrow = (p) => (
  <svg viewBox="0 0 24 24" width="18" height="18" {...p}><path {...P} d="M5 12h14M13 6l6 6-6 6" /></svg>
);

const ICONS = {
  'Верхняя одежда': 'M8 4 4 7v13h5V11m7-7 4 3v13h-5V11M8 4h8l-1 3-3 2-3-2-1-3zM9 11h6v9H9z',
  'Женская одежда': 'M9 3h6l-1 4 4 13H6l4-13-1-4zM10 7h4',
  'Мужская одежда': 'M8 4 4 6v5h3v9h10v-9h3V6l-4-2-4 3-4-3z',
  'Джинсы и брюки': 'M7 3h10l1 18h-4l-2-11-2 11H6L7 3zM7 7h10',
  'Домашняя одежда': 'M4 20V9l8-5 8 5v11H4zm6 0v-6h4v6',
  Одежда: 'M8 4 4 7l2 3 2-1v11h8V9l2 1 2-3-4-3-2 2h-4L8 4z',
};
export const CategoryIcon = ({ name }) => (
  <svg viewBox="0 0 24 24" width="22" height="22"><path {...P} d={ICONS[name] || ICONS['Одежда']} /></svg>
);
