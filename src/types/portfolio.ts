export interface PortfolioHolding {
  id: string;
  symbol: string;
  name: string;
  quantity: number;
  avgBuyPrice: number;
  buyDate: string; // ISO date 'YYYY-MM-DD'
  exchange: 'NSE' | 'BSE';
  sector: string;
  marketCapCategory: 'Large' | 'Mid' | 'Small';
}

export interface PortfolioSummary {
  totalInvested: number;
  currentValue: number;
  totalPnl: number;
  totalPnlPercent: number;
  todaysPnl: number;
  todaysPnlPercent: number;
  holdingsCount: number;
  sharpeRatio: number;
  portfolioBeta: number;
  volatility: number;
  diversificationScore: number; // 0 - 100
}

export interface TaxBreakdown {
  stcgGains: number;
  stcgTax: number; // 20% flat
  ltcgGains: number;
  ltcgExemption: number; // ₹1,25,000
  taxableLtcg: number;
  ltcgTax: number; // 12.5%
  totalTaxLiability: number;
}

export interface SipProjectionItem {
  year: number;
  investedAmount: number;
  estimatedReturns: number;
  totalValue: number;
}
