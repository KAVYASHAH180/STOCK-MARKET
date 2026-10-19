export interface LiveQuoteResult {
  symbol: string;
  ltp: number;
  prevClose: number;
  change: number;
  changePercent: number;
  high: number;
  low: number;
  open: number;
  volume: number;
  high52?: number;
  low52?: number;
  lastUpdated: string;
  tickDirection?: 'up' | 'down' | 'neutral';
  isDelayed?: boolean;
}

export interface OHLCVCandle {
  time: string | number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface IndexResult {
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

const INDEX_METADATA: Record<string, { yahoo: string; name: string }> = {
  'NIFTY 50': { yahoo: '^NSEI', name: 'NIFTY 50 Index' },
  'SENSEX': { yahoo: '^BSESN', name: 'BSE SENSEX 30' },
  'BANK NIFTY': { yahoo: '^NSEBANK', name: 'NIFTY Bank Index' },
  'NIFTY IT': { yahoo: '^CNXIT', name: 'NIFTY IT Sector' },
  'NIFTY MIDCAP 100': { yahoo: 'NIFTY_MIDCAP_100.NS', name: 'NIFTY Midcap 100' },
  'INDIA VIX': { yahoo: '^INDIAVIX', name: 'India Volatility Index' },
  'GIFT NIFTY': { yahoo: '^NSEI', name: 'GIFT NIFTY (SGX)' },
  'NIFTY AUTO': { yahoo: '^CNXAUTO', name: 'NIFTY Auto Sector' },
  'NIFTY PHARMA': { yahoo: '^CNXPHARMA', name: 'NIFTY Pharma Sector' },
  'NIFTY FMCG': { yahoo: '^CNXFMCG', name: 'NIFTY FMCG Sector' },
  'NIFTY METAL': { yahoo: '^CNXMETAL', name: 'NIFTY Metal Sector' },
};

const SYMBOL_OVERRIDES: Record<string, string> = {
  'M&M': 'M&M.NS',
  'BAJAJ-AUTO': 'BAJAJ-AUTO.NS',
  'L&T': 'LT.NS',
  'LT': 'LT.NS',
  'TATAMOTORS': 'TATAMOTORS.NS',
};

export function getYahooSymbol(symbol: string): string {
  if (INDEX_METADATA[symbol]) {
    return INDEX_METADATA[symbol].yahoo;
  }
  if (SYMBOL_OVERRIDES[symbol]) {
    return SYMBOL_OVERRIDES[symbol];
  }
  if (symbol.startsWith('^') || symbol.endsWith('.NS') || symbol.endsWith('.BO')) {
    return symbol;
  }
  return `${symbol}.NS`;
}

// In-memory server-side cache
interface CacheEntry<T> {
  data: T;
  expiresAt: number;
}
const quoteCache = new Map<string, CacheEntry<LiveQuoteResult>>();
const historyCache = new Map<string, CacheEntry<OHLCVCandle[]>>();
const indexCache = new Map<string, CacheEntry<IndexResult[]>>();

const QUOTE_CACHE_TTL_MS = 10 * 1000; // 10 seconds for real-time quotes
const HISTORY_CACHE_TTL_MS = 60 * 1000; // 60 seconds for history
const INDEX_CACHE_TTL_MS = 10 * 1000; // 10 seconds for indices

const USER_AGENT = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36';

/**
 * Fetch a single quote from Yahoo Finance v8 chart endpoint
 */
export async function fetchLiveQuote(symbol: string): Promise<LiveQuoteResult | null> {
  const cacheKey = symbol.toUpperCase();
  const cached = quoteCache.get(cacheKey);
  if (cached && Date.now() < cached.expiresAt) {
    return cached.data;
  }

  const yahooSymbol = getYahooSymbol(symbol);
  const url = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(yahooSymbol)}?interval=1d&range=5d`;

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 7000);

    const response = await fetch(url, {
      headers: {
        'User-Agent': USER_AGENT,
        'Accept': 'application/json',
      },
      signal: controller.signal,
    });
    clearTimeout(timeout);

    if (!response.ok) {
      return null;
    }

    const data: any = await response.json();
    const result = data?.chart?.result?.[0];
    if (!result || !result.meta) {
      return null;
    }

    const meta = result.meta;
    const ltp = parseFloat(Number(meta.regularMarketPrice ?? 0).toFixed(2));
    const prevClose = parseFloat(Number(meta.chartPreviousClose ?? meta.previousClose ?? ltp).toFixed(2));
    const change = parseFloat((ltp - prevClose).toFixed(2));
    const changePercent = prevClose > 0 ? parseFloat(((change / prevClose) * 100).toFixed(2)) : 0;
    const high = parseFloat(Number(meta.regularMarketDayHigh ?? ltp).toFixed(2));
    const low = parseFloat(Number(meta.regularMarketDayLow ?? ltp).toFixed(2));
    const open = parseFloat(Number(result.indicators?.quote?.[0]?.open?.slice(-1)[0] ?? ltp).toFixed(2));
    const volume = Number(meta.regularMarketVolume ?? 0);
    const high52 = meta.fiftyTwoWeekHigh ? parseFloat(Number(meta.fiftyTwoWeekHigh).toFixed(2)) : undefined;
    const low52 = meta.fiftyTwoWeekLow ? parseFloat(Number(meta.fiftyTwoWeekLow).toFixed(2)) : undefined;

    const quote: LiveQuoteResult = {
      symbol: symbol.toUpperCase(),
      ltp,
      prevClose,
      change,
      changePercent,
      high,
      low,
      open,
      volume,
      high52,
      low52,
      lastUpdated: new Date().toLocaleTimeString('en-IN', { hour12: false }),
      tickDirection: change >= 0 ? 'up' : 'down',
      isDelayed: true,
    };

    quoteCache.set(cacheKey, {
      data: quote,
      expiresAt: Date.now() + QUOTE_CACHE_TTL_MS,
    });

    return quote;
  } catch (err) {
    console.error(`Error fetching quote for ${symbol}:`, err);
    return null;
  }
}

/**
 * Fetch batch of quotes with concurrency limit
 */
export async function fetchBatchQuotes(symbols: string[]): Promise<Record<string, LiveQuoteResult>> {
  const results: Record<string, LiveQuoteResult> = {};
  const batchSize = 6;

  for (let i = 0; i < symbols.length; i += batchSize) {
    const chunk = symbols.slice(i, i + batchSize);
    const chunkPromises = chunk.map(async (sym) => {
      const quote = await fetchLiveQuote(sym);
      if (quote) {
        results[sym.toUpperCase()] = quote;
      }
    });
    await Promise.allSettled(chunkPromises);
  }

  return results;
}

/**
 * Fetch all market indices
 */
export async function fetchAllIndices(): Promise<IndexResult[]> {
  const cached = indexCache.get('ALL_INDICES');
  if (cached && Date.now() < cached.expiresAt) {
    return cached.data;
  }

  const symbols = Object.keys(INDEX_METADATA);
  const results: IndexResult[] = [];

  const promises = symbols.map(async (sym) => {
    const quote = await fetchLiveQuote(sym);
    if (quote) {
      results.push({
        symbol: sym,
        name: INDEX_METADATA[sym].name,
        ltp: quote.ltp,
        change: quote.change,
        changePercent: quote.changePercent,
        high: quote.high,
        low: quote.low,
        open: quote.open,
        prevClose: quote.prevClose,
        advances: 0,
        declines: 0,
        tickDirection: quote.tickDirection,
      });
    }
  });

  await Promise.allSettled(promises);

  // Preserve canonical display order
  const orderedResults = symbols
    .map(sym => results.find(r => r.symbol === sym))
    .filter((r): r is IndexResult => r !== undefined);

  if (orderedResults.length > 0) {
    indexCache.set('ALL_INDICES', {
      data: orderedResults,
      expiresAt: Date.now() + INDEX_CACHE_TTL_MS,
    });
  }

  return orderedResults;
}

/**
 * Fetch authentic historical OHLCV data for charts
 */
export async function fetchHistory(symbol: string, timeframe: string = '1D'): Promise<OHLCVCandle[]> {
  const cacheKey = `${symbol.toUpperCase()}_${timeframe}`;
  const cached = historyCache.get(cacheKey);
  if (cached && Date.now() < cached.expiresAt) {
    return cached.data;
  }

  const yahooSymbol = getYahooSymbol(symbol);

  // Map timeframe to Yahoo interval and range
  let interval = '1d';
  let range = '1y';

  switch (timeframe) {
    case '1m':
      interval = '1m';
      range = '5d';
      break;
    case '5m':
      interval = '5m';
      range = '5d';
      break;
    case '15m':
      interval = '15m';
      range = '5d';
      break;
    case '1h':
      interval = '60m';
      range = '1mo';
      break;
    case '1D':
      interval = '1d';
      range = '1y';
      break;
    case '1W':
      interval = '1wk';
      range = '2y';
      break;
    case '1M':
      interval = '1mo';
      range = '5y';
      break;
    default:
      interval = '1d';
      range = '1y';
  }

  const url = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(yahooSymbol)}?interval=${interval}&range=${range}`;

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10000);

    const response = await fetch(url, {
      headers: {
        'User-Agent': USER_AGENT,
        'Accept': 'application/json',
      },
      signal: controller.signal,
    });
    clearTimeout(timeout);

    if (!response.ok) {
      return [];
    }

    const data: any = await response.json();
    const result = data?.chart?.result?.[0];
    if (!result || !result.timestamp || !result.indicators?.quote?.[0]) {
      return [];
    }

    const timestamps: number[] = result.timestamp;
    const quotes = result.indicators.quote[0];
    const isDailyOrHigher = ['1D', '1W', '1M'].includes(timeframe);

    const candles: OHLCVCandle[] = [];

    for (let i = 0; i < timestamps.length; i++) {
      const open = quotes.open[i];
      const high = quotes.high[i];
      const low = quotes.low[i];
      const close = quotes.close[i];
      const volume = quotes.volume?.[i] ?? 0;

      // Filter invalid/null tick bars
      if (open == null || high == null || low == null || close == null) {
        continue;
      }

      let timeFormatted: string | number;
      if (isDailyOrHigher) {
        // Date string 'YYYY-MM-DD'
        const d = new Date(timestamps[i] * 1000);
        timeFormatted = d.toISOString().split('T')[0];
      } else {
        // Unix timestamp in seconds
        timeFormatted = timestamps[i];
      }

      candles.push({
        time: timeFormatted,
        open: parseFloat(Number(open).toFixed(2)),
        high: parseFloat(Number(high).toFixed(2)),
        low: parseFloat(Number(low).toFixed(2)),
        close: parseFloat(Number(close).toFixed(2)),
        volume: Math.round(Number(volume)),
      });
    }

    if (candles.length > 0) {
      historyCache.set(cacheKey, {
        data: candles,
        expiresAt: Date.now() + HISTORY_CACHE_TTL_MS,
      });
    }

    return candles;
  } catch (err) {
    console.error(`Error fetching history for ${symbol} (${timeframe}):`, err);
    return [];
  }
}
