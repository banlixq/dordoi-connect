import { support } from '../data/store.js';
import { useT } from '../i18n.jsx';

// Контакты поддержки приходят с сервера (data/support.json)
export default function SupportModal({ onClose, onAskAi }) {
  const { t } = useT();
  return (
    <div className="overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="row" style={{ justifyContent: 'space-between' }}>
          <h3 style={{ margin: 0, fontSize: 22 }}>
            {t('Поддержка DordoiMap')} {support.demo && <span className="badge">{t('демо')}</span>}
          </h3>
          <button className="btn btn--ghost" onClick={onClose}>×</button>
        </div>
        <p className="muted">
          {t('Не нашли товар, контейнер указан неверно или не получается добавить магазин? Напишите или позвоните нам.')}
        </p>
        <div className="contacts">
          {support.contacts.map((c) => (
            <div className="contact" key={c.label}>
              <div className="muted">{c.label}</div>
              <b>{c.value}</b>
            </div>
          ))}
        </div>
        <div className="notice" style={{ background: '#F5F6F2', color: '#1A1F1C' }}>
          {t('Время работы:')} {support.hours}
        </div>
        <button className="btn btn--block" style={{ marginTop: 12 }} onClick={onAskAi}>
          {t('Спросить AI-ассистента')}
        </button>
      </div>
    </div>
  );
}
