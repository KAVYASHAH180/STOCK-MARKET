import { PortfolioHolding, TaxBreakdown, SipProjectionItem } from '../types/portfolio';
import { StockQuote } from '../types/stock';

export class TaxEngine {
  public static calculateIndianCapitalGains(
    holdings: PortfolioHolding[],
    currentQuotes: Map<string, StockQuote>
  ): TaxBreakdown {
    let stcgGains = 0;
    let ltcgGains = 0;
    const now = new Date();

    holdings.forEach(h => {
      const quote = currentQuotes.get(h.symbol);
      const currentPrice = quote ? quote.ltp : h.avgBuyPrice;
      const profit = (currentPrice - h.avgBuyPrice) * h.quantity;
      
      const buyDate = new Date(h.buyDate);
      const daysHeld = Math.floor((now.getTime() - buyDate.getTime()) / (1000 * 60 * 60 * 24));

      if (daysHeld < 365) {
        // Short-term (< 12 months)
        if (profit > 0) stcgGains += profit;
      } else {
        // Long-term (>= 12 months)
        if (profit > 0) ltcgGains += profit;
      }
    });

    // Indian Union Budget 2024 Rates:
    // STCG = 20% flat
    const stcgTax = parseFloat((stcgGains * 0.20).toFixed(2));

    // LTCG = 12.5% on gains exceeding ₹1,25,000 annual exemption limit
    const ltcgExemption = 125000;
    const taxableLtcg = Math.max(0, ltcgGains - ltcgExemption);
    const ltcgTax = parseFloat((taxableLtcg * 0.125).toFixed(2));

    const totalTaxLiability = parseFloat((stcgTax + ltcgTax).toFixed(2));

    return {
      stcgGains: parseFloat(stcgGains.toFixed(2)),
      stcgTax,
      ltcgGains: parseFloat(ltcgGains.toFixed(2)),
      ltcgExemption,
      taxableLtcg: parseFloat(taxableLtcg.toFixed(2)),
      ltcgTax,
      totalTaxLiability
    };
  }

  public static calculateSipProjection(
    monthlyInvestment: number,
    annualReturnPercent: number,
    years: number = 10,
    annualStepUpPercent: number = 0
  ): SipProjectionItem[] {
    const items: SipProjectionItem[] = [];
    const monthlyRate = (annualReturnPercent / 100) / 12;
    
    let totalInvested = 0;
    let totalFutureValue = 0;
    let currentMonthly = monthlyInvestment;

    for (let y = 1; y <= years; y++) {
      for (let m = 1; m <= 12; m++) {
        totalInvested += currentMonthly;
        totalFutureValue = (totalFutureValue + currentMonthly) * (1 + monthlyRate);
      }
      
      items.push({
        year: y,
        investedAmount: Math.round(totalInvested),
        estimatedReturns: Math.round(totalFutureValue - totalInvested),
        totalValue: Math.round(totalFutureValue)
      });

      // Apply annual step up if any
      if (annualStepUpPercent > 0) {
        currentMonthly = currentMonthly * (1 + annualStepUpPercent / 100);
      }
    }

    return items;
  }
}
