import { useEffect, useMemo, useState } from 'react';
import { ALL, NAME } from './data';
import type { Q, Ev } from './data';

// Real data only. Quotes + intraday history come from /api/terminal-quotes (no simulation anywhere).
export function useQuotes(ms = 15000) {
  const [q, setQ] = useState<Record<string, Q>>({});
  const [err, setErr] = useState('');
  useEffect(() => {
    let dead = false;
    const load = async () => {
      try {
        const r = await fetch('/api/terminal-quotes?symbols=' + ALL.map(a => a[0]).join(','));
        if (!r.ok) throw new Error('HTTP ' + r.status);
        const d: Q[] = await r.json();
        if (dead) return;
        if (!Array.isArray(d) || !d.length) throw new Error('empty response');
        setQ(Object.fromEntries(d.map(x => [x.s, { ...x, n: NAME[x.s] ?? x.s, h: x.h ?? [] }])));
        setErr('');
      } catch (e) { if (!dead) setErr(String(e instanceof Error ? e.message : e)); }
    };
    load();
    const id = setInterval(load, ms);
    return () => { dead = true; clearInterval(id); };
  }, [ms]);
  const hist = useMemo(() => Object.fromEntries(Object.values(q).map(x => [x.s, x.h])), [q]);
  return { q, hist, err, live: Object.keys(q).length > 0 && !err };
}

export function useCandles(sym: string) {
  const [c, setC] = useState<number[][]>([]);
  useEffect(() => {
    let dead = false;
    const load = async () => {
      try {
        const r = await fetch('/api/terminal-quotes?candles=' + encodeURIComponent(sym));
        if (!r.ok) throw new Error('api');
        const d: number[][] = await r.json();
        if (!dead) setC(Array.isArray(d) ? d : []);
      } catch { if (!dead) setC([]); }
    };
    setC([]); load();
    const id = setInterval(load, 30000);
    return () => { dead = true; clearInterval(id); };
  }, [sym]);
  return c;
}

export function useEvents() {
  const [e, setE] = useState<Ev[]>([]);
  useEffect(() => {
    fetch('/api/terminal-events').then(r => (r.ok ? r.json() : Promise.reject())).then((d: Ev[]) => setE(Array.isArray(d) ? d : [])).catch(() => setE([]));
  }, []);
  return { e, live: e.length > 0 };
}
