import { sg, LAND, CATCOL } from './data';
import type { Ev } from './data';
const COL = ['#f5a623', '#3aa8ff', '#2fd072', '#a06bff'];

export function LineChart({ series, names, h = 160 }: { series: number[][]; names: string[]; h?: number }) {
  const w = 600;
  const N = series.map(s => s.map(v => (v / s[0]) * 100));
  const all = N.flat(); const mn = Math.min(...all), mx = Math.max(...all);
  const y = (v: number) => h - 14 - ((v - mn) / (mx - mn || 1)) * (h - 34);
  return (
    <svg viewBox={`0 0 ${w} ${h}`}>
      {N.map((s, i) => s.length > 1 && <polyline key={i} fill="none" stroke={COL[i]} strokeWidth="1.5" points={s.map((v, j) => `${(j * w) / (s.length - 1)},${y(v)}`).join(' ')} />)}
      {names.map((n, i) => <text key={n} x={8 + i * 140} y={11} fill={COL[i]} fontSize="10">{n} {N[i]?.length ? sg(N[i][N[i].length - 1] - 100) + '%' : ''}</text>)}
    </svg>
  );
}

export function BarChart({ d }: { d: [string, number][] }) {
  const m = Math.max(...d.map(a => Math.abs(a[1])), 0.3), bw = 600 / (d.length || 1);
  return (
    <svg viewBox="0 0 600 160">
      <line x1="0" x2="600" y1="80" y2="80" stroke="#333" />
      {d.map(([n, v], i) => { const h = (Math.abs(v) / m) * 55, u = v >= 0; return (
        <g key={n}>
          <rect x={i * bw + 6} y={u ? 80 - h : 80} width={bw - 12} height={h} fill={u ? '#2fd072' : '#ff4d4d'} />
          <text x={i * bw + bw / 2} y={u ? 80 - h - 4 : 80 + h + 11} fill="#d8d8d8" fontSize="9" textAnchor="middle">{sg(v)}%</text>
          <text x={i * bw + bw / 2} y={154} fill="#7a7a7a" fontSize="8" textAnchor="middle">{n.slice(0, 10)}</text>
        </g>); })}
    </svg>
  );
}

export function Candles({ c }: { c: number[][] }) {
  if (!c.length) return <div className="dim pb">No candle data. Check the symbol (e.g. RELIANCE.NS) or the /api function.</div>;
  const h = 200, mn = Math.min(...c.map(x => x[2])), mx = Math.max(...c.map(x => x[1])), bw = 600 / c.length, mv = Math.max(...c.map(x => x[4] || 1));
  const y = (v: number) => 10 + ((mx - v) / (mx - mn || 1)) * (h - 60);
  return (
    <svg viewBox={`0 0 600 ${h}`}>
      {c.map((x, i) => { const cx = i * bw + bw / 2, k = x[3] >= x[0] ? '#2fd072' : '#ff4d4d'; return (
        <g key={i}>
          <line x1={cx} x2={cx} y1={y(x[1])} y2={y(x[2])} stroke={k} />
          <rect x={cx - bw * 0.3} y={y(Math.max(x[0], x[3]))} width={bw * 0.6} height={Math.max(1, Math.abs(y(x[0]) - y(x[3])))} fill={k} />
          <rect x={cx - bw * 0.3} y={h - ((x[4] || 0) / mv) * 38} width={bw * 0.6} height={((x[4] || 0) / mv) * 38} fill={k} opacity=".35" />
        </g>); })}
    </svg>
  );
}

const P = (lo: number, la: number) => `${((lo + 180) * 5) / 3},${((90 - la) * 5) / 3}`;
export function GeoMap({ ev }: { ev: Ev[] }) {
  return (
    <svg viewBox="0 0 600 300">
      <rect width="600" height="300" fill="#080a0c" />
      {LAND.map((p, i) => <polygon key={i} points={p.map(q => P(q[0], q[1])).join(' ')} fill="#1c2228" stroke="#3a4550" strokeWidth=".6" />)}
      {ev.map((e, i) => { const [x, y] = P(e.lon, e.lat).split(','); return (
        <circle key={i} cx={x} cy={y} r="4.5" fill={CATCOL[e.cat] ?? '#f5a623'} fillOpacity=".85" stroke="#000" strokeWidth=".5"><title>{`${e.city}, ${e.country}: ${e.text}`}</title></circle>); })}
    </svg>
  );
}
