import { useEffect, useRef } from 'react';
import { BrandGlyph, Wordmark } from './Brand';
import { TeacherArt } from '../secure/art';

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
    <div className="splash" role="dialog" aria-modal="true" aria-label="شاشة البداية" data-testid="splash">
      <div className="splash-grid" aria-hidden="true" />
      <div className="splash-inner">
        <div className="splash-teacher" aria-label={`${ownerName}، صاحب المشروع`}>
          <TeacherArt size={220} />
        </div>
        <div className="splash-brand">
          <BrandGlyph height={84} className="splash-glyph" />
          <Wordmark size="xl" />
          <span className="splash-product" dir="ltr">SECURE ME</span>
          <span className="splash-slogan" dir="ltr">Learn. Protect. Stay safe.</span>
          <span className="splash-ar">رحلة تفاعلية في أمن وحماية المعلومات</span>
          <span className="splash-progress" aria-hidden="true">
            <span style={{ animationDuration: `${DURATION}ms` }} />
          </span>
        </div>
      </div>
      <button ref={btn} type="button" className="splash-skip" onClick={onDone}>
        تخطي
      </button>
    </div>
  );
}
