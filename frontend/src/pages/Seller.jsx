import { useState } from 'react';
import SchemaMap from '../components/SchemaMap.jsx';
import { zones, formatPrice, addShop, shops } from '../data/store.js';
import { uploadPhoto } from '../lib/photo.js';
import { useT } from '../i18n.jsx';

const emptyShop = {
  shopName: 'Новый магазин',
  displayName: '',
  zone: '',
  containerNumber: '',
  phone: '',
  telegram: '',
  hours: '08:00–16:00',
  about: '',
};

const emptyProduct = { title: '', price: '', gender: 'female', season: '', images: [] };

export default function Seller() {
  const { t } = useT();
  const [form, setForm] = useState(emptyShop);
  const [created, setCreated] = useState(null);
  const [showMap, setShowMap] = useState(false);
  const [error, setError] = useState('');
  const [product, setProduct] = useState(emptyProduct);
  const [products, setProducts] = useState([]);

  const [uploading, setUploading] = useState(false);

  // выбранные фото сразу загружаются на сервер, в товар попадают их адреса
  const addPhotos = async (e) => {
    const files = [...e.target.files].slice(0, 5 - product.images.length);
    e.target.value = '';
    if (!files.length) return;
    setUploading(true);
    setError('');
    try {
      const urls = [];
      for (const f of files) urls.push(await uploadPhoto(f));
      setProduct((p) => ({ ...p, images: [...p.images, ...urls] }));
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
    }
  };

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });
  const zoneName = zones.find((z) => z.id === form.zone)?.name;

  // POST /api/shops — сервер сохраняет магазин и возвращает его с id
  const createShop = async (e) => {
    e.preventDefault();
    if (!form.shopName.trim()) return setError(t('Укажите название магазина'));
    if (!form.zone) return setError(t('Выберите место на карте'));
    setError('');
    const res = await fetch('/api/shops', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(form),
    });
    const data = await res.json();
    if (!res.ok) return setError(data.error || 'Не удалось сохранить');
    addShop(data);
    setCreated(data);
  };

  // POST /api/shops/:id/products — товар сразу виден в поиске и каталоге
  const addProduct = async (e) => {
    e.preventDefault();
    if (!product.title || !product.price) return;
    const res = await fetch(`/api/shops/${created.id}/products`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(product),
    });
    const data = await res.json();
    if (!res.ok) return setError(data.error || 'Не удалось добавить товар');
    shops.find((s) => s.id === created.id)?.products.push(data);
    setProducts([...products, data]);
    setProduct(emptyProduct);
  };

  return (
    <div className="container seller-layout">
      <section className="card">
        <div className="eyebrow">{t('Кабинет продавца')}</div>
        <h1 className="h2" style={{ fontSize: 30 }}>{t('Кабинет продавца')}</h1>
        <p className="muted">
          {t('Отметьте контейнер на карте, добавьте товары с фото и ценой. Покупатели сразу увидят их в поиске.')}
        </p>

        <form onSubmit={createShop}>
          <label className="label">{t('Магазин')}</label>
          <input className="input" value={form.shopName} onChange={set('shopName')} />

          <label className="label">{t('Название')}</label>
          <input className="input" value={form.displayName} onChange={set('displayName')} />

          <label className="label">{t('Место на карте')}</label>
          <button type="button" className="btn btn--ghost btn--block" onClick={() => setShowMap(!showMap)}>
            {zoneName ? `${t('Выбрано:')} ${zoneName}` : t('Выбрать на карте')}
          </button>
          {showMap && (
            <div className="schema-wrap" style={{ marginTop: 10 }}>
              <SchemaMap onZoneSelect={(z) => { setForm({ ...form, zone: z.id }); setShowMap(false); }} />
            </div>
          )}

          <label className="label">{t('Номер контейнера, как на рынке')}</label>
          <input className="input" value={form.containerNumber} onChange={set('containerNumber')} />

          <div className="form-grid">
            <div>
              <label className="label">{t('Телефон')}</label>
              <input className="input" value={form.phone} onChange={set('phone')} />
            </div>
            <div>
              <label className="label">Telegram</label>
              <input className="input" value={form.telegram} onChange={set('telegram')} />
            </div>
          </div>

          <label className="label">{t('Время работы')}</label>
          <input className="input" value={form.hours} onChange={set('hours')} />

          <label className="label">{t('О магазине')}</label>
          <textarea className="textarea" value={form.about} onChange={set('about')} />

          {error && <div className="error">{error}</div>}
          <button className="btn btn--block" style={{ marginTop: 16 }} type="submit">
            {t('Создать магазин')}
          </button>
        </form>
      </section>

      <section className="card">
        <h2 className="h2" style={{ fontSize: 22 }}>{t('Товары')}</h2>
        {!created ? (
          <p className="muted">{t('Сначала создайте магазин. Потом здесь можно будет добавлять товары.')}</p>
        ) : (
          <>
            <div className="notice">
              {t('Магазин')} «{created.name}» {t('сохранён и уже виден на карте и в поиске.')}
            </div>
            <form onSubmit={addProduct} style={{ marginTop: 16 }}>
              <label className="label">{t('Название товара')}</label>
              <input className="input" value={product.title} onChange={(e) => setProduct({ ...product, title: e.target.value })} />
              <div className="form-grid">
                <div>
                  <label className="label">{t('Цена, сом')}</label>
                  <input className="input" type="number" value={product.price} onChange={(e) => setProduct({ ...product, price: e.target.value })} />
                </div>
                <div>
                  <label className="label">{t('Для кого')}</label>
                  <select className="select" value={product.gender} onChange={(e) => setProduct({ ...product, gender: e.target.value })}>
                    <option value="female">{t('Женское')}</option>
                    <option value="male">{t('Мужское')}</option>
                    <option value="kids">{t('Детское')}</option>
                  </select>
                </div>
              </div>
              <label className="label">{t('Фото товара (до 5)')}</label>
              <div className="photos">
                {product.images.map((src) => (
                  <div key={src} className="photos__item">
                    <img src={src} alt="" />
                    <button type="button" onClick={() => setProduct({ ...product, images: product.images.filter((x) => x !== src) })}>×</button>
                  </div>
                ))}
                {product.images.length < 5 && (
                  <label className="photos__add">
                    <input type="file" accept="image/*" multiple onChange={addPhotos} hidden />
                    {uploading ? t('Загружаю…') : t('+ Добавить фото')}
                  </label>
                )}
              </div>
              {error && <div className="error">{error}</div>}
              <button className="btn btn--ghost btn--block" style={{ marginTop: 12 }} type="submit" disabled={uploading}>
                {t('Добавить товар')}
              </button>
            </form>
            <div style={{ marginTop: 16 }}>
              {products.map((p) => (
                <div key={p.id} className="row" style={{ justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid var(--line)' }}>
                  <span className="row" style={{ gap: 10 }}>
                    {p.image && <img src={p.image} alt="" style={{ width: 44, height: 44, objectFit: 'cover', borderRadius: 8 }} />}
                    {p.title}
                  </span>
                  <span className="price">{formatPrice(p.price)}</span>
                </div>
              ))}
            </div>
          </>
        )}
      </section>
    </div>
  );
}
