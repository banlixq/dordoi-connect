import { useState } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import Header from './components/Header.jsx';
import Assistant from './components/Assistant.jsx';
import SupportModal from './components/SupportModal.jsx';
import Home from './pages/Home.jsx';
import MapPage from './pages/Map.jsx';
import Catalog from './pages/Catalog.jsx';
import Shop from './pages/Shop.jsx';
import RoutePage from './pages/Route.jsx';
import Seller from './pages/Seller.jsx';
import { useT } from './i18n.jsx';

export default function App() {
  const { t } = useT();
  const [aiOpen, setAiOpen] = useState(false);
  const [support, setSupport] = useState(false);
  const { pathname } = useLocation();
  const fullMap = pathname === '/map' || pathname.startsWith('/route/');

  return (
    <>
      <Header />
      <main className={fullMap ? 'main--map' : ''}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/map" element={<MapPage />} />
          <Route path="/catalog" element={<Catalog />} />
          <Route path="/shop/:id" element={<Shop />} />
          <Route path="/route/:id" element={<RoutePage />} />
          <Route path="/seller" element={<Seller />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      {!fullMap && (
        <footer className="footer">
          <div className="container footer__inner">
            <span>DordoiMap</span>
            <span>{t('Бишкек, Кыргызстан')}</span>
          </div>
        </footer>
      )}

      {/* Поддержка и AI-ассистент — на всех страницах, справа внизу */}
      {!aiOpen && (
        <button className="support-fab" onClick={() => setSupport(true)}>
          <span className="support-fab__q">?</span> {t('Поддержка')}
        </button>
      )}
      <Assistant open={aiOpen} onOpen={() => setAiOpen(true)} onClose={() => setAiOpen(false)} />
      {support && (
        <SupportModal
          onClose={() => setSupport(false)}
          onAskAi={() => { setSupport(false); setAiOpen(true); }}
        />
      )}
    </>
  );
}
