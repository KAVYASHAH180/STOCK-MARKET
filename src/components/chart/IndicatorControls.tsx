import React from 'react';

export interface ActiveIndicators {
  sma20: boolean;
  sma50: boolean;
  sma200: boolean;
  ema9: boolean;
  bollinger: boolean;
  vwap: boolean;
  rsi: boolean;
  macd: boolean;
  patterns: boolean;
}

interface IndicatorControlsProps {
  indicators: ActiveIndicators;
  onToggleIndicator: (key: keyof ActiveIndicators) => void;
}

export const IndicatorControls: React.FC<IndicatorControlsProps> = ({
  indicators,
  onToggleIndicator,
}) => {
  const indicatorList: { key: keyof ActiveIndicators; label: string; color: string }[] = [
    { key: 'sma20', label: 'SMA 20', color: 'text-amber-400' },
    { key: 'sma50', label: 'SMA 50', color: 'text-blue-400' },
    { key: 'sma200', label: 'SMA 200', color: 'text-purple-400' },
    { key: 'ema9', label: 'EMA 9', color: 'text-orange-400' },
    { key: 'bollinger', label: 'Bollinger (20,2)', color: 'text-cyan-400' },
    { key: 'vwap', label: 'VWAP', color: 'text-emerald-400' },
    { key: 'rsi', label: 'RSI 14', color: 'text-pink-400' },
    { key: 'macd', label: 'MACD (12,26,9)', color: 'text-indigo-400' },
    { key: 'patterns', label: 'AI Patterns', color: 'text-yellow-300' },
  ];

  return (
    <div className="flex items-center gap-1.5 px-3 py-1.5 bg-[#0B0E14] border-b border-[#1E293B] overflow-x-auto text-xs select-none">
      <span className="text-[11px] text-slate-500 font-bold uppercase tracking-wider pr-1">Indicators:</span>
      {indicatorList.map(item => {
        const isActive = indicators[item.key];
        return (
          <button
            key={item.key}
            onClick={() => onToggleIndicator(item.key)}
            className={`px-2.5 py-0.5 rounded-full border transition font-medium text-[11px] flex items-center gap-1 ${
              isActive
                ? 'bg-[#1E293B] border-slate-600 text-white font-semibold'
                : 'bg-transparent border-transparent text-slate-400 hover:text-slate-200 hover:bg-[#121824]'
            }`}
          >
            <span className={`w-1.5 h-1.5 rounded-full ${isActive ? 'bg-sky-400' : 'bg-slate-600'}`}></span>
            <span className={isActive ? item.color : ''}>{item.label}</span>
          </button>
        );
      })}
    </div>
  );
};
