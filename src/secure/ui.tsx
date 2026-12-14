import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Lightbulb, RotateCcw, Type, Volume2, VolumeX, X } from 'lucide-react';
import { useSettings } from '../app/SettingsContext';
import { PICTURE_COUNT, PICTURES, type PictureId, type Question } from './content';
import { PictureIcon } from './art';
import { play, praise } from './fx';

/* ───────── read aloud (the device's Arabic voice, if it has one) ───────── */

function arabicVoice(): SpeechSynthesisVoice | null {
  if (typeof speechSynthesis === 'undefined') return null;
  return speechSynthesis.getVoices().find((v) => v.lang?.toLowerCase().startsWith('ar')) ?? null;
}

export function Speak({ text, label = 'استمع' }: { text: string; label?: string }) {
  const [on, setOn] = useState(false);
  const [missing, setMissing] = useState(false);
  useEffect(() => () => {
    if (typeof speechSynthesis !== 'undefined') speechSynthesis.cancel();
  }, []);
  if (typeof speechSynthesis === 'undefined') return null;
  const toggle = () => {
    if (on) {
      speechSynthesis.cancel();
      setOn(false);
      return;
    }
    const v = arabicVoice();
    if (!v) {
      setMissing(true);
      return;
    }
    const u = new SpeechSynthesisUtterance(text);
    u.voice = v;
    u.lang = v.lang;
    u.rate = 0.92;
    u.onend = () => setOn(false);
    u.onerror = () => setOn(false);
    speechSynthesis.cancel();
    speechSynthesis.speak(u);
    setOn(true);
  };
  return (
    <span className="sm-speak">
      <button type="button" className="sm-round sm-speak-btn" onClick={toggle} aria-pressed={on} aria-label={on ? 'إيقاف القراءة' : label} title={label} data-testid="speak">
        {on ? <VolumeX size={18} aria-hidden="true" /> : <Volume2 size={18} aria-hidden="true" />}
      </button>
      {missing && <span className="muted sm-small">لا يوجد صوت عربي على هذا الجهاز. اقرأ النص.</span>}
    </span>
  );
}

/* ───────── bigger text (A+) ───────── */

export function FontToggle() {
  const { settings, update } = useSettings();
  const next = settings.fontScale === 1 ? 1.15 : settings.fontScale === 1.15 ? 1.3 : 1;
  return (
    <button type="button" className="sm-round sm-font-btn" onClick={() => void update('fontScale', next)} aria-label={`حجم الخط: ${settings.fontScale === 1 ? 'عادي' : settings.fontScale === 1.15 ? 'كبير' : 'أكبر'}`} data-testid="font-toggle">
      <Type size={16} aria-hidden="true" />
    </button>
  );
}

/* ───────── one multiple-choice question with hint and retry ───────── */

export function QuestionCard({
  q,
  n,
  total,
  mode,
  onDone,
}: {
  q: Question;
  n: number;
  total: number;
  /** practice: hint and retry until right. test: one answer, no feedback until the end. */
  mode: 'practice' | 'test';
  onDone: (choice: number, firstTry: boolean) => void;
}) {
  const [picked, setPicked] = useState<number | null>(null);
  const [tries, setTries] = useState(0);
  const [showHint, setShowHint] = useState(false);
  const right = picked === q.answer;
  useEffect(() => {
    setPicked(null);
    setTries(0);
    setShowHint(false);
  }, [q.id]);
  const choose = (i: number) => {
    if (mode === 'test') {
      play('pop');
      onDone(i, true);
      return;
    }
    if (right) return;
    play(i === q.answer ? 'right' : 'wrong');
    praise(i === q.answer);
    setPicked(i);
    setTries((t) => t + 1);
    if (i !== q.answer) setShowHint(true);
  };
  return (
    <div className={`sm-q n-${q.options.length}`} data-testid="question">
      <div className="sm-q-head">
        <span className="sm-q-n">
          {total > 1 ? `سؤال ${n} من ${total}` : 'سؤال التحدي'}
        </span>
        <Speak text={`${q.text}. ${q.options.map((o, i) => `${i + 1}: ${o}`).join('. ')}`} />
      </div>
      <p className="sm-q-text">{q.text}</p>
      <div className="sm-options" role="radiogroup" aria-label={q.text}>
        {q.options.map((o, i) => {
          const state = mode === 'practice' && picked === i ? (i === q.answer ? 'is-right' : 'is-wrong') : '';
          return (
            <button key={i} type="button" role="radio" aria-checked={picked === i} className={`sm-option ${state}`} onClick={() => choose(i)} disabled={mode === 'practice' && right} data-testid={`option-${i}`}>
              <span className="sm-option-n">{['أ', 'ب', 'ج', 'د'][i]}</span>
              <span>{o}</span>
              {state === 'is-right' && <Check size={18} aria-hidden="true" />}
              {state === 'is-wrong' && <X size={18} aria-hidden="true" />}
            </button>
          );
        })}
      </div>
      {mode === 'practice' && showHint && !right && (
        <p className="sm-feedback is-hint" role="status" data-testid="hint">
          <Lightbulb size={18} aria-hidden="true" /> {q.hint || 'فكّر مرة ثانية!'} جرّب مرة أخرى.
        </p>
      )}
      {mode === 'practice' && right && (
        <div className="sm-feedback is-right" role="status" data-testid="explain">
          <p>
            <Check size={18} aria-hidden="true" /> {tries === 1 ? 'صح من أول مرة!' : 'أحسنت!'} {q.explain}
          </p>
          <button type="button" className="sm-cta" onClick={() => onDone(picked!, tries === 1)} data-testid="next-question">
            {n === total ? 'تابع' : 'السؤال التالي'}
          </button>
        </div>
      )}
    </div>
  );
}

/* ───────── picture password pad ───────── */

export function PicturePad({ onSubmit, busy, submitLabel = 'دخول', testId = 'picture-pad', reset = 0 }: { onSubmit: (picks: PictureId[]) => void; busy?: boolean; submitLabel?: string; testId?: string; reset?: number }) {
  const [picks, setPicks] = useState<PictureId[]>([]);
  useEffect(() => setPicks([]), [reset]);
  const order = useMemo(() => PICTURES.map((p) => p.id), []);
  const tap = (id: PictureId) => {
    if (busy) return;
    play('tap');
    setPicks((p) => (p.includes(id) ? p.filter((x) => x !== id) : p.length >= PICTURE_COUNT ? p : [...p, id]));
  };
  const ready = picks.length === PICTURE_COUNT;
  const submitRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (ready) submitRef.current?.focus();
  }, [ready]);
  return (
    <div className="sm-pad" data-testid={testId}>
      <div className="sm-slots" aria-live="polite">
        {Array.from({ length: PICTURE_COUNT }, (_, i) => (
          <span key={i} className={`sm-slot ${picks[i] ? 'is-full' : ''}`}>
            {picks[i] ? <PictureIcon id={picks[i]} size={40} label={PICTURES.find((p) => p.id === picks[i])!.label} /> : <b>{i + 1}</b>}
          </span>
        ))}
      </div>
      <div className="sm-pad-grid" role="group" aria-label="اختر صورتين بالترتيب">
        {order.map((id) => {
          const idx = picks.indexOf(id);
          const label = PICTURES.find((p) => p.id === id)!.label;
          return (
            <button key={id} type="button" className={`sm-pic ${idx >= 0 ? 'is-picked' : ''}`} onClick={() => tap(id)} aria-pressed={idx >= 0} aria-label={idx >= 0 ? `${label}، الصورة رقم ${idx + 1}` : label} data-testid={`pic-${id}`}>
              <PictureIcon id={id} size={52} />
              {idx >= 0 && <span className="sm-pic-n">{idx + 1}</span>}
            </button>
          );
        })}
      </div>
      <div className="sm-pad-actions">
        <button type="button" className="sm-btn-soft" onClick={() => setPicks([])} disabled={!picks.length || busy} data-testid="pad-clear">
          <RotateCcw size={16} aria-hidden="true" /> مسح
        </button>
        <button ref={submitRef} type="button" className="sm-cta" onClick={() => onSubmit(picks)} disabled={!ready || busy} data-testid="pad-submit">
          {busy ? 'لحظة…' : submitLabel}
        </button>
      </div>
    </div>
  );
}

export function Stars({ n, of = 3 }: { n: number; of?: number }) {
  return (
    <span className="sm-stars" aria-label={`${n} من ${of} نجوم`}>
      {Array.from({ length: of }, (_, i) => (
        <span key={i} className={i < n ? 'on' : ''} aria-hidden="true">
          ★
        </span>
      ))}
    </span>
  );
}
