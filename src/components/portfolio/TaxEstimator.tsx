import React from 'react';
import { PortfolioHolding } from '../../types/portfolio';
import { StockQuote } from '../../types/stock';
import { TaxEngine } from '../../services/taxEngine';
import { Receipt, Info, ShieldAlert, CheckCircle2 } from 'lucide-react';

interface TaxEstimatorProps {
  holdings: PortfolioHolding[];
  stockQuotes: Map<string, StockQuote>;
}

export const TaxEstimator: React.FC<TaxEstimatorProps> = ({ holdings, stockQuotes }) => {
  const tax = TaxEngine.calculateIndianCapitalGains(holdings, stockQuotes);

  return (
    <div className="bg-[#121824] border border-[#1E293B] rounded-xl p-4 shadow-xl flex flex-col gap-4">
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-[#1E293B]">
        <div className="flex items-center gap-2">
          <Receipt className="w-5 h-5 text-amber-400" />
          <div>
            <h3 className="font-bold text-slate-100 text-sm">Indian Capital Gains Tax Estimator (FY 2024-25 / 2025-26)</h3>
            <p className="text-xs text-slate-400">Calculated per Union Budget revised equity tax provisions</p>
          </div>
        </div>
        <span className="text-[11px] px-2 py-0.5 rounded bg-amber-950 text-amber-300 border border-amber-800/50 font-mono">
          Income Tax Act Sec 111A & 112A
        </span>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 font-mono">
        {/* STCG Card */}
        <div className="bg-[#0E131F] p-3.5 rounded-lg border border-[#1E293B]">
          <div className="flex items-center justify-between text-xs text-slate-400 font-sans mb-1">
            <span>STCG (&lt; 12 Months)</span>
            <span className="text-amber-400 font-bold font-mono">20% Flat</span>
          </div>
          <div className="text-lg font-bold text-slate-100">
            ₹{tax.stcgGains.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
          </div>
          <div className="text-xs text-red-400 mt-2 pt-2 border-t border-[#1E293B] flex justify-between">
            <span>Estimated STCG Tax:</span>
            <strong>₹{tax.stcgTax.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</strong>
          </div>
        </div>

        {/* LTCG Card */}
        <div className="bg-[#0E131F] p-3.5 rounded-lg border border-[#1E293B]">
          <div className="flex items-center justify-between text-xs text-slate-400 font-sans mb-1">
            <span>LTCG (&ge; 12 Months)</span>
            <span className="text-emerald-400 font-bold font-mono">12.5% Tax</span>
          </div>
          <div className="text-lg font-bold text-slate-100">
            ₹{tax.ltcgGains.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
          </div>
          <div className="text-[11px] text-slate-400 mt-1 font-sans">
            Exemption Applied: ₹{tax.ltcgExemption.toLocaleString('en-IN')}
          </div>
          <div className="text-xs text-red-400 mt-1 pt-1.5 border-t border-[#1E293B] flex justify-between">
            <span>Taxable LTCG ({tax.taxableLtcg > 0 ? `₹${tax.taxableLtcg.toLocaleString('en-IN')}` : 'Nil'}):</span>
            <strong>₹{tax.ltcgTax.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</strong>
          </div>
        </div>

        {/* Total Tax Liability */}
        <div className="bg-gradient-to-br from-[#1E293B] to-[#121824] p-3.5 rounded-lg border border-slate-700 flex flex-col justify-between">
          <div className="text-xs text-slate-300 font-sans">Total Estimated Tax Liability</div>
          <div className="text-2xl font-black text-amber-400 my-1">
            ₹{tax.totalTaxLiability.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
          </div>
          <div className="text-[11px] text-slate-400 font-sans">
            Applies upon realized redemption of current portfolio holdings.
          </div>
        </div>
      </div>

      {/* Informational Guidance Box */}
      <div className="bg-[#0B0E14] border border-[#1E293B] p-3 rounded-lg text-xs text-slate-400 flex items-start gap-2.5">
        <Info className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <p className="text-slate-300 font-semibold">Tax Law Quick Reference (Budget 2024 Reforms):</p>
          <ul className="list-disc pl-4 space-y-0.5 text-slate-400 text-[11px]">
            <li><strong>STCG (Sec 111A)</strong>: Increased from 15% to <strong>20%</strong> for listed equity shares.</li>
            <li><strong>LTCG (Sec 112A)</strong>: Increased from 10% to <strong>12.5%</strong>, with the basic annual exemption raised from ₹1.00 Lakh to <strong>₹1.25 Lakh</strong>.</li>
            <li>STT (Securities Transaction Tax) is automatically collected by brokers at the time of trade execution.</li>
          </ul>
        </div>
      </div>
    </div>
  );
};
