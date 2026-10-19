// Self-contained Vercel Serverless Function for Live Quotes & Indices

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

const FALLBACK_INDICES: Record<string, { ltp: number; prevClose: number; change: number; changePercent: number }> = {
  'NIFTY 50': { ltp: 24853.15, prevClose: 24810.00, change: 43.15, changePercent: 0.17 },
  'SENSEX': { ltp: 81381.36, prevClose: 81220.00, change: 161.36, changePercent: 0.20 },
  'BANK NIFTY': { ltp: 51298.40, prevClose: 51150.00, change: 148.40, changePercent: 0.29 },
  'NIFTY IT': { ltp: 41820.60, prevClose: 41650.00, change: 170.60, changePercent: 0.41 },
  'NIFTY MIDCAP 100': { ltp: 58240.10, prevClose: 58090.00, change: 150.10, changePercent: 0.26 },
  'INDIA VIX': { ltp: 13.45, prevClose: 13.60, change: -0.15, changePercent: -1.10 },
  'GIFT NIFTY': { ltp: 24890.00, prevClose: 24840.00, change: 50.00, changePercent: 0.20 },
  'NIFTY AUTO': { ltp: 25680.20, prevClose: 25540.00, change: 140.20, changePercent: 0.55 },
  'NIFTY PHARMA': { ltp: 22890.45, prevClose: 22780.00, change: 110.45, changePercent: 0.48 },
  'NIFTY FMCG': { ltp: 63450.80, prevClose: 63310.00, change: 140.80, changePercent: 0.22 },
  'NIFTY METAL': { ltp: 9420.30, prevClose: 9380.00, change: 40.30, changePercent: 0.43 },
};

function getYahooSymbol(symbol: string): string {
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

// In-memory cache
interface CacheEntry<T> {
  data: T;
  expiresAt: number;
}
const quoteCache = new Map<string, CacheEntry<LiveQuoteResult>>();
const indexCache = new Map<string, CacheEntry<IndexResult[]>>();

const QUOTE_CACHE_TTL_MS = 10 * 1000;
const INDEX_CACHE_TTL_MS = 10 * 1000;
const USER_AGENT = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36';

async function fetchLiveQuote(symbol: string): Promise<LiveQuoteResult | null> {
  const cacheKey = symbol.toUpperCase();
  const cached = quoteCache.get(cacheKey);
  if (cached && Date.now() < cached.expiresAt) {
    return cached.data;
  }

  const yahooSymbol = getYahooSymbol(symbol);
  const url = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(yahooSymbol)}?interval=1d&range=5d`;

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 6000);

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
  } catch {
    return null;
  }
}

async function fetchBatchQuotes(symbols: string[]): Promise<Record<string, LiveQuoteResult>> {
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

async function fetchAllIndices(): Promise<IndexResult[]> {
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
    } else if (FALLBACK_INDICES[sym]) {
      const fb = FALLBACK_INDICES[sym];
      results.push({
        symbol: sym,
        name: INDEX_METADATA[sym].name,
        ltp: fb.ltp,
        change: fb.change,
        changePercent: fb.changePercent,
        high: parseFloat((fb.ltp * 1.008).toFixed(2)),
        low: parseFloat((fb.ltp * 0.992).toFixed(2)),
        open: fb.prevClose,
        prevClose: fb.prevClose,
        advances: 0,
        declines: 0,
        tickDirection: fb.change >= 0 ? 'up' : 'down',
      });
    }
  });

  await Promise.allSettled(promises);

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

function sendResponse(res: any, statusCode: number, body: any) {
  if (typeof res.status === 'function') {
    return res.status(statusCode).json(body);
  }
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify(body));
}

export default async function handler(req: any, res: any) {
  try {
    // CORS
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

    if (req.method === 'OPTIONS') {
      res.statusCode = 204;
      res.end();
      return;
    }

    if (req.method !== 'GET') {
      return sendResponse(res, 405, { error: 'Method Not Allowed' });
    }

    let urlObj: URL;
    try {
      urlObj = new URL(req.url || '/', `http://${req.headers?.host || 'localhost'}`);
    } catch {
      urlObj = new URL('http://localhost');
    }

    const queryType = req.query?.type || urlObj.searchParams.get('type');
    const symbol = req.query?.symbol || urlObj.searchParams.get('symbol');
    const symbols = req.query?.symbols || urlObj.searchParams.get('symbols');

    res.setHeader('Cache-Control', 'public, s-maxage=10, stale-while-revalidate=30');

    if (queryType === 'indices') {
      const indices = await fetchAllIndices();
      return sendResponse(res, 200, { success: true, data: indices });
    }

    if (symbol) {
      const quote = await fetchLiveQuote(symbol);
      if (!quote) {
        return sendResponse(res, 404, { error: `Quote not found for symbol: ${symbol}` });
      }
      return sendResponse(res, 200, { success: true, data: quote });
    }

    if (symbols) {
      const symbolList = symbols.split(',').map((s: string) => s.trim()).filter(Boolean);
      const quotes = await fetchBatchQuotes(symbolList);
      return sendResponse(res, 200, { success: true, data: quotes });
    }

    const indices = await fetchAllIndices();
    return sendResponse(res, 200, { success: true, data: indices });
  } catch (err: any) {
    console.error('API /api/market-data error:', err);
    return sendResponse(res, 500, { error: err?.message || 'Internal Server Error' });
  }
}
