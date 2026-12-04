import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { fileURLToPath, URL } from 'node:url'
import { fetchLiveQuote, fetchBatchQuotes, fetchAllIndices, fetchHistory } from './api/_lib/marketService.ts'

function apiDevMiddleware(): Plugin {
  return {
    name: 'api-dev-middleware',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        if (!req.url) return next();

        let parsedUrl: URL;
        try {
          parsedUrl = new URL(req.url, `http://${req.headers.host || 'localhost:3000'}`);
        } catch {
          return next();
        }

        if (parsedUrl.pathname === '/api/market-data') {
          res.setHeader('Content-Type', 'application/json');
          res.setHeader('Access-Control-Allow-Origin', '*');
          const type = parsedUrl.searchParams.get('type');
          const symbol = parsedUrl.searchParams.get('symbol');
          const symbols = parsedUrl.searchParams.get('symbols');

          try {
            if (type === 'indices') {
              const indices = await fetchAllIndices();
              res.statusCode = 200;
              res.end(JSON.stringify({ success: true, data: indices }));
              return;
            }
            if (symbol) {
              const quote = await fetchLiveQuote(symbol);
              if (!quote) {
                res.statusCode = 404;
                res.end(JSON.stringify({ error: `Quote not found: ${symbol}` }));
                return;
              }
              res.statusCode = 200;
              res.end(JSON.stringify({ success: true, data: quote }));
              return;
            }
            if (symbols) {
              const list = symbols.split(',').map(s => s.trim()).filter(Boolean);
              const quotes = await fetchBatchQuotes(list);
              res.statusCode = 200;
              res.end(JSON.stringify({ success: true, data: quotes }));
              return;
            }

            const indices = await fetchAllIndices();
            res.statusCode = 200;
            res.end(JSON.stringify({ success: true, data: indices }));
            return;
          } catch (err: any) {
            res.statusCode = 500;
            res.end(JSON.stringify({ error: err.message || 'Internal Server Error' }));
            return;
          }
        }

        if (parsedUrl.pathname === '/api/history') {
          res.setHeader('Content-Type', 'application/json');
          res.setHeader('Access-Control-Allow-Origin', '*');
          const symbol = parsedUrl.searchParams.get('symbol');
          const timeframe = parsedUrl.searchParams.get('timeframe') || '1D';

          if (!symbol) {
            res.statusCode = 400;
            res.end(JSON.stringify({ error: 'Missing required query parameter: symbol' }));
            return;
          }

          try {
            const candles = await fetchHistory(symbol, timeframe);
            res.statusCode = 200;
            res.end(JSON.stringify({ success: true, symbol, timeframe, data: candles }));
            return;
          } catch (err: any) {
            res.statusCode = 500;
            res.end(JSON.stringify({ error: err.message || 'Internal Server Error' }));
            return;
          }
        }

        next();
      });
    },
  };
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    apiDevMiddleware(),
  ],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  server: {
    port: 3000,
    open: false,
  },
})

