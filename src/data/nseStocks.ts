import { StockQuote } from '../types/stock';
import { NIFTY_50_STOCKS } from './nifty50';
import { MIDCAP_STOCKS } from './midcaps';

export const NSE_STOCKS: StockQuote[] = [
  ...NIFTY_50_STOCKS,
  ...MIDCAP_STOCKS,
];
