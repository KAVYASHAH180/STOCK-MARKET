import React, { useState, useEffect } from 'react';
import { StockQuote } from '../../types/stock';
import { Search, X, TrendingUp, TrendingDown, ArrowRight } from 'lucide-react';

interface StockSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  stocks: StockQuote[];
  onSelectStock: (stock: StockQuote) => void;
}

export const StockSearchModal: React.FC<StockSearchModalProps> = ({
  isOpen,
  onClose,
  stocks,
  onSelectStock,
}) => {
  const [query, setQuery] = useState('');
  const [selectedSector, setSelectedSector] = useState<string>('ALL');

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        // Toggle or open
      }
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const sectors = ['ALL', ...Array.from(new Set(stocks.map(s => s.sector)))];

  const filtered = stocks.filter(stock => {
    const matchesQuery = stock.symbol.toLowerCase().includes(query.toLowerCase()) ||
      stock.name.toLowerCase().includes(query.toLowerCase()) ||
      stock.sector.toLowerCase().includes(query.toLowerCase());
    const matchesSector = selectedSector === 'ALL' || stock.sector === selectedSector;
    return matchesQuery && matchesSector;
  });

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-start justify-center pt-20 px-4">
      <div className="bg-[#121824] border border-[#2A374F] rounded-xl w-full max-w-2xl shadow-2xl overflow-hidden flex flex-col max-h-[75vh]">
        {/* Search Header */}
        <div className="p-4 border-b border-[#1E293B] flex items-center gap-3">
          <Search className="w-5 h-5 text-sky-400 shrink-0" />
          <input
            type="text"
            autoFocus
            placeholder="Search 100+ NSE & BSE Equities (e.g. RELIANCE, TCS, HDFC, Auto, FMCG)..."
            value={query}
            onChange={e => setQuery(e.target.value)}
            className="w-full bg-transparent text-slate-100 placeholder-slate-500 focus:outline-none text-base font-medium"
          />
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-200 p-1 rounded-md hover:bg-[#1E293B] transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Sector Quick Filter Pills */}
        <div className="px-4 py-2 bg-[#0B0E14] border-b border-[#1E293B] flex items-center gap-2 overflow-x-auto text-xs">
          {sectors.slice(0, 7).map(sec => (
            <button
              key={sec}
              onClick={() => setSelectedSector(sec)}
              className={`px-2.5 py-1 rounded-full whitespace-nowrap transition-colors font-medium ${
                selectedSector === sec
                  ? 'bg-sky-500 text-slate-900 font-bold'
                  : 'bg-[#1A2234] text-slate-400 hover:text-slate-200'
              }`}
            >
              {sec}
            </button>
          ))}
        </div>

        {/* Stock List */}
        <div className="overflow-y-auto p-2 divide-y divide-[#1E293B]/50 flex-1">
          {filtered.length === 0 ? (
            <div className="p-8 text-center text-slate-500 text-sm">
              No matching Indian equities found for &ldquo;{query}&rdquo;.
            </div>
          ) : (
            filtered.map(stock => {
              const isUp = stock.change >= 0;
              return (
                <div
                  key={stock.symbol}
                  onClick={() => {
                    onSelectStock(stock);
                    onClose();
                  }}
                  className="p-3 hover:bg-[#1A2234] rounded-lg cursor-pointer flex items-center justify-between group transition duration-150"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-[#1E293B] border border-[#2D3A4F] flex items-center justify-center font-bold text-sky-400 text-sm">
                      {stock.symbol.slice(0, 3)}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-100 text-sm group-hover:text-sky-300">
                          {stock.symbol}
                        </span>
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#1E293B] text-slate-400 font-mono">
                          {stock.exchange}
                        </span>
                        {stock.isNifty50 && (
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-950 text-emerald-400 border border-emerald-800/40">
                            NIFTY 50
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-slate-400 truncate max-w-[280px]">
                        {stock.name} • <span className="text-slate-500">{stock.sector}</span>
                      </div>
                    </div>
                  </div>

                  <div className="text-right">
                    <div className="font-mono font-semibold text-slate-100 text-sm">
                      ₹{stock.ltp.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </div>
                    <div className={`font-mono text-xs flex items-center justify-end gap-1 ${isUp ? 'text-emerald-400' : 'text-red-400'}`}>
                      {isUp ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                      <span>{isUp ? '+' : ''}{stock.changePercent.toFixed(2)}%</span>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer info */}
        <div className="p-3 bg-[#0B0E14] border-t border-[#1E293B] text-[11px] text-slate-400 flex items-center justify-between">
          <span>Use <kbd className="px-1.5 py-0.5 bg-[#1E293B] rounded text-slate-300">Esc</kbd> to exit</span>
          <span className="text-slate-500">Press stock to load into chart & fundamental studio</span>
        </div>
      </div>
    </div>
  );
};
