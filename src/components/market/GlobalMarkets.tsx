import React from 'react';
import { GLOBAL_MARKETS, calculatePreMarketSentiment } from '../../data/globalMarkets';
import { Globe, TrendingUp, TrendingDown, Compass, Fuel, IndianRupee } from 'lucide-react';

export const GlobalMarkets: React.FC = () => {
  const sentiment = calculatePreMarketSentiment();

  return (
    <div className="bg-[#121824] border border-[#1E293B] rounded-xl p-4 shadow-xl flex flex-col gap-4">
      {/* Header & Pre-Market Sentiment Gauge */}
      <div className="flex items-center justify-between pb-3 border-b border-[#1E293B]">
        <div className="flex items-center gap-2">
          <Globe className="w-5 h-5 text-sky-400" />
          <div>
            <h3 className="font-bold text-slate-100 text-sm">Global Market Linkage & Macro Sentiment</h3>
            <p className="text-xs text-slate-400">Overnight Wall Street, Asian indices, Brent crude & USD/INR impact on India</p>
          </div>
        </div>
      </div>

      {/* Pre-Market Opening Bias Gauge Card */}
      <div className="bg-gradient-to-r from-emerald-950/40 via-[#0E131F] to-[#121824] border border-emerald-700/40 rounded-xl p-4 flex items-center justify-between flex-wrap gap-4">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-emerald-400">
            <Compass className="w-6 h-6 animate-spin-slow" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-400 font-medium uppercase tracking-wider">India Pre-Market Opening Bias:</span>
              <span className="text-xs font-bold text-emerald-400 font-mono bg-emerald-950 px-2 py-0.5 rounded border border-emerald-800/40">
                {sentiment.verdict} ({sentiment.score}/100)
              </span>
            </div>
            <p className="text-xs text-slate-300 mt-1 max-w-2xl leading-relaxed">{sentiment.description}</p>
          </div>
        </div>
      </div>

      {/* Global Assets Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {GLOBAL_MARKETS.map(asset => {
          const isUp = asset.change >= 0;
          return (
            <div
              key={asset.symbol}
              className="bg-[#0E131F] border border-[#1E293B] p-3 rounded-lg flex items-center justify-between font-mono"
            >
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="font-bold text-slate-100 text-xs">{asset.symbol}</span>
                  <span className="text-[10px] px-1.5 py-0.2 bg-[#1E293B] text-slate-400 rounded font-sans">
                    {asset.region}
                  </span>
                </div>
                <div className="text-[11px] text-slate-400 font-sans truncate max-w-[140px] mt-0.5">
                  {asset.name}
                </div>
              </div>

              <div className="text-right">
                <div className="font-bold text-slate-100 text-xs">
                  {asset.symbol.includes('USD') || asset.symbol.includes('CRUDE') ? '$' : ''}
                  {asset.ltp.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                </div>
                <div className={`text-[11px] flex items-center justify-end gap-0.5 font-bold ${isUp ? 'text-emerald-400' : 'text-red-400'}`}>
                  {isUp ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                  <span>{isUp ? '+' : ''}{asset.changePercent.toFixed(2)}%</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
