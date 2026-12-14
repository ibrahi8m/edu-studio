import { useEffect, useMemo, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import QRCode from 'qrcode';
import { Copy, Printer, RotateCcw, ShieldCheck, Sparkles } from 'lucide-react';
import { useAuth } from '../auth/session';
import { FACTOR_ITEMS, PASSWORD_ROUND, POST_PASS, POST_TEST, STATIONS } from './content';
import { encodeRecord, totalStars, updateMine, useMyRecord } from './progress';
import { Guard, Seal } from './art';
import { KeysGame } from './games';
import { ScamHunter, SCAM_TOTAL } from './ScamHunter';
import { PasswordRace, SpeedSort } from './Arcade';
import { STATION_ICON, ThingIcon } from './icons';
import { confetti, play, say } from './fx';
import { PageNav } from './Mission';
import { PRODUCT } from './brand';

/* ───────── ساحة الألعاب ───────── */

type GameId = 'weak' | 'factors' | 'scam' | 'speed' | 'race';
const GAMES: { id: GameId; icon: string; title: string; sub: string; c: string }[] = [
  { id: 'scam', icon: 'chat', title: 'صائد الاحتيال', sub: 'اكشف 5 علامات خطر في كل رسالة مزيفة', c: '#c8323c' },
  { id: 'weak', icon: 'lock', title: 'اصطد الكلمة الضعيفة', sub: '3 قلوب. لا تدع الضعيفة تمر!', c: '#13457a' },
  { id: 'speed', icon: 'chest', title: 'سرّ أم لا؟', sub: '30 ثانية: صنّف أسرع ما تستطيع', c: '#b07d12' },
  { id: 'race', icon: 'gear', title: 'سباق كلمة السر', sub: '3 كلمات سر قوية في 90 ثانية', c: '#0e7c86' },
  { id: 'factors', icon: 'keys', title: 'سلال المفاتيح', sub: 'أعرفه؟ أملكه؟ فيّ؟', c: '#1e7b4f' },
];

export function GamesPage() {
  const r = useMyRecord();
  const [game, setGame] = useState<GameId | null>(null);
  if (!r?.pre) return <Navigate to="/learn/pre" replace />;
  const best = (id: GameId) => {
    const v = r.games[id];
    if (v == null) return null;
    if (id === 'factors') return `${v} من ${FACTOR_ITEMS.length}`;
    if (id === 'scam') return `${v} من ${SCAM_TOTAL}`;
    if (id === 'race') return `${v} من 3`;
    return String(v);
  };
  const save = (id: GameId, v: number) => updateMine((rec) => (rec.games[id] = Math.max(rec.games[id] ?? 0, v)));
  const back = (
    <button type="button" className="sm-btn-soft sm-center" onClick={() => setGame(null)} data-testid="games-back">
      عالم الألعاب
    </button>
  );
  return (
    <div className="sm-lesson" data-testid="page-games">
      <header className="sm-pagehead">
        <span className="sm-kicker">العب وتعلّم</span>
        <h1>عالم الألعاب</h1>
        <p>{GAMES.length} ألعاب. كل لعبة تزيد نقاطك في حقيبة الإنجازات.</p>
      </header>
      {!game && (
        <div className="sm-arcade">
          {GAMES.map((g, k) => (
            <button key={g.id} type="button" className="sm-arcade-card" style={{ '--c': g.c, animationDelay: `${k * 60}ms` } as React.CSSProperties} onClick={() => { play('pop'); setGame(g.id); }} data-testid={`game-${g.id}`}>
              <ThingIcon id={g.icon} size={64} />
              <b>{g.title}</b>
              <span>{g.sub}</span>
              {best(g.id) && <em>أفضل نتيجة: {best(g.id)}</em>}
            </button>
          ))}
        </div>
      )}
      {game === 'weak' && <WeakGame onExit={() => setGame(null)} />}
      {game === 'factors' && (
        <section className="sm-play" data-testid="factors-game">
          <KeysGame
            onFinish={(score) => {
              save('factors', Math.round(score * FACTOR_ITEMS.length));
              play('win');
              confetti(100);
              setGame(null);
            }}
          />
        </section>
      )}
      {game === 'scam' && (
        <section className="sm-play">
          <ScamHunter onFinish={(found) => { save('scam', found); setGame(null); }} />
        </section>
      )}
      {game === 'speed' && (
        <section className="sm-play">
          <SpeedSort onFinish={(n) => save('speed', n)} />
          {back}
        </section>
      )}
      {game === 'race' && (
        <section className="sm-play">
          <PasswordRace onFinish={(n) => save('race', n)} />
          {back}
        </section>
      )}
      <Link to="/learn" className="sm-btn-soft sm-center">
        مقر المهمة
      </Link>
    </div>
  );
}

/** Passwords drop one by one; tap «ضعيفة» or «قوية» before they land. Three hearts. */
function WeakGame({ onExit }: { onExit: () => void }) {
  const round = useMemo(() => [...PASSWORD_ROUND].sort(() => Math.random() - 0.5), []);
  const [i, setI] = useState(0);
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [last, setLast] = useState<{ ok: boolean; why: string } | null>(null);
  const done = i >= round.length || lives <= 0;
  useEffect(() => {
    if (!done) return;
    updateMine((r) => (r.games.weak = Math.max(r.games.weak ?? 0, score)));
    play(lives > 0 ? 'win' : 'wrong');
    if (lives > 0) confetti(120);
  }, [done]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (done) return;
    const t = setTimeout(() => answer(null), 6000);
    return () => clearTimeout(t);
  }, [i, done]); // eslint-disable-line react-hooks/exhaustive-deps
  if (done)
    return (
      <section className="sm-reward" data-testid="game-over">
        <ThingIcon id="trophy" size={96} />
        <h2>
          {score} من {round.length}
        </h2>
        <p className="sm-idea">{lives > 0 ? 'رائع! عينك قوية.' : 'خلصت القلوب! جرّب مرة ثانية.'}</p>
        <button type="button" className="sm-cta" onClick={onExit}>
          العودة إلى الساحة
        </button>
      </section>
    );
  const cur = round[i];
  function answer(strong: boolean | null) {
    const ok = strong === cur.strong;
    play(ok ? 'right' : 'wrong');
    if (ok) setScore((s) => s + 1);
    else setLives((l) => l - 1);
    setLast({ ok, why: `${cur.pw}: ${cur.strong ? 'قوية' : 'ضعيفة'}. ${cur.why}` });
    setI((n) => n + 1);
  }
  return (
    <section className="sm-play sm-weak" data-testid="weak-game">
      <div className="sm-weak-hud">
        <span className="sm-hearts" aria-label={`${lives} قلوب`}>
          {[0, 1, 2].map((k) => (
            <span key={k} className={k < lives ? 'on' : ''} aria-hidden="true">
              ♥
            </span>
          ))}
        </span>
        <span className="sm-pill sm-points">
          ★ {score}
        </span>
      </div>
      <div className="sm-sky-lane">
        <p key={i} className="sm-pw-drop" dir="ltr" data-testid="weak-pw">
          {cur.pw}
        </p>
      </div>
      <div className="sm-tf">
        <button type="button" className="sm-tf-no" onClick={() => answer(false)} data-testid="say-weak">
          ضعيفة
        </button>
        <button type="button" className="sm-tf-yes" onClick={() => answer(true)} data-testid="say-strong">
          قوية
        </button>
      </div>
      {last && <p className={`sm-say ${last.ok ? 'is-right' : 'is-wrong'}`}>{last.ok ? '✓ ' : '✗ '}{last.why}</p>}
    </section>
  );
}

/* ───────── the certificate, with the QR code for the teacher ───────── */

export function CertificatePage() {
  const r = useMyRecord();
  const { user } = useAuth();
  const [qr, setQr] = useState('');
  const [copied, setCopied] = useState(false);
  const code = useMemo(() => (r ? encodeRecord(r) : ''), [r]);
  useEffect(() => {
    if (!code) return;
    QRCode.toDataURL(code, { errorCorrectionLevel: 'M', margin: 1, width: 280, color: { dark: '#10264a', light: '#ffffff' } })
      .then(setQr)
      .catch(() => setQr(''));
  }, [code]);
  if (!r?.post) return <Navigate to="/learn" replace />;
  const passed = r.post.score >= POST_PASS;
  return <Certificate r={r} passed={passed} qr={qr} code={code} copied={copied} setCopied={setCopied} name={r.name || user?.displayName || ''} />;
}

function Certificate({ r, passed, qr, code, copied, setCopied, name }: { r: NonNullable<ReturnType<typeof useMyRecord>>; passed: boolean; qr: string; code: string; copied: boolean; setCopied: (v: boolean) => void; name: string }) {
  useEffect(() => {
    if (!passed) return;
    confetti(200);
    play('win');
    say('مبروك! لقد حصلت على شهادتك.', 'certificate');
  }, [passed]);
  if (!r.post) return null;
  const date = new Date(r.post.at).toLocaleDateString('ar-PS-u-nu-latn', { year: 'numeric', month: 'long', day: 'numeric' });
  return (
    <div className="sm-station sm-cert-page" style={{ '--c': '#ffb347' } as React.CSSProperties} data-testid="page-certificate">
      <article className={`sm-cert ${passed ? 'is-mastery' : ''}`} data-testid="certificate">
        <div className="sm-cert-top">
          <Seal size={96} />
          <div>
            <p className="sm-cert-kind">{passed ? 'شهادة إتقان' : 'شهادة مشاركة'}</p>
            <h1>حارس المعلومات</h1>
          </div>
        </div>
        <p className="sm-cert-line">تشهد رحلة {PRODUCT} بأن</p>
        <p className="sm-cert-name" data-testid="cert-name">
          {name}
        </p>
        <p className="sm-cert-line">{passed ? 'أتقن' : 'شارك في'} درس «أمن وحماية المعلومات» في التكنولوجيا للصف السادس، بنتيجة</p>
        <p className="sm-cert-score">
          {r.post.score} من {POST_TEST.length}
        </p>
        <ul className="sm-cert-badges" aria-label={`${totalStars(r)} نجمة`}>
          {STATIONS.map((s) => (
            <li key={s.id} title={s.badge}>
              <ThingIcon id={STATION_ICON[s.id]} size={34} />
              <span>{'★'.repeat(r.stations[s.id]?.stars ?? 0)}</span>
            </li>
          ))}
        </ul>
        <p className="sm-cert-foot">
          {date} · إعداد: إبراهيم سمير الخطيب · إشراف: أ.د. مجدي عقل
        </p>
      </article>
      <div className="sm-reward-actions sm-no-print">
        <button type="button" className="sm-cta" onClick={() => window.print()} data-testid="print-certificate">
          <Printer size={18} aria-hidden="true" /> طباعة أو حفظ PDF
        </button>
        {!passed && (
          <Link to="/learn/post" className="btn btn-ghost">
            <RotateCcw size={16} aria-hidden="true" /> أعد الاختبار
          </Link>
        )}
      </div>
      <section className="sm-panel sm-qr sm-no-print" data-testid="result-qr">
        <h2 className="sm-h3">
          <ShieldCheck size={18} aria-hidden="true" /> أرِ معلمك هذا الرمز
        </h2>
        <p className="muted sm-small">إذا كان معلمك يتابع الصف من جهاز آخر، يمسح الرمز فتصله نتيجتك دون إنترنت. الرمز فيه نتائجك فقط: لا كلمة سر ولا صور.</p>
        {qr ? <img src={qr} alt="رمز QR بنتائجك" width={240} height={240} data-testid="qr-image" /> : <p className="muted">جارٍ تجهيز الرمز…</p>}
        <button
          type="button"
          className="btn btn-ghost btn-sm"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(code);
              setCopied(true);
            } catch {
              setCopied(false);
            }
          }}
          data-testid="copy-code"
        >
          <Copy size={15} aria-hidden="true" /> {copied ? 'نُسخ النص' : 'نسخ الرمز كنص'}
        </button>
      </section>
      <div className="sm-no-print">
        <PageNav />
      </div>
      <Link to="/learn/creator" className="sm-btn-soft sm-no-print" data-testid="to-creator">
        <Sparkles size={16} aria-hidden="true" /> إلى ركن المبدع
      </Link>
    </div>
  );
}

/* ───────── ركن المبدع: a safety tip becomes an image prompt ───────── */

function posterPrompt(tip: string) {
  return [
    'Create an educational awareness poster for 11-12 year old students about online safety and protecting personal information.',
    `Main Arabic headline, written exactly and clearly in correct Arabic script, right-to-left: «${tip}»`,
    'Style: friendly flat vector illustration, bright cheerful colors (navy blue, sky blue, mint green, warm yellow), clean layout, large readable Arabic text, a smiling cartoon shield character as a guide.',
    'Show children using a computer or phone safely at school or at home, with simple icons of a lock, a key and a shield.',
    'Aspect ratio 4:5 (portrait). No real logos, no brand names, no scary images, no extra text besides the headline.',
  ].join('\n');
}

export function CreatorPage() {
  const r = useMyRecord();
  const [tip, setTip] = useState('');
  const [copied, setCopied] = useState(false);
  const [saved, setSaved] = useState(false);
  if (!r?.post) return <Navigate to="/learn" replace />;
  const clean = tip.trim().slice(0, 90);
  const prompt = clean ? posterPrompt(clean) : '';
  return (
    <div className="sm-station" style={{ '--c': '#ffb347' } as React.CSSProperties} data-testid="page-creator">
      <div className="sm-gate-hero">
        <Guard size={84} mood="happy" className="sm-bob" />
        <div className="sm-bubble">
          <b>ركن المبدع</b>
          <span>اكتب نصيحة لزملائك، ونصنع منها ملصقًا بالذكاء الاصطناعي (مع معلمك).</span>
        </div>
      </div>
      <section className="sm-panel">
        <label className="field">
          <span className="field-label">نصيحتي (حتى 90 حرفًا):</span>
          <input className="input input-lg" value={tip} onChange={(e) => { setTip(e.target.value); setSaved(false); }} placeholder="مثال: كلمة سرّك مثل فرشاة أسنانك، لا تشاركها مع أحد" maxLength={90} data-testid="tip-input" />
        </label>
        {prompt && (
          <>
            <pre className="sm-prompt" dir="ltr" data-testid="tip-prompt">
              {prompt}
            </pre>
            <div className="sm-result-actions">
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  updateMine((rec) => {
                    rec.tips = [{ text: clean, at: Date.now() }, ...rec.tips.filter((t) => t.text !== clean)].slice(0, 5);
                  });
                  setSaved(true);
                }}
                data-testid="tip-save"
              >
                <ShieldCheck size={16} aria-hidden="true" /> {saved ? 'حُفظت لمعلمك' : 'احفظ النصيحة لمعلمك'}
              </button>
              <button
                type="button"
                className="btn btn-ghost"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(prompt);
                    setCopied(true);
                  } catch {
                    setCopied(false);
                  }
                }}
                data-testid="tip-copy"
              >
                <Copy size={16} aria-hidden="true" /> {copied ? 'نُسخ البرومبت' : 'نسخ البرومبت'}
              </button>
            </div>
          </>
        )}
      </section>
      {r.tips.length > 0 && (
        <section className="sm-panel">
          <h2 className="sm-h3">نصائحي المحفوظة</h2>
          <ul>
            {r.tips.map((t) => (
              <li key={t.at}>{t.text}</li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
