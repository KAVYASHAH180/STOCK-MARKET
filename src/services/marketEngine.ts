import { OHLCV, StockQuote, MarketIndex, Timeframe } from '../types/stock';
import { NSE_STOCKS } from '../data/nseStocks';
import { INITIAL_INDICES } from '../data/indices';

export interface MarketStatusInfo {
  isOpen: boolean;
  state: 'OPEN' | 'CLOSED' | 'PRE_MARKET' | 'POST_MARKET';
  label: string;
  reason: string;
  nextOpenText: string;
  istTime: string;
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
      reason: `NSE & BSE are closed on weekends (${dayName}).`,
      nextOpenText: 'Opens Monday at 09:15 AM IST',
      istTime
    };
  }

  if (totalMinutes >= 540 && totalMinutes < 555) {
    return {
      isOpen: false,
      state: 'PRE_MARKET',
      label: 'PRE-MARKET CALL AUCTION',
      reason: 'Pre-market price discovery session (09:00 - 09:15 IST).',
      nextOpenText: 'Normal trading opens at 09:15 AM IST',
      istTime
    };
  }

  if (totalMinutes >= 555 && totalMinutes <= 930) {
    return {
      isOpen: true,
      state: 'OPEN',
      label: 'NSE & BSE LIVE',
      reason: 'Normal live trading session (09:15 - 15:30 IST).',
      nextOpenText: 'Closes today at 03:30 PM IST',
      istTime
    };
  }

  if (totalMinutes > 930 && totalMinutes <= 960) {
    return {
      isOpen: false,
      state: 'POST_MARKET',
      label: 'POST-MARKET SESSION',
      reason: 'Post-closing price settlement session (15:40 - 16:00 IST).',
      nextOpenText: 'Opens next trading day at 09:15 AM IST',
      istTime
    };
  }

  return {
    isOpen: false,
    state: 'CLOSED',
    label: 'MARKET CLOSED',
    reason: 'Outside regular trading hours (09:15 - 15:30 IST).',
    nextOpenText: 'Opens next trading day at 09:15 AM IST',
    istTime
  };
}

type TickListener = (updatedStock: StockQuote) => void;
type IndexTickListener = (updatedIndex: MarketIndex) => void;
type StatusListener = (status: MarketStatusInfo, isSimulating: boolean) => void;

class MarketEngine {
  private stocks: Map<string, StockQuote> = new Map();
  private indices: Map<string, MarketIndex> = new Map();
  private stockListeners: Set<TickListener> = new Set();
  private indexListeners: Set<IndexTickListener> = new Set();
  private statusListeners: Set<StatusListener> = new Set();
  private timer: any = null;
  private simulationEnabled: boolean = false; // Off by default when market is closed

  constructor() {
    NSE_STOCKS.forEach(stock => this.stocks.set(stock.symbol, { ...stock }));
    INITIAL_INDICES.forEach(idx => this.indices.set(idx.symbol, { ...idx }));
    
    // Auto-enable simulation if market is live during weekdays
    const status = getIndianMarketStatus();
    this.simulationEnabled = status.isOpen;
    if (this.simulationEnabled) {
      this.startSimulation();
    }
  }

  public isSimulationActive(): boolean {
    return this.simulationEnabled;
  }

  public setSimulationMode(enabled: boolean): void {
    this.simulationEnabled = enabled;
    if (enabled) {
      this.startSimulation();
    } else {
      this.stopSimulation();
    }
    this.notifyStatus();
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
    listener(getIndianMarketStatus(), this.simulationEnabled);
    return () => this.statusListeners.delete(listener);
  }

  private notifyStatus() {
    const status = getIndianMarketStatus();
    this.statusListeners.forEach(listener => listener(status, this.simulationEnabled));
  }

  private startSimulation() {
    if (this.timer) return;
    
    // Simulate ticks every 1.2 seconds when simulation is enabled
    this.timer = setInterval(() => {
      if (!this.simulationEnabled) {
        this.stopSimulation();
        return;
      }
      this.tickRandomStock();
      this.tickRandomIndex();
    }, 1200);
  }

  private stopSimulation() {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }

  private tickRandomStock() {
    const stockList = Array.from(this.stocks.values());
    if (stockList.length === 0) return;
    
    const count = Math.floor(Math.random() * 3) + 1;
    for (let i = 0; i < count; i++) {
      const stock = stockList[Math.floor(Math.random() * stockList.length)];
      if (!stock) continue;

      const volatility = stock.beta * 0.002;
      const deltaPercent = (Math.random() - 0.48) * volatility;
      const priceDelta = stock.ltp * deltaPercent;
      
      const newLtp = parseFloat(Math.max(1, stock.ltp + priceDelta).toFixed(2));
      const direction = newLtp >= stock.ltp ? 'up' : 'down';
      const change = parseFloat((newLtp - stock.prevClose).toFixed(2));
      const changePercent = parseFloat(((change / stock.prevClose) * 100).toFixed(2));
      
      const updated: StockQuote = {
        ...stock,
        ltp: newLtp,
        change,
        changePercent,
        high: Math.max(stock.high, newLtp),
        low: Math.min(stock.low, newLtp),
        volume: stock.volume + Math.floor(Math.random() * 1500) + 100,
        valueCr: parseFloat((stock.valueCr + (priceDelta * 1000) / 10000000).toFixed(1)),
        tickDirection: direction,
        lastUpdated: new Date().toLocaleTimeString('en-IN', { hour12: false })
      };

      this.stocks.set(stock.symbol, updated);
      this.stockListeners.forEach(listener => listener(updated));
    }
  }

  private tickRandomIndex() {
    const indexList = Array.from(this.indices.values());
    const idx = indexList[Math.floor(Math.random() * indexList.length)];
    if (!idx) return;

    const deltaPoints = (Math.random() - 0.48) * (idx.ltp * 0.0008);
    const newLtp = parseFloat(Math.max(1, idx.ltp + deltaPoints).toFixed(2));
    const direction = newLtp >= idx.ltp ? 'up' : 'down';
    const change = parseFloat((newLtp - idx.prevClose).toFixed(2));
    const changePercent = parseFloat(((change / idx.prevClose) * 100).toFixed(2));

    const updated: MarketIndex = {
      ...idx,
      ltp: newLtp,
      change,
      changePercent,
      high: Math.max(idx.high, newLtp),
      low: Math.min(idx.low, newLtp),
      tickDirection: direction
    };

    this.indices.set(idx.symbol, updated);
    this.indexListeners.forEach(listener => listener(updated));
  }

  public generateHistoricalOHLCV(symbol: string, timeframe: Timeframe, count: number = 200): OHLCV[] {
    const stock = this.stocks.get(symbol);
    const currentPrice = stock ? stock.ltp : 1000;
    const beta = stock ? stock.beta : 1.0;
    
    const ohlcv: OHLCV[] = [];
    const now = new Date();
    
    let stepMs = 24 * 60 * 60 * 1000;
    if (timeframe === '1m') stepMs = 60 * 1000;
    else if (timeframe === '5m') stepMs = 5 * 60 * 1000;
    else if (timeframe === '15m') stepMs = 15 * 60 * 1000;
    else if (timeframe === '1h') stepMs = 60 * 60 * 1000;
    else if (timeframe === '1W') stepMs = 7 * 24 * 60 * 60 * 1000;
    else if (timeframe === '1M') stepMs = 30 * 24 * 60 * 60 * 1000;

    let close = currentPrice;
    const tempCandles: { time: string; open: number; high: number; low: number; close: number; volume: number }[] = [];

    for (let i = 0; i < count; i++) {
      const timeDate = new Date(now.getTime() - (count - 1 - i) * stepMs);

      const formattedTime = (timeframe === '1D' || timeframe === '1W' || timeframe === '1M')
        ? timeDate.toISOString().split('T')[0]
        : Math.floor(timeDate.getTime() / 1000).toString();

      const volatility = 0.015 * beta;
      const change = (Math.random() - 0.49) * volatility;
      const open = close;
      const nextClose = parseFloat(Math.max(1, open * (1 + change)).toFixed(2));
      const high = parseFloat(Math.max(open, nextClose, open * (1 + Math.random() * volatility * 0.8)).toFixed(2));
      const low = parseFloat(Math.min(open, nextClose, open * (1 - Math.random() * volatility * 0.8)).toFixed(2));
      const volume = Math.floor(50000 + Math.random() * 800000);

      tempCandles.push({
        time: formattedTime,
        open,
        high,
        low,
        close: nextClose,
        volume
      });

      close = nextClose;
    }

    return tempCandles;
  }
}

export const marketEngine = new MarketEngine();
