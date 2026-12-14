import { useEffect, useState } from 'react';
import { Intro } from './Intro';
import { usePrefs } from './prefs';
import { Link } from 'react-router-dom';
import { Gamepad2, GraduationCap, KeyRound, Music, Play, ShieldCheck, Trophy, Volume2, VolumeX, Wind } from 'lucide-react';
import { useAuth } from '../auth/session';
import { homeFor } from '../auth/types';
import { useSettings } from '../app/SettingsContext';
import { useAudio } from '../audio/AudioControl';
import { play as playMusic, stop as stopMusic } from '../audio/engine';
import { TeamPhoto, Tatreez } from './art';
import { ThingIcon } from './icons';
import { hush, play, say, useTalking } from './fx';
import { VOICE_BY_ID } from './voice';

const TITLE = 'حارس المعلومات';

/** The cover: the first thing anyone sees, before signing in. */
const seen = (k: string) => {
  try {
    return !!sessionStorage.getItem(k);
  } catch {
    return true;
  }
};
const mark = (k: string) => {
  try {
    sessionStorage.setItem(k, '1');
  } catch {
    /* ignore */
  }
};

export function CoverPage() {
  const { user } = useAuth();
  const prefs = usePrefs();
  const [intro, setIntro] = useState(() => prefs.intro && !seen('secureme.intro'));
  const { settings, update } = useSettings();
  const music = useAudio();
  const [typed, setTyped] = useState(0);
  const calm = settings.motion === 'reduce';
  useEffect(() => {
    if (typed >= TITLE.length) return;
    const t = setTimeout(() => setTyped((n) => n + 1), calm ? 0 : 70);
    return () => clearTimeout(t);
  }, [typed, calm]);
  const musicOn = music.transport === 'playing';
  const talking = useTalking() === 'cover-welcome';
  useEffect(() => () => hush(), []);
  return (
    <main className={`sm-cover ${calm ? 'is-calm' : ''}`} data-testid="page-cover">
      {intro && (
        <Intro
          onDone={() => {
            mark('secureme.intro');
            setIntro(false);
          }}
        />
      )}
      <Tatreez className="top" />
      <div className="sm-cover-sky" aria-hidden="true">
        <span className="glow g1" />
        <span className="glow g2" />
        <span className="grid" />
        {Array.from({ length: 14 }, (_, i) => (
          <span key={i} className="bit" style={{ insetInlineStart: `${(i * 7.3) % 100}%`, animationDelay: `${(i * 0.7) % 6}s`, animationDuration: `${7 + (i % 5)}s` }}>
            {i % 3 === 0 ? '1' : i % 3 === 1 ? '0' : '•'}
          </span>
        ))}
      </div>

      <div className="sm-cover-tools">
        <button type="button" className="sm-cover-chip" onClick={() => (musicOn ? stopMusic() : playMusic('tech', settings.musicVolume || 0.35))} aria-pressed={musicOn} data-testid="cover-music">
          <Music size={16} aria-hidden="true" /> {musicOn ? 'إيقاف الموسيقى' : 'تشغيل الموسيقى'}
        </button>
        <button type="button" className={`sm-cover-chip ${talking ? 'is-on' : ''}`} onClick={() => (talking ? hush() : say(VOICE_BY_ID['cover-welcome'].text, 'cover-welcome', true))} aria-pressed={talking} data-testid="cover-voice">
          {talking ? <VolumeX size={16} aria-hidden="true" /> : <Volume2 size={16} aria-hidden="true" />} {talking ? 'إيقاف الصوت' : 'ترحيب المعلم'}
        </button>
        <button type="button" className="sm-cover-chip" onClick={() => void update('motion', calm ? 'system' : 'reduce')} aria-pressed={calm} data-testid="cover-calm">
          <Wind size={16} aria-hidden="true" /> حركة هادئة
        </button>
      </div>

      <section className="sm-cover-main">
        <div className="sm-cover-text">
          <span className="sm-cover-grade">التكنولوجيا · الصف السادس الفلسطيني · الوحدة الثانية</span>
          <h1 aria-label={TITLE}>
            <span aria-hidden="true">{TITLE.slice(0, typed)}</span>
            <i className="caret" aria-hidden="true" />
          </h1>
          <p className="sm-cover-en" dir="ltr">
            IBRAHI8M <b>SECURE ME</b>
          </p>
          <p className="sm-cover-sub">من كلمة السر إلى الأمان: مهمة تفاعلية في أمن وحماية المعلومات</p>
          <dl className="sm-cover-credits">
            <div>
              <dt>إعداد</dt>
              <dd>إبراهيم سمير الخطيب</dd>
            </div>
            <div>
              <dt>إشراف الأستاذ الدكتور</dt>
              <dd>مجدي سعيد عقل</dd>
            </div>
          </dl>
          <div className="sm-cover-actions">
            {user ? (
              <Link to={homeFor(user.role)} className="sm-cover-go" data-testid="cover-continue" onClick={() => play('whoosh')}>
                <Play size={20} fill="currentColor" aria-hidden="true" /> {user.role === 'student' ? `تابع المهمة يا ${(user.learnerName || user.displayName).split(' ')[0]}` : `تابع: ${user.displayName}`}
              </Link>
            ) : (
              <Link to="/start" className="sm-cover-go" data-testid="cover-start" onClick={() => play('whoosh')}>
                <Play size={20} fill="currentColor" aria-hidden="true" /> ابدأ المهمة
              </Link>
            )}
            {user?.role === 'student' ? null : user ? (
              <Link to="/start" className="sm-cover-ghost" data-testid="cover-start">
                <Play size={17} aria-hidden="true" /> مهمة طالب
              </Link>
            ) : (
              <Link to="/login" className="sm-cover-ghost" data-testid="cover-teacher">
                <KeyRound size={17} aria-hidden="true" /> دخول المعلم
              </Link>
            )}
          </div>
        </div>

        <div className="sm-cover-art">
          <div className="sm-cover-ring" aria-hidden="true">
            <span className="r1" />
            <span className="r2" />
          </div>
          <div className="sm-cover-floats" aria-hidden="true">
            <span className="f1">
              <ThingIcon id="lock" size={42} />
            </span>
            <span className="f2">
              <ThingIcon id="key" size={42} />
            </span>
            <span className="f3">
              <ThingIcon id="finger" size={42} />
            </span>
            <span className="f4">
              <ThingIcon id="shield" size={42} />
            </span>
          </div>
          <TeamPhoto size={300} className="sm-cover-teacher" />
          <div className="sm-cover-bubble">أهلًا يا أبطال الأمان!</div>
        </div>
      </section>

      <ul className="sm-cover-feats">
        <li>
          <ShieldCheck size={20} aria-hidden="true" />
          <b>7 محطات تفاعلية</b>
        </li>
        <li>
          <Gamepad2 size={20} aria-hidden="true" />
          <b>ألعاب وتحديات</b>
        </li>
        <li>
          <Trophy size={20} aria-hidden="true" />
          <b>أوسمة وشهادة</b>
        </li>
        <li>
          <GraduationCap size={20} aria-hidden="true" />
          <b>لوحة للمعلم</b>
        </li>
      </ul>
      <Tatreez className="bottom" />
    </main>
  );
}
