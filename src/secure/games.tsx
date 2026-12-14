import { useEffect, useMemo, useRef, useState } from 'react';
import { useAuth } from '../auth/session';
import * as local from '../auth/local';
import { shuffled, CHAT_MESSAGES, ELEMENT_LABEL, FACTOR_ITEMS, IDENTITY_SCENES, SECRET_CARDS, TIP_STATEMENTS, passwordChecks, sentenceToPassword, strengthOf, type Element, type Factor, type PictureId } from './content';
import { ThingIcon } from './icons';
import { Guard } from './art';
import { PicturePad } from './ui';
import { confetti, play } from './fx';

/** Every game ends by calling onFinish with the share it got right (0–1). */
export type GameProps = { onFinish: (score: number) => void };

const shuffle = <T,>(xs: T[]) => [...xs].sort(() => Math.random() - 0.5);
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

function Dots({ n, of, results }: { n: number; of: number; results: boolean[] }) {
  return (
    <div className="sm-dots" aria-label={`${Math.min(n + 1, of)} من ${of}`}>
      {Array.from({ length: of }, (_, i) => (
        <span key={i} className={i < results.length ? (results[i] ? 'is-right' : 'is-wrong') : i === n ? 'is-now' : ''} />
      ))}
    </div>
  );
}

function Say({ children, tone = '' }: { children: React.ReactNode; tone?: string }) {
  return (
    <p className={`sm-say ${tone}`} role="status" aria-live="polite">
      {children}
    </p>
  );
}

/* 1 ───────── صندوق الأسرار: drag or tap each card to the chest or to «أشارك» ───────── */

export function SecretsGame({ onFinish }: GameProps) {
  const cards = useMemo(() => shuffle(SECRET_CARDS), []);
  const [i, setI] = useState(0);
  const [results, setResults] = useState<boolean[]>([]);
  const [fly, setFly] = useState<'' | 'keep' | 'share' | 'shake'>('');
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [lid, setLid] = useState(false);
  const [drag, setDrag] = useState<{ x: number; y: number } | null>(null);
  const start = useRef<{ x: number; y: number } | null>(null);
  const card = cards[i];

  const decide = async (keep: boolean) => {
    if (!card || fly) return;
    const ok = keep === card.keep;
    setDrag(null);
    if (ok) {
      play('right');
      setFly(keep ? 'keep' : 'share');
      if (keep) setLid(true);
    } else {
      play('wrong');
      setFly('shake');
    }
    setMsg({ ok, text: `${card.keep ? 'سرّ!' : 'عادي، يمكن مشاركته.'} ${card.why}` });
    const r = [...results, ok];
    setResults(r);
    await wait(ok ? 650 : 1300);
    setLid(false);
    setFly('');
    if (i + 1 >= cards.length) onFinish(r.filter(Boolean).length / cards.length);
    else setI(i + 1);
  };

  return (
    <div className="sm-game" data-testid="act-secrets">
      <Dots n={i} of={cards.length} results={results} />
      <div className="sm-secrets">
        <button type="button" className={`sm-target sm-chest ${lid ? 'is-open' : ''}`} onClick={() => void decide(true)} data-testid="keep">
          <ThingIcon id="chest" size={96} />
          <b>أحتفظ به</b>
        </button>
        {card && (
          <div
            className={`sm-bigcard fly-${fly}`}
            style={drag ? { transform: `translate(${drag.x}px, ${drag.y}px) rotate(${drag.x / 12}deg)` } : undefined}
            onPointerDown={(e) => {
              start.current = { x: e.clientX, y: e.clientY };
              (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
            }}
            onPointerMove={(e) => start.current && setDrag({ x: e.clientX - start.current.x, y: e.clientY - start.current.y })}
            onPointerUp={() => {
              const d = drag;
              start.current = null;
              // RTL: the chest is on the right, «أشارك» on the left
              if (d && Math.abs(d.x) > 70) void decide(d.x > 0);
              else setDrag(null);
            }}
            data-testid="secret-card"
          >
            <ThingIcon id={card.icon} size={84} />
            <b>{card.text}</b>
            <span className="sm-hint-swipe">اسحب أو اضغط</span>
          </div>
        )}
        <button type="button" className={`sm-target sm-sharebox ${fly === 'share' ? 'is-hit' : ''}`} onClick={() => void decide(false)} data-testid="share">
          <ThingIcon id="share" size={96} />
          <b>أشاركه</b>
        </button>
      </div>
      {msg && <Say tone={msg.ok ? 'is-right' : 'is-wrong'}>{msg.text}</Say>}
    </div>
  );
}

/* 2 ───────── بوابة الدخول: three locks in the right order ───────── */

export function GateGame({ onFinish }: GameProps) {
  const [si, setSi] = useState(0);
  const [slot, setSlot] = useState(0);
  const [wrong, setWrong] = useState('');
  const [mistakes, setMistakes] = useState(0);
  const [open, setOpen] = useState(false);
  const scenes = useMemo(() => shuffled(IDENTITY_SCENES), []);
  const scene = scenes[si];
  const tiles = useMemo(() => shuffle(scene.steps), [scene]);
  const order: Element[] = ['id', 'auth', 'perm'];
  const tap = async (el: Element, text: string) => {
    if (open || slot >= 3) return;
    if (el === order[slot]) {
      play('unlock');
      const n = slot + 1;
      setSlot(n);
      setWrong('');
      if (n === 3) {
        setOpen(true);
        play('win');
        await wait(1400);
        if (si + 1 < scenes.length) {
          setSi(si + 1);
          setSlot(0);
          setOpen(false);
        } else onFinish(Math.max(0, 1 - mistakes * 0.2));
      }
    } else {
      play('wrong');
      setMistakes((m) => m + 1);
      setWrong(`«${text}» ليست الخطوة ${slot + 1}. الخطوة ${slot + 1} هي: ${ELEMENT_LABEL[order[slot]]}.`);
    }
  };
  const placed = order.slice(0, slot).map((el) => scene.steps.find((s) => s.el === el)!);
  return (
    <div className="sm-game" data-testid="act-identity">
      <h3 className="sm-game-title">افتح بوابة {scene.title}</h3>
      <div className={`sm-gate ${open ? 'is-open' : ''} place-${scene.place}`}>
        <div className="sm-gate-door left" />
        <div className="sm-gate-door right" />
        <div className="sm-gate-light">{scene.place === 'bank' ? '💰' : '✉️'}</div>
        <ol className="sm-locks">
          {order.map((el, k) => (
            <li key={el} className={k < slot ? 'is-open' : k === slot ? 'is-now' : ''}>
              <ThingIcon id="lock" size={34} />
              <small>{ELEMENT_LABEL[el]}</small>
              {k < slot && <em>{placed[k].text}</em>}
            </li>
          ))}
        </ol>
      </div>
      <div className="sm-tiles">
        {tiles.map((t) => {
          const used = order.indexOf(t.el) < slot;
          return (
            <button key={t.text} type="button" className={`sm-tile ${used ? 'is-used' : ''}`} disabled={used || open} onClick={() => void tap(t.el, t.text)} data-testid="gate-tile">
              {t.text}
            </button>
          );
        })}
      </div>
      {wrong && <Say tone="is-wrong">{wrong}</Say>}
    </div>
  );
}

/* 3 ───────── ثلاثة مفاتيح: send each falling thing to its basket ───────── */

const BASKETS: { f: Factor; label: string; icon: string }[] = [
  { f: 'know', label: 'أعرفه', icon: 'brain' },
  { f: 'have', label: 'أملكه', icon: 'hand' },
  { f: 'are', label: 'فيّ', icon: 'finger' },
];

export function KeysGame({ onFinish, items: given }: GameProps & { items?: typeof FACTOR_ITEMS }) {
  const items = useMemo(() => shuffle(given ?? FACTOR_ITEMS), [given]);
  const [i, setI] = useState(0);
  const [results, setResults] = useState<boolean[]>([]);
  const [anim, setAnim] = useState<'' | Factor | 'shake'>('');
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const it = items[i];
  const pick = async (f: Factor) => {
    if (!it || anim) return;
    const ok = f === it.f;
    play(ok ? 'right' : 'wrong');
    setAnim(ok ? f : 'shake');
    setMsg({ ok, text: ok ? `صح! ${it.text}: ${BASKETS.find((b) => b.f === it.f)!.label}.` : `${it.text} هي: ${BASKETS.find((b) => b.f === it.f)!.label}.` });
    const r = [...results, ok];
    setResults(r);
    await wait(ok ? 600 : 1200);
    setAnim('');
    if (i + 1 >= items.length) onFinish(r.filter(Boolean).length / items.length);
    else setI(i + 1);
  };
  return (
    <div className="sm-game" data-testid="act-keys">
      <Dots n={i} of={items.length} results={results} />
      <div className="sm-drop-zone">
        {it && (
          <div key={i} className={`sm-falling to-${anim}`} data-testid="factor-item">
            <ThingIcon id={it.icon} size={70} />
            <b>{it.text}</b>
          </div>
        )}
      </div>
      <div className="sm-baskets">
        {BASKETS.map((b) => (
          <button key={b.f} type="button" className={`sm-basket b-${b.f} ${anim === b.f ? 'is-hit' : ''}`} onClick={() => void pick(b.f)} data-testid={`f-${b.f}`}>
            <ThingIcon id={b.icon} size={52} />
            <b>{b.label}</b>
          </button>
        ))}
      </div>
      {msg && <Say tone={msg.ok ? 'is-right' : 'is-wrong'}>{msg.text}</Say>}
    </div>
  );
}

/* 4 ───────── مغارة علي بابا: the stronger the password, the higher the rock door ───────── */

export function CaveGame({ onFinish }: GameProps) {
  const [pw, setPw] = useState('');
  const [won, setWon] = useState(false);
  const st = strengthOf(pw);
  const checks = passwordChecks(pw);
  const prev = useRef(0);
  useEffect(() => {
    const ok = checks.filter((c) => c.ok).length;
    if (ok > prev.current) play('star');
    prev.current = ok;
    if (st.level === 3 && !won) {
      setWon(true);
      play('win');
      confetti(90);
    }
  }, [pw]); // eslint-disable-line react-hooks/exhaustive-deps
  const lift = won ? 100 : (checks.filter((c) => c.ok).length / checks.length) * 70;
  return (
    <div className="sm-game" data-testid="act-alibaba">
      <h3 className="sm-game-title">اكتب كلمة سر قوية لتفتح المغارة!</h3>
      <div className={`sm-cave ${won ? 'is-open' : ''}`}>
        <div className="sm-cave-gold" aria-hidden="true">
          <span />
          <span />
          <span />
        </div>
        <div className="sm-cave-rock" style={{ transform: `translateY(-${lift}%)` }} aria-hidden="true" />
        <div className={`sm-cave-meter l-${st.level}`} data-testid="pw-meter" role="meter" aria-valuemin={0} aria-valuemax={3} aria-valuenow={st.level} aria-label="قوة كلمة المرور">
          {st.label}
        </div>
      </div>
      <input className="sm-pw" dir="ltr" value={pw} onChange={(e) => setPw(e.target.value)} placeholder="اكتب هنا…" autoComplete="off" spellCheck={false} aria-label="كلمة مرور للتجربة (لا تُحفظ)" data-testid="pw-input" />
      <div className="sm-checkchips">
        {checks.map((c) => (
          <span key={c.id} className={c.ok ? 'is-ok' : ''}>
            {c.ok ? '✓' : '○'} {c.label.replace(' (والأطول أفضل)', '')}
          </span>
        ))}
      </div>
      <div className="sm-try-row">
        {['123456', 'qwerty', 'ahmad2012', 'Gz#7lemon!Tree9'].map((x) => (
          <button key={x} type="button" className="sm-chip" dir="ltr" onClick={() => setPw(x)}>
            {x}
          </button>
        ))}
      </div>
      <p className="sm-small-note">لا تكتب كلمة سرّك الحقيقية. لا يُحفظ شيء مما تكتبه.</p>
      {won && (
        <button type="button" className="sm-cta" onClick={() => onFinish(1)} data-testid="game-done">
          فتحت المغارة! تابع
        </button>
      )}
      {!won && pw.length > 0 && (
        <button type="button" className="sm-link" onClick={() => onFinish(0.4)} data-testid="game-skip">
          تابع بدون فتح المغارة
        </button>
      )}
    </div>
  );
}

/* 5 ───────── مصنع كلمات السر: feed the words to the machine, then three quick tips ───────── */

export function FactoryGame({ onFinish }: GameProps) {
  const words = 'My brother was born at Nablus Hospital at 6:30pm'.split(' ');
  const tips = useMemo(() => shuffled(TIP_STATEMENTS), []);
  const [fed, setFed] = useState(0);
  const [phase, setPhase] = useState<'machine' | 'tips'>('machine');
  const [ti, setTi] = useState(0);
  const [tipRes, setTipRes] = useState<boolean[]>([]);
  const [flip, setFlip] = useState<null | boolean>(null);
  const out = sentenceToPassword(words.slice(0, fed).join(' '));
  const feed = () => {
    if (fed >= words.length) return;
    play('pop');
    const n = fed + 1;
    setFed(n);
    if (n === words.length) {
      play('win');
      confetti(70);
    }
  };
  const tip = async (ans: boolean) => {
    if (flip !== null) return;
    const t = tips[ti];
    const ok = ans === t.ok;
    play(ok ? 'right' : 'wrong');
    setFlip(ok);
    const r = [...tipRes, ok];
    setTipRes(r);
    await wait(1300);
    setFlip(null);
    if (ti + 1 >= tips.length) onFinish(r.filter(Boolean).length / tips.length);
    else setTi(ti + 1);
  };
  if (phase === 'tips') {
    const t = tips[ti];
    return (
      <div className="sm-game" data-testid="act-factory">
        <Dots n={ti} of={tips.length} results={tipRes} />
        <h3 className="sm-game-title">صح أم خطأ؟</h3>
        <div className={`sm-flip ${flip === null ? '' : 'is-flipped'} ${flip === false ? 'is-wrong' : ''}`} data-testid="tip-item">
          <div className="front">{t.text}</div>
          <div className="back">
            <b>{t.ok ? '✓ صح' : '✗ خطأ'}</b>
            <span>{t.why}</span>
          </div>
        </div>
        <div className="sm-tf">
          <button type="button" className="sm-tf-yes" onClick={() => void tip(true)} data-testid="tip-true">
            ✓ صح
          </button>
          <button type="button" className="sm-tf-no" onClick={() => void tip(false)} data-testid="tip-false">
            ✗ خطأ
          </button>
        </div>
      </div>
    );
  }
  return (
    <div className="sm-game" data-testid="act-factory">
      <h3 className="sm-game-title">اضغط الكلمات بالترتيب لتدخل الماكينة</h3>
      <div className="sm-belt" dir="ltr">
        {words.map((w, k) => (
          <button key={k} type="button" className={`sm-word ${k < fed ? 'is-fed' : k === fed ? 'is-next' : ''}`} onClick={feed} disabled={k !== fed} data-testid="word">
            {w}
          </button>
        ))}
      </div>
      <div className={`sm-machine ${fed > 0 && fed < words.length ? 'is-running' : ''} ${fed === words.length ? 'is-done' : ''}`}>
        <span className="sm-gear g1" aria-hidden="true" />
        <span className="sm-gear g2" aria-hidden="true" />
        <div className="sm-output" dir="ltr" data-testid="sentence-result">
          {out || '…'}
        </div>
      </div>
      <p className="sm-small-note">الحرف الأول من كل كلمة، وat تصبح @، والأرقام تبقى. (مثال الكتاب ص40)</p>
      {fed === words.length && (
        <button type="button" className="sm-cta" onClick={() => setPhase('tips')} data-testid="to-tips">
          رائع! الآن 3 نصائح سريعة
        </button>
      )}
    </div>
  );
}

/* 6 ───────── سر الصور: the student picks the two pictures they will sign in with ───────── */

export function PicturesGame({ onFinish }: GameProps) {
  const { user } = useAuth();
  const student = user?.role === 'student';
  const [first, setFirst] = useState<PictureId[] | null>(null);
  const [state, setState] = useState<'pick' | 'confirm' | 'mismatch' | 'saved'>('pick');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const submit = async (picks: PictureId[]) => {
    if (state !== 'confirm' || !first) {
      play('pop');
      setFirst(picks);
      setState('confirm');
      return;
    }
    if (picks.join() !== first.join()) {
      play('wrong');
      setFirst(null);
      setState('mismatch');
      return;
    }
    setBusy(true);
    try {
      if (student && local.usesPictures()) await local.setOwnPictures(picks);
      play('win');
      confetti(90);
      setState('saved');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'تعذّر الحفظ.');
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="sm-game" data-testid="act-pictures">
      {state === 'saved' ? (
        <div className="sm-done-box" data-testid="pictures-saved">
          <Guard size={90} mood="cheer" />
          <b>{student && local.usesPictures() ? 'صورك الجديدة جاهزة! من الآن تدخل بها.' : 'تطابقت الصورتان! هكذا تعمل كلمة المرور المصوّرة.'}</b>
          <button type="button" className="sm-cta" onClick={() => onFinish(1)} data-testid="game-done">
            تابع
          </button>
        </div>
      ) : (
        <>
          <h3 className="sm-game-title" data-testid="pictures-step">
            {state === 'confirm' ? 'أعد اختيار نفس الصورتين بنفس الترتيب' : state === 'mismatch' ? 'لم تتطابقا. ابدأ من جديد' : 'اختر صورتين لهما قصة في رأسك'}
          </h3>
          <PicturePad key={state} onSubmit={(p) => void submit(p)} busy={busy} submitLabel={state === 'confirm' ? 'احفظ صوري' : 'التالي'} testId="pictures-pad" />
          {error && <Say tone="is-wrong">{error}</Say>}
        </>
      )}
    </div>
  );
}

/* 7 ───────── رسالة غريبة: a phone that receives messages ───────── */

export function ChatGame({ onFinish }: GameProps) {
  const [i, setI] = useState(0);
  const [typing, setTyping] = useState(true);
  const [answer, setAnswer] = useState<{ k: number; ok: boolean } | null>(null);
  const [results, setResults] = useState<boolean[]>([]);
  const msgs = useMemo(() => shuffled(CHAT_MESSAGES).map((x) => ({ ...x, options: shuffled(x.options) })), []);
  const m = msgs[i];
  useEffect(() => {
    setTyping(true);
    setAnswer(null);
    const t = setTimeout(() => {
      setTyping(false);
      play('notify');
    }, 1100);
    return () => clearTimeout(t);
  }, [i]);
  const choose = async (k: number) => {
    if (answer?.ok) return;
    const ok = m.options[k].ok;
    play(ok ? 'right' : 'wrong');
    setAnswer({ k, ok });
    if (!ok) return;
    const r = [...results, answer === null];
    setResults(r);
    await wait(1600);
    if (i + 1 >= msgs.length) onFinish(r.filter(Boolean).length / msgs.length);
    else setI(i + 1);
  };
  return (
    <div className="sm-game" data-testid="act-message">
      <Dots n={i} of={msgs.length} results={results} />
      <div className="sm-phone">
        <div className="sm-phone-top">
          <span className="sm-avatar">?</span>
          <b>{m.from}</b>
        </div>
        <div className="sm-phone-body">
          {typing ? (
            <span className="sm-typing" aria-label="يكتب…">
              <i />
              <i />
              <i />
            </span>
          ) : (
            <p key={i} className="sm-msg-in">
              {m.text}
            </p>
          )}
          {answer && (
            <p className={`sm-msg-out ${answer.ok ? 'is-right' : 'is-wrong'}`}>
              {m.options[answer.k].text}
              <small>{m.options[answer.k].why}</small>
            </p>
          )}
        </div>
        {answer?.ok && (
          <div className="sm-shield-pop" aria-hidden="true">
            <ThingIcon id="shield" size={110} />
          </div>
        )}
      </div>
      {!typing && !answer?.ok && (
        <div className="sm-replies">
          {m.options.map((o, k) => (
            <button key={o.text} type="button" className="sm-reply" onClick={() => void choose(k)} data-testid={`reply-${k}`}>
              {o.text}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
