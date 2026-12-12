import { useEffect, useState } from 'react';
import { G, f, sg, cl, CATCOL } from './data';
import type { Q } from './data';
import { LineChart, BarChart, Candles, GeoMap } from './charts';
import { useCandles, useEvents } from './useQuotes';

export type Ctx = { q: Record<string, Q>; hist: Record<string, number[]> };
const Panel = ({ t, right, cls = '', children }: { t: string; right?: string; cls?: string; children: React.ReactNode }) => (
  <div className={`p ${cls}`}><h3>{t}<span className="amb">{right}</span></h3>{children}</div>
);
const rows = (g: string, q: Ctx['q']) => G[g].map(([s]) => q[s]).filter(Boolean);
function Tbl({ r }: { r: Q[] }) {
  return (
    <div className="scroll"><table>
      <thead><tr><th>NAME</th><th>LAST</th><th>CHG</th><th>CHG%</th></tr></thead>
      <tbody>{r.map(x => <tr key={x.s}><td>{x.n}</td><td>{f(x.last)}</td><td className={cl(x.pct)}>{sg(x.last - x.o)}</td><td className={cl(x.pct)}>{sg(x.pct)}%</td></tr>)}</tbody>
    </table></div>
  );
}
const lines = (c: Ctx, syms: string[]) => ({ series: syms.map(s => c.hist[s] ?? []), names: syms.map(s => c.q[s]?.n ?? s) });

export function Dashboard(c: Ctx) {
  const L = lines(c, ['^NSEI', '^BSESN', '^NSEBANK', '^CNXIT']);
  return (
    <div className="page grid">
      <Panel t="INDIA INDICES" cls="w2"><Tbl r={rows('india', c.q)} /></Panel>
      <Panel t="INTRADAY · INDEXED TO 100" right="LIVE"><div className="pb"><LineChart {...L} /></div></Panel>
      <Panel t="INDEX CHANGE %" right="LIVE"><div className="pb"><BarChart d={rows('india', c.q).map(x => [x.n, x.pct])} /></div></Panel>
      <Panel t="GLOBAL INDICES" cls="w2"><Tbl r={rows('world', c.q)} /></Panel>
    </div>
  );
}

export function Markets(c: Ctx) {
  const L = lines(c, ['INR=X', 'GC=F', 'CL=F', 'BTC-USD']);
  return (
    <div className="page grid">
      <Panel t="WORLD INDEX CHANGE %" right="LIVE"><div className="pb"><BarChart d={rows('world', c.q).map(x => [x.n, x.pct])} /></div></Panel>
      <Panel t="CROSS-ASSET · INDEXED TO 100" right="LIVE"><div className="pb"><LineChart {...L} /></div></Panel>
      <Panel t="FX"><Tbl r={rows('fx', c.q)} /></Panel>
      <Panel t="COMMODITIES"><Tbl r={rows('com', c.q)} /></Panel>
      <Panel t="CRYPTO" cls="w2"><Tbl r={rows('crypto', c.q)} /></Panel>
    </div>
  );
}

export function Equity({ symbol }: { symbol?: string }) {
  const start = symbol ? symbol + '.NS' : location.hash.split('/')[1] || 'IDFCFIRSTB.NS';
  const [sym, setSym] = useState(start);
  const [inp, setInp] = useState(start);
  useEffect(() => { if (symbol) { setSym(symbol + '.NS'); setInp(symbol + '.NS'); } }, [symbol]);
  const c = useCandles(sym);
  const first = c[0]?.[0], last = c[c.length - 1]?.[3];
  const d = last && first ? last - first : 0;
  return (
    <div className="page">
      <Panel t={`EQUITY RESEARCH · ${sym}`} right="LIVE">
        <div className="pb">
          <input value={inp} onChange={e => setInp(e.target.value.toUpperCase())} onKeyDown={e => e.key === 'Enter' && setSym(inp)} placeholder="e.g. RELIANCE.NS" />{' '}
          <b style={{ fontSize: 16 }}>{last ? '₹' + f(last) : '…'}</b> <span className={cl(d)}>{last ? `${sg(d)} (${sg((d / first) * 100)}%)` : ''}</span>
        </div>
        <div className="pb"><Candles c={c} /></div>
      </Panel>
    </div>
  );
}

export function Geopolitics() {
  const { e, live } = useEvents();
  const cats = [...new Set(e.map(x => x.cat))];
  return (
    <div className="page grid">
      <Panel t="CONFLICT MAP" right={`${e.length} EVENTS ${live ? '· LIVE' : '· NO DATA'}`} cls="w2"><GeoMap ev={e} /></Panel>
      <Panel t="CATEGORIES"><div className="pb">{cats.map(k => <div key={k}><span style={{ color: CATCOL[k] ?? '#f5a623' }}>● </span>{k} <b>{e.filter(x => x.cat === k).length}</b></div>)}</div></Panel>
      <Panel t="EVENTS"><div className="scroll"><table><tbody>{e.slice(0, 15).map((x, i) => <tr key={i}><td style={{ color: CATCOL[x.cat] ?? '#f5a623' }}>{x.cat}</td><td>{x.country}</td><td style={{ whiteSpace: 'normal', textAlign: 'left' }}>{x.text}</td></tr>)}</tbody></table></div></Panel>
    </div>
  );
}
