import React, { useState, useEffect, useMemo, lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { StockQuote, MarketIndex } from './types/stock';
import { PortfolioHolding } from './types/portfolio';
import { marketEngine, getIndianMarketStatus, MarketStatusInfo } from './services/marketEngine';
import { StorageService } from './services/storageService';
import { AuthProvider } from './context/AuthContext';
import { ProtectedRoute } from './components/auth/ProtectedRoute';
import { Header, ActiveTab } from './components/common/Header';
import { MarketTicker } from './components/common/MarketTicker';
import { StockSearchModal } from './components/common/StockSearchModal';
import { 
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import TerminalApp from './terminal/TerminalApp';

// Code-split: heavy tabs, auth pages, and the intro load on demand.
const LoginPage = lazy(() => import('./pages/LoginPage').then(m => ({ default: m.LoginPage })));
const SignupPage = lazy(() => import('./pages/SignupPage').then(m => ({ default: m.SignupPage })));
const ForgotPasswordPage = lazy(() => import('./pages/ForgotPasswordPage').then(m => ({ default: m.ForgotPasswordPage })));
const IntroAnimation = lazy(() => import('./components/intro/IntroAnimation').then(m => ({ default: m.IntroAnimation })));
const VoiceTerminalAssistant = lazy(() => import('./components/voice/VoiceTerminalAssistant').then(m => ({ default: m.VoiceTerminalAssistant })));
const TradingChart = lazy(() => import('./components/chart/TradingChart').then(m => ({ default: m.TradingChart })));
const RatiosCard = lazy(() => import('./components/fundamentals/RatiosCard').then(m => ({ default: m.RatiosCard })));
const FinancialsView = lazy(() => import('./components/fundamentals/FinancialsView').then(m => ({ default: m.FinancialsView })));
const PeerComparison = lazy(() => import('./components/fundamentals/PeerComparison').then(m => ({ default: m.PeerComparison })));
const ShareholdingChart = lazy(() => import('./components/fundamentals/ShareholdingChart').then(m => ({ default: m.ShareholdingChart })));
const DealsAndFilings = lazy(() => import('./components/fundamentals/DealsAndFilings').then(m => ({ default: m.DealsAndFilings })));
const OptionChainView = lazy(() => import('./components/options/OptionChainView').then(m => ({ default: m.OptionChainView })));
const StockScreener = lazy(() => import('./components/screener/StockScreener').then(m => ({ default: m.StockScreener })));
const PortfolioManager = lazy(() => import('./components/portfolio/PortfolioManager').then(m => ({ default: m.PortfolioManager })));
const HealthReportCard = lazy(() => import('./components/ai/HealthReportCard').then(m => ({ default: m.HealthReportCard })));
const PatternScanner = lazy(() => import('./components/ai/PatternScanner').then(m => ({ default: m.PatternScanner })));
const AiAssistant = lazy(() => import('./components/ai/AiAssistant').then(m => ({ default: m.AiAssistant })));
const SectorHeatmap = lazy(() => import('./components/market/SectorHeatmap').then(m => ({ default: m.SectorHeatmap })));
const GlobalMarkets = lazy(() => import('./components/market/GlobalMarkets').then(m => ({ default: m.GlobalMarkets })));
const NewsAndEvents = lazy(() => import('./components/market/NewsAndEvents').then(m => ({ default: m.NewsAndEvents })));
const EmbeddedView = lazy(() => import('./terminal/EmbeddedView'));

const PanelFallback: React.FC = () => (
  <div className="flex items-center justify-center py-16 text-xs text-slate-500 animate-pulse">Loading…</div>
);

export const TerminalDashboard: React.FC = () => {
  const [stocks, setStocks] = useState<StockQuote[]>(marketEngine.getStocks());
  const [indices, setIndices] = useState<MarketIndex[]>(marketEngine.getIndices());
  const [activeStockSymbol, setActiveStockSymbol] = useState<string>('RELIANCE');
  const [activeTab, setActiveTab] = useState<ActiveTab>('chart');
  const [isSearchOpen, setIsSearchOpen] = useState<boolean>(false);
  const [isVoiceOpen, setIsVoiceOpen] = useState<boolean>(false);
  const [isWatchlistCollapsed, setIsWatchlistCollapsed] = useState<boolean>(false);
  const [watchlistFilter, setWatchlistFilter] = useState<'ALL' | 'NIFTY50' | 'FNO' | 'GAINERS' | 'LOSERS'>('ALL');
  const [marketStatus, setMarketStatus] = useState<MarketStatusInfo>(getIndianMarketStatus());
  const [isSimulating, setIsSimulating] = useState<boolean>(marketEngine.isSimulationActive());
  const [isSyncing, setIsSyncing] = useState<boolean>(false);

  // Portfolio state
  const [holdings, setHoldings] = useState<PortfolioHolding[]>(StorageService.getHoldings());

  // Subscribe to real-time market ticks & status
  useEffect(() => {
    const unsubStock = marketEngine.subscribeStockTicks(updatedStock => {
      setStocks(prev => prev.map(s => s.symbol === updatedStock.symbol ? updatedStock : s));
    });

    const unsubIndex = marketEngine.subscribeIndexTicks(updatedIndex => {
      setIndices(prev => prev.map(idx => idx.symbol === updatedIndex.symbol ? updatedIndex : idx));
    });

    const unsubStatus = marketEngine.subscribeStatus((status, simActive) => {
      setMarketStatus(status);
      setIsSimulating(simActive);
    });

    const clockTimer = setInterval(() => {
      setMarketStatus(getIndianMarketStatus());
    }, 5000);

    return () => {
      unsubStock();
      unsubIndex();
      unsubStatus();
      clearInterval(clockTimer);
    };
  }, []);

  // Keyboard shortcut Ctrl+K for search, Ctrl+M for voice command
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsSearchOpen(prev => !prev);
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'm') {
        e.preventDefault();
        setIsVoiceOpen(prev => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Quotes Map
  const quotesMap = useMemo(() => {
    const map = new Map<string, StockQuote>();
    stocks.forEach(s => map.set(s.symbol, s));
    return map;
  }, [stocks]);

  const activeStock = quotesMap.get(activeStockSymbol) || stocks[0];

  // Watchlist filtering
  const filteredWatchlist = useMemo(() => {
    if (watchlistFilter === 'NIFTY50') return stocks.filter(s => s.isNifty50);
    if (watchlistFilter === 'FNO') return stocks.filter(s => s.isFno);
    if (watchlistFilter === 'GAINERS') return [...stocks].sort((a, b) => b.changePercent - a.changePercent).slice(0, 10);
    if (watchlistFilter === 'LOSERS') return [...stocks].sort((a, b) => a.changePercent - b.changePercent).slice(0, 10);
    return stocks;
  }, [stocks, watchlistFilter]);

  const handleSelectStock = (stock: StockQuote) => {
    setActiveStockSymbol(stock.symbol);
    marketEngine.setActiveStock(stock.symbol);
  };

  const handleSelectPeer = (symbol: string) => {
    setActiveStockSymbol(symbol);
    marketEngine.setActiveStock(symbol);
  };

  const handleSyncRealPrices = async () => {
    setIsSyncing(true);
    try {
      await marketEngine.syncStockQuote(activeStockSymbol);
      await marketEngine.syncIndices();
      const topSymbols = filteredWatchlist.slice(0, 10).map(s => s.symbol);
      await marketEngine.syncWatchlistBatch(topSymbols);
    } catch (e) {
      console.warn('Real price sync notice:', e);
    } finally {
      setIsSyncing(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0B0E14] text-slate-100 flex flex-col font-sans selection:bg-sky-500 selection:text-slate-900">
      {/* 1. Global Live Indices Ribbon */}
      <MarketTicker
        indices={indices}
        onSelectIndex={() => {}}
        marketStatus={marketStatus}
        isSimulating={isSimulating}
      />

      {/* 2. Main Terminal Header & Tabs */}
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        activeStock={activeStock}
        onOpenSearch={() => setIsSearchOpen(true)}
        marketStatus={marketStatus}
        isSimulating={isSimulating}
        onToggleSimulation={enabled => marketEngine.setSimulationMode(enabled)}
        onSyncRealPrices={handleSyncRealPrices}
        isSyncing={isSyncing}
        onOpenVoice={() => setIsVoiceOpen(true)}
      />

      {/* 3. Terminal Body: Watchlist Sidebar + Main Workspace */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Watchlist Sidebar */}
        <aside
          className={`bg-[#0D111A] border-r border-[#1E293B] flex flex-col transition-all duration-300 ${
            isWatchlistCollapsed ? 'w-12' : 'w-72 sm:w-80'
          } shrink-0 hidden md:flex`}
        >
          {/* Watchlist Header & Collapse Toggle */}
          <div className="p-3 border-b border-[#1E293B] flex items-center justify-between">
            {!isWatchlistCollapsed && (
              <div className="flex items-center gap-2">
                <span className="font-bold text-slate-200 text-xs tracking-wider uppercase">
                  NSE Market Watch
                </span>
                <span className="text-[10px] px-1.5 py-0.2 rounded bg-[#1A2234] text-slate-400 font-mono">
                  {filteredWatchlist.length}
                </span>
              </div>
            )}

            <button
              onClick={() => setIsWatchlistCollapsed(prev => !prev)}
              className="p-1 rounded text-slate-400 hover:text-slate-100 hover:bg-[#1E293B] transition ml-auto"
              title={isWatchlistCollapsed ? 'Expand Watchlist' : 'Collapse Watchlist'}
            >
              {isWatchlistCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
            </button>
          </div>

          {!isWatchlistCollapsed && (
            <>
              {/* Filter Pills */}
              <div className="p-2 bg-[#0B0E14] border-b border-[#1E293B] flex items-center gap-1 overflow-x-auto text-[11px]">
                {(['ALL', 'NIFTY50', 'FNO', 'GAINERS', 'LOSERS'] as const).map(f => (
                  <button
                    key={f}
                    onClick={() => setWatchlistFilter(f)}
                    className={`px-2 py-0.5 rounded font-semibold transition whitespace-nowrap ${
                      watchlistFilter === f
                        ? 'bg-sky-500 text-slate-950 shadow-xs'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {f}
                  </button>
                ))}
              </div>

              {/* Watchlist Items */}
              <div className="overflow-y-auto divide-y divide-[#1E293B]/40 flex-1">
                {filteredWatchlist.map(stock => {
                  const isSelected = stock.symbol === activeStockSymbol;
                  const isUp = stock.change >= 0;

                  return (
                    <div
                      key={stock.symbol}
                      onClick={() => handleSelectStock(stock)}
                      className={`p-2.5 px-3 cursor-pointer flex items-center justify-between transition ${
                        isSelected
                          ? 'bg-[#1A2234] border-l-4 border-sky-400'
                          : 'hover:bg-[#121824]'
                      } ${stock.tickDirection === 'up' ? 'flash-up' : stock.tickDirection === 'down' ? 'flash-down' : ''}`}
                    >
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span className={`font-bold text-xs ${isSelected ? 'text-sky-300' : 'text-slate-200'}`}>
                            {stock.symbol}
                          </span>
                          <span className="text-[10px] text-slate-500 font-mono">
                            {stock.exchange}
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-400 truncate max-w-[130px]">
                          {stock.name}
                        </div>
                      </div>

                      <div className="text-right font-mono">
                        <div className="font-bold text-xs text-slate-100">
                          ₹{stock.ltp.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                        </div>
                        <div className={`text-[11px] font-semibold flex items-center justify-end ${isUp ? 'text-emerald-400' : 'text-red-400'}`}>
                          {isUp ? '+' : ''}{stock.changePercent.toFixed(2)}%
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </aside>

        {/* Center Workspace (Tabs Content) */}
        <main className="flex-1 overflow-y-auto p-4 md:p-5 space-y-4 max-w-[1800px] w-full">
          <Suspense fallback={<PanelFallback />}>
          {/* TAB 1: Trading Chart View */}
          {activeTab === 'chart' && (
            <div className="space-y-4">
              <TradingChart stock={activeStock} />
              <RatiosCard stock={activeStock} />
              <PeerComparison
                sector={activeStock.sector}
                activeSymbol={activeStock.symbol}
                onSelectPeer={handleSelectPeer}
              />
            </div>
          )}

          {/* TAB 2: Fundamental & Screener.in View */}
          {activeTab === 'fundamentals' && (
            <div className="space-y-4">
              <RatiosCard stock={activeStock} />
              <FinancialsView symbol={activeStock.symbol} />
              <ShareholdingChart symbol={activeStock.symbol} />
              <PeerComparison
                sector={activeStock.sector}
                activeSymbol={activeStock.symbol}
                onSelectPeer={handleSelectPeer}
              />
              <DealsAndFilings symbol={activeStock.symbol} />
            </div>
          )}

          {/* TAB 3: F&O Derivatives Chain View */}
          {activeTab === 'options' && (
            <div className="space-y-4">
              <OptionChainView symbol={activeStock.symbol} spotPrice={activeStock.ltp} />
              <DealsAndFilings symbol={activeStock.symbol} />
            </div>
          )}

          {/* TAB 4: Valuation & Quantitative Screener */}
          {activeTab === 'screener' && (
            <div className="space-y-4">
              <StockScreener
                stocks={stocks}
                onSelectStock={stock => {
                  handleSelectStock(stock);
                  setActiveTab('chart');
                }}
              />
            </div>
          )}

          {/* TAB 5: Portfolio Manager & Indian Tax Estimator */}
          {activeTab === 'portfolio' && (
            <div className="space-y-4">
              <PortfolioManager
                holdings={holdings}
                onUpdateHoldings={setHoldings}
                stockQuotes={quotesMap}
                availableStocks={stocks}
                onSelectStock={stock => {
                  handleSelectStock(stock);
                  setActiveTab('chart');
                }}
              />
            </div>
          )}

          {/* TAB 6: AI Market Intelligence & Report Card */}
          {activeTab === 'ai' && (
            <div className="space-y-4">
              <HealthReportCard stock={activeStock} />
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <PatternScanner
                  stocks={stocks}
                  onSelectStock={stock => {
                    handleSelectStock(stock);
                    setActiveTab('chart');
                  }}
                />
                <AiAssistant activeStock={activeStock} />
              </div>
            </div>
          )}

          {/* TAB 7: Heatmap & Macro News */}
          {activeTab === 'market' && (
            <div className="space-y-4">
              <GlobalMarkets />
              <SectorHeatmap
                stocks={stocks}
                onSelectStock={stock => {
                  handleSelectStock(stock);
                  setActiveTab('chart');
                }}
              />
              <NewsAndEvents />
            </div>
          )}

          {/* TAB 8: Live Markets (real data charts) */}
          {activeTab === 'tmarkets' && <EmbeddedView view="markets" />}

          {/* TAB 9: Equity Candles (follows the selected watchlist stock) */}
          {activeTab === 'tequity' && <EmbeddedView view="equity" symbol={activeStock.symbol} />}

          {/* TAB 10: Geopolitics (world events map) */}
          {activeTab === 'tgeo' && <EmbeddedView view="geo" />}
          </Suspense>
        </main>
      </div>

      {/* Footer & SEBI Educational Disclaimer */}
      <footer className="bg-[#0B0E14] border-t border-[#1E293B] px-4 py-3 text-center text-xs text-slate-500 flex items-center justify-between flex-wrap gap-2">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
          <span>Data Feed: Real Market Data Feed (NSE & BSE Official ~15m Delayed & Last Close)</span>
        </div>
        <div className="text-[11px] text-slate-400 font-sans">
          ⚠️ <strong>Disclaimer</strong>: Bharat Quant Terminal is for informational & research purposes only. Not SEBI-registered investment advice.
        </div>
        <div className="font-mono text-slate-500 text-[11px]">
          v2.5.0 • IST: {new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
        </div>
      </footer>

      {/* Global Stock Search Modal */}
      <StockSearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        stocks={stocks}
        onSelectStock={handleSelectStock}
      />

      {/* Voice Command Assistant Modal */}
      <Suspense fallback={null}>
        <VoiceTerminalAssistant
        isOpen={isVoiceOpen}
        onClose={() => setIsVoiceOpen(false)}
        availableStocks={stocks}
        activeStock={activeStock}
        onSelectStock={handleSelectStock}
        onSwitchTab={setActiveTab}
        onFilterWatchlist={setWatchlistFilter}
        onOpenSearchWithQuery={() => {
          setIsSearchOpen(true);
        }}
      />
      </Suspense>
    </div>
  );
};

export const App: React.FC = () => {
  const [showIntro, setShowIntro] = useState(() => {
    return !sessionStorage.getItem('bharat_quant_intro_seen');
  });

  return (
    <BrowserRouter>
      <AuthProvider>
        <Suspense fallback={null}>
          {showIntro && <IntroAnimation onComplete={() => setShowIntro(false)} />}
        </Suspense>
        <Suspense fallback={<PanelFallback />}>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignupPage />} />
          <Route
            path="/terminal"
            element={
              <ProtectedRoute>
                <TerminalApp />
              </ProtectedRoute>
            }
          />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route
            path="/*"
            element={
              <ProtectedRoute>
                <TerminalDashboard />
              </ProtectedRoute>
            }
          />
        </Routes>
        </Suspense>
      </AuthProvider>
    </BrowserRouter>
  );
};

export default App;
