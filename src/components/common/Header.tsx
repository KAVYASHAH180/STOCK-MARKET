import React, { useState } from 'react';
import { StockQuote } from '../../types/stock';
import { MarketStatusInfo } from '../../services/marketEngine';
import { useAuth } from '../../context/AuthContext';
import { 
  LineChart, 
  BookOpen, 
  Zap, 
  Filter, 
  Briefcase, 
  Bot, 
  Globe, 
  Search, 
  Flame, 
  TrendingUp, 
  TrendingDown, 
  RefreshCw,
  LogOut,
  ChevronDown,
  ShieldCheck,
  Mic,
  BarChart3,
  Activity,
  Compass
} from 'lucide-react';

export type ActiveTab = 'chart' | 'fundamentals' | 'options' | 'screener' | 'portfolio' | 'ai' | 'market' | 'tmarkets' | 'tequity' | 'tgeo';

interface HeaderProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  activeStock: StockQuote;
  onOpenSearch: () => void;
  marketStatus: MarketStatusInfo;
  isSimulating: boolean;
  onToggleSimulation: (enabled: boolean) => void;
  onSyncRealPrices?: () => Promise<void>;
  isSyncing?: boolean;
  onOpenVoice?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  activeStock,
  onOpenSearch,
  marketStatus,
  isSimulating: _isSimulating,
  onToggleSimulation: _onToggleSimulation,
  onSyncRealPrices,
  isSyncing = false,
  onOpenVoice,
}) => {
  const { user, signOut } = useAuth();
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const isUp = activeStock.change >= 0;

  const tabs: { id: ActiveTab; label: string; icon: React.ReactNode }[] = [
    { id: 'chart', label: 'Trading Chart', icon: <LineChart className="w-4 h-4" /> },
    { id: 'fundamentals', label: 'Screener Financials', icon: <BookOpen className="w-4 h-4" /> },
    { id: 'options', label: 'F&O Chain', icon: <Zap className="w-4 h-4" /> },
    { id: 'screener', label: 'Valuation Screener', icon: <Filter className="w-4 h-4" /> },
    { id: 'portfolio', label: 'Portfolio & Tax', icon: <Briefcase className="w-4 h-4" /> },
    { id: 'ai', label: 'AI Health Report', icon: <Bot className="w-4 h-4" /> },
    { id: 'market', label: 'Heatmap & News', icon: <Globe className="w-4 h-4" /> },
    { id: 'tmarkets', label: 'Live Markets', icon: <BarChart3 className="w-4 h-4" /> },
    { id: 'tequity', label: 'Equity Candles', icon: <Activity className="w-4 h-4" /> },
    { id: 'tgeo', label: 'Geopolitics', icon: <Compass className="w-4 h-4" /> },
  ];

  return (
    <header className="bg-[#0D111A] border-b border-[#1E293B] sticky top-0 z-40">
      {/* Upper Main Bar */}
      <div className="px-4 py-2.5 flex items-center justify-between gap-4 flex-wrap">
        {/* Brand & Dynamic Real Market Status */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 bg-gradient-to-r from-sky-600 to-indigo-600 px-3 py-1.5 rounded-lg shadow-md">
            <Flame className="w-5 h-5 text-amber-300 animate-pulse" />
            <span className="font-extrabold text-white text-sm tracking-wider uppercase">
              BHARAT QUANT
            </span>
            <span className="text-[10px] bg-slate-900/60 text-sky-300 font-mono px-1.5 py-0.5 rounded">
              PRO
            </span>
          </div>

          {/* Dynamic Indian Market Status Badge */}
          <div className={`flex items-center gap-2 px-2.5 py-1 rounded-md text-[11px] border ${
            marketStatus.isOpen
              ? 'bg-emerald-950/60 border-emerald-700/50 text-emerald-300'
              : 'bg-red-950/40 border-red-800/40 text-red-300'
          }`}>
            <span className={`w-2 h-2 rounded-full ${marketStatus.isOpen ? 'bg-emerald-400 animate-pulse' : 'bg-red-400'}`}></span>
            <span className="font-bold">{marketStatus.label}</span>
            <span className="text-slate-400 font-sans hidden sm:inline">• {marketStatus.nextOpenText}</span>
          </div>

          {/* Real Data Feed & Status Badge */}
          <div className="hidden lg:flex items-center gap-2 px-2.5 py-1 rounded-md text-[11px] font-mono bg-[#121824] border border-[#1E293B] text-slate-300">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
            <span>Feed: {marketStatus.dataFeed || 'NSE/BSE (Delayed ~15m)'}</span>
            {marketStatus.lastUpdated && (
              <span className="text-slate-500">• {marketStatus.lastUpdated}</span>
            )}
          </div>
        </div>

        {/* Active Stock Overview & Search trigger */}
        <div className="flex items-center gap-3">
          {/* Sync Real Live Quotes Button */}
          {onSyncRealPrices && (
            <button
              onClick={onSyncRealPrices}
              disabled={isSyncing}
              className="flex items-center gap-1.5 px-2.5 py-1.5 bg-[#161F30] hover:bg-[#1E293B] border border-[#2B384E] text-slate-300 hover:text-white rounded-lg text-xs font-semibold transition"
              title="Fetch latest official market prices from public financial feed"
            >
              <RefreshCw className={`w-3.5 h-3.5 text-sky-400 ${isSyncing ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">{isSyncing ? 'Syncing...' : 'Sync Real Prices'}</span>
            </button>
          )}

          {/* Voice Command Assistant Button */}
          {onOpenVoice && (
            <button
              onClick={onOpenVoice}
              className="flex items-center gap-1.5 px-2.5 py-1.5 bg-[#161F30] hover:bg-[#1E293B] border border-[#2B384E] text-slate-300 hover:text-white rounded-lg text-xs font-semibold transition group cursor-pointer"
              title="Voice Command Assistant (Ctrl+M)"
            >
              <Mic className="w-3.5 h-3.5 text-sky-400 group-hover:scale-110 transition" />
              <span className="hidden md:inline">Voice</span>
              <kbd className="hidden lg:inline bg-[#0B0E14] text-[9px] text-slate-400 px-1 py-0.2 rounded border border-slate-700 font-mono">
                Ctrl+M
              </kbd>
            </button>
          )}

          <button
            onClick={onOpenSearch}
            className="flex items-center gap-2 bg-[#161F30] hover:bg-[#1E293B] border border-[#2B384E] text-slate-300 hover:text-white px-3 py-1.5 rounded-lg text-xs transition duration-150 shadow-inner group"
          >
            <Search className="w-3.5 h-3.5 text-sky-400 group-hover:scale-110 transition" />
            <span className="font-medium text-slate-200">
              {activeStock.symbol}
            </span>
            <span className="text-slate-400 hidden sm:inline text-[11px]">
              - {activeStock.name.length > 18 ? activeStock.name.slice(0, 18) + '...' : activeStock.name}
            </span>
            <kbd className="hidden lg:inline bg-[#0B0E14] text-[10px] text-slate-400 px-1.5 py-0.5 rounded border border-slate-700 font-mono">
              Ctrl+K
            </kbd>
          </button>

          {/* Real-time price pill */}
          <div className="flex items-center gap-2 bg-[#121824] border border-[#1E293B] px-3 py-1.5 rounded-lg">
            <span className="font-mono font-bold text-slate-100 text-sm">
              ₹{activeStock.ltp.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
            </span>
            <span className={`font-mono text-xs font-semibold flex items-center ${isUp ? 'text-emerald-400' : 'text-red-400'}`}>
              {isUp ? <TrendingUp className="w-3.5 h-3.5 mr-0.5" /> : <TrendingDown className="w-3.5 h-3.5 mr-0.5" />}
              {isUp ? '+' : ''}{activeStock.change.toFixed(2)} ({isUp ? '+' : ''}{activeStock.changePercent.toFixed(2)}%)
            </span>
          </div>

          {/* User Profile & Session Chip */}
          {user && (
            <div className="relative">
              <button
                onClick={() => setIsProfileOpen(!isProfileOpen)}
                className="flex items-center gap-2 px-2.5 py-1.5 bg-[#121824] hover:bg-[#1A2234] border border-[#1E293B] rounded-lg text-xs transition cursor-pointer"
                title="Account Session Menu"
              >
                <div className="w-6 h-6 rounded-full bg-gradient-to-tr from-sky-500 to-indigo-600 flex items-center justify-center text-[10px] font-bold text-white uppercase shadow-xs">
                  {user.fullName ? user.fullName[0] : user.email[0].toUpperCase()}
                </div>
                <div className="hidden xl:flex flex-col text-left">
                  <span className="font-medium text-slate-200 text-xs truncate max-w-[90px]">
                    {user.fullName || user.email.split('@')[0]}
                  </span>
                  <span className="text-[10px] text-emerald-400 font-mono -mt-0.5">Online</span>
                </div>
                <ChevronDown className="w-3 h-3 text-slate-400" />
              </button>

              {isProfileOpen && (
                <div className="absolute right-0 mt-2 w-64 bg-[#121824] border border-[#1E293B] rounded-xl shadow-2xl p-3 z-50 animate-in fade-in duration-150">
                  <div className="pb-2.5 border-b border-[#1E293B]">
                    <div className="font-semibold text-xs text-white truncate">
                      {user.fullName || 'Quant Trader'}
                    </div>
                    <div className="text-[11px] font-mono text-slate-400 truncate mt-0.5">
                      {user.email}
                    </div>
                    <div className="mt-2 flex items-center gap-1.5 text-[10px] text-emerald-400 font-mono bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-800/40">
                      <ShieldCheck className="w-3 h-3 text-emerald-400" />
                      <span>Verified Session • Supabase Auth</span>
                    </div>
                  </div>

                  <div className="pt-2">
                    <button
                      onClick={async () => {
                        setIsProfileOpen(false);
                        await signOut();
                      }}
                      className="w-full flex items-center gap-2 px-2.5 py-1.5 text-xs text-red-400 hover:text-red-300 hover:bg-red-950/40 rounded-lg transition font-medium cursor-pointer"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Sign Out of Terminal</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Lower Navigation Tabs Bar */}
      <div className="px-4 flex items-center gap-1 overflow-x-auto bg-[#0B0E14] border-t border-[#1E293B]/60 text-xs">
        {tabs.map(tab => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-3.5 py-2 font-semibold transition border-b-2 whitespace-nowrap ${
                isActive
                  ? 'border-sky-400 text-sky-400 bg-[#121824]'
                  : 'border-transparent text-slate-400 hover:text-slate-200 hover:bg-[#121824]/50'
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>
    </header>
  );
};
