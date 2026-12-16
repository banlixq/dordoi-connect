import { Search, Arrow } from './Icons.jsx';
import { useT } from '../i18n.jsx';

export default function SearchBar({ value, onChange, onSubmit, placeholder = 'Например, тёплая куртка сыну', big = false }) {
  const { t } = useT();
  return (
    <form
      className={`search ${big ? 'search--big' : ''}`}
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit?.(value);
      }}
    >
      <Search className="search__icon" />
      <input value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} />
      <button className="btn" type="submit">{t('Найти')} {big && <Arrow />}</button>
    </form>
  );
}
