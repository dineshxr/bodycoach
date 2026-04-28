// Tiny context-based store so screens can read + mutate the demo log.
// Keeps the prototype's auto-resolve "thinking → ai" behavior on home.

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { sproutData, LogEntry, Macros, SproutData } from './mockData';

type StoreCtx = {
  data: SproutData;
  appendLogged: (name: string, macros: Macros) => number;
  appendThinking: (name: string) => number;
  resolveEntry: (id: number, macros: Macros) => void;
};

const Ctx = createContext<StoreCtx | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<SproutData>(sproutData);

  // Auto-resolve "thinking" → "ai" for the seeded entries (demo polish).
  useEffect(() => {
    const t1 = setTimeout(() => {
      setData((d) => ({
        ...d,
        today: d.today.map((e) =>
          e.id === 2 ? { ...e, status: 'ai', ...d.resolvedEntry2 } : e
        ),
      }));
    }, 3400);
    const t2 = setTimeout(() => {
      setData((d) => ({
        ...d,
        today: d.today.map((e) =>
          e.id === 3 ? { ...e, status: 'ai', ...d.resolvedEntry3 } : e
        ),
      }));
    }, 5800);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, []);

  const appendLogged = useCallback((name: string, macros: Macros) => {
    const id = Date.now();
    setData((d) => ({
      ...d,
      today: [
        ...d.today,
        { id, name, status: 'logged', cal: macros.cal, p: macros.p, c: macros.c, f: macros.f, time: 'now' },
      ],
    }));
    return id;
  }, []);

  const appendThinking = useCallback((name: string) => {
    const id = Date.now();
    setData((d) => ({
      ...d,
      today: [...d.today, { id, name, status: 'thinking', time: 'now' } as LogEntry],
    }));
    return id;
  }, []);

  const resolveEntry = useCallback((id: number, macros: Macros) => {
    setData((d) => ({
      ...d,
      today: d.today.map((e) =>
        e.id === id ? { ...e, status: 'ai', ...macros } : e
      ),
    }));
  }, []);

  const value = useMemo(
    () => ({ data, appendLogged, appendThinking, resolveEntry }),
    [data, appendLogged, appendThinking, resolveEntry]
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore(): StoreCtx {
  const v = useContext(Ctx);
  if (!v) throw new Error('useStore must be used within StoreProvider');
  return v;
}
