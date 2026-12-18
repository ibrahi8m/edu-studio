import { Link, Outlet, useNavigate } from 'react-router-dom';
import { Briefcase, Check, LayoutDashboard, Lock, LogOut, Music, Play, Settings2, Sparkles, Star, Volume2, VolumeX } from 'lucide-react';
import { signOut, useAuth } from '../auth/session';
import { useSettings } from '../app/SettingsContext';
import { useAudio } from '../audio/AudioControl';
import { play as playMusic, stop as stopMusic } from '../audio/engine';
import { BrandMark } from '../components/Brand';
import { POST_PASS, STATIONS } from './content';
import { journeyPercent, points, stationsDone, totalStars, useMyRecord } from './progress';
import { AgentAvatar, TeamPhoto, Tatreez } from './art';
import * as local from '../auth/local';
import { ThingIcon } from './icons';
import { play, setSound, useSoundOn } from './fx';
import { SettingsPanel } from './SettingsPanel';
import { usePrefs } from './prefs';
import { useState } from 'react';
import { PageFx } from './PageFx';
import { STEPS, StepBar, levelOf, nextStep, stepDone, stepOpen, useLevelUp } from './Mission';

/* ───────── frame: top bar, mission path, page turns ───────── */

export function SecureLayout() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const r = useMyRecord();
  const sound = useSoundOn();
  const { settings } = useSettings();
  const prefs = usePrefs();
  const [panel, setPanel] = useState(false);
  const music = useAudio();
  const student = user?.role === 'student';
  const stars = totalStars(r);
  useLevelUp(stars);
  const musicOn = music.transport === 'playing';
  const calm = settings.motion === 'reduce';
  const agent = student ? local.myAgent() : null;
  return (
    <div className={`sm-world ${calm ? 'is-calm' : ''}`} data-page={prefs.page} data-font={prefs.font} data-testid="student-shell">
      {panel && <SettingsPanel onClose={() => setPanel(false)} />}
      <header className="sm-hud">
        <Link to="/learn" className="sm-hud-brand" aria-label="مقر المهمة" data-testid="student-home-link">
          <BrandMark size={32} />
          <span className="sm-hud-name" dir="ltr">
            SECURE <b>ME</b>
          </span>
        </Link>
        {!student && (
          <span className="sm-pill sm-preview" data-testid="portal-badge">
            معاينة المعلم
          </span>
        )}
        <span className="sm-hud-end">
          <Link to="/learn/bag" className="sm-pill sm-points" title="حقيبة إنجازاتي" data-testid="hud-points">
            <Star size={15} aria-hidden="true" fill="currentColor" /> {points(r)}
          </Link>
          <Link to="/learn/bag" className="sm-round sm-hide-sm" aria-label="حقيبة إنجازاتي" data-testid="hud-bag">
            <Briefcase size={17} />
          </Link>
          <button
            type="button"
            className="sm-round"
            onClick={() => (musicOn ? stopMusic() : playMusic('tech', settings.musicVolume || 0.35))}
            aria-label={musicOn ? 'إيقاف الموسيقى' : 'تشغيل الموسيقى'}
            aria-pressed={musicOn}
            data-testid="music-toggle"
          >
            <Music size={17} />
          </button>
          <button type="button" className="sm-round" onClick={() => setSound(!sound)} aria-label={sound ? 'إيقاف المؤثرات' : 'تشغيل المؤثرات'} aria-pressed={sound} data-testid="sound-toggle">
            {sound ? <Volume2 size={17} /> : <VolumeX size={17} />}
          </button>
          <button type="button" className="sm-round" onClick={() => setPanel(true)} aria-label="الإعدادات" data-testid="settings-open">
            <Settings2 size={17} />
          </button>
          {user && user.role !== 'student' && (
            <Link to="/" className="sm-hud-teacher" data-testid="hud-teacher" title="أنت تعاين رحلة الطالب">
              <LayoutDashboard size={17} aria-hidden="true" /> لوحة المعلم
            </Link>
          )}
          {user && (
            <span className="sm-pill sm-name" data-testid="student-chip">
              {agent && <AgentAvatar id={agent.avatar} color={agent.color} size={24} />}
              {user.learnerName || user.displayName}
            </span>
          )}
          {student ? (
            <button
              type="button"
              className="sm-round"
              onClick={async () => {
                stopMusic();
                await signOut();
                navigate('/start', { replace: true });
              }}
              aria-label="خروج"
              data-testid="logout"
            >
              <LogOut size={17} />
            </button>
          ) : (
            <Link to="/" className="sm-round" aria-label="لوحة الصف" data-testid="exit-student">
              <LogOut size={17} />
            </Link>
          )}
        </span>
      </header>
      <Tatreez />
      <StepBar />
      <main className="sm-stage" id="main" tabIndex={-1}>
        <PageFx curtain={(p) => STEPS.some((s) => p === s.to) || p === '/learn'}>
          <Outlet />
        </PageFx>
      </main>
    </div>
  );
}

/* ───────── مقر المهمة (the hub) ───────── */

export function JourneyHome() {
  const r = useMyRecord();
  const { user } = useAuth();
  const next = nextStep(r);
  const name = (user?.learnerName || user?.displayName || '').split(' ')[0];
  const pct = journeyPercent(r);
  const stars = totalStars(r);
  const lv = levelOf(stars);
  const passed = (r?.post?.score ?? 0) >= POST_PASS;
  const me = user?.role === 'student' ? local.myAgent() : null;
  return (
    <div className="sm-home" data-testid="page-journey">
      <section className="sm-hq">
        <div className="sm-hq-grid" aria-hidden="true" />
        <div className="sm-hq-text">
          <span className="sm-hq-tag">مقر المهمة · التكنولوجيا للصف السادس</span>
          {me && (
            <span className="sm-hq-agent">
              <AgentAvatar id={me.avatar} color={me.color} size={40} /> بطاقة حارس <b dir="ltr">#{String(me.no).padStart(4, '0')}</b>
              {me.teacherName && <span data-testid="hq-teacher">· صفّ أ. {me.teacherName}</span>}
            </span>
          )}
          <h1>
            أهلًا {name}،
            <br />
            <em>{!r?.pre ? 'مهمتك أن تصبح حارس معلومات' : r.post ? (passed ? 'أنت حارس معلومات!' : 'خلصت المهمة، حسّن نتيجتك') : 'المهمة بانتظارك'}</em>
          </h1>
          <div className="sm-hq-level">
            <span className="sm-hq-badge">
              <ThingIcon id="shield" size={22} /> {lv.name}
            </span>
            <span>
              <Star size={14} aria-hidden="true" /> {stars} نجمة
            </span>
            <span>
              <Check size={14} aria-hidden="true" /> {stationsDone(r)}/{STATIONS.length} محطات
            </span>
          </div>
          <div className="sm-meter" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct} aria-label="تقدّمك" data-testid="journey-progress">
            <span style={{ width: `${pct}%` }} />
          </div>
          <Link to={next.to} className="sm-hq-cta" data-testid="journey-next" onClick={() => play('whoosh')}>
            <Play size={20} aria-hidden="true" fill="currentColor" /> {next.label}
          </Link>
        </div>
        <div className="sm-hq-art">
          <div className="sm-orbit" aria-hidden="true">
            <span>
              <ThingIcon id="lock" size={34} />
            </span>
            <span>
              <ThingIcon id="key" size={34} />
            </span>
            <span>
              <ThingIcon id="finger" size={34} />
            </span>
          </div>
          <TeamPhoto size={230} />
        </div>
      </section>

      <h2 className="sm-section">مسار المهمة</h2>
      <ol className="sm-path" data-testid="journey-map">
        {STEPS.map((s, i) => {
          const done = stepDone(s.id, r);
          const open = stepOpen(s.id, r);
          const cur = next.id === s.id;
          const isStation = STATIONS.some((x) => x.id === s.id);
          const st = isStation ? (r?.stations[s.id as keyof typeof r.stations]?.stars ?? 0) : 0;
          const testId = s.id === 'pre' ? 'step-pre' : s.id === 'post' ? 'step-post' : isStation ? `station-card-${s.id}` : `step-${s.id}`;
          const inner = (
            <>
              <span className="sm-path-node" style={{ '--c': s.color } as React.CSSProperties}>
                <ThingIcon id={s.icon} size={34} />
                {done && (
                  <i className="ok">
                    <Check size={12} />
                  </i>
                )}
                {!open && (
                  <i className="lk">
                    <Lock size={11} />
                  </i>
                )}
              </span>
              <span className="sm-path-text">
                <small>{i + 1}</small>
                <b>{s.short}</b>
                {isStation && (
                  <span className="sm-card-stars" aria-label={`${st} من 3 نجوم`}>
                    {[0, 1, 2].map((k) => (
                      <span key={k} className={k < st ? 'on' : ''} aria-hidden="true">
                        ★
                      </span>
                    ))}
                  </span>
                )}
              </span>
              {cur && <span className="sm-card-now">الآن</span>}
            </>
          );
          return (
            <li key={s.id} style={{ animationDelay: `${i * 40}ms` }}>
              {open ? (
                <Link to={s.to} className={`sm-path-item ${done ? 'is-done' : ''} ${cur ? 'is-current' : ''}`} data-testid={testId} onClick={() => play('pop')}>
                  {inner}
                </Link>
              ) : (
                <div className="sm-path-item is-locked" aria-disabled="true" data-testid={testId}>
                  {inner}
                </div>
              )}
            </li>
          );
        })}
      </ol>

      <h2 className="sm-section">المزيد</h2>
      <div className="sm-more">
        {r?.pre ? (
          <Link to="/learn/games" className="sm-more-card c-games" data-testid="step-games">
            <ThingIcon id="game" size={46} />
            <b>عالم الألعاب</b>
            <span>تحديات سريعة واجمع نقاط</span>
          </Link>
        ) : (
          <div className="sm-more-card c-games is-locked" aria-disabled="true" data-testid="step-games">
            <ThingIcon id="game" size={46} />
            <b>عالم الألعاب</b>
            <span>يفتح بعد بوابة الحارس</span>
          </div>
        )}
        <Link to="/learn/bag" className="sm-more-card c-bag" data-testid="step-bag">
          <ThingIcon id="trophy" size={46} />
          <b>حقيبة إنجازاتي</b>
          <span>{lv.name} · أوسمتك ونجومك</span>
        </Link>
        {r?.post ? (
          <Link to="/learn/creator" className="sm-more-card c-creator" data-testid="step-creator">
            <Sparkles size={40} aria-hidden="true" />
            <b>ركن المبدع</b>
            <span>اصنع ملصق توعية بالذكاء الاصطناعي</span>
          </Link>
        ) : (
          <div className="sm-more-card c-creator is-locked" aria-disabled="true" data-testid="step-creator">
            <Sparkles size={40} aria-hidden="true" />
            <b>ركن المبدع</b>
            <span>يفتح بعد التحدي النهائي</span>
          </div>
        )}
      </div>
      <p className="sm-credit">إعداد: إبراهيم سمير الخطيب · إشراف: أ.د. مجدي عقل · الكتاب ص36–43</p>
    </div>
  );
}
