import { Link, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import SearchBar from '../components/SearchBar.jsx';
import MarketMap from '../components/MarketMap.jsx';
import { Pin, Arrow, CategoryIcon } from '../components/Icons.jsx';
import { categories, shops } from '../data/store.js';
import { useT } from '../i18n.jsx';

export default function Home() {
  const { t } = useT();
  const [q, setQ] = useState('');
  const navigate = useNavigate();
  const go = (query) => navigate(`/map?q=${encodeURIComponent(query)}`);

  return (
    <div className="home">
      <section className="container hero">
        <div>
          <div className="eyebrow eyebrow--pin"><Pin width="14" height="14" /> {t('Бишкек / Рынок Дордой')}</div>
          <h1 className="h1">{t('Найдите любой контейнер на Дордое')}</h1>
          <p className="lead">{t('Поиск товара, магазина и маршрут до него за пару секунд')}</p>
          <SearchBar value={q} onChange={setQ} onSubmit={go} placeholder={t('Например, пальто до 4000')} big />
          <div className="row" style={{ marginTop: 14 }}>
            <span className="muted">{t('Например:')}</span>
            {['Пальто', 'Мужская одежда', 'Брюки'].map((w) => (
              <button key={w} className="chip chip--sm" onClick={() => go(t(w))}>{t(w)}</button>
            ))}
          </div>
        </div>

        {/* Мини-версия настоящей карты. Нажатие открывает полную карту */}
        <div className="hero-map" onClick={() => navigate('/map')} role="link" tabIndex={0} onKeyDown={(e) => e.key === 'Enter' && navigate('/map')}>
          <MarketMap shops={shops} interactive={false} />
          <span className="hero-map__tag"><i /> {t('Схема рынка')}</span>
          <span className="hero-map__open">{t('Открыть карту')} <Arrow width="14" height="14" /></span>
        </div>
      </section>

      <section className="container section">
        <div className="section__head">
          <h2 className="h2">{t('Категории')}</h2>
          <Link to="/catalog" className="link-arrow">{t('Весь каталог')} <Arrow width="16" height="16" /></Link>
        </div>
        <div className="grid-cats">
          {categories.map((c) => (
            <Link key={c} to={`/catalog?category=${encodeURIComponent(c)}`} className="cat">
              <span className="cat__icon"><CategoryIcon name={c} /></span>
              {t(c)}
            </Link>
          ))}
        </div>
      </section>

      <section className="container section" style={{ paddingTop: 0 }}>
        <h2 className="h2">{t('Как это работает')}</h2>
        <div className="steps">
          {[
            ['Найдите товар', 'Введите название или выберите категорию'],
            ['Выберите контейнер', 'Посмотрите, где находится магазин'],
            ['Идите по маршруту', 'Следуйте по схеме от входа'],
          ].map(([title, desc], i) => (
            <div className="step" key={title}>
              <span className="step__n">{String(i + 1).padStart(2, '0')}</span>
              <div>
                <div style={{ fontWeight: 700 }}>{t(title)}</div>
                <div className="muted">{t(desc)}</div>
              </div>
              {i < 2 && <Arrow className="step__arrow" />}
            </div>
          ))}
        </div>

        <div className="cta">
          <div>
            <div className="eyebrow">{t('Для продавцов')}</div>
            <div className="cta__title">{t('Добавьте свой магазин на карту')}</div>
          </div>
          <Link to="/seller" className="btn">{t('Добавить магазин ↗')}</Link>
        </div>
      </section>
    </div>
  );
}
