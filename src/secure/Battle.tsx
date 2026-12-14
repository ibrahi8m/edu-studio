import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Crown, Maximize2, Play, RotateCcw, Timer } from 'lucide-react';
import { POST_TEST, PRE_TEST, STATIONS, TIP_STATEMENTS, shuffled } from './content';
import { Tatreez, TeacherArt } from './art';
import { confetti, play } from './fx';

/* ───────── معركة الصف: a projector game for the whole class, on the teacher's device ───────── */

interface BQ {
  text: string;
  options: string[];
  answer: number;
  explain: string;
}

function bank(): BQ[] {
  const qs: BQ[] = [
    ...PRE_TEST.map((q) => ({ text: q.text, options: q.options, answer: q.answer, explain: q.explain })),
    ...POST_TEST.map((q) => ({ text: q.text, options: q.options, answer: q.answer, explain: q.explain })),
    ...STATIONS.map((s) => ({ text: s.check.text, options: s.check.options, answer: s.check.answer, explain: s.check.explain })),
    ...TIP_STATEMENTS.map((t) => ({ text: `صح أم خطأ: ${t.text}`, options: ['صح', 'خطأ'], answer: t.ok ? 0 : 1, explain: t.why })),
  ];
  return shuffled(qs).map((q) => {
    const from = shuffled(q.options.map((_, i) => i));
    return { ...q, options: from.map((i) => q.options[i]), answer: from.indexOf(q.answer) };
  });
}

const TEAM_COLORS = ['#1e7b4f', '#c8323c'];
const LETTERS = ['أ', 'ب', 'ج', 'د'];

function Castle({ name, score, max, color, active, win }: { name: string; score: number; max: number; color: string; active: boolean; win: boolean }) {
  const rows = Math.max(max, 1);
  return (
    <div className={`sm-bt-castle ${active ? 'is-active' : ''} ${win ? 'is-win' : ''}`} style={{ '--c': color } as React.CSSProperties}>
      {win && <Crown className="crown" size={44} aria-hidden="true" />}
      <div className="flag" aria-hidden="true" />
      <div className="tower" aria-hidden="true">
        {Array.from({ length: rows }, (_, i) => (
          <span key={i} className={i < score ? 'on' : ''} style={{ animationDelay: `${i * 30}ms` }} />
        ))}
      </div>
      <b className="name">{name}</b>
      <span className="score" data-testid="team-score">
        {score}
      </span>
    </div>
  );
}

export function BattlePage() {
  const [teams, setTeams] = useState(['فريق الزيتون', 'فريق البرتقال']);
  const [count, setCount] = useState(10);
  const [seconds, setSeconds] = useState(30);
  const [phase, setPhase] = useState<'setup' | 'play' | 'end'>('setup');
  const [qs, setQs] = useState<BQ[]>([]);
  const [i, setI] = useState(0);
  const [turn, setTurn] = useState(0);
  const [score, setScore] = useState([0, 0]);
  const [picked, setPicked] = useState<number | null>(null);
  const [left, setLeft] = useState(seconds);
  const per = Math.ceil(count / 2);
  const q = qs[i];

  const start = () => {
    setQs(bank().slice(0, count));
    setI(0);
    setTurn(0);
    setScore([0, 0]);
    setPicked(null);
    setLeft(seconds);
    setPhase('play');
    play('whoosh');
  };
  const choose = (k: number) => {
    if (picked !== null || !q) return;
    setPicked(k);
    if (k === q.answer) {
      play('win');
      setScore((s) => s.map((v, t) => (t === turn ? v + 1 : v)));
    } else play('wrong');
  };
  const next = () => {
    if (i + 1 >= qs.length) {
      setPhase('end');
      play('win');
      confetti(260);
      return;
    }
    setI(i + 1);
    setTurn((t) => 1 - t);
    setPicked(null);
    setLeft(seconds);
    play('pop');
  };

  // the clock
  useEffect(() => {
    if (phase !== 'play' || picked !== null) return;
    if (left <= 0) {
      setPicked(-1);
      play('wrong');
      return;
    }
    const t = setTimeout(() => {
      setLeft((n) => n - 1);
      if (left <= 6) play('tap');
    }, 1000);
    return () => clearTimeout(t);
  }, [phase, left, picked]); // eslint-disable-line react-hooks/exhaustive-deps

  // keys for the presenter: 1–4 answer, Space/Enter next
  useEffect(() => {
    if (phase !== 'play') return;
    const onKey = (e: KeyboardEvent) => {
      const n = Number(e.key);
      if (n >= 1 && n <= (q?.options.length ?? 0)) choose(n - 1);
      if ((e.key === ' ' || e.key === 'Enter') && picked !== null) {
        e.preventDefault();
        next();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const winner = score[0] === score[1] ? -1 : score[0] > score[1] ? 0 : 1;
  const ring = useMemo(() => 2 * Math.PI * 34, []);

  return (
    <main className="sm-battle" data-testid="page-battle">
      <Tatreez className="top" />
      <header className="sm-bt-bar">
        <Link to="/" className="sm-bt-ghost" aria-label="رجوع إلى لوحة الصف">
          <ArrowRight size={18} aria-hidden="true" /> لوحة الصف
        </Link>
        <b>معركة الصف</b>
        <button
          type="button"
          className="sm-bt-ghost"
          onClick={() => {
            const el = document.documentElement;
            if (document.fullscreenElement) void document.exitFullscreen?.();
            else void el.requestFullscreen?.().catch(() => undefined);
          }}
        >
          <Maximize2 size={18} aria-hidden="true" /> ملء الشاشة
        </button>
      </header>

      {phase === 'setup' && (
        <section className="sm-bt-setup">
          <div className="sm-bt-intro">
            <TeacherArt size={170} />
            <div>
              <h1>معركة الصف</h1>
              <p>اعرضها على البروجكتر. الصف فريقان، والفريق الذي يجيب صحيحًا يبني طابقًا في قلعته. القلعة الأعلى تفوز!</p>
            </div>
          </div>
          <div className="sm-bt-form">
            {teams.map((t, k) => (
              <label key={k} className="sm-bt-field" style={{ '--c': TEAM_COLORS[k] } as React.CSSProperties}>
                <span>الفريق {k + 1}</span>
                <input value={t} maxLength={24} onChange={(e) => setTeams((x) => x.map((v, j) => (j === k ? e.target.value : v)))} data-testid={`team-${k}`} />
              </label>
            ))}
            <div className="sm-bt-field">
              <span>عدد الأسئلة</span>
              <div className="sm-bt-seg">
                {[6, 10, 14].map((n) => (
                  <button key={n} type="button" aria-pressed={count === n} onClick={() => setCount(n)}>
                    {n}
                  </button>
                ))}
              </div>
            </div>
            <div className="sm-bt-field">
              <span>وقت السؤال</span>
              <div className="sm-bt-seg">
                {[20, 30, 45].map((n) => (
                  <button key={n} type="button" aria-pressed={seconds === n} onClick={() => setSeconds(n)}>
                    {n} ث
                  </button>
                ))}
              </div>
            </div>
          </div>
          <button type="button" className="sm-cover-go" onClick={start} data-testid="battle-start">
            <Play size={22} fill="currentColor" aria-hidden="true" /> ابدأ المعركة
          </button>
          <p className="sm-bt-keys">للعرض: المفاتيح 1–4 للإجابة، والمسافة للسؤال التالي.</p>
        </section>
      )}

      {phase === 'play' && q && (
        <section className="sm-bt-arena">
          <Castle name={teams[0]} score={score[0]} max={per} color={TEAM_COLORS[0]} active={turn === 0} win={false} />
          <div className="sm-bt-center" key={i}>
            <div className="sm-bt-meta">
              <span className="sm-bt-turn" style={{ background: TEAM_COLORS[turn] }} data-testid="battle-turn">
                دور {teams[turn]}
              </span>
              <span>
                سؤال {i + 1} من {qs.length}
              </span>
              <span className={`sm-bt-clock ${left <= 5 ? 'is-low' : ''}`} aria-label={`${left} ثانية`}>
                <svg viewBox="0 0 80 80" aria-hidden="true">
                  <circle cx="40" cy="40" r="34" className="bg" />
                  <circle cx="40" cy="40" r="34" className="fg" style={{ strokeDasharray: ring, strokeDashoffset: ring * (1 - left / seconds) }} />
                </svg>
                <b>{left}</b>
                <Timer size={14} aria-hidden="true" />
              </span>
            </div>
            <h2 className="sm-bt-q" data-testid="battle-q">
              {q.text}
            </h2>
            <div className={`sm-bt-options n-${q.options.length}`}>
              {q.options.map((o, k) => {
                const cls = picked === null ? '' : k === q.answer ? 'is-right' : k === picked ? 'is-wrong' : 'is-dim';
                return (
                  <button key={o} type="button" className={`sm-bt-opt ${cls}`} onClick={() => choose(k)} disabled={picked !== null} data-testid={`battle-opt-${k}`}>
                    <span className="l">{LETTERS[k]}</span>
                    <span>{o}</span>
                  </button>
                );
              })}
            </div>
            {picked !== null && (
              <div className={`sm-bt-result ${picked === q.answer ? 'ok' : 'no'}`} data-testid="battle-result">
                <b>{picked === q.answer ? `أحسنتم يا ${teams[turn]}! طابق جديد` : picked === -1 ? 'انتهى الوقت!' : 'إجابة غير صحيحة'}</b>
                <span>{q.explain}</span>
                <button type="button" className="sm-cta" onClick={next} data-testid="battle-next">
                  {i + 1 >= qs.length ? 'النتيجة' : 'السؤال التالي'}
                </button>
              </div>
            )}
          </div>
          <Castle name={teams[1]} score={score[1]} max={per} color={TEAM_COLORS[1]} active={turn === 1} win={false} />
        </section>
      )}

      {phase === 'end' && (
        <section className="sm-bt-end" data-testid="battle-end">
          <div className="sm-bt-arena final">
            <Castle name={teams[0]} score={score[0]} max={per} color={TEAM_COLORS[0]} active={false} win={winner === 0} />
            <div className="sm-bt-center">
              <h1>{winner === -1 ? 'تعادل! كلاكما حارس' : `فاز ${teams[winner]}!`}</h1>
              <p className="sm-bt-final">
                {score[0]} : {score[1]}
              </p>
              <button type="button" className="sm-cover-go" onClick={() => setPhase('setup')} data-testid="battle-again">
                <RotateCcw size={20} aria-hidden="true" /> معركة جديدة
              </button>
            </div>
            <Castle name={teams[1]} score={score[1]} max={per} color={TEAM_COLORS[1]} active={false} win={winner === 1} />
          </div>
        </section>
      )}
      <Tatreez className="bottom" />
    </main>
  );
}
