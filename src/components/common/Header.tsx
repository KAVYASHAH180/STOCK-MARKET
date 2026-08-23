import React, { useState } from 'react';
import { StockQuote } from '../../types/stock';
import { MarketStatusInfo } from '../../services/marketEngine';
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
  Clock,
  RefreshCw,
  Play,
  Pause
} from 'lucide-react';

export type ActiveTab = 'chart' | 'fundamentals' | 'options' | 'screener' | 'portfolio' | 'ai' | 'market';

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
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  activeStock,
  onOpenSearch,
  marketStatus,
  isSimulating,
  onToggleSimulation,
  onSyncRealPrices,
  isSyncing = false,
}) => {
  const isUp = activeStock.change >= 0;

  const tabs: { id: ActiveTab; label: string; icon: React.ReactNode }[] = [
    { id: 'chart', label: 'Trading Chart', icon: <LineChart className="w-4 h-4" /> },
    { id: 'fundamentals', label: 'Screener Financials', icon: <BookOpen className="w-4 h-4" /> },
    { id: 'options', label: 'F&O Chain', icon: <Zap className="w-4 h-4" /> },
    { id: 'screener', label: 'Valuation Screener', icon: <Filter className="w-4 h-4" /> },
    { id: 'portfolio', label: 'Portfolio & Tax', icon: <Briefcase className="w-4 h-4" /> },
    { id: 'ai', label: 'AI Health Report', icon: <Bot className="w-4 h-4" /> },
    { id: 'market', label: 'Heatmap & News', icon: <Globe className="w-4 h-4" /> },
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

          {/* Weekend / Testing Simulation Switch */}
          <button
            onClick={() => onToggleSimulation(!isSimulating)}
            className={`hidden lg:flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-semibold border transition ${
              isSimulating
                ? 'bg-amber-950/80 border-amber-500/50 text-amber-300'
                : 'bg-[#121824] border-[#1E293B] text-slate-400 hover:text-slate-200'
            }`}
            title="Toggle simulated live price updates for chart testing"
          >
            {isSimulating ? <Pause className="w-3 h-3 text-amber-400" /> : <Play className="w-3 h-3 text-slate-400" />}
            <span>{isSimulating ? 'Simulation: Active' : 'Simulation: Paused'}</span>
          </button>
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
        </div>
      </div>

      {/* Weekend Info Banner if Simulation is running on a weekend */}
      {!marketStatus.isOpen && isSimulating && (
        <div className="bg-amber-950/50 border-t border-b border-amber-800/40 px-4 py-1 text-[11px] text-amber-300 flex items-center justify-between font-sans">
          <span>⚠️ <strong>Weekend Sandbox Active</strong>: Indian markets are currently closed. Live price fluctuations are simulated for testing.</span>
          <button
            onClick={() => onToggleSimulation(false)}
            className="underline hover:text-white font-semibold ml-2"
          >
            Freeze at Official Closing Prices
          </button>
        </div>
      )}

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
