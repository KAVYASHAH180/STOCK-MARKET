# 🇮🇳 Bharat Quant Terminal - Real-Time Indian Stock Market Analyzer (NSE & BSE)

[![React](https://img.shields.io/badge/React-19-blue.svg)](https://reactjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-blue.svg)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-6.x-purple.svg)](https://vitejs.dev/)
[![Tailwind CSS](https://img.shields.io/badge/TailwindCSS-4.x-38B2AC.svg)](https://tailwindcss.com/)
[![TradingView Charts](https://img.shields.io/badge/TradingView-Lightweight_Charts-green.svg)](https://tradingview.github.io/lightweight-charts/)
[![License](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

A professional-grade, high-performance real-time stock analysis and research platform for the Indian stock market (NSE — National Stock Exchange & BSE — Bombay Stock Exchange). Designed as a fusion of **TradingView**, **Screener.in**, and a **Bloomberg Terminal**.

---

## 🌟 Key Features & Modules

### 1. 📈 TradingView-Style Interactive Charting Engine
- Hardware-accelerated canvas charting powered by **TradingView Lightweight Charts v5**.
- Multi-timeframe resolutions: `1m`, `5m`, `15m`, `1h`, `1D`, `1W`, `1M`.
- Chart types: **Candlestick**, **Line**, and **Area** series.
- **Technical Indicators**:
  - Moving Averages: SMA 20 (Amber), SMA 50 (Blue), SMA 200 (Purple), EMA 9 (Orange).
  - Bollinger Bands (20, 2) with Upper, Middle, and Lower bands.
  - VWAP (Volume Weighted Average Price).
  - Sub-Panels: RSI 14 (with 70/30 threshold markers) and Volume Histogram with bull/bear bar coloring.
- **AI Pattern Markers**: Candlestick patterns (Hammer, Bullish Engulfing, Shooting Star, Doji) plotted dynamically with target prices and stop-losses.
- Interactive crosshair displaying `Open`, `High`, `Low`, `Close`, `Volume`, and intraday **Pivot Points** (`Pivot`, `R1`, `S1`).

### 2. 📊 Deep Fundamental Research (Screener.in Investor Lens)
- **10-Year Financial Statements**:
  - Profit & Loss Statement (Consolidated): Sales, Expenses, EBITDA, OPM %, Other Income, Interest, Depreciation, PBT, Net Profit, EPS.
  - Balance Sheet: Share Capital, Reserves, Borrowings, Total Liabilities, Net Fixed Assets, CWIP, Investments.
  - Cash Flow Statement: Cash from Operations, Investing, and Financing.
- **Key Valuation Ratios**: Market Cap, Stock P/E, P/B, EPS (TTM), ROCE %, ROE %, Debt to Equity, Dividend Yield %, Beta, 52-Week High/Low.
- **Sector Peer Benchmarking**: Auto-compares selected equities with 4 sector peers.
- **Shareholding Pattern & Promoter Pledge Tracker**:
  - Historical quarterly promoter, FII, DII, and public holding distribution.
  - Dedicated **Promoter Pledge Risk Alert** (critical corporate governance signal in Indian markets).
- **Institutional Deals & Corporate Actions**:
  - Bulk & Block deals tracker (SEBI / NSE disclosures).
  - Corporate actions & earnings calendar (Dividends, Splits, Bonus, Results).

### 3. ⚡ F&O (Futures & Options) Derivatives Suite
- Side-by-side **Call & Put Option Chain matrix** across multiple weekly & monthly expiries.
- Strike ladder highlighting the **ATM (At-the-Money) Strike Zone**.
- Open Interest (OI) buildup, Change in OI, IV %, Volume, and LTP.
- Real-time **Put-Call Ratio (PCR)** sentiment gauge and **Max Pain Strike** computation.
- Near-month Futures basis tracking (spot vs. futures premium/discount).

### 4. 🔍 Quantitative & Valuation Screener
- Pre-built quantitative strategy filters:
  - *High ROCE & Pristine Balance Sheet* (ROCE > 20%, ROE > 18%, D/E < 0.5)
  - *Undervalued Compounders* (P/E < 25 & ROCE > 15%)
  - *High Dividend Yield Champions* (Div Yield >= 1.5%)
  - *Intraday Bullish Breakout* (> 1.2% gain with volume)
  - *NIFTY 50 Bluechip Pack*
- Interactive ROCE slider, P/E filters, and Sector selection with 1-click analysis.

### 5. 💼 Portfolio Management & Indian Tax Estimator
- Real-time holdings portfolio tracker with live P&L, invested vs. current value, and day's return.
- **Indian Capital Gains Tax Calculator (Union Budget 2024-25 / 2025-26 Provisions)**:
  - **STCG (Short-Term Capital Gains, held < 12M)**: Flat **20%** tax liability.
  - **LTCG (Long-Term Capital Gains, held >= 12M)**: **12.5%** tax applied on gains exceeding the **₹1,25,000** annual statutory exemption limit.
- **SIP (Systematic Investment Plan) What-If Simulator**:
  - Compounding corpus wealth projector with step-up CAGR option and interactive growth area chart.
- **Asset Allocation**: Sector breakdown and Market Cap distribution (Large/Mid/Small Cap).

### 6. 🤖 AI Market Intelligence & Health Scorecard
- **AI Stock Health Report Card**: Composite health grade (`A+` to `D`) synthesized from Technicals (30%), Fundamentals (30%), Valuation (20%), and Promoter/Institutional backing (20%).
- **"Why Did This Stock Move Today?"**: Automated AI narrative explaining intraday price action and order flow.
- **Conversational Research Assistant**: Interactive Q&A analyst trained on Indian market filings, ratios, and tax guidelines.

### 7. 🌐 Macro Research, Sector Heatmap & Live News
- **Sector Rotation Heatmap**: Visual grid showing relative capital flow across all NSE sectors.
- **Global Markets & Pre-Market Sentiment Gauge**: Wall Street (S&P 500, Nasdaq, Dow), Brent Crude ($/bbl), USD/INR, and Asian indices.
- **FII/DII Net Cash Market Inflows Table**: Daily breakdown of institutional buying/selling in ₹ Crores.

---

## 🛠️ Tech Stack

- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS 4, React Router, Lucide Icons, Recharts
- **Charting**: TradingView Lightweight Charts (`lightweight-charts` v5)
- **3D intro**: Three.js via `@react-three/fiber` / `drei` (lazy-loaded, with a CSS fallback for no-WebGL / reduced-motion)
- **Auth & storage**: Supabase (email + Google/GitHub OAuth, profiles & watchlists with Row Level Security — see `supabase/schema.sql`)
- **Backend**: Vercel serverless functions in `/api` (`market-data`, `history`) proxying Yahoo Finance, so the browser never calls it directly
- **Voice**: Browser Web Speech API for voice commands (`Ctrl/Cmd + M`)
- **Tax Engine**: Indian Income Tax Act Sec 111A & 112A (Budget 2024-2025 rules)
- **Testing**: Vitest

---

## 📡 Data Sources — What's Real and What Isn't

| Module | Source |
|---|---|
| Quotes, indices, historical candles | **Real** — Yahoo Finance (NSE/BSE, ~15 min delayed), with hardcoded fallback values if the feed is unavailable |
| Intraday ticks between syncs | **Simulated** by the in-app price engine |
| Financial statements, shareholding, bulk/block deals, option chain, news, FII/DII, global markets | **Static sample data** in `src/data/` |
| AI health score, pattern markers, "why did it move", research assistant | **Rule-based heuristics** (`aiInsightsEngine.ts`) — not an LLM |

Treat everything outside the first row as illustrative.

---

## 🚀 Getting Started

### Prerequisites
- Node.js (v18 or higher)
- npm / yarn / pnpm

### Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/KAVYASHAH180/STOCK-MARKET.git
   cd STOCK-MARKET
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start the development server:**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) in your browser.

4. **Configure environment variables** (needed for login/signup):
   ```bash
   cp .env.example .env
   # then set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY
   ```
   Run `supabase/schema.sql` in your Supabase project's SQL editor to create the tables.

5. **Build for production:**
   ```bash
   npm run build
   npm run preview
   ```

### Scripts
| Command | What it does |
|---|---|
| `npm run dev` | Dev server on port 3000, including the `/api` routes |
| `npm run build` | Typecheck (`tsc -b`) + production build |
| `npm run lint` | Lint with oxlint |
| `npm test` | Run unit tests (Vitest) |

### Deploying
The repo is set up for Vercel: `vercel.json` rewrites `/api/*` to the serverless functions and everything else to the SPA. Add the two `VITE_SUPABASE_*` variables in the Vercel project settings.

---

## ⌨️ Shortcuts & Navigation
- Press **`Ctrl + K`** (or **`Cmd + K`**) to open the fuzzy stock search palette across 100+ NSE/BSE listed companies.
- Press **`Ctrl + M`** (or **`Cmd + M`**) to open the voice command assistant.
- Click any peer stock or watchlist item to instantly load its full chart, financials, and option chain.

---

## ⚖️ Compliance & Disclaimer
*This platform is developed strictly for educational, informational, and research purposes. It does not constitute financial or investment advice. Always consult a SEBI-registered investment advisor (RIA) before making financial decisions.*
