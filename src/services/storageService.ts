import { PortfolioHolding } from '../types/portfolio';

const PORTFOLIO_KEY = 'india_stock_portfolio_holdings_v1';
const WATCHLIST_KEY = 'india_stock_watchlist_v1';

const DEFAULT_HOLDINGS: PortfolioHolding[] = [
  { id: '1', symbol: 'RELIANCE', name: 'Reliance Industries Ltd.', quantity: 50, avgBuyPrice: 2820.00, buyDate: '2024-03-15', exchange: 'NSE', sector: 'Energy & Petrochemicals', marketCapCategory: 'Large' },
  { id: '2', symbol: 'TCS', name: 'Tata Consultancy Services', quantity: 30, avgBuyPrice: 3950.00, buyDate: '2023-11-20', exchange: 'NSE', sector: 'Information Technology', marketCapCategory: 'Large' },
  { id: '3', symbol: 'HDFCBANK', name: 'HDFC Bank Ltd.', quantity: 100, avgBuyPrice: 1540.00, buyDate: '2024-05-10', exchange: 'NSE', sector: 'Banking & Financials', marketCapCategory: 'Large' },
  { id: '4', symbol: 'TATAMOTORS', name: 'Tata Motors Ltd.', quantity: 120, avgBuyPrice: 910.00, buyDate: '2024-01-18', exchange: 'NSE', sector: 'Automobile', marketCapCategory: 'Large' },
  { id: '5', symbol: 'ZOMATO', name: 'Zomato Ltd.', quantity: 500, avgBuyPrice: 185.00, buyDate: '2024-04-02', exchange: 'NSE', sector: 'Consumer Technology', marketCapCategory: 'Large' },
  { id: '6', symbol: 'CDSL', name: 'Central Depository Services', quantity: 80, avgBuyPrice: 1240.00, buyDate: '2023-08-14', exchange: 'NSE', sector: 'Capital Markets Infrastructure', marketCapCategory: 'Mid' }
];

const DEFAULT_WATCHLIST = ['RELIANCE', 'TCS', 'HDFCBANK', 'INFY', 'ICICIBANK', 'TATAMOTORS', 'ITC', 'BHARTIARTL', 'BAJFINANCE', 'ZOMATO', 'TRENT', 'BEL'];

export class StorageService {
  public static getHoldings(): PortfolioHolding[] {
    try {
      const data = localStorage.getItem(PORTFOLIO_KEY);
      if (data) return JSON.parse(data);
    } catch {
      // Fallback
    }
    return DEFAULT_HOLDINGS;
  }

  public static saveHoldings(holdings: PortfolioHolding[]): void {
    try {
      localStorage.setItem(PORTFOLIO_KEY, JSON.stringify(holdings));
    } catch (e) {
      console.error('Failed to save holdings', e);
    }
  }

  public static getWatchlist(): string[] {
    try {
      const data = localStorage.getItem(WATCHLIST_KEY);
      if (data) return JSON.parse(data);
    } catch {
      // Fallback
    }
    return DEFAULT_WATCHLIST;
  }

  public static saveWatchlist(symbols: string[]): void {
    try {
      localStorage.setItem(WATCHLIST_KEY, JSON.stringify(symbols));
    } catch (e) {
      console.error('Failed to save watchlist', e);
    }
  }
}
