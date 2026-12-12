import './terminal.css';
import { useQuotes } from './useQuotes';
import { Dashboard, Markets, Equity, Geopolitics } from './pages';

// Use inside your existing app: <EmbeddedView view="markets" />  (views: dashboard | markets | equity | geo)
export default function EmbeddedView({ view }: { view: 'dashboard' | 'markets' | 'equity' | 'geo' }) {
  const ctx = useQuotes();
  return (
    <div className="tx" style={{ minHeight: 0 }}>
      {ctx.err && !ctx.live && <div className="page dn">Cannot reach /api/terminal-quotes ({ctx.err})</div>}
      {view === 'markets' ? <Markets {...ctx} /> : view === 'equity' ? <Equity /> : view === 'geo' ? <Geopolitics /> : <Dashboard {...ctx} />}
    </div>
  );
}
