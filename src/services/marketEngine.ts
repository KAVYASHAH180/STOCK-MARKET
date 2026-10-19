import { OHLCV, StockQuote, MarketIndex, Timeframe } from '../types/stock';
import { NSE_STOCKS } from '../data/nseStocks';
import { INITIAL_INDICES } from '../data/indices';
import { LivePriceService } from './livePriceService';

export interface MarketStatusInfo {
  isOpen: boolean;
  state: 'OPEN' | 'CLOSED' | 'PRE_MARKET' | 'POST_MARKET';
  label: string;
  reason: string;
  nextOpenText: string;
  istTime: string;
  dataFeed: string;
  lastUpdated: string | null;
}

export function getIndianMarketStatus(): MarketStatusInfo {
  // Current time converted to IST (UTC+5:30)
  const now = new Date();
  const utc = now.getTime() + now.getTimezoneOffset() * 60000;
  const istDate = new Date(utc + 3600000 * 5.5);

  const day = istDate.getDay(); // 0 = Sunday, 6 = Saturday
  const hours = istDate.getHours();
  const minutes = istDate.getMinutes();
  const totalMinutes = hours * 60 + minutes;

  const istTime = istDate.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true });

  const isWeekend = day === 0 || day === 6;
  const dayName = isWeekend ? (day === 0 ? 'Sunday' : 'Saturday') : 'Weekday';

  // Trading schedule in IST:
  // Pre-market: 09:00 (540 min) to 09:15 (555 min)
  // Normal Market: 09:15 (555 min) to 15:30 (930 min)
  // Post-market: 15:40 (940 min) to 16:00 (960 min)
  if (isWeekend) {
    return {
      isOpen: false,
      state: 'CLOSED',
      label: `MARKET CLOSED (${dayName})`,
      reason: `NSE & BSE are closed on weekends (${dayName}). Showing official last close.`,
      nextOpenText: 'Opens Monday at 09:15 AM IST',
      istTime,
      dataFeed: 'NSE / BSE Official Last Close',
      lastUpdated: null,
    };
  }

  if (totalMinutes >= 540 && totalMinutes < 555) {
    return {
      isOpen: false,
      state: 'PRE_MARKET',
      label: 'PRE-MARKET CALL AUCTION',
      reason: 'Pre-market price discovery session (09:00 - 09:15 IST).',
      nextOpenText: 'Normal trading opens at 09:15 AM IST',
      istTime,
      dataFeed: 'NSE / BSE Pre-Market',
      lastUpdated: null,
    };
  }

  if (totalMinutes >= 555 && totalMinutes <= 930) {
    return {
      isOpen: true,
      state: 'OPEN',
      label: 'NSE & BSE LIVE',
      reason: 'Normal live trading session (09:15 - 15:30 IST). Delayed feed by ~15m.',
      nextOpenText: 'Closes today at 03:30 PM IST',
      istTime,
      dataFeed: 'NSE / BSE Live (~15m Delayed)',
      lastUpdated: null,
    };
  }

  if (totalMinutes > 930 && totalMinutes <= 960) {
    return {
      isOpen: false,
      state: 'POST_MARKET',
      label: 'POST-MARKET SESSION',
      reason: 'Post-closing price settlement session (15:40 - 16:00 IST).',
      nextOpenText: 'Opens next trading day at 09:15 AM IST',
      istTime,
      dataFeed: 'NSE / BSE Post-Market',
      lastUpdated: null,
    };
  }

  return {
    isOpen: false,
    state: 'CLOSED',
    label: 'MARKET CLOSED',
    reason: 'Outside regular trading hours (09:15 - 15:30 IST). Showing official last close.',
    nextOpenText: 'Opens next trading day at 09:15 AM IST',
    istTime,
    dataFeed: 'NSE / BSE Official Last Close',
    lastUpdated: null,
  };
}

type TickListener = (updatedStock: StockQuote) => void;
type IndexTickListener = (updatedIndex: MarketIndex) => void;
type StatusListener = (status: MarketStatusInfo, isLiveFeed: boolean) => void;

class MarketEngine {
  private stocks: Map<string, StockQuote> = new Map();
  private indices: Map<string, MarketIndex> = new Map();
  private stockListeners: Set<TickListener> = new Set();
  private indexListeners: Set<IndexTickListener> = new Set();
  private statusListeners: Set<StatusListener> = new Set();
  private pollingTimer: any = null;
  private activeSymbol: string = 'RELIANCE';
  private isPollingActive: boolean = false;
  private lastSyncTimestamp: string | null = null;
  private feedError: string | null = null;

  constructor() {
    NSE_STOCKS.forEach(stock => this.stocks.set(stock.symbol, { ...stock }));
    INITIAL_INDICES.forEach(idx => this.indices.set(idx.symbol, { ...idx }));

    // Start background sync of real data immediately
    this.initialSync();
  }

  private async initialSync() {
    try {
      // Sync indices first
      await this.syncIndices();
      // Sync top equities
      await this.syncStockQuote('RELIANCE');
      await this.syncStockQuote('TCS');
      await this.syncStockQuote('NIFTY 50');

      // Start live polling if market is open
      const status = getIndianMarketStatus();
      if (status.isOpen) {
        this.startLivePolling();
      } else {
        // Run a one-time batch sync to ensure authentic closing prices
        this.syncWatchlistBatch(['RELIANCE', 'TCS', 'HDFCBANK', 'INFY', 'ICICIBANK', 'SBIN', 'BHARTIARTL', 'ITC', 'LT', 'BAJFINANCE']);
      }
    } catch (err) {
      console.warn('[MarketEngine] Initial real-data sync notice:', err);
    }
  }

  public setActiveStock(symbol: string) {
    this.activeSymbol = symbol;
    this.syncStockQuote(symbol);
  }

  public isSimulationActive(): boolean {
    // Deprecated simulation flag kept for backwards-compatibility; returns false
    return false;
  }

  public setSimulationMode(_enabled: boolean): void {
    // No-op in real-data mode
    this.notifyStatus();
  }

  public getFeedError(): string | null {
    return this.feedError;
  }

  public getStocks(): StockQuote[] {
    return Array.from(this.stocks.values());
  }

  public getStock(symbol: string): StockQuote | undefined {
    return this.stocks.get(symbol);
  }

  public getIndices(): MarketIndex[] {
    return Array.from(this.indices.values());
  }

  public getIndex(symbol: string): MarketIndex | undefined {
    return this.indices.get(symbol);
  }

  public subscribeStockTicks(listener: TickListener): () => void {
    this.stockListeners.add(listener);
    return () => this.stockListeners.delete(listener);
  }

  public subscribeIndexTicks(listener: IndexTickListener): () => void {
    this.indexListeners.add(listener);
    return () => this.indexListeners.delete(listener);
  }

  public subscribeStatus(listener: StatusListener): () => void {
    this.statusListeners.add(listener);
    const status = getIndianMarketStatus();
    status.lastUpdated = this.lastSyncTimestamp;
    listener(status, this.isPollingActive);
    return () => this.statusListeners.delete(listener);
  }

  private notifyStatus() {
    const status = getIndianMarketStatus();
    status.lastUpdated = this.lastSyncTimestamp;
    this.statusListeners.forEach(listener => listener(status, this.isPollingActive));
  }

  public startLivePolling() {
    if (this.pollingTimer) return;
    this.isPollingActive = true;

    // Poll active stock every 8 seconds, indices every 15 seconds
    let counter = 0;
    this.pollingTimer = setInterval(async () => {
      const status = getIndianMarketStatus();
      if (!status.isOpen) {
        this.stopLivePolling();
        return;
      }

      counter++;
      // Active stock poll
      if (this.activeSymbol) {
        await this.syncStockQuote(this.activeSymbol);
      }

      // Indices poll every 16 seconds (every 2nd tick)
      if (counter % 2 === 0) {
        await this.syncIndices();
      }

      // Batch poll 5 watchlist stocks every 24 seconds (every 3rd tick)
      if (counter % 3 === 0) {
        const stocks = Array.from(this.stocks.keys());
        const randomBatch = stocks.sort(() => 0.5 - Math.random()).slice(0, 5);
        await this.syncWatchlistBatch(randomBatch);
      }
    }, 8000);

    this.notifyStatus();
  }

  public stopLivePolling() {
    if (this.pollingTimer) {
      clearInterval(this.pollingTimer);
      this.pollingTimer = null;
    }
    this.isPollingActive = false;
    this.notifyStatus();
  }

  /**
   * Sync a single stock quote with real market data
   */
  public async syncStockQuote(symbol: string): Promise<StockQuote | null> {
    try {
      const realQuote = await LivePriceService.fetchRealQuote(symbol);
      if (!realQuote || realQuote.ltp == null || realQuote.ltp === 0) {
        return null;
      }

      const existing = this.stocks.get(symbol);
      if (!existing) return null;

      const updated: StockQuote = {
        ...existing,
        ltp: realQuote.ltp,
        prevClose: realQuote.prevClose ?? existing.prevClose,
        change: realQuote.change ?? existing.change,
        changePercent: realQuote.changePercent ?? existing.changePercent,
        high: realQuote.high ?? existing.high,
        low: realQuote.low ?? existing.low,
        open: realQuote.open ?? existing.open,
        volume: realQuote.volume ?? existing.volume,
        high52: realQuote.high52 ?? existing.high52,
        low52: realQuote.low52 ?? existing.low52,
        tickDirection: realQuote.tickDirection ?? (realQuote.change && realQuote.change >= 0 ? 'up' : 'down'),
        lastUpdated: realQuote.lastUpdated || new Date().toLocaleTimeString('en-IN', { hour12: false }),
      };

      this.stocks.set(symbol, updated);
      this.lastSyncTimestamp = updated.lastUpdated || null;
      this.feedError = null;

      this.stockListeners.forEach(listener => listener(updated));
      return updated;
    } catch (err: any) {
      console.warn(`[MarketEngine] Error syncing quote for ${symbol}:`, err);
      this.feedError = err.message || 'Market data feed error';
      return null;
    }
  }

  /**
   * Sync all benchmark indices with real market data
   */
  public async syncIndices(): Promise<MarketIndex[] | null> {
    try {
      const realIndices = await LivePriceService.fetchIndices();
      if (!realIndices || realIndices.length === 0) return null;

      realIndices.forEach(idx => {
        const existing = this.indices.get(idx.symbol);
        const updated: MarketIndex = {
          symbol: idx.symbol,
          name: existing?.name || idx.name,
          ltp: idx.ltp,
          change: idx.change,
          changePercent: idx.changePercent,
          high: idx.high,
          low: idx.low,
          open: idx.open,
          prevClose: idx.prevClose,
          advances: existing?.advances ?? 0,
          declines: existing?.declines ?? 0,
          tickDirection: idx.tickDirection ?? (idx.change >= 0 ? 'up' : 'down'),
        };

        this.indices.set(idx.symbol, updated);
        this.indexListeners.forEach(listener => listener(updated));
      });

      this.lastSyncTimestamp = new Date().toLocaleTimeString('en-IN', { hour12: false });
      this.feedError = null;
      return realIndices;
    } catch (err: any) {
      console.warn('[MarketEngine] Error syncing indices:', err);
      return null;
    }
  }

  /**
   * Sync multiple watchlist symbols in batch
   */
  public async syncWatchlistBatch(symbols: string[]): Promise<void> {
    try {
      const batch = await LivePriceService.fetchBatchQuotes(symbols);
      for (const [sym, quote] of Object.entries(batch)) {
        const existing = this.stocks.get(sym);
        if (!existing || quote.ltp == null || quote.ltp === 0) continue;

        const updated: StockQuote = {
          ...existing,
          ltp: quote.ltp,
          prevClose: quote.prevClose ?? existing.prevClose,
          change: quote.change ?? existing.change,
          changePercent: quote.changePercent ?? existing.changePercent,
          high: quote.high ?? existing.high,
          low: quote.low ?? existing.low,
          open: quote.open ?? existing.open,
          volume: quote.volume ?? existing.volume,
          high52: quote.high52 ?? existing.high52,
          low52: quote.low52 ?? existing.low52,
          tickDirection: quote.tickDirection ?? (quote.change && quote.change >= 0 ? 'up' : 'down'),
          lastUpdated: quote.lastUpdated || new Date().toLocaleTimeString('en-IN', { hour12: false }),
        };

        this.stocks.set(sym, updated);
        this.stockListeners.forEach(listener => listener(updated));
      }
      this.lastSyncTimestamp = new Date().toLocaleTimeString('en-IN', { hour12: false });
    } catch (err) {
      console.warn('[MarketEngine] Batch sync notice:', err);
    }
  }

  /**
   * Asynchronously fetches authentic historical OHLCV candles
   */
  public async getHistoricalOHLCV(symbol: string, timeframe: Timeframe = '1D'): Promise<OHLCV[]> {
    return await LivePriceService.fetchHistory(symbol, timeframe);
  }

  /**
   * Synchronous historical OHLCV fallback (used for synchronous initial mount if needed)
   */
  public generateHistoricalOHLCV(symbol: string, timeframe: Timeframe = '1D', count: number = 30): OHLCV[] {
    const stock = this.stocks.get(symbol);
    const close = stock ? stock.ltp : 1000;
    const prev = stock ? stock.prevClose : close;
    const now = new Date();

    const candles: OHLCV[] = [];
    for (let i = count - 1; i >= 0; i--) {
      const d = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
      const isToday = i === 0;
      const c = isToday ? close : prev;
      candles.push({
        time: d.toISOString().split('T')[0],
        open: isToday ? (stock?.open || c) : c,
        high: isToday ? (stock?.high || c) : c * 1.01,
        low: isToday ? (stock?.low || c) : c * 0.99,
        close: c,
        volume: stock?.volume || 100000,
      });
    }
    return candles;
  }
}

export const marketEngine = new MarketEngine();
