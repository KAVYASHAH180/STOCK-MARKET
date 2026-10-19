import { fetchLiveQuote, fetchBatchQuotes, fetchAllIndices } from './_lib/marketService';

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

  // Parse query params (works for both Vercel req.query and Node req.url)
  let urlObj: URL;
  try {
    urlObj = new URL(req.url, `http://${req.headers?.host || 'localhost'}`);
  } catch {
    urlObj = new URL(req.url, 'http://localhost');
  }

  const queryType = req.query?.type || urlObj.searchParams.get('type');
  const symbol = req.query?.symbol || urlObj.searchParams.get('symbol');
  const symbols = req.query?.symbols || urlObj.searchParams.get('symbols');

  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Cache-Control', 'public, s-maxage=10, stale-while-revalidate=30');

  try {
    if (queryType === 'indices') {
      const indices = await fetchAllIndices();
      res.statusCode = 200;
      res.end(JSON.stringify({ success: true, data: indices }));
      return;
    }

    if (symbol) {
      const quote = await fetchLiveQuote(symbol);
      if (!quote) {
        res.statusCode = 404;
        res.end(JSON.stringify({ error: `Quote not found for symbol: ${symbol}` }));
        return;
      }
      res.statusCode = 200;
      res.end(JSON.stringify({ success: true, data: quote }));
      return;
    }

    if (symbols) {
      const symbolList = symbols.split(',').map((s: string) => s.trim()).filter(Boolean);
      const quotes = await fetchBatchQuotes(symbolList);
      res.statusCode = 200;
      res.end(JSON.stringify({ success: true, data: quotes }));
      return;
    }

    // Default: return indices
    const indices = await fetchAllIndices();
    res.statusCode = 200;
    res.end(JSON.stringify({ success: true, data: indices }));
  } catch (error: any) {
    console.error('API /api/market-data error:', error);
    res.statusCode = 500;
    res.end(JSON.stringify({ error: error.message || 'Internal Server Error' }));
  }
}
