import { useEffect, useState } from 'react';
import './terminal.css';
import { useQuotes } from './useQuotes';
import { Dashboard, Markets, Equity, Geopolitics } from './pages';
import { f, sg, cl } from './data';

const TABS: [string, string][] = [['dashboard', 'DASHBOARD'], ['markets', 'MARKETS'], ['equity', 'EQUITY'], ['geo', 'GEOPOLITICS']];

export default function TerminalApp() {
  const ctx = useQuotes();
  const [h, setH] = useState(location.hash.slice(1) || 'dashboard');
  useEffect(() => { const fn = () => setH(location.hash.slice(1) || 'dashboard'); addEventListener('hashchange', fn); return () => removeEventListener('hashchange', fn); }, []);
  const v = h.split('/')[0];
  return (
    <div className="tx">
      <nav>
        <b>TERMINAL</b>
        {TABS.map(([k, l]) => <a key={k} href={'#' + k} className={v === k ? 'on' : ''}>{l}</a>)}
        <span>{ctx.live ? 'LIVE DATA' : ctx.err ? 'API ERROR' : 'LOADING'}</span>
      </nav>
      <div className="tick">
        {['^NSEI', '^BSESN', '^NSEBANK', '^GSPC'].map(s => ctx.q[s] && <span key={s}>{ctx.q[s].n} {f(ctx.q[s].last)} <span className={cl(ctx.q[s].pct)}>{sg(ctx.q[s].pct)}%</span></span>)}
      </div>
      {ctx.err && !ctx.live && <div className="page dn">Cannot reach /api/terminal-quotes ({ctx.err}). Deploy to Vercel or run `vercel dev` so the /api functions exist.</div>}
      {v === 'markets' ? <Markets {...ctx} /> : v === 'equity' ? <Equity /> : v === 'geo' ? <Geopolitics /> : <Dashboard {...ctx} />}
    </div>
  );
}
