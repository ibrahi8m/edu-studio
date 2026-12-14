import { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { Award, Check, RotateCcw, ShieldCheck, X } from 'lucide-react';
import { POST_PASS, POST_TEST, PRE_TEST, SKILL_LABEL, SKILLS, STATIONS, pathFor, skillScores, type Question } from './content';
import { allStationsDone, updateMine, useMyRecord } from './progress';
import { Guard } from './art';
import { QuestionCard } from './ui';

function useRunner(questions: Question[], onFinish: (answers: (number | null)[]) => void) {
  const [i, setI] = useState(0);
  const [answers, setAnswers] = useState<(number | null)[]>(() => questions.map(() => null));
  const answer = (choice: number) => {
    const n = [...answers];
    n[i] = choice;
    setAnswers(n);
    if (i + 1 >= questions.length) onFinish(n);
    setI(i + 1);
  };
  return { i, answers, answer, done: i >= questions.length, reset: () => { setI(0); setAnswers(questions.map(() => null)); } };
}

/* ───────── «بوابة الحارس»: the pre-test ───────── */

export function PreTestPage() {
  const r = useMyRecord();
  const run = useRunner(PRE_TEST, (answers) =>
    updateMine((rec) => {
      rec.pre = { answers, at: Date.now() };
    }),
  );
  if (r?.pre) return <PreResult answers={r.pre.answers} />;
  if (run.done) return <PreResult answers={run.answers} />;
  return (
    <div className="sm-page sm-narrow" data-testid="page-pre">
      <header className="sm-test-head">
        <Guard size={84} mood="think" />
        <div>
          <h1>بوابة الحارس</h1>
          <p className="muted">8 أسئلة قصيرة لتعرف من أين تبدأ. لا يوجد وقت محدد، ولا بأس إن لم تعرف الإجابة.</p>
        </div>
      </header>
      <QuestionCard key={PRE_TEST[run.i].id} q={PRE_TEST[run.i]} n={run.i + 1} total={PRE_TEST.length} mode="test" onDone={(c) => run.answer(c)} />
    </div>
  );
}

function PreResult({ answers }: { answers: (number | null)[] }) {
  const sc = skillScores(PRE_TEST, answers);
  return (
    <div className="sm-page sm-narrow" data-testid="pre-result">
      <section className="card sm-result">
        <Guard size={96} mood="cheer" />
        <h1>عرفنا من أين تبدأ!</h1>
        <p className="muted">رتّبنا لك الرحلة حسب إجاباتك:</p>
        <ul className="sm-skill-list">
          {SKILLS.map((s) => {
            const p = pathFor(sc[s.id].right, sc[s.id].total);
            return (
              <li key={s.id}>
                <span>{s.label}</span>
                <span className="muted">
                  {sc[s.id].right} من {sc[s.id].total}
                </span>
                <span className={`sm-path is-${p}`}>{p === 'support' ? 'مسار دعم' : p === 'enrich' ? 'مسار إثراء' : 'مسار عادي'}</span>
              </li>
            );
          })}
        </ul>
        <Link to={`/learn/station/${STATIONS[0].id}`} className="btn btn-primary btn-lg" data-testid="go-station-1">
          <ShieldCheck size={18} aria-hidden="true" /> إلى المحطة الأولى
        </Link>
        <Link to="/learn" className="btn btn-ghost">
          خريطة الرحلة
        </Link>
      </section>
    </div>
  );
}

/* ───────── «احمِ نفسك»: the post-test ───────── */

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
    <div className="sm-page sm-narrow" data-testid="page-post">
      <header className="sm-test-head">
        <Guard size={84} mood="think" />
        <div>
          <h1>اختبار «احمِ نفسك»</h1>
          <p className="muted">
            {POST_TEST.length} أسئلة على كل ما تعلمته. الإتقان {POST_PASS} من {POST_TEST.length}. ستظهر الإجابات والتفسيرات في النهاية.
          </p>
        </div>
      </header>
      <QuestionCard key={POST_TEST[run.i].id} q={POST_TEST[run.i]} n={run.i + 1} total={POST_TEST.length} mode="test" onDone={(c) => run.answer(c)} />
    </div>
  );
}

function PostResult({ answers, onRetake }: { answers: (number | null)[]; onRetake: () => void }) {
  const score = answers.filter((a, i) => a === POST_TEST[i].answer).length;
  const passed = score >= POST_PASS;
  const sc = skillScores(POST_TEST, answers);
  const weak = SKILLS.filter((s) => sc[s.id].right < sc[s.id].total);
  return (
    <div className="sm-page sm-narrow" data-testid="post-result">
      <section className="card sm-result">
        <Guard size={96} mood={passed ? 'cheer' : 'happy'} />
        <h1 data-testid="post-score">
          {score} من {POST_TEST.length}
        </h1>
        <p className={passed ? 'sm-pass' : 'sm-retry'}>{passed ? 'أتقنت الدرس! أنت حارس معلوماتك.' : `قريب! الإتقان ${POST_PASS} من ${POST_TEST.length}. راجع المحطات ثم حاول مرة أخرى.`}</p>
        <div className="sm-result-actions">
          <Link to="/learn/certificate" className="btn btn-primary btn-lg" data-testid="go-certificate">
            <Award size={18} aria-hidden="true" /> {passed ? 'شهادة الإتقان' : 'شهادة المشاركة'}
          </Link>
          <button type="button" className="btn btn-ghost" onClick={onRetake} data-testid="retake">
            <RotateCcw size={16} aria-hidden="true" /> أعد الاختبار
          </button>
        </div>
        {!passed && weak.length > 0 && (
          <div className="sm-review-links">
            <p>راجع هذه المحطات:</p>
            {STATIONS.filter((s) => weak.some((w) => w.id === s.skill)).map((s) => (
              <Link key={s.id} to={`/learn/station/${s.id}`} className="sm-chip-link">
                {s.n}. {s.title}
              </Link>
            ))}
          </div>
        )}
      </section>
      <h2 className="sm-h2">مراجعة الإجابات</h2>
      <ol className="sm-review">
        {POST_TEST.map((q, i) => {
          const ok = answers[i] === q.answer;
          return (
            <li key={q.id} className={`card ${ok ? 'is-right' : 'is-wrong'}`}>
              <p>
                {ok ? <Check size={18} aria-hidden="true" /> : <X size={18} aria-hidden="true" />} <b>{q.text}</b>
              </p>
              <p className="sm-small">
                {!ok && (
                  <>
                    إجابتك: {answers[i] == null ? '—' : q.options[answers[i]!]} ·{' '}
                  </>
                )}
                الصحيحة: <b>{q.options[q.answer]}</b>
              </p>
              <p className="muted sm-small">
                {q.explain} ({SKILL_LABEL[q.skill]})
              </p>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
