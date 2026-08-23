import { StockQuote } from './stock';

export interface ScreenerFilterPreset {
  id: string;
  name: string;
  category: 'Valuation' | 'Momentum' | 'Quality' | 'Dividends' | 'Institutional';
  description: string;
  predicate: (stock: StockQuote) => boolean;
}

export interface ScreenerCriteria {
  minMarketCapCr?: number;
  maxMarketCapCr?: number;
  minPe?: number;
  maxPe?: number;
  minRoce?: number;
  minRoe?: number;
  maxDebtToEquity?: number;
  minDivYield?: number;
  minChangePercent?: number;
  maxChangePercent?: number;
  sector?: string;
  category?: string;
}

export interface AIStockHealthReport {
  symbol: string;
  overallGrade: 'A+' | 'A' | 'B+' | 'B' | 'C' | 'D';
  overallScore: number; // 0-100
  summary: string;
  technicalScore: number;
  technicalSignal: 'Strong Bullish' | 'Bullish' | 'Neutral' | 'Bearish' | 'Strong Bearish';
  technicalNotes: string[];
  fundamentalScore: number;
  fundamentalSignal: 'Excellent' | 'Good' | 'Fair' | 'Weak';
  fundamentalNotes: string[];
  valuationScore: number;
  valuationSignal: 'Undervalued' | 'Fairly Valued' | 'Premium / Expensive';
  valuationNotes: string[];
  promoterScore: number;
  promoterSignal: 'High Conviction' | 'Stable' | 'Caution (Pledged/Selling)';
  promoterNotes: string[];
  todayMoveExplanation: string;
  risks: string[];
  catalysts: string[];
}
