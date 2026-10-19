import { fetchHistory } from './_lib/marketService';

export default async function handler(req: any, res: any) {
  // Enable CORS
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.statusCode = 204;
    res.end();
    return;
  }

  if (req.method !== 'GET') {
    res.statusCode = 405;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ error: 'Method Not Allowed' }));
    return;
  }

  // Parse query params
  let urlObj: URL;
  try {
    urlObj = new URL(req.url, `http://${req.headers?.host || 'localhost'}`);
  } catch {
    urlObj = new URL(req.url, 'http://localhost');
  }

  const symbol = req.query?.symbol || urlObj.searchParams.get('symbol');
  const timeframe = req.query?.timeframe || urlObj.searchParams.get('timeframe') || '1D';

  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Cache-Control', 'public, s-maxage=60, stale-while-revalidate=120');

  if (!symbol) {
    res.statusCode = 400;
    res.end(JSON.stringify({ error: 'Missing required query parameter: symbol' }));
    return;
  }

  try {
    const candles = await fetchHistory(symbol, timeframe);
    if (candles.length === 0) {
      res.statusCode = 404;
      res.end(JSON.stringify({ error: `Historical candles not found for symbol: ${symbol}` }));
      return;
    }
    res.statusCode = 200;
    res.end(JSON.stringify({ success: true, symbol, timeframe, data: candles }));
  } catch (error: any) {
    console.error(`API /api/history error for ${symbol}:`, error);
    res.statusCode = 500;
    res.end(JSON.stringify({ error: error.message || 'Internal Server Error' }));
  }
}
