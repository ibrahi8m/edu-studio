import { useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, BookOpen, CheckCircle2, Hand, Lightbulb, Rocket, Sparkles } from 'lucide-react';
import { STATIONS, STATION_BY_ID, type StationId } from './content';
import { updateMine, useMyRecord } from './progress';
import { Guard, StationArt } from './art';
import { QuestionCard, Speak, Stars } from './ui';
import { prePaths } from './Journey';
import { AlibabaActivity, FactoryActivity, IdentityActivity, KeysActivity, MessageActivity, PicturesActivity, SecretsActivity } from './activities';

type Tab = 'learn' | 'try' | 'check';

/** A fresh page (tabs, answers) for every station. */
export function StationRoute() {
  const { id } = useParams();
  return <StationPage key={id} />;
}

function StationPage() {
  const { id } = useParams();
  const st = STATION_BY_ID[id as StationId];
  const r = useMyRecord();
  const [tab, setTab] = useState<Tab>('learn');
  const [tried, setTried] = useState(false);
  const [qi, setQi] = useState(0);
  const [firsts, setFirsts] = useState<boolean[]>([]);
  if (!st) return <Navigate to="/learn" replace />;
  if (!r?.pre) return <Navigate to="/learn/pre" replace />;
  const path = prePaths(r)?.[st.skill] ?? 'normal';
  const res = r.stations[st.id];
  const idx = STATIONS.findIndex((s) => s.id === st.id);
  const next = STATIONS[idx + 1];
  const prev = STATIONS[idx - 1];
  const finished = qi >= st.check.length;

  const onAnswer = (_c: number, first: boolean) => {
    const f = [...firsts, first];
    setFirsts(f);
    if (qi + 1 >= st.check.length) {
      const correct = f.filter(Boolean).length;
      updateMine((rec) => {
        const old = rec.stations[st.id];
        rec.stations[st.id] = { done: true, correct: Math.max(old?.correct ?? 0, correct), at: Date.now() };
      });
    }
    setQi(qi + 1);
  };

  const Activity = { secrets: SecretsActivity, identity: IdentityActivity, keys: KeysActivity, alibaba: AlibabaActivity, factory: FactoryActivity, pictures: PicturesActivity, message: MessageActivity }[st.id];

  return (
    <div className="sm-page" data-testid={`page-station-${st.id}`}>
      <header className="sm-station-head">
        <div className="sm-station-head-art">
          <StationArt id={st.id} />
        </div>
        <div>
          <p className="sm-kicker">
            المحطة {st.n} من {STATIONS.length} · {st.page}
            {res?.done && (
              <>
                {' · '}
                <Stars n={res.correct} />
              </>
            )}
          </p>
          <h1>{st.title}</h1>
          <p className="muted">{st.goal}</p>
        </div>
      </header>

      <div className="segmented sm-tabs" role="tablist" aria-label="أقسام المحطة">
        {(
          [
            ['learn', 'تعلّم', BookOpen],
            ['try', 'جرّب', Hand],
            ['check', 'تحقّق', CheckCircle2],
          ] as const
        ).map(([k, label, Icon]) => (
          <button key={k} type="button" role="tab" aria-selected={tab === k} className={tab === k ? 'is-active' : ''} onClick={() => setTab(k)} data-testid={`tab-${k}`}>
            <Icon size={16} aria-hidden="true" /> {label}
          </button>
        ))}
      </div>

      {tab === 'learn' && (
        <section className="card sm-learn" data-testid="learn">
          <div className="sm-learn-guard">
            <Guard size={76} mood="happy" />
            <Speak text={st.learn.join(' ')} label="استمع للشرح" />
          </div>
          <ul className="sm-learn-list">
            {st.learn.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
          {path === 'support' && (
            <p className="sm-box is-support" data-testid="support-box">
              <Lightbulb size={18} aria-hidden="true" /> {st.support}
            </p>
          )}
          {path === 'enrich' && (
            <p className="sm-box is-enrich" data-testid="enrich-box">
              <Rocket size={18} aria-hidden="true" /> {st.enrich}
            </p>
          )}
          <button type="button" className="btn btn-primary btn-lg" onClick={() => setTab('try')} data-testid="to-try">
            <Hand size={18} aria-hidden="true" /> جرّب بنفسك
          </button>
        </section>
      )}

      {tab === 'try' && (
        <section className="card sm-try" data-testid="try">
          <Activity onDone={() => setTried(true)} />
          <button type="button" className={`btn btn-lg ${tried ? 'btn-primary' : 'btn-ghost'}`} onClick={() => setTab('check')} data-testid="to-check">
            <CheckCircle2 size={18} aria-hidden="true" /> إلى سؤالَي التحقق
          </button>
        </section>
      )}

      {tab === 'check' &&
        (!finished ? (
          <QuestionCard key={st.check[qi].id} q={st.check[qi]} n={qi + 1} total={st.check.length} mode="practice" onDone={onAnswer} />
        ) : (
          <section className="card sm-result" data-testid="station-done">
            <Guard size={96} mood="cheer" />
            <h2>أنهيت المحطة {st.n}!</h2>
            <p>
              صحيحة من أول مرة: {firsts.filter(Boolean).length} من {st.check.length} <Stars n={firsts.filter(Boolean).length} />
            </p>
            {next ? (
              <Link to={`/learn/station/${next.id}`} className="btn btn-primary btn-lg" data-testid="next-station" onClick={() => { setTab('learn'); setQi(0); setFirsts([]); setTried(false); }}>
                <Sparkles size={18} aria-hidden="true" /> المحطة {next.n}: {next.title}
              </Link>
            ) : (
              <Link to="/learn/post" className="btn btn-primary btn-lg" data-testid="to-post">
                <Sparkles size={18} aria-hidden="true" /> إلى اختبار «احمِ نفسك»
              </Link>
            )}
            <Link to="/learn" className="btn btn-ghost">
              خريطة الرحلة
            </Link>
          </section>
        ))}

      <nav className="sm-station-nav" aria-label="المحطات">
        {prev ? (
          <Link to={`/learn/station/${prev.id}`} className="btn btn-ghost" onClick={() => { setTab('learn'); setQi(0); setFirsts([]); }}>
            <ArrowRight size={16} aria-hidden="true" /> السابق
          </Link>
        ) : (
          <span />
        )}
        <Link to="/learn" className="btn btn-ghost">
          الخريطة
        </Link>
        {next ? (
          <Link to={`/learn/station/${next.id}`} className="btn btn-ghost" onClick={() => { setTab('learn'); setQi(0); setFirsts([]); }}>
            التالي <ArrowLeft size={16} aria-hidden="true" />
          </Link>
        ) : (
          <span />
        )}
      </nav>
    </div>
  );
}
