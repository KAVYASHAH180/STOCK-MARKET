import React from 'react';
import { MARKET_NEWS, ECONOMIC_CALENDAR } from '../../data/newsSentiment';
import { RECENT_FII_DII_FLOWS } from '../../data/institutionalFlows';
import { Newspaper, Calendar, Landmark, TrendingUp, TrendingDown, Clock } from 'lucide-react';

export const NewsAndEvents: React.FC = () => {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
      {/* 1. Market News Feed (2 Columns on large screens) */}
      <div className="lg:col-span-2 bg-[#121824] border border-[#1E293B] rounded-xl p-4 shadow-xl flex flex-col">
        <div className="flex items-center justify-between pb-3 border-b border-[#1E293B] mb-3">
          <div className="flex items-center gap-2">
            <Newspaper className="w-4 h-4 text-sky-400" />
            <h3 className="font-bold text-slate-100 text-sm">Live Indian Market News & Concall Summaries</h3>
          </div>
          <span className="text-[11px] text-slate-400">Real-Time NLP Tagged</span>
        </div>

        <div className="space-y-3 overflow-y-auto flex-1 max-h-[500px] pr-1">
          {MARKET_NEWS.map(news => (
            <div
              key={news.id}
              className="bg-[#0E131F] border border-[#1E293B] hover:border-slate-600 p-3.5 rounded-xl transition"
            >
              <div className="flex items-center justify-between gap-2 mb-1.5 flex-wrap">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-sky-950 text-sky-300 font-mono font-bold">
                    {news.source}
                  </span>
                  <span className="text-[11px] text-slate-500 flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    <span>{news.timeAgo}</span>
                  </span>
                </div>

                <div className="flex items-center gap-1.5">
                  {news.relatedSymbols.map(sym => (
                    <span key={sym} className="text-[10px] px-1.5 py-0.5 rounded bg-[#1E293B] text-slate-300 font-mono">
                      {sym}
                    </span>
                  ))}
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-950 text-emerald-400 font-bold">
                    {news.sentiment}
                  </span>
                </div>
              </div>

              <h4 className="font-bold text-slate-100 text-xs leading-snug mb-1">{news.title}</h4>
              <p className="text-[11px] text-slate-400 leading-relaxed font-sans">{news.summary}</p>
            </div>
          ))}
        </div>
      </div>

      {/* 2. FII/DII Net Flows & Economic Calendar */}
      <div className="space-y-4 flex flex-col">
        {/* FII / DII Institutional Net Flows */}
        <div className="bg-[#121824] border border-[#1E293B] rounded-xl p-4 shadow-xl flex flex-col">
          <div className="flex items-center justify-between pb-2.5 border-b border-[#1E293B] mb-2.5">
            <div className="flex items-center gap-2">
              <Landmark className="w-4 h-4 text-emerald-400" />
              <h3 className="font-bold text-slate-100 text-xs">FII & DII Cash Market Flows</h3>
            </div>
            <span className="text-[10px] text-slate-400 font-mono">₹ in Crores</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-[11px] text-right font-mono border-collapse">
              <thead>
                <tr className="text-slate-400 border-b border-[#1E293B]">
                  <th className="text-left py-1 text-slate-300 font-sans">Date</th>
                  <th className="py-1">FII Net</th>
                  <th className="py-1">DII Net</th>
                  <th className="py-1">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1E293B]/50">
                {RECENT_FII_DII_FLOWS.slice(0, 5).map((f, i) => (
                  <tr key={i} className="hover:bg-[#1A2234]">
                    <td className="text-left py-1.5 text-slate-300 font-sans">{f.date}</td>
                    <td className={`py-1.5 font-bold ${f.fiiNetCr >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                      {f.fiiNetCr >= 0 ? '+' : ''}{f.fiiNetCr.toFixed(0)}
                    </td>
                    <td className={`py-1.5 font-bold ${f.diiNetCr >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                      {f.diiNetCr >= 0 ? '+' : ''}{f.diiNetCr.toFixed(0)}
                    </td>
                    <td className={`py-1.5 font-bold ${f.totalNetCr >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                      {f.totalNetCr >= 0 ? '+' : ''}{f.totalNetCr.toFixed(0)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Economic Calendar */}
        <div className="bg-[#121824] border border-[#1E293B] rounded-xl p-4 shadow-xl flex flex-col flex-1">
          <div className="flex items-center justify-between pb-2.5 border-b border-[#1E293B] mb-2.5">
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-amber-400" />
              <h3 className="font-bold text-slate-100 text-xs">Economic Calendar</h3>
            </div>
            <span className="text-[10px] text-slate-400">Key Triggers</span>
          </div>

          <div className="space-y-2.5 overflow-y-auto max-h-[220px]">
            {ECONOMIC_CALENDAR.map(ev => (
              <div key={ev.id} className="bg-[#0E131F] border border-[#1E293B] p-2.5 rounded-lg text-xs">
                <div className="flex items-center justify-between mb-1">
                  <span className="font-bold text-amber-400 font-mono text-[11px]">{ev.date}</span>
                  <span className="text-[10px] px-1 py-0.2 rounded bg-[#1E293B] text-slate-400">{ev.country}</span>
                </div>
                <div className="font-semibold text-slate-200 text-[11px] leading-snug">{ev.event}</div>
                <div className="flex items-center justify-between text-[10px] text-slate-400 mt-1 font-mono">
                  <span>Prev: {ev.previous}</span>
                  <span>Forecast: {ev.forecast}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
