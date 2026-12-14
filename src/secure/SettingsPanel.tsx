import { useEffect } from 'react';
import { Settings2, X } from 'lucide-react';
import { useSettings } from '../app/SettingsContext';
import { useAudio } from '../audio/AudioControl';
import { play as playMusic, stop as stopMusic } from '../audio/engine';
import { play, say, setSound, setVoice, useSoundOn, useVoiceOn } from './fx';
import { setPref, usePrefs, type Prefs } from './prefs';

function Seg<T extends string | number>({ label, value, options, onChange, testId }: { label: string; value: T; options: { v: T; t: string }[]; onChange: (v: T) => void; testId?: string }) {
  return (
    <div className="sm-set-row">
      <span className="sm-set-label">{label}</span>
      <div className="sm-set-seg" role="radiogroup" aria-label={label} data-testid={testId}>
        {options.map((o) => (
          <button
            key={String(o.v)}
            type="button"
            role="radio"
            aria-checked={value === o.v}
            className={value === o.v ? 'on' : ''}
            onClick={() => {
              onChange(o.v);
              play('tap');
            }}
          >
            {o.t}
          </button>
        ))}
      </div>
    </div>
  );
}

function Toggle({ label, on, onChange, testId }: { label: string; on: boolean; onChange: (v: boolean) => void; testId?: string }) {
  return (
    <label className="sm-set-row sm-set-toggle">
      <span className="sm-set-label">{label}</span>
      <input type="checkbox" role="switch" checked={on} onChange={(e) => onChange(e.target.checked)} data-testid={testId} />
      <span className="knob" aria-hidden="true" />
    </label>
  );
}

/** The student's settings: text, colours, sounds, voice, motion. Everything is kept on this device. */
export function SettingsPanel({ onClose }: { onClose: () => void }) {
  const { settings, update } = useSettings();
  const prefs = usePrefs();
  const sound = useSoundOn();
  const voice = useVoiceOn();
  const music = useAudio();
  const musicOn = music.transport === 'playing';
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [onClose]);
  return (
    <div className="sm-set-back" onClick={onClose} data-testid="settings-panel">
      <section className="sm-set" role="dialog" aria-modal="true" aria-label="الإعدادات" onClick={(e) => e.stopPropagation()}>
        <header>
          <h2>
            <Settings2 size={20} aria-hidden="true" /> الإعدادات
          </h2>
          <button type="button" className="sm-round" onClick={onClose} aria-label="إغلاق" data-testid="settings-close">
            <X size={18} />
          </button>
        </header>

        <h3>القراءة</h3>
        <Seg label="حجم الخط" value={settings.fontScale} options={[{ v: 1, t: 'عادي' }, { v: 1.15, t: 'كبير' }, { v: 1.3, t: 'أكبر' }]} onChange={(v) => void update('fontScale', v)} testId="set-font-size" />
        <Seg<Prefs['font']> label="نوع الخط" value={prefs.font} options={[{ v: 'readex', t: 'عصري' }, { v: 'plex', t: 'كلاسيكي' }]} onChange={(v) => setPref('font', v)} />
        <Seg<Prefs['page']>
          label="لون الصفحة"
          value={prefs.page}
          options={[
            { v: 'cream', t: 'كريمي' },
            { v: 'white', t: 'أبيض' },
            { v: 'sky', t: 'سماوي' },
            { v: 'contrast', t: 'تباين عالٍ' },
          ]}
          onChange={(v) => setPref('page', v)}
          testId="set-page"
        />

        <h3>الأصوات</h3>
        <Toggle label="المؤثرات الصوتية" on={sound} onChange={setSound} testId="set-sound" />
        <Toggle label="الموسيقى" on={musicOn} onChange={(v) => (v ? playMusic('tech', settings.musicVolume || 0.35) : stopMusic())} testId="set-music" />
        <div className="sm-set-row">
          <span className="sm-set-label">صوت الموسيقى</span>
          <input type="range" min={0.05} max={1} step={0.05} value={settings.musicVolume || 0.35} onChange={(e) => void update('musicVolume', Number(e.target.value))} aria-label="صوت الموسيقى" />
        </div>
        <Toggle label="القراءة الصوتية" on={voice} onChange={setVoice} testId="set-voice" />
        <div className="sm-set-row">
          <span className="sm-set-label">سرعة القراءة</span>
          <input type="range" min={0.7} max={1.3} step={0.05} value={prefs.voiceRate} onChange={(e) => setPref('voiceRate', Number(e.target.value))} aria-label="سرعة القراءة" />
          <button type="button" className="sm-set-try" onClick={() => say('أهلًا بك يا حارس المعلومات', undefined, true)}>
            جرّب
          </button>
        </div>

        <h3>الحركة</h3>
        <Toggle label="حركة هادئة" on={settings.motion === 'reduce'} onChange={(v) => void update('motion', v ? 'reduce' : 'system')} testId="set-calm" />
        <Toggle label="الإنترو والغلاف عند فتح البرنامج" on={prefs.intro} onChange={(v) => setPref('intro', v)} testId="set-intro" />
      </section>
    </div>
  );
}
