export type Exchange = 'NSE' | 'BSE';

export interface StockQuote {
  symbol: string;
  name: string;
  exchange: Exchange;
  ltp: number;
  change: number;
  changePercent: number;
  high: number;
  low: number;
  open: number;
  prevClose: number;
  volume: number;
  valueCr: number;
  marketCapCr: number;
  high52: number;
  low52: number;
  sector: string;
  pe: number;
  pb: number;
  eps: number;
  divYield: number;
  roe: number;
  roce: number;
  debtToEquity: number;
  beta: number;
  industry: string;
  isNifty50?: boolean;
  isFno?: boolean;
  marketCapCategory: 'Large' | 'Mid' | 'Small';
  lastUpdated?: string;
  tickDirection?: 'up' | 'down' | 'neutral';
}

export interface OHLCV {
  time: string; // 'YYYY-MM-DD' or timestamp string
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export type Timeframe = '1m' | '5m' | '15m' | '1h' | '1D' | '1W' | '1M';

export interface FinancialStatementRow {
  metric: string;
  unit?: string;
  values: { [year: string]: number };
}

export interface CompanyFinancials {
  symbol: string;
  currency: string;
  years: string[];
  incomeStatement: FinancialStatementRow[];
  balanceSheet: FinancialStatementRow[];
  cashFlow: FinancialStatementRow[];
}

export interface ShareholdingQuarter {
  quarter: string;
  promoter: number;
  fii: number;
  dii: number;
  public: number;
  pledged: number;
}

export interface PeerCompany {
  symbol: string;
  name: string;
  cmp: number;
  pe: number;
  marCapCr: number;
  divYield: number;
  roe: number;
  roce: number;
  profitGrowth1Y: number;
}

export interface BulkBlockDeal {
  id: string;
  date: string;
  symbol: string;
  clientName: string;
  dealType: 'BUY' | 'SELL';
  quantity: number;
  tradePrice: number;
  valueCr: number;
}

export interface CorporateAction {
  id: string;
  symbol: string;
  exDate: string;
  type: 'DIVIDEND' | 'SPLIT' | 'BONUS' | 'RESULTS';
  details: string;
  amount?: string;
}

export interface MarketIndex {
  symbol: string;
  name: string;
  ltp: number;
  change: number;
  changePercent: number;
  high: number;
  low: number;
  open: number;
  prevClose: number;
  advances: number;
  declines: number;
  tickDirection?: 'up' | 'down' | 'neutral';
}
