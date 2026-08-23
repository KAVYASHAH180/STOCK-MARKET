import React, { useState, useMemo } from 'react';
import { generateOptionChain } from '../../data/optionsData';
import { Zap, ShieldAlert, BarChart3, TrendingUp, TrendingDown, ArrowUpDown } from 'lucide-react';

interface OptionChainViewProps {
  symbol: string;
  spotPrice: number;
}

export const OptionChainView: React.FC<OptionChainViewProps> = ({ symbol, spotPrice }) => {
  const [selectedExpiry, setSelectedExpiry] = useState<string>('28-AUG-2026 (Weekly)');

  const chainData = useMemo(() => {
    return generateOptionChain(symbol, spotPrice);
  }, [symbol, spotPrice]);

  const pcrSentiment = chainData.pcr >= 1.2 ? 'Bullish' : chainData.pcr <= 0.8 ? 'Bearish' : 'Neutral';

  return (
    <div className="bg-[#121824] border border-[#1E293B] rounded-xl overflow-hidden shadow-xl flex flex-col">
      {/* Top Controls & Metrics Bar */}
      <div className="p-4 bg-[#0E131F] border-b border-[#1E293B] flex items-center justify-between flex-wrap gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-amber-500/10 border border-amber-500/30 rounded-lg text-amber-400">
            <Zap className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-bold text-slate-100 text-sm">F&O Derivatives & Option Chain</h3>
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#1A2234] text-slate-300 font-mono">
                Lot: {chainData.lotSize}
              </span>
            </div>
            <p className="text-xs text-slate-400 font-mono">
              Underlying Spot: <strong className="text-slate-100">₹{spotPrice.toFixed(2)}</strong> | Futures: <strong className="text-sky-400">₹{chainData.futuresPrice}</strong>
            </p>
          </div>
        </div>

        {/* Expiry Selector & PCR / Max Pain Badges */}
        <div className="flex items-center gap-3 flex-wrap">
          {/* PCR */}
          <div className="bg-[#161F30] border border-[#2A374F] px-3 py-1.5 rounded-lg text-center font-mono">
            <div className="text-[10px] text-slate-400 uppercase">PCR (OI)</div>
            <div className={`text-xs font-bold ${chainData.pcr >= 1.0 ? 'text-emerald-400' : 'text-red-400'}`}>
              {chainData.pcr} ({pcrSentiment})
            </div>
          </div>

          {/* Max Pain */}
          <div className="bg-[#161F30] border border-[#2A374F] px-3 py-1.5 rounded-lg text-center font-mono">
            <div className="text-[10px] text-slate-400 uppercase">Max Pain</div>
            <div className="text-xs font-bold text-amber-400">
              ₹{chainData.maxPain.toLocaleString('en-IN')}
            </div>
          </div>

          {/* Expiry Dropdown */}
          <select
            value={selectedExpiry}
            onChange={e => setSelectedExpiry(e.target.value)}
            className="bg-[#161F30] border border-[#2A374F] text-slate-200 text-xs rounded-lg px-3 py-2 font-medium focus:outline-none focus:border-sky-400"
          >
            {chainData.expiries.map(exp => (
              <option key={exp} value={exp}>
                {exp}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* OI Visualizer Bar */}
      <div className="px-4 py-2 bg-[#0B0E14] border-b border-[#1E293B] flex items-center justify-between text-xs font-mono">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
          <span className="text-slate-400">Total Call OI: <strong className="text-slate-100">{(chainData.totalCallOI / 100000).toFixed(2)}L</strong></span>
        </div>
        <div className="text-[11px] text-slate-500 font-sans hidden md:inline">
          Yellow highlight indicates ATM (At-the-Money) Strike Zone
        </div>
        <div className="flex items-center gap-2">
          <span className="text-slate-400">Total Put OI: <strong className="text-slate-100">{(chainData.totalPutOI / 100000).toFixed(2)}L</strong></span>
          <span className="w-2.5 h-2.5 rounded-full bg-red-500"></span>
        </div>
      </div>

      {/* Option Chain Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-xs text-center border-collapse font-mono">
          <thead>
            <tr className="bg-[#0B0E14] text-slate-400 border-b border-[#1E293B] text-[11px]">
              {/* Calls Side */}
              <th colSpan={5} className="py-2 bg-emerald-950/30 text-emerald-400 border-r border-[#1E293B] uppercase tracking-wider font-bold">
                CALLS (CE)
              </th>
              {/* Strike Column */}
              <th className="py-2 bg-[#121824] text-slate-200 font-bold uppercase border-r border-[#1E293B] min-w-[90px]">
                STRIKE
              </th>
              {/* Puts Side */}
              <th colSpan={5} className="py-2 bg-red-950/30 text-red-400 uppercase tracking-wider font-bold">
                PUTS (PE)
              </th>
            </tr>
            <tr className="bg-[#0D111A] text-slate-400 border-b border-[#1E293B] text-[10px]">
              <th className="p-2 text-right">OI (Lakh)</th>
              <th className="p-2 text-right">Chg OI</th>
              <th className="p-2 text-right">Volume</th>
              <th className="p-2 text-right">IV %</th>
              <th className="p-2 text-right border-r border-[#1E293B] text-emerald-400">LTP (₹)</th>
              
              <th className="p-2 bg-[#161F30] border-r border-[#1E293B] text-slate-200 font-bold">STRIKE</th>

              <th className="p-2 text-left text-red-400">LTP (₹)</th>
              <th className="p-2 text-left">IV %</th>
              <th className="p-2 text-left">Volume</th>
              <th className="p-2 text-left">Chg OI</th>
              <th className="p-2 text-left">OI (Lakh)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#1E293B]/60">
            {chainData.strikes.map((s, idx) => {
              const isAtm = Math.abs(s.strikePrice - spotPrice) <= (spotPrice > 10000 ? 50 : 20);
              const isCallItm = s.strikePrice < spotPrice;
              const isPutItm = s.strikePrice > spotPrice;

              return (
                <tr
                  key={idx}
                  className={`hover:bg-[#1A2234] transition ${
                    isAtm ? 'bg-amber-500/10 font-semibold' : ''
                  }`}
                >
                  {/* Call Columns */}
                  <td className={`p-2 text-right ${isCallItm ? 'bg-emerald-950/20' : ''}`}>
                    {(s.callOI / 100000).toFixed(2)}
                  </td>
                  <td className={`p-2 text-right ${s.callChangeOI >= 0 ? 'text-emerald-400' : 'text-red-400'} ${isCallItm ? 'bg-emerald-950/20' : ''}`}>
                    {s.callChangeOI >= 0 ? '+' : ''}{(s.callChangeOI / 1000).toFixed(1)}k
                  </td>
                  <td className={`p-2 text-right text-slate-400 ${isCallItm ? 'bg-emerald-950/20' : ''}`}>
                    {(s.callVolume / 1000).toFixed(0)}k
                  </td>
                  <td className={`p-2 text-right text-slate-400 ${isCallItm ? 'bg-emerald-950/20' : ''}`}>
                    {s.callIV}%
                  </td>
                  <td className={`p-2 text-right font-bold text-slate-100 border-r border-[#1E293B] ${isCallItm ? 'bg-emerald-950/25 text-emerald-300' : ''}`}>
                    {s.callLTP.toFixed(2)}
                  </td>

                  {/* Strike Price Column */}
                  <td className={`p-2 font-bold border-r border-[#1E293B] ${
                    isAtm ? 'bg-amber-500/20 text-amber-300' : 'bg-[#121824] text-slate-200'
                  }`}>
                    {s.strikePrice.toLocaleString('en-IN')}
                  </td>

                  {/* Put Columns */}
                  <td className={`p-2 text-left font-bold text-slate-100 ${isPutItm ? 'bg-red-950/25 text-red-300' : ''}`}>
                    {s.putLTP.toFixed(2)}
                  </td>
                  <td className={`p-2 text-left text-slate-400 ${isPutItm ? 'bg-red-950/20' : ''}`}>
                    {s.putIV}%
                  </td>
                  <td className={`p-2 text-left text-slate-400 ${isPutItm ? 'bg-red-950/20' : ''}`}>
                    {(s.putVolume / 1000).toFixed(0)}k
                  </td>
                  <td className={`p-2 text-left ${s.putChangeOI >= 0 ? 'text-emerald-400' : 'text-red-400'} ${isPutItm ? 'bg-red-950/20' : ''}`}>
                    {s.putChangeOI >= 0 ? '+' : ''}{(s.putChangeOI / 1000).toFixed(1)}k
                  </td>
                  <td className={`p-2 text-left ${isPutItm ? 'bg-red-950/20' : ''}`}>
                    {(s.putOI / 100000).toFixed(2)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
