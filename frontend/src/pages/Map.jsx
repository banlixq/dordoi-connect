import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import SearchBar from '../components/SearchBar.jsx';
import MarketMap from '../components/MarketMap.jsx';
import { searchShops, minPrice } from '../lib/search.js';
import { zones, formatPrice } from '../data/store.js';
import { locate, notHere } from '../map/locate.js';
import { useT } from '../i18n.jsx';

export default function MapPage() {
  const { t } = useT();
  const [params] = useSearchParams();
  const [q, setQ] = useState(params.get('q') || '');
  const [submitted, setSubmitted] = useState(params.get('q') || '');
  const [gender, setGender] = useState('');
  const [zone, setZone] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [selectedId, setSelectedId] = useState(params.get('shop') ? Number(params.get('shop')) : null);
  const [user, setUser] = useState(null);
  const [note, setNote] = useState('');
  const navigate = useNavigate();

  // выбрали контейнер на карте — показываем его карточку и в списке
  useEffect(() => {
    // на телефоне список идёт под картой — не уводим страницу от карты
    if (selectedId && window.innerWidth > 900) document.getElementById(`shop-${selectedId}`)?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }, [selectedId]);

  const results = useMemo(
    () => searchShops({ q: submitted, gender, zone, maxPrice }),
    [submitted, gender, zone, maxPrice]
  );
  const total = results.reduce((n, s) => n + s.products.length, 0);

  const whereAmI = async () => {
    setNote(t('Определяю, где вы…'));
    try {
      const me = await locate();
      setUser(me.pos);
      setNote(me.inside ? '' : notHere(me.km, t));
    } catch (e) {
      setUser(null);
      setNote(t(e.message));
    }
  };

  return (
    <div className="map-page">
      <MarketMap shops={results} selectedId={selectedId} onSelect={setSelectedId} user={user}
        onOpen={(go, id) => navigate(go === 'route' ? `/route/${id}` : `/shop/${id}`)} />

      <button className="map-locate" onClick={whereAmI} title={t('Моё местоположение')}>
        <span className="map-locate__dot" /> {t('Где я?')}
      </button>
      {note && <div className="map-note" onClick={() => setNote("")}>{note}</div>}

      <aside className="map-panel">
        <div className="eyebrow eyebrow--pin">{t('Бишкек / Рынок Дордой')}</div>
        <h1 className="h2" style={{ margin: '6px 0 12px' }}>{t('Карта рынка')}</h1>

        <SearchBar value={q} onChange={setQ} onSubmit={setSubmitted} placeholder={t('Например, пальто до 4000')} />

        <div className="row" style={{ marginTop: 12 }}>
          {[['female', 'Женское'], ['male', 'Мужское'], ['kids', 'Детское']].map(([v, label]) => (
            <button key={v} className={`chip ${gender === v ? 'is-on' : ''}`} onClick={() => setGender(gender === v ? '' : v)}>
              {t(label)}
            </button>
          ))}
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginTop: 10 }}>
          <select className="select" value={zone} onChange={(e) => setZone(e.target.value)}>
            <option value="">{t('Весь рынок')}</option>
            {zones.map((z) => <option key={z.id} value={z.id}>{z.name}</option>)}
          </select>
          <select className="select" value={maxPrice} onChange={(e) => setMaxPrice(e.target.value)}>
            <option value="">{t('Любая цена')}</option>
            <option value="1000">{t('до 1 000 сом')}</option>
            <option value="3000">{t('до 3 000 сом')}</option>
            <option value="5000">{t('до 5 000 сом')}</option>
          </select>
        </div>

        <div className="muted" style={{ margin: '14px 0 8px' }}>
          {total
            ? `${results.length} ${t('магазинов. Выберите магазин, чтобы увидеть его на карте и построить маршрут.')}`
            : t('Ничего не найдено. Попробуйте другой запрос или уберите фильтры.')}
        </div>

        <div className="map-panel__list">
          {results.map((s) => (
            <div key={s.id} id={`shop-${s.id}`} className={`result ${selectedId === s.id ? 'is-selected' : ''}`} onClick={() => setSelectedId(s.id)}>
              <div className="result__head">
                <b>{s.name}</b>
                <span className="price">{t('от')} {formatPrice(minPrice(s))}</span>
              </div>
              <div className="muted">{s.row}, {t('конт.')} {s.container}</div>
              {!s.slotId && <div className="muted" style={{ fontSize: 12 }}>{t('Этого ряда пока нет на схеме')}</div>}
              {selectedId === s.id && (
                <div className="row" style={{ marginTop: 10 }}>
                  <Link className="btn btn--sm" to={`/route/${s.id}`} onClick={(e) => e.stopPropagation()}>{t('Построить маршрут')}</Link>
                  <Link className="btn btn--ghost btn--sm" to={`/shop/${s.id}`} onClick={(e) => e.stopPropagation()}>{t('Страница магазина')}</Link>
                </div>
              )}
            </div>
          ))}
        </div>
        <a className="map-credit" href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">{t('Карта')}: © OpenStreetMap</a>
      </aside>
    </div>
  );
}
