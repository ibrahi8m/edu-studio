import { useEffect, useMemo, useState } from 'react';
import { Timer } from 'lucide-react';
import { SECRET_CARDS, strengthOf } from './content';
import { ThingIcon } from './icons';
import { confetti, play, praise } from './fx';

/* ───────── سرّ أم لا؟ — 30 seconds, as many cards as you can ───────── */

const MORE_CARDS = [
  { text: 'اسم مدرستي', icon: 'castle', keep: true },
  { text: 'رياضتي المفضلة', icon: 'game', keep: false },
  { text: 'رمز التحقق من الرسالة', icon: 'pin', keep: true },
  { text: 'اسم قطّتي', icon: 'pics', keep: false },
  { text: 'رقم بطاقة البنك', icon: 'card', keep: true },
  { text: 'طعامي المفضل', icon: 'color', keep: false },
  { text: 'بصمة إصبعي', icon: 'finger', keep: true },
  { text: 'كتابي المفضل', icon: 'book', keep: false },
];

export function SpeedSort({ onFinish }: { onFinish: (score: number) => void }) {
  const deck = useMemo(() => [...SECRET_CARDS, ...MORE_CARDS, ...SECRET_CARDS, ...MORE_CARDS].sort(() => Math.random() - 0.5), []);
  const [i, setI] = useState(0);
  const [score, setScore] = useState(0);
  const [left, setLeft] = useState(30);
  const [flash, setFlash] = useState<'' | 'ok' | 'no'>('');
  const over = left <= 0 || i >= deck.length;
  useEffect(() => {
    if (over) {
      play('win');
      confetti(80);
      onFinish(score);
      return;
    }
    const t = setTimeout(() => setLeft((n) => n - 1), 1000);
    return () => clearTimeout(t);
  }, [left, over]); // eslint-disable-line react-hooks/exhaustive-deps
  const card = deck[i];
  const pick = (keep: boolean) => {
    if (over) return;
    const ok = keep === card.keep;
    play(ok ? 'right' : 'wrong');
    if (ok) setScore((s) => s + 1);
    setFlash(ok ? 'ok' : 'no');
    setTimeout(() => setFlash(''), 220);
    setI((n) => n + 1);
  };
  if (over)
    return (
      <div className="sm-reward" data-testid="speed-over">
        <ThingIcon id="trophy" size={90} />
        <h2>{score} بطاقة صحيحة</h2>
      </div>
    );
  return (
    <div className="sm-game" data-testid="speed-game">
      <div className="sm-weak-hud">
        <span className={`sm-arc-timer ${left <= 5 ? 'is-low' : ''}`}>
          <Timer size={18} aria-hidden="true" /> {left}
        </span>
        <span className="sm-pill sm-points">★ {score}</span>
      </div>
      <div className={`sm-bigcard sm-speed-card flash-${flash}`} key={i}>
        <ThingIcon id={card.icon} size={80} />
        <b>{card.text}</b>
      </div>
      <div className="sm-tf">
        <button type="button" className="sm-tf-no" onClick={() => pick(true)} data-testid="speed-keep">
          سرّ أحتفظ به
        </button>
        <button type="button" className="sm-tf-yes" onClick={() => pick(false)} data-testid="speed-share">
          عادي أشاركه
        </button>
      </div>
    </div>
  );
}

/* ───────── سباق كلمة السر — three strong passwords, each with a twist, in 90 seconds ───────── */

const RACE = [
  { need: 'تحتوي على اسم فاكهة بالإنجليزية', test: (p: string) => /apple|banana|lemon|orange|mango|grape|fig|olive|date|melon/i.test(p), hint: 'مثل: Lemon' },
  { need: 'تحتوي على الرمز #', test: (p: string) => p.includes('#'), hint: 'أضف # في أي مكان' },
  { need: 'تبدأ بحرف كبير وتنتهي برقم', test: (p: string) => /^[A-Z].*\d$/.test(p), hint: 'مثل: Sun...7' },
];

export function PasswordRace({ onFinish }: { onFinish: (rounds: number) => void }) {
  const [r, setR] = useState(0);
  const [pw, setPw] = useState('');
  const [left, setLeft] = useState(90);
  const over = left <= 0 || r >= RACE.length;
  const st = strengthOf(pw);
  const twist = RACE[Math.min(r, RACE.length - 1)];
  const ok = st.level === 3 && twist.test(pw);
  useEffect(() => {
    if (over) {
      if (r >= RACE.length) {
        confetti(140);
        praise(true, 'بطل السباق!');
      }
      onFinish(r);
      return;
    }
    const t = setTimeout(() => setLeft((n) => n - 1), 1000);
    return () => clearTimeout(t);
  }, [left, over]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!ok || over) return;
    play('win');
    const t = setTimeout(() => {
      setR((n) => n + 1);
      setPw('');
    }, 700);
    return () => clearTimeout(t);
  }, [ok]); // eslint-disable-line react-hooks/exhaustive-deps
  if (over)
    return (
      <div className="sm-reward" data-testid="race-over">
        <ThingIcon id="trophy" size={90} />
        <h2>
          {r} من {RACE.length} كلمات سر
        </h2>
      </div>
    );
  return (
    <div className="sm-game" data-testid="race-game">
      <div className="sm-weak-hud">
        <span className={`sm-arc-timer ${left <= 10 ? 'is-low' : ''}`}>
          <Timer size={18} aria-hidden="true" /> {left}
        </span>
        <span className="sm-pill sm-points">
          {r + 1}/{RACE.length}
        </span>
      </div>
      <h3 className="sm-game-title">اكتب كلمة سر قوية {twist.need}</h3>
      <p className="sm-small-note">{twist.hint} · لا تكتب كلمة سرك الحقيقية</p>
      <input className="sm-pw" dir="ltr" value={pw} onChange={(e) => setPw(e.target.value)} autoComplete="off" spellCheck={false} aria-label="كلمة سر للسباق" data-testid="race-input" />
      <div className="sm-checkchips">
        <span className={st.level === 3 ? 'is-ok' : ''}>{st.level === 3 ? '✓' : '○'} قوية</span>
        <span className={twist.test(pw) ? 'is-ok' : ''}>{twist.test(pw) ? '✓' : '○'} {twist.need}</span>
      </div>
      {ok && <p className="sm-say is-right">أحسنت! التالية…</p>}
    </div>
  );
}
