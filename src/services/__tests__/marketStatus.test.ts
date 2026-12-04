import { describe, it, expect, afterEach, vi } from 'vitest';

// marketEngine kicks off a network sync on import; stub fetch so tests stay offline.
vi.stubGlobal('fetch', vi.fn(() => Promise.reject(new Error('offline'))));

import { getIndianMarketStatus } from '../marketEngine';

// IST = UTC+5:30. Build the UTC instant for a given IST wall-clock time;
// getIndianMarketStatus should give the same answer regardless of machine timezone.
const atIst = (isoDate: string, hh: number, mm: number) => {
  const utcMinutes = hh * 60 + mm - 330;
  const d = new Date(`${isoDate}T00:00:00Z`);
  d.setUTCMinutes(utcMinutes);
  return d;
};

describe('getIndianMarketStatus', () => {
  afterEach(() => vi.useRealTimers());

  const at = (d: Date) => {
    vi.useFakeTimers();
    vi.setSystemTime(d);
    return getIndianMarketStatus();
  };

  it('is OPEN mid-session on a weekday', () => {
    const s = at(atIst('2026-06-16', 11, 0)); // Tuesday
    expect(s.isOpen).toBe(true);
    expect(s.state).toBe('OPEN');
  });

  it('is PRE_MARKET at 09:05', () => {
    expect(at(atIst('2026-06-16', 9, 5)).state).toBe('PRE_MARKET');
  });

  it('opens exactly at 09:15', () => {
    expect(at(atIst('2026-06-16', 9, 15)).state).toBe('OPEN');
  });

  it('is CLOSED before pre-market and late evening', () => {
    expect(at(atIst('2026-06-16', 7, 0)).state).toBe('CLOSED');
    expect(at(atIst('2026-06-16', 20, 0)).state).toBe('CLOSED');
  });

  it('is POST_MARKET at 15:45', () => {
    expect(at(atIst('2026-06-16', 15, 45)).state).toBe('POST_MARKET');
  });

  it('is CLOSED all day on weekends', () => {
    const sat = at(atIst('2026-06-13', 11, 0));
    const sun = at(atIst('2026-06-14', 11, 0));
    expect(sat.state).toBe('CLOSED');
    expect(sat.label).toContain('Saturday');
    expect(sun.label).toContain('Sunday');
  });
});
