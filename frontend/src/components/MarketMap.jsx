import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { ZONES, LANES, ROWS, SLOTS, STARTS, slotById } from '../map/market-data.js';
import { useT } from '../i18n.jsx';
import { toLatLng, fromLatLng, DORDOI_BOUNDS } from '../map/geo.js';

// Карта рынка: подложка OpenStreetMap, поверх наша схема — части рынка, проходы и контейнеры,
// магазины из базы, маршрут и точка «Вы здесь».
const INK = '#1B2420';
const RED = '#D9401F';
const ll = (pts) => pts.map(toLatLng);

const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

export default function MarketMap({
  shops = [],
  selectedId = null,
  onSelect,
  onOpen,
  route = null,
  start = null,
  user = null,
  onPickPoint,
  interactive = true,
  onClick,
  className = '',
}) {
  const { t } = useT();
  const box = useRef(null);
  const map = useRef(null);
  const layers = useRef({});
  const pickRef = useRef(onPickPoint);
  pickRef.current = onPickPoint;

  // Создаём карту один раз
  useEffect(() => {
    const m = L.map(box.current, {
      zoomControl: false,
      attributionControl: true,
      dragging: interactive,
      scrollWheelZoom: interactive,
      doubleClickZoom: interactive,
      touchZoom: interactive,
      boxZoom: false,
      keyboard: interactive,
      minZoom: interactive ? 11 : 15,
      maxZoom: 20,
      preferCanvas: true,
    });
    // на полной карте слева (на телефоне снизу) лежит панель — оставляем под неё место
    const wide = window.innerWidth > 900;
    m.fitBounds(DORDOI_BOUNDS, interactive
      ? (wide ? { paddingTopLeft: [430, 20], paddingBottomRight: [20, 20] } : { paddingTopLeft: [10, 10], paddingBottomRight: [10, window.innerHeight * 0.45] })
      : { padding: [10, 10] });
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 20,
      maxNativeZoom: 19,
      className: 'osm-tiles',
      attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    }).addTo(m);
    if (interactive) L.control.zoom({ position: 'topright' }).addTo(m);

    const renderer = L.canvas({ padding: 0.3 });
    // части рынка
    for (const z of ZONES) {
      L.polygon(ll(z.poly), { renderer, color: z.tint, weight: 2, fillColor: z.tint, fillOpacity: 0.75, interactive: false }).addTo(m);
    }
    // проходы
    for (const l of LANES) {
      L.polyline(ll(l.pts), { renderer, color: '#fff', weight: l.w > 6 ? 6 : 4, opacity: 0.95, interactive: false }).addTo(m);
    }
    // ряды — тонкими линиями, контейнеры — при приближении
    const rows = L.layerGroup(ROWS.map((r) => L.polyline(ll(r.pts), { renderer, color: 'rgba(27,36,32,.18)', weight: 2, interactive: false })));
    const slots = L.layerGroup();
    for (const s of SLOTS) {
      const c = Math.cos(s.angle), n = Math.sin(s.angle), w = s.w / 2, h = s.d / 2;
      const corners = [[-w, -h], [w, -h], [w, h], [-w, h]].map(([x, y]) => toLatLng([s.c[0] + x * c - y * n, s.c[1] + x * n + y * c]));
      slots.addLayer(L.polygon(corners, { renderer, color: 'rgba(27,36,32,.35)', weight: 0.6, fillColor: '#fff', fillOpacity: 0.8, interactive: false }));
    }
    // подписи частей рынка
    const MAIN = ['muras', 'kerben-n', 'europe', 'aksuu', 'junhai', 'china', 'alkan'];
    const mainLabels = L.layerGroup();
    const labels = L.layerGroup(
      ZONES.map((z) =>
        L.marker(toLatLng(z.label), {
          interactive: false,
          icon: L.divIcon({ className: 'zone-label-map', html: `<span>${z.ru}</span>`, iconSize: null }),
        })
      )
    );
    const zoomStyle = () => {
      const zoom = m.getZoom();
      if (zoom >= 18) { m.addLayer(slots); m.removeLayer(rows); } else { m.removeLayer(slots); m.addLayer(rows); }
      if (zoom >= 17 && zoom <= 18) m.addLayer(labels); else m.removeLayer(labels);
      if (zoom < 17) m.addLayer(mainLabels); else m.removeLayer(mainLabels);
    };
    ZONES.filter((z) => MAIN.includes(z.id)).forEach((z) =>
      mainLabels.addLayer(L.marker(toLatLng(z.label), { interactive: false, icon: L.divIcon({ className: 'zone-label-map', html: `<span>${z.ru}</span>`, iconSize: null }) }))
    );
    m.on('zoomend', zoomStyle);
    zoomStyle();

    // входы
    if (interactive) {
      for (const s of STARTS) {
        L.circleMarker(toLatLng(s.at), { radius: 5, color: '#fff', weight: 2, fillColor: INK, fillOpacity: 1 })
          .bindTooltip(s.ru, { direction: 'top' })
          .addTo(m);
      }
    }

    m.on('click', (e) => {
      if (pickRef.current) pickRef.current(fromLatLng([e.latlng.lat, e.latlng.lng]));
    });

    layers.current = { shops: L.layerGroup().addTo(m), route: L.layerGroup().addTo(m), user: L.layerGroup().addTo(m) };
    map.current = m;
    const ro = new ResizeObserver(() => m.invalidateSize());
    ro.observe(box.current);
    return () => { ro.disconnect(); m.remove(); };
  }, [interactive]);

  // магазины
  useEffect(() => {
    const g = layers.current.shops;
    if (!g) return;
    g.clearLayers();
    for (const shop of shops) {
      const slot = shop.slotId && slotById.get(shop.slotId);
      if (!slot) continue;
      const on = shop.id === selectedId;
      const mk = L.marker(toLatLng(slot.c), {
        icon: L.divIcon({
          className: '',
          html: on
            ? `<div class="pin pin--on"><span>${shop.container}</span></div>`
            : `<div class="pin"></div>`,
          iconSize: on ? [34, 44] : [16, 16],
          iconAnchor: on ? [17, 42] : [8, 8],
        }),
        zIndexOffset: on ? 1000 : 0,
        interactive: Boolean(onSelect),
      });
      const where = `${shop.row}, ${t('конт.')} ${shop.container}`;
      if (interactive && !on) mk.bindTooltip(`<b>${esc(shop.name)}</b><br>${esc(where)}`, { direction: 'top', offset: [0, -8] });
      if (onSelect) mk.on('click', () => onSelect(shop.id));
      g.addLayer(mk);
      // выбранный контейнер: карточка прямо на карте с кнопкой маршрута
      if (on && onOpen) {
        const box = document.createElement('div');
        box.className = 'pin-card';
        box.innerHTML = `<b>${esc(shop.name)}</b><div class="muted">${esc(where)}</div>
          <button class="btn btn--sm" data-go="route">${esc(t('Построить маршрут'))}</button>
          <button class="btn btn--ghost btn--sm" data-go="shop">${esc(t('Страница магазина'))}</button>`;
        box.addEventListener('click', (e) => {
          const go = e.target.closest('[data-go]')?.dataset.go;
          if (go) onOpen(go, shop.id);
        });
        mk.bindPopup(box, { offset: [0, -38], closeButton: false, autoPanPaddingTopLeft: [440, 20] }).openPopup();
      }
    }
  }, [shops, selectedId, onSelect, onOpen, interactive, t]);

  // приближаем к выбранному магазину
  useEffect(() => {
    const shop = shops.find((s) => s.id === selectedId);
    const slot = shop?.slotId && slotById.get(shop.slotId);
    if (slot && map.current && !route) map.current.flyTo(toLatLng(slot.c), Math.max(map.current.getZoom(), 18), { duration: 0.6 });
  }, [selectedId]); // eslint-disable-line react-hooks/exhaustive-deps

  // маршрут и точка старта
  useEffect(() => {
    const g = layers.current.route;
    if (!g) return;
    g.clearLayers();
    if (route) {
      const pts = ll(route.points);
      g.addLayer(L.polyline(pts, { color: '#fff', weight: 10, opacity: 1 }));
      g.addLayer(L.polyline(pts, { color: RED, weight: 5, opacity: 1 }));
      g.addLayer(L.circleMarker(pts[0], { radius: 8, color: INK, weight: 4, fillColor: '#fff', fillOpacity: 1 }));
      const wide = window.innerWidth > 900;
      map.current.fitBounds(L.latLngBounds(pts), wide
        ? { paddingTopLeft: [460, 60], paddingBottomRight: [60, 60], maxZoom: 19 }
        : { paddingTopLeft: [30, 30], paddingBottomRight: [30, window.innerHeight * 0.5], maxZoom: 19 });
    } else if (start) {
      g.addLayer(L.circleMarker(toLatLng(start), { radius: 8, color: INK, weight: 4, fillColor: '#fff', fillOpacity: 1 }));
    }
  }, [route, start]);

  // «Вы здесь» — красная точка по геолокации телефона
  useEffect(() => {
    const g = layers.current.user;
    if (!g) return;
    g.clearLayers();
    if (user) {
      g.addLayer(
        L.marker(user, {
          icon: L.divIcon({ className: '', html: '<div class="me"><i></i></div>', iconSize: [30, 30], iconAnchor: [15, 15] }),
          zIndexOffset: 2000,
        }).bindTooltip(t('Вы здесь'), { direction: 'top', offset: [0, -10] })
      );
      if (!route) {
        // на рынке — приближаем к точке; далеко — показываем и вас, и рынок
        const far = !L.latLngBounds(DORDOI_BOUNDS).pad(0.3).contains(user);
        if (far) map.current.flyToBounds(L.latLngBounds([user, ...DORDOI_BOUNDS]), { padding: [60, 60], paddingTopLeft: window.innerWidth > 900 ? [460, 60] : [40, 40], paddingBottomRight: window.innerWidth > 900 ? [60, 60] : [40, window.innerHeight * 0.5], duration: 0.8 });
        else map.current.flyTo(user, 18, { duration: 0.6 });
      }
    }
  }, [user]); // eslint-disable-line react-hooks/exhaustive-deps

  return <div ref={box} className={`market-map ${className}`} onClick={onClick} />;
}
