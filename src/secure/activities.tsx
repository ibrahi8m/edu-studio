import { useEffect, useMemo, useState } from 'react';
import { Check, Eye, EyeOff, Lock, Send, Share2, ShieldCheck, X } from 'lucide-react';
import { useAuth } from '../auth/session';
import * as local from '../auth/local';
import {
  CHAT_MESSAGES,
  ELEMENT_LABEL,
  FACTOR_ITEMS,
  FACTOR_LABEL,
  IDENTITY_SCENES,
  SECRET_CARDS,
  TIP_STATEMENTS,
  passwordChecks,
  sentenceToPassword,
  strengthOf,
  type Element,
  type Factor,
  type PictureId,
} from './content';
import { PicturePad } from './ui';
import { PictureIcon } from './art';

type Props = { onDone: (score?: number) => void };

function Score({ right, total }: { right: number; total: number }) {
  return (
    <p className="sm-score" data-testid="activity-score">
      <ShieldCheck size={18} aria-hidden="true" /> {right} من {total} صحيحة
    </p>
  );
}

/* 1 ───────── صندوق الأسرار: keep or share ───────── */

export function SecretsActivity({ onDone }: Props) {
  const [ans, setAns] = useState<Record<number, boolean>>({});
  const all = Object.keys(ans).length === SECRET_CARDS.length;
  useEffect(() => {
    if (all) onDone();
  }, [all, onDone]);
  return (
    <div className="sm-act" data-testid="act-secrets">
      <h2 className="sm-h3">لكل بطاقة: هل أحتفظ بها لنفسي، أم يمكنني مشاركتها؟</h2>
      <div className="sm-cards">
        {SECRET_CARDS.map((c, i) => {
          const a = ans[i];
          const answered = a !== undefined;
          const ok = answered && a === c.keep;
          return (
            <div key={c.text} className={`sm-card ${answered ? (ok ? 'is-right' : 'is-wrong') : ''}`} data-testid="secret-card">
              <b>{c.text}</b>
              {!answered ? (
                <div className="sm-card-actions">
                  <button type="button" className="btn btn-sm" onClick={() => setAns({ ...ans, [i]: true })} data-testid="keep">
                    <Lock size={15} aria-hidden="true" /> أحتفظ به
                  </button>
                  <button type="button" className="btn btn-sm" onClick={() => setAns({ ...ans, [i]: false })} data-testid="share">
                    <Share2 size={15} aria-hidden="true" /> أشاركه
                  </button>
                </div>
              ) : (
                <p className="sm-small">
                  {ok ? <Check size={15} aria-hidden="true" /> : <X size={15} aria-hidden="true" />} {c.keep ? 'نحتفظ به' : 'يمكن مشاركته'}: {c.why}
                </p>
              )}
            </div>
          );
        })}
      </div>
      {all && <Score right={SECRET_CARDS.filter((c, i) => ans[i] === c.keep).length} total={SECRET_CARDS.length} />}
    </div>
  );
}

/* 2 ───────── أنا هو أنا: the three elements (book activity 1:3:2) ───────── */

export function IdentityActivity({ onDone }: Props) {
  const steps = IDENTITY_SCENES.flatMap((s, si) => s.steps.map((st, i) => ({ ...st, key: `${si}-${i}` })));
  const [ans, setAns] = useState<Record<string, Element>>({});
  const all = Object.keys(ans).length === steps.length;
  useEffect(() => {
    if (all) onDone();
  }, [all, onDone]);
  return (
    <div className="sm-act" data-testid="act-identity">
      <h2 className="sm-h3">نشاط 1:3:2: لكل خطوة، اختر العنصر الذي تمثّله.</h2>
      {IDENTITY_SCENES.map((scene, si) => (
        <div key={scene.title} className="sm-scene-block">
          <h3>{scene.title}</h3>
          <ol className="sm-steps">
            {scene.steps.map((st, i) => {
              const key = `${si}-${i}`;
              const a = ans[key];
              return (
                <li key={key} className={a ? (a === st.el ? 'is-right' : 'is-wrong') : ''} data-testid="identity-step">
                  <span>{st.text}</span>
                  <span className="sm-chips">
                    {(Object.keys(ELEMENT_LABEL) as Element[]).map((el) => (
                      <button key={el} type="button" className={`sm-chip ${a === el ? 'is-on' : ''}`} onClick={() => !a && setAns({ ...ans, [key]: el })} disabled={!!a} data-testid={`el-${el}`}>
                        {ELEMENT_LABEL[el]}
                      </button>
                    ))}
                  </span>
                  {a && a !== st.el && <span className="sm-small">الصحيح: {ELEMENT_LABEL[st.el]}</span>}
                </li>
              );
            })}
          </ol>
        </div>
      ))}
      {all && <Score right={steps.filter((s) => ans[s.key] === s.el).length} total={steps.length} />}
    </div>
  );
}

/* 3 ───────── ثلاثة مفاتيح: know / have / are ───────── */

export function FactorSorter({ onDone, items = FACTOR_ITEMS, testId = 'act-keys' }: Props & { items?: typeof FACTOR_ITEMS; testId?: string }) {
  const [ans, setAns] = useState<Record<number, Factor>>({});
  const all = Object.keys(ans).length === items.length;
  useEffect(() => {
    if (all) onDone(items.filter((it, i) => ans[i] === it.f).length);
  }, [all, onDone]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="sm-act" data-testid={testId}>
      <h2 className="sm-h3">صنّف كل وسيلة تحقق: شيء أعرفه، أم أملكه، أم فيّ؟</h2>
      <ul className="sm-steps">
        {items.map((it, i) => {
          const a = ans[i];
          return (
            <li key={it.text} className={a ? (a === it.f ? 'is-right' : 'is-wrong') : ''} data-testid="factor-item">
              <span>{it.text}</span>
              <span className="sm-chips">
                {(Object.keys(FACTOR_LABEL) as Factor[]).map((f) => (
                  <button key={f} type="button" className={`sm-chip ${a === f ? 'is-on' : ''}`} onClick={() => !a && setAns({ ...ans, [i]: f })} disabled={!!a} data-testid={`f-${f}`}>
                    {FACTOR_LABEL[f]}
                  </button>
                ))}
              </span>
              {a && a !== it.f && <span className="sm-small">الصحيح: {FACTOR_LABEL[it.f]}</span>}
            </li>
          );
        })}
      </ul>
      {all && <Score right={items.filter((it, i) => ans[i] === it.f).length} total={items.length} />}
    </div>
  );
}
export const KeysActivity = (p: Props) => <FactorSorter {...p} />;

/* 4 ───────── مغارة علي بابا: the strength meter ───────── */

export function AlibabaActivity({ onDone }: Props) {
  const [pw, setPw] = useState('');
  const [show, setShow] = useState(false);
  const [best, setBest] = useState(0);
  const st = strengthOf(pw);
  const checks = passwordChecks(pw);
  useEffect(() => {
    if (st.level > best) setBest(st.level);
    if (st.level === 3) onDone();
  }, [st.level, best, onDone]);
  return (
    <div className="sm-act" data-testid="act-alibaba">
      <h2 className="sm-h3">مقياس القوة: اكتب كلمة مرور للتجربة، وشاهد قوتها.</h2>
      <p className="muted sm-small">لا تكتب كلمة مرورك الحقيقية. هذا للتجربة فقط، ولا يُحفظ شيء مما تكتبه.</p>
      <div className="sm-pw-row">
        <input className="input input-lg" dir="ltr" type={show ? 'text' : 'password'} value={pw} onChange={(e) => setPw(e.target.value)} autoComplete="off" spellCheck={false} aria-label="كلمة مرور للتجربة" data-testid="pw-input" />
        <button type="button" className="icon-btn" onClick={() => setShow(!show)} aria-label={show ? 'إخفاء' : 'إظهار'}>
          {show ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      </div>
      <div className={`sm-meter is-${st.level}`} role="meter" aria-valuemin={0} aria-valuemax={3} aria-valuenow={st.level} aria-label="قوة كلمة المرور" data-testid="pw-meter">
        <span />
        <span />
        <span />
      </div>
      <p className="sm-meter-label" data-testid="pw-label">
        القوة: <b>{st.label}</b>
      </p>
      <ul className="sm-checks">
        {checks.map((c) => (
          <li key={c.id} className={c.ok ? 'is-ok' : ''}>
            {c.ok ? <Check size={15} aria-hidden="true" /> : <X size={15} aria-hidden="true" />} {c.label}
          </li>
        ))}
      </ul>
      <div className="sm-try-chips">
        <span className="muted sm-small">جرّب:</span>
        {['123456', 'qwerty', 'ahmad2012', 'Gz#7lemon!Tree9'].map((x) => (
          <button key={x} type="button" className="sm-chip" dir="ltr" onClick={() => setPw(x)}>
            {x}
          </button>
        ))}
      </div>
      {best === 3 && (
        <p className="sm-box is-right" data-testid="pw-strong">
          <ShieldCheck size={18} aria-hidden="true" /> وصلت إلى كلمة مرور قوية! تذكّر: كلمة السر التي يعرفها غيرك لم تعد سرًّا.
        </p>
      )}
    </div>
  );
}

/* 5 ───────── مصنع كلمات السر: the sentence method and the five tips ───────── */

export function FactoryActivity({ onDone }: Props) {
  const [sentence, setSentence] = useState('');
  const [ans, setAns] = useState<Record<number, boolean>>({});
  const made = sentenceToPassword(sentence);
  const all = Object.keys(ans).length === TIP_STATEMENTS.length;
  useEffect(() => {
    if (all) onDone();
  }, [all, onDone]);
  const words = 'My brother was born at Nablus Hospital at 6:30pm'.split(' ');
  return (
    <div className="sm-act" data-testid="act-factory">
      <h2 className="sm-h3">نشاط 4:3:2: من جملة إلى كلمة مرور</h2>
      <div className="sm-factory" dir="ltr">
        {words.map((w, i) => (
          <span key={i} className="sm-word">
            {w === 'at' ? (
              <b>@</b>
            ) : (
              <>
                <b>{/^\d/.test(w) ? w : w[0]}</b>
                {/^\d/.test(w) ? '' : w.slice(1)}
              </>
            )}
          </span>
        ))}
      </div>
      <p className="sm-small">
        الحرف الأول من كل كلمة، وكلمة at تصبح الرمز @، والأرقام تبقى: <code dir="ltr">Mbwb@NH@6:30pm</code> (مثال الكتاب)
      </p>
      <label className="field">
        <span className="field-label">اكتب جملة بالإنجليزية تتذكرها (للتجربة فقط، لا تُحفظ):</span>
        <input className="input" dir="ltr" value={sentence} onChange={(e) => setSentence(e.target.value)} placeholder="I love my school since 2019" autoComplete="off" data-testid="sentence-input" />
      </label>
      {made && (
        <p className="sm-box is-enrich" data-testid="sentence-result">
          كلمة مرور مقترحة: <code dir="ltr">{made}</code> · القوة: <b>{strengthOf(made).label}</b>. أضف رمزًا أو رقمًا إن كانت ضعيفة.
        </p>
      )}
      <h2 className="sm-h3">صح أم خطأ؟ النصائح الخمس</h2>
      <ul className="sm-steps">
        {TIP_STATEMENTS.map((t, i) => {
          const a = ans[i];
          const answered = a !== undefined;
          return (
            <li key={t.text} className={answered ? (a === t.ok ? 'is-right' : 'is-wrong') : ''} data-testid="tip-item">
              <span>{t.text}</span>
              {!answered ? (
                <span className="sm-chips">
                  <button type="button" className="sm-chip" onClick={() => setAns({ ...ans, [i]: true })} data-testid="tip-true">
                    صح
                  </button>
                  <button type="button" className="sm-chip" onClick={() => setAns({ ...ans, [i]: false })} data-testid="tip-false">
                    خطأ
                  </button>
                </span>
              ) : (
                <span className="sm-small">
                  {a === t.ok ? '✓' : '✗'} {t.ok ? 'صح' : 'خطأ'}: {t.why}
                </span>
              )}
            </li>
          );
        })}
      </ul>
      {all && <Score right={TIP_STATEMENTS.filter((t, i) => ans[i] === t.ok).length} total={TIP_STATEMENTS.length} />}
    </div>
  );
}

/* 6 ───────── كلمة السر المصوّرة: the student sets the pictures they sign in with ───────── */

export function PicturesActivity({ onDone }: Props) {
  const { user } = useAuth();
  const student = user?.role === 'student';
  const [first, setFirst] = useState<PictureId[] | null>(null);
  const [state, setState] = useState<'pick' | 'confirm' | 'saved' | 'mismatch' | 'practice'>('pick');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const starter = useMemo(() => (student ? local.usesStarterPictures() : false), [student]);
  const save = async (picks: PictureId[]) => {
    if (state === 'pick' || state === 'mismatch') {
      setFirst(picks);
      setState('confirm');
      return;
    }
    if (state === 'confirm' && first) {
      if (picks.join() !== first.join()) {
        setState('mismatch');
        setFirst(null);
        return;
      }
      if (!student) {
        setState('practice');
        onDone();
        return;
      }
      setBusy(true);
      try {
        await local.setOwnPictures(picks);
        setState('saved');
        onDone();
      } catch (e) {
        setError(e instanceof Error ? e.message : 'تعذّر الحفظ.');
      } finally {
        setBusy(false);
      }
    }
  };
  return (
    <div className="sm-act" data-testid="act-pictures">
      <h2 className="sm-h3">صمّم كلمة السر المصوّرة الخاصة بك</h2>
      {student ? (
        <p className="muted">{starter ? 'أنت تدخل الآن بصور اختارها معلمك. اختر صورك أنت، فلا يعرفها أحد غيرك.' : 'يمكنك تغيير صورك متى شئت.'} غطِّ الشاشة بيدك وأنت تختار.</p>
      ) : (
        <p className="muted">معاينة المعلم: للتجربة فقط، لا تتغير أي كلمة سر.</p>
      )}
      {state === 'saved' ? (
        <p className="sm-box is-right" data-testid="pictures-saved">
          <ShieldCheck size={18} aria-hidden="true" /> حُفظت صورك الجديدة. من الآن تدخل بها، ولا يعرفها أحد غيرك، ولا حتى معلمك.
        </p>
      ) : state === 'practice' ? (
        <p className="sm-box is-right" data-testid="pictures-practice">
          <ShieldCheck size={18} aria-hidden="true" /> تطابقت الصورتان. (معاينة: لم يُحفظ شيء.)
        </p>
      ) : (
        <>
          <p className="sm-step-hint" data-testid="pictures-step">
            {state === 'confirm' ? 'أعد اختيار الصور نفسها بالترتيب نفسه للتأكيد.' : state === 'mismatch' ? 'لم تتطابق الصور. ابدأ من جديد.' : 'اختر 3 صور بترتيب له قصة في ذهنك.'}
          </p>
          {state === 'confirm' && first && (
            <p className="sm-small muted" aria-hidden="true">
              {first.map((p) => (
                <span key={p} className="sm-dot" />
              ))}
            </p>
          )}
          <PicturePad key={state} onSubmit={(p) => void save(p)} busy={busy} submitLabel={state === 'confirm' ? 'تأكيد وحفظ' : 'التالي'} testId="pictures-pad" />
          {error && <p className="auth-error">{error}</p>}
        </>
      )}
      <div className="sm-pic-legend">
        {(['sun', 'tree', 'cat'] as PictureId[]).map((p) => (
          <PictureIcon key={p} id={p} size={32} />
        ))}
        <span className="muted sm-small">مثال: الشمس فوق الشجرة، والقطة تحتها.</span>
      </div>
    </div>
  );
}

/* 7 ───────── رسالة غريبة: the chat simulation ───────── */

export function MessageActivity({ onDone }: Props) {
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<Record<number, number>>({});
  const done = i >= CHAT_MESSAGES.length;
  useEffect(() => {
    if (done) onDone();
  }, [done, onDone]);
  const choose = (k: number) => setPicked({ ...picked, [i]: k });
  const cur = CHAT_MESSAGES[i];
  const ans = picked[i];
  return (
    <div className="sm-act" data-testid="act-message">
      <h2 className="sm-h3">وصلتك رسائل. ماذا تفعل مع كل واحدة؟</h2>
      <div className="sm-chat">
        {CHAT_MESSAGES.slice(0, Math.min(i + 1, CHAT_MESSAGES.length)).map((m, k) => (
          <div key={k} className="sm-chat-msg">
            <span className="sm-chat-from">{m.from}</span>
            <p>{m.text}</p>
            {picked[k] !== undefined && (
              <div className={`sm-chat-reply ${m.options[picked[k]].ok ? 'is-right' : 'is-wrong'}`}>
                <b>{m.options[picked[k]].text}</b>
                <span>{m.options[picked[k]].why}</span>
              </div>
            )}
          </div>
        ))}
      </div>
      {!done && (
        <div className="sm-chat-options">
          {ans === undefined || !cur.options[ans].ok ? (
            cur.options.map((o, k) => (
              <button key={o.text} type="button" className="btn" onClick={() => choose(k)} data-testid={`reply-${k}`}>
                <Send size={15} aria-hidden="true" /> {o.text}
              </button>
            ))
          ) : (
            <button type="button" className="btn btn-primary" onClick={() => setI(i + 1)} data-testid="next-message">
              {i + 1 < CHAT_MESSAGES.length ? 'الرسالة التالية' : 'إنهاء'}
            </button>
          )}
        </div>
      )}
      {done && (
        <p className="sm-box is-right" data-testid="chat-done">
          <ShieldCheck size={18} aria-hidden="true" /> القاعدة: لا أرد، لا أضغط، أخبر أهلي.
        </p>
      )}
    </div>
  );
}
