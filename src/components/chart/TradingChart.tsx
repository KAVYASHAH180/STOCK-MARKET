import React, { useEffect, useRef, useState, useCallback } from 'react';
import { 
  createChart, 
  ColorType, 
  CandlestickSeries, 
  LineSeries, 
  AreaSeries, 
  HistogramSeries,
  createSeriesMarkers,
  type IChartApi, 
  type ISeriesApi 
} from 'lightweight-charts';
import { StockQuote, Timeframe, OHLCV } from '../../types/stock';
import { marketEngine } from '../../services/marketEngine';
import { LivePriceService } from '../../services/livePriceService';
import { TechnicalEngine } from '../../services/technicalEngine';
import { TimeframeSelector } from './TimeframeSelector';
import { IndicatorControls, ActiveIndicators } from './IndicatorControls';
import { TrendingUp, TrendingDown, Maximize2, Loader2, AlertCircle, RefreshCw } from 'lucide-react';

interface TradingChartProps {
  stock: StockQuote;
}

export const TradingChart: React.FC<TradingChartProps> = ({ stock }) => {
  const chartContainerRef = useRef<HTMLDivElement>(null);
  const rsiContainerRef = useRef<HTMLDivElement>(null);
  const macdContainerRef = useRef<HTMLDivElement>(null);

  const chartRef = useRef<IChartApi | null>(null);
  const rsiChartRef = useRef<IChartApi | null>(null);
  const macdChartRef = useRef<IChartApi | null>(null);

  const mainSeriesRef = useRef<ISeriesApi<'Candlestick' | 'Line' | 'Area'> | null>(null);
  const volumeSeriesRef = useRef<ISeriesApi<'Histogram'> | null>(null);
  
  // Indicator series refs
  const sma20Ref = useRef<ISeriesApi<'Line'> | null>(null);
  const sma50Ref = useRef<ISeriesApi<'Line'> | null>(null);
  const sma200Ref = useRef<ISeriesApi<'Line'> | null>(null);
  const ema9Ref = useRef<ISeriesApi<'Line'> | null>(null);
  const bbUpperRef = useRef<ISeriesApi<'Line'> | null>(null);
  const bbMiddleRef = useRef<ISeriesApi<'Line'> | null>(null);
  const bbLowerRef = useRef<ISeriesApi<'Line'> | null>(null);
  const vwapRef = useRef<ISeriesApi<'Line'> | null>(null);

  const [timeframe, setTimeframe] = useState<Timeframe>('1D');
  const [chartType, setChartType] = useState<'candle' | 'line' | 'area'>('candle');
  const [ohlcvData, setOhlcvData] = useState<OHLCV[]>([]);
  const [hoveredCandle, setHoveredCandle] = useState<OHLCV | null>(null);
  const [isLoadingHistory, setIsLoadingHistory] = useState<boolean>(true);
  const [historyError, setHistoryError] = useState<string | null>(null);

  const [indicators, setIndicators] = useState<ActiveIndicators>({
    sma20: true,
    sma50: false,
    sma200: false,
    ema9: false,
    bollinger: false,
    vwap: false,
    rsi: true,
    macd: false,
    patterns: true,
  });

  const toggleIndicator = (key: keyof ActiveIndicators) => {
    setIndicators(prev => ({ ...prev, [key]: !prev[key] }));
  };

  // Fetch real authentic OHLCV dataset from serverless proxy
  const loadData = useCallback(async () => {
    setIsLoadingHistory(true);
    setHistoryError(null);
    try {
      const realCandles = await LivePriceService.fetchHistory(stock.symbol, timeframe);
      if (realCandles && realCandles.length > 0) {
        setOhlcvData(realCandles);
        setHoveredCandle(realCandles[realCandles.length - 1]);
      } else {
        setHistoryError(`No official market candles found for ${stock.symbol} (${timeframe})`);
      }
    } catch (err: any) {
      console.warn(`[TradingChart] Failed to load real candles for ${stock.symbol}:`, err);
      setHistoryError(err.message || 'Market data provider error');
    } finally {
      setIsLoadingHistory(false);
    }
  }, [stock.symbol, timeframe]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Main Chart Initialization
  useEffect(() => {
    if (!chartContainerRef.current) return;

    // Clean up previous chart
    if (chartRef.current) {
      chartRef.current.remove();
      chartRef.current = null;
    }

    const container = chartContainerRef.current;
    const chart = createChart(container, {
      width: container.clientWidth,
      height: 480,
      layout: {
        background: { type: ColorType.Solid, color: '#0E131F' },
        textColor: '#94A3B8',
        fontSize: 11,
      },
      grid: {
        vertLines: { color: 'rgba(30, 41, 59, 0.5)' },
        horzLines: { color: 'rgba(30, 41, 59, 0.5)' },
      },
      crosshair: {
        vertLine: { color: '#38BDF8', width: 1, style: 2 },
        horzLine: { color: '#38BDF8', width: 1, style: 2 },
      },
      timeScale: {
        borderColor: '#1E293B',
        timeVisible: timeframe !== '1D' && timeframe !== '1W' && timeframe !== '1M',
        secondsVisible: false,
      },
      rightPriceScale: {
        borderColor: '#1E293B',
        autoScale: true,
      },
    });

    chartRef.current = chart;

    // Add Main Series
    let series: ISeriesApi<'Candlestick' | 'Line' | 'Area'>;
    if (chartType === 'candle') {
      series = chart.addSeries(CandlestickSeries, {
        upColor: '#10B981',
        downColor: '#EF4444',
        borderUpColor: '#10B981',
        borderDownColor: '#EF4444',
        wickUpColor: '#10B981',
        wickDownColor: '#EF4444',
      });
      series.setData(ohlcvData.map(d => ({
        time: d.time as any,
        open: d.open,
        high: d.high,
        low: d.low,
        close: d.close,
      })));
    } else if (chartType === 'area') {
      series = chart.addSeries(AreaSeries, {
        topColor: 'rgba(56, 189, 248, 0.4)',
        bottomColor: 'rgba(56, 189, 248, 0.0)',
        lineColor: '#38BDF8',
        lineWidth: 2,
      });
      series.setData(ohlcvData.map(d => ({
        time: d.time as any,
        value: d.close,
      })));
    } else {
      series = chart.addSeries(LineSeries, {
        color: '#38BDF8',
        lineWidth: 2,
      });
      series.setData(ohlcvData.map(d => ({
        time: d.time as any,
        value: d.close,
      })));
    }

    mainSeriesRef.current = series;

    // Add Volume Series at bottom
    const volumeSeries = chart.addSeries(HistogramSeries, {
      color: '#26a69a',
      priceFormat: { type: 'volume' },
      priceScaleId: 'volume',
    });

    chart.priceScale('volume').applyOptions({
      scaleMargins: { top: 0.8, bottom: 0 },
    });

    volumeSeries.setData(ohlcvData.map(d => ({
      time: d.time as any,
      value: d.volume,
      color: d.close >= d.open ? 'rgba(16, 185, 129, 0.4)' : 'rgba(239, 68, 68, 0.4)',
    })));

    volumeSeriesRef.current = volumeSeries;

    // Add Overlays
    if (indicators.sma20) {
      const sma = chart.addSeries(LineSeries, { color: '#FBBF24', lineWidth: 2, title: 'SMA 20' });
      sma.setData(TechnicalEngine.calculateSMA(ohlcvData, 20).map(d => ({ time: d.time as any, value: d.value })));
      sma20Ref.current = sma;
    }
    if (indicators.sma50) {
      const sma = chart.addSeries(LineSeries, { color: '#60A5FA', lineWidth: 2, title: 'SMA 50' });
      sma.setData(TechnicalEngine.calculateSMA(ohlcvData, 50).map(d => ({ time: d.time as any, value: d.value })));
      sma50Ref.current = sma;
    }
    if (indicators.sma200) {
      const sma = chart.addSeries(LineSeries, { color: '#C084FC', lineWidth: 2, title: 'SMA 200' });
      sma.setData(TechnicalEngine.calculateSMA(ohlcvData, 200).map(d => ({ time: d.time as any, value: d.value })));
      sma200Ref.current = sma;
    }
    if (indicators.ema9) {
      const ema = chart.addSeries(LineSeries, { color: '#FB923C', lineWidth: 2, title: 'EMA 9' });
      ema.setData(TechnicalEngine.calculateEMA(ohlcvData, 9).map(d => ({ time: d.time as any, value: d.value })));
      ema9Ref.current = ema;
    }
    if (indicators.vwap) {
      const vwap = chart.addSeries(LineSeries, { color: '#34D399', lineWidth: 2, lineStyle: 2, title: 'VWAP' });
      vwap.setData(TechnicalEngine.calculateVWAP(ohlcvData).map(d => ({ time: d.time as any, value: d.value })));
      vwapRef.current = vwap;
    }
    if (indicators.bollinger) {
      const bb = TechnicalEngine.calculateBollingerBands(ohlcvData, 20, 2);
      const bbU = chart.addSeries(LineSeries, { color: '#22D3EE', lineWidth: 1, lineStyle: 1, title: 'BB Upper' });
      const bbM = chart.addSeries(LineSeries, { color: '#06B6D4', lineWidth: 1, title: 'BB Mid' });
      const bbL = chart.addSeries(LineSeries, { color: '#22D3EE', lineWidth: 1, lineStyle: 1, title: 'BB Lower' });
      bbU.setData(bb.map(d => ({ time: d.time as any, value: d.upper })));
      bbM.setData(bb.map(d => ({ time: d.time as any, value: d.middle })));
      bbL.setData(bb.map(d => ({ time: d.time as any, value: d.lower })));
      bbUpperRef.current = bbU;
      bbMiddleRef.current = bbM;
      bbLowerRef.current = bbL;
    }

    // Pattern Markers
    if (indicators.patterns && chartType === 'candle' && ohlcvData.length > 5) {
      const patterns = TechnicalEngine.detectPatterns(ohlcvData);
      const lastCandle = ohlcvData[ohlcvData.length - 1];
      if (patterns.length > 0) {
        const markers = patterns.map(p => ({
          time: lastCandle.time as any,
          position: p.type === 'Bullish' ? 'belowBar' as const : 'aboveBar' as const,
          color: p.type === 'Bullish' ? '#10B981' : '#EF4444',
          shape: p.type === 'Bullish' ? 'arrowUp' as const : 'arrowDown' as const,
          text: p.name,
        }));
        createSeriesMarkers(series, markers);
      }
    }

    // Crosshair tooltip tracking
    chart.subscribeCrosshairMove(param => {
      if (!param.time || !param.seriesData) {
        setHoveredCandle(ohlcvData[ohlcvData.length - 1] || null);
        return;
      }
      const raw = ohlcvData.find(d => d.time === param.time);
      if (raw) setHoveredCandle(raw);
    });

    chart.timeScale().fitContent();

    // Resize observer
    const handleResize = () => {
      if (chartContainerRef.current && chartRef.current) {
        chartRef.current.applyOptions({ width: chartContainerRef.current.clientWidth });
      }
    };
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      chart.remove();
      chartRef.current = null;
    };
  }, [ohlcvData, chartType, indicators, timeframe]);

  // RSI Sub-chart initialization
  useEffect(() => {
    if (!indicators.rsi || !rsiContainerRef.current) {
      if (rsiChartRef.current) {
        rsiChartRef.current.remove();
        rsiChartRef.current = null;
      }
      return;
    }

    const container = rsiContainerRef.current;
    const rsiChart = createChart(container, {
      width: container.clientWidth,
      height: 130,
      layout: {
        background: { type: ColorType.Solid, color: '#0E131F' },
        textColor: '#94A3B8',
        fontSize: 10,
      },
      grid: {
        vertLines: { color: 'rgba(30, 41, 59, 0.3)' },
        horzLines: { color: 'rgba(30, 41, 59, 0.3)' },
      },
      timeScale: {
        borderColor: '#1E293B',
        visible: false,
      },
      rightPriceScale: {
        borderColor: '#1E293B',
        autoScale: true,
      },
    });

    rsiChartRef.current = rsiChart;

    const rsiSeries = rsiChart.addSeries(LineSeries, {
      color: '#EC4899',
      lineWidth: 2,
      title: 'RSI (14)',
    });

    const rsiData = TechnicalEngine.calculateRSI(ohlcvData, 14);
    rsiSeries.setData(rsiData.map(d => ({ time: d.time as any, value: d.value })));

    // Add 70 and 30 threshold lines
    const overbought = rsiChart.addSeries(LineSeries, { color: 'rgba(239, 68, 68, 0.6)', lineStyle: 2, lineWidth: 1 });
    const oversold = rsiChart.addSeries(LineSeries, { color: 'rgba(16, 185, 129, 0.6)', lineStyle: 2, lineWidth: 1 });
    overbought.setData(rsiData.map(d => ({ time: d.time as any, value: 70 })));
    oversold.setData(rsiData.map(d => ({ time: d.time as any, value: 30 })));

    rsiChart.timeScale().fitContent();

    return () => {
      rsiChart.remove();
      rsiChartRef.current = null;
    };
  }, [indicators.rsi, ohlcvData]);

  // Real-time Tick Subscription
  useEffect(() => {
    const unsubscribe = marketEngine.subscribeStockTicks(updatedStock => {
      if (updatedStock.symbol !== stock.symbol) return;

      setOhlcvData(prev => {
        if (prev.length === 0) return prev;
        const last = { ...prev[prev.length - 1] };
        last.close = updatedStock.ltp;
        last.high = Math.max(last.high, updatedStock.ltp);
        last.low = Math.min(last.low, updatedStock.ltp);
        last.volume = updatedStock.volume;

        const updated = [...prev.slice(0, -1), last];

        // Update active series in place
        if (mainSeriesRef.current) {
          if (chartType === 'candle') {
            mainSeriesRef.current.update({
              time: last.time as any,
              open: last.open,
              high: last.high,
              low: last.low,
              close: last.close,
            });
          } else {
            mainSeriesRef.current.update({
              time: last.time as any,
              value: last.close,
            });
          }
        }
        if (volumeSeriesRef.current) {
          volumeSeriesRef.current.update({
            time: last.time as any,
            value: last.volume,
            color: last.close >= last.open ? 'rgba(16, 185, 129, 0.4)' : 'rgba(239, 68, 68, 0.4)',
          });
        }

        return updated;
      });
    });

    return () => unsubscribe();
  }, [stock.symbol, chartType]);

  const latestCandle = hoveredCandle || ohlcvData[ohlcvData.length - 1];
  const isUp = latestCandle ? latestCandle.close >= latestCandle.open : true;

  // Pivot Points
  const pivots = TechnicalEngine.calculatePivotPoints(stock.high, stock.low, stock.ltp);

  return (
    <div className="bg-[#121824] border border-[#1E293B] rounded-xl overflow-hidden shadow-xl flex flex-col">
      {/* Timeframe & Chart Style Bar */}
      <TimeframeSelector
        timeframe={timeframe}
        onSelectTimeframe={setTimeframe}
        chartType={chartType}
        onSelectChartType={setChartType}
      />

      {/* Indicator Toggles */}
      <IndicatorControls
        indicators={indicators}
        onToggleIndicator={toggleIndicator}
      />

      {/* OHLCV Crosshair Data Ribbon */}
      <div className="px-4 py-2 bg-[#0B0E14] border-b border-[#1E293B] flex items-center justify-between text-xs flex-wrap gap-3">
        <div className="flex items-center gap-4 flex-wrap">
          <div className="flex items-center gap-2">
            <span className="font-bold text-sky-400">{stock.symbol}</span>
            <span className="text-slate-500 font-mono">[{timeframe}]</span>
            <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-950/80 border border-emerald-700/50 text-emerald-300 font-mono">
              NSE Real Feed
            </span>
          </div>

          {latestCandle && (
            <div className="flex items-center gap-3 font-mono text-slate-300">
              <span>O: <strong className="text-slate-100">{latestCandle.open.toFixed(2)}</strong></span>
              <span>H: <strong className="text-emerald-400">{latestCandle.high.toFixed(2)}</strong></span>
              <span>L: <strong className="text-red-400">{latestCandle.low.toFixed(2)}</strong></span>
              <span>C: <strong className={isUp ? 'text-emerald-400' : 'text-red-400'}>{latestCandle.close.toFixed(2)}</strong></span>
              <span>Vol: <strong className="text-slate-100">{(latestCandle.volume / 1000).toFixed(0)}k</strong></span>
            </div>
          )}
        </div>

        {/* Pivot Points Summary */}
        <div className="hidden xl:flex items-center gap-3 font-mono text-[11px] text-slate-400">
          <span>Pivot: <strong className="text-amber-400">₹{pivots.pivot}</strong></span>
          <span>R1: <strong className="text-emerald-400">₹{pivots.r1}</strong></span>
          <span>S1: <strong className="text-red-400">₹{pivots.s1}</strong></span>
        </div>
      </div>

      {/* Main Chart Canvas Container */}
      <div className="relative w-full bg-[#0E131F] min-h-[480px]">
        {isLoadingHistory && (
          <div className="absolute inset-0 z-20 bg-[#0E131F]/80 backdrop-blur-xs flex flex-col items-center justify-center gap-3 text-slate-300">
            <Loader2 className="w-8 h-8 text-sky-400 animate-spin" />
            <span className="text-xs font-medium font-mono tracking-wider">
              Loading authentic {stock.symbol} candlestick data...
            </span>
          </div>
        )}

        {historyError && !isLoadingHistory && (
          <div className="absolute inset-0 z-20 bg-[#0E131F]/90 flex flex-col items-center justify-center gap-3 p-6 text-center">
            <AlertCircle className="w-10 h-10 text-amber-400" />
            <div className="text-sm font-bold text-slate-100">Historical Data Unavailable</div>
            <p className="text-xs text-slate-400 max-w-md">{historyError}</p>
            <button
              onClick={loadData}
              className="mt-2 flex items-center gap-2 px-3 py-1.5 bg-sky-600 hover:bg-sky-500 text-white rounded-lg text-xs font-semibold transition"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Retry Loading
            </button>
          </div>
        )}

        <div ref={chartContainerRef} className="w-full" />
      </div>

      {/* RSI Sub-Chart Panel */}
      {indicators.rsi && (
        <div className="border-t border-[#1E293B] bg-[#0E131F] relative">
          <div className="absolute top-1 left-3 z-10 text-[10px] font-bold text-pink-400 uppercase tracking-wider">
            RSI (14) - Overbought: 70 | Oversold: 30
          </div>
          <div ref={rsiContainerRef} className="w-full" />
        </div>
      )}
    </div>
  );
};
