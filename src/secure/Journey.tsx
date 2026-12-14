import { useEffect, useRef } from 'react';
import { Link, Outlet, useNavigate } from 'react-router-dom';
import { Lock, LogOut, Play, Star, Volume2, VolumeX } from 'lucide-react';
import { signOut, useAuth } from '../auth/session';
import { BrandMark } from '../components/Brand';
import { POST_PASS, STATIONS, type StationId } from './content';
import { allStationsDone, points, totalStars, useMyRecord, type StudentRecord } from './progress';
import { Guard } from './art';
import { STATION_COLOR, STATION_ICON, ThingIcon } from './icons';
import { FontToggle } from './ui';
import { play, setSound, useSoundOn } from './fx';

/* ───────── frame: a bright game HUD ───────── */

export function SecureLayout() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const r = useMyRecord();
  const sound = useSoundOn();
  const student = user?.role === 'student';
  return (
    <div className="sm-world" data-testid="student-shell">
      <header className="sm-hud">
        <Link to="/learn" className="sm-hud-brand" aria-label="خريطة الرحلة" data-testid="student-home-link">
          <BrandMark size={34} />
          <span className="sm-hud-name" dir="ltr">
            SECURE ME
          </span>
        </Link>
        {!student && (
          <span className="sm-pill" data-testid="portal-badge">
            معاينة المعلم
          </span>
        )}
        <span className="sm-hud-end">
          <span className="sm-pill sm-points" title="نقاطك" data-testid="hud-points">
            <Star size={16} aria-hidden="true" fill="currentColor" /> {points(r)}
          </span>
          <button type="button" className="sm-round" onClick={() => setSound(!sound)} aria-label={sound ? 'إيقاف الأصوات' : 'تشغيل الأصوات'} aria-pressed={sound} data-testid="sound-toggle">
            {sound ? <Volume2 size={18} /> : <VolumeX size={18} />}
          </button>
          <FontToggle />
          {user && (
            <span className="sm-pill sm-name" data-testid="student-chip">
              {user.learnerName || user.displayName}
            </span>
          )}
          {student ? (
            <button
              type="button"
              className="sm-round"
              onClick={async () => {
                await signOut();
                navigate('/student-login', { replace: true });
              }}
              aria-label="خروج"
              data-testid="logout"
            >
              <LogOut size={18} />
            </button>
          ) : (
            <Link to="/" className="sm-round" aria-label="لوحة الصف" data-testid="exit-student">
              <LogOut size={18} />
            </Link>
          )}
        </span>
      </header>
      <main className="sm-stage" id="main" tabIndex={-1}>
        <Outlet />
      </main>
    </div>
  );
}

/* ───────── the map ───────── */

type NodeKind = 'pre' | StationId | 'games' | 'post' | 'creator';
const NODES: { id: NodeKind; x: number; y: number }[] = [
  { id: 'pre', x: 50, y: 168 },
  { id: 'secrets', x: 24, y: 150 },
  { id: 'identity', x: 72, y: 134 },
  { id: 'keys', x: 30, y: 117 },
  { id: 'alibaba', x: 74, y: 100 },
  { id: 'factory', x: 28, y: 83 },
  { id: 'pictures', x: 72, y: 66 },
  { id: 'message', x: 30, y: 49 },
  { id: 'post', x: 56, y: 26 },
];
const SIDE: { id: NodeKind; x: number; y: number }[] = [
  { id: 'games', x: 84, y: 44 },
  { id: 'creator', x: 18, y: 22 },
];
const H = 182;

function pathThrough(pts: { x: number; y: number }[]) {
  let d = `M ${pts[0].x} ${pts[0].y}`;
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1];
    const b = pts[i];
    const my = (a.y + b.y) / 2;
    d += ` C ${a.x} ${my}, ${b.x} ${my}, ${b.x} ${b.y}`;
  }
  return d;
}

export function nextStep(r: StudentRecord | null): { to: string; label: string; node: NodeKind } {
  if (!r?.pre) return { to: '/learn/pre', label: 'ابدأ المغامرة!', node: 'pre' };
  const st = STATIONS.find((s) => !r.stations[s.id]?.done);
  if (st) return { to: `/learn/station/${st.id}`, label: `المحطة ${st.n}: ${st.title}`, node: st.id };
  if (!r.post) return { to: '/learn/post', label: 'قلعة «احمِ نفسك»', node: 'post' };
  return { to: '/learn/certificate', label: 'شهادتك', node: 'post' };
}

function nodeState(id: NodeKind, r: StudentRecord | null): { done: boolean; locked: boolean; to: string; title: string; icon: string; color: string; stars?: number } {
  if (id === 'pre') return { done: !!r?.pre, locked: false, to: '/learn/pre', title: 'بوابة الحارس', icon: 'shield', color: '#2f7bff' };
  if (id === 'games') return { done: r?.games.weak != null, locked: !r?.pre, to: '/learn/games', title: 'ساحة الألعاب', icon: 'game', color: '#ff7a6b' };
  if (id === 'post') return { done: !!r?.post, locked: !allStationsDone(r), to: r?.post ? '/learn/certificate' : '/learn/post', title: 'قلعة «احمِ نفسك»', icon: 'castle', color: '#7c8db5' };
  if (id === 'creator') return { done: !!r?.tips.length, locked: !r?.post, to: '/learn/creator', title: 'ركن المبدع', icon: 'trophy', color: '#ffb347' };
  const st = STATIONS.find((s) => s.id === id)!;
  const idx = STATIONS.indexOf(st);
  const prevDone = idx === 0 ? !!r?.pre : !!r?.stations[STATIONS[idx - 1].id]?.done;
  const done = !!r?.stations[st.id]?.done;
  return { done, locked: !done && !prevDone, to: `/learn/station/${st.id}`, title: st.title, icon: STATION_ICON[st.id], color: STATION_COLOR[st.id], stars: r?.stations[st.id]?.stars };
}

export function JourneyHome() {
  const r = useMyRecord();
  const { user } = useAuth();
  const next = nextStep(r);
  const curRef = useRef<HTMLAnchorElement | null>(null);
  const name = user?.learnerName || user?.displayName || '';
  const cur = NODES.find((n) => n.id === next.node) ?? NODES[0];
  const doneUntil = NODES.findIndex((n) => n.id === next.node);
  useEffect(() => {
    curRef.current?.scrollIntoView?.({ block: 'center', behavior: 'smooth' });
  }, []);
  const passed = (r?.post?.score ?? 0) >= POST_PASS;
  return (
    <div className="sm-map-page" data-testid="page-journey">
      <section className="sm-welcome">
        <Guard size={86} mood={r?.post ? 'cheer' : 'wave'} className="sm-bob" />
        <div className="sm-bubble">
          <b>أهلًا {name}!</b>
          <span>{!r?.pre ? 'أنا «حارس». تعال نحمي معلوماتنا معًا!' : r.post ? (passed ? 'أنت بطل! خلصت الرحلة.' : 'خلصت الرحلة! جرّب القلعة مرة ثانية.') : `عندك ${totalStars(r)} نجمة. كمّل!`}</span>
        </div>
      </section>

      <div className="sm-map" style={{ aspectRatio: `100 / ${H}` }} data-testid="journey-map">
        <svg className="sm-map-bg" viewBox={`0 0 100 ${H}`} preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <linearGradient id="mapsky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#7fd3ff" />
              <stop offset=".35" stopColor="#bff0ff" />
              <stop offset=".36" stopColor="#9be38f" />
              <stop offset="1" stopColor="#5cc86f" />
            </linearGradient>
          </defs>
          <rect width="100" height={H} fill="url(#mapsky)" />
          <path d={`M0 66 Q 20 54 40 62 T 80 58 T 100 60 V ${H} H0Z`} fill="#86d97a" />
          <path d={`M0 110 Q 30 98 55 108 T 100 104 V ${H} H0Z`} fill="#6fce6a" opacity=".8" />
          <path d={`M0 150 Q 25 140 50 148 T 100 146 V ${H} H0Z`} fill="#5ec25e" opacity=".8" />
          <path d={`M-5 ${H - 4} Q 30 160 60 175 T 105 165`} stroke="#5fb9ff" strokeWidth="5" fill="none" opacity=".7" />
          {/* trees */}
          {[
            [8, 74], [92, 86], [12, 126], [88, 118], [6, 162], [94, 156], [48, 140], [52, 90], [90, 70], [44, 58],
          ].map(([x, y], i) => (
            <g key={i} transform={`translate(${x} ${y})`}>
              <rect x="-0.6" y="0" width="1.2" height="3" fill="#8a5a2c" />
              <circle cx="0" cy="-1" r="3" fill={i % 2 ? '#2fa865' : '#3bbf73'} />
            </g>
          ))}
          <path d={pathThrough(NODES)} stroke="#fff6e6" strokeWidth="5.5" fill="none" strokeLinecap="round" />
          <path d={pathThrough(NODES)} stroke="#e9c98f" strokeWidth="3.6" fill="none" strokeLinecap="round" strokeDasharray="0.1 2.6" />
          {doneUntil > 0 && <path d={pathThrough(NODES.slice(0, doneUntil + 1))} stroke="#ffc95c" strokeWidth="2.2" fill="none" strokeLinecap="round" className="sm-path-done" />}
        </svg>
        <div className="sm-clouds" aria-hidden="true">
          <span />
          <span />
          <span />
        </div>
        <span className="sm-sun" aria-hidden="true" />

        {[...NODES, ...SIDE].map((n) => {
          const s = nodeState(n.id, r);
          const isCur = n.id === next.node;
          const style = { left: `${n.x}%`, top: `${(n.y / H) * 100}%`, '--c': s.color } as React.CSSProperties;
          const inner = (
            <>
              <span className="sm-node-disc">
                <ThingIcon id={s.icon} size={44} />
                {s.done && <span className="sm-node-check">✓</span>}
                {s.locked && (
                  <span className="sm-node-lock">
                    <Lock size={18} aria-hidden="true" />
                  </span>
                )}
              </span>
              <span className="sm-node-label">{s.title}</span>
              {s.stars != null && (
                <span className="sm-node-stars" aria-label={`${s.stars} من 3 نجوم`}>
                  {[0, 1, 2].map((i) => (
                    <span key={i} className={i < (s.stars ?? 0) ? 'on' : ''} aria-hidden="true">
                      ★
                    </span>
                  ))}
                </span>
              )}
            </>
          );
          const testId = n.id === 'pre' ? 'step-pre' : n.id === 'games' ? 'step-games' : n.id === 'post' ? 'step-post' : n.id === 'creator' ? 'step-creator' : `station-card-${n.id}`;
          return s.locked ? (
            <div key={n.id} className="sm-node is-locked" style={style} aria-disabled="true" data-testid={testId}>
              {inner}
            </div>
          ) : (
            <Link key={n.id} ref={isCur ? curRef : undefined} to={s.to} className={`sm-node ${s.done ? 'is-done' : ''} ${isCur ? 'is-current' : ''}`} style={style} data-testid={testId} onClick={() => play('pop')}>
              {inner}
            </Link>
          );
        })}
        <span className="sm-walker" style={{ left: `${cur.x}%`, top: `${(cur.y / H) * 100}%` }} aria-hidden="true">
          <Guard size={58} mood="happy" />
        </span>
      </div>

      <Link to={next.to} className="sm-cta" data-testid="journey-next" onClick={() => play('pop')}>
        <Play size={22} aria-hidden="true" fill="currentColor" /> {next.label}
      </Link>
      <p className="sm-credit">إعداد: إبراهيم سمير الخطيب · إشراف: أ.د. مجدي عقل · التكنولوجيا للصف السادس، ص36–43</p>
    </div>
  );
}
