"use client";

import { useSyncExternalStore } from "react";

/**
 * A tiny list of ids kept in the visitor's browser (localStorage), shared by every component
 * that reads it and kept in step across tabs. Used for "Compare" and "Recently viewed".
 */
export function createLocalList(key: string, max: number) {
  const listeners = new Set<() => void>();
  let cache: string[] | null = null;
  const EMPTY: string[] = [];

  const read = (): string[] => {
    if (cache) return cache;
    try {
      const v = JSON.parse(localStorage.getItem(key) || "[]");
      cache = Array.isArray(v) ? v.filter((x): x is string => typeof x === "string").slice(0, max) : [];
    } catch {
      cache = [];
    }
    return cache;
  };
  const write = (next: string[]) => {
    cache = next.slice(0, max);
    try {
      localStorage.setItem(key, JSON.stringify(cache));
    } catch {}
    listeners.forEach((l) => l());
  };
  const subscribe = (l: () => void) => {
    listeners.add(l);
    const onStorage = (e: StorageEvent) => {
      if (e.key === key) {
        cache = null;
        l();
      }
    };
    window.addEventListener("storage", onStorage);
    return () => {
      listeners.delete(l);
      window.removeEventListener("storage", onStorage);
    };
  };

  return {
    max,
    useIds: () => useSyncExternalStore(subscribe, read, () => EMPTY),
    get: read,
    set: write,
    toggle: (id: string) => {
      const cur = read();
      if (cur.includes(id)) write(cur.filter((x) => x !== id));
      else if (cur.length < max) write([...cur, id]);
    },
    remove: (id: string) => write(read().filter((x) => x !== id)),
    /** Most recent first, without duplicates. */
    push: (id: string) => write([id, ...read().filter((x) => x !== id)]),
    clear: () => write([]),
  };
}

export const compareList = createLocalList("lacasa-compare-v1", 4);
export const recentList = createLocalList("lacasa-recent-v1", 12);
