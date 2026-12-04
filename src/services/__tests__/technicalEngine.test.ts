import { describe, it, expect } from 'vitest';
import { TechnicalEngine } from '../technicalEngine';
import type { OHLCV } from '../../types/stock';

const candle = (i: number, close: number, extra: Partial<OHLCV> = {}): OHLCV => ({
  time: `2026-01-${String(i + 1).padStart(2, '0')}`,
  open: close,
  high: close + 1,
  low: close - 1,
  close,
  volume: 1000,
  ...extra,
});

const series = (closes: number[]) => closes.map((c, i) => candle(i, c));

describe('SMA', () => {
  it('computes rolling averages and skips the warm-up window', () => {
    const out = TechnicalEngine.calculateSMA(series([1, 2, 3, 4, 5]), 3);
    expect(out.map(o => o.value)).toEqual([2, 3, 4]);
    expect(out).toHaveLength(3);
  });

  it('returns nothing when there is not enough data', () => {
    expect(TechnicalEngine.calculateSMA(series([1, 2]), 5)).toEqual([]);
  });
});

describe('EMA', () => {
  it('seeds with the SMA of the first period', () => {
    const out = TechnicalEngine.calculateEMA(series([2, 4, 6, 8, 10]), 3);
    expect(out[0].value).toBe(4);
    expect(out).toHaveLength(3);
  });

  it('returns nothing when data is shorter than the period', () => {
    expect(TechnicalEngine.calculateEMA(series([1, 2]), 5)).toEqual([]);
  });
});

describe('RSI', () => {
  it('is 100 for a strictly rising series', () => {
    const closes = Array.from({ length: 30 }, (_, i) => 100 + i);
    const out = TechnicalEngine.calculateRSI(series(closes), 14);
    expect(out.every(o => o.value === 100)).toBe(true);
  });

  it('is near 0 for a strictly falling series', () => {
    const closes = Array.from({ length: 30 }, (_, i) => 200 - i);
    const out = TechnicalEngine.calculateRSI(series(closes), 14);
    expect(out[out.length - 1].value).toBeLessThan(1);
  });

  it('stays within 0-100 on noisy data', () => {
    const closes = Array.from({ length: 60 }, (_, i) => 100 + Math.sin(i) * 5);
    TechnicalEngine.calculateRSI(series(closes)).forEach(o => {
      expect(o.value).toBeGreaterThanOrEqual(0);
      expect(o.value).toBeLessThanOrEqual(100);
    });
  });

  it('needs more than `period` candles', () => {
    expect(TechnicalEngine.calculateRSI(series([1, 2, 3]), 14)).toEqual([]);
  });
});

describe('Pivot points', () => {
  it('matches the standard formulas', () => {
    const p = TechnicalEngine.calculatePivotPoints(110, 90, 100);
    expect(p.pivot).toBe(100);
    expect(p.r1).toBe(110);
    expect(p.s1).toBe(90);
    expect(p.r2).toBe(120);
    expect(p.s2).toBe(80);
  });
});

describe('VWAP', () => {
  it('equals typical price for a single candle', () => {
    const out = TechnicalEngine.calculateVWAP([candle(0, 100)]);
    expect(out[0].value).toBe(100);
  });

  it('weights by volume', () => {
    const data = [
      candle(0, 100, { high: 100, low: 100, volume: 1000 }),
      candle(1, 200, { high: 200, low: 200, volume: 3000 }),
    ];
    const out = TechnicalEngine.calculateVWAP(data);
    expect(out[1].value).toBe(175);
  });

  it('falls back to close when volume is zero', () => {
    const out = TechnicalEngine.calculateVWAP([candle(0, 150, { volume: 0 })]);
    expect(out[0].value).toBe(150);
  });
});

describe('Bollinger Bands', () => {
  it('has upper >= middle >= lower', () => {
    const closes = Array.from({ length: 40 }, (_, i) => 100 + Math.sin(i / 3) * 4);
    TechnicalEngine.calculateBollingerBands(series(closes)).forEach(b => {
      expect(b.upper).toBeGreaterThanOrEqual(b.middle);
      expect(b.middle).toBeGreaterThanOrEqual(b.lower);
    });
  });
});

describe('detectPatterns', () => {
  it('returns an empty list when there are fewer than 5 candles', () => {
    expect(TechnicalEngine.detectPatterns(series([1, 2, 3]))).toEqual([]);
  });
});
