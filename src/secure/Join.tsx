import { useEffect, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Play, UserRoundPlus } from 'lucide-react';
import { claimAsStudent, continueAsAgent, joinAsAgent, useAuth } from '../auth/session';
import { homeFor } from '../auth/types';
import * as local from '../auth/local';
import { AGENT_COLORS, AVATARS, AgentAvatar, Tatreez } from './art';
import { confetti, play, say } from './fx';

/** The guardian card: name, character, number, level. */
export function AgentCard({ name, avatar, color, no, level = 'حارس مبتدئ', teacher, printing = false }: { name: string; avatar: string; color: string; no: number | string; level?: string; teacher?: string; printing?: boolean }) {
  const date = new Date().toLocaleDateString('ar-PS-u-nu-latn', { year: 'numeric', month: 'long', day: 'numeric' });
  return (
    <div className={`sm-agent-card ${printing ? 'is-printing' : ''}`} style={{ '--c': color } as React.CSSProperties} data-testid="agent-card">
      <div className="top">
        <span className="org" dir="ltr">
          SECURE <b>ME</b>
        </span>
        <span className="kind">بطاقة حارس معلومات</span>
      </div>
      <div className="mid">
        <div className="photo">
          <AgentAvatar id={avatar} color={color} size={96} />
        </div>
        <dl>
          <div>
            <dt>الاسم</dt>
            <dd className="name">{name || '—'}</dd>
          </div>
          <div>
            <dt>الرقم</dt>
            <dd dir="ltr">#{String(no).padStart(4, '0')}</dd>
          </div>
          <div>
            <dt>اللقب</dt>
            <dd>{level}</dd>
          </div>
          {teacher && (
            <div>
              <dt>المعلم</dt>
              <dd data-testid="card-teacher">{teacher}</dd>
            </div>
          )}
        </dl>
      </div>
      <div className="bottom">
        <span className="bars" aria-hidden="true">
          {Array.from({ length: 26 }, (_, i) => (
            <i key={i} style={{ width: (i * 7) % 3 === 0 ? 3 : 1.5 }} />
          ))}
        </span>
        <span className="date">{date}</span>
      </div>
      <Tatreez className="band" />
      {printing && <span className="stamp">مُعتمد</span>}
    </div>
  );
}

type Step = 'name' | 'pick' | 'avatar' | 'print';

export function JoinPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [agents] = useState(() => local.listAgents());
  const [step, setStep] = useState<Step>('name');
  const [name, setName] = useState('');
  const [avatar, setAvatar] = useState<string>('fox');
  const [color, setColor] = useState(AGENT_COLORS[0]);
  const [no, setNo] = useState<number | string>('····');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [printed, setPrinted] = useState(false);
  const [matches, setMatches] = useState<local.NameMatch[]>([]);
  const [claim, setClaim] = useState<local.NameMatch | null>(null);
  const [teachers] = useState(() => local.listTeachers());
  const [teacherId, setTeacherId] = useState<string>('');
  const teacherName = claim?.teacherName ?? teachers.find((t) => t.id === teacherId)?.displayName;

  useEffect(() => {
    if (step !== 'print') return;
    const t1 = setTimeout(() => play('whoosh'), 150);
    const t2 = setTimeout(() => {
      play('unlock');
      setPrinted(true);
      confetti(150);
      say(`أهلًا يا ${name}! أنت الآن حارس معلومات. هيا نبدأ المهمة.`);
    }, 1900);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [step]); // eslint-disable-line react-hooks/exhaustive-deps

  if (user && step !== 'print') return <Navigate to={homeFor(user.role)} replace />;

  const toAvatar = () => {
    const n = name.trim();
    if (n.length < 2) {
      setError('اكتب اسمك (حرفان على الأقل).');
      play('wrong');
      return;
    }
    const found = local.findStudents(n);
    const open = found.filter((m) => !m.claimed);
    setError('');
    if (open.length === 1) {
      setClaim(open[0]);
      setName(open[0].displayName);
      play('unlock');
      setStep('avatar');
      return;
    }
    if (open.length > 1) {
      setMatches(open);
      play('pop');
      setStep('pick');
      return;
    }
    if (found.length) {
      setError('هذا الاسم له بطاقة على هذا الجهاز. اضغط عليه من «أبطال هذا الجهاز»، أو أضف اسم عائلتك.');
      play('wrong');
      return;
    }
    setClaim(null);
    play('pop');
    setStep('avatar');
  };
  const print = async () => {
    setBusy(true);
    setStep('print');
    try {
      const r = claim ? claimAsStudent(claim.id, avatar, color) : await joinAsAgent(name, avatar, color, teacherId || undefined);
      setNo(r.agent.no);
    } catch (e) {
      setStep('avatar');
      setError(e instanceof Error ? e.message : 'تعذّر إنشاء البطاقة.');
      play('wrong');
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="sm-join" data-testid="page-join">
      <Tatreez className="top" />
      <div className="sm-cover-sky" aria-hidden="true">
        <span className="glow g1" />
        <span className="glow g2" />
        <span className="grid" />
      </div>
      <header className="sm-join-bar">
        <Link to="/welcome" className="sm-bt-ghost">
          <ArrowRight size={18} aria-hidden="true" /> الغلاف
        </Link>
        <ol className="sm-join-steps" aria-label="الخطوات">
          {['اسمك', 'شخصيتك', 'بطاقتك'].map((t, i) => (
            <li key={t} className={i <= ['name', 'avatar', 'print'].indexOf(step === 'pick' ? 'name' : step) ? 'on' : ''}>
              <span>{i + 1}</span> {t}
            </li>
          ))}
        </ol>
      </header>

      <section className="sm-join-main">
        <div className="sm-join-panel" key={step}>
          {step === 'name' && (
            <>
              <h1>اكتب اسمك يا بطل</h1>
              <p className="sub">سنصنع لك بطاقة حارس معلومات خاصة بك.</p>
              <input
                className="sm-join-input"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  setError('');
                }}
                onKeyDown={(e) => e.key === 'Enter' && toAvatar()}
                placeholder="مثلًا: سارة أحمد"
                maxLength={40}
                autoFocus
                aria-label="اسمك"
                data-testid="join-name"
              />
              {error && (
                <p className="sm-join-error" role="alert" data-testid="join-error">
                  {error}
                </p>
              )}
              <button type="button" className="sm-cover-go" onClick={toAvatar} data-testid="join-next">
                التالي <ArrowLeft size={20} aria-hidden="true" />
              </button>
              {agents.length > 0 && (
                <div className="sm-join-back">
                  <h2>أبطال هذا الجهاز</h2>
                  <div className="list">
                    {agents.map((a) => (
                      <button
                        key={a.id}
                        type="button"
                        className="sm-join-agent"
                        onClick={() => {
                          play('unlock');
                          continueAsAgent(a.id);
                          navigate('/learn', { replace: true });
                        }}
                        data-testid="join-agent"
                      >
                        <AgentAvatar id={a.avatar} color={a.color} size={44} />
                        <span>
                          <b>{a.displayName}</b>
                          <small>
                            <span dir="ltr">#{String(a.no).padStart(4, '0')}</span>
                            {a.teacherName ? ` · أ. ${a.teacherName}` : ''}
                          </small>
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}

          {step === 'pick' && (
            <>
              <h1>أيّ واحد أنت؟</h1>
              <p className="sub">في أكثر من طالب بهذا الاسم. اختر صفّك.</p>
              <div className="sm-join-back">
                <div className="list">
                  {matches.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      className="sm-join-agent"
                      onClick={() => {
                        setClaim(m);
                        setName(m.displayName);
                        play('unlock');
                        setStep('avatar');
                      }}
                      data-testid="join-match"
                    >
                      <span>
                        <b>{m.displayName}</b>
                        <small>{m.teacherName ? `صفّ أ. ${m.teacherName}` : 'بدون معلم'}</small>
                      </span>
                    </button>
                  ))}
                </div>
              </div>
              <button type="button" className="sm-bt-ghost" onClick={() => setStep('name')}>
                <ArrowRight size={18} aria-hidden="true" /> رجوع
              </button>
            </>
          )}

          {step === 'avatar' && (
            <>
              {claim && (
                <p className="sm-join-found" data-testid="join-found">
                  ✓ أهلًا {claim.displayName}! {claim.teacherName ? `أضافك الأستاذ ${claim.teacherName} إلى صفّه.` : 'أنت مسجّل في الصف.'}
                </p>
              )}
              <h1>اختر شخصيتك ولونك</h1>
              <div className="sm-join-avatars" role="radiogroup" aria-label="الشخصية">
                {AVATARS.map((a) => (
                  <button
                    key={a.id}
                    type="button"
                    role="radio"
                    aria-checked={avatar === a.id}
                    className={avatar === a.id ? 'on' : ''}
                    onClick={() => {
                      setAvatar(a.id);
                      play('tap');
                    }}
                    data-testid={`avatar-${a.id}`}
                  >
                    <AgentAvatar id={a.id} color={avatar === a.id ? color : '#2a3a55'} size={76} />
                    <span>{a.name}</span>
                  </button>
                ))}
              </div>
              <div className="sm-join-colors" role="radiogroup" aria-label="اللون">
                {AGENT_COLORS.map((c) => (
                  <button
                    key={c}
                    type="button"
                    role="radio"
                    aria-checked={color === c}
                    aria-label="لون"
                    style={{ background: c }}
                    className={color === c ? 'on' : ''}
                    onClick={() => {
                      setColor(c);
                      play('tap');
                    }}
                  />
                ))}
              </div>
              {!claim && teachers.length > 0 && (
                <div className="sm-join-teachers" role="radiogroup" aria-label="معلمك">
                  <span>معلمك:</span>
                  {teachers.map((t) => (
                    <button key={t.id} type="button" role="radio" aria-checked={teacherId === t.id} className={teacherId === t.id ? 'on' : ''} onClick={() => setTeacherId(t.id)} data-testid="join-teacher">
                      أ. {t.displayName}
                    </button>
                  ))}
                  <button type="button" role="radio" aria-checked={!teacherId} className={!teacherId ? 'on' : ''} onClick={() => setTeacherId('')}>
                    بدون معلم
                  </button>
                </div>
              )}
              {error && (
                <p className="sm-join-error" role="alert">
                  {error}
                </p>
              )}
              <div className="sm-join-actions">
                <button type="button" className="sm-bt-ghost" onClick={() => { setClaim(null); setStep('name'); }}>
                  <ArrowRight size={18} aria-hidden="true" /> رجوع
                </button>
                <button type="button" className="sm-cover-go" onClick={() => void print()} disabled={busy} data-testid="join-print">
                  <UserRoundPlus size={20} aria-hidden="true" /> اطبع بطاقتي
                </button>
              </div>
            </>
          )}

          {step === 'print' && (
            <>
              <h1>{printed ? `أهلًا يا ${name.split(' ')[0]}!` : 'جاري طباعة بطاقتك…'}</h1>
              <div className="sm-printer">
                <div className="slot" aria-hidden="true" />
                <div className="paper">
                  <AgentCard name={name} avatar={avatar} color={color} no={no} teacher={teacherName} printing />
                </div>
              </div>
              {printed && (
                <button type="button" className="sm-cover-go" onClick={() => navigate('/learn', { replace: true })} data-testid="join-enter">
                  <Play size={20} fill="currentColor" aria-hidden="true" /> ادخل المهمة
                </button>
              )}
            </>
          )}
        </div>

        {step !== 'print' && (
          <aside className="sm-join-preview" aria-label="معاينة البطاقة">
            <AgentCard name={name} avatar={avatar} color={color} no="····" teacher={teacherName} />
            <small>معاينة بطاقتك</small>
          </aside>
        )}
      </section>
      <p className="sm-join-teacher">
        معلم؟ <Link to="/login">دخول المعلم</Link>
      </p>
    </main>
  );
}
