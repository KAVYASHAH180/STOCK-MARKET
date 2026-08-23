import { OHLCV } from '../types/stock';

export interface IndicatorResult {
  time: string;
  value: number;
}

export interface BollingerResult {
  time: string;
  upper: number;
  middle: number;
  lower: number;
}

export interface MacdResult {
  time: string;
  macd: number;
  signal: number;
  histogram: number;
}

export interface PivotPoints {
  pivot: number;
  r1: number;
  r2: number;
  r3: number;
  s1: number;
  s2: number;
  s3: number;
}

export interface DetectedPattern {
  name: string;
  type: 'Bullish' | 'Bearish' | 'Neutral';
  confidence: number; // 0-100%
  description: string;
  targetPrice?: number;
  stopLoss?: number;
}

export class TechnicalEngine {
  // Simple Moving Average (SMA)
  public static calculateSMA(data: OHLCV[], period: number): IndicatorResult[] {
    const results: IndicatorResult[] = [];
    for (let i = 0; i < data.length; i++) {
      if (i < period - 1) continue;
      let sum = 0;
      for (let j = 0; j < period; j++) {
        sum += data[i - j].close;
      }
      results.push({
        time: data[i].time,
        value: parseFloat((sum / period).toFixed(2))
      });
    }
    return results;
  }

  // Exponential Moving Average (EMA)
  public static calculateEMA(data: OHLCV[], period: number): IndicatorResult[] {
    const results: IndicatorResult[] = [];
    const multiplier = 2 / (period + 1);
    
    // First value is SMA
    let sum = 0;
    for (let i = 0; i < period && i < data.length; i++) {
      sum += data[i].close;
    }
    if (data.length < period) return results;

    let prevEma = sum / period;
    results.push({ time: data[period - 1].time, value: parseFloat(prevEma.toFixed(2)) });

    for (let i = period; i < data.length; i++) {
      const currentEma = (data[i].close - prevEma) * multiplier + prevEma;
      results.push({
        time: data[i].time,
        value: parseFloat(currentEma.toFixed(2))
      });
      prevEma = currentEma;
    }
    return results;
  }

  // Relative Strength Index (RSI)
  public static calculateRSI(data: OHLCV[], period: number = 14): IndicatorResult[] {
    const results: IndicatorResult[] = [];
    if (data.length <= period) return results;

    let gains = 0;
    let losses = 0;

    for (let i = 1; i <= period; i++) {
      const diff = data[i].close - data[i - 1].close;
      if (diff >= 0) gains += diff;
      else losses -= diff;
    }

    let avgGain = gains / period;
    let avgLoss = losses / period;
    let rs = avgLoss === 0 ? 100 : avgGain / avgLoss;
    let rsi = 100 - (100 / (1 + rs));

    results.push({
      time: data[period].time,
      value: parseFloat(rsi.toFixed(2))
    });

    for (let i = period + 1; i < data.length; i++) {
      const diff = data[i].close - data[i - 1].close;
      const gain = diff > 0 ? diff : 0;
      const loss = diff < 0 ? -diff : 0;

      avgGain = (avgGain * (period - 1) + gain) / period;
      avgLoss = (avgLoss * (period - 1) + loss) / period;

      rs = avgLoss === 0 ? 100 : avgGain / avgLoss;
      rsi = 100 - (100 / (1 + rs));

      results.push({
        time: data[i].time,
        value: parseFloat(rsi.toFixed(2))
      });
    }

    return results;
  }

  // MACD (12, 26, 9)
  public static calculateMACD(data: OHLCV[], fastPeriod = 12, slowPeriod = 26, signalPeriod = 9): MacdResult[] {
    const fastEma = this.calculateEMA(data, fastPeriod);
    const slowEma = this.calculateEMA(data, slowPeriod);
    const fastMap = new Map(fastEma.map(item => [item.time, item.value]));

    const macdLine: { time: string; value: number }[] = [];
    slowEma.forEach(slow => {
      const fastVal = fastMap.get(slow.time);
      if (fastVal !== undefined) {
        macdLine.push({ time: slow.time, value: parseFloat((fastVal - slow.value).toFixed(2)) });
      }
    });

    // Compute Signal line (EMA of MACD line)
    const multiplier = 2 / (signalPeriod + 1);
    if (macdLine.length < signalPeriod) return [];

    let sum = 0;
    for (let i = 0; i < signalPeriod; i++) {
      sum += macdLine[i].value;
    }
    let prevSignal = sum / signalPeriod;

    const results: MacdResult[] = [];
    results.push({
      time: macdLine[signalPeriod - 1].time,
      macd: macdLine[signalPeriod - 1].value,
      signal: parseFloat(prevSignal.toFixed(2)),
      histogram: parseFloat((macdLine[signalPeriod - 1].value - prevSignal).toFixed(2))
    });

    for (let i = signalPeriod; i < macdLine.length; i++) {
      const currentSignal = (macdLine[i].value - prevSignal) * multiplier + prevSignal;
      const hist = macdLine[i].value - currentSignal;
      results.push({
        time: macdLine[i].time,
        macd: macdLine[i].value,
        signal: parseFloat(currentSignal.toFixed(2)),
        histogram: parseFloat(hist.toFixed(2))
      });
      prevSignal = currentSignal;
    }

    return results;
  }

  // Bollinger Bands (20, 2)
  public static calculateBollingerBands(data: OHLCV[], period = 20, multiplier = 2): BollingerResult[] {
    const results: BollingerResult[] = [];
    for (let i = 0; i < data.length; i++) {
      if (i < period - 1) continue;
      
      let sum = 0;
      for (let j = 0; j < period; j++) {
        sum += data[i - j].close;
      }
      const mean = sum / period;

      let sumSquareDiff = 0;
      for (let j = 0; j < period; j++) {
        sumSquareDiff += Math.pow(data[i - j].close - mean, 2);
      }
      const stdDev = Math.sqrt(sumSquareDiff / period);

      results.push({
        time: data[i].time,
        middle: parseFloat(mean.toFixed(2)),
        upper: parseFloat((mean + multiplier * stdDev).toFixed(2)),
        lower: parseFloat((mean - multiplier * stdDev).toFixed(2))
      });
    }
    return results;
  }

  // VWAP (Volume Weighted Average Price)
  public static calculateVWAP(data: OHLCV[]): IndicatorResult[] {
    let cumulativeTypicalPriceVol = 0;
    let cumulativeVol = 0;
    const results: IndicatorResult[] = [];

    data.forEach(candle => {
      const typicalPrice = (candle.high + candle.low + candle.close) / 3;
      cumulativeTypicalPriceVol += typicalPrice * candle.volume;
      cumulativeVol += candle.volume;

      const vwap = cumulativeVol > 0 ? cumulativeTypicalPriceVol / cumulativeVol : candle.close;
      results.push({
        time: candle.time,
        value: parseFloat(vwap.toFixed(2))
      });
    });

    return results;
  }

  // Pivot Points Calculation
  public static calculatePivotPoints(high: number, low: number, close: number): PivotPoints {
    const pivot = parseFloat(((high + low + close) / 3).toFixed(2));
    const r1 = parseFloat((2 * pivot - low).toFixed(2));
    const s1 = parseFloat((2 * pivot - high).toFixed(2));
    const r2 = parseFloat((pivot + (high - low)).toFixed(2));
    const s2 = parseFloat((pivot - (high - low)).toFixed(2));
    const r3 = parseFloat((high + 2 * (pivot - low)).toFixed(2));
    const s3 = parseFloat((low - 2 * (high - pivot)).toFixed(2));

    return { pivot, r1, r2, r3, s1, s2, s3 };
  }

  // Pattern Recognition on OHLCV
  public static detectPatterns(data: OHLCV[]): DetectedPattern[] {
    const patterns: DetectedPattern[] = [];
    if (data.length < 5) return patterns;

    const last = data[data.length - 1];
    const prev = data[data.length - 2];
    const prev2 = data[data.length - 3];

    const bodyLast = Math.abs(last.close - last.open);
    const bodyPrev = Math.abs(prev.close - prev.open);
    const rangeLast = last.high - last.low;
    const lowerWick = Math.min(last.open, last.close) - last.low;
    const upperWick = last.high - Math.max(last.open, last.close);

    // 1. Hammer / Reversal Pin Bar
    if (lowerWick >= 2 * bodyLast && upperWick <= bodyLast * 0.5 && rangeLast > 0) {
      patterns.push({
        name: 'Hammer / Bullish Pin Bar',
        type: 'Bullish',
        confidence: 85,
        description: 'Strong buying rejection from lower intraday levels indicates buyers absorbing selling pressure.',
        targetPrice: parseFloat((last.close * 1.035).toFixed(2)),
        stopLoss: parseFloat((last.low * 0.995).toFixed(2))
      });
    }

    // 2. Bullish Engulfing
    if (prev.close < prev.open && last.close > last.open && last.open <= prev.close && last.close >= prev.open) {
      patterns.push({
        name: 'Bullish Engulfing',
        type: 'Bullish',
        confidence: 90,
        description: 'Current green candle completely engulfs previous red candle body. High probability bullish reversal.',
        targetPrice: parseFloat((last.close * 1.04).toFixed(2)),
        stopLoss: parseFloat((last.low * 0.99).toFixed(2))
      });
    }

    // 3. Bearish Engulfing
    if (prev.close > prev.open && last.close < last.open && last.open >= prev.close && last.close <= prev.open) {
      patterns.push({
        name: 'Bearish Engulfing',
        type: 'Bearish',
        confidence: 88,
        description: 'Sellers overpowered buyers, closing below the previous session opening base.',
        targetPrice: parseFloat((last.close * 0.96).toFixed(2)),
        stopLoss: parseFloat((last.high * 1.01).toFixed(2))
      });
    }

    // 4. Shooting Star
    if (upperWick >= 2 * bodyLast && lowerWick <= bodyLast * 0.4 && rangeLast > 0) {
      patterns.push({
        name: 'Shooting Star',
        type: 'Bearish',
        confidence: 82,
        description: 'Failed breakout above intraday highs followed by strong selling pressure into the close.',
        targetPrice: parseFloat((last.close * 0.97).toFixed(2)),
        stopLoss: parseFloat((last.high * 1.005).toFixed(2))
      });
    }

    // 5. Doji
    if (bodyLast <= rangeLast * 0.1 && rangeLast > 0) {
      patterns.push({
        name: 'Neutral Doji',
        type: 'Neutral',
        confidence: 75,
        description: 'Indecision candle with identical open and close. Watch for directional breakout in next candle.',
      });
    }

    return patterns;
  }
}
