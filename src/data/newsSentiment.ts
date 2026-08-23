export interface MarketNewsItem {
  id: string;
  title: string;
  source: string;
  timeAgo: string;
  sentiment: 'Bullish' | 'Neutral' | 'Bearish';
  relatedSymbols: string[];
  summary: string;
  category: 'Corporate' | 'Macro' | 'Sector' | 'F&O';
}

export interface EconomicEvent {
  id: string;
  date: string;
  event: string;
  country: string;
  impact: 'High' | 'Medium' | 'Low';
  previous: string;
  forecast: string;
  actual?: string;
  description: string;
}

export const MARKET_NEWS: MarketNewsItem[] = [
  {
    id: 'n1',
    title: 'Reliance AGM: Board announces 1:1 Bonus Share; New Energy giga-factories on track for 2026 commissioning',
    source: 'Moneycontrol',
    timeAgo: '18m ago',
    sentiment: 'Bullish',
    relatedSymbols: ['RELIANCE'],
    summary: 'Reliance Industries management confirmed 1:1 bonus issue approval and shared key roadmap milestones for solar PV and battery gigafactories in Jamnagar.',
    category: 'Corporate'
  },
  {
    id: 'n2',
    title: 'TCS inks multi-year $1.2B digital transformation deal with European telecom giant',
    source: 'Economic Times',
    timeAgo: '42m ago',
    sentiment: 'Bullish',
    relatedSymbols: ['TCS', 'INFY'],
    summary: 'Tata Consultancy Services announced a major enterprise AI and cloud migration contract, boosting investor confidence across the NIFTY IT pack.',
    category: 'Corporate'
  },
  {
    id: 'n3',
    title: 'RBI MPC Meeting Minutes: Inflation trajectory cooling toward 4% target; room for rate cuts by early 2027',
    source: 'Livemint',
    timeAgo: '1h ago',
    sentiment: 'Bullish',
    relatedSymbols: ['HDFCBANK', 'ICICIBANK', 'SBIN', 'BAJFINANCE'],
    summary: 'Reserve Bank of India commentary struck a dovish tone as food inflation normalized and industrial Capex cycles remained resilient.',
    category: 'Macro'
  },
  {
    id: 'n4',
    title: 'Tata Motors JLR wholesale volumes surge 14% YoY driven by Defender and Range Rover demand',
    source: 'CNBC-TV18',
    timeAgo: '2h ago',
    sentiment: 'Bullish',
    relatedSymbols: ['TATAMOTORS'],
    summary: 'Jaguar Land Rover order books stay robust at 168k units with net cash position improving further in Q2.',
    category: 'Corporate'
  },
  {
    id: 'n5',
    title: 'FIIs turn net buyers in Indian cash equities for 3rd straight session, pumping ₹3,400 Cr',
    source: 'Bloomberg India',
    timeAgo: '3h ago',
    sentiment: 'Bullish',
    relatedSymbols: ['NIFTY 50', 'BANK NIFTY'],
    summary: 'Foreign portfolio flows returned aggressively to large-cap Indian financials and capital goods stocks following stable USD/INR.',
    category: 'F&O'
  }
];

export const ECONOMIC_CALENDAR: EconomicEvent[] = [
  {
    id: 'e1',
    date: '28 Aug 2026',
    event: 'India Q1 GDP Growth Data (YoY)',
    country: 'India',
    impact: 'High',
    previous: '7.8%',
    forecast: '7.2%',
    description: 'Central Statistics Office release on Indian economic expansion.'
  },
  {
    id: 'e2',
    date: '04 Sep 2026',
    event: 'US Non-Farm Payrolls (NFP) & Unemployment',
    country: 'US',
    impact: 'High',
    previous: '114K',
    forecast: '160K',
    description: 'Key trigger for US Federal Reserve interest rate trajectory.'
  },
  {
    id: 'e3',
    date: '12 Sep 2026',
    event: 'India CPI Inflation Rate',
    country: 'India',
    impact: 'High',
    previous: '3.54%',
    forecast: '3.65%',
    description: 'Headline retail inflation rate measured by MoSPI.'
  },
  {
    id: 'e4',
    date: '18 Sep 2026',
    event: 'US FOMC Fed Interest Rate Decision',
    country: 'US',
    impact: 'High',
    previous: '5.50%',
    forecast: '5.25%',
    description: 'Expected 25 bps interest rate reduction by Jerome Powell.'
  }
];
