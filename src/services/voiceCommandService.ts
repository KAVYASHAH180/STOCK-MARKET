import { StockQuote } from '../types/stock';
import { ActiveTab } from '../components/common/Header';

export interface VoiceCommandResult {
  action: 'NAVIGATE_STOCK' | 'CHECK_PRICE' | 'SWITCH_TAB' | 'FILTER_WATCHLIST' | 'SEARCH' | 'TOGGLE_MUTE' | 'HELP' | 'UNKNOWN';
  targetSymbol?: string;
  tab?: ActiveTab;
  filter?: 'ALL' | 'NIFTY50' | 'FNO' | 'GAINERS' | 'LOSERS';
  searchQuery?: string;
  feedbackText: string;
}

const COMMON_NAME_MAP: Record<string, string> = {
  'reliance': 'RELIANCE',
  'ril': 'RELIANCE',
  'tcs': 'TCS',
  'tata consultancy': 'TCS',
  'tata consultancy services': 'TCS',
  'hdfc': 'HDFCBANK',
  'hdfc bank': 'HDFCBANK',
  'infy': 'INFY',
  'infosys': 'INFY',
  'icici': 'ICICIBANK',
  'icici bank': 'ICICIBANK',
  'sbi': 'SBIN',
  'state bank': 'SBIN',
  'state bank of india': 'SBIN',
  'airtel': 'BHARTIARTL',
  'bharti': 'BHARTIARTL',
  'bharti airtel': 'BHARTIARTL',
  'itc': 'ITC',
  'lt': 'LT',
  'l&t': 'LT',
  'larsen': 'LT',
  'larsen and toubro': 'LT',
  'bajaj finance': 'BAJFINANCE',
  'tata motors': 'TATAMOTORS',
  'maruti': 'MARUTI',
  'maruti suzuki': 'MARUTI',
  'sun pharma': 'SUNPHARMA',
  'sun pharmaceutical': 'SUNPHARMA',
  'ntpc': 'NTPC',
  'kotak': 'KOTAKBANK',
  'kotak bank': 'KOTAKBANK',
  'kotak mahindra': 'KOTAKBANK',
  'm&m': 'M&M',
  'mahindra': 'M&M',
  'mahindra and mahindra': 'M&M',
  'adani': 'ADANIENT',
  'adani enterprises': 'ADANIENT',
  'adani ports': 'ADANIPORTS',
  'titan': 'TITAN',
  'power grid': 'POWERGRID',
  'powergrid': 'POWERGRID',
  'ongc': 'ONGC',
  'coal india': 'COALINDIA',
  'bajaj auto': 'BAJAJ-AUTO',
  'ultratech': 'ULTRACEMCO',
  'ultratech cement': 'ULTRACEMCO',
  'asian paints': 'ASIANPAINT',
  'asian paint': 'ASIANPAINT',
  'trent': 'TRENT',
  'zudio': 'TRENT',
  'bel': 'BEL',
  'bharat electronics': 'BEL',
  'jsw steel': 'JSWSTEEL',
  'tata steel': 'TATASTEEL',
  'hcl': 'HCLTECH',
  'hcl tech': 'HCLTECH',
  'wipro': 'WIPRO',
  'tech mahindra': 'TECHM',
  'nestle': 'NESTLEIND',
  'nestle india': 'NESTLEIND',
  'grasim': 'GRASIM',
  'cipla': 'CIPLA',
  'dr reddy': 'DRREDDY',
  'hero': 'HEROMOTOCO',
  'hero motocorp': 'HEROMOTOCO',
  'eicher': 'EICHERMOT',
  'eicher motors': 'EICHERMOT',
  'royal enfield': 'EICHERMOT',
  'britannia': 'BRITANNIA',
  'tata consumer': 'TATACONSUM',
};

export class VoiceCommandService {
  /**
   * Check if browser Web Speech API is supported
   */
  public static isSpeechRecognitionSupported(): boolean {
    return typeof window !== 'undefined' && Boolean(
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
    );
  }

  /**
   * Match a spoken company name or ticker to an official stock symbol
   */
  public static matchSymbol(input: string, availableStocks: StockQuote[]): string | null {
    const cleaned = input.toLowerCase().replace(/[^a-z0-9&]/g, ' ').trim();

    // 1. Direct symbol match
    for (const stock of availableStocks) {
      if (cleaned === stock.symbol.toLowerCase() || cleaned.includes(stock.symbol.toLowerCase())) {
        return stock.symbol;
      }
    }

    // 2. Check aliases / common names map
    for (const [name, sym] of Object.entries(COMMON_NAME_MAP)) {
      if (cleaned === name || cleaned.includes(name)) {
        return sym;
      }
    }

    // 3. Substring match on full company names
    for (const stock of availableStocks) {
      const stockName = stock.name.toLowerCase();
      if (cleaned.length >= 3 && (stockName.includes(cleaned) || cleaned.includes(stockName.slice(0, 5)))) {
        return stock.symbol;
      }
    }

    return null;
  }

  /**
   * Parse speech transcript and determine intent
   */
  public static parseCommand(
    rawTranscript: string,
    availableStocks: StockQuote[],
    activeStock?: StockQuote
  ): VoiceCommandResult {
    const text = rawTranscript.toLowerCase().trim();

    // 1. Help commands
    if (text === 'help' || text.includes('what can you do') || text.includes('how to use') || text.includes('commands')) {
      return {
        action: 'HELP',
        feedbackText: 'You can say: "Show RELIANCE", "What is the price of TCS?", "Show options", or "Top gainers".',
      };
    }

    // 2. Mute / Unmute voice
    if (text.includes('mute voice') || text.includes('stop speaking') || text.includes('be quiet') || text === 'mute') {
      return {
        action: 'TOGGLE_MUTE',
        feedbackText: 'Voice feedback muted.',
      };
    }

    // 3. Watchlist Filter intents
    if (text.includes('top gainer') || text.includes('highest gainers') || text.includes('gainers')) {
      return {
        action: 'FILTER_WATCHLIST',
        filter: 'GAINERS',
        feedbackText: 'Displaying top market gainers.',
      };
    }
    if (text.includes('top loser') || text.includes('biggest losers') || text.includes('losers')) {
      return {
        action: 'FILTER_WATCHLIST',
        filter: 'LOSERS',
        feedbackText: 'Displaying top market losers.',
      };
    }
    if (text.includes('nifty 50') || text.includes('nifty fifty') || text.includes('show nifty pack')) {
      return {
        action: 'FILTER_WATCHLIST',
        filter: 'NIFTY50',
        feedbackText: 'Filtering watchlist for NIFTY 50 bluechips.',
      };
    }
    if (text.includes('all stocks') || text.includes('reset watchlist')) {
      return {
        action: 'FILTER_WATCHLIST',
        filter: 'ALL',
        feedbackText: 'Showing all NSE market watch equities.',
      };
    }

    // 4. Tab Navigation intents
    if (text.includes('option chain') || text.includes('options') || text.includes('f&o') || text.includes('derivatives')) {
      return {
        action: 'SWITCH_TAB',
        tab: 'options',
        feedbackText: 'Switched to Futures & Options derivative chain.',
      };
    }
    if (text.includes('fundamentals') || text.includes('financials') || text.includes('balance sheet') || text.includes('profit and loss')) {
      return {
        action: 'SWITCH_TAB',
        tab: 'fundamentals',
        feedbackText: 'Switched to 10-year fundamental financials and ratios.',
      };
    }
    if (text.includes('screener') || text.includes('valuation screener') || text.includes('stock screener')) {
      return {
        action: 'SWITCH_TAB',
        tab: 'screener',
        feedbackText: 'Switched to Quantitative Valuation Screener.',
      };
    }
    if (text.includes('portfolio') || text.includes('tax') || text.includes('my holdings') || text.includes('tax estimator')) {
      return {
        action: 'SWITCH_TAB',
        tab: 'portfolio',
        feedbackText: 'Switched to Portfolio Manager & Indian Tax Estimator.',
      };
    }
    if (text.includes('ai') || text.includes('health report') || text.includes('pattern') || text.includes('assistant')) {
      return {
        action: 'SWITCH_TAB',
        tab: 'ai',
        feedbackText: 'Switched to AI Market Intelligence & Health Scorecard.',
      };
    }
    if (text.includes('heatmap') || text.includes('news') || text.includes('sector') || text.includes('global markets')) {
      return {
        action: 'SWITCH_TAB',
        tab: 'market',
        feedbackText: 'Switched to Sector Heatmap and Global News.',
      };
    }
    if (text.includes('chart') || text.includes('technical chart') || text.includes('trading chart')) {
      return {
        action: 'SWITCH_TAB',
        tab: 'chart',
        feedbackText: 'Switched to TradingView chart.',
      };
    }

    // 5. Price query: "what is the price of [stock]?", "price of [stock]"
    if (text.includes('price') || text.includes('how much is') || text.includes('current rate') || text.includes('trading at')) {
      const symbol = this.matchSymbol(text, availableStocks) || activeStock?.symbol;
      if (symbol) {
        const found = availableStocks.find(s => s.symbol === symbol) || activeStock;
        if (found) {
          const sign = found.change >= 0 ? 'up' : 'down';
          return {
            action: 'CHECK_PRICE',
            targetSymbol: symbol,
            feedbackText: `${found.symbol} is trading at ₹${found.ltp.toLocaleString('en-IN', { minimumFractionDigits: 2 })}, ${sign} ${Math.abs(found.changePercent).toFixed(2)}% today.`,
          };
        }
      }
    }

    // 6. Navigation to specific stock: "show me [stock]", "open [stock]", "look at [stock]"
    const matchedSym = this.matchSymbol(text, availableStocks);
    if (matchedSym) {
      const stock = availableStocks.find(s => s.symbol === matchedSym);
      return {
        action: 'NAVIGATE_STOCK',
        targetSymbol: matchedSym,
        tab: 'chart',
        feedbackText: `Loading ${matchedSym}${stock ? ` (${stock.name})` : ''} on TradingView chart.`,
      };
    }

    // 7. Search query: "search for [query]", "find [query]"
    if (text.startsWith('search for ') || text.startsWith('find ') || text.startsWith('search ')) {
      const query = text.replace(/^(search for|find|search)\s+/, '').trim();
      return {
        action: 'SEARCH',
        searchQuery: query,
        feedbackText: `Searching terminal directory for "${query}"...`,
      };
    }

    // Fallback if unmatched
    return {
      action: 'UNKNOWN',
      feedbackText: `Didn't recognize that command. Try saying: "Show RELIANCE", "What is the price of TCS?", or "Show top gainers".`,
    };
  }

  /**
   * Speak response back via browser SpeechSynthesis API
   */
  public static speak(text: string, isMuted: boolean = false) {
    if (isMuted || typeof window === 'undefined' || !('speechSynthesis' in window)) {
      return;
    }

    try {
      window.speechSynthesis.cancel(); // Stop any pending utterances
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 1.05;
      utterance.pitch = 1.0;
      utterance.lang = 'en-IN'; // Indian English pronunciation if available

      // Pick an English voice if present
      const voices = window.speechSynthesis.getVoices();
      const inVoice = voices.find(v => v.lang === 'en-IN' || v.lang.startsWith('en'));
      if (inVoice) {
        utterance.voice = inVoice;
      }

      window.speechSynthesis.speak(utterance);
    } catch (err) {
      console.warn('[VoiceCommandService] TTS speak notice:', err);
    }
  }
}
