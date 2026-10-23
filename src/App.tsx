import React from 'react';
import { Routes, Route } from 'react-router-dom';
import { PromoBar } from './components/layout/PromoBar';
import { Header } from './components/layout/Header';
import { SectionTabs } from './components/layout/SectionTabs';
import { BottomTabBar } from './components/layout/BottomTabBar';
import { FloatingChat } from './components/layout/FloatingChat';
import { Footer } from './components/layout/Footer';

// Pages
import { Home } from './pages/Home';
import { EmissionScreener } from './pages/EmissionScreener';
import { CryptoMarketEmission } from './pages/CryptoMarketEmission';
import { CompareEmission } from './pages/CompareEmission';
import { CompareInflation } from './pages/CompareInflation';
import { BuybackScreener } from './pages/BuybackScreener';
import { CompareBuyback } from './pages/CompareBuyback';
import { MarketMakers } from './pages/MarketMakers';
import { Alerts } from './pages/Alerts';
import { Pricing } from './pages/Pricing';
import { SignIn } from './pages/SignIn';
import { Markets } from './pages/Markets';
import { TokenDetail } from './pages/TokenDetail';
import { NotFound } from './pages/NotFound';

export const App: React.FC = () => {
  return (
    <div className="app-layout">
      <PromoBar />
      <Header />
      <SectionTabs />

      <main className="main-content">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/emission/screener" element={<EmissionScreener />} />
          <Route path="/emission/crypto-market" element={<CryptoMarketEmission />} />
          <Route path="/emission/compare" element={<CompareEmission />} />
          <Route path="/emission/inflation" element={<CompareInflation />} />
          <Route path="/buyback/screener" element={<BuybackScreener />} />
          <Route path="/buyback/compare" element={<CompareBuyback />} />
          <Route path="/market-makers" element={<MarketMakers />} />
          <Route path="/alerts" element={<Alerts />} />
          <Route path="/pricing" element={<Pricing />} />
          <Route path="/auth/signin" element={<SignIn />} />
          <Route path="markets" element={<Markets />} />

          {/* Token Detail and Sub-routes */}
          <Route path="/:token" element={<TokenDetail />} />
          <Route path="/:token/tokenomics" element={<TokenDetail />} />
          <Route path="/:token/unlock-events" element={<TokenDetail />} />
          <Route path="/:token/competitor-analysis" element={<TokenDetail />} />
          <Route path="/:token/updates" element={<TokenDetail />} />

          {/* 404 catch-all */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>

      <FloatingChat />
      <BottomTabBar />
      <Footer />
    </div>
  );
};

export default App;
