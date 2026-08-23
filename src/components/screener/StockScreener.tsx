import React, { useState } from 'react';
import { StockQuote } from '../../types/stock';
import { ScreenerFilterPreset } from '../../types/screener';
import { Filter, Sliders, CheckCircle2, TrendingUp, TrendingDown, ArrowUpRight } from 'lucide-react';

interface StockScreenerProps {
  stocks: StockQuote[];
  onSelectStock: (stock: StockQuote) => void;
}

export const StockScreener: React.FC<StockScreenerProps> = ({ stocks, onSelectStock }) => {
  const PRESETS: ScreenerFilterPreset[] = [
    {
      id: 'quality',
      name: 'High ROCE & Pristine Balance Sheet',
      category: 'Quality',
      description: 'ROCE > 20%, ROE > 18%, and Debt/Equity < 0.5 (Buffett / Screener style)',
      predicate: s => s.roce >= 20 && s.roe >= 18 && s.debtToEquity < 0.5,
    },
    {
      id: 'undervalued',
      name: 'Undervalued Compounders',
      category: 'Valuation',
      description: 'P/E < 25, ROCE > 15%, and positive momentum',
      predicate: s => s.pe < 25 && s.roce >= 15 && s.pe > 0,
    },
    {
      id: 'dividends',
      name: 'High Dividend Yield Champions',
      category: 'Dividends',
      description: 'Dividend Yield >= 1.5% with sustainable cash flows',
      predicate: s => s.divYield >= 1.5,
    },
    {
      id: 'momentum',
      name: 'Intraday Bullish Breakout',
      category: 'Momentum',
      description: 'Gaining > 1.2% today with high volume turnover',
      predicate: s => s.changePercent >= 1.2,
    },
    {
      id: 'nifty50',
      name: 'NIFTY 50 Bluechip Pack',
      category: 'Institutional',
      description: 'India top 50 flagship index constituent companies',
      predicate: s => !!s.isNifty50,
    },
  ];

  const [activePreset, setActivePreset] = useState<string>('quality');
  const [minPe, setMinPe] = useState<number>(0);
  const [maxPe, setMaxPe] = useState<number>(150);
  const [minRoce, setMinRoce] = useState<number>(0);
  const [selectedSector, setSelectedSector] = useState<string>('ALL');

  const currentPreset = PRESETS.find(p => p.id === activePreset);
  const sectors = ['ALL', ...Array.from(new Set(stocks.map(s => s.sector)))];

  const filteredStocks = stocks.filter(stock => {
    const matchesPreset = currentPreset ? currentPreset.predicate(stock) : true;
    const matchesPe = stock.pe >= minPe && stock.pe <= maxPe;
    const matchesRoce = stock.roce >= minRoce;
    const matchesSector = selectedSector === 'ALL' || stock.sector === selectedSector;
    return matchesPreset && matchesPe && matchesRoce && matchesSector;
  });

  return (
    <div className="bg-[#121824] border border-[#1E293B] rounded-xl p-4 shadow-xl flex flex-col gap-4">
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-[#1E293B]">
        <div className="flex items-center gap-2">
          <Filter className="w-5 h-5 text-sky-400" />
          <div>
            <h3 className="font-bold text-slate-100 text-sm">Fundamental & Momentum Screener</h3>
            <p className="text-xs text-slate-400">Discover winning Indian equities using quantitative screener criteria</p>
          </div>
        </div>
        <span className="text-xs font-mono font-bold text-sky-400 bg-sky-950 px-2.5 py-1 rounded border border-sky-800/50">
          {filteredStocks.length} Matches Found
        </span>
      </div>

      {/* Preset Strategy Selector */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2">
        {PRESETS.map(preset => {
          const isActive = activePreset === preset.id;
          return (
            <button
              key={preset.id}
              onClick={() => setActivePreset(preset.id)}
              className={`p-3 rounded-lg border text-left transition duration-150 flex flex-col justify-between ${
                isActive
                  ? 'bg-sky-950/60 border-sky-500 text-white shadow-md'
                  : 'bg-[#0E131F] border-[#1E293B] text-slate-400 hover:text-slate-200 hover:border-slate-600'
              }`}
            >
              <div>
                <div className="flex items-center justify-between text-xs font-bold mb-1">
                  <span className={isActive ? 'text-sky-300' : 'text-slate-200'}>{preset.name}</span>
                  {isActive && <CheckCircle2 className="w-3.5 h-3.5 text-sky-400 shrink-0" />}
                </div>
                <div className="text-[11px] text-slate-400 font-sans line-clamp-2">{preset.description}</div>
              </div>
              <span className="text-[10px] mt-2 font-mono uppercase text-slate-500 font-semibold">{preset.category}</span>
            </button>
          );
        })}
      </div>

      {/* Sector Filter & Additional Controls */}
      <div className="bg-[#0E131F] p-3 rounded-lg border border-[#1E293B] flex items-center justify-between flex-wrap gap-4 text-xs">
        <div className="flex items-center gap-3 flex-wrap">
          <div className="flex items-center gap-2">
            <span className="text-slate-400 font-medium">Sector:</span>
            <select
              value={selectedSector}
              onChange={e => setSelectedSector(e.target.value)}
              className="bg-[#161F30] border border-[#2A374F] text-slate-200 text-xs rounded px-2.5 py-1 focus:outline-none"
            >
              {sectors.map(s => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-slate-400 font-medium">Min ROCE:</span>
            <span className="font-mono text-emerald-400 font-bold">{minRoce}%</span>
            <input
              type="range"
              min="0"
              max="40"
              step="5"
              value={minRoce}
              onChange={e => setMinRoce(Number(e.target.value))}
              className="w-24 accent-sky-500"
            />
          </div>
        </div>

        <button
          onClick={() => {
            setActivePreset('quality');
            setSelectedSector('ALL');
            setMinRoce(0);
          }}
          className="text-xs text-sky-400 hover:text-sky-300 font-medium underline"
        >
          Reset Filters
        </button>
      </div>

      {/* Results Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-xs text-left border-collapse font-mono">
          <thead>
            <tr className="bg-[#0B0E14] text-slate-400 border-b border-[#1E293B]">
              <th className="p-3 pl-4 font-semibold text-slate-300 font-sans">Symbol & Company</th>
              <th className="p-3 text-right font-semibold">CMP (₹)</th>
              <th className="p-3 text-right font-semibold">1D Change</th>
              <th className="p-3 text-right font-semibold">P/E</th>
              <th className="p-3 text-right font-semibold">ROCE %</th>
              <th className="p-3 text-right font-semibold">ROE %</th>
              <th className="p-3 text-right font-semibold">Debt / Eq</th>
              <th className="p-3 text-right font-semibold">Div Yield %</th>
              <th className="p-3 text-right font-semibold">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#1E293B]/60">
            {filteredStocks.length === 0 ? (
              <tr>
                <td colSpan={9} className="p-8 text-center text-slate-500 font-sans">
                  No stocks match the selected screener criteria. Try lowering ROCE or selecting ALL sectors.
                </td>
              </tr>
            ) : (
              filteredStocks.map(stock => {
                const isUp = stock.change >= 0;
                return (
                  <tr
                    key={stock.symbol}
                    className="hover:bg-[#1A2234] transition duration-150"
                  >
                    <td className="p-3 pl-4 font-sans">
                      <div className="font-bold text-slate-100">{stock.symbol}</div>
                      <div className="text-[11px] text-slate-400 truncate max-w-[200px]">{stock.name}</div>
                    </td>
                    <td className="p-3 text-right font-bold text-slate-100">
                      ₹{stock.ltp.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </td>
                    <td className={`p-3 text-right font-bold ${isUp ? 'text-emerald-400' : 'text-red-400'}`}>
                      {isUp ? '+' : ''}{stock.changePercent.toFixed(2)}%
                    </td>
                    <td className="p-3 text-right">{stock.pe}x</td>
                    <td className="p-3 text-right text-emerald-400 font-bold">{stock.roce}%</td>
                    <td className="p-3 text-right text-emerald-400">{stock.roe}%</td>
                    <td className="p-3 text-right">{stock.debtToEquity}</td>
                    <td className="p-3 text-right">{stock.divYield}%</td>
                    <td className="p-3 text-right font-sans">
                      <button
                        onClick={() => onSelectStock(stock)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-sky-500/10 hover:bg-sky-500/20 text-sky-400 text-[11px] font-semibold border border-sky-500/40 transition"
                      >
                        <span>Analyze</span>
                        <ArrowUpRight className="w-3 h-3" />
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
