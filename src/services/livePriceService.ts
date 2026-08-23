import { StockQuote, MarketIndex } from '../types/stock';

/**
 * Service to fetch real-world market prices from public financial API endpoints (Yahoo Finance proxy).
 */
export class LivePriceService {
  /**
   * Fetches real-world price snapshot for an NSE/BSE symbol.
   * e.g. 'RELIANCE' -> 'RELIANCE.NS', 'TCS' -> 'TCS.NS', 'NIFTY 50' -> '^NSEI', 'SENSEX' -> '^BSESN'
   */
  public static async fetchRealQuote(symbol: string): Promise<Partial<StockQuote> | null> {
    try {
      const yahooSymbol = this.getYahooSymbol(symbol);
      const url = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(yahooSymbol)}?interval=1d&range=5d`;

      const response = await fetch(url, {
        headers: {
          'Accept': 'application/json',
        }
      });

      if (!response.ok) return null;

      const data = await response.json();
      const result = data?.chart?.result?.[0];
      if (!result) return null;

      const meta = result.meta;
      const ltp = parseFloat(meta.regularMarketPrice?.toFixed(2) || '0');
      const prevClose = parseFloat(meta.chartPreviousClose?.toFixed(2) || meta.previousClose?.toFixed(2) || ltp.toString());
      const change = parseFloat((ltp - prevClose).toFixed(2));
      const changePercent = parseFloat(((change / prevClose) * 100).toFixed(2));
      const high = parseFloat(meta.regularMarketDayHigh?.toFixed(2) || ltp.toString());
      const low = parseFloat(meta.regularMarketDayLow?.toFixed(2) || ltp.toString());
      const high52 = parseFloat(meta.fiftyTwoWeekHigh?.toFixed(2) || (ltp * 1.15).toFixed(2));
      const low52 = parseFloat(meta.fiftyTwoWeekLow?.toFixed(2) || (ltp * 0.75).toFixed(2));
      const volume = meta.regularMarketVolume || 100000;

      return {
        ltp,
        prevClose,
        change,
        changePercent,
        high,
        low,
        high52,
        low52,
        volume,
        lastUpdated: new Date().toLocaleTimeString('en-IN', { hour12: false })
      };
    } catch (e) {
      // Graceful fallback if CORS or network blocks direct client call
      return null;
    }
  }

  public static getYahooSymbol(symbol: string): string {
    const map: Record<string, string> = {
      'NIFTY 50': '^NSEI',
      'SENSEX': '^BSESN',
      'BANK NIFTY': '^NSEBANK',
      'NIFTY IT': '^CNXIT',
      'NIFTY MIDCAP 100': 'NIFTY_MIDCAP_100.NS',
      'INDIA VIX': '^INDIAVIX',
      'GIFT NIFTY': '^NSEI',
      'M&M': 'M&M.NS',
      'BAJAJ-AUTO': 'BAJAJ-AUTO.NS',
      'L&T': 'LT.NS',
      'TATAMOTORS': 'TATAMOTORS.NS',
    };

    if (map[symbol]) return map[symbol];
    return `${symbol}.NS`;
  }
}
