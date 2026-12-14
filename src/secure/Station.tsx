import { useEffect, useMemo, useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import { Map, Play, RotateCcw } from 'lucide-react';
import { STATIONS, STATION_BY_ID, shuffleOptions, type StationId } from './content';
import { updateMine, useMyRecord } from './progress';
import { Guard, StationArt } from './art';
import { QuestionCard, Speak, Stars } from './ui';
import { STATION_COLOR, STATION_ICON, ThingIcon } from './icons';
import { confetti, play, praise, say } from './fx';
import { PageNav } from './Mission';
import { CaveGame, ChatGame, FactoryGame, GateGame, KeysGame, PicturesGame, SecretsGame, type GameProps } from './games';

type Phase = 'intro' | 'game' | 'check' | 'reward';

const GAMES: Record<StationId, (p: GameProps) => JSX.Element> = {
  secrets: SecretsGame,
  identity: GateGame,
  keys: KeysGame,
  alibaba: CaveGame,
  factory: FactoryGame,
  pictures: PicturesGame,
  message: ChatGame,
};

/** A fresh page for every station. */
export function StationRoute() {
  const { id } = useParams();
  return <StationPage key={id} />;
}

function StationPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const st = STATION_BY_ID[id as StationId];
  const r = useMyRecord();
  const [phase, setPhase] = useState<Phase>('intro');
  const [line, setLine] = useState(0);
  const [gameScore, setGameScore] = useState(0);
  const [stars, setStars] = useState(0);
  const check = useMemo(() => (st ? shuffleOptions(st.check).q : null)!, [st]);
  useEffect(() => {
    if (phase === 'reward') {
      play('win');
      confetti(160);
      if (st) say(`أحسنت! حصلت على وسام ${st.badge}. ${st.idea}`, `st-${st.id}-win`);
    }
  }, [phase]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (phase === 'intro' && st && line > 0) say(st.lines[line], `st-${st.id}-${line + 1}`);
    if (phase === 'check' && st) say(st.check.text, `st-${st.id}-q`);
  }, [line, phase]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!st) return <Navigate to="/learn" replace />;
  if (!r?.pre) return <Navigate to="/learn/pre" replace />;
  const idx = STATIONS.findIndex((s) => s.id === st.id);
  const prev = STATIONS[idx - 1];
  if (prev && !r.stations[prev.id]?.done && !r.stations[st.id]?.done) return <Navigate to="/learn" replace />;
  const next = STATIONS[idx + 1];
  const Game = GAMES[st.id];
  const color = STATION_COLOR[st.id];

  const finish = (firstTry: boolean) => {
    const s = 1 + (gameScore >= 0.7 ? 1 : 0) + (firstTry ? 1 : 0);
    setStars(s);
    updateMine((rec) => {
      const old = rec.stations[st.id];
      rec.stations[st.id] = { done: true, stars: Math.max(old?.stars ?? 0, s), at: Date.now() };
    });
    setPhase('reward');
  };

  return (
    <div className="sm-station" style={{ '--c': color } as React.CSSProperties} data-testid={`page-station-${st.id}`}>
      <div className="sm-station-top">
        <Link to="/learn" className="sm-round" aria-label="الخريطة" data-testid="back-map">
          <Map size={18} />
        </Link>
        <span className="sm-station-badge">
          <ThingIcon id={STATION_ICON[st.id]} size={30} />
          <b>
            {st.n}. {st.title}
          </b>
        </span>
        <ol className="sm-phases" aria-label="مراحل المحطة">
          {(['intro', 'game', 'check', 'reward'] as Phase[]).map((p, k) => (
            <li key={p} className={p === phase ? 'is-now' : (['intro', 'game', 'check', 'reward'] as Phase[]).indexOf(phase) > k ? 'is-done' : ''}>
              {['شاهد', 'العب', 'تحدَّ', 'فُز'][k]}
            </li>
          ))}
        </ol>
      </div>

      {phase === 'intro' && (
        <section className="sm-scene" data-testid="station-intro">
          <div className="sm-scene-art">
            <StationArt id={st.id} />
          </div>
          <div className="sm-scene-talk">
            <Guard size={96} mood={line === 0 ? 'wave' : 'think'} className="sm-bob" />
            <div className="sm-bubble big" key={line}>
              <span>{st.lines[line]}</span>
              <Speak text={st.lines[line]} id={`st-${st.id}-${line + 1}`} />
            </div>
          </div>
          <div className="sm-scene-actions">
            {line === 0 ? (
              <button type="button" className="sm-cta" onClick={() => { play('pop'); setLine(1); }} data-testid="intro-next">
                التالي
              </button>
            ) : (
              <button type="button" className="sm-cta" onClick={() => { play('whoosh'); setPhase('game'); }} data-testid="start-game">
                <Play size={20} fill="currentColor" aria-hidden="true" /> هيا نلعب!
              </button>
            )}
            {line === 0 && (
              <button type="button" className="sm-link" onClick={() => setPhase('game')} data-testid="skip-intro">
                تخطَّ
              </button>
            )}
          </div>
          <p className="sm-page-ref">الكتاب {st.page}</p>
        </section>
      )}

      {phase === 'game' && (
        <section className="sm-play" data-testid="station-game">
          <Game
            onFinish={(score) => {
              setGameScore(score);
              praise(score >= 0.7, score >= 0.7 ? undefined : 'جيد! الآن سؤال التحدي');
              play('whoosh');
              setPhase('check');
            }}
          />
        </section>
      )}

      {phase === 'check' && (
        <section className="sm-play" data-testid="station-check">
          <QuestionCard q={check} n={1} total={1} mode="practice" onDone={(_c, first) => finish(first)} />
        </section>
      )}

      {phase === 'reward' && (
        <section className="sm-reward" data-testid="station-reward">
          <div className="sm-reward-burst" aria-hidden="true" />
          <Guard size={120} mood="cheer" className="sm-jump" />
          <h2>أحسنت!</h2>
          <div className="sm-reward-stars" data-testid="reward-stars">
            <Stars n={stars} />
          </div>
          <div className="sm-badge-won">
            <ThingIcon id={STATION_ICON[st.id]} size={46} />
            <span>
              حصلت على وسام <b>{st.badge}</b>
            </span>
          </div>
          <p className="sm-idea">💡 {st.idea}</p>
          <div className="sm-reward-actions">
            {next ? (
              <button type="button" className="sm-cta" onClick={() => navigate(`/learn/station/${next.id}`)} data-testid="next-station">
                <Play size={20} fill="currentColor" aria-hidden="true" /> المحطة التالية
              </button>
            ) : (
              <button type="button" className="sm-cta" onClick={() => navigate('/learn/map')} data-testid="to-post">
                <Play size={20} fill="currentColor" aria-hidden="true" /> خريطة الدرس
              </button>
            )}
            <button type="button" className="sm-btn-soft" onClick={() => { setPhase('intro'); setLine(0); }} data-testid="replay">
              <RotateCcw size={16} aria-hidden="true" /> العب مرة ثانية
            </button>
            <Link to="/learn" className="sm-btn-soft" data-testid="station-to-map">
              <Map size={16} aria-hidden="true" /> الخريطة
            </Link>
          </div>
        </section>
      )}
      <PageNav ready={!!r.stations[st.id]?.done} />
    </div>
  );
}
