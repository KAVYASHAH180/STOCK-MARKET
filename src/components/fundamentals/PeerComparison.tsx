import React from 'react';
import { PeerCompany } from '../../types/stock';
import { SECTOR_PEERS } from '../../data/financialsData';
import { Users, ExternalLink, TrendingUp } from 'lucide-react';

interface PeerComparisonProps {
  sector: string;
  activeSymbol: string;
  onSelectPeer: (symbol: string) => void;
}

export const PeerComparison: React.FC<PeerComparisonProps> = ({
  sector,
  activeSymbol,
  onSelectPeer,
}) => {
  const peers: PeerCompany[] = SECTOR_PEERS[sector] || SECTOR_PEERS['Information Technology'];

  return (
    <div className="bg-[#121824] border border-[#1E293B] rounded-xl p-4 shadow-xl">
      <div className="flex items-center justify-between pb-3 border-b border-[#1E293B] mb-3">
        <div className="flex items-center gap-2">
          <Users className="w-4 h-4 text-sky-400" />
          <h3 className="font-bold text-slate-100 text-sm">Sector Peer Benchmarking</h3>
        </div>
        <span className="text-xs text-slate-400 font-mono">
          Sector: <strong className="text-slate-200">{sector}</strong>
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-xs text-left border-collapse font-mono">
          <thead>
            <tr className="bg-[#0B0E14] text-slate-400 border-b border-[#1E293B]">
              <th className="p-2.5 pl-3 font-semibold text-slate-300 font-sans">Company</th>
              <th className="p-2.5 text-right font-semibold">CMP (₹)</th>
              <th className="p-2.5 text-right font-semibold">P/E</th>
              <th className="p-2.5 text-right font-semibold">Mar Cap (₹ Cr)</th>
              <th className="p-2.5 text-right font-semibold">Div Yield %</th>
              <th className="p-2.5 text-right font-semibold">ROCE %</th>
              <th className="p-2.5 text-right font-semibold">ROE %</th>
              <th className="p-2.5 text-right font-semibold">1Y Profit Gr %</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#1E293B]/60">
            {peers.map(peer => {
              const isActive = peer.symbol === activeSymbol;
              return (
                <tr
                  key={peer.symbol}
                  onClick={() => onSelectPeer(peer.symbol)}
                  className={`cursor-pointer transition duration-150 ${
                    isActive
                      ? 'bg-sky-950/40 font-bold border-l-4 border-sky-400 text-sky-300'
                      : 'hover:bg-[#1A2234] text-slate-300'
                  }`}
                >
                  <td className="p-2.5 pl-3 font-sans">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-100">{peer.symbol}</span>
                      <span className="text-[11px] text-slate-400 truncate max-w-[140px] hidden sm:inline">
                        {peer.name}
                      </span>
                    </div>
                  </td>
                  <td className="p-2.5 text-right font-bold text-slate-100">
                    ₹{peer.cmp.toLocaleString('en-IN')}
                  </td>
                  <td className="p-2.5 text-right">{peer.pe}x</td>
                  <td className="p-2.5 text-right">₹{(peer.marCapCr / 1000).toFixed(1)}k Cr</td>
                  <td className="p-2.5 text-right">{peer.divYield}%</td>
                  <td className="p-2.5 text-right text-emerald-400 font-semibold">{peer.roce}%</td>
                  <td className="p-2.5 text-right text-emerald-400">{peer.roe}%</td>
                  <td className={`p-2.5 text-right ${peer.profitGrowth1Y >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                    {peer.profitGrowth1Y >= 0 ? '+' : ''}{peer.profitGrowth1Y}%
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
