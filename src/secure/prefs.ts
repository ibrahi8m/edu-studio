import { useSyncExternalStore } from 'react';

/** SECURE ME look-and-feel choices kept on this device. */
export interface Prefs {
  /** Show the intro and open on the cover at the start of each visit. */
  intro: boolean;
  /** Page colour of the student's world. */
  page: 'cream' | 'white' | 'sky' | 'contrast';
  /** Reading font. */
  font: 'readex' | 'plex';
  /** Speed of the read-aloud voice (0.7–1.3). */
  voiceRate: number;
}

const KEY = 'secureme.prefs.v1';
const DEFAULTS: Prefs = { intro: true, page: 'cream', font: 'readex', voiceRate: 0.95 };

function load(): Prefs {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || '{}');
    return { ...DEFAULTS, ...(raw && typeof raw === 'object' ? raw : {}) };
  } catch {
    return { ...DEFAULTS };
  }
}

let current = typeof window === 'undefined' ? { ...DEFAULTS } : load();
const subs = new Set<() => void>();

export function setPref<K extends keyof Prefs>(k: K, v: Prefs[K]) {
  current = { ...current, [k]: v };
  try {
    localStorage.setItem(KEY, JSON.stringify(current));
  } catch {
    /* storage blocked */
  }
  subs.forEach((l) => l());
}
export const getPrefs = () => current;
export const usePrefs = () => useSyncExternalStore((l) => (subs.add(l), () => subs.delete(l)), () => current, () => current);
