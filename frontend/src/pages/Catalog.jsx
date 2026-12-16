import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import ProductCard from '../components/ProductCard.jsx';
import { categories, shops } from '../data/store.js';
import { useT } from '../i18n.jsx';

export default function Catalog() {
  const { t } = useT();
  const [params, setParams] = useSearchParams();
  const category = params.get('category') || '';
  const [gender, setGender] = useState('');
  const [sort, setSort] = useState('new');

  const all = useMemo(
    () => shops.flatMap((s) => s.products.map((p) => ({ ...p, shopName: s.name, shopId: s.id }))),
    []
  );

  const items = useMemo(() => {
    let list = all.filter(
      (p) => (!category || p.category === category) && (!gender || p.gender === gender)
    );
    if (sort === 'asc') list = [...list].sort((a, b) => a.price - b.price);
    if (sort === 'desc') list = [...list].sort((a, b) => b.price - a.price);
    return list;
  }, [all, category, gender, sort]);

  return (
    <div className="container" style={{ padding: '32px 0' }}>
      <div className="eyebrow">{t('Каталог товаров')}</div>
      <h1 className="h2" style={{ fontSize: 34, marginTop: 8 }}>{t('Каталог')}</h1>

      <div className="row" style={{ margin: '16px 0' }}>
        {[['female', 'Женское'], ['male', 'Мужское'], ['kids', 'Детское']].map(([v, label]) => (
          <button
            key={v}
            className={`chip ${gender === v ? 'is-on' : ''}`}
            onClick={() => setGender(gender === v ? '' : v)}
          >
            {t(label)}
          </button>
        ))}
        <select
          className="select"
          style={{ width: 'auto' }}
          value={category}
          onChange={(e) => setParams(e.target.value ? { category: e.target.value } : {})}
        >
          <option value="">{t('Все категории')}</option>
          {categories.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        <select
          className="select"
          style={{ width: 'auto' }}
          value={sort}
          onChange={(e) => setSort(e.target.value)}
        >
          <option value="new">{t('Сначала новые')}</option>
          <option value="asc">{t('Сначала дешевле')}</option>
          <option value="desc">{t('Сначала дороже')}</option>
        </select>
      </div>

      <div className="muted" style={{ marginBottom: 12 }}>{items.length} {t('товаров')}</div>
      <div className="product-grid">
        {items.map((p) => (
          <ProductCard
            key={`${p.shopId}-${p.id}`}
            product={p}
            shopName={p.shopName}
            shopId={p.shopId}
          />
        ))}
      </div>
    </div>
  );
}
