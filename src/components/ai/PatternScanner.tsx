import React from 'react';
import { StockQuote } from '../../types/stock';
import { marketEngine } from '../../services/marketEngine';
import { TechnicalEngine, DetectedPattern } from '../../services/technicalEngine';
import { Sparkles, ArrowUpRight, ArrowDownRight, Target, Shield } from 'lucide-react';

interface PatternScannerProps {
  stocks: StockQuote[];
  onSelectStock: (stock: StockQuote) => void;
}

export const PatternScanner: React.FC<PatternScannerProps> = ({ stocks, onSelectStock }) => {
  // Run pattern scanner on top stocks
  const detectedList = stocks.slice(0, 12).map(s => {
    const ohlcv = marketEngine.generateHistoricalOHLCV(s.symbol, '1D', 30);
    const patterns = TechnicalEngine.detectPatterns(ohlcv);
    return {
      stock: s,
      patterns,
    };
  }).filter(item => item.patterns.length > 0);

  return (
    <div className="bg-[#121824] border border-[#1E293B] rounded-xl p-4 shadow-xl flex flex-col gap-3">
      <div className="flex items-center justify-between pb-3 border-b border-[#1E293B]">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-amber-400" />
          <h3 className="font-bold text-slate-100 text-sm">AI Candlestick & Pattern Scanner</h3>
        </div>
        <span className="text-xs text-slate-400 font-mono">
          Live Scanner (1D Timeframe)
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        {detectedList.map(({ stock, patterns }) => {
          const mainPattern = patterns[0];
          const isBullish = mainPattern.type === 'Bullish';

          return (
            <div
              key={stock.symbol}
              onClick={() => onSelectStock(stock)}
              className="bg-[#0E131F] border border-[#1E293B] hover:border-sky-500/50 p-3.5 rounded-xl cursor-pointer transition duration-150 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-100 text-sm">{stock.symbol}</span>
                    <span className="text-[11px] font-mono text-slate-400">₹{stock.ltp}</span>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                      isBullish
                        ? 'bg-emerald-950 text-emerald-400 border border-emerald-800/50'
                        : 'bg-red-950 text-red-400 border border-red-800/50'
                    }`}
                  >
                    {mainPattern.confidence}% {mainPattern.type}
                  </span>
                </div>

                <div className="text-xs font-semibold text-sky-300 mb-1">{mainPattern.name}</div>
                <p className="text-[11px] text-slate-400 leading-relaxed font-sans">{mainPattern.description}</p>
              </div>

              {mainPattern.targetPrice && (
                <div className="mt-3 pt-2 border-t border-[#1E293B] flex items-center justify-between text-[11px] font-mono">
                  <div className="flex items-center gap-1 text-emerald-400">
                    <Target className="w-3 h-3" />
                    <span>Target: ₹{mainPattern.targetPrice}</span>
                  </div>
                  {mainPattern.stopLoss && (
                    <div className="flex items-center gap-1 text-red-400">
                      <Shield className="w-3 h-3" />
                      <span>SL: ₹{mainPattern.stopLoss}</span>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
