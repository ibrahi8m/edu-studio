import { useEffect, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Play, UserRoundPlus } from 'lucide-react';
import { continueAsAgent, joinAsAgent, useAuth } from '../auth/session';
import { homeFor } from '../auth/types';
import * as local from '../auth/local';
import { AGENT_COLORS, AVATARS, AgentAvatar, Tatreez } from './art';
import { confetti, play, say } from './fx';

/** The guardian card: name, character, number, level. */
export function AgentCard({ name, avatar, color, no, level = 'حارس مبتدئ', printing = false }: { name: string; avatar: string; color: string; no: number | string; level?: string; printing?: boolean }) {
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

type Step = 'name' | 'avatar' | 'print';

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
    if (agents.some((a) => a.displayName === n.replace(/\s+/g, ' '))) {
      setError('هذا الاسم موجود على هذا الجهاز. اضغط عليه من «أبطال هذا الجهاز»، أو أضف اسم عائلتك.');
      play('wrong');
      return;
    }
    setError('');
    play('pop');
    setStep('avatar');
  };
  const print = async () => {
    setBusy(true);
    setStep('print');
    try {
      const r = await joinAsAgent(name, avatar, color);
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
            <li key={t} className={i <= ['name', 'avatar', 'print'].indexOf(step) ? 'on' : ''}>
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
                          <small dir="ltr">#{String(a.no).padStart(4, '0')}</small>
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}

          {step === 'avatar' && (
            <>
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
              {error && (
                <p className="sm-join-error" role="alert">
                  {error}
                </p>
              )}
              <div className="sm-join-actions">
                <button type="button" className="sm-bt-ghost" onClick={() => setStep('name')}>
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
                  <AgentCard name={name} avatar={avatar} color={color} no={no} printing />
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
            <AgentCard name={name} avatar={avatar} color={color} no="····" />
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
