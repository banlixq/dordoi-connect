import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { shops, formatPrice } from '../data/store.js';
import { useT } from '../i18n.jsx';

// AI-ассистент: плавающая кнопка и окно чата. Вопрос уходит на POST /api/assistant,
// сервер отвечает текстом и списком подходящих магазинов.
export default function Assistant({ open, onOpen, onClose }) {
  const { t, lang } = useT();
  const [messages, setMessages] = useState([
    { role: 'assistant', content: 'Здравствуйте! Напишите, что ищете, например «тёплое пальто до 4000» или «мужской костюм».' },
  ]);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const listRef = useRef(null);

  useEffect(() => {
    listRef.current?.scrollTo(0, listRef.current.scrollHeight);
  }, [messages, open]);

  const send = async (e) => {
    e.preventDefault();
    const q = text.trim();
    if (!q || busy) return;
    const next = [...messages, { role: 'user', content: q }];
    setMessages(next);
    setText('');
    setBusy(true);
    try {
      const res = await fetch('/api/assistant', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ lang, messages: next.slice(1).map(({ role, content }) => ({ role, content })) }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setMessages([...next, { role: 'assistant', content: data.reply, shopIds: data.shopIds }]);
    } catch {
      setMessages([...next, { role: 'assistant', content: 'Не получилось ответить. Попробуйте ещё раз через минуту.' }]);
    } finally {
      setBusy(false);
    }
  };

  if (!open) {
    return (
      <button className="btn assistant-fab" onClick={onOpen}>
        ✦ {t('AI-ассистент')}
      </button>
    );
  }

  return (
    <div className="assistant">
      <div className="row" style={{ justifyContent: 'space-between' }}>
        <b>{t('AI-ассистент')}</b>
        <button className="btn btn--ghost" onClick={onClose}>×</button>
      </div>
      <div className="assistant__list" ref={listRef}>
        {messages.map((m, i) => (
          <div key={i} className={`bubble ${m.role === 'user' ? 'bubble--me' : ''}`}>
            {m.role === "assistant" ? t(m.content) : m.content}
            {m.shopIds?.map((id) => {
              const s = shops.find((x) => x.id === id);
              if (!s) return null;
              return (
                <div key={id} className="assistant__shop">
                  <b>{s.name}</b>
                  <div className="muted">{s.row}, {t('конт.')} {s.container}</div>
                  <div className="muted">{t('от')} {formatPrice(Math.min(...s.products.map((p) => p.price)))}</div>
                  <div className="row" style={{ marginTop: 6, gap: 6 }}>
                    <Link className="btn" style={{ padding: '6px 10px', fontSize: 13 }} to={`/route/${s.id}`}>{t('Маршрут')}</Link>
                    <Link className="btn btn--ghost" style={{ padding: '6px 10px', fontSize: 13 }} to={`/shop/${s.id}`}>{t('Магазин')}</Link>
                  </div>
                </div>
              );
            })}
          </div>
        ))}
        {busy && <div className="bubble muted">{t('Ищу…')}</div>}
      </div>
      <form className="search" onSubmit={send}>
        <input value={text} onChange={(e) => setText(e.target.value)} placeholder={t('Что ищете?')} />
        <button className="btn" type="submit" disabled={busy}>→</button>
      </form>
    </div>
  );
}
