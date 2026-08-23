import React from 'react';
import { ShareholdingQuarter } from '../../types/stock';
import { SHAREHOLDING_DATA } from '../../data/financialsData';
import { PieChart, AlertTriangle, ShieldCheck, TrendingUp } from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Legend } from 'recharts';

interface ShareholdingChartProps {
  symbol: string;
}

export const ShareholdingChart: React.FC<ShareholdingChartProps> = ({ symbol }) => {
  const data: ShareholdingQuarter[] = SHAREHOLDING_DATA[symbol] || SHAREHOLDING_DATA['RELIANCE'];
  const latest = data[data.length - 1];

  const hasPledgedRisk = latest.pledged > 2.0;

  return (
    <div className="bg-[#121824] border border-[#1E293B] rounded-xl p-4 shadow-xl flex flex-col gap-4">
      {/* Header & Risk Alert */}
      <div className="flex items-center justify-between flex-wrap gap-2 pb-3 border-b border-[#1E293B]">
        <div className="flex items-center gap-2">
          <PieChart className="w-4 h-4 text-sky-400" />
          <h3 className="font-bold text-slate-100 text-sm">Shareholding Pattern & Promoter Pledge</h3>
        </div>

        {hasPledgedRisk ? (
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-amber-950/80 border border-amber-600/50 text-amber-300 text-xs font-semibold">
            <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
            <span>Pledged: {latest.pledged}% of Promoter Holding</span>
          </div>
        ) : (
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-emerald-950/80 border border-emerald-600/50 text-emerald-300 text-xs font-semibold">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span>Zero / Clean Promoter Pledge (0.00%)</span>
          </div>
        )}
      </div>

      {/* Current Distribution Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 font-mono">
        <div className="bg-[#0E131F] p-3 rounded-lg border border-[#1E293B]">
          <div className="text-[11px] text-slate-400 font-sans">Promoter Holding</div>
          <div className="text-base font-bold text-sky-400 mt-0.5">{latest.promoter}%</div>
        </div>
        <div className="bg-[#0E131F] p-3 rounded-lg border border-[#1E293B]">
          <div className="text-[11px] text-slate-400 font-sans">FII / FPI Holding</div>
          <div className="text-base font-bold text-emerald-400 mt-0.5">{latest.fii}%</div>
        </div>
        <div className="bg-[#0E131F] p-3 rounded-lg border border-[#1E293B]">
          <div className="text-[11px] text-slate-400 font-sans">DII (Mutual Funds)</div>
          <div className="text-base font-bold text-purple-400 mt-0.5">{latest.dii}%</div>
        </div>
        <div className="bg-[#0E131F] p-3 rounded-lg border border-[#1E293B]">
          <div className="text-[11px] text-slate-400 font-sans">Public & Retail</div>
          <div className="text-base font-bold text-amber-400 mt-0.5">{latest.public}%</div>
        </div>
      </div>

      {/* Historical Trend Chart (Recharts) */}
      <div className="h-64 w-full bg-[#0E131F] p-2 rounded-lg border border-[#1E293B]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <XAxis dataKey="quarter" stroke="#64748B" fontSize={11} />
            <YAxis stroke="#64748B" fontSize={11} domain={[0, 100]} />
            <Tooltip
              contentStyle={{ backgroundColor: '#121824', borderColor: '#1E293B', borderRadius: 8, fontSize: 12 }}
              itemStyle={{ color: '#F3F4F6' }}
            />
            <Legend wrapperStyle={{ fontSize: 11, paddingTop: 6 }} />
            <Bar dataKey="promoter" name="Promoter %" stackId="a" fill="#38BDF8" />
            <Bar dataKey="fii" name="FII %" stackId="a" fill="#10B981" />
            <Bar dataKey="dii" name="DII %" stackId="a" fill="#A855F7" />
            <Bar dataKey="public" name="Public %" stackId="a" fill="#F59E0B" />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
