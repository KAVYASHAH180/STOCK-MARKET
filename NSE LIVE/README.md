# NSE live analysis
No simulated or sample data. If Upstox fails, the app says so.
1. Install Node.js 18 or newer.
2. In Upstox, open Developer Apps, then the Analytics tab, and generate an Analytics Token (read-only).
3. Create `.env` here containing `UPSTOX_TOKEN=your_token`. Never commit it.
4. Run `node test.js`, then `node server.js`, and open http://localhost:3000
Before relying on it, compare price and indicators with your broker's chart.
