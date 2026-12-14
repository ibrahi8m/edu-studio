import { useEffect, useRef, useState } from 'react';
import { Play } from 'lucide-react';
import { TeamPhoto } from './art';
import { getSoundOn } from './fx';

/* ───────── the intro: a lock of light opens into a shield, the photo, then the title (about 16 s) ───────── */

type AC = AudioContext;
function makeAudio(): { ac: AC; out: GainNode } | null {
  try {
    const ac = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
    const out = ac.createGain();
    out.gain.value = 0.9;
    out.connect(ac.destination);
    return { ac, out };
  } catch {
    return null;
  }
}
function noiseBuf(ac: AC, d: number) {
  const b = ac.createBuffer(1, Math.max(1, Math.floor(ac.sampleRate * d)), ac.sampleRate);
  const c = b.getChannelData(0);
  for (let i = 0; i < c.length; i++) c[i] = Math.random() * 2 - 1;
  return b;
}
function env(g: GainNode, t: number, a: number, peak: number, dec: number) {
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(peak, t + a);
  g.gain.exponentialRampToValueAtTime(0.0001, t + a + dec);
}
const SFX = {
  hum(ac: AC, out: AudioNode, t: number, d: number) {
    const o = ac.createOscillator(), o2 = ac.createOscillator(), f = ac.createBiquadFilter(), g = ac.createGain();
    o.type = 'sawtooth';
    o.frequency.value = 55;
    o2.frequency.value = 110.5;
    f.type = 'lowpass';
    f.frequency.value = 260;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.16, t + 1);
    g.gain.setValueAtTime(0.16, t + d - 1.2);
    g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(f);
    o2.connect(f);
    f.connect(g).connect(out);
    o.start(t);
    o2.start(t);
    o.stop(t + d);
    o2.stop(t + d);
  },
  riser(ac: AC, out: AudioNode, t: number, d: number) {
    const n = ac.createBufferSource();
    n.buffer = noiseBuf(ac, d);
    const f = ac.createBiquadFilter(), g = ac.createGain();
    f.type = 'bandpass';
    f.Q.value = 6;
    f.frequency.setValueAtTime(200, t);
    f.frequency.exponentialRampToValueAtTime(5000, t + d);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.32, t + d);
    g.gain.exponentialRampToValueAtTime(0.0001, t + d + 0.05);
    n.connect(f).connect(g).connect(out);
    n.start(t);
  },
  click(ac: AC, out: AudioNode, t: number) {
    const n = ac.createBufferSource();
    n.buffer = noiseBuf(ac, 0.06);
    const f = ac.createBiquadFilter(), g = ac.createGain();
    f.type = 'highpass';
    f.frequency.value = 2500;
    env(g, t, 0.002, 0.9, 0.05);
    n.connect(f).connect(g).connect(out);
    n.start(t);
  },
  boom(ac: AC, out: AudioNode, t: number) {
    const o = ac.createOscillator(), g = ac.createGain();
    o.frequency.setValueAtTime(120, t);
    o.frequency.exponentialRampToValueAtTime(38, t + 0.6);
    env(g, t, 0.005, 1, 0.9);
    o.connect(g).connect(out);
    o.start(t);
    o.stop(t + 1.1);
  },
  shimmer(ac: AC, out: AudioNode, t: number) {
    [1318.5, 1760, 2349.3, 2637].forEach((fq, i) => {
      const o = ac.createOscillator(), g = ac.createGain();
      o.frequency.value = fq;
      env(g, t + i * 0.05, 0.01, 0.07, 1.4);
      o.connect(g).connect(out);
      o.start(t + i * 0.05);
      o.stop(t + 2);
    });
  },
  tick(ac: AC, out: AudioNode, t: number) {
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = 'square';
    o.frequency.value = 2200 + Math.random() * 600;
    env(g, t, 0.001, 0.04, 0.03);
    o.connect(g).connect(out);
    o.start(t);
    o.stop(t + 0.05);
  },
  chime(ac: AC, out: AudioNode, t: number) {
    [523.25, 659.25, 783.99, 1046.5].forEach((fq, i) => {
      const o = ac.createOscillator(), g = ac.createGain();
      o.type = 'triangle';
      o.frequency.value = fq;
      env(g, t + i * 0.12, 0.01, 0.2, 1.3);
      o.connect(g).connect(out);
      o.start(t + i * 0.12);
      o.stop(t + i * 0.12 + 1.5);
    });
  },
  whoosh(ac: AC, out: AudioNode, t: number) {
    const n = ac.createBufferSource();
    n.buffer = noiseBuf(ac, 1);
    const f = ac.createBiquadFilter(), g = ac.createGain();
    f.type = 'bandpass';
    f.Q.value = 1.2;
    f.frequency.setValueAtTime(400, t);
    f.frequency.exponentialRampToValueAtTime(3500, t + 0.45);
    f.frequency.exponentialRampToValueAtTime(300, t + 0.9);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.5, t + 0.4);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.95);
    n.connect(f).connect(g).connect(out);
    n.start(t);
  },
};

function lockPoints(): [number, number][] {
  const pts: [number, number][] = [];
  for (let i = 0; i <= 16; i++) {
    const a = Math.PI + (Math.PI * i) / 16;
    pts.push([100 + 34 * Math.cos(a), 66 + 34 * Math.sin(a)]);
  }
  for (let y = 70; y <= 92; y += 7) pts.push([66, y], [134, y]);
  for (let x = 50; x <= 150; x += 8) pts.push([x, 88], [x, 174]);
  for (let y = 96; y <= 168; y += 8) pts.push([44, y], [156, y]);
  for (let k = 0; k < 10; k++) pts.push([100 + Math.cos((k / 10) * 6.28) * 12, 124 + Math.sin((k / 10) * 6.28) * 12]);
  return pts;
}
const POINTS = lockPoints();
const BRAND = 'IBRAHI8M SECURE ME';

type Phase = 'gate' | 'gather' | 'lock' | 'open' | 'shield' | 'scan' | 'photo' | 'title' | 'doors';

export function Intro({ onDone }: { onDone: () => void }) {
  const [phase, setPhase] = useState<Phase>('gate');
  const [status, setStatus] = useState('');
  const [typed, setTyped] = useState(0);
  const [gathered, setGathered] = useState(false);
  const timers = useRef<number[]>([]);
  const audio = useRef<{ ac: AC; out: GainNode } | null>(null);
  const [seeds] = useState(() => POINTS.map(() => ({ a: Math.random() * 6.28, r: 0.6 + Math.random() * 0.5, d: Math.random() * 0.6 })));
  const at = (ms: number, fn: () => void) => timers.current.push(window.setTimeout(fn, ms));
  useEffect(() => () => {
    timers.current.forEach(clearTimeout);
    void audio.current?.ac.close().catch(() => undefined);
  }, []);
  const finish = () => {
    timers.current.forEach(clearTimeout);
    if (audio.current) audio.current.out.gain.setTargetAtTime(0, audio.current.ac.currentTime, 0.08);
    onDone();
  };
  const start = () => {
    if (getSoundOn()) audio.current = makeAudio();
    const A = audio.current;
    if (A) {
      const { ac, out } = A;
      const t0 = ac.currentTime;
      SFX.hum(ac, out, t0, 16.4);
      SFX.riser(ac, out, t0 + 1.2, 2.7);
      SFX.click(ac, out, t0 + 4.05);
      SFX.boom(ac, out, t0 + 4.1);
      SFX.shimmer(ac, out, t0 + 4.5);
      [5.2, 5.9, 6.6, 7.3].forEach((x) => SFX.tick(ac, out, t0 + x));
      SFX.whoosh(ac, out, t0 + 7.8);
      SFX.shimmer(ac, out, t0 + 8.2);
      SFX.chime(ac, out, t0 + 12.3);
      SFX.shimmer(ac, out, t0 + 13.4);
      SFX.whoosh(ac, out, t0 + 15.6);
    }
    setPhase('gather');
    at(60, () => setGathered(true));
    at(3800, () => setPhase('lock'));
    at(4050, () => setPhase('open'));
    at(4450, () => setPhase('shield'));
    at(5000, () => {
      setPhase('scan');
      setStatus('SCANNING…');
    });
    at(5900, () => setStatus('PASSWORD ✓'));
    at(6600, () => setStatus('IDENTITY ✓'));
    at(7300, () => setStatus('PROTECTED ✓'));
    at(7900, () => setPhase('photo'));
    at(11000, () => {
      setPhase('title');
      for (let i = 1; i <= BRAND.length; i++)
        at(i * 60, () => {
          setTyped(i);
          if (audio.current) SFX.tick(audio.current.ac, audio.current.out, audio.current.ac.currentTime);
        });
    });
    at(15600, () => setPhase('doors'));
    at(16700, finish);
  };
  return (
    <div className={`sm-intro ph-${phase}`} data-testid="intro" role="dialog" aria-modal="true" aria-label="مقدمة البرنامج">
      <div className="sm-intro-rain" aria-hidden="true">
        {Array.from({ length: 24 }, (_, i) => (
          <span key={i} style={{ left: `${(i * 4.3) % 100}%`, animationDuration: `${5 + (i % 6)}s`, animationDelay: `${-(i % 8)}s` }}>
            {i % 2 ? '1' : '0'}
          </span>
        ))}
      </div>

      {phase === 'gate' ? (
        <div className="sm-intro-gate">
          <button type="button" onClick={start} data-testid="intro-start">
            <Play size={24} fill="currentColor" aria-hidden="true" /> ابدأ
          </button>
          <small>شغّل الصوت لتجربة أفضل</small>
          <button type="button" className="sm-intro-skip" onClick={finish} data-testid="intro-skip">
            تخطّي
          </button>
        </div>
      ) : (
        <>
          <div className="sm-intro-core" aria-hidden="true">
            {POINTS.map(([x, y], i) => (
              <span
                key={i}
                className="dot"
                style={{
                  left: `${x / 2}%`,
                  top: `${y / 2}%`,
                  transform: phase !== 'gather' || gathered ? 'none' : `translate(${Math.cos(seeds[i].a) * 600 * seeds[i].r}px, ${Math.sin(seeds[i].a) * 600 * seeds[i].r}px) scale(.4)`,
                  transitionDelay: `${seeds[i].d}s`,
                  opacity: phase === 'gather' ? 1 : 0,
                }}
              />
            ))}
            <svg className={`lock ${phase === 'lock' || phase === 'open' ? 'on' : ''} ${phase === 'open' ? 'open' : ''}`} viewBox="0 0 200 200">
              <g className="shackle">
                <path d="M66 92 V66 a34 34 0 0 1 68 0 V92" fill="none" stroke="#16b8c9" strokeWidth="14" strokeLinecap="round" />
              </g>
              <rect x="44" y="88" width="112" height="86" rx="18" fill="#16b8c9" />
              <circle cx="100" cy="124" r="12" fill="#0b1f3a" />
              <rect x="95" y="128" width="10" height="24" rx="4" fill="#0b1f3a" />
            </svg>
            <svg className={`shield ${phase === 'shield' || phase === 'scan' ? 'on' : ''}`} viewBox="0 0 200 200">
              <path d="M100 12 L176 40 V98 C176 146 142 176 100 190 C58 176 24 146 24 98 V40 Z" fill="#16b8c9" />
              <path d="M100 26 L162 49 V98 C162 137 134 162 100 174 Z" fill="rgba(255,255,255,.18)" />
              <path d="M66 102 l24 24 46 -50" stroke="#0b1f3a" strokeWidth="16" fill="none" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            {phase === 'open' && <span className="flash" />}
            <span className={`hud ${phase === 'scan' ? 'on' : ''}`} />
            {phase === 'scan' && <span className="scan" />}
            <span className={`status ${phase === 'scan' ? 'on' : ''}`} dir="ltr">
              {status}
            </span>
          </div>

          <div className={`sm-intro-photo ${phase === 'photo' || phase === 'title' || phase === 'doors' ? 'on' : ''} ${phase === 'title' || phase === 'doors' ? 'up' : ''}`}>
            <span className="frame">
              <span className="ring" aria-hidden="true" />
              <TeamPhoto size={260} />
            </span>
            <div className="names">
              <p>
                <small>إعداد</small>
                <b>إبراهيم سمير الخطيب</b>
              </p>
              <p>
                <small>إشراف الأستاذ الدكتور</small>
                <b>مجدي سعيد عقل</b>
              </p>
            </div>
          </div>

          <div className={`sm-intro-title ${phase === 'title' || phase === 'doors' ? 'on' : ''}`}>
            <span className="tat" />
            <span className="brand" dir="ltr">
              {BRAND.slice(0, Math.min(typed, 9))}
              <b>{typed > 9 ? BRAND.slice(9, typed) : ''}</b>
            </span>
            <h1>حارس المعلومات</h1>
            <span className="tag" dir="ltr">
              LEARN · PROTECT · STAY SAFE
            </span>
            <span className="grade">التكنولوجيا · الصف السادس · أمن وحماية المعلومات</span>
          </div>
          {phase === 'doors' && (
            <>
              <span className="door l" aria-hidden="true" />
              <span className="door r" aria-hidden="true" />
            </>
          )}
          <button type="button" className="sm-intro-skip" onClick={finish} data-testid="intro-skip">
            تخطّي
          </button>
        </>
      )}
    </div>
  );
}
