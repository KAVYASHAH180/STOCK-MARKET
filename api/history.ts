// Self-contained Vercel Serverless Function for Historical OHLCV Candles

export interface OHLCVCandle {
  time: string | number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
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

interface CacheEntry<T> {
  data: T;
  expiresAt: number;
}
const historyCache = new Map<string, CacheEntry<OHLCVCandle[]>>();
const HISTORY_CACHE_TTL_MS = 60 * 1000;
const USER_AGENT = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36';

async function fetchHistory(symbol: string, timeframe: string = '1D'): Promise<OHLCVCandle[]> {
  const cacheKey = `${symbol.toUpperCase()}_${timeframe}`;
  const cached = historyCache.get(cacheKey);
  if (cached && Date.now() < cached.expiresAt) {
    return cached.data;
  }

  const yahooSymbol = getYahooSymbol(symbol);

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
    const timeout = setTimeout(() => controller.abort(), 9000);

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

      if (open == null || high == null || low == null || close == null) {
        continue;
      }

      let timeFormatted: string | number;
      if (isDailyOrHigher) {
        const d = new Date(timestamps[i] * 1000);
        timeFormatted = d.toISOString().split('T')[0];
      } else {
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
  } catch {
    return [];
  }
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

    const symbol = req.query?.symbol || urlObj.searchParams.get('symbol');
    const timeframe = req.query?.timeframe || urlObj.searchParams.get('timeframe') || '1D';

    res.setHeader('Cache-Control', 'public, s-maxage=60, stale-while-revalidate=120');

    if (!symbol) {
      return sendResponse(res, 400, { error: 'Missing required query parameter: symbol' });
    }

    const candles = await fetchHistory(symbol, timeframe);
    if (candles.length === 0) {
      return sendResponse(res, 404, { error: `Historical candles not found for symbol: ${symbol}` });
    }

    return sendResponse(res, 200, { success: true, symbol, timeframe, data: candles });
  } catch (err: any) {
    console.error(`API /api/history error:`, err);
    return sendResponse(res, 500, { error: err?.message || 'Internal Server Error' });
  }
}
