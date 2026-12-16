import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App.jsx';
import { LangProvider } from './i18n.jsx';
import { loadData } from './data/store.js';
import './styles.css';

const root = ReactDOM.createRoot(document.getElementById('root'));

// Сначала берём магазины и зоны с сервера, потом показываем сайт
loadData()
  .then(() =>
    root.render(
      <React.StrictMode>
        <BrowserRouter>
          <LangProvider><App /></LangProvider>
        </BrowserRouter>
      </React.StrictMode>
    )
  )
  .catch(() => {
    document.getElementById('root').innerHTML =
      '<p style="padding:40px;font-family:sans-serif">Сервер просыпается, обновите страницу через минуту.</p>';
  });
