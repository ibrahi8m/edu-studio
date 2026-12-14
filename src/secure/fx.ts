import { speechFor } from './speak';
import { getPrefs } from './prefs';
import { PRAISE_LINES, RETRY_LINES, voiceUrl } from './voice';
/**
 * Game feel for the student journey: short synthesized sounds (no files, works offline) and a confetti burst.
 * Sounds play only after a tap, and the student can switch them off (remembered on this device).
 */
import { useSyncExternalStore } from 'react';

const KEY = 'secureme.sound';
let on = (() => {
  try {
    return localStorage.getItem(KEY) !== 'off';
  } catch {
    return true;
  }
})();
const subs = new Set<() => void>();
export function setSound(v: boolean) {
  on = v;
  try {
    localStorage.setItem(KEY, v ? 'on' : 'off');
  } catch {
    /* ignore */
  }
  subs.forEach((l) => l());
}
export const getSoundOn = () => on;
export const useSoundOn = () => useSyncExternalStore((l) => (subs.add(l), () => subs.delete(l)), () => on, () => on);

let ctx: AudioContext | null = null;
function ac(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  try {
    ctx ??= new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
    if (ctx.state === 'suspended') void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}
function tone(freq: number, start: number, dur: number, type: OscillatorType = 'sine', gain = 0.18, slide = 0) {
  const a = ac();
  if (!a) return;
  const t = a.currentTime + start;
  const o = a.createOscillator();
  const g = a.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(gain, t + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(a.destination);
  o.start(t);
  o.stop(t + dur + 0.02);
}

/** Filtered noise: paper, air and swishes. */
function noise(start: number, dur: number, from: number, to: number, gain = 0.25, q = 1.2, type: BiquadFilterType = 'bandpass') {
  const a = ac();
  if (!a) return;
  const t = a.currentTime + start;
  const len = Math.max(1, Math.floor(a.sampleRate * dur));
  const buf = a.createBuffer(1, len, a.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  const src = a.createBufferSource();
  src.buffer = buf;
  const f = a.createBiquadFilter();
  f.type = type;
  f.Q.value = q;
  f.frequency.setValueAtTime(from, t);
  f.frequency.exponentialRampToValueAtTime(Math.max(40, to), t + dur);
  const g = a.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(gain, t + dur * 0.35);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(f).connect(g).connect(a.destination);
  src.start(t);
}

export type Sound = 'tap' | 'right' | 'wrong' | 'win' | 'whoosh' | 'pop' | 'notify' | 'unlock' | 'star' | 'fx-turn' | 'fx-slide' | 'fx-zoom' | 'fx-flip' | 'fx-iris' | 'fx-rise' | 'fx-swing' | 'fx-curtain';
export function play(kind: Sound) {
  if (!on) return;
  switch (kind) {
    case 'tap':
      return tone(660, 0, 0.06, 'triangle', 0.08);
    case 'pop':
      return tone(520, 0, 0.09, 'sine', 0.16, 380);
    case 'right':
      tone(660, 0, 0.1, 'triangle', 0.16);
      return tone(990, 0.09, 0.16, 'triangle', 0.16);
    case 'wrong':
      return tone(220, 0, 0.22, 'sawtooth', 0.07, -90);
    case 'whoosh':
      return tone(300, 0, 0.25, 'sine', 0.08, 700);
    case 'notify':
      tone(880, 0, 0.08, 'sine', 0.12);
      return tone(1320, 0.1, 0.12, 'sine', 0.12);
    case 'unlock':
      tone(392, 0, 0.08, 'square', 0.06);
      return tone(784, 0.08, 0.18, 'triangle', 0.14);
    case 'star':
      return tone(1175, 0, 0.12, 'triangle', 0.12, 300);
    case 'win':
      [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.11, 0.22, 'triangle', 0.15));
      return tone(1319, 0.48, 0.4, 'triangle', 0.13);
    // one sound per page transition
    case 'fx-turn': // a page turning
      noise(0, 0.22, 2500, 6000, 0.22, 0.8, 'highpass');
      return noise(0.12, 0.18, 1800, 900, 0.12, 1);
    case 'fx-slide': // a quick swish
      return noise(0, 0.32, 600, 3800, 0.22, 1.4);
    case 'fx-zoom': // a rising blip
      tone(330, 0, 0.22, 'sine', 0.12, 900);
      return tone(990, 0.16, 0.12, 'triangle', 0.08);
    case 'fx-flip': // two soft knocks
      tone(180, 0, 0.08, 'triangle', 0.18, -60);
      return tone(240, 0.1, 0.08, 'triangle', 0.14, -60);
    case 'fx-iris': // a shimmer
      [1568, 2093, 2637].forEach((f, i) => tone(f, i * 0.05, 0.35, 'sine', 0.05));
      return;
    case 'fx-rise': // a soft swell
      tone(262, 0, 0.35, 'sine', 0.1, 260);
      return tone(392, 0.08, 0.3, 'sine', 0.07, 200);
    case 'fx-swing': // a falling swoosh
      return noise(0, 0.38, 4200, 500, 0.2, 1.6);
    case 'fx-curtain': // the curtain between lesson steps
      noise(0, 0.5, 300, 3200, 0.28, 0.9);
      noise(0.42, 0.45, 3200, 300, 0.2, 0.9);
      return tone(110, 0.38, 0.35, 'sine', 0.2, -50);
  }
}

/** A burst of confetti over the whole screen (skipped when the user asked for less motion). */
export function confetti(amount = 140) {
  if (typeof document === 'undefined') return;
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
  const c = document.createElement('canvas');
  c.className = 'sm-confetti';
  c.setAttribute('aria-hidden', 'true');
  document.body.appendChild(c);
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const W = (c.width = window.innerWidth * dpr);
  const H = (c.height = window.innerHeight * dpr);
  const g = c.getContext('2d');
  if (!g) return c.remove();
  const colors = ['#ff5d5d', '#ffc95c', '#3ec7a0', '#2f7bff', '#b277ff', '#ff8fd0'];
  const parts = Array.from({ length: amount }, () => ({
    x: W / 2 + (Math.random() - 0.5) * W * 0.3,
    y: H * 0.55,
    vx: (Math.random() - 0.5) * 26 * dpr,
    vy: (-14 - Math.random() * 18) * dpr,
    r: (4 + Math.random() * 6) * dpr,
    a: Math.random() * Math.PI,
    va: (Math.random() - 0.5) * 0.4,
    col: colors[(Math.random() * colors.length) | 0],
  }));
  const t0 = performance.now();
  const step = (t: number) => {
    g.clearRect(0, 0, W, H);
    for (const p of parts) {
      p.vy += 0.6 * dpr;
      p.vx *= 0.99;
      p.x += p.vx;
      p.y += p.vy;
      p.a += p.va;
      g.save();
      g.translate(p.x, p.y);
      g.rotate(p.a);
      g.fillStyle = p.col;
      g.fillRect(-p.r, -p.r / 2, p.r * 2, p.r);
      g.restore();
    }
    if (t - t0 < 2600) requestAnimationFrame(step);
    else c.remove();
  };
  requestAnimationFrame(step);
}

/* ───────── voice: praise and narration with the device's Arabic voice ───────── */

const VKEY = 'secureme.voice';
let voiceOn = (() => {
  try {
    return localStorage.getItem(VKEY) !== 'off';
  } catch {
    return true;
  }
})();
const vsubs = new Set<() => void>();
export function setVoice(v: boolean) {
  voiceOn = v;
  try {
    localStorage.setItem(VKEY, v ? 'on' : 'off');
  } catch {
    /* ignore */
  }
  if (!v && typeof speechSynthesis !== 'undefined') speechSynthesis.cancel();
  vsubs.forEach((l) => l());
}
export const useVoiceOn = () => useSyncExternalStore((l) => (vsubs.add(l), () => vsubs.delete(l)), () => voiceOn, () => voiceOn);

function arabicVoice(): SpeechSynthesisVoice | null {
  if (typeof speechSynthesis === 'undefined') return null;
  return speechSynthesis.getVoices().find((v) => v.lang?.toLowerCase().startsWith('ar')) ?? null;
}
export const hasArabicVoice = () => !!arabicVoice();

/* who is talking now: a line id (or 'tts') while a clip or the device voice is reading */
let talking: string | null = null;
const tsubs = new Set<() => void>();
function setTalking(v: string | null) {
  if (talking === v) return;
  talking = v;
  tsubs.forEach((l) => l());
}
/** The line being read right now (null when quiet). */
export const useTalking = () => useSyncExternalStore((l) => (tsubs.add(l), () => tsubs.delete(l)), () => talking, () => talking);

function speakTTS(text: string, key: string) {
  const v = arabicVoice();
  if (!v) return setTalking(null);
  try {
    const u = new SpeechSynthesisUtterance(text);
    u.voice = v;
    u.lang = v.lang;
    u.rate = getPrefs().voiceRate;
    const done = () => {
      if (talking === key) setTalking(null);
    };
    u.onend = done;
    u.onerror = done;
    speechSynthesis.cancel();
    setTalking(key);
    speechSynthesis.speak(u);
  } catch {
    setTalking(null);
  }
}

const missing = new Set<string>();
let current: HTMLAudioElement | null = null;

/** Stops whatever is being read. */
export function hush() {
  current?.pause();
  current = null;
  if (typeof speechSynthesis !== 'undefined') speechSynthesis.cancel();
  setTalking(null);
}

/**
 * Reads a line aloud when the voice is on: the recorded clip voice/<id>.mp3 if there is one,
 * otherwise the device's Arabic voice (when it has one).
 */
export function say(text: string, id?: string, force = false) {
  if ((!force && (!voiceOn || !on)) || typeof window === 'undefined') return;
  hush();
  const key = id ?? text;
  if (id && !missing.has(id) && typeof Audio !== 'undefined') {
    const a = new Audio(voiceUrl(id));
    current = a;
    setTalking(key);
    const fallback = () => {
      if (missing.has(id)) return;
      missing.add(id);
      if (current === a) speakTTS(speechFor(text, id), key);
    };
    a.addEventListener('error', fallback, { once: true });
    a.addEventListener('ended', () => {
      if (current === a) setTalking(null);
    });
    a.play().catch(fallback);
    return;
  }
  speakTTS(speechFor(text, id), key);
}


/** A word of encouragement that pops up (and is spoken), after an answer. */
export function praise(ok: boolean, text?: string, id?: string) {
  if (typeof document === 'undefined') return;
  const list = ok ? PRAISE_LINES : RETRY_LINES;
  const k = Math.floor(Math.random() * list.length);
  const words = text ?? list[k];
  const clip = id ?? (text ? undefined : `${ok ? 'praise' : 'retry'}-${k + 1}`);
  const el = document.createElement('div');
  el.className = `sm-praise ${ok ? 'is-ok' : 'is-retry'}`;
  el.setAttribute('role', 'status');
  el.textContent = words;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 1900);
  say(words, clip);
}
