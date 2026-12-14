import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { Award, Gamepad2, Lock, LogOut, Map, Palette, ShieldCheck, Sparkles, Target, UserRound, WifiOff } from 'lucide-react';
import { signOut, useAuth } from '../auth/session';
import { ThemeButton } from '../app/ThemeButton';
import { useOnline } from '../app/runtime';
import { BrandMark } from '../components/Brand';
import { OBJECTIVES, POST_PASS, POST_TEST, PRE_TEST, SKILL_LABEL, STATIONS, pathFor, skillScores, type Path, type Station } from './content';
import { allStationsDone, journeyPercent, stationsDone, useMyRecord, type StudentRecord } from './progress';
import { Guard, StationArt } from './art';
import { FontToggle, Stars } from './ui';
import { TAGLINE } from './brand';

/* ───────── frame ───────── */

export function SecureLayout() {
  const { user } = useAuth();
  const online = useOnline();
  const navigate = useNavigate();
  const student = user?.role === 'student';
  return (
    <div className="sm-shell" data-testid="student-shell">
      <header className="sm-bar">
        <Link to="/learn" className="sm-bar-brand" aria-label="خريطة الرحلة" data-testid="student-home-link">
          <BrandMark size={30} />
          <span className="sm-bar-name" dir="ltr">
            SECURE ME
          </span>
        </Link>
        {!student && (
          <span className="portal-badge" data-testid="portal-badge">
            معاينة المعلم
          </span>
        )}
        <span className="sm-bar-end">
          {!online && (
            <span className="sync-chip is-offline" title="دون اتصال: كل شيء يعمل ويُحفظ على هذا الجهاز" data-testid="offline-chip">
              <WifiOff size={15} aria-hidden="true" />
            </span>
          )}
          <FontToggle />
          <ThemeButton />
          {user && (
            <span className="student-chip" data-testid="student-chip">
              <UserRound size={15} aria-hidden="true" /> {user.learnerName || user.displayName}
            </span>
          )}
          {student ? (
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={async () => {
                await signOut();
                navigate('/student-login', { replace: true });
              }}
              data-testid="logout"
            >
              <LogOut size={16} aria-hidden="true" /> <span className="sm-hide-xs">خروج</span>
            </button>
          ) : (
            <Link to="/" className="btn btn-ghost btn-sm" data-testid="exit-student">
              <LogOut size={16} aria-hidden="true" /> <span className="sm-hide-xs">لوحة الصف</span>
            </Link>
          )}
        </span>
      </header>
      <main className="sm-main" id="main" tabIndex={-1}>
        <Outlet />
      </main>
      <footer className="sm-footer">
        <span>إعداد: إبراهيم سمير الخطيب · إشراف: أ.د. مجدي عقل</span>
        <span>المحتوى: التكنولوجيا للصف السادس، الدرس «أمن وحماية المعلومات»، ص36–43</span>
      </footer>
    </div>
  );
}

/* ───────── journey map ───────── */

export function prePaths(r: StudentRecord | null): Record<string, Path> | null {
  if (!r?.pre) return null;
  const sc = skillScores(PRE_TEST, r.pre.answers);
  return Object.fromEntries(Object.entries(sc).map(([k, v]) => [k, pathFor(v.right, v.total)]));
}

const PATH_LABEL: Record<Path, string> = { support: 'مسار دعم', normal: 'مسار عادي', enrich: 'مسار إثراء' };

export function nextStep(r: StudentRecord | null): { to: string; label: string } {
  if (!r?.pre) return { to: '/learn/pre', label: 'ابدأ بوابة الحارس' };
  const st = STATIONS.find((s) => !r.stations[s.id]?.done);
  if (st) return { to: `/learn/station/${st.id}`, label: `تابع: المحطة ${st.n} «${st.title}»` };
  if (!r.post) return { to: '/learn/post', label: 'ادخل اختبار «احمِ نفسك»' };
  return { to: '/learn/certificate', label: 'شاهد شهادتك' };
}

export function JourneyHome() {
  const r = useMyRecord();
  const { user } = useAuth();
  const pct = journeyPercent(r);
  const next = nextStep(r);
  const paths = prePaths(r);
  const postPassed = !!r?.post && r.post.score >= POST_PASS;
  const name = user?.learnerName || user?.displayName || '';
  return (
    <div className="sm-page" data-testid="page-journey">
      <section className="sm-hero card">
        <Guard size={132} mood={pct === 100 ? 'cheer' : 'wave'} className="sm-hero-guard" />
        <div className="sm-hero-text">
          <p className="sm-kicker">{TAGLINE}</p>
          <h1>أهلًا {name}! أنا «حارس»، رفيقك في الرحلة.</h1>
          <p className="muted">سنتعلم معًا كيف نحمي معلوماتنا وحساباتنا. كل محطة فيها شرح قصير ونشاط وسؤالان.</p>
          <div className="sm-progress" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="تقدّمك في الرحلة" data-testid="journey-progress">
            <span style={{ width: `${pct}%` }} />
          </div>
          <p className="sm-small">
            تقدّمك: <b>{pct}%</b> · المحطات: {stationsDone(r)} من {STATIONS.length}
          </p>
          <Link to={next.to} className="btn btn-primary btn-lg" data-testid="journey-next">
            <Sparkles size={18} aria-hidden="true" /> {next.label}
          </Link>
        </div>
      </section>

      <details className="card sm-objectives" data-testid="objectives">
        <summary>
          <Target size={18} aria-hidden="true" /> ماذا سأتعلم؟
        </summary>
        <ol>
          {OBJECTIVES.map((o) => (
            <li key={o}>{o}</li>
          ))}
        </ol>
      </details>

      <h2 className="sm-h2">
        <Map size={20} aria-hidden="true" /> خريطة الرحلة
      </h2>
      <ol className="sm-map">
        <li>
          <StepCard to="/learn/pre" n="0" title="بوابة الحارس" sub="تشخيص قبلي: 8 أسئلة لتعرف من أين تبدأ" done={!!r?.pre} testId="step-pre" icon={<ShieldCheck size={26} aria-hidden="true" />} />
        </li>
        {STATIONS.map((s) => (
          <li key={s.id}>
            <StationCard s={s} r={r} locked={!r?.pre} path={paths?.[s.skill]} />
          </li>
        ))}
        <li>
          <StepCard to="/learn/games" n="★" title="ساحة الألعاب" sub="لعبتان: اصطد كلمة السر الضعيفة، وأعرفه أم أملكه أم فيّ؟" locked={!r?.pre} done={r?.games.weak != null && r?.games.factors != null} testId="step-games" icon={<Gamepad2 size={26} aria-hidden="true" />} />
        </li>
        <li>
          <StepCard to="/learn/post" n="8" title="اختبار «احمِ نفسك»" sub={`تقويم بعدي: ${POST_TEST.length} أسئلة. الإتقان ${POST_PASS} من ${POST_TEST.length}`} locked={!allStationsDone(r)} lockedText="أكمل المحطات السبع أولًا" done={!!r?.post} testId="step-post" icon={<Award size={26} aria-hidden="true" />} />
        </li>
        <li>
          <StepCard to="/learn/certificate" n="🏅" title={postPassed ? 'شهادة الإتقان' : 'الشهادة'} sub="اطبعها، وأرِ معلمك رمز نتائجك" locked={!r?.post} lockedText="بعد الاختبار البعدي" done={postPassed} testId="step-certificate" icon={<Award size={26} aria-hidden="true" />} />
        </li>
        <li>
          <StepCard to="/learn/creator" n="✎" title="ركن المبدع" sub="اكتب نصيحة أمان، واصنع منها برومبت لملصق توعوي" locked={!r?.post} lockedText="بعد الاختبار البعدي" done={!!r?.tips.length} testId="step-creator" icon={<Palette size={26} aria-hidden="true" />} />
        </li>
      </ol>

      {paths && (
        <section className="card sm-paths" data-testid="paths">
          <h2 className="sm-h3">مسارك حسب التشخيص</h2>
          <ul>
            {Object.entries(paths).map(([skill, p]) => (
              <li key={skill}>
                <span>{SKILL_LABEL[skill as keyof typeof SKILL_LABEL]}</span>
                <span className={`sm-path is-${p}`}>{PATH_LABEL[p]}</span>
              </li>
            ))}
          </ul>
          <p className="muted sm-small">مسار الدعم يضيف مثالًا وتلميحات، ومسار الإثراء يضيف تحديًا.</p>
        </section>
      )}
    </div>
  );
}

function StepCard({ to, n, title, sub, done, locked, lockedText = 'ابدأ ببوابة الحارس أولًا', icon, testId }: { to: string; n: string; title: string; sub: string; done?: boolean; locked?: boolean; lockedText?: string; icon: React.ReactNode; testId: string }) {
  const inner = (
    <>
      <span className={`sm-step-n ${done ? 'is-done' : ''}`}>{done ? '✓' : n}</span>
      <span className="sm-step-icon">{icon}</span>
      <span className="sm-step-text">
        <b>{title}</b>
        <span>{locked ? lockedText : sub}</span>
      </span>
      {locked && <Lock size={18} aria-hidden="true" className="sm-lock" />}
    </>
  );
  return locked ? (
    <div className="sm-step is-locked" aria-disabled="true" data-testid={testId}>
      {inner}
    </div>
  ) : (
    <NavLink to={to} className={`sm-step ${done ? 'is-done' : ''}`} data-testid={testId}>
      {inner}
    </NavLink>
  );
}

function StationCard({ s, r, locked, path }: { s: Station; r: StudentRecord | null; locked: boolean; path?: Path }) {
  const res = r?.stations[s.id];
  const body = (
    <>
      <span className="sm-station-art">
        <StationArt id={s.id} />
        <span className={`sm-step-n ${res?.done ? 'is-done' : ''}`}>{res?.done ? '✓' : s.n}</span>
      </span>
      <span className="sm-station-text">
        <b>{s.title}</b>
        <span>{locked ? 'ابدأ ببوابة الحارس أولًا' : s.goal}</span>
        <span className="sm-station-meta">
          <span className="sm-page-chip">{s.page}</span>
          {path && <span className={`sm-path is-${path}`}>{PATH_LABEL[path]}</span>}
          {res?.done && <Stars n={res.correct} />}
        </span>
      </span>
      {locked && <Lock size={18} aria-hidden="true" className="sm-lock" />}
    </>
  );
  return locked ? (
    <div className="sm-station is-locked" aria-disabled="true" data-testid={`station-card-${s.id}`}>
      {body}
    </div>
  ) : (
    <Link to={`/learn/station/${s.id}`} className={`sm-station ${res?.done ? 'is-done' : ''}`} data-testid={`station-card-${s.id}`}>
      {body}
    </Link>
  );
}
