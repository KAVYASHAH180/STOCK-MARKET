import React, { useState } from 'react';
import { CompanyFinancials, FinancialStatementRow } from '../../types/stock';
import { COMPANY_FINANCIALS } from '../../data/financialsData';
import { Table, FileSpreadsheet, Download, ChevronRight } from 'lucide-react';

interface FinancialsViewProps {
  symbol: string;
}

export const FinancialsView: React.FC<FinancialsViewProps> = ({ symbol }) => {
  const [statementTab, setStatementTab] = useState<'income' | 'balance' | 'cashflow'>('income');

  // Fallback to default RELIANCE data if specific company data is pending
  const financials: CompanyFinancials = COMPANY_FINANCIALS[symbol] || COMPANY_FINANCIALS['RELIANCE'];

  const rows: FinancialStatementRow[] = 
    statementTab === 'income' ? financials.incomeStatement :
    statementTab === 'balance' ? financials.balanceSheet :
    financials.cashFlow;

  const tabTitle = 
    statementTab === 'income' ? 'Profit & Loss Statement (Consolidated)' :
    statementTab === 'balance' ? 'Balance Sheet (Consolidated)' :
    'Cash Flow Statement (Consolidated)';

  return (
    <div className="bg-[#121824] border border-[#1E293B] rounded-xl overflow-hidden shadow-xl">
      {/* Header & Tabs */}
      <div className="p-4 bg-[#0E131F] border-b border-[#1E293B] flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-2">
          <FileSpreadsheet className="w-5 h-5 text-sky-400" />
          <div>
            <h3 className="font-bold text-slate-100 text-sm">{tabTitle}</h3>
            <p className="text-[11px] text-slate-400">Values reported in ₹ Crores (INR Cr)</p>
          </div>
        </div>

        <div className="flex items-center gap-1 bg-[#161F30] p-1 rounded-lg border border-[#2B384E]">
          <button
            onClick={() => setStatementTab('income')}
            className={`px-3 py-1 text-xs font-semibold rounded-md transition ${
              statementTab === 'income' ? 'bg-sky-500 text-slate-950 shadow-sm' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Profit & Loss
          </button>
          <button
            onClick={() => setStatementTab('balance')}
            className={`px-3 py-1 text-xs font-semibold rounded-md transition ${
              statementTab === 'balance' ? 'bg-sky-500 text-slate-950 shadow-sm' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Balance Sheet
          </button>
          <button
            onClick={() => setStatementTab('cashflow')}
            className={`px-3 py-1 text-xs font-semibold rounded-md transition ${
              statementTab === 'cashflow' ? 'bg-sky-500 text-slate-950 shadow-sm' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Cash Flows
          </button>
        </div>
      </div>

      {/* Financial Statement Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-xs text-left border-collapse">
          <thead>
            <tr className="bg-[#0B0E14] text-slate-400 border-b border-[#1E293B] font-mono">
              <th className="p-3 pl-4 font-semibold text-slate-300 min-w-[220px] sticky left-0 bg-[#0B0E14] z-10">
                Metric / Period
              </th>
              {financials.years.map(y => (
                <th key={y} className="p-3 text-right font-semibold min-w-[95px] whitespace-nowrap">
                  {y}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#1E293B]/60 font-mono">
            {rows.map((row, idx) => {
              const isHighlight = row.metric.includes('Net Profit') || row.metric.includes('Sales') || row.metric.includes('Operating Profit');
              return (
                <tr
                  key={idx}
                  className={`hover:bg-[#1A2234]/70 transition duration-150 ${
                    isHighlight ? 'bg-[#161F30]/40 font-bold' : ''
                  }`}
                >
                  <td className="p-3 pl-4 text-slate-200 font-sans sticky left-0 bg-[#121824] z-10 border-r border-[#1E293B]/40">
                    <div className="flex items-center gap-1.5">
                      <ChevronRight className="w-3 h-3 text-slate-500" />
                      <span>{row.metric}</span>
                    </div>
                  </td>
                  {financials.years.map(year => {
                    const val = row.values[year];
                    const isPositive = typeof val === 'number' && val >= 0;
                    return (
                      <td
                        key={year}
                        className={`p-3 text-right ${
                          typeof val === 'number' && val < 0
                            ? 'text-red-400'
                            : isHighlight
                            ? 'text-emerald-400'
                            : 'text-slate-300'
                        }`}
                      >
                        {typeof val === 'number'
                          ? val.toLocaleString('en-IN')
                          : val ?? '-'}
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
