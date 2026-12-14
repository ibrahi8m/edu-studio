import { useEffect, useState } from 'react';
import { Check, Copy, Download, Mic, Play, Square } from 'lucide-react';
import { useToast } from '../app/Toasts';
import { VOICE_LINES, voiceScript, voiceUrl } from './voice';
import { hasArabicVoice, hush, say } from './fx';

type State = 'unknown' | 'file' | 'none';

/** Teacher page: every line the app reads, whether it has a recorded clip, and the script to record. */
export function VoicesPage() {
  const toast = useToast();
  const [state, setState] = useState<Record<string, State>>({});
  const [playing, setPlaying] = useState<string | null>(null);
  useEffect(() => {
    let alive = true;
    (async () => {
      const next: Record<string, State> = {};
      for (const l of VOICE_LINES) {
        try {
          const r = await fetch(voiceUrl(l.id), { method: 'HEAD' });
          next[l.id] = r.ok && (r.headers.get('content-type') ?? '').includes('audio') ? 'file' : 'none';
        } catch {
          next[l.id] = 'none';
        }
      }
      if (alive) setState(next);
    })();
    return () => {
      alive = false;
      hush();
    };
  }, []);
  const files = Object.values(state).filter((s) => s === 'file').length;
  const groups = [...new Set(VOICE_LINES.map((l) => l.where))];
  const script = voiceScript();
  const download = () => {
    const url = URL.createObjectURL(new Blob(['﻿' + script], { type: 'text/plain;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = 'SECURE-ME-voice-script.txt';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  return (
    <div className="page sm-teacher" data-testid="page-voices">
      <header className="page-header">
        <div>
          <h1>الأصوات</h1>
          <p className="page-subtitle">
            {VOICE_LINES.length} جملة يقرؤها البرنامج للطالب. لكل جملة ملف صوتي باسمها؛ إذا لم يوجد الملف يقرأ صوت الجهاز العربي.
          </p>
        </div>
        <div className="sm-t-actions">
          <button type="button" className="btn btn-primary" onClick={download} data-testid="voice-download">
            <Download size={18} aria-hidden="true" /> تنزيل نص التسجيل
          </button>
          <button
            type="button"
            className="btn btn-ghost"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(script);
                toast({ message: 'نُسخ النص كاملًا.', tone: 'success' });
              } catch {
                toast({ message: 'تعذّر النسخ. استخدم «تنزيل».', tone: 'danger' });
              }
            }}
          >
            <Copy size={18} aria-hidden="true" /> نسخ النص
          </button>
        </div>
      </header>

      <section className="sm-stats">
        <div className="card sm-stat">
          <b>{VOICE_LINES.length}</b>
          <span>جملة في البرنامج</span>
        </div>
        <div className="card sm-stat">
          <b data-testid="voice-files">{files}</b>
          <span>لها ملف صوتي</span>
        </div>
        <div className="card sm-stat">
          <b>{hasArabicVoice() ? 'نعم' : 'لا'}</b>
          <span>صوت عربي على هذا الجهاز</span>
        </div>
      </section>

      <section className="card">
        <h2 className="card-title">
          <Mic size={18} aria-hidden="true" /> كيف أضيف الأصوات؟
        </h2>
        <ol className="sm-voice-steps">
          <li>نزّل «نص التسجيل». كل سطر فيه اسم ملف وجملة.</li>
          <li>سجّل كل جملة بصوتك، أو ولّدها بأداة صوت بالذكاء الاصطناعي (مثل Google AI Studio)، واحفظها بالاسم نفسه بصيغة mp3.</li>
          <li>ضع الملفات في مجلد اسمه voice وأرسله لإضافته إلى البرنامج. بعدها يعمل كل شيء دون إنترنت.</li>
        </ol>
      </section>

      {groups.map((g) => (
        <section key={g} className="card">
          <h2 className="card-title">{g}</h2>
          <ul className="sm-voice-list">
            {VOICE_LINES.filter((l) => l.where === g).map((l) => (
              <li key={l.id} data-testid="voice-line">
                <button
                  type="button"
                  className="icon-btn"
                  aria-label={playing === l.id ? 'إيقاف' : `تشغيل: ${l.text}`}
                  onClick={() => {
                    if (playing === l.id) {
                      hush();
                      setPlaying(null);
                      return;
                    }
                    say(l.text, l.id, true);
                    setPlaying(l.id);
                    window.setTimeout(() => setPlaying((p) => (p === l.id ? null : p)), Math.min(12000, 1500 + l.text.length * 90));
                  }}
                >
                  {playing === l.id ? <Square size={16} /> : <Play size={16} />}
                </button>
                <span className="t">{l.text}</span>
                <code dir="ltr">{l.id}.mp3</code>
                <span className={`pill ${state[l.id] === 'file' ? 'pill-success' : 'pill-neutral'}`}>
                  {state[l.id] === 'file' ? (
                    <>
                      <Check size={12} aria-hidden="true" /> ملف
                    </>
                  ) : state[l.id] === 'none' ? (
                    'صوت الجهاز'
                  ) : (
                    '…'
                  )}
                </span>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
