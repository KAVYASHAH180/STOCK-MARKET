import React from 'react';
import { StockQuote } from '../../types/stock';
import { LayoutGrid, TrendingUp, TrendingDown } from 'lucide-react';

interface SectorHeatmapProps {
  stocks: StockQuote[];
  onSelectStock: (stock: StockQuote) => void;
}

export const SectorHeatmap: React.FC<SectorHeatmapProps> = ({ stocks, onSelectStock }) => {
  // Group stocks by sector
  const sectorGroups: Record<string, StockQuote[]> = {};
  stocks.forEach(stock => {
    if (!sectorGroups[stock.sector]) {
      sectorGroups[stock.sector] = [];
    }
    sectorGroups[stock.sector].push(stock);
  });

  const getHeatmapColor = (changePercent: number) => {
    if (changePercent >= 2.5) return 'bg-emerald-600 border-emerald-400 text-white';
    if (changePercent >= 1.0) return 'bg-emerald-700/80 border-emerald-500 text-emerald-100';
    if (changePercent > 0) return 'bg-emerald-900/60 border-emerald-600/40 text-emerald-200';
    if (changePercent <= -2.5) return 'bg-red-600 border-red-400 text-white';
    if (changePercent <= -1.0) return 'bg-red-700/80 border-red-500 text-red-100';
    if (changePercent < 0) return 'bg-red-900/60 border-red-600/40 text-red-200';
    return 'bg-slate-800 border-slate-700 text-slate-300';
  };

  return (
    <div className="bg-[#121824] border border-[#1E293B] rounded-xl p-4 shadow-xl flex flex-col gap-4">
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-[#1E293B]">
        <div className="flex items-center gap-2">
          <LayoutGrid className="w-5 h-5 text-sky-400" />
          <div>
            <h3 className="font-bold text-slate-100 text-sm">Indian Market Sector Heatmap & Capital Flow</h3>
            <p className="text-xs text-slate-400">Real-time performance across NSE sectors and market-cap weights</p>
          </div>
        </div>
        <div className="flex items-center gap-2 text-xs font-mono">
          <span className="flex items-center gap-1 text-emerald-400"><span className="w-2.5 h-2.5 bg-emerald-600 rounded-xs"></span> Bullish</span>
          <span className="flex items-center gap-1 text-red-400"><span className="w-2.5 h-2.5 bg-red-600 rounded-xs"></span> Bearish</span>
        </div>
      </div>

      {/* Heatmap Grid by Sector */}
      <div className="space-y-4">
        {Object.entries(sectorGroups).map(([sector, sectorStocks]) => {
          const avgChange = sectorStocks.reduce((acc, s) => acc + s.changePercent, 0) / sectorStocks.length;
          const isPositive = avgChange >= 0;

          return (
            <div key={sector} className="bg-[#0E131F] border border-[#1E293B] p-3.5 rounded-xl">
              <div className="flex items-center justify-between mb-2.5">
                <span className="font-bold text-slate-200 text-xs">{sector}</span>
                <span className={`text-xs font-mono font-bold ${isPositive ? 'text-emerald-400' : 'text-red-400'}`}>
                  {isPositive ? '+' : ''}{avgChange.toFixed(2)}% Sector Avg
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2">
                {sectorStocks.map(stock => {
                  const colorClass = getHeatmapColor(stock.changePercent);
                  return (
                    <div
                      key={stock.symbol}
                      onClick={() => onSelectStock(stock)}
                      className={`p-2.5 rounded-lg border cursor-pointer hover:scale-[1.02] transition duration-150 flex flex-col justify-between ${colorClass}`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-xs">{stock.symbol}</span>
                        <span className="text-[10px] font-mono opacity-80">₹{stock.ltp}</span>
                      </div>
                      <div className="text-right font-mono font-bold text-xs mt-1">
                        {stock.changePercent >= 0 ? '+' : ''}{stock.changePercent.toFixed(2)}%
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
