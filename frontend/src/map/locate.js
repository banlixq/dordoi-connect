import { inDordoi } from './geo.js';

const CENTER = [42.9378, 74.6203];
const km = ([a, b], [c, d]) => {
  const r = Math.PI / 180, x = (d - b) * r * Math.cos(((a + c) / 2) * r), y = (c - a) * r;
  return 6371 * Math.hypot(x, y);
};

// Настоящее местоположение телефона: { pos, inside, km } — inside = на территории Дордоя
export function locate() {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) return reject(new Error('Браузер не умеет определять местоположение'));
    navigator.geolocation.getCurrentPosition(
      (p) => {
        const pos = [p.coords.latitude, p.coords.longitude];
        resolve({ pos, inside: inDordoi(pos), km: km(pos, CENTER) });
      },
      (e) =>
        reject(new Error(e.code === 1
          ? 'Разрешите доступ к местоположению в браузере, чтобы показать, где вы.'
          : 'Не удалось определить местоположение. Попробуйте ещё раз.')),
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 30000 }
    );
  });
}

export const notHere = (d, t = (s) => s) =>
  `${t('Вы сейчас не на Дордое — до рынка примерно')} ${d < 10 ? d.toFixed(1) : Math.round(d)} ${t('км.')}`;
