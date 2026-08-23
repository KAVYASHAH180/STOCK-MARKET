import React, { useState } from 'react';
import { PortfolioHolding } from '../../types/portfolio';
import { StockQuote } from '../../types/stock';
import { StorageService } from '../../services/storageService';
import { TaxEstimator } from './TaxEstimator';
import { SipSimulator } from './SipSimulator';
import { AssetAllocation } from './AssetAllocation';
import { 
  Briefcase, 
  PlusCircle, 
  Trash2, 
  TrendingUp, 
  TrendingDown, 
  ShieldCheck, 
  PieChart, 
  Calculator, 
  Receipt,
  X
} from 'lucide-react';

interface PortfolioManagerProps {
  holdings: PortfolioHolding[];
  onUpdateHoldings: (holdings: PortfolioHolding[]) => void;
  stockQuotes: Map<string, StockQuote>;
  availableStocks: StockQuote[];
  onSelectStock: (stock: StockQuote) => void;
}

export const PortfolioManager: React.FC<PortfolioManagerProps> = ({
  holdings,
  onUpdateHoldings,
  stockQuotes,
  availableStocks,
  onSelectStock,
}) => {
  const [activeSubTab, setActiveSubTab] = useState<'holdings' | 'tax' | 'sip' | 'allocation'>('holdings');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  // New Holding Form State
  const [newSymbol, setNewSymbol] = useState('RELIANCE');
  const [newQty, setNewQty] = useState(10);
  const [newBuyPrice, setNewBuyPrice] = useState(3000);
  const [newBuyDate, setNewBuyDate] = useState('2024-06-01');

  // Compute Portfolio Metrics
  let totalInvested = 0;
  let totalCurrentValue = 0;
  let totalTodaysPnl = 0;

  holdings.forEach(h => {
    const quote = stockQuotes.get(h.symbol);
    const cmp = quote ? quote.ltp : h.avgBuyPrice;
    const invested = h.avgBuyPrice * h.quantity;
    const current = cmp * h.quantity;
    const dayChange = quote ? quote.change * h.quantity : 0;

    totalInvested += invested;
    totalCurrentValue += current;
    totalTodaysPnl += dayChange;
  });

  const totalPnl = totalCurrentValue - totalInvested;
  const totalPnlPercent = totalInvested > 0 ? (totalPnl / totalInvested) * 100 : 0;
  const todaysPnlPercent = totalCurrentValue > 0 ? (totalTodaysPnl / (totalCurrentValue - totalTodaysPnl)) * 100 : 0;

  const handleAddHolding = (e: React.FormEvent) => {
    e.preventDefault();
    const stockInfo = availableStocks.find(s => s.symbol === newSymbol);
    if (!stockInfo) return;

    const newHolding: PortfolioHolding = {
      id: Date.now().toString(),
      symbol: stockInfo.symbol,
      name: stockInfo.name,
      quantity: Number(newQty),
      avgBuyPrice: Number(newBuyPrice),
      buyDate: newBuyDate,
      exchange: stockInfo.exchange,
      sector: stockInfo.sector,
      marketCapCategory: stockInfo.marketCapCategory,
    };

    const updated = [...holdings, newHolding];
    onUpdateHoldings(updated);
    StorageService.saveHoldings(updated);
    setIsAddModalOpen(false);
  };

  const handleDeleteHolding = (id: string) => {
    const updated = holdings.filter(h => h.id !== id);
    onUpdateHoldings(updated);
    StorageService.saveHoldings(updated);
  };

  return (
    <div className="flex flex-col gap-4">
      {/* Portfolio Top KPI Ribbon */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-[#121824] border border-[#1E293B] p-4 rounded-xl shadow-lg">
          <div className="text-xs text-slate-400 font-medium">Total Portfolio Value</div>
          <div className="text-2xl font-black text-slate-100 font-mono mt-1">
            ₹{totalCurrentValue.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </div>
          <div className="text-xs text-slate-500 font-mono mt-1">
            Invested: ₹{totalInvested.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
          </div>
        </div>

        <div className="bg-[#121824] border border-[#1E293B] p-4 rounded-xl shadow-lg">
          <div className="text-xs text-slate-400 font-medium">Overall Net Gain / Loss</div>
          <div className={`text-2xl font-black font-mono mt-1 flex items-center gap-1 ${totalPnl >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
            {totalPnl >= 0 ? '+' : ''}₹{totalPnl.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </div>
          <div className={`text-xs font-mono font-bold mt-1 ${totalPnl >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
            {totalPnl >= 0 ? '+' : ''}{totalPnlPercent.toFixed(2)}% Return
          </div>
        </div>

        <div className="bg-[#121824] border border-[#1E293B] p-4 rounded-xl shadow-lg">
          <div className="text-xs text-slate-400 font-medium">Day&apos;s Gain / Loss</div>
          <div className={`text-2xl font-black font-mono mt-1 ${totalTodaysPnl >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
            {totalTodaysPnl >= 0 ? '+' : ''}₹{totalTodaysPnl.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
          </div>
          <div className={`text-xs font-mono font-bold mt-1 ${totalTodaysPnl >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
            {totalTodaysPnl >= 0 ? '+' : ''}{todaysPnlPercent.toFixed(2)}% Today
          </div>
        </div>

        <div className="bg-[#121824] border border-[#1E293B] p-4 rounded-xl shadow-lg flex flex-col justify-between">
          <div>
            <div className="text-xs text-slate-400 font-medium">Risk & Sharpe Ratio</div>
            <div className="text-xl font-bold text-sky-400 font-mono mt-1">
              Sharpe: 1.64 <span className="text-xs text-slate-400 font-normal">| Beta: 0.96</span>
            </div>
          </div>
          <div className="text-[11px] text-emerald-400 font-semibold flex items-center gap-1 mt-1">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Diversification Score: 92/100</span>
          </div>
        </div>
      </div>

      {/* Sub-Tabs Bar */}
      <div className="flex items-center justify-between bg-[#0E131F] border border-[#1E293B] p-1.5 rounded-xl flex-wrap gap-2">
        <div className="flex items-center gap-1">
          <button
            onClick={() => setActiveSubTab('holdings')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
              activeSubTab === 'holdings' ? 'bg-sky-500 text-slate-950 shadow-xs' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Briefcase className="w-3.5 h-3.5" />
            <span>Holdings ({holdings.length})</span>
          </button>

          <button
            onClick={() => setActiveSubTab('tax')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
              activeSubTab === 'tax' ? 'bg-sky-500 text-slate-950 shadow-xs' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Receipt className="w-3.5 h-3.5" />
            <span>Tax Estimator (STCG / LTCG)</span>
          </button>

          <button
            onClick={() => setActiveSubTab('sip')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
              activeSubTab === 'sip' ? 'bg-sky-500 text-slate-950 shadow-xs' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Calculator className="w-3.5 h-3.5" />
            <span>SIP Wealth Simulator</span>
          </button>

          <button
            onClick={() => setActiveSubTab('allocation')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
              activeSubTab === 'allocation' ? 'bg-sky-500 text-slate-950 shadow-xs' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <PieChart className="w-3.5 h-3.5" />
            <span>Asset Allocation</span>
          </button>
        </div>

        {activeSubTab === 'holdings' && (
          <button
            onClick={() => setIsAddModalOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-bold shadow-md transition"
          >
            <PlusCircle className="w-3.5 h-3.5" />
            <span>Add Stock / Trade</span>
          </button>
        )}
      </div>

      {/* Main SubTab Content */}
      {activeSubTab === 'holdings' && (
        <div className="bg-[#121824] border border-[#1E293B] rounded-xl overflow-hidden shadow-xl">
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left border-collapse font-mono">
              <thead>
                <tr className="bg-[#0B0E14] text-slate-400 border-b border-[#1E293B]">
                  <th className="p-3 pl-4 font-semibold text-slate-300 font-sans">Stock Holding</th>
                  <th className="p-3 text-right font-semibold">Qty</th>
                  <th className="p-3 text-right font-semibold">Avg Price</th>
                  <th className="p-3 text-right font-semibold">LTP (₹)</th>
                  <th className="p-3 text-right font-semibold">Current Val</th>
                  <th className="p-3 text-right font-semibold">Invested Val</th>
                  <th className="p-3 text-right font-semibold">Total P&L</th>
                  <th className="p-3 text-right font-semibold">Day&apos;s Gain</th>
                  <th className="p-3 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1E293B]/60">
                {holdings.map(h => {
                  const quote = stockQuotes.get(h.symbol);
                  const currentPrice = quote ? quote.ltp : h.avgBuyPrice;
                  const investedVal = h.avgBuyPrice * h.quantity;
                  const currentVal = currentPrice * h.quantity;
                  const pnl = currentVal - investedVal;
                  const pnlPercent = investedVal > 0 ? (pnl / investedVal) * 100 : 0;
                  const dayPnl = quote ? quote.change * h.quantity : 0;
                  const isProfit = pnl >= 0;

                  return (
                    <tr key={h.id} className="hover:bg-[#1A2234] transition">
                      <td className="p-3 pl-4 font-sans">
                        <div
                          onClick={() => quote && onSelectStock(quote)}
                          className="font-bold text-slate-100 cursor-pointer hover:text-sky-400 flex items-center gap-1.5"
                        >
                          <span>{h.symbol}</span>
                          <span className="text-[10px] px-1 py-0.2 bg-[#1E293B] text-slate-400 rounded font-mono">
                            {h.exchange}
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-400 truncate max-w-[180px]">{h.name}</div>
                      </td>
                      <td className="p-3 text-right font-bold text-slate-200">{h.quantity}</td>
                      <td className="p-3 text-right">₹{h.avgBuyPrice.toFixed(2)}</td>
                      <td className="p-3 text-right font-bold text-slate-100">
                        ₹{currentPrice.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                      </td>
                      <td className="p-3 text-right font-bold text-slate-100">
                        ₹{currentVal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                      </td>
                      <td className="p-3 text-right text-slate-400">
                        ₹{investedVal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                      </td>
                      <td className={`p-3 text-right font-bold ${isProfit ? 'text-emerald-400' : 'text-red-400'}`}>
                        {isProfit ? '+' : ''}₹{pnl.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                        <div className="text-[10px]">
                          ({isProfit ? '+' : ''}{pnlPercent.toFixed(2)}%)
                        </div>
                      </td>
                      <td className={`p-3 text-right font-semibold ${dayPnl >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                        {dayPnl >= 0 ? '+' : ''}₹{dayPnl.toFixed(2)}
                      </td>
                      <td className="p-3 text-right">
                        <button
                          onClick={() => handleDeleteHolding(h.id)}
                          className="p-1 text-slate-500 hover:text-red-400 hover:bg-red-950/40 rounded transition"
                          title="Delete holding"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeSubTab === 'tax' && (
        <TaxEstimator holdings={holdings} stockQuotes={stockQuotes} />
      )}

      {activeSubTab === 'sip' && (
        <SipSimulator />
      )}

      {activeSubTab === 'allocation' && (
        <AssetAllocation holdings={holdings} stockQuotes={stockQuotes} />
      )}

      {/* Add Holding Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-[#121824] border border-[#2A374F] rounded-xl w-full max-w-md shadow-2xl p-5">
            <div className="flex items-center justify-between pb-3 border-b border-[#1E293B] mb-4">
              <h3 className="font-bold text-slate-100 text-sm flex items-center gap-2">
                <PlusCircle className="w-4 h-4 text-emerald-400" />
                <span>Add Portfolio Trade (NSE / BSE)</span>
              </h3>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleAddHolding} className="space-y-3.5 text-xs">
              <div>
                <label className="block text-slate-300 font-medium mb-1">Select Stock:</label>
                <select
                  value={newSymbol}
                  onChange={e => {
                    setNewSymbol(e.target.value);
                    const match = availableStocks.find(s => s.symbol === e.target.value);
                    if (match) setNewBuyPrice(match.ltp);
                  }}
                  className="w-full bg-[#0E131F] border border-[#1E293B] rounded-lg p-2 text-slate-100 font-medium focus:outline-none focus:border-sky-400"
                >
                  {availableStocks.map(s => (
                    <option key={s.symbol} value={s.symbol}>
                      {s.symbol} - {s.name} (₹{s.ltp})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Quantity:</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={newQty}
                    onChange={e => setNewQty(Number(e.target.value))}
                    className="w-full bg-[#0E131F] border border-[#1E293B] rounded-lg p-2 text-slate-100 font-mono focus:outline-none focus:border-sky-400"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-medium mb-1">Buy Price (₹):</label>
                  <input
                    type="number"
                    step="0.05"
                    min="0.1"
                    required
                    value={newBuyPrice}
                    onChange={e => setNewBuyPrice(Number(e.target.value))}
                    className="w-full bg-[#0E131F] border border-[#1E293B] rounded-lg p-2 text-slate-100 font-mono focus:outline-none focus:border-sky-400"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-medium mb-1">Purchase Date:</label>
                <input
                  type="date"
                  required
                  value={newBuyDate}
                  onChange={e => setNewBuyDate(e.target.value)}
                  className="w-full bg-[#0E131F] border border-[#1E293B] rounded-lg p-2 text-slate-100 font-mono focus:outline-none focus:border-sky-400"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-3 py-1.5 rounded-lg bg-[#1E293B] text-slate-300 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold transition shadow-md"
                >
                  Confirm & Add
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
