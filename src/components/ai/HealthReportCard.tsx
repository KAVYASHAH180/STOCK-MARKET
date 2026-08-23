import React from 'react';
import { StockQuote } from '../../types/stock';
import { AIInsightsEngine } from '../../services/aiInsightsEngine';
import { 
  Bot, 
  Award, 
  TrendingUp, 
  ShieldCheck, 
  AlertTriangle, 
  CheckCircle, 
  DollarSign, 
  Flame, 
  Layers 
} from 'lucide-react';

interface HealthReportCardProps {
  stock: StockQuote;
}

export const HealthReportCard: React.FC<HealthReportCardProps> = ({ stock }) => {
  const report = AIInsightsEngine.generateHealthReport(stock);

  const getGradeColor = (grade: string) => {
    if (grade.startsWith('A')) return 'bg-emerald-500 text-slate-950 border-emerald-400';
    if (grade.startsWith('B')) return 'bg-sky-500 text-slate-950 border-sky-400';
    if (grade.startsWith('C')) return 'bg-amber-500 text-slate-950 border-amber-400';
    return 'bg-red-500 text-white border-red-400';
  };

  return (
    <div className="bg-[#121824] border border-[#1E293B] rounded-xl p-5 shadow-2xl flex flex-col gap-5">
      {/* Header Banner with Overall Score & Grade */}
      <div className="bg-gradient-to-r from-[#161F30] to-[#0E131F] border border-[#2A374F] rounded-xl p-4 flex items-center justify-between flex-wrap gap-4">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-sky-500/10 border border-sky-500/30 rounded-xl text-sky-400">
            <Bot className="w-7 h-7" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-black text-slate-100">{stock.name}</h2>
              <span className="text-xs px-2 py-0.5 rounded bg-[#1E293B] text-sky-400 font-mono font-bold">
                {stock.symbol}
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">{report.summary}</p>
          </div>
        </div>

        {/* Grade Badge */}
        <div className="flex items-center gap-3">
          <div className="text-right font-mono">
            <div className="text-[10px] text-slate-400 uppercase">Health Score</div>
            <div className="text-xl font-black text-slate-100">{report.overallScore} / 100</div>
          </div>
          <div className={`w-14 h-14 rounded-2xl flex items-center justify-center font-black text-2xl border-2 shadow-lg ${getGradeColor(report.overallGrade)}`}>
            {report.overallGrade}
          </div>
        </div>
      </div>

      {/* "Why Did This Stock Move Today?" AI Narrative */}
      <div className="bg-sky-950/20 border border-sky-800/40 rounded-xl p-4 flex items-start gap-3">
        <Flame className="w-5 h-5 text-sky-400 shrink-0 mt-0.5" />
        <div>
          <h4 className="font-bold text-sky-300 text-xs uppercase tracking-wider mb-1">
            Why Did {stock.symbol} Move Today?
          </h4>
          <p className="text-xs text-slate-300 leading-relaxed font-sans">
            {report.todayMoveExplanation}
          </p>
        </div>
      </div>

      {/* 4 Multi-Dimensional Pillars */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* 1. Technical Health */}
        <div className="bg-[#0E131F] border border-[#1E293B] p-4 rounded-xl flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-2 border-b border-[#1E293B] mb-2.5">
              <div className="flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-sky-400" />
                <h4 className="font-bold text-slate-200 text-xs">Technical Momentum</h4>
              </div>
              <span className="text-xs font-mono font-bold text-sky-400 bg-sky-950 px-2 py-0.5 rounded border border-sky-800/40">
                {report.technicalSignal} ({report.technicalScore}/100)
              </span>
            </div>
            <ul className="space-y-1.5 text-xs text-slate-400">
              {report.technicalNotes.map((note, idx) => (
                <li key={idx} className="flex items-start gap-1.5">
                  <span className="text-sky-400 mt-0.5">•</span>
                  <span>{note}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* 2. Fundamental Quality */}
        <div className="bg-[#0E131F] border border-[#1E293B] p-4 rounded-xl flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-2 border-b border-[#1E293B] mb-2.5">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <h4 className="font-bold text-slate-200 text-xs">Fundamental Quality</h4>
              </div>
              <span className="text-xs font-mono font-bold text-emerald-400 bg-emerald-950 px-2 py-0.5 rounded border border-emerald-800/40">
                {report.fundamentalSignal} ({report.fundamentalScore}/100)
              </span>
            </div>
            <ul className="space-y-1.5 text-xs text-slate-400">
              {report.fundamentalNotes.map((note, idx) => (
                <li key={idx} className="flex items-start gap-1.5">
                  <span className="text-emerald-400 mt-0.5">•</span>
                  <span>{note}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* 3. Valuation Verdict */}
        <div className="bg-[#0E131F] border border-[#1E293B] p-4 rounded-xl flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-2 border-b border-[#1E293B] mb-2.5">
              <div className="flex items-center gap-2">
                <DollarSign className="w-4 h-4 text-amber-400" />
                <h4 className="font-bold text-slate-200 text-xs">Valuation & Pricing</h4>
              </div>
              <span className="text-xs font-mono font-bold text-amber-400 bg-amber-950 px-2 py-0.5 rounded border border-amber-800/40">
                {report.valuationSignal} ({report.valuationScore}/100)
              </span>
            </div>
            <ul className="space-y-1.5 text-xs text-slate-400">
              {report.valuationNotes.map((note, idx) => (
                <li key={idx} className="flex items-start gap-1.5">
                  <span className="text-amber-400 mt-0.5">•</span>
                  <span>{note}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* 4. Promoter & Institutional Backing */}
        <div className="bg-[#0E131F] border border-[#1E293B] p-4 rounded-xl flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-2 border-b border-[#1E293B] mb-2.5">
              <div className="flex items-center gap-2">
                <Layers className="w-4 h-4 text-purple-400" />
                <h4 className="font-bold text-slate-200 text-xs">Promoter & Institutional Backing</h4>
              </div>
              <span className="text-xs font-mono font-bold text-purple-400 bg-purple-950 px-2 py-0.5 rounded border border-purple-800/40">
                {report.promoterSignal} ({report.promoterScore}/100)
              </span>
            </div>
            <ul className="space-y-1.5 text-xs text-slate-400">
              {report.promoterNotes.map((note, idx) => (
                <li key={idx} className="flex items-start gap-1.5">
                  <span className="text-purple-400 mt-0.5">•</span>
                  <span>{note}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Catalysts & Key Risks */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
        {/* Growth Catalysts */}
        <div className="bg-[#0E131F] border border-[#1E293B] p-4 rounded-xl">
          <h4 className="font-bold text-emerald-400 flex items-center gap-1.5 mb-2.5">
            <CheckCircle className="w-4 h-4" />
            <span>Growth Catalysts</span>
          </h4>
          <ul className="space-y-1.5 text-slate-300">
            {report.catalysts.map((c, i) => (
              <li key={i} className="flex items-start gap-2">
                <span className="text-emerald-400">✓</span>
                <span>{c}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Key Risk Factors */}
        <div className="bg-[#0E131F] border border-[#1E293B] p-4 rounded-xl">
          <h4 className="font-bold text-amber-400 flex items-center gap-1.5 mb-2.5">
            <AlertTriangle className="w-4 h-4" />
            <span>Key Risk Factors</span>
          </h4>
          <ul className="space-y-1.5 text-slate-300">
            {report.risks.map((r, i) => (
              <li key={i} className="flex items-start gap-2">
                <span className="text-amber-400">⚠️</span>
                <span>{r}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
};
