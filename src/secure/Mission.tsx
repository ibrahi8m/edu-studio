import { useEffect, useRef, useState } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Check, Lock, Play, RotateCcw, ShieldCheck, Star } from 'lucide-react';
import { OBJECTIVES, POST_PASS, POST_TEST, STATIONS, type StationId } from './content';
import { allStationsDone, stationsDone, totalStars, updateMine, useMyRecord, type StudentRecord } from './progress';
import { TeamPhoto } from './art';
import { AgentCard } from './Join';
import * as local from '../auth/local';
import { STATION_COLOR, STATION_ICON, ThingIcon } from './icons';
import { confetti, play, praise, say } from './fx';
import { Speak } from './ui';
import { VOICE_BY_ID } from './voice';

/* ───────── the mission: one ordered path through the lesson ───────── */

export type StepId = 'pre' | 'goals' | 'hook' | StationId | 'map' | 'post' | 'certificate';
export interface Step {
  id: StepId;
  to: string;
  short: string;
  icon: string;
  color: string;
}

export const STEPS: Step[] = [
  { id: 'pre', to: '/learn/pre', short: 'بوابة الحارس', icon: 'shield', color: '#13457a' },
  { id: 'goals', to: '/learn/goals', short: 'أهداف المهمة', icon: 'target', color: '#1e7b4f' },
  { id: 'hook', to: '/learn/hook', short: 'هل يُكسر القفل؟', icon: 'lock', color: '#c8323c' },
  ...STATIONS.map((s) => ({ id: s.id, to: `/learn/station/${s.id}`, short: s.title, icon: STATION_ICON[s.id], color: STATION_COLOR[s.id] }) as Step),
  { id: 'map', to: '/learn/map', short: 'خريطة الدرس', icon: 'map', color: '#0e7c86' },
  { id: 'post', to: '/learn/post', short: 'التحدي النهائي', icon: 'castle', color: '#14213d' },
  { id: 'certificate', to: '/learn/certificate', short: 'الشهادة', icon: 'trophy', color: '#b07d12' },
];

export function stepDone(id: StepId, r: StudentRecord | null): boolean {
  if (!r) return false;
  if (id === 'pre') return !!r.pre;
  if (id === 'goals' || id === 'hook' || id === 'map') return !!r.seen?.[id];
  if (id === 'post') return !!r.post;
  if (id === 'certificate') return !!r.post && (r.post.score ?? 0) >= 0 && !!r.seen?.map;
  return !!r.stations[id]?.done;
}

export function stepOpen(id: StepId, r: StudentRecord | null): boolean {
  if (id === 'pre') return true;
  if (!r?.pre) return false;
  if (id === 'goals' || id === 'hook') return true;
  const si = STATIONS.findIndex((s) => s.id === id);
  if (si >= 0) return si === 0 || !!r.stations[STATIONS[si - 1].id]?.done || !!r.stations[id as StationId]?.done;
  if (id === 'map' || id === 'post') return allStationsDone(r);
  if (id === 'certificate') return !!r.post;
  return false;
}

export function nextStep(r: StudentRecord | null): { to: string; label: string; id: StepId } {
  for (const s of STEPS) {
    if (s.id === 'certificate') break;
    if (!stepDone(s.id, r)) return { to: s.to, label: !r?.pre ? 'ابدأ المهمة' : `تابع: ${s.short}`, id: s.id };
  }
  return { to: '/learn/certificate', label: 'شهادتك', id: 'certificate' };
}

const stepOfPath = (path: string) => STEPS.findIndex((s) => path === s.to || path.startsWith(s.to + '/'));

/** The path across the top of every lesson page. */
export function StepBar() {
  const r = useMyRecord();
  const { pathname } = useLocation();
  const cur = stepOfPath(pathname);
  const ref = useRef<HTMLOListElement>(null);
  useEffect(() => {
    ref.current?.querySelector('.is-now')?.scrollIntoView?.({ inline: 'center', block: 'nearest', behavior: 'smooth' });
  }, [cur]);
  if (cur < 0) return null;
  return (
    <nav className="sm-stepbar" aria-label="مسار المهمة">
      <ol ref={ref}>
        {STEPS.map((s, i) => {
          const done = stepDone(s.id, r);
          const open = stepOpen(s.id, r);
          const cls = `${i === cur ? 'is-now' : ''} ${done ? 'is-done' : ''} ${!open ? 'is-locked' : ''}`;
          const inner = (
            <>
              <span className="n">{done && i !== cur ? <Check size={13} /> : !open ? <Lock size={11} /> : i + 1}</span>
              <span className="t">{s.short}</span>
            </>
          );
          return (
            <li key={s.id} className={cls}>
              {open ? (
                <Link to={s.to} aria-current={i === cur ? 'step' : undefined}>
                  {inner}
                </Link>
              ) : (
                <span aria-disabled="true">{inner}</span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

/** «السابق / التالي» under a lesson page. */
export function PageNav({ ready = true }: { ready?: boolean }) {
  const r = useMyRecord();
  const { pathname } = useLocation();
  const cur = stepOfPath(pathname);
  if (cur < 0) return null;
  const prev = STEPS[cur - 1];
  const next = STEPS[cur + 1];
  const nextOpen = next && ready && stepOpen(next.id, r);
  return (
    <div className="sm-pagenav">
      {prev ? (
        <Link to={prev.to} className="sm-btn-soft" data-testid="page-prev">
          <ArrowRight size={18} aria-hidden="true" /> السابق
        </Link>
      ) : (
        <span />
      )}
      <Link to="/learn" className="sm-link">
        مقر المهمة
      </Link>
      {next &&
        (nextOpen ? (
          <Link to={next.to} className="sm-cta" data-testid="page-next" onClick={() => play('whoosh')}>
            التالي: {next.short} <ArrowLeft size={18} aria-hidden="true" />
          </Link>
        ) : (
          <span className="sm-btn-soft is-off" aria-disabled="true">
            <Lock size={16} aria-hidden="true" /> {next.short}
          </span>
        ))}
    </div>
  );
}

function useSeen(key: 'goals' | 'hook' | 'map', when = true) {
  const r = useMyRecord();
  useEffect(() => {
    if (when && r?.pre && !r.seen?.[key]) updateMine((rec) => (rec.seen = { ...rec.seen, [key]: Date.now() }));
  }, [when, r?.pre]); // eslint-disable-line react-hooks/exhaustive-deps
}

function PageHead({ kicker, title, sub, voice }: { kicker: string; title: string; sub?: string; voice?: string }) {
  const line = voice ? VOICE_BY_ID[voice] : undefined;
  return (
    <header className="sm-pagehead">
      <span className="sm-kicker">{kicker}</span>
      <h1>{title}</h1>
      {sub && <p>{sub}</p>}
      {line && <Speak text={line.text} id={line.id} label="استمع إلى المعلم" />}
    </header>
  );
}

/* ───────── أهداف المهمة ───────── */

const GOAL_ICONS = ['chest', 'gate', 'keys', 'lock', 'gear', 'chat'];

export function GoalsPage() {
  const r = useMyRecord();
  useSeen('goals');
  const [shown, setShown] = useState(0);
  useEffect(() => {
    if (shown >= OBJECTIVES.length) return;
    const t = setTimeout(() => {
      setShown((n) => n + 1);
      play('pop');
    }, shown === 0 ? 500 : 380);
    return () => clearTimeout(t);
  }, [shown]);
  if (!r?.pre) return <Navigate to="/learn/pre" replace />;
  return (
    <div className="sm-lesson" data-testid="page-goals">
      <PageHead kicker="قبل أن نبدأ" title="أهداف المهمة" sub="في نهاية الرحلة ستكون قادرًا على:" voice="goals-intro" />
      <div className="sm-goals">
        <div className="sm-goals-guide">
          <TeamPhoto size={170} />
          <div className="sm-bubble">
            <b>مهمتك</b>
            <span>أن تحمي معلوماتك، وتساعد أصدقاءك على حمايتها.</span>
          </div>
        </div>
        <ol className="sm-goal-list">
          {OBJECTIVES.map((o, i) => (
            <li key={o} className={i < shown ? 'is-in' : ''}>
              <span className="ic">
                <ThingIcon id={GOAL_ICONS[i]} size={34} />
              </span>
              <span className="tx">{o}</span>
              <span className="no">{i + 1}</span>
            </li>
          ))}
        </ol>
      </div>
      <PageNav />
    </div>
  );
}

/* ───────── هل يُكسر القفل؟ (the hook) ───────── */

const ROLL = 'abcdefghijklmnopqrstuvwxyz0123456789!@#$%';
const rand = (n: number) => Array.from({ length: n }, () => ROLL[Math.floor(Math.random() * ROLL.length)]).join('');

export function HookPage() {
  const r = useMyRecord();
  const [phase, setPhase] = useState<'ready' | 'attack' | 'done'>('ready');
  const [weak, setWeak] = useState('······');
  const [strong, setStrong] = useState('··············');
  const [weakBroken, setWeakBroken] = useState(false);
  const [tries, setTries] = useState(0);
  useSeen('hook', phase === 'done');
  useEffect(() => {
    if (phase !== 'attack') return;
    let n = 0;
    const iv = setInterval(() => {
      n++;
      setTries((t) => t + 137);
      if (n < 9) setWeak(String(100000 + Math.floor(Math.random() * 899999)));
      else if (n === 9) {
        setWeak('123456');
        setWeakBroken(true);
        play('wrong');
      }
      setStrong(rand(15));
      if (n % 3 === 0) play('tap');
      if (n >= 34) {
        clearInterval(iv);
        setStrong('Gz#7lemon!Tree9'.replace(/./g, '•'));
        setPhase('done');
        play('win');
        confetti(90);
        say('القفل القوي صمد! في هذه المهمة ستتعلم كيف تصنع قفلًا مثله.', 'hook-done');
      }
    }, 110);
    return () => clearInterval(iv);
  }, [phase]);
  if (!r?.pre) return <Navigate to="/learn/pre" replace />;
  return (
    <div className="sm-lesson" data-testid="page-hook">
      <PageHead kicker="تمهيد" title="هل يُكسر القفل؟" sub="روبوت لصّ يجرّب آلاف كلمات المرور في الثانية. أيّ القفلين سيصمد؟" voice="hook-intro" />
      <div className={`sm-hack phase-${phase}`}>
        <div className="sm-hack-bot" aria-hidden="true">
          <span className="eye" />
          <span className="eye" />
          <span className="beam" />
        </div>
        <div className={`sm-vault weak ${weakBroken ? 'is-broken' : ''}`}>
          <ThingIcon id="lock" size={64} />
          <code dir="ltr">{weak}</code>
          <b>{weakBroken ? 'انكسر في أقل من ثانية!' : 'قفل 1'}</b>
        </div>
        <div className={`sm-vault strong ${phase === 'done' ? 'is-safe' : ''}`}>
          <ThingIcon id={phase === 'done' ? 'shield' : 'lock'} size={64} />
          <code dir="ltr">{strong}</code>
          <b>{phase === 'done' ? 'صمد! يحتاج ملايين السنين' : 'قفل 2'}</b>
        </div>
        <div className="sm-hack-meter" aria-live="polite">
          محاولات اللص: <b>{tries.toLocaleString('en')}</b>
        </div>
      </div>
      {phase === 'ready' && (
        <button type="button" className="sm-cta sm-center" onClick={() => { play('whoosh'); setPhase('attack'); }} data-testid="hook-start">
          <Play size={18} fill="currentColor" aria-hidden="true" /> أطلق الهجوم
        </button>
      )}
      {phase === 'done' && (
        <div className="sm-reveal" data-testid="hook-done">
          <p>
            القفل الأول كان <code dir="ltr">123456</code>، والثاني <code dir="ltr">Gz#7lemon!Tree9</code>. الفرق؟ الطول والخلط بين الحروف والأرقام والرموز.
          </p>
          <button type="button" className="sm-btn-soft" onClick={() => { setPhase('ready'); setWeakBroken(false); setTries(0); setWeak('······'); }}>
            <RotateCcw size={16} aria-hidden="true" /> أعد الهجوم
          </button>
        </div>
      )}
      <PageNav ready={phase === 'done' || !!r.seen?.hook} />
    </div>
  );
}

/* ───────── خريطة الدرس: the infographic ───────── */

export function MapPage() {
  const r = useMyRecord();
  useSeen('map', allStationsDone(r));
  if (!allStationsDone(r)) return <Navigate to="/learn" replace />;
  return (
    <div className="sm-lesson" data-testid="page-map">
      <PageHead kicker="قبل التحدي النهائي" title="خريطة الدرس" sub="كل ما تعلمته في صفحة واحدة." voice="map-intro" />
      <section className="sm-info">
        <div className="sm-info-hero">
          <ShieldCheck size={40} aria-hidden="true" />
          <div>
            <b>أمن المعلومات</b>
            <span>أن تحمي معلوماتك من أن يراها أو يغيّرها من لا يحق له.</span>
          </div>
        </div>
        <div className="sm-info-flow" aria-label="عناصر الدخول">
          {[
            ['1', 'تحديد الهوية', 'من أنت؟ اسم المستخدم', 'id'],
            ['2', 'المصادقة', 'أثبت أنك أنت: كلمة المرور', 'key'],
            ['3', 'نطاق الصلاحيات', 'ماذا يُسمح لك أن تفعل؟', 'gate'],
          ].map(([n, t, d, ic]) => (
            <div key={n} className="sm-info-step">
              <ThingIcon id={ic} size={40} />
              <b>
                {n}. {t}
              </b>
              <span>{d}</span>
            </div>
          ))}
        </div>
        <div className="sm-info-cols">
          <div className="sm-info-card">
            <h3>ثلاثة مفاتيح للتحقق</h3>
            <ul>
              <li>
                <ThingIcon id="brain" size={26} /> شيء أعرفه: كلمة المرور
              </li>
              <li>
                <ThingIcon id="card" size={26} /> شيء أملكه: البطاقة
              </li>
              <li>
                <ThingIcon id="finger" size={26} /> شيء فيّ: البصمة والوجه
              </li>
            </ul>
          </div>
          <div className="sm-info-card">
            <h3>وصفة كلمة المرور القوية</h3>
            <ul>
              <li>✓ 8 أحرف أو أكثر</li>
              <li>✓ حروف كبيرة وصغيرة</li>
              <li>✓ أرقام ورموز</li>
              <li>✓ من جملة تتذكرها</li>
            </ul>
            <code dir="ltr" className="sm-info-code">
              Mbwb@NH@6:30pm
            </code>
          </div>
        </div>
        <ol className="sm-info-ideas">
          {STATIONS.map((s) => (
            <li key={s.id}>
              <span className="ic" style={{ '--c': STATION_COLOR[s.id] } as React.CSSProperties}>
                <ThingIcon id={STATION_ICON[s.id]} size={28} />
              </span>
              <span>
                <b>{s.title}</b>
                {s.idea}
              </span>
            </li>
          ))}
        </ol>
        <p className="sm-info-sign">إعداد: إبراهيم سمير الخطيب · إشراف: أ.د. مجدي عقل · التكنولوجيا للصف السادس، ص36–43</p>
      </section>
      <PageNav />
    </div>
  );
}

/* ───────── حقيبة إنجازاتي ───────── */

export const LEVELS = [
  { min: 0, name: 'حارس مبتدئ' },
  { min: 6, name: 'حارس نشيط' },
  { min: 12, name: 'حارس ماهر' },
  { min: 18, name: 'حارس خبير' },
];
export function levelOf(stars: number) {
  let i = 0;
  LEVELS.forEach((l, k) => stars >= l.min && (i = k));
  const next = LEVELS[i + 1];
  return { i, name: LEVELS[i].name, next, toNext: next ? next.min - stars : 0, pct: next ? ((stars - LEVELS[i].min) / (next.min - LEVELS[i].min)) * 100 : 100 };
}

export function BagPage() {
  const r = useMyRecord();
  const stars = totalStars(r);
  const lv = levelOf(stars);
  const done = STEPS.filter((s) => stepDone(s.id, r)).length;
  const agent = local.myAgent();
  return (
    <div className="sm-lesson" data-testid="page-bag">
      <PageHead kicker="رحلتي" title="حقيبة إنجازاتي" />
      {agent && (
        <div className="sm-bag-card">
          <AgentCard name={agent.displayName} avatar={agent.avatar} color={agent.color} no={agent.no} level={lv.name} teacher={agent.teacherName} />
        </div>
      )}
      <section className="sm-bag-hero">
        <div className="sm-bag-medal" data-level={lv.i}>
          <ThingIcon id="shield" size={70} />
        </div>
        <div className="sm-bag-lv">
          <b data-testid="bag-level">{lv.name}</b>
          <span>
            <Star size={15} aria-hidden="true" /> {stars} نجمة {lv.next ? `· ${lv.toNext} للوصول إلى «${lv.next.name}»` : '· أعلى لقب!'}
          </span>
          <div className="sm-bar">
            <span style={{ width: `${lv.pct}%` }} />
          </div>
        </div>
      </section>
      <div className="sm-bag-stats">
        <div>
          <b>{done}</b>
          <span>من {STEPS.length} خطوات</span>
        </div>
        <div>
          <b>{stationsDone(r)}</b>
          <span>محطات مكتملة</span>
        </div>
        <div>
          <b>{r?.games.weak ?? 0}</b>
          <span>أفضل نتيجة ألعاب</span>
        </div>
        <div>
          <b>{r?.post ? `${r.post.score}/${POST_TEST.length}` : '—'}</b>
          <span>التحدي النهائي</span>
        </div>
      </div>
      <h2 className="sm-section">الأوسمة</h2>
      <ul className="sm-badges">
        {STATIONS.map((s) => {
          const x = r?.stations[s.id];
          return (
            <li key={s.id} className={x?.done ? 'is-won' : ''}>
              <span className="medal" style={{ '--c': STATION_COLOR[s.id] } as React.CSSProperties}>
                {x?.done ? <ThingIcon id={STATION_ICON[s.id]} size={36} /> : <Lock size={20} aria-hidden="true" />}
              </span>
              <b>{s.badge}</b>
              <span className="stars">
                {[0, 1, 2].map((i) => (
                  <span key={i} className={i < (x?.stars ?? 0) ? 'on' : ''}>
                    ★
                  </span>
                ))}
              </span>
            </li>
          );
        })}
        <li className={(r?.post?.score ?? 0) >= POST_PASS ? 'is-won' : ''}>
          <span className="medal" style={{ '--c': '#b07d12' } as React.CSSProperties}>
            {(r?.post?.score ?? 0) >= POST_PASS ? <ThingIcon id="trophy" size={36} /> : <Lock size={20} aria-hidden="true" />}
          </span>
          <b>بطل الأمان</b>
          <span className="stars">التحدي النهائي</span>
        </li>
      </ul>
      <h2 className="sm-section">خريطة رحلتي</h2>
      <ul className="sm-bag-path">
        {STEPS.map((s) => (
          <li key={s.id} className={stepDone(s.id, r) ? 'is-done' : ''}>
            <span>{s.short}</span>
            <i>{stepDone(s.id, r) ? <Check size={14} /> : null}</i>
          </li>
        ))}
      </ul>
      <Link to="/learn" className="sm-btn-soft sm-center">
        <ArrowRight size={16} aria-hidden="true" /> مقر المهمة
      </Link>
    </div>
  );
}

/** A small banner announcing a new title, used after stars change. */
export function useLevelUp(stars: number) {
  const prev = useRef(stars);
  useEffect(() => {
    if (levelOf(stars).i > levelOf(prev.current).i) {
      praise(true, `لقب جديد: ${levelOf(stars).name}!`);
      confetti(120);
    }
    prev.current = stars;
  }, [stars]);
}

