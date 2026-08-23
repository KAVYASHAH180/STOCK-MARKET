import React, { useState } from 'react';
import { TaxEngine } from '../../services/taxEngine';
import { Calculator, TrendingUp, Sparkles } from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, Legend } from 'recharts';

export const SipSimulator: React.FC = () => {
  const [monthlyAmount, setMonthlyAmount] = useState<number>(15000);
  const [expectedCagr, setExpectedCagr] = useState<number>(14);
  const [timeHorizonYears, setTimeHorizonYears] = useState<number>(10);
  const [stepUpPercent, setStepUpPercent] = useState<number>(10);

  const projection = TaxEngine.calculateSipProjection(
    monthlyAmount,
    expectedCagr,
    timeHorizonYears,
    stepUpPercent
  );

  const finalYear = projection[projection.length - 1];

  return (
    <div className="bg-[#121824] border border-[#1E293B] rounded-xl p-4 shadow-xl flex flex-col gap-4">
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-[#1E293B]">
        <div className="flex items-center gap-2">
          <Calculator className="w-5 h-5 text-emerald-400" />
          <div>
            <h3 className="font-bold text-slate-100 text-sm">Systematic Investment Plan (SIP) What-If Simulator</h3>
            <p className="text-xs text-slate-400">Model long-term compounding returns on NIFTY / Indian equities with step-up CAGR</p>
          </div>
        </div>
        <span className="text-xs font-mono font-bold text-emerald-400 bg-emerald-950 px-2.5 py-1 rounded border border-emerald-800/50">
          Compounding Engine
        </span>
      </div>

      {/* Input Sliders & Controls */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 bg-[#0E131F] p-3.5 rounded-lg border border-[#1E293B] text-xs">
        <div>
          <div className="flex justify-between text-slate-400 mb-1">
            <span>Monthly SIP:</span>
            <strong className="text-slate-100 font-mono">₹{monthlyAmount.toLocaleString('en-IN')}</strong>
          </div>
          <input
            type="range"
            min="1000"
            max="100000"
            step="1000"
            value={monthlyAmount}
            onChange={e => setMonthlyAmount(Number(e.target.value))}
            className="w-full accent-sky-500"
          />
        </div>

        <div>
          <div className="flex justify-between text-slate-400 mb-1">
            <span>Expected CAGR:</span>
            <strong className="text-emerald-400 font-mono">{expectedCagr}% p.a.</strong>
          </div>
          <input
            type="range"
            min="6"
            max="25"
            step="0.5"
            value={expectedCagr}
            onChange={e => setExpectedCagr(Number(e.target.value))}
            className="w-full accent-emerald-500"
          />
        </div>

        <div>
          <div className="flex justify-between text-slate-400 mb-1">
            <span>Time Horizon:</span>
            <strong className="text-amber-400 font-mono">{timeHorizonYears} Years</strong>
          </div>
          <input
            type="range"
            min="1"
            max="25"
            step="1"
            value={timeHorizonYears}
            onChange={e => setTimeHorizonYears(Number(e.target.value))}
            className="w-full accent-amber-500"
          />
        </div>

        <div>
          <div className="flex justify-between text-slate-400 mb-1">
            <span>Annual Step-up:</span>
            <strong className="text-purple-400 font-mono">{stepUpPercent}%</strong>
          </div>
          <input
            type="range"
            min="0"
            max="20"
            step="1"
            value={stepUpPercent}
            onChange={e => setStepUpPercent(Number(e.target.value))}
            className="w-full accent-purple-500"
          />
        </div>
      </div>

      {/* Projection Summary Cards */}
      {finalYear && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 font-mono">
          <div className="bg-[#0E131F] p-3 rounded-lg border border-[#1E293B]">
            <div className="text-xs text-slate-400 font-sans">Total Invested Capital</div>
            <div className="text-xl font-bold text-slate-200 mt-1">
              ₹{(finalYear.investedAmount / 100000).toFixed(2)} Lakh
            </div>
            <div className="text-[11px] text-slate-500 mt-0.5">₹{finalYear.investedAmount.toLocaleString('en-IN')}</div>
          </div>

          <div className="bg-[#0E131F] p-3 rounded-lg border border-[#1E293B]">
            <div className="text-xs text-slate-400 font-sans">Estimated Wealth Gain</div>
            <div className="text-xl font-bold text-emerald-400 mt-1">
              +₹{(finalYear.estimatedReturns / 100000).toFixed(2)} Lakh
            </div>
            <div className="text-[11px] text-slate-500 mt-0.5">₹{finalYear.estimatedReturns.toLocaleString('en-IN')}</div>
          </div>

          <div className="bg-gradient-to-br from-emerald-950/40 to-[#121824] p-3 rounded-lg border border-emerald-700/40">
            <div className="text-xs text-emerald-300 font-sans flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              <span>Projected Corpus ({timeHorizonYears}Y)</span>
            </div>
            <div className="text-2xl font-black text-emerald-400 mt-1">
              ₹{(finalYear.totalValue / 10000000).toFixed(2)} Crore
            </div>
            <div className="text-[11px] text-slate-400 mt-0.5 font-sans">
              ₹{finalYear.totalValue.toLocaleString('en-IN')}
            </div>
          </div>
        </div>
      )}

      {/* Area Growth Chart */}
      <div className="h-64 w-full bg-[#0E131F] p-2 rounded-lg border border-[#1E293B]">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={projection} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
            <XAxis dataKey="year" stroke="#64748B" fontSize={11} tickFormatter={v => `Yr ${v}`} />
            <YAxis
              stroke="#64748B"
              fontSize={11}
              tickFormatter={v => `₹${(v / 100000).toFixed(0)}L`}
            />
            <Tooltip
              contentStyle={{ backgroundColor: '#121824', borderColor: '#1E293B', borderRadius: 8, fontSize: 12 }}
              formatter={(value: any) => [`₹${Number(value).toLocaleString('en-IN')}`, '']}
              labelFormatter={label => `Year ${label}`}
            />
            <Legend wrapperStyle={{ fontSize: 11, paddingTop: 4 }} />
            <Area type="monotone" dataKey="totalValue" name="Total Corpus" stroke="#10B981" fill="#10B981" fillOpacity={0.25} />
            <Area type="monotone" dataKey="investedAmount" name="Invested Capital" stroke="#38BDF8" fill="#38BDF8" fillOpacity={0.15} />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
