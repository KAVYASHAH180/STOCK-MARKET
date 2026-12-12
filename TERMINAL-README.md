# Terminal add-on (Dashboard / Markets / Equity / Geopolitics)

Adds new files only. Nothing existing is overwritten.

## Install
1. Unzip. Drag the `src` and `api` folders into the root of your GitHub repo (Add file > Upload files). They merge with your existing folders.
2. Mount the page with ONE of these:
   - react-router: `<Route path="/terminal" element={<TerminalApp />} />` and `import TerminalApp from './terminal/TerminalApp'`
   - no router: in `src/main.tsx`, render `<TerminalApp />` when `location.pathname.startsWith('/terminal')`
3. Commit. Vercel redeploys. Open `/terminal`, then use the tabs (#dashboard, #markets, #equity/RELIANCE.NS, #geo).

## Data
- Real quotes and candles come from `api/terminal-quotes.ts` (Yahoo chart endpoint). Events come from `api/terminal-events.ts` (GDELT).
- No simulation. If an API is unreachable (e.g. plain `vite dev`), the page shows an error instead of fake numbers. Use `vercel dev` locally or deploy to Vercel.
- Charts use real intraday (5-minute) history. Prices only move while the exchange is open; on weekends you see the last session.
- No new npm dependencies. Optional: add `@fontsource/jetbrains-mono` for the font.
