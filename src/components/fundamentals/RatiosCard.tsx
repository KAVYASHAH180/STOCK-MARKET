import React from 'react';
import { StockQuote } from '../../types/stock';
import { ShieldCheck, AlertTriangle, TrendingUp, DollarSign, PieChart, Activity } from 'lucide-react';

interface RatiosCardProps {
  stock: StockQuote;
}

export const RatiosCard: React.FC<RatiosCardProps> = ({ stock }) => {
  const ratios = [
    { label: 'Market Cap', value: `₹${(stock.marketCapCr / 1000).toFixed(1)}k Cr`, highlight: false },
    { label: 'Current Price', value: `₹${stock.ltp.toLocaleString('en-IN')}`, highlight: true },
    { label: 'High / Low 52W', value: `₹${stock.high52} / ₹${stock.low52}`, highlight: false },
    { label: 'Stock P/E', value: `${stock.pe}x`, highlight: stock.pe < 25 },
    { label: 'Book Value (P/B)', value: `${stock.pb}x`, highlight: false },
    { label: 'ROCE %', value: `${stock.roce}%`, highlight: stock.roce >= 20 },
    { label: 'ROE %', value: `${stock.roe}%`, highlight: stock.roe >= 18 },
    { label: 'Dividend Yield', value: `${stock.divYield}%`, highlight: stock.divYield >= 1.5 },
    { label: 'Debt to Equity', value: `${stock.debtToEquity}`, highlight: stock.debtToEquity < 0.5 },
    { label: 'EPS (TTM)', value: `₹${stock.eps}`, highlight: false },
    { label: 'Beta (Volatility)', value: `${stock.beta}`, highlight: false },
    { label: 'Face Value', value: `₹1.00`, highlight: false },
  ];

  return (
    <div className="bg-[#121824] border border-[#1E293B] rounded-xl p-4 shadow-lg">
      <div className="flex items-center justify-between pb-3 border-b border-[#1E293B] mb-3">
        <div className="flex items-center gap-2">
          <Activity className="w-4 h-4 text-sky-400" />
          <h3 className="font-bold text-slate-100 text-sm">Key Valuation & Quality Ratios</h3>
        </div>
        <span className="text-[11px] px-2 py-0.5 rounded bg-sky-950 text-sky-400 border border-sky-800/50 font-mono">
          {stock.industry}
        </span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
        {ratios.map((r, i) => (
          <div key={i} className="bg-[#0E131F] border border-[#1E293B]/70 p-2.5 rounded-lg hover:border-slate-600 transition">
            <div className="text-[11px] text-slate-400 mb-1">{r.label}</div>
            <div className={`font-mono font-bold text-sm ${r.highlight ? 'text-emerald-400' : 'text-slate-100'}`}>
              {r.value}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
