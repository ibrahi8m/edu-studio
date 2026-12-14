import { useSyncExternalStore } from 'react';
import { getAuth, useAuth } from '../auth/session';
import { AuthError } from '../auth/local';
import { POST_TEST, PRE_TEST, STATIONS, type StationId } from './content';

/**
 * IBRAHI8M SECURE ME — each student's journey, kept on this device.
 * A student writes only their own record. The teacher reads all records and adds records that come from
 * another device (QR code or file). A teacher or admin who previews the journey writes a «preview» record
 * that never appears in the class results.
 */

const KEY = 'secureme.results.v1';

export interface StationResult {
  done: boolean;
  /** 1 for finishing, +1 for a good game score, +1 for the question right on the first try (0–3). */
  stars: number;
  at: number;
}

export interface StudentRecord {
  key: string;
  name: string;
  source: 'device' | 'qr' | 'file';
  preview?: boolean;
  pre?: { answers: (number | null)[]; at: number };
  stations: Partial<Record<StationId, StationResult>>;
  games: { weak?: number; factors?: number; scam?: number; speed?: number; race?: number };
  post?: { answers: (number | null)[]; score: number; at: number; attempts: number };
  tips: { text: string; at: number }[];
  /** Lesson pages the student has opened (goals, hook, map). */
  seen?: { goals?: number; hook?: number; map?: number };
  updatedAt: number;
}

interface Store {
  v: 1;
  records: Record<string, StudentRecord>;
}

function read(): Store {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const s = JSON.parse(raw) as Store;
      if (s && s.v === 1 && s.records && typeof s.records === 'object') return s;
    }
  } catch {
    /* fall through */
  }
  return { v: 1, records: {} };
}
let version = 0;
const listeners = new Set<() => void>();
function write(s: Store) {
  try {
    localStorage.setItem(KEY, JSON.stringify(s));
  } catch {
    throw new AuthError('تعذّر الحفظ على هذا الجهاز (قد تكون مساحة المتصفح ممتلئة).', 'storage');
  }
  version++;
  listeners.forEach((l) => l());
}
if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => {
    if (e.key === KEY) {
      version++;
      listeners.forEach((l) => l());
    }
  });
}
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

const blank = (key: string, name: string, source: StudentRecord['source'] = 'device', preview = false): StudentRecord => ({
  key,
  name,
  source,
  preview: preview || undefined,
  stations: {},
  games: {},
  tips: [],
  updatedAt: Date.now(),
});

/** The record key for whoever is signed in (a preview key for teachers and admins). */
function myKey(): { key: string; name: string; preview: boolean } | null {
  const u = getAuth().user;
  if (!u) return null;
  if (u.role === 'student') return { key: u.id, name: u.learnerName || u.displayName, preview: false };
  return { key: `preview:${u.id}`, name: u.displayName, preview: true };
}

export function myRecord(): StudentRecord | null {
  const me = myKey();
  if (!me) return null;
  return read().records[me.key] ?? blank(me.key, me.name, 'device', me.preview);
}

/** The signed-in user changes only their own record. */
export function updateMine(fn: (r: StudentRecord) => void): StudentRecord {
  const me = myKey();
  if (!me) throw new AuthError('انتهت الجلسة. ادخل من جديد.', 'expired');
  const s = read();
  const r = s.records[me.key] ?? blank(me.key, me.name, 'device', me.preview);
  r.name = me.name;
  fn(r);
  r.updatedAt = Date.now();
  s.records[me.key] = r;
  write(s);
  return r;
}

export function useMyRecord(): StudentRecord | null {
  useSyncExternalStore(subscribe, () => version, () => version);
  useAuth(); // re-read when the signed-in user changes
  return myRecord();
}

const requireTeacher = () => {
  const u = getAuth().user;
  if (!u || (u.role !== 'teacher' && u.role !== 'admin')) throw new AuthError('هذه الصفحة للمعلم فقط.', 'forbidden');
};

/** Teacher or admin: every class record (previews excluded). */
export function classRecords(): StudentRecord[] {
  requireTeacher();
  return Object.values(read().records)
    .filter((r) => !r.preview)
    .sort((a, b) => a.name.localeCompare(b.name, 'ar'));
}
export function useClassRecords(): StudentRecord[] {
  useSyncExternalStore(subscribe, () => version, () => version);
  try {
    return classRecords();
  } catch {
    return [];
  }
}

export function deleteRecord(key: string) {
  requireTeacher();
  const s = read();
  delete s.records[key];
  write(s);
}

/* ───────── progress helpers ───────── */

export const stationsDone = (r: StudentRecord | null) => STATIONS.filter((s) => r?.stations[s.id]?.done).length;
export const journeyPercent = (r: StudentRecord | null) => {
  if (!r) return 0;
  const steps = 1 + STATIONS.length + 1; // pre-test, stations, post-test
  const done = (r.pre ? 1 : 0) + stationsDone(r) + (r.post ? 1 : 0);
  return Math.round((done / steps) * 100);
};
export const allStationsDone = (r: StudentRecord | null) => stationsDone(r) === STATIONS.length;
export const totalStars = (r: StudentRecord | null) => STATIONS.reduce((n, s) => n + (r?.stations[s.id]?.stars ?? 0), 0);
/** Points shown to the student: stars, games and the tests. */
export const points = (r: StudentRecord | null) =>
  totalStars(r) * 100 + (r?.games.weak ?? 0) * 10 + (r?.games.factors ?? 0) * 10 + (r?.games.scam ?? 0) * 10 + (r?.games.speed ?? 0) * 10 + (r?.games.race ?? 0) * 30 + (r?.pre ? 50 : 0) + (r?.post ? r.post.score * 50 : 0);

/* ───────── moving results between devices (QR code or file) ───────── */

const PREFIX = 'SECUREME1:';
const digits = (xs: (number | null)[] | undefined, n: number) => (xs ? Array.from({ length: n }, (_, i) => (xs[i] == null ? '-' : String(xs[i]))).join('') : '');
const undigits = (s: string | undefined, n: number): (number | null)[] | undefined => {
  if (!s) return undefined;
  if (s.length !== n || !/^[0-9-]+$/.test(s)) throw new Error('bad answers');
  return s.split('').map((c) => (c === '-' ? null : Number(c)));
};

/** A short text with the student's results only (no password, no pictures). Fits in a QR code. */
export function encodeRecord(r: StudentRecord): string {
  const payload = {
    n: r.name,
    p: digits(r.pre?.answers, PRE_TEST.length),
    s: STATIONS.map((st) => {
      const x = r.stations[st.id];
      return x?.done ? String(Math.min(3, Math.max(0, x.stars))) : '-';
    }).join(''),
    q: digits(r.post?.answers, POST_TEST.length),
    a: r.post?.attempts ?? 0,
    g: [r.games.weak ?? -1, r.games.factors ?? -1],
    t: r.updatedAt,
  };
  const json = JSON.stringify(payload);
  const b64 = btoa(String.fromCharCode(...new TextEncoder().encode(json)));
  return PREFIX + b64;
}

export function decodeRecord(text: string): Omit<StudentRecord, 'key' | 'source'> {
  const t = text.trim();
  if (!t.startsWith(PREFIX)) throw new Error('هذا الرمز ليس من نتائج IBRAHI8M SECURE ME.');
  let p: { n: string; p: string; s: string; q: string; a: number; g: number[]; t: number };
  try {
    const json = new TextDecoder().decode(Uint8Array.from(atob(t.slice(PREFIX.length)), (c) => c.charCodeAt(0)));
    p = JSON.parse(json);
  } catch {
    throw new Error('تعذّرت قراءة الرمز. أعد المسح أو انسخه كاملًا.');
  }
  if (typeof p.n !== 'string' || !p.n.trim() || typeof p.s !== 'string' || p.s.length !== STATIONS.length) throw new Error('بيانات النتيجة ناقصة.');
  const name = p.n.trim().slice(0, 60);
  const stations: StudentRecord['stations'] = {};
  STATIONS.forEach((st, i) => {
    const c = p.s[i];
    if (c && c !== '-') stations[st.id] = { done: true, stars: Math.min(3, Number(c) || 0), at: p.t };
  });
  let pre: StudentRecord['pre'];
  let post: StudentRecord['post'];
  try {
    const pa = undigits(p.p, PRE_TEST.length);
    if (pa) pre = { answers: pa, at: p.t };
    const qa = undigits(p.q, POST_TEST.length);
    if (qa) post = { answers: qa, score: qa.filter((a, i) => a === POST_TEST[i].answer).length, at: p.t, attempts: Math.max(1, Number(p.a) || 1) };
  } catch {
    throw new Error('بيانات الإجابات غير صالحة.');
  }
  const g = Array.isArray(p.g) ? p.g : [];
  return {
    name,
    pre,
    post,
    stations,
    games: { weak: g[0] >= 0 ? g[0] : undefined, factors: g[1] >= 0 ? g[1] : undefined },
    tips: [],
    updatedAt: Number(p.t) || Date.now(),
  };
}

/**
 * Teacher or admin: adds or updates a student's results that came from another device.
 * A student of the same name in this class is updated (newer data wins); otherwise a new row is added.
 */
export function importRecord(text: string, source: 'qr' | 'file', classNames: { id: string; displayName: string }[] = []): { name: string; created: boolean } {
  requireTeacher();
  const data = decodeRecord(text);
  const s = read();
  const match = classNames.find((c) => c.displayName === data.name);
  const key = match ? match.id : `ext:${data.name}`;
  const existing = s.records[key];
  if (existing && existing.updatedAt > data.updatedAt) return { name: data.name, created: false };
  s.records[key] = { ...data, key, source: existing?.source === 'device' ? 'device' : source, tips: existing?.tips ?? [] };
  write(s);
  return { name: data.name, created: !existing };
}
