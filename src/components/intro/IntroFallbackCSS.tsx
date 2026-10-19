import React from 'react';
import { Flame } from 'lucide-react';

export const IntroFallbackCSS: React.FC = () => {
  return (
    <div className="w-full h-full flex flex-col items-center justify-center bg-[#0B0E14] text-slate-100 relative overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(#1E293B_1px,transparent_1px)] [background-size:24px_24px] opacity-30" />

      {/* Animated Candlesticks Matrix */}
      <div className="flex items-end justify-center gap-3 sm:gap-4 h-48 mb-8 relative z-10">
        {[
          { h: 'h-24', isBull: true, delay: '0.1s' },
          { h: 'h-16', isBull: false, delay: '0.2s' },
          { h: 'h-32', isBull: true, delay: '0.3s' },
          { h: 'h-20', isBull: false, delay: '0.4s' },
          { h: 'h-40', isBull: true, delay: '0.5s' },
          { h: 'h-36', isBull: true, delay: '0.6s' },
          { h: 'h-28', isBull: false, delay: '0.7s' },
          { h: 'h-48', isBull: true, delay: '0.8s' },
        ].map((c, i) => (
          <div
            key={i}
            className="flex flex-col items-center justify-end h-full animate-in slide-in-from-bottom-8 duration-700 fill-mode-both"
            style={{ animationDelay: c.delay }}
          >
            <div className={`w-0.5 h-6 ${c.isBull ? 'bg-emerald-400' : 'bg-red-400'}`} />
            <div
              className={`w-4 sm:w-5 ${c.h} rounded-xs shadow-lg transition-all duration-500 ${
                c.isBull ? 'bg-emerald-500 shadow-emerald-500/30' : 'bg-red-500 shadow-red-500/30'
              }`}
            />
            <div className={`w-0.5 h-6 ${c.isBull ? 'bg-emerald-400' : 'bg-red-400'}`} />
          </div>
        ))}
      </div>

      {/* Converged Logo */}
      <div className="flex items-center gap-3 bg-gradient-to-r from-sky-600 to-indigo-600 px-5 py-2.5 rounded-xl shadow-2xl relative z-10 animate-in fade-in zoom-in duration-500 delay-700 fill-mode-both">
        <Flame className="w-7 h-7 text-amber-300 animate-pulse" />
        <span className="font-extrabold text-white text-lg tracking-wider uppercase">
          BHARAT QUANT
        </span>
        <span className="text-xs bg-slate-900/60 text-sky-300 font-mono px-2 py-0.5 rounded">
          PRO
        </span>
      </div>

      <p className="text-xs font-mono text-slate-400 mt-4 tracking-widest uppercase relative z-10 animate-in fade-in duration-500 delay-1000 fill-mode-both">
        Initializing High-Frequency Indian Market Terminal...
      </p>
    </div>
  );
};
