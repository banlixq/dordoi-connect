import { Link, useParams } from 'react-router-dom';
import ProductCard from '../components/ProductCard.jsx';
import { shops } from '../data/store.js';
import { useT } from '../i18n.jsx';

const photosOf = (shop) => [...(shop.photos || []), ...shop.products.flatMap((p) => p.images || [])];

export default function Shop() {
  const { t } = useT();
  const { id } = useParams();
  const shop = shops.find((s) => s.id === Number(id));

  if (!shop) {
    return (
      <div className="container" style={{ padding: '48px 0' }}>
        <h1 className="h2">{t('Магазин не найден')}</h1>
        <Link to="/map" className="btn">{t('На карту')}</Link>
      </div>
    );
  }

  return (
    <div className="container shop-layout">
      <div>
        <div className="eyebrow">{shop.zoneName}</div>
        <h1 className="h2" style={{ fontSize: 34 }}>
          {shop.name} {shop.demo && <span className="badge">{t('демо')}</span>}
        </h1>
        <p className="muted">{shop.description}</p>
        {photosOf(shop).length > 0 && (
          <div className="row" style={{ gap: 8, marginTop: 12, overflowX: 'auto', flexWrap: 'nowrap' }}>
            {photosOf(shop).map((src) => (
              <img key={src} src={src} alt={shop.name} loading="lazy" style={{ height: 160, borderRadius: 12 }} />
            ))}
          </div>
        )}
        <div className="product-grid" style={{ marginTop: 20 }}>
          {shop.products.map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
      </div>

      <aside className="card info">
        <h3 style={{ marginTop: 0 }}>{t('Информация')}</h3>
        <dl>
          <dt>{t('Где находится')}</dt>
          <dd>{shop.zoneName}, {t('место')} {shop.container}</dd>
          <dt>{t('Ряд')}</dt>
          <dd>{shop.row}</dd>
          <dt>{t('Время работы')}</dt>
          <dd>{shop.hours}</dd>
          {shop.priceRange && (
            <>
              <dt>{t('Цены')}</dt>
              <dd>{shop.priceRange} {t('сом')}{shop.estimatedPrice ? ' (примерно)' : ''}</dd>
            </>
          )}
          <dt>{t('Контакты')}</dt>
          <dd>
            {shop.phone
              ? shop.phone.split(',').map((p) => (
                  <div key={p}><a href={`tel:${p.trim()}`}>{p.trim()}</a></div>
                ))
              : shop.telegram || t('Продавец пока не указал')}
          </dd>
        </dl>
        <div style={{ display: 'grid', gap: 8, marginTop: 20 }}>
          <Link className="btn" to={`/route/${shop.id}`}>{t('Построить маршрут')}</Link>
          <Link className="btn btn--ghost" to={`/map?shop=${shop.id}`}>{t('Показать на карте')}</Link>
        </div>
      </aside>
    </div>
  );
}
