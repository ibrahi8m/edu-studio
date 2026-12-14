import { Link, Outlet, useNavigate } from 'react-router-dom';
import { Check, ChevronLeft, Lock, LogOut, Play, Star, Volume2, VolumeX } from 'lucide-react';
import { signOut, useAuth } from '../auth/session';
import { BrandMark } from '../components/Brand';
import { POST_PASS, STATIONS, type StationId } from './content';
import { allStationsDone, journeyPercent, points, stationsDone, totalStars, useMyRecord, type StudentRecord } from './progress';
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
          <BrandMark size={32} />
          <span className="sm-hud-name" dir="ltr">
            SECURE <b>ME</b>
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

/* ───────── home: today's lesson and the stations ───────── */

type NodeKind = 'pre' | StationId | 'games' | 'post' | 'creator';

export function nextStep(r: StudentRecord | null): { to: string; label: string; node: NodeKind } {
  if (!r?.pre) return { to: '/learn/pre', label: 'ابدأ المغامرة', node: 'pre' };
  const st = STATIONS.find((s) => !r.stations[s.id]?.done);
  if (st) return { to: `/learn/station/${st.id}`, label: `تابع: ${st.title}`, node: st.id };
  if (!r.post) return { to: '/learn/post', label: 'التحدي النهائي', node: 'post' };
  return { to: '/learn/certificate', label: 'شهادتك', node: 'post' };
}

function stationState(id: StationId, r: StudentRecord | null) {
  const idx = STATIONS.findIndex((s) => s.id === id);
  const prevDone = idx === 0 ? !!r?.pre : !!r?.stations[STATIONS[idx - 1].id]?.done;
  const done = !!r?.stations[id]?.done;
  return { done, locked: !done && !prevDone, stars: r?.stations[id]?.stars ?? 0 };
}

export function JourneyHome() {
  const r = useMyRecord();
  const { user } = useAuth();
  const next = nextStep(r);
  const name = (user?.learnerName || user?.displayName || '').split(' ')[0];
  const pct = journeyPercent(r);
  const passed = (r?.post?.score ?? 0) >= POST_PASS;
  const all = allStationsDone(r);
  return (
    <div className="sm-home" data-testid="page-journey">
      <header className="sm-hello">
        <div>
          <p className="sm-eyebrow">أهلًا {name}</p>
          <h1>{!r?.pre ? 'جاهز تحمي معلوماتك؟' : r.post ? (passed ? 'أنت حارس معلومات!' : 'خلصت الرحلة') : 'كمّل من وين وقفت'}</h1>
        </div>
        <Guard size={72} mood={r?.post ? 'cheer' : 'wave'} className="sm-bob" />
      </header>

      <section className="sm-today" data-testid="journey-map">
        <div className="sm-today-text">
          <span className="sm-today-tag">درس اليوم · التكنولوجيا للصف السادس</span>
          <h2>أمن وحماية المعلومات</h2>
          <div className="sm-today-meta">
            <span>
              <Check size={15} aria-hidden="true" /> {stationsDone(r)} من {STATIONS.length} محطات
            </span>
            <span>
              <Star size={15} aria-hidden="true" /> {totalStars(r)} نجمة
            </span>
          </div>
          <div className="sm-meter" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct} aria-label="تقدّمك" data-testid="journey-progress">
            <span style={{ width: `${pct}%` }} />
          </div>
        </div>
        <Link to={next.to} className="sm-today-cta" data-testid="journey-next" onClick={() => play('pop')}>
          <Play size={18} aria-hidden="true" fill="currentColor" /> {next.label}
        </Link>
      </section>

      <Link to={r?.pre ? '/learn/pre' : '/learn/pre'} className={`sm-row ${r?.pre ? 'is-done' : 'is-next'}`} data-testid="step-pre">
        <span className="sm-row-icon" style={{ '--c': '#534AB7' } as React.CSSProperties}>
          <ThingIcon id="shield" size={30} />
        </span>
        <span className="sm-row-text">
          <b>بوابة الحارس</b>
          <small>سؤالان للبداية</small>
        </span>
        {r?.pre ? <span className="sm-done-dot"><Check size={14} /></span> : <ChevronLeft size={20} aria-hidden="true" />}
      </Link>

      <h2 className="sm-section">المحطات</h2>
      <div className="sm-grid">
        {STATIONS.map((st) => {
          const s = stationState(st.id, r);
          const cur = next.node === st.id;
          const inner = (
            <>
              <span className="sm-card-top">
                <span className="sm-card-icon" style={{ '--c': STATION_COLOR[st.id] } as React.CSSProperties}>
                  <ThingIcon id={STATION_ICON[st.id]} size={34} />
                </span>
                {s.locked ? <Lock size={16} className="sm-card-lock" aria-hidden="true" /> : s.done ? <span className="sm-done-dot"><Check size={14} /></span> : null}
              </span>
              <span className="sm-card-n">المحطة {st.n}</span>
              <b className="sm-card-title">{st.title}</b>
              <span className="sm-card-stars" aria-label={`${s.stars} من 3 نجوم`}>
                {[0, 1, 2].map((i) => (
                  <span key={i} className={i < s.stars ? 'on' : ''} aria-hidden="true">
                    ★
                  </span>
                ))}
              </span>
              {cur && <span className="sm-card-now">التالي</span>}
            </>
          );
          return s.locked ? (
            <div key={st.id} className="sm-card is-locked" aria-disabled="true" data-testid={`station-card-${st.id}`}>
              {inner}
            </div>
          ) : (
            <Link key={st.id} to={`/learn/station/${st.id}`} className={`sm-card ${s.done ? 'is-done' : ''} ${cur ? 'is-current' : ''}`} data-testid={`station-card-${st.id}`} onClick={() => play('pop')}>
              {inner}
            </Link>
          );
        })}
      </div>

      <h2 className="sm-section">بعد المحطات</h2>
      <div className="sm-rows">
        {([
          { id: 'post', icon: 'castle', title: 'التحدي النهائي', sub: '5 أسئلة وشهادة', to: r?.post ? '/learn/certificate' : '/learn/post', locked: !all, done: !!r?.post, test: 'step-post', c: '#3C3489' },
          { id: 'games', icon: 'game', title: 'ساحة الألعاب', sub: 'العب واجمع نقاط', to: '/learn/games', locked: !r?.pre, done: r?.games.weak != null, test: 'step-games', c: '#D85A30' },
          { id: 'creator', icon: 'trophy', title: 'ركن المبدع', sub: 'اصنع ملصق توعية', to: '/learn/creator', locked: !r?.post, done: !!r?.tips.length, test: 'step-creator', c: '#BA7517' },
        ] as const).map((x) => {
          const inner = (
            <>
              <span className="sm-row-icon" style={{ '--c': x.c } as React.CSSProperties}>
                <ThingIcon id={x.icon} size={30} />
              </span>
              <span className="sm-row-text">
                <b>{x.title}</b>
                <small>{x.sub}</small>
              </span>
              {x.locked ? <Lock size={16} aria-hidden="true" /> : x.done ? <span className="sm-done-dot"><Check size={14} /></span> : <ChevronLeft size={20} aria-hidden="true" />}
            </>
          );
          return x.locked ? (
            <div key={x.id} className="sm-row is-locked" aria-disabled="true" data-testid={x.test}>
              {inner}
            </div>
          ) : (
            <Link key={x.id} to={x.to} className={`sm-row ${x.done ? 'is-done' : ''}`} data-testid={x.test}>
              {inner}
            </Link>
          );
        })}
      </div>
      <p className="sm-credit">إعداد: إبراهيم سمير الخطيب · إشراف: أ.د. مجدي عقل · الكتاب ص36–43</p>
    </div>
  );
}
