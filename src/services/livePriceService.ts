import { StockQuote, MarketIndex, OHLCV, Timeframe } from '../types/stock';

export interface MarketDataFeedStatus {
  isLive: boolean;
  isDelayed: boolean;
  provider: string;
  lastUpdated: string | null;
  error: string | null;
}

/**
 * Service to fetch real-world market prices and historical candles from our server-side API proxy.
 * Avoids direct client calls, preventing CORS and client-side rate limits.
 */
export class LivePriceService {
  private static feedStatus: MarketDataFeedStatus = {
    isLive: false,
    isDelayed: true,
    provider: 'NSE/BSE (Delayed ~15m)',
    lastUpdated: null,
    error: null,
  };

  public static getFeedStatus(): MarketDataFeedStatus {
    return { ...this.feedStatus };
  }

  /**
   * Fetches real-world price snapshot for a single symbol from /api/market-data?symbol=...
   */
  public static async fetchRealQuote(symbol: string): Promise<Partial<StockQuote> | null> {
    try {
      const res = await fetch(`/api/market-data?symbol=${encodeURIComponent(symbol)}`);
      if (!res.ok) {
        const errJson = await res.json().catch(() => ({}));
        this.feedStatus.error = errJson.error || `Server error (${res.status})`;
        return null;
      }

      const json = await res.json();
      if (!json.success || !json.data) {
        this.feedStatus.error = 'Invalid response format from market data feed';
        return null;
      }

      const quote = json.data;
      this.feedStatus.lastUpdated = quote.lastUpdated || new Date().toLocaleTimeString('en-IN', { hour12: false });
      this.feedStatus.error = null;
      this.feedStatus.isLive = true;

      return {
        ltp: quote.ltp,
        prevClose: quote.prevClose,
        change: quote.change,
        changePercent: quote.changePercent,
        high: quote.high,
        low: quote.low,
        open: quote.open,
        volume: quote.volume,
        high52: quote.high52,
        low52: quote.low52,
        lastUpdated: quote.lastUpdated,
        tickDirection: quote.tickDirection,
      };
    } catch (err: any) {
      console.warn(`[LivePriceService] Failed to fetch quote for ${symbol}:`, err);
      this.feedStatus.error = err.message || 'Network error reaching market data feed';
      return null;
    }
  }

  /**
   * Fetches real-world price snapshots for multiple symbols in batch.
   */
  public static async fetchBatchQuotes(symbols: string[]): Promise<Record<string, Partial<StockQuote>>> {
    if (symbols.length === 0) return {};
    try {
      const res = await fetch(`/api/market-data?symbols=${encodeURIComponent(symbols.join(','))}`);
      if (!res.ok) {
        return {};
      }

      const json = await res.json();
      if (!json.success || !json.data) {
        return {};
      }

      const out: Record<string, Partial<StockQuote>> = {};
      for (const [sym, q] of Object.entries<any>(json.data)) {
        out[sym] = {
          ltp: q.ltp,
          prevClose: q.prevClose,
          change: q.change,
          changePercent: q.changePercent,
          high: q.high,
          low: q.low,
          open: q.open,
          volume: q.volume,
          high52: q.high52,
          low52: q.low52,
          lastUpdated: q.lastUpdated,
          tickDirection: q.tickDirection,
        };
      }

      this.feedStatus.lastUpdated = new Date().toLocaleTimeString('en-IN', { hour12: false });
      this.feedStatus.error = null;
      this.feedStatus.isLive = true;

      return out;
    } catch (err) {
      console.warn('[LivePriceService] Batch fetch failed:', err);
      return {};
    }
  }

  /**
   * Fetches real-world benchmark market indices.
   */
  public static async fetchIndices(): Promise<MarketIndex[] | null> {
    try {
      const res = await fetch('/api/market-data?type=indices');
      if (!res.ok) {
        return null;
      }

      const json = await res.json();
      if (!json.success || !Array.isArray(json.data)) {
        return null;
      }

      return json.data;
    } catch (err) {
      console.warn('[LivePriceService] Indices fetch failed:', err);
      return null;
    }
  }

  /**
   * Fetches authentic historical OHLCV candles for TradingView chart.
   */
  public static async fetchHistory(symbol: string, timeframe: Timeframe = '1D'): Promise<OHLCV[]> {
    try {
      const res = await fetch(`/api/history?symbol=${encodeURIComponent(symbol)}&timeframe=${encodeURIComponent(timeframe)}`);
      if (!res.ok) {
        const errJson = await res.json().catch(() => ({}));
        throw new Error(errJson.error || `Failed to load chart history (${res.status})`);
      }

      const json = await res.json();
      if (!json.success || !Array.isArray(json.data)) {
        throw new Error('Invalid candlestick history data format');
      }

      return json.data;
    } catch (err: any) {
      console.error(`[LivePriceService] Failed to load history for ${symbol}:`, err);
      throw err;
    }
  }
}
