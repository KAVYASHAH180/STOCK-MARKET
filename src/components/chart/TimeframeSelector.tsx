import React from 'react';
import { Timeframe } from '../../types/stock';

interface TimeframeSelectorProps {
  timeframe: Timeframe;
  onSelectTimeframe: (tf: Timeframe) => void;
  chartType: 'candle' | 'line' | 'area';
  onSelectChartType: (type: 'candle' | 'line' | 'area') => void;
}

export const TimeframeSelector: React.FC<TimeframeSelectorProps> = ({
  timeframe,
  onSelectTimeframe,
  chartType,
  onSelectChartType,
}) => {
  const timeframes: Timeframe[] = ['1m', '5m', '15m', '1h', '1D', '1W', '1M'];

  return (
    <div className="flex items-center justify-between gap-2 p-2 bg-[#0E131F] border-b border-[#1E293B] flex-wrap">
      {/* Timeframe Buttons */}
      <div className="flex items-center gap-1">
        <span className="text-[11px] text-slate-500 font-semibold uppercase px-1.5 hidden sm:inline">TF:</span>
        {timeframes.map(tf => (
          <button
            key={tf}
            onClick={() => onSelectTimeframe(tf)}
            className={`px-2.5 py-1 rounded text-xs font-semibold transition ${
              timeframe === tf
                ? 'bg-sky-500/20 text-sky-400 border border-sky-500/50'
                : 'text-slate-400 hover:text-slate-200 hover:bg-[#1A2234]'
            }`}
          >
            {tf}
          </button>
        ))}
      </div>

      {/* Chart Style Switcher */}
      <div className="flex items-center gap-1 bg-[#121824] p-0.5 rounded border border-[#1E293B]">
        {(['candle', 'line', 'area'] as const).map(type => (
          <button
            key={type}
            onClick={() => onSelectChartType(type)}
            className={`px-2.5 py-0.5 rounded text-xs capitalize font-medium transition ${
              chartType === type
                ? 'bg-slate-700 text-white font-semibold shadow-xs'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            {type}
          </button>
        ))}
      </div>
    </div>
  );
};
