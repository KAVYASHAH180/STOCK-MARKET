import React from 'react';
import { MarketIndex } from '../../types/stock';
import { MarketStatusInfo } from '../../services/marketEngine';
import { TrendingUp, TrendingDown } from 'lucide-react';

interface MarketTickerProps {
  indices: MarketIndex[];
  onSelectIndex?: (index: MarketIndex) => void;
  marketStatus: MarketStatusInfo;
  isSimulating: boolean;
}

export const MarketTicker: React.FC<MarketTickerProps> = ({ 
  indices, 
  onSelectIndex,
  marketStatus,
  isSimulating
}) => {
  return (
    <div className="bg-[#0D111A] border-b border-[#1E293B] text-xs select-none overflow-x-auto py-1.5 px-3 flex items-center gap-6 whitespace-nowrap shadow-inner">
      <div className="flex items-center gap-1.5 font-bold tracking-wider shrink-0 uppercase pr-2 border-r border-[#1E293B]">
        <span className={`inline-block w-2 h-2 rounded-full ${
          marketStatus.isOpen
            ? 'bg-emerald-500 animate-pulse'
            : isSimulating
            ? 'bg-amber-400 animate-pulse'
            : 'bg-red-500'
        }`}></span>
        <span className={marketStatus.isOpen ? 'text-[#38BDF8]' : isSimulating ? 'text-amber-400' : 'text-slate-400'}>
          {marketStatus.isOpen ? 'NSE & BSE LIVE' : isSimulating ? 'SIMULATED FEED' : 'NSE / BSE CLOSED'}
        </span>
      </div>

      <div className="flex items-center gap-6">
        {indices.map(idx => {
          const isUp = idx.change >= 0;
          return (
            <div
              key={idx.symbol}
              onClick={() => onSelectIndex?.(idx)}
              className={`flex items-center gap-2 cursor-pointer hover:bg-[#1A2234] px-2 py-0.5 rounded transition-all duration-200 ${
                idx.tickDirection === 'up' ? 'flash-up' : idx.tickDirection === 'down' ? 'flash-down' : ''
              }`}
            >
              <span className="font-semibold text-slate-200">{idx.symbol}</span>
              <span className="font-mono text-slate-100 font-medium">
                ₹{idx.ltp.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </span>
              <span className={`flex items-center font-mono font-medium ${isUp ? 'text-emerald-400' : 'text-red-400'}`}>
                {isUp ? <TrendingUp className="w-3 h-3 mr-0.5 inline" /> : <TrendingDown className="w-3 h-3 mr-0.5 inline" />}
                {isUp ? '+' : ''}{idx.change.toFixed(2)} ({isUp ? '+' : ''}{idx.changePercent.toFixed(2)}%)
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
