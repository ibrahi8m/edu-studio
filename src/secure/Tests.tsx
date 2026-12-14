import { useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { Award, Check, Play, RotateCcw, X } from 'lucide-react';
import { POST_PASS, POST_TEST, PRE_TEST, STATIONS, shuffleOptions, shuffled, type Question } from './content';
import { allStationsDone, updateMine, useMyRecord } from './progress';
import { Guard, TeacherArt } from './art';
import { QuestionCard, Speak } from './ui';
import { VOICE_BY_ID } from './voice';
import { ThingIcon } from './icons';
import { confetti, play, praise, say } from './fx';
import { PageNav } from './Mission';

/**
 * Runs a test with the questions and their options in a new random order each time.
 * Answers are stored against the original question and option, so scoring and the teacher's view never change.
 */
function useRunner(questions: Question[], onFinish: (answers: (number | null)[]) => void) {
  const deal = () => shuffled(questions.map((_, i) => i)).map((qi) => ({ qi, ...shuffleOptions(questions[qi]) }));
  const [plan, setPlan] = useState(deal);
  const [i, setI] = useState(0);
  const [answers, setAnswers] = useState<(number | null)[]>(() => questions.map(() => null));
  const answer = (choice: number) => {
    const step = plan[i];
    const n = [...answers];
    n[step.qi] = step.from[choice];
    setAnswers(n);
    if (i + 1 >= questions.length) onFinish(n);
    setI(i + 1);
  };
  return {
    i,
    q: plan[i]?.q,
    answers,
    answer,
    done: i >= questions.length,
    reset: () => {
      setPlan(deal());
      setI(0);
      setAnswers(questions.map(() => null));
    },
  };
}

/* ───────── «بوابة الحارس»: two quick questions, then the gate opens ───────── */

export function PreTestPage() {
  const r = useMyRecord();
  const [opening, setOpening] = useState(false);
  const run = useRunner(PRE_TEST, (answers) => {
    updateMine((rec) => {
      rec.pre = { answers, at: Date.now() };
    });
    setOpening(true);
  });
  useEffect(() => {
    if (opening) {
      play('unlock');
      const t = setTimeout(() => {
        play('win');
        confetti(120);
      }, 700);
      return () => clearTimeout(t);
    }
  }, [opening]);
  if (r?.pre && !opening) return <GateOpen />;
  if (opening) return <GateOpen animate />;
  return (
    <div className="sm-station" style={{ '--c': '#2f7bff' } as React.CSSProperties} data-testid="page-pre">
      <div className="sm-gate-hero">
        <TeacherArt size={110} />
        <div className="sm-bubble">
          <b>بوابة الحارس</b>
          <span>سؤالان فقط لنبدأ. لا تقلق!</span>
        </div>
        <Speak text={VOICE_BY_ID['pre-intro'].text} id="pre-intro" label="استمع إلى المعلم" />
      </div>
      <section className="sm-play">
        <QuestionCard key={run.q.id} q={run.q} n={run.i + 1} total={PRE_TEST.length} mode="test" onDone={(c) => run.answer(c)} />
      </section>
    </div>
  );
}

function GateOpen({ animate = false }: { animate?: boolean }) {
  return (
    <div className="sm-station" style={{ '--c': '#2f7bff' } as React.CSSProperties} data-testid="pre-result">
      <section className="sm-reward">
        <div className={`sm-big-gate ${animate ? 'is-opening' : 'is-open'}`} aria-hidden="true">
          <span className="l" />
          <span className="r" />
          <span className="glow" />
        </div>
        <Guard size={110} mood="cheer" className="sm-jump" />
        <h2>انفتحت البوابة!</h2>
        <p className="sm-idea">{STATIONS.length} محطات و{STATIONS.length} أوسمة بانتظارك. اجمع النجوم!</p>
        <div className="sm-reward-actions">
          <Link to="/learn/goals" className="sm-cta" data-testid="go-goals">
            <Play size={20} fill="currentColor" aria-hidden="true" /> أهداف المهمة
          </Link>
          <Link to="/learn" className="sm-btn-soft">
            الخريطة
          </Link>
        </div>
      </section>
    </div>
  );
}

/* ───────── قلعة «احمِ نفسك»: the final five ───────── */

export function PostTestPage() {
  const r = useMyRecord();
  const [retake, setRetake] = useState(false);
  const run = useRunner(POST_TEST, (answers) => {
    const score = answers.filter((a, i) => a === POST_TEST[i].answer).length;
    updateMine((rec) => {
      rec.post = { answers, score, at: Date.now(), attempts: (rec.post?.attempts ?? 0) + 1 };
    });
    setRetake(false);
  });
  if (!allStationsDone(r)) return <Navigate to="/learn" replace />;
  if (r?.post && !retake) return <PostResult answers={r.post.answers} onRetake={() => { setRetake(true); run.reset(); }} />;
  if (run.done) return null;
  return (
    <div className="sm-station" style={{ '--c': '#7c8db5' } as React.CSSProperties} data-testid="page-post">
      <div className="sm-gate-hero">
        <ThingIcon id="castle" size={84} />
        <div className="sm-bubble">
          <b>قلعة «احمِ نفسك»</b>
          <span>
            {POST_TEST.length} أسئلة. أجب {POST_PASS} صح لتصبح بطلًا!
          </span>
        </div>
        <Speak text={VOICE_BY_ID['post-intro'].text} id="post-intro" label="استمع إلى المعلم" />
      </div>
      <div className="sm-castle-bar" aria-hidden="true">
        {POST_TEST.map((_, k) => (
          <span key={k} className={k < run.i ? 'is-done' : k === run.i ? 'is-now' : ''} />
        ))}
      </div>
      <section className="sm-play">
        <QuestionCard key={run.q.id + run.i} q={run.q} n={run.i + 1} total={POST_TEST.length} mode="test" onDone={(c) => run.answer(c)} />
      </section>
    </div>
  );
}

function PostResult({ answers, onRetake }: { answers: (number | null)[]; onRetake: () => void }) {
  const score = answers.filter((a, i) => a === POST_TEST[i].answer).length;
  const passed = score >= POST_PASS;
  useEffect(() => {
    if (passed) {
      play('win');
      confetti(220);
      praise(true, 'برافو!', 'bravo');
    } else say('قريب! حاول مرة ثانية، أنت تستطيع.', 'retry-final');
  }, [passed]);
  return (
    <div className="sm-station" style={{ '--c': passed ? '#ffb347' : '#7c8db5' } as React.CSSProperties} data-testid="post-result">
      <section className="sm-reward">
        <Guard size={120} mood={passed ? 'cheer' : 'happy'} className="sm-jump" />
        {passed && <p className="sm-bravo" aria-hidden="true">برافو!</p>}
        <h2 data-testid="post-score">
          {score} من {POST_TEST.length}
        </h2>
        <p className={`sm-idea ${passed ? 'sm-pass' : 'sm-retry'}`}>{passed ? 'أنت بطل! صرت حارس معلوماتك.' : `قريب! تحتاج ${POST_PASS} من ${POST_TEST.length}. جرّب مرة ثانية.`}</p>
        <div className="sm-review-dots">
          {POST_TEST.map((q, i) => {
            const ok = answers[i] === q.answer;
            return (
              <details key={q.id} className={ok ? 'is-right' : 'is-wrong'}>
                <summary>
                  {ok ? <Check size={18} aria-hidden="true" /> : <X size={18} aria-hidden="true" />} {i + 1}
                </summary>
                <p>
                  <b>{q.text}</b>
                  <br />
                  الصحيح: {q.options[q.answer]}. {q.explain}
                </p>
              </details>
            );
          })}
        </div>
        <div className="sm-reward-actions">
          <Link to="/learn/certificate" className="sm-cta" data-testid="go-certificate">
            <Award size={20} aria-hidden="true" /> {passed ? 'شهادة البطل' : 'شهادة المشاركة'}
          </Link>
          <button type="button" className="sm-btn-soft" onClick={onRetake} data-testid="retake">
            <RotateCcw size={16} aria-hidden="true" /> أعد المحاولة
          </button>
        </div>
      </section>
      <PageNav />
    </div>
  );
}
