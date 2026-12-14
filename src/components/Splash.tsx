import { useEffect, useRef } from 'react';
import { TeacherArt, Tatreez } from '../secure/art';

const DURATION = 1800;

export function Splash({ onDone, ownerName }: { onDone: () => void; ownerName: string }) {
  const btn = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const t = window.setTimeout(onDone, DURATION);
    btn.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') onDone();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener('keydown', onKey);
    };
  }, [onDone]);

  return (
    <div className="splash sm-splash" role="dialog" aria-modal="true" aria-label="شاشة البداية" data-testid="splash">
      <Tatreez className="top" />
      <div className="sm-splash-in">
        <div className="sm-splash-art" aria-label={`${ownerName}، صاحب المشروع`}>
          <span className="ring" aria-hidden="true" />
          <TeacherArt size={190} />
        </div>
        <span className="sm-splash-en" dir="ltr">
          IBRAHI8M <b>SECURE ME</b>
        </span>
        <h1>حارس المعلومات</h1>
        <p>مهمة تفاعلية في أمن وحماية المعلومات</p>
        <span className="sm-splash-bar" aria-hidden="true">
          <span style={{ animationDuration: `${DURATION}ms` }} />
        </span>
      </div>
      <button ref={btn} type="button" className="splash-skip sm-splash-skip" onClick={onDone}>
        تخطي
      </button>
      <Tatreez className="bottom" />
    </div>
  );
}
