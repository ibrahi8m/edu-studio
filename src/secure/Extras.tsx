import { useEffect, useMemo, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import QRCode from 'qrcode';
import { Copy, Gamepad2, Printer, RotateCcw, ShieldCheck, Sparkles, Trophy } from 'lucide-react';
import { useAuth } from '../auth/session';
import { FACTOR_ITEMS, PASSWORD_ROUND, POST_PASS, POST_TEST, SKILLS, skillScores } from './content';
import { encodeRecord, updateMine, useMyRecord } from './progress';
import { Guard, Seal } from './art';
import { FactorSorter } from './activities';
import { PRODUCT } from './brand';

/* ───────── ساحة الألعاب ───────── */

export function GamesPage() {
  const r = useMyRecord();
  const [game, setGame] = useState<'weak' | 'factors' | null>(null);
  if (!r?.pre) return <Navigate to="/learn/pre" replace />;
  return (
    <div className="sm-page sm-narrow" data-testid="page-games">
      <header className="sm-test-head">
        <Guard size={84} mood="cheer" />
        <div>
          <h1>ساحة الألعاب</h1>
          <p className="muted">لعبتان بلا وقت محدد. أفضل نتيجة لك تُحفظ.</p>
        </div>
      </header>
      {!game && (
        <div className="sm-games">
          <button type="button" className="card sm-game" onClick={() => setGame('weak')} data-testid="game-weak">
            <Gamepad2 size={28} aria-hidden="true" />
            <b>اصطد كلمة السر الضعيفة</b>
            <span className="muted">قرّر لكل كلمة: ضعيفة أم قوية؟</span>
            {r.games.weak != null && (
              <span className="sm-small">
                أفضل نتيجة: {r.games.weak} من {PASSWORD_ROUND.length}
              </span>
            )}
          </button>
          <button type="button" className="card sm-game" onClick={() => setGame('factors')} data-testid="game-factors">
            <Gamepad2 size={28} aria-hidden="true" />
            <b>أعرفه أم أملكه أم فيّ؟</b>
            <span className="muted">صنّف وسائل التحقق بسرعة.</span>
            {r.games.factors != null && (
              <span className="sm-small">
                أفضل نتيجة: {r.games.factors} من {FACTOR_ITEMS.length}
              </span>
            )}
          </button>
        </div>
      )}
      {game === 'weak' && <WeakGame onExit={() => setGame(null)} />}
      {game === 'factors' && <FactorsGame onExit={() => setGame(null)} />}
    </div>
  );
}

function WeakGame({ onExit }: { onExit: () => void }) {
  const round = useMemo(() => [...PASSWORD_ROUND].sort(() => Math.random() - 0.5), []);
  const [i, setI] = useState(0);
  const [score, setScore] = useState(0);
  const [last, setLast] = useState<{ ok: boolean; why: string } | null>(null);
  const done = i >= round.length;
  useEffect(() => {
    if (done) updateMine((r) => (r.games.weak = Math.max(r.games.weak ?? 0, score)));
  }, [done, score]);
  if (done)
    return (
      <section className="card sm-result" data-testid="game-over">
        <Trophy size={40} aria-hidden="true" />
        <h2>
          {score} من {round.length}
        </h2>
        <button type="button" className="btn btn-primary" onClick={onExit}>
          العودة إلى الألعاب
        </button>
      </section>
    );
  const cur = round[i];
  const answer = (strong: boolean) => {
    const ok = strong === cur.strong;
    if (ok) setScore((s) => s + 1);
    setLast({ ok, why: `${cur.pw}: ${cur.strong ? 'قوية' : 'ضعيفة'}، ${cur.why}` });
    setI(i + 1);
  };
  return (
    <section className="card sm-weak" data-testid="weak-game">
      <p className="sm-small">
        {i + 1} / {round.length} · النقاط: {score}
      </p>
      <p className="sm-pw-big" dir="ltr" data-testid="weak-pw">
        {cur.pw}
      </p>
      <div className="sm-result-actions">
        <button type="button" className="btn btn-lg sm-btn-weak" onClick={() => answer(false)} data-testid="say-weak">
          ضعيفة
        </button>
        <button type="button" className="btn btn-lg sm-btn-strong" onClick={() => answer(true)} data-testid="say-strong">
          قوية
        </button>
      </div>
      {last && <p className={`sm-feedback ${last.ok ? 'is-right' : 'is-hint'}`}>{last.ok ? '✓ صحيح. ' : '✗ ليس تمامًا. '}{last.why}</p>}
    </section>
  );
}

function FactorsGame({ onExit }: { onExit: () => void }) {
  const items = useMemo(() => [...FACTOR_ITEMS].sort(() => Math.random() - 0.5), []);
  const [done, setDone] = useState(false);
  return (
    <section className="card" data-testid="factors-game">
      <FactorSorter
        items={items}
        testId="factors-sorter"
        onDone={(right = 0) => {
          if (done) return;
          setDone(true);
          updateMine((r) => (r.games.factors = Math.max(r.games.factors ?? 0, right)));
        }}
      />
      <button type="button" className="btn btn-primary" onClick={onExit}>
        العودة إلى الألعاب
      </button>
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
  const sc = skillScores(POST_TEST, r.post.answers);
  const date = new Date(r.post.at).toLocaleDateString('ar-PS-u-nu-latn', { year: 'numeric', month: 'long', day: 'numeric' });
  return (
    <div className="sm-page sm-narrow" data-testid="page-certificate">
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
          {r.name || user?.displayName}
        </p>
        <p className="sm-cert-line">{passed ? 'أتقن' : 'شارك في'} درس «أمن وحماية المعلومات» في التكنولوجيا للصف السادس، بنتيجة</p>
        <p className="sm-cert-score">
          {r.post.score} من {POST_TEST.length}
        </p>
        <ul className="sm-cert-skills">
          {SKILLS.map((s) => (
            <li key={s.id}>
              {s.label}: {sc[s.id].right}/{sc[s.id].total}
            </li>
          ))}
        </ul>
        <p className="sm-cert-foot">
          {date} · إعداد: إبراهيم سمير الخطيب · إشراف: أ.د. مجدي عقل
        </p>
      </article>
      <div className="sm-result-actions sm-no-print">
        <button type="button" className="btn btn-primary btn-lg" onClick={() => window.print()} data-testid="print-certificate">
          <Printer size={18} aria-hidden="true" /> طباعة أو حفظ PDF
        </button>
        {!passed && (
          <Link to="/learn/post" className="btn btn-ghost">
            <RotateCcw size={16} aria-hidden="true" /> أعد الاختبار
          </Link>
        )}
      </div>
      <section className="card sm-qr sm-no-print" data-testid="result-qr">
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
      <Link to="/learn/creator" className="btn btn-ghost sm-no-print">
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
    <div className="sm-page sm-narrow" data-testid="page-creator">
      <header className="sm-test-head">
        <Guard size={84} mood="happy" />
        <div>
          <h1>ركن المبدع</h1>
          <p className="muted">اكتب نصيحة أمان قصيرة لزملائك. نحوّلها إلى برومبت يصمم منه الذكاء الاصطناعي ملصقًا توعويًا (ChatGPT أو Gemini، بمساعدة معلمك).</p>
        </div>
      </header>
      <section className="card">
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
        <section className="card">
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
