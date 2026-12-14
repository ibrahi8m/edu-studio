import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import { play } from './fx';

/* ───────── page changes: a different entrance each time, a curtain between lesson steps, and a sound ───────── */

const STYLES = ['turn', 'slide', 'zoom', 'flip', 'iris', 'rise', 'swing'] as const;
type Style = (typeof STYLES)[number];

function pick(prev: Style): Style {
  const pool = STYLES.filter((s) => s !== prev);
  return pool[Math.floor(Math.random() * pool.length)];
}

/** Wraps the routed page. `curtain` paths get a sweeping curtain (the lesson steps). */
export function PageFx({ children, curtain = () => false }: { children: ReactNode; curtain?: (path: string) => boolean }) {
  const { pathname } = useLocation();
  const first = useRef(true);
  const [style, setStyle] = useState<Style>('rise');
  const styleRef = useRef<Style>('rise');
  const [sweep, setSweep] = useState(0);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    const next = pick(styleRef.current);
    styleRef.current = next;
    setStyle(next);
    if (curtain(pathname)) {
      setSweep((n) => n + 1);
      play('fx-curtain');
      window.setTimeout(() => play(`fx-${next}`), 520);
    } else play(`fx-${next}`);
  }, [pathname]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <>
      {sweep > 0 && (
        <div key={sweep} className="sm-curtain" aria-hidden="true">
          <span className="a" />
          <span className="b" />
          <span className="mark">
            <svg viewBox="0 0 64 64" width="64" height="64">
              <path d="M32 4L56 13V31C56 46 45 55 32 60C19 55 8 46 8 31V13Z" fill="#16b8c9" />
              <path d="M22 32l7 7 14-15" stroke="#0b1f3a" strokeWidth="6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
        </div>
      )}
      <div key={pathname} className={`sm-turn fx-${style}`} data-fx={style}>
        {children}
      </div>
    </>
  );
}
