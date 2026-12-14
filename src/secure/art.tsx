/**
 * IBRAHI8M SECURE ME — illustrations drawn for the project (flat vector, one palette).
 * Navy #10264a · blue #2f7bff · sky #8fd0ff · mint #3ec7a0 · sun #ffc95c · coral #ff7a6b · cream #fff6e6
 */
import type { CSSProperties } from 'react';
import type { PictureId, StationId } from './content';

const C = { navy: '#10264a', blue: '#2f7bff', blue2: '#1d5fd8', sky: '#8fd0ff', mint: '#3ec7a0', mint2: '#22a884', sun: '#ffc95c', sun2: '#f5a524', coral: '#ff7a6b', cream: '#fff6e6', white: '#ffffff', ink: '#0b1a33', grey: '#c9d6ea' };

/* ───────── the guide: «حارس», a friendly shield ───────── */

export function Guard({ size = 120, mood = 'happy', className = '', style }: { size?: number; mood?: 'happy' | 'wave' | 'think' | 'cheer'; className?: string; style?: CSSProperties }) {
  return (
    <svg className={`sm-guard ${className}`} style={style} width={size} height={size} viewBox="0 0 200 200" role="img" aria-label="حارس، مرشد الرحلة">
      <defs>
        <linearGradient id="g-body" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#4d93ff" />
          <stop offset="1" stopColor={C.blue2} />
        </linearGradient>
        <linearGradient id="g-rim" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#b9dcff" />
          <stop offset="1" stopColor="#6aa8ff" />
        </linearGradient>
      </defs>
      <ellipse cx="100" cy="186" rx="52" ry="8" fill={C.ink} opacity=".18" />
      {/* arms */}
      {mood === 'wave' || mood === 'cheer' ? (
        <path d="M160 92 q26 -18 22 -46" stroke={C.blue2} strokeWidth="14" strokeLinecap="round" fill="none" />
      ) : (
        <path d="M160 104 q18 14 10 34" stroke={C.blue2} strokeWidth="14" strokeLinecap="round" fill="none" />
      )}
      {mood === 'cheer' ? (
        <path d="M40 92 q-26 -18 -22 -46" stroke={C.blue2} strokeWidth="14" strokeLinecap="round" fill="none" />
      ) : mood === 'think' ? (
        <path d="M40 104 q-6 -24 26 -30" stroke={C.blue2} strokeWidth="14" strokeLinecap="round" fill="none" />
      ) : (
        <path d="M40 104 q-18 14 -10 34" stroke={C.blue2} strokeWidth="14" strokeLinecap="round" fill="none" />
      )}
      {/* legs */}
      <rect x="74" y="160" width="16" height="24" rx="8" fill={C.navy} />
      <rect x="110" y="160" width="16" height="24" rx="8" fill={C.navy} />
      {/* shield body */}
      <path d="M100 18 L166 42 V96 C166 138 136 162 100 176 C64 162 34 138 34 96 V42 Z" fill="url(#g-rim)" />
      <path d="M100 28 L156 48 V96 C156 132 130 152 100 164 C70 152 44 132 44 96 V48 Z" fill="url(#g-body)" />
      {/* face */}
      <ellipse cx="100" cy="84" rx="42" ry="34" fill={C.cream} />
      {mood === 'think' ? (
        <>
          <path d="M76 82 q8 -6 16 0" stroke={C.ink} strokeWidth="5" strokeLinecap="round" fill="none" />
          <circle cx="120" cy="80" r="7" fill={C.ink} />
        </>
      ) : (
        <>
          <circle cx="84" cy="80" r="7.5" fill={C.ink} />
          <circle cx="116" cy="80" r="7.5" fill={C.ink} />
          <circle cx="86.5" cy="77.5" r="2.5" fill={C.white} />
          <circle cx="118.5" cy="77.5" r="2.5" fill={C.white} />
        </>
      )}
      <circle cx="72" cy="94" r="6" fill={C.coral} opacity=".45" />
      <circle cx="128" cy="94" r="6" fill={C.coral} opacity=".45" />
      {mood === 'think' ? <path d="M92 101 h16" stroke={C.ink} strokeWidth="4.5" strokeLinecap="round" /> : <path d="M88 98 q12 12 24 0" stroke={C.ink} strokeWidth="4.5" strokeLinecap="round" fill="none" />}
      {/* key badge */}
      <circle cx="100" cy="136" r="14" fill={C.sun} />
      <circle cx="100" cy="133" r="5" fill="none" stroke={C.navy} strokeWidth="3.5" />
      <path d="M100 138 v8 M100 143 h4" stroke={C.navy} strokeWidth="3.5" strokeLinecap="round" />
      {/* antenna */}
      <path d="M100 18 v-8" stroke={C.blue2} strokeWidth="5" strokeLinecap="round" />
      <circle cx="100" cy="8" r="6" fill={C.mint} />
      {mood === 'think' && (
        <g fill={C.white} stroke={C.grey} strokeWidth="2">
          <circle cx="176" cy="30" r="6" />
          <circle cx="188" cy="14" r="9" />
        </g>
      )}
    </svg>
  );
}

/* ───────── station scenes (320 × 200) ───────── */

function Frame({ children, label, bg = '#e8f3ff' }: { children: React.ReactNode; label: string; bg?: string }) {
  return (
    <svg className="sm-scene-svg" viewBox="0 0 320 200" role="img" aria-label={label}>
      <rect width="320" height="200" rx="22" fill={bg} />
      <g opacity=".5" fill={C.white}>
        <circle cx="40" cy="36" r="14" />
        <circle cx="58" cy="30" r="18" />
        <circle cx="78" cy="38" r="12" />
        <circle cx="262" cy="28" r="10" />
        <circle cx="278" cy="24" r="14" />
      </g>
      {children}
    </svg>
  );
}

function SceneSecrets() {
  return (
    <Frame label="صندوق أسرار مقفل وبطاقات معلومات" bg="#fff1dd">
      <rect x="0" y="160" width="320" height="40" rx="0" fill="#ffe2b8" />
      <g transform="translate(108 70)">
        <rect x="0" y="40" width="104" height="70" rx="10" fill="#b5703c" />
        <rect x="0" y="40" width="104" height="14" fill="#9a5c2e" />
        <path d="M0 40 q52 -44 104 0" fill="#c98448" />
        <rect x="44" y="48" width="16" height="22" rx="4" fill={C.sun} />
        <circle cx="52" cy="57" r="3" fill={C.navy} />
        <rect x="8" y="64" width="88" height="6" rx="3" fill="#9a5c2e" />
      </g>
      <g transform="translate(36 70) rotate(-12)">
        <rect width="56" height="40" rx="7" fill={C.white} stroke={C.grey} strokeWidth="2" />
        <path d="M14 12 l12 -6 l12 6 v14 h-24z" fill={C.coral} />
        <rect x="9" y="30" width="38" height="4" rx="2" fill={C.grey} />
      </g>
      <g transform="translate(228 62) rotate(10)">
        <rect width="56" height="40" rx="7" fill={C.white} stroke={C.grey} strokeWidth="2" />
        <rect x="8" y="8" width="16" height="20" rx="3" fill={C.sky} />
        <rect x="28" y="10" width="20" height="4" rx="2" fill={C.grey} />
        <rect x="28" y="18" width="16" height="4" rx="2" fill={C.grey} />
      </g>
      <g transform="translate(238 120) rotate(-6)">
        <rect width="40" height="56" rx="8" fill={C.navy} />
        <rect x="5" y="7" width="30" height="36" rx="4" fill={C.sky} />
        <text x="20" y="31" textAnchor="middle" fontSize="12" fontWeight="700" fill={C.navy} fontFamily="sans-serif">
          ☎
        </text>
      </g>
      <g transform="translate(40 128) rotate(8)">
        <rect width="52" height="34" rx="6" fill={C.mint} />
        <text x="26" y="23" textAnchor="middle" fontSize="13" fontWeight="700" fill={C.white} fontFamily="sans-serif">
          ★★
        </text>
      </g>
    </Frame>
  );
}

function SceneIdentity() {
  const step = (x: number, color: string, n: string, body: React.ReactNode) => (
    <g transform={`translate(${x} 58)`}>
      <rect width="78" height="96" rx="16" fill={C.white} stroke={color} strokeWidth="3" />
      <circle cx="39" cy="0" r="13" fill={color} />
      <text x="39" y="5" textAnchor="middle" fontSize="14" fontWeight="800" fill={C.white} fontFamily="sans-serif">
        {n}
      </text>
      {body}
    </g>
  );
  return (
    <Frame label="ثلاث خطوات: بطاقة هوية، ثم مفتاح، ثم باب مفتوح">
      {step(
        22,
        C.blue,
        '1',
        <>
          <rect x="14" y="26" width="50" height="34" rx="6" fill={C.sky} />
          <circle cx="28" cy="40" r="7" fill={C.navy} />
          <rect x="40" y="35" width="18" height="4" rx="2" fill={C.navy} />
          <rect x="40" y="44" width="14" height="4" rx="2" fill={C.navy} />
          <rect x="14" y="70" width="50" height="8" rx="4" fill={C.grey} />
        </>,
      )}
      {step(
        121,
        C.sun2,
        '2',
        <>
          <circle cx="30" cy="44" r="12" fill="none" stroke={C.sun2} strokeWidth="6" />
          <path d="M42 44 h22 M56 44 v10 M64 44 v8" stroke={C.sun2} strokeWidth="6" strokeLinecap="round" />
          <g fill={C.navy}>
            <circle cx="22" cy="74" r="4" />
            <circle cx="34" cy="74" r="4" />
            <circle cx="46" cy="74" r="4" />
            <circle cx="58" cy="74" r="4" />
          </g>
        </>,
      )}
      {step(
        220,
        C.mint2,
        '3',
        <>
          <rect x="18" y="22" width="42" height="58" rx="4" fill="#d7f4ea" stroke={C.mint2} strokeWidth="3" />
          <path d="M18 22 l22 6 v58 l-22 -6z" fill={C.mint} />
          <circle cx="35" cy="54" r="3" fill={C.white} />
          <path d="M44 50 l6 6 l12 -14" stroke={C.mint2} strokeWidth="5" fill="none" strokeLinecap="round" />
        </>,
      )}
      <path d="M104 106 h12 m-6 -6 l6 6 l-6 6" stroke={C.navy} strokeWidth="4" fill="none" strokeLinecap="round" />
      <path d="M203 106 h12 m-6 -6 l6 6 l-6 6" stroke={C.navy} strokeWidth="4" fill="none" strokeLinecap="round" />
    </Frame>
  );
}

function SceneKeys() {
  return (
    <Frame label="ثلاثة مفاتيح: فكرة في الرأس، وبطاقة، وبصمة إصبع" bg="#eef7f2">
      <g transform="translate(30 60)">
        <circle cx="38" cy="40" r="38" fill={C.white} />
        <path d="M38 14 a20 20 0 0 1 12 36 v8 h-24 v-8 a20 20 0 0 1 12 -36z" fill={C.sun} />
        <rect x="27" y="62" width="22" height="7" rx="3" fill={C.navy} />
        <text x="38" y="44" textAnchor="middle" fontSize="16" fontWeight="800" fill={C.navy} fontFamily="sans-serif">
          ***
        </text>
      </g>
      <g transform="translate(122 60)">
        <circle cx="38" cy="40" r="38" fill={C.white} />
        <rect x="10" y="22" width="56" height="38" rx="6" fill={C.blue} />
        <rect x="10" y="30" width="56" height="7" fill={C.navy} />
        <rect x="16" y="44" width="12" height="9" rx="2" fill={C.sun} />
      </g>
      <g transform="translate(214 60)" fill="none" stroke={C.mint2} strokeWidth="3.5" strokeLinecap="round">
        <circle cx="38" cy="40" r="38" fill={C.white} stroke="none" />
        <path d="M24 52 c-4 -20 8 -32 16 -32 s20 8 16 30" />
        <path d="M30 56 c-2 -16 4 -26 10 -26 s14 6 10 24" />
        <path d="M36 60 c0 -12 2 -18 4 -18 s6 4 4 16" />
      </g>
      <g fontFamily="sans-serif" fontSize="13" fontWeight="700" fill={C.navy} textAnchor="middle">
        <text x="68" y="166">أعرفه</text>
        <text x="160" y="166">أملكه</text>
        <text x="252" y="166">فيّ</text>
      </g>
    </Frame>
  );
}

function SceneAlibaba() {
  return (
    <Frame label="مغارة صخرية بابها مفتوح، وكلمة السر: افتح يا سمسم" bg="#ffe9c9">
      <path d="M0 200 V150 Q60 120 120 140 T320 130 V200Z" fill="#f2c98f" />
      <path d="M78 170 Q78 54 168 54 Q258 54 258 170Z" fill="#a8743f" />
      <path d="M104 170 Q104 84 168 84 Q232 84 232 170Z" fill="#3b2412" />
      <path d="M200 170 Q200 100 232 110 V170Z" fill="#8a5a2c" />
      <g fill={C.sun}>
        <circle cx="150" cy="150" r="9" />
        <circle cx="168" cy="156" r="7" />
        <circle cx="140" cy="160" r="6" />
        <rect x="156" y="136" width="20" height="14" rx="3" fill="#d89a2b" />
      </g>
      <g transform="translate(18 28)">
        <rect width="132" height="40" rx="20" fill={C.white} />
        <path d="M100 38 l10 14 l2 -14z" fill={C.white} />
        <text x="66" y="26" textAnchor="middle" fontSize="16" fontWeight="800" fill={C.navy} fontFamily="sans-serif">
          افتح يا سمسم!
        </text>
      </g>
      <g fill={C.white} opacity=".9">
        <path d="M268 48 l3 7 7 3 -7 3 -3 7 -3 -7 -7 -3 7 -3z" />
        <path d="M292 84 l2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2z" />
      </g>
    </Frame>
  );
}

function SceneFactory() {
  return (
    <Frame label="مصنع يحوّل جملة إلى كلمة مرور" bg="#eaf0ff">
      <rect x="20" y="132" width="280" height="14" rx="7" fill={C.navy} />
      {[40, 80, 120, 160, 200, 240, 280].map((x) => (
        <circle key={x} cx={x} cy="139" r="4" fill={C.grey} />
      ))}
      <g transform="translate(118 50)">
        <rect width="84" height="70" rx="10" fill={C.blue} />
        <rect x="10" y="12" width="64" height="20" rx="5" fill={C.sky} />
        <circle cx="24" cy="48" r="8" fill={C.sun} />
        <circle cx="60" cy="48" r="8" fill={C.mint} />
        <path d="M30 -14 v14 M54 -20 v20" stroke={C.navy} strokeWidth="6" strokeLinecap="round" />
        <text x="42" y="27" textAnchor="middle" fontSize="12" fontWeight="800" fill={C.navy} fontFamily="sans-serif">
          ⚙ ⚙
        </text>
      </g>
      <g transform="translate(26 98)" fontFamily="sans-serif" fontSize="12" fontWeight="700">
        {['My', 'brother', 'was', 'born'].map((w, i) => (
          <g key={w} transform={`translate(${i * 22} ${i % 2 ? -6 : 0})`}>
            <rect width="20" height="24" rx="5" fill={C.white} stroke={C.grey} />
            <text x="10" y="17" textAnchor="middle" fill={C.navy}>
              {w[0]}
            </text>
          </g>
        ))}
      </g>
      <g transform="translate(212 96)">
        <rect width="92" height="30" rx="8" fill={C.mint} />
        <text x="46" y="20" textAnchor="middle" fontSize="13" fontWeight="800" fill={C.white} fontFamily="monospace" direction="ltr">
          Mbwb@NH
        </text>
      </g>
    </Frame>
  );
}

function ScenePictures() {
  const ids: PictureId[] = ['sun', 'tree', 'cat', 'fish', 'star', 'house'];
  return (
    <Frame label="شبكة صور مرقّمة بالترتيب: كلمة سر مصوّرة" bg="#f1ecff">
      <g transform="translate(70 30)">
        {ids.map((id, i) => (
          <g key={id} transform={`translate(${(i % 3) * 62} ${Math.floor(i / 3) * 70})`}>
            <rect width="54" height="60" rx="12" fill={C.white} stroke={i < 3 ? C.blue : C.grey} strokeWidth={i < 3 ? 3 : 2} />
            <g transform="translate(7 8) scale(.62)">
              <PictureGlyph id={id} />
            </g>
            {i < 3 && (
              <>
                <circle cx="50" cy="4" r="10" fill={C.blue} />
                <text x="50" y="8.5" textAnchor="middle" fontSize="12" fontWeight="800" fill={C.white} fontFamily="sans-serif">
                  {i + 1}
                </text>
              </>
            )}
          </g>
        ))}
      </g>
    </Frame>
  );
}

function SceneMessage() {
  return (
    <Frame label="جوال وصلته رسالة مشبوهة عليها علامة تحذير" bg="#ffeceb">
      <g transform="translate(104 22)">
        <rect width="112" height="168" rx="18" fill={C.navy} />
        <rect x="8" y="14" width="96" height="140" rx="10" fill={C.white} />
        <rect x="16" y="26" width="64" height="22" rx="10" fill="#e7edf6" />
        <rect x="16" y="56" width="74" height="30" rx="10" fill="#ffd9d4" />
        <rect x="24" y="64" width="44" height="5" rx="2.5" fill={C.coral} />
        <rect x="24" y="74" width="30" height="5" rx="2.5" fill={C.coral} />
        <rect x="40" y="96" width="56" height="20" rx="10" fill={C.blue} opacity=".85" />
      </g>
      <g transform="translate(206 32)">
        <path d="M30 0 L60 52 H0Z" fill={C.sun} stroke={C.navy} strokeWidth="3" strokeLinejoin="round" />
        <rect x="27" y="16" width="6" height="20" rx="3" fill={C.navy} />
        <circle cx="30" cy="43" r="3.5" fill={C.navy} />
      </g>
      <g transform="translate(40 120)">
        <circle cx="22" cy="22" r="22" fill={C.white} />
        <path d="M10 22 h24 M22 10 v24" stroke={C.coral} strokeWidth="5" strokeLinecap="round" transform="rotate(45 22 22)" />
      </g>
    </Frame>
  );
}

export function StationArt({ id }: { id: StationId }) {
  switch (id) {
    case 'secrets':
      return <SceneSecrets />;
    case 'identity':
      return <SceneIdentity />;
    case 'keys':
      return <SceneKeys />;
    case 'alibaba':
      return <SceneAlibaba />;
    case 'factory':
      return <SceneFactory />;
    case 'pictures':
      return <ScenePictures />;
    case 'message':
      return <SceneMessage />;
  }
}

/* ───────── picture-password icons (drawn on a 64 × 64 grid) ───────── */

export function PictureGlyph({ id }: { id: PictureId | string }) {
  switch (id) {
    case 'sun':
      return (
        <g>
          <g stroke={C.sun2} strokeWidth="5" strokeLinecap="round">
            {Array.from({ length: 8 }, (_, i) => (
              <path key={i} d="M32 4 v8" transform={`rotate(${i * 45} 32 32)`} />
            ))}
          </g>
          <circle cx="32" cy="32" r="15" fill={C.sun} />
        </g>
      );
    case 'moon':
      return <path d="M40 8 a24 24 0 1 0 16 40 a20 20 0 1 1 -16 -40z" fill="#9db7ff" />;
    case 'star':
      return <path d="M32 6 l7.6 16 17.4 2.4 -12.8 12.2 3.2 17.4 -15.4 -8.4 -15.4 8.4 3.2 -17.4 -12.8 -12.2 17.4 -2.4z" fill={C.sun} stroke={C.sun2} strokeWidth="2" strokeLinejoin="round" />;
    case 'tree':
      return (
        <g>
          <rect x="28" y="38" width="8" height="20" rx="3" fill="#9a5c2e" />
          <circle cx="32" cy="26" r="18" fill={C.mint} />
          <circle cx="22" cy="32" r="10" fill={C.mint2} />
          <circle cx="42" cy="32" r="10" fill={C.mint2} />
        </g>
      );
    case 'flower':
      return (
        <g>
          <path d="M32 36 v22" stroke={C.mint2} strokeWidth="4" />
          <path d="M32 50 q-12 -4 -14 -12 q10 0 14 8" fill={C.mint} />
          {[0, 72, 144, 216, 288].map((r) => (
            <ellipse key={r} cx="32" cy="14" rx="7" ry="10" fill={C.coral} transform={`rotate(${r} 32 26)`} />
          ))}
          <circle cx="32" cy="26" r="7" fill={C.sun} />
        </g>
      );
    case 'cat':
      return (
        <g>
          <path d="M12 26 l4 -18 12 10z M52 26 l-4 -18 -12 10z" fill="#f2a65a" />
          <circle cx="32" cy="34" r="20" fill="#f2a65a" />
          <circle cx="24" cy="32" r="3.5" fill={C.ink} />
          <circle cx="40" cy="32" r="3.5" fill={C.ink} />
          <path d="M29 40 l3 3 3 -3" stroke={C.ink} strokeWidth="2.5" fill="none" strokeLinecap="round" />
          <path d="M8 38 h12 M8 44 h12 M44 38 h12 M44 44 h12" stroke={C.ink} strokeWidth="1.6" opacity=".6" />
        </g>
      );
    case 'fish':
      return (
        <g>
          <path d="M8 32 q22 -22 40 0 q-18 22 -40 0z" fill={C.sky} />
          <path d="M46 32 l12 -12 v24z" fill="#5fb3f2" />
          <circle cx="20" cy="29" r="3" fill={C.ink} />
          <path d="M28 24 q4 8 0 16" stroke="#5fb3f2" strokeWidth="3" fill="none" />
        </g>
      );
    case 'bird':
      return (
        <g>
          <circle cx="30" cy="34" r="18" fill={C.blue} />
          <path d="M22 34 q10 14 22 0" fill="#7fb0ff" />
          <circle cx="24" cy="28" r="3.2" fill={C.white} />
          <circle cx="24.5" cy="28" r="1.8" fill={C.ink} />
          <path d="M12 30 l-8 4 8 4z" fill={C.sun2} />
          <path d="M44 22 q10 -6 14 -2 q-6 6 -12 6z" fill={C.blue2} />
        </g>
      );
    case 'apple':
      return (
        <g>
          <path d="M32 18 c-14 -8 -26 2 -24 18 c2 16 12 24 24 20 c12 4 22 -4 24 -20 c2 -16 -10 -26 -24 -18z" fill="#ff5d5d" />
          <path d="M32 18 q0 -8 6 -12" stroke="#7a4a22" strokeWidth="3" fill="none" strokeLinecap="round" />
          <path d="M36 12 q10 -4 12 4 q-8 4 -12 -4z" fill={C.mint} />
          <ellipse cx="22" cy="30" rx="4" ry="7" fill={C.white} opacity=".35" />
        </g>
      );
    case 'ball':
      return (
        <g>
          <circle cx="32" cy="32" r="24" fill={C.white} stroke={C.navy} strokeWidth="3" />
          <path d="M32 22 l9 6.5 -3.4 10.5 h-11.2 l-3.4 -10.5z" fill={C.navy} />
          <path d="M32 22 v-14 M41 28.5 l13 -4 M37.6 39 l8 11 M26.4 39 l-8 11 M23 28.5 l-13 -4" stroke={C.navy} strokeWidth="2.5" />
        </g>
      );
    case 'car':
      return (
        <g>
          <path d="M8 40 v-8 q0 -4 4 -5 l8 -2 6 -10 h16 l8 10 6 2 q4 1 4 5 v8z" fill={C.coral} />
          <path d="M26 17 h7 v9 h-12z M37 17 h5 l6 9 h-11z" fill={C.sky} />
          <circle cx="20" cy="42" r="7" fill={C.navy} />
          <circle cx="46" cy="42" r="7" fill={C.navy} />
          <circle cx="20" cy="42" r="3" fill={C.grey} />
          <circle cx="46" cy="42" r="3" fill={C.grey} />
        </g>
      );
    case 'house':
      return (
        <g>
          <path d="M8 30 L32 10 L56 30z" fill={C.coral} />
          <rect x="14" y="30" width="36" height="26" fill={C.cream} stroke="#e5c99d" strokeWidth="2" />
          <rect x="27" y="38" width="10" height="18" rx="2" fill="#9a5c2e" />
          <rect x="17" y="35" width="8" height="8" rx="1.5" fill={C.sky} />
          <rect x="39" y="35" width="8" height="8" rx="1.5" fill={C.sky} />
        </g>
      );
    default:
      return <circle cx="32" cy="32" r="20" fill={C.grey} />;
  }
}

export function PictureIcon({ id, size = 56, label }: { id: PictureId | string; size?: number; label?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true}>
      <PictureGlyph id={id} />
    </svg>
  );
}

/** The certificate's seal. */
export function Seal({ size = 110 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" aria-hidden="true">
      <g fill={C.sun}>
        {Array.from({ length: 16 }, (_, i) => (
          <path key={i} d="M60 2 l6 14 h-12z" transform={`rotate(${i * 22.5} 60 60)`} />
        ))}
      </g>
      <circle cx="60" cy="60" r="44" fill={C.sun} />
      <circle cx="60" cy="60" r="36" fill="none" stroke={C.white} strokeWidth="3" strokeDasharray="4 4" />
      <path d="M60 32 L82 40 V58 C82 74 72 82 60 88 C48 82 38 74 38 58 V40 Z" fill={C.blue2} />
      <path d="M50 60 l7 7 l14 -16" stroke={C.white} strokeWidth="6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/* ───────── the teacher, drawn (no photo) ───────── */

export function TeacherArt({ size = 260, className = '' }: { size?: number; className?: string }) {
  return (
    <svg className={`sm-teacher-art ${className}`} width={size} height={size * 1.15} viewBox="0 0 260 300" role="img" aria-label="المعلم إبراهيم، شخصية مرسومة">
      <defs>
        <pattern id="kf" width="10" height="10" patternUnits="userSpaceOnUse">
          <rect width="10" height="10" fill="#f4f1ea" />
          <path d="M0 5h10M5 0v10" stroke="#1b1b1b" strokeWidth="1.3" />
          <circle cx="5" cy="5" r="1.6" fill="#1b1b1b" />
        </pattern>
        <linearGradient id="shirt" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1b3b66" />
          <stop offset="1" stopColor="#0f2742" />
        </linearGradient>
      </defs>
      {/* body */}
      <path d="M40 300 C44 236 78 212 130 212 C182 212 216 236 220 300 Z" fill="url(#shirt)" />
      {/* keffiyeh scarf */}
      <path d="M86 214 C100 236 160 236 174 214 L182 226 C166 256 94 256 78 226 Z" fill="url(#kf)" stroke="#1b1b1b" strokeWidth="1.5" />
      <path d="M150 238 L166 300 L146 300 L138 244 Z" fill="url(#kf)" stroke="#1b1b1b" strokeWidth="1.5" />
      <path d="M146 292 h20 M147 286 h18" stroke="#c0392b" strokeWidth="2.5" />
      {/* neck */}
      <path d="M114 186 h32 v30 c-10 8 -22 8 -32 0 z" fill="#e7b48f" />
      {/* head */}
      <ellipse cx="130" cy="134" rx="50" ry="58" fill="#f1c39e" />
      <ellipse cx="80" cy="140" rx="9" ry="14" fill="#e7b48f" />
      <ellipse cx="180" cy="140" rx="9" ry="14" fill="#e7b48f" />
      {/* hair */}
      <path d="M78 128 C70 84 102 62 134 64 C168 66 190 88 182 130 C176 112 168 100 150 96 C128 104 102 102 86 96 C80 106 79 116 78 128 Z" fill="#2b1d16" />
      {/* beard */}
      <path d="M84 146 C86 182 108 198 130 198 C152 198 174 182 176 146 C170 160 162 170 150 172 C142 166 118 166 110 172 C98 170 90 160 84 146 Z" fill="#2b1d16" />
      <path d="M116 176 q14 8 28 0" stroke="#7a3b2e" strokeWidth="4" strokeLinecap="round" fill="none" />
      {/* eyes */}
      <path d="M100 126 q10 -7 20 0" stroke="#2b1d16" strokeWidth="4" strokeLinecap="round" fill="none" />
      <path d="M140 126 q10 -7 20 0" stroke="#2b1d16" strokeWidth="4" strokeLinecap="round" fill="none" />
      <circle cx="110" cy="138" r="5" fill="#1b1b1b" />
      <circle cx="150" cy="138" r="5" fill="#1b1b1b" />
      <circle cx="112" cy="136" r="1.6" fill="#fff" />
      <circle cx="152" cy="136" r="1.6" fill="#fff" />
      <path d="M128 142 q-4 12 4 14" stroke="#c98d6a" strokeWidth="3" strokeLinecap="round" fill="none" />
      {/* glasses */}
      <g fill="none" stroke="#0f2742" strokeWidth="3">
        <rect x="96" y="127" width="28" height="22" rx="8" />
        <rect x="136" y="127" width="28" height="22" rx="8" />
        <path d="M124 136 h12" />
      </g>
      {/* tablet with shield */}
      <g transform="translate(176 226) rotate(-8)">
        <rect x="0" y="0" width="58" height="74" rx="9" fill="#0b1f3a" />
        <rect x="5" y="6" width="48" height="60" rx="5" fill="#16b8c9" />
        <path d="M29 16 L43 21 V33 C43 42 37 48 29 51 C21 48 15 42 15 33 V21 Z" fill="#fff" />
        <path d="M23 33 l5 5 9 -10" stroke="#16b8c9" strokeWidth="3.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </g>
      <path d="M190 262 c-8 -4 -14 2 -12 10 l6 10 c6 4 14 0 14 -6 z" fill="#f1c39e" />
    </svg>
  );
}

/** A band of cross-stitch (tatreez) in the flag's colours. */
export function Tatreez({ className = '' }: { className?: string }) {
  return <span className={`sm-tatreez ${className}`} aria-hidden="true" />;
}

/* ───────── guardian characters for the agent card ───────── */

export const AVATARS = [
  { id: 'lion', name: 'الأسد' },
  { id: 'fox', name: 'الثعلب' },
  { id: 'panda', name: 'الباندا' },
  { id: 'robot', name: 'الروبوت' },
  { id: 'owl', name: 'البومة' },
  { id: 'cat', name: 'القطة' },
] as const;
export const AGENT_COLORS = ['#16b8c9', '#1e7b4f', '#c8323c', '#e9a92a', '#6c5ce7'];

function Face({ id }: { id: string }) {
  const eye = (x: number, y: number, r = 6) => (
    <g>
      <circle cx={x} cy={y} r={r} fill="#14213d" />
      <circle cx={x + r * 0.35} cy={y - r * 0.35} r={r * 0.35} fill="#fff" />
    </g>
  );
  switch (id) {
    case 'lion':
      return (
        <g>
          {Array.from({ length: 14 }, (_, i) => (
            <ellipse key={i} cx="60" cy="24" rx="12" ry="20" fill="#c87a1e" transform={`rotate(${i * (360 / 14)} 60 62)`} />
          ))}
          <circle cx="60" cy="62" r="32" fill="#f2b65a" />
          <circle cx="36" cy="38" r="8" fill="#f2b65a" />
          <circle cx="84" cy="38" r="8" fill="#f2b65a" />
          {eye(48, 58)}
          {eye(72, 58)}
          <path d="M54 72 h12 l-6 7 z" fill="#7a3b2e" />
          <path d="M52 82 q8 6 16 0" stroke="#7a3b2e" strokeWidth="3" fill="none" strokeLinecap="round" />
        </g>
      );
    case 'fox':
      return (
        <g>
          <path d="M26 30 L44 46 L34 62 Z M94 30 L76 46 L86 62 Z" fill="#e8742a" />
          <path d="M60 30 C88 30 96 60 94 72 C88 92 70 98 60 98 C50 98 32 92 26 72 C24 60 32 30 60 30 Z" fill="#f08a3c" />
          <path d="M26 72 C36 70 48 78 60 98 C72 78 84 70 94 72 C88 92 70 98 60 98 C50 98 32 92 26 72 Z" fill="#fff4e8" />
          {eye(47, 62)}
          {eye(73, 62)}
          <ellipse cx="60" cy="80" rx="6" ry="4.5" fill="#14213d" />
        </g>
      );
    case 'panda':
      return (
        <g>
          <circle cx="32" cy="34" r="13" fill="#14213d" />
          <circle cx="88" cy="34" r="13" fill="#14213d" />
          <circle cx="60" cy="64" r="36" fill="#fff" />
          <ellipse cx="45" cy="60" rx="10" ry="13" fill="#14213d" transform="rotate(-20 45 60)" />
          <ellipse cx="75" cy="60" rx="10" ry="13" fill="#14213d" transform="rotate(20 75 60)" />
          <circle cx="46" cy="60" r="4" fill="#fff" />
          <circle cx="74" cy="60" r="4" fill="#fff" />
          <ellipse cx="60" cy="78" rx="6" ry="4" fill="#14213d" />
          <path d="M54 86 q6 5 12 0" stroke="#14213d" strokeWidth="3" fill="none" strokeLinecap="round" />
        </g>
      );
    case 'robot':
      return (
        <g>
          <path d="M60 18 V30" stroke="#9fb3cc" strokeWidth="4" />
          <circle cx="60" cy="16" r="6" fill="#ff5d5d" />
          <rect x="26" y="30" width="68" height="62" rx="18" fill="#dfe7f2" />
          <rect x="34" y="44" width="52" height="28" rx="12" fill="#14213d" />
          <circle cx="48" cy="58" r="6" fill="#16b8c9" />
          <circle cx="72" cy="58" r="6" fill="#16b8c9" />
          <rect x="46" y="78" width="28" height="6" rx="3" fill="#9fb3cc" />
          <rect x="18" y="50" width="8" height="20" rx="4" fill="#9fb3cc" />
          <rect x="94" y="50" width="8" height="20" rx="4" fill="#9fb3cc" />
        </g>
      );
    case 'owl':
      return (
        <g>
          <path d="M30 30 L42 42 M90 30 L78 42" stroke="#7a4b2a" strokeWidth="8" strokeLinecap="round" />
          <ellipse cx="60" cy="66" rx="36" ry="34" fill="#9b6a43" />
          <ellipse cx="60" cy="76" rx="22" ry="20" fill="#e9cfa8" />
          <circle cx="45" cy="56" r="14" fill="#fff" />
          <circle cx="75" cy="56" r="14" fill="#fff" />
          {eye(45, 56, 7)}
          {eye(75, 56, 7)}
          <path d="M54 66 L60 76 L66 66 Z" fill="#e9a92a" />
        </g>
      );
    default:
      return (
        <g>
          <path d="M30 26 L46 44 L28 54 Z M90 26 L74 44 L92 54 Z" fill="#8c95a8" />
          <circle cx="60" cy="64" r="34" fill="#a7b0c2" />
          {eye(47, 60)}
          {eye(73, 60)}
          <path d="M56 72 h8 l-4 5 z" fill="#ff8fb0" />
          <path d="M60 77 q-6 6 -12 2 M60 77 q6 6 12 2" stroke="#14213d" strokeWidth="2.5" fill="none" strokeLinecap="round" />
          <path d="M28 70 h-14 M28 76 h-12 M92 70 h14 M92 76 h12" stroke="#14213d" strokeWidth="2" strokeLinecap="round" />
        </g>
      );
  }
}

export function AgentAvatar({ id, color, size = 80, label }: { id: string; color: string; size?: number; label?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true} className="sm-avatar-svg">
      <circle cx="60" cy="60" r="58" fill={color} />
      <circle cx="60" cy="60" r="58" fill="none" stroke="#fff" strokeWidth="4" opacity=".6" />
      <Face id={id} />
    </svg>
  );
}

/* ───────── the official photo (the project's owner and supervisor) ───────── */

export const TEAM_PHOTO_ALT = 'إبراهيم سمير الخطيب، وأ.د. مجدي عقل';

export function TeamPhoto({ size = 240, className = '' }: { size?: number; className?: string }) {
  const src = `${import.meta.env.BASE_URL ?? './'}brand/team-${size > 200 ? 720 : 320}.webp`;
  return <img className={`sm-team-photo ${className}`} src={src} width={size} height={size} alt={TEAM_PHOTO_ALT} decoding="async" draggable={false} />;
}
