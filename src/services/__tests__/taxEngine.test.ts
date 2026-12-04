import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { TaxEngine } from '../taxEngine';
import type { PortfolioHolding } from '../../types/portfolio';
import type { StockQuote } from '../../types/stock';

const NOW = new Date('2026-06-15T10:00:00Z');

const holding = (over: Partial<PortfolioHolding>): PortfolioHolding => ({
  id: 'h1',
  symbol: 'TCS',
  name: 'TCS',
  quantity: 10,
  avgBuyPrice: 1000,
  buyDate: '2026-01-01',
  exchange: 'NSE',
  sector: 'IT',
  marketCapCategory: 'Large',
  ...over,
});

const quotes = (prices: Record<string, number>) =>
  new Map(Object.entries(prices).map(([s, ltp]) => [s, { symbol: s, ltp } as StockQuote]));

describe('TaxEngine.calculateIndianCapitalGains', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(NOW);
  });
  afterEach(() => vi.useRealTimers());

  it('taxes short-term gains (<365 days) at a flat 20%', () => {
    const r = TaxEngine.calculateIndianCapitalGains(
      [holding({ buyDate: '2026-03-01' })],
      quotes({ TCS: 1500 }),
    );
    expect(r.stcgGains).toBe(5000);
    expect(r.stcgTax).toBe(1000);
    expect(r.ltcgGains).toBe(0);
    expect(r.totalTaxLiability).toBe(1000);
  });

  it('applies the ₹1,25,000 exemption to long-term gains, then 12.5%', () => {
    // gain = (2000-1000) * 300 = 3,00,000 -> taxable 1,75,000 -> tax 21,875
    const r = TaxEngine.calculateIndianCapitalGains(
      [holding({ buyDate: '2024-01-01', quantity: 300 })],
      quotes({ TCS: 2000 }),
    );
    expect(r.ltcgGains).toBe(300000);
    expect(r.ltcgExemption).toBe(125000);
    expect(r.taxableLtcg).toBe(175000);
    expect(r.ltcgTax).toBe(21875);
  });

  it('charges no LTCG tax when gains are within the exemption', () => {
    const r = TaxEngine.calculateIndianCapitalGains(
      [holding({ buyDate: '2024-01-01', quantity: 100 })],
      quotes({ TCS: 1500 }), // 50,000 gain
    );
    expect(r.taxableLtcg).toBe(0);
    expect(r.ltcgTax).toBe(0);
  });

  it('falls back to buy price (zero profit) when no quote is available', () => {
    const r = TaxEngine.calculateIndianCapitalGains([holding({})], new Map());
    expect(r.totalTaxLiability).toBe(0);
  });

  it('currently ignores losses (no set-off) — documents existing behaviour', () => {
    const r = TaxEngine.calculateIndianCapitalGains(
      [
        holding({ id: 'a', symbol: 'AAA', buyDate: '2026-03-01' }),
        holding({ id: 'b', symbol: 'BBB', buyDate: '2026-03-01' }),
      ],
      quotes({ AAA: 1500, BBB: 500 }),
    );
    expect(r.stcgGains).toBe(5000); // the 5,000 loss on BBB is not netted off
  });
});

describe('TaxEngine.calculateSipProjection', () => {
  it('returns one row per year and tracks invested amount', () => {
    const rows = TaxEngine.calculateSipProjection(10000, 12, 5);
    expect(rows).toHaveLength(5);
    expect(rows[0].investedAmount).toBe(120000);
    expect(rows[4].investedAmount).toBe(600000);
  });

  it('with 0% return, value equals invested amount', () => {
    const rows = TaxEngine.calculateSipProjection(5000, 0, 3);
    rows.forEach(r => {
      expect(r.totalValue).toBe(r.investedAmount);
      expect(r.estimatedReturns).toBe(0);
    });
  });

  it('grows monotonically and beats invested amount at positive returns', () => {
    const rows = TaxEngine.calculateSipProjection(10000, 12, 10);
    for (let i = 1; i < rows.length; i++) {
      expect(rows[i].totalValue).toBeGreaterThan(rows[i - 1].totalValue);
    }
    expect(rows[9].totalValue).toBeGreaterThan(rows[9].investedAmount);
  });

  it('step-up increases contributions from year 2 onward', () => {
    const flat = TaxEngine.calculateSipProjection(10000, 10, 3, 0);
    const stepped = TaxEngine.calculateSipProjection(10000, 10, 3, 10);
    expect(stepped[0].investedAmount).toBe(flat[0].investedAmount);
    expect(stepped[1].investedAmount).toBeGreaterThan(flat[1].investedAmount);
  });
});
