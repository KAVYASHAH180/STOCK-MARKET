import React from 'react';
import { PortfolioHolding } from '../../types/portfolio';
import { StockQuote } from '../../types/stock';
import { PieChart, ResponsiveContainer, Pie, Cell, Tooltip, Legend } from 'recharts';
import { ShieldCheck, AlertCircle } from 'lucide-react';

interface AssetAllocationProps {
  holdings: PortfolioHolding[];
  stockQuotes: Map<string, StockQuote>;
}

const COLORS = ['#38BDF8', '#10B981', '#F59E0B', '#A855F7', '#EC4899', '#6366F1', '#14B8A6'];

export const AssetAllocation: React.FC<AssetAllocationProps> = ({ holdings, stockQuotes }) => {
  // Aggregate by Sector
  const sectorMap: Record<string, number> = {};
  const capMap: Record<string, number> = { Large: 0, Mid: 0, Small: 0 };
  let totalPortfolioValue = 0;

  holdings.forEach(h => {
    const quote = stockQuotes.get(h.symbol);
    const price = quote ? quote.ltp : h.avgBuyPrice;
    const value = price * h.quantity;
    
    totalPortfolioValue += value;
    sectorMap[h.sector] = (sectorMap[h.sector] || 0) + value;
    capMap[h.marketCapCategory] = (capMap[h.marketCapCategory] || 0) + value;
  });

  const sectorData = Object.entries(sectorMap).map(([name, value]) => ({
    name,
    value: Math.round(value),
    percent: totalPortfolioValue > 0 ? ((value / totalPortfolioValue) * 100).toFixed(1) : '0',
  }));

  const capData = Object.entries(capMap)
    .filter(([_, value]) => value > 0)
    .map(([name, value]) => ({
      name: `${name} Cap`,
      value: Math.round(value),
      percent: totalPortfolioValue > 0 ? ((value / totalPortfolioValue) * 100).toFixed(1) : '0',
    }));

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      {/* Sector Allocation */}
      <div className="bg-[#121824] border border-[#1E293B] rounded-xl p-4 shadow-xl flex flex-col">
        <div className="flex items-center justify-between pb-3 border-b border-[#1E293B] mb-2">
          <h4 className="font-bold text-slate-100 text-sm">Sector Allocation Breakdown</h4>
          <span className="text-[11px] text-slate-400 font-mono">
            {sectorData.length} Sectors
          </span>
        </div>

        <div className="h-56 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={sectorData}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                outerRadius={75}
                innerRadius={45}
                paddingAngle={3}
              >
                {sectorData.map((_, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{ backgroundColor: '#121824', borderColor: '#1E293B', borderRadius: 8, fontSize: 12 }}
                formatter={(value: any) => [`₹${Number(value).toLocaleString('en-IN')}`, '']}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="space-y-1.5 mt-2 max-h-28 overflow-y-auto pr-1">
          {sectorData.map((sec, idx) => (
            <div key={sec.name} className="flex items-center justify-between text-xs font-mono">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: COLORS[idx % COLORS.length] }}></span>
                <span className="text-slate-300 font-sans">{sec.name}</span>
              </div>
              <span className="text-slate-400 font-bold">{sec.percent}%</span>
            </div>
          ))}
        </div>
      </div>

      {/* Market Cap Exposure */}
      <div className="bg-[#121824] border border-[#1E293B] rounded-xl p-4 shadow-xl flex flex-col">
        <div className="flex items-center justify-between pb-3 border-b border-[#1E293B] mb-2">
          <h4 className="font-bold text-slate-100 text-sm">Market Cap Distribution</h4>
          <span className="text-[11px] text-slate-400 font-mono">Large / Mid / Small</span>
        </div>

        <div className="h-56 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={capData}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                outerRadius={75}
                innerRadius={45}
                paddingAngle={3}
              >
                <Cell fill="#38BDF8" />
                <Cell fill="#10B981" />
                <Cell fill="#F59E0B" />
              </Pie>
              <Tooltip
                contentStyle={{ backgroundColor: '#121824', borderColor: '#1E293B', borderRadius: 8, fontSize: 12 }}
                formatter={(value: any) => [`₹${Number(value).toLocaleString('en-IN')}`, '']}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="space-y-1.5 mt-2">
          {capData.map((cap, idx) => (
            <div key={cap.name} className="flex items-center justify-between text-xs font-mono">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: COLORS[idx] }}></span>
                <span className="text-slate-300 font-sans">{cap.name}</span>
              </div>
              <span className="text-slate-400 font-bold">{cap.percent}% (₹{(cap.value / 100000).toFixed(2)}L)</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
