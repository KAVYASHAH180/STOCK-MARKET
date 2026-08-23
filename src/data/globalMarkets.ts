export interface GlobalMarketAsset {
  symbol: string;
  name: string;
  region: 'US' | 'Asia' | 'Europe' | 'Commodities' | 'Forex';
  ltp: number;
  change: number;
  changePercent: number;
  sentiment: 'Bullish' | 'Neutral' | 'Bearish';
}

export const GLOBAL_MARKETS: GlobalMarketAsset[] = [
  { symbol: 'S&P 500', name: 'S&P 500 (US)', region: 'US', ltp: 5635.40, change: 48.20, changePercent: 0.86, sentiment: 'Bullish' },
  { symbol: 'NASDAQ', name: 'Nasdaq 100', region: 'US', ltp: 19820.60, change: 215.40, changePercent: 1.10, sentiment: 'Bullish' },
  { symbol: 'DOW JONES', name: 'Dow Jones Industrial', region: 'US', ltp: 40850.10, change: 188.00, changePercent: 0.46, sentiment: 'Bullish' },
  { symbol: 'NIKKEI 225', name: 'Nikkei 225 (Japan)', region: 'Asia', ltp: 38240.00, change: 360.50, changePercent: 0.95, sentiment: 'Bullish' },
  { symbol: 'HANG SENG', name: 'Hang Seng (Hong Kong)', region: 'Asia', ltp: 17620.40, change: -85.20, changePercent: -0.48, sentiment: 'Neutral' },
  { symbol: 'FTSE 100', name: 'FTSE 100 (UK)', region: 'Europe', ltp: 8280.50, change: 24.10, changePercent: 0.29, sentiment: 'Neutral' },
  { symbol: 'BRENT CRUDE', name: 'Brent Crude Oil ($/bbl)', region: 'Commodities', ltp: 76.85, change: -1.25, changePercent: -1.60, sentiment: 'Bullish' },
  { symbol: 'USD/INR', name: 'US Dollar / Indian Rupee', region: 'Forex', ltp: 83.88, change: -0.04, changePercent: -0.05, sentiment: 'Bullish' },
  { symbol: 'US 10Y YIELD', name: 'US 10-Year Treasury Yield (%)', region: 'US', ltp: 3.82, change: -0.04, changePercent: -1.04, sentiment: 'Bullish' }
];

export function calculatePreMarketSentiment(): { score: number; verdict: string; description: string } {
  // Score from 0 (Extremely Bearish) to 100 (Extremely Bullish)
  // US + Asian gains + falling crude + stable USDINR = Bullish for India
  const score = 78;
  return {
    score,
    verdict: 'Strong Bullish Opening Bias',
    description: 'Overnight rally in US Tech (Nasdaq +1.10%) combined with easing Brent crude prices ($76.85) provides strong tailwinds for Indian equities. GIFT NIFTY indicates a gap-up start of +65 points.'
  };
}
