import { Link, NavLink } from 'react-router-dom';
import { Pin } from './Icons.jsx';
import { useT, LANGS } from '../i18n.jsx';

export default function Header() {
  const { t, lang, setLang } = useT();
  return (
    <header className="header">
      <div className="container header__inner">
        <Link to="/" className="logo">
          <span className="logo__mark"><Pin stroke="#fff" /></span>
          DordoiMap
        </Link>
        <nav className="nav">
          <NavLink to="/map">{t('Карта')}</NavLink>
          <NavLink to="/catalog">{t('Каталог')}</NavLink>
          <NavLink to="/seller">{t('Продавцу')}</NavLink>
        </nav>
        <select className="chip chip--lang" value={lang} onChange={(e) => setLang(e.target.value)} aria-label="Язык / Language / Тил">
          {LANGS.map(([id, label]) => <option key={id} value={id}>{label}</option>)}
        </select>
      </div>
    </header>
  );
}
