import { Link } from 'react-router-dom';
import { formatPrice } from '../data/store.js';
import { useT } from '../i18n.jsx';

export default function ProductCard({ product, shopName, shopId }) {
  const { t } = useT();
  const content = (
    <>
      {product.image ? (
        <img className="product__img" src={product.image} alt={product.title} loading="lazy" style={{ objectFit: 'cover', width: '100%' }} />
      ) : (
        <div className="product__img">{t('Фото')}</div>
      )}
      <div style={{ fontWeight: 600 }}>{product.title}</div>
      <div className="price">
        {product.priceTo ? `от ${formatPrice(product.price)}` : formatPrice(product.price)}
      </div>
      {shopName && <div className="muted">{shopName}</div>}
    </>
  );

  if (shopId) {
    return (
      <Link to={`/shop/${shopId}`} className="product" style={{ textDecoration: 'none' }}>
        {content}
      </Link>
    );
  }
  return <div className="product">{content}</div>;
}
