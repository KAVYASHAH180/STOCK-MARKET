import React from 'react';
import { BULK_BLOCK_DEALS, UPCOMING_CORPORATE_ACTIONS } from '../../data/institutionalFlows';
import { Landmark, Calendar, ArrowUpRight, ArrowDownRight, Tag } from 'lucide-react';

interface DealsAndFilingsProps {
  symbol: string;
}

export const DealsAndFilings: React.FC<DealsAndFilingsProps> = ({ symbol }) => {
  const deals = BULK_BLOCK_DEALS.filter(d => d.symbol === symbol || symbol === 'ALL');
  const displayDeals = deals.length > 0 ? deals : BULK_BLOCK_DEALS;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      {/* Bulk & Block Deals */}
      <div className="bg-[#121824] border border-[#1E293B] rounded-xl p-4 shadow-xl flex flex-col">
        <div className="flex items-center justify-between pb-3 border-b border-[#1E293B] mb-3">
          <div className="flex items-center gap-2">
            <Landmark className="w-4 h-4 text-sky-400" />
            <h3 className="font-bold text-slate-100 text-sm">Bulk & Block Deals Tracker</h3>
          </div>
          <span className="text-[11px] text-slate-400">SEBI / NSE Disclosures</span>
        </div>

        <div className="space-y-2.5 overflow-y-auto flex-1 max-h-[280px]">
          {displayDeals.map(deal => {
            const isBuy = deal.dealType === 'BUY';
            return (
              <div
                key={deal.id}
                className="bg-[#0E131F] border border-[#1E293B] p-3 rounded-lg flex items-center justify-between gap-3 text-xs"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-100">{deal.symbol}</span>
                    <span
                      className={`px-1.5 py-0.5 rounded font-mono font-bold text-[10px] ${
                        isBuy ? 'bg-emerald-950 text-emerald-400 border border-emerald-800/50' : 'bg-red-950 text-red-400 border border-red-800/50'
                      }`}
                    >
                      {deal.dealType}
                    </span>
                    <span className="text-slate-500 font-mono text-[11px]">{deal.date}</span>
                  </div>
                  <div className="text-slate-400 truncate max-w-[260px] font-sans">
                    {deal.clientName}
                  </div>
                </div>

                <div className="text-right font-mono shrink-0">
                  <div className="font-bold text-slate-100">
                    ₹{deal.valueCr.toFixed(1)} Cr
                  </div>
                  <div className="text-[11px] text-slate-400">
                    {(deal.quantity / 100000).toFixed(2)}L @ ₹{deal.tradePrice}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Corporate Actions & Earnings Calendar */}
      <div className="bg-[#121824] border border-[#1E293B] rounded-xl p-4 shadow-xl flex flex-col">
        <div className="flex items-center justify-between pb-3 border-b border-[#1E293B] mb-3">
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-sky-400" />
            <h3 className="font-bold text-slate-100 text-sm">Upcoming Corporate Actions & Results</h3>
          </div>
          <span className="text-[11px] text-slate-400">Ex-Dates</span>
        </div>

        <div className="space-y-2.5 overflow-y-auto flex-1 max-h-[280px]">
          {UPCOMING_CORPORATE_ACTIONS.map(action => (
            <div
              key={action.id}
              className="bg-[#0E131F] border border-[#1E293B] p-3 rounded-lg flex items-center justify-between gap-3 text-xs"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-slate-100">{action.symbol}</span>
                  <span className="px-1.5 py-0.5 rounded bg-sky-950 text-sky-400 border border-sky-800/40 text-[10px] font-bold">
                    {action.type}
                  </span>
                </div>
                <div className="text-slate-300 font-sans">{action.details}</div>
              </div>

              <div className="text-right shrink-0">
                <div className="font-mono text-amber-400 font-semibold">{action.exDate}</div>
                {action.amount && (
                  <div className="text-[11px] font-mono text-emerald-400">{action.amount}</div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
