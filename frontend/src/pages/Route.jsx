import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import MarketMap from '../components/MarketMap.jsx';
import { shops } from '../data/store.js';
import { STARTS, slotById } from '../map/market-data.js';
import { findRoute } from '../map/route.js';
import { fromLatLng } from '../map/geo.js';
import { locate, notHere } from '../map/locate.js';
import { useT } from '../i18n.jsx';

const TURN = { start: 'Идите:', straight: 'Прямо:', left: 'Налево:', right: 'Направо:' };
const ARROW = { start: '↑', straight: '↑', left: '↰', right: '↱' };

export default function RoutePage() {
  const { t } = useT();
  const { id } = useParams();
  const shop = shops.find((s) => s.id === Number(id));
  const slot = shop?.slotId && slotById.get(shop.slotId);

  const [from, setFrom] = useState('stop'); // id входа, 'me' или 'pick'
  const [picked, setPicked] = useState(null);
  const [user, setUser] = useState(null);
  const [note, setNote] = useState('');

  useEffect(() => {
    if (from !== 'me') return;
    setNote(t('Определяю, где вы…'));
    locate()
      .then((me) => {
        setUser(me.inside ? me.pos : null);
        setNote(me.inside ? '' : `${notHere(me.km, t)} ${t('Выберите вход или точку на карте.')}`);
      })
      .catch((e) => { setUser(null); setNote(t(e.message)); });
  }, [from]);

  const startPoint =
    from === 'me' ? (user ? fromLatLng(user) : null)
    : from === 'pick' ? picked
    : STARTS.find((s) => s.id === from)?.at;

  const route = useMemo(
    () => (slot && startPoint ? findRoute(startPoint, slot.door) : null),
    [slot, startPoint?.[0], startPoint?.[1]] // eslint-disable-line react-hooks/exhaustive-deps
  );

  if (!shop) {
    return (
      <div className="container" style={{ padding: '48px 0' }}>
        <h1 className="h2">{t('Магазин не найден')}</h1>
        <Link to="/map" className="btn">{t('На карту')}</Link>
      </div>
    );
  }

  return (
    <div className="map-page">
      <MarketMap
        shops={[shop]}
        selectedId={shop.id}
        route={route}
        start={startPoint}
        user={from === 'me' ? user : null}
        onPickPoint={from === 'pick' ? setPicked : undefined}
      />
      {note && <div className="map-note" onClick={() => setNote("")}>{note}</div>}

      <aside className="map-panel">
        <Link to={`/shop/${shop.id}`} className="muted">{t('← Назад')}</Link>
        <h1 className="h2" style={{ margin: '8px 0 2px' }}>{t('Маршрут')}</h1>
        <div className="muted">{t('до')} «{shop.name}», {shop.row}, {t('конт.')} {shop.container}</div>

        <label className="label">{t('Откуда')}</label>
        <select className="select" value={from} onChange={(e) => { setFrom(e.target.value); setNote(''); }}>
          <option value="me">📍 {t('Моё местоположение')}</option>
          {STARTS.map((s) => <option key={s.id} value={s.id}>{t(s.ru)}</option>)}
          <option value="pick">{t('Точка на карте')}</option>
        </select>
        {from === 'pick' && !picked && <div className="notice" style={{ marginTop: 10 }}>{t('Нажмите на карте, откуда вы идёте.')}</div>}

        {!slot && <div className="notice" style={{ marginTop: 12 }}>{t('Ряда этого магазина пока нет на схеме, маршрут построить нельзя.')}</div>}

        {route && (
          <>
            <div className="row" style={{ margin: '18px 0 6px', alignItems: 'baseline', gap: 8 }}>
              <b style={{ fontSize: 30 }}>≈ {route.minutes}</b><span className="muted">{t('мин')}</span>
              <b style={{ fontSize: 30, marginLeft: 12 }}>≈ {Math.round(route.length / 10) * 10}</b><span className="muted">{t('м')}</span>
            </div>
            {route.legs.map((leg, i) => (
              <div className="route-step" key={i}>
                <span className="arrow">{ARROW[leg.turn]}</span>
                <div>
                  <div>{t(TURN[leg.turn])} <b>{leg.line.ru}</b></div>
                  <div className="muted">≈ {Math.max(5, Math.round(leg.len / 5) * 5)} {t('м')}</div>
                </div>
              </div>
            ))}
            <div className="route-step">
              <span className="arrow arrow--end">●</span>
              <div><b>{shop.name}</b><div className="muted">{t('конт.')} {shop.container}</div></div>
            </div>
            <div className="muted" style={{ fontSize: 12, marginTop: 10 }}>
              {t('Схема и номера мест пока примерные: мы сверяем их на рынке.')}
            </div>
          </>
        )}
        <a className="map-credit" href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">{t('Карта')}: © OpenStreetMap</a>
      </aside>
    </div>
  );
}
