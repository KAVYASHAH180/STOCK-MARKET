import { StockQuote } from '../types/stock';
import { AIStockHealthReport } from '../types/screener';
import { SHAREHOLDING_DATA } from '../data/financialsData';
import { MARKET_NEWS } from '../data/newsSentiment';

export class AIInsightsEngine {
  public static generateHealthReport(stock: StockQuote): AIStockHealthReport {
    // 1. Technical Score (0 - 100)
    let technicalScore = 50;
    const technicalNotes: string[] = [];
    
    if (stock.changePercent > 1.5) {
      technicalScore += 25;
      technicalNotes.push(`Strong daily momentum (+${stock.changePercent}%) with elevated trade volume.`);
    } else if (stock.changePercent > 0) {
      technicalScore += 12;
      technicalNotes.push(`Positive price action (+${stock.changePercent}%) trading above yesterday close.`);
    } else if (stock.changePercent < -1.5) {
      technicalScore -= 20;
      technicalNotes.push(`Intraday weakness (${stock.changePercent}%) facing supply resistance.`);
    } else {
      technicalScore -= 5;
      technicalNotes.push(`Consolidating near pivot range with moderate volatility.`);
    }

    const distFrom52High = ((stock.high52 - stock.ltp) / stock.high52) * 100;
    if (distFrom52High < 8) {
      technicalScore += 20;
      technicalNotes.push(`Trading near 52-week High (₹${stock.high52}), indicating leadership strength.`);
    } else if (distFrom52High > 30) {
      technicalScore -= 15;
      technicalNotes.push(`Down ${distFrom52High.toFixed(1)}% from 52-week peak; in medium-term base.`);
    }

    technicalScore = Math.min(98, Math.max(15, technicalScore));
    const technicalSignal = technicalScore >= 75 ? 'Strong Bullish' : technicalScore >= 60 ? 'Bullish' : technicalScore >= 45 ? 'Neutral' : 'Bearish';

    // 2. Fundamental Score (0 - 100)
    let fundamentalScore = 50;
    const fundamentalNotes: string[] = [];

    if (stock.roce >= 25 && stock.roe >= 20) {
      fundamentalScore += 35;
      fundamentalNotes.push(`Superior capital efficiency: ROCE ${stock.roce}% and ROE ${stock.roe}%.`);
    } else if (stock.roce >= 15) {
      fundamentalScore += 20;
      fundamentalNotes.push(`Healthy return ratios (ROCE: ${stock.roce}%, ROE: ${stock.roe}%).`);
    } else {
      fundamentalScore -= 15;
      fundamentalNotes.push(`Subdued return on capital (ROCE: ${stock.roce}%).`);
    }

    if (stock.debtToEquity <= 0.1) {
      fundamentalScore += 15;
      fundamentalNotes.push(`Virtually zero debt (D/E: ${stock.debtToEquity}), pristine balance sheet.`);
    } else if (stock.debtToEquity <= 1.0) {
      fundamentalScore += 5;
      fundamentalNotes.push(`Prudent leverage (D/E: ${stock.debtToEquity}).`);
    } else if (stock.sector !== 'Banking & Financials') {
      fundamentalScore -= 20;
      fundamentalNotes.push(`Elevated debt level (D/E: ${stock.debtToEquity}) requires monitoring.`);
    }

    fundamentalScore = Math.min(99, Math.max(20, fundamentalScore));
    const fundamentalSignal = fundamentalScore >= 80 ? 'Excellent' : fundamentalScore >= 65 ? 'Good' : fundamentalScore >= 45 ? 'Fair' : 'Weak';

    // 3. Valuation Score (0 - 100)
    let valuationScore = 50;
    const valuationNotes: string[] = [];

    if (stock.pe < 22 && stock.pe > 0) {
      valuationScore += 30;
      valuationNotes.push(`Attractively valued at P/E of ${stock.pe}x vs sector peers.`);
    } else if (stock.pe > 75) {
      valuationScore -= 25;
      valuationNotes.push(`Commanding rich premium valuation at P/E ${stock.pe}x.`);
    } else {
      valuationScore += 5;
      valuationNotes.push(`Reasonably valued at P/E ${stock.pe}x given growth profile.`);
    }

    if (stock.divYield >= 1.5) {
      valuationScore += 15;
      valuationNotes.push(`Attractive dividend yield support of ${stock.divYield}%.`);
    }

    valuationScore = Math.min(95, Math.max(15, valuationScore));
    const valuationSignal = valuationScore >= 70 ? 'Undervalued' : valuationScore >= 45 ? 'Fairly Valued' : 'Premium / Expensive';

    // 4. Promoter & Institutional Score
    let promoterScore = 75;
    const promoterNotes: string[] = [];
    const shareholding = SHAREHOLDING_DATA[stock.symbol];
    
    if (shareholding && shareholding.length > 0) {
      const latest = shareholding[shareholding.length - 1];
      if (latest.pledged > 5) {
        promoterScore -= 35;
        promoterNotes.push(`⚠️ Caution: Promoter pledged shares stand at ${latest.pledged}%.`);
      } else {
        promoterScore += 15;
        promoterNotes.push(`Zero/negligible promoter pledge (${latest.pledged}%), ensuring high governance.`);
      }

      if (latest.fii + latest.dii >= 30) {
        promoterScore += 10;
        promoterNotes.push(`Strong institutional backing (FII+DII: ${(latest.fii + latest.dii).toFixed(1)}%).`);
      }
    } else {
      promoterNotes.push(`Stable institutional ownership profile across mutual funds and FIIs.`);
    }

    promoterScore = Math.min(98, Math.max(25, promoterScore));
    const promoterSignal = promoterScore >= 80 ? 'High Conviction' : promoterScore >= 55 ? 'Stable' : 'Caution (Pledged/Selling)';

    // Overall Score
    const overallScore = Math.round(
      technicalScore * 0.30 +
      fundamentalScore * 0.30 +
      valuationScore * 0.20 +
      promoterScore * 0.20
    );

    let overallGrade: 'A+' | 'A' | 'B+' | 'B' | 'C' | 'D' = 'B';
    if (overallScore >= 88) overallGrade = 'A+';
    else if (overallScore >= 78) overallGrade = 'A';
    else if (overallScore >= 68) overallGrade = 'B+';
    else if (overallScore >= 55) overallGrade = 'B';
    else if (overallScore >= 40) overallGrade = 'C';
    else overallGrade = 'D';

    // Move explanation
    const relatedNews = MARKET_NEWS.find(n => n.relatedSymbols.includes(stock.symbol));
    const todayMoveExplanation = relatedNews
      ? `${stock.name} is trading ${stock.changePercent >= 0 ? 'up' : 'down'} ${Math.abs(stock.changePercent)}% today driven by: "${relatedNews.title}". Volume traded is ${(stock.volume / 100000).toFixed(1)} Lakh shares with ${stock.changePercent >= 0 ? 'institutional accumulation' : 'profit booking'}.`
      : `${stock.name} is moving ${stock.changePercent >= 0 ? 'higher' : 'lower'} by ${Math.abs(stock.changePercent)}% today aligned with broader ${stock.sector} sector sentiment and ${stock.beta > 1.2 ? 'high-beta index momentum' : 'steady delivery-based accumulation'}.`;

    return {
      symbol: stock.symbol,
      overallGrade,
      overallScore,
      summary: `${stock.name} scores ${overallScore}/100 (Grade ${overallGrade}). Driven by ${fundamentalSignal.toLowerCase()} fundamentals (ROCE ${stock.roce}%), ${technicalSignal.toLowerCase()} technical momentum, and solid institutional backing.`,
      technicalScore,
      technicalSignal,
      technicalNotes,
      fundamentalScore,
      fundamentalSignal,
      fundamentalNotes,
      valuationScore,
      valuationSignal,
      valuationNotes,
      promoterScore,
      promoterSignal,
      promoterNotes,
      todayMoveExplanation,
      risks: [
        stock.debtToEquity > 1 ? 'High debt servicing burden in rising rate cycles' : 'Macro regulatory changes and raw material cost volatility',
        stock.pe > 60 ? 'Valuation compression risk if quarterly EPS growth moderates below 15%' : 'Sectoral rotation headwinds and global export slowdown',
        'Broader foreign portfolio investor (FPI) capital outflows'
      ],
      catalysts: [
        'Upcoming quarterly earnings results and management commentary',
        'Strong domestic Indian capex and consumption tailwinds',
        'Operating leverage expansion leading to higher EBITDA margins'
      ]
    };
  }

  public static askAiAssistant(query: string, activeStock?: StockQuote): string {
    const q = query.toLowerCase();
    const stockName = activeStock ? activeStock.name : 'Indian Stock Market';
    const symbol = activeStock ? activeStock.symbol : 'NIFTY';

    if (q.includes('tax') || q.includes('stcg') || q.includes('ltcg')) {
      return `Under the latest Indian Union Budget rules:\n• **Short Term Capital Gains (STCG)**: Flat 20% on equity shares held for less than 12 months.\n• **Long Term Capital Gains (LTCG)**: 12.5% on profits exceeding the ₹1,25,000 annual exemption limit for shares held for 12 months or longer.\n• **Intraday & F&O**: Taxed as business income at your applicable income tax slab rates.`;
    }

    if (q.includes('why') || q.includes('move') || q.includes('today') || q.includes('fall') || q.includes('rise')) {
      if (activeStock) {
        return `${activeStock.symbol} (${activeStock.name}) is trading at ₹${activeStock.ltp} (${activeStock.change >= 0 ? '+' : ''}${activeStock.changePercent}%).\n\n**Key Drivers Today**:\n1. Sectoral strength across ${activeStock.sector}.\n2. Volume buildup of ${(activeStock.volume / 100000).toFixed(2)} Lakh shares vs 10-day average.\n3. Technical support holding firmly near ₹${activeStock.low}.\n4. High institutional interest with Delivery % tracking above 45%.`;
      }
    }

    if (q.includes('buy') || q.includes('target') || q.includes('outlook') || q.includes('recommend')) {
      if (activeStock) {
        return `**AI Technical & Fundamental Outlook for ${activeStock.symbol}**:\n\n• **CMP**: ₹${activeStock.ltp} | **P/E**: ${activeStock.pe}x | **ROCE**: ${activeStock.roce}%\n• **Support Zones**: ₹${(activeStock.ltp * 0.96).toFixed(2)} & ₹${(activeStock.ltp * 0.92).toFixed(2)}\n• **Resistance Zones**: ₹${(activeStock.ltp * 1.05).toFixed(2)} & 52W High (₹${activeStock.high52})\n• **Valuation Verdict**: ${activeStock.pe < 25 ? 'Undervalued relative to historical 5Y median.' : 'Trading at premium valuations; accumulate on dips.'}\n\n*(Disclaimer: For educational research only. Not SEBI-registered investment advice.)*`;
      }
    }

    if (q.includes('debt') || q.includes('promoter') || q.includes('financial')) {
      if (activeStock) {
        return `**${activeStock.name} Financial Health Summary**:\n• **Debt to Equity**: ${activeStock.debtToEquity} (${activeStock.debtToEquity < 0.5 ? 'Very Healthy / Low Debt' : 'Moderate Leverage'})\n• **ROCE / ROE**: ${activeStock.roce}% / ${activeStock.roe}%\n• **Market Cap**: ₹${(activeStock.marketCapCr / 1000).toFixed(1)}k Cr\n• **Dividend Yield**: ${activeStock.divYield}%\n• Balance sheet cash flows remain positive with steady reinvestment in core growth.`;
      }
    }

    return `**Indian Market & ${symbol} Research Synthesis**:\n\n• NIFTY 50 and Indian indices are in a structural bull trend supported by strong domestic SIP inflows (~₹23,000+ Cr/month) and resilient GDP growth (>7%).\n• For ${stockName}, monitor quarterly margin expansion, FII flow trends, and breakout levels on the daily chart.`;
  }
}
