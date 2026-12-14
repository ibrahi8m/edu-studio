import { useMemo, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { ArrowRight, KeyRound, Search, ShieldAlert } from 'lucide-react';
import * as local from '../auth/local';
import { signInWithPictures, useAuth } from '../auth/session';
import { homeFor } from '../auth/types';
import { ThemeButton } from '../app/ThemeButton';
import { Guard } from './art';
import { PicturePad } from './ui';
import { AuthAside, SmWordmark } from './brand';
import { play } from './fx';

/** «أنا طالب»: pick your name from the class, then your two pictures in order. */
export function StudentLoginPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [chosen, setChosen] = useState<{ id: string; displayName: string } | null>(null);
  const [q, setQ] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const roster = useMemo(() => local.classRoster(), []);
  if (!local.hasAccounts()) return <Navigate to="/setup" replace />;
  if (user) return <Navigate to={homeFor(user.role)} replace />;
  const list = q.trim() ? roster.filter((r) => r.displayName.includes(q.trim())) : roster;

  const submit = async (picks: string[]) => {
    if (!chosen) return;
    setError('');
    setBusy(true);
    try {
      await signInWithPictures(chosen.id, picks);
      play('unlock');
      navigate('/learn', { replace: true });
    } catch (e) {
      play('wrong');
      setError(e instanceof Error ? e.message : 'تعذّر الدخول.');
      setAttempt((a) => a + 1);
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="auth-wrap has-aside sm-login" data-testid="page-student-login">
      <div className="auth-tools">
        <ThemeButton />
      </div>
      <AuthAside />
      <section className="card auth-card sm-login-card">
        <div className="sm-login-head">
          <Guard size={96} mood="wave" className="sm-bob" />
          <div>
            <SmWordmark />
            <h1 className="auth-title">{chosen ? `أهلًا ${chosen.displayName}!` : 'مين أنت؟'}</h1>
            <p className="muted">{chosen ? 'اختر صورتيك بالترتيب. غطِّ الشاشة بيدك!' : 'اضغط على اسمك وابدأ المغامرة!'}</p>
          </div>
        </div>

        {!chosen ? (
          roster.length ? (
            <>
              {roster.length > 8 && (
                <label className="sm-search">
                  <Search size={16} aria-hidden="true" />
                  <input className="input" value={q} onChange={(e) => setQ(e.target.value)} placeholder="ابحث عن اسمك" aria-label="ابحث عن اسمك" data-testid="roster-search" />
                </label>
              )}
              <div className="sm-roster" data-testid="roster">
                {list.map((r) => (
                  <button key={r.id} type="button" className="sm-roster-item" onClick={() => { play('pop'); setChosen(r); }} data-testid="roster-name">
                    <span className="sm-roster-initial" aria-hidden="true">
                      {r.displayName.trim()[0]}
                    </span>
                    <span>{r.displayName}</span>
                  </button>
                ))}
              </div>
            </>
          ) : (
            <p className="auth-note" data-testid="roster-empty">
              لا يوجد طلاب في الصف بعد. يضيفهم المعلم من «طلاب صفّي».
            </p>
          )
        ) : (
          <>
            <PicturePad onSubmit={(p) => void submit(p)} busy={busy} reset={attempt} />
            {error && (
              <p className="auth-error" role="alert" data-testid="auth-error">
                <ShieldAlert size={16} aria-hidden="true" /> {error}
              </p>
            )}
            <button type="button" className="sm-btn-soft" onClick={() => { setChosen(null); setError(''); }} data-testid="roster-back">
              <ArrowRight size={16} aria-hidden="true" /> لست {chosen.displayName}
            </button>
          </>
        )}

        <p className="auth-links">
          <Link to="/login" data-testid="to-teacher-login">
            <KeyRound size={15} aria-hidden="true" /> دخول المعلم أو الإدارة
          </Link>
        </p>
      </section>
    </main>
  );
}
