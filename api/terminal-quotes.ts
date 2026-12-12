// Self-contained Vercel function. Real data from Yahoo Finance's chart endpoint.
// Quotes + intraday history: ?symbols=A,B   Candles: ?candles=SYMBOL
const Y = 'https://query1.finance.yahoo.com/v8/finance/chart/';
async function y(s: string, qs: string) {
  const r = await fetch(Y + encodeURIComponent(s) + '?' + qs, { headers: { 'User-Agent': 'Mozilla/5.0' } });
  if (!r.ok) throw new Error('upstream ' + r.status);
  return (await r.json()).chart.result[0];
}
export default async function handler(req: any, res: any) {
  res.setHeader('Cache-Control', 's-maxage=10, stale-while-revalidate=30');
  try {
    const c = req.query.candles;
    if (c) {
      const r = await y(String(c), 'interval=15m&range=5d');
      const t = r.indicators.quote[0];
      const out = r.timestamp.map((_: number, i: number) => [t.open[i], t.high[i], t.low[i], t.close[i], t.volume[i]]).filter((x: number[]) => x[3] != null).slice(-60);
      return res.status(200).json(out);
    }
    const syms = String(req.query.symbols || '').split(',').filter(Boolean).slice(0, 40);
    const out = (await Promise.all(syms.map(async (s: string) => {
      try {
        const r = await y(s, 'interval=5m&range=1d');
        const m = r.meta;
        const h = (r.indicators.quote[0].close as (number | null)[]).filter((v): v is number => v != null).slice(-80);
        const last = m.regularMarketPrice, o = m.chartPreviousClose;
        return { s, last, o, pct: (last / o - 1) * 100, h };
      } catch { return null; }
    }))).filter(Boolean);
    res.status(200).json(out);
  } catch (e) { res.status(502).json({ error: String(e) }); }
}
