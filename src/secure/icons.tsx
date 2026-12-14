/** Small flat icons for the game pieces (64 × 64), drawn for the project. */
const C = { navy: '#10264a', blue: '#2f7bff', blue2: '#1d5fd8', sky: '#8fd0ff', mint: '#3ec7a0', mint2: '#22a884', sun: '#ffc95c', sun2: '#f5a524', coral: '#ff7a6b', red: '#ff5d5d', purple: '#9b6bff', pink: '#ff8fd0', cream: '#fff6e6', white: '#fff', brown: '#b5703c', grey: '#c9d6ea' };

export function Thing({ id }: { id: string }) {
  switch (id) {
    case 'phone':
      return (
        <g>
          <rect x="18" y="6" width="28" height="52" rx="6" fill={C.navy} />
          <rect x="22" y="12" width="20" height="36" rx="3" fill={C.sky} />
          <path d="M27 24c2 6 6 10 10 12l3-3 4 2-1 5c-8 1-19-10-18-18l5-1 2 4z" fill={C.navy} />
        </g>
      );
    case 'color':
      return (
        <g>
          <path d="M32 8c13 0 24 9 24 21 0 8-6 10-11 10h-5c-3 0-4 3-2 5 3 3 1 10-6 10C18 54 8 43 8 31 8 18 19 8 32 8z" fill={C.cream} stroke={C.brown} strokeWidth="2" />
          <circle cx="22" cy="24" r="5" fill={C.red} />
          <circle cx="34" cy="18" r="5" fill={C.sun} />
          <circle cx="45" cy="25" r="5" fill={C.mint} />
          <circle cx="20" cy="37" r="5" fill={C.blue} />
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
    case 'key':
      return (
        <g>
          <circle cx="22" cy="32" r="13" fill="none" stroke={C.sun2} strokeWidth="7" />
          <path d="M35 32h22M50 32v9M57 32v7" stroke={C.sun2} strokeWidth="7" strokeLinecap="round" />
        </g>
      );
    case 'book':
      return (
        <g>
          <path d="M8 14c8-3 16-2 24 3v38c-8-5-16-6-24-3z" fill={C.blue} />
          <path d="M56 14c-8-3-16-2-24 3v38c8-5 16-6 24-3z" fill={C.blue2} />
          <path d="M14 22h12M14 29h12M38 22h12M38 29h12" stroke={C.white} strokeWidth="2.5" opacity=".7" />
        </g>
      );
    case 'id':
      return (
        <g>
          <rect x="6" y="14" width="52" height="36" rx="6" fill={C.mint} />
          <circle cx="22" cy="30" r="7" fill={C.white} />
          <path d="M12 46c2-6 6-8 10-8s8 2 10 8" fill={C.white} />
          <rect x="36" y="24" width="16" height="4" rx="2" fill={C.white} />
          <rect x="36" y="32" width="12" height="4" rx="2" fill={C.white} />
        </g>
      );
    case 'card':
      return (
        <g>
          <rect x="6" y="16" width="52" height="34" rx="6" fill={C.blue} />
          <rect x="6" y="24" width="52" height="7" fill={C.navy} />
          <rect x="12" y="38" width="12" height="8" rx="2" fill={C.sun} />
        </g>
      );
    case 'finger':
      return (
        <g fill="none" stroke={C.mint2} strokeWidth="3.5" strokeLinecap="round">
          <path d="M18 48c-5-20 6-34 14-34s19 9 15 32" />
          <path d="M24 52c-3-16 3-26 8-26s12 6 9 24" />
          <path d="M31 54c0-12 1-18 3-18s5 4 3 16" />
        </g>
      );
    case 'pin':
      return (
        <g>
          <rect x="10" y="12" width="44" height="40" rx="8" fill={C.navy} />
          {[0, 1, 2, 3].map((i) => (
            <circle key={i} cx={18 + i * 9.5} cy="32" r="4" fill={C.sun} />
          ))}
        </g>
      );
    case 'face':
      return (
        <g>
          <path d="M8 18V10h8M56 18V10h-8M8 46v8h8M56 46v8h-8" stroke={C.blue} strokeWidth="4" fill="none" strokeLinecap="round" />
          <circle cx="32" cy="32" r="15" fill="#ffd2a8" />
          <circle cx="26" cy="30" r="2.5" fill={C.navy} />
          <circle cx="38" cy="30" r="2.5" fill={C.navy} />
          <path d="M26 37q6 5 12 0" stroke={C.navy} strokeWidth="2.5" fill="none" strokeLinecap="round" />
        </g>
      );
    case 'eye':
      return (
        <g>
          <path d="M4 32q28-26 56 0q-28 26-56 0z" fill={C.white} stroke={C.purple} strokeWidth="3" />
          <circle cx="32" cy="32" r="11" fill={C.purple} />
          <circle cx="32" cy="32" r="5" fill={C.navy} />
          <circle cx="35" cy="29" r="2" fill={C.white} />
        </g>
      );
    case 'brain':
      return (
        <g>
          <path d="M32 10c-8-4-18 2-18 10-6 2-8 10-4 15-2 7 4 14 12 13 3 5 7 6 10 4z" fill={C.pink} />
          <path d="M32 10c8-4 18 2 18 10 6 2 8 10 4 15 2 7-4 14-12 13-3 5-7 6-10 4z" fill="#ff7cc4" />
          <path d="M32 12v40M22 22q5 4 0 10M42 22q-5 4 0 10" stroke="#d94d9d" strokeWidth="2.5" fill="none" />
        </g>
      );
    case 'hand':
      return (
        <g>
          <path d="M20 58V28c0-3 5-3 5 0v-12c0-3 5-3 5 0v-4c0-3 5-3 5 0v6c0-3 5-3 5 0v10c0-3 5-3 5 0v16c0 8-6 14-14 14h-2c-6 0-9-4-9-4z" fill="#ffd2a8" stroke="#e8a978" strokeWidth="2" />
        </g>
      );
    case 'chest':
      return (
        <g>
          <rect x="8" y="28" width="48" height="28" rx="5" fill={C.brown} />
          <path d="M8 30q24-24 48 0z" fill="#c98448" />
          <rect x="28" y="30" width="8" height="12" rx="2" fill={C.sun} />
        </g>
      );
    case 'gate':
      return (
        <g>
          <rect x="10" y="12" width="44" height="46" rx="6" fill={C.blue} />
          <rect x="16" y="18" width="32" height="40" rx="3" fill={C.sky} />
          <circle cx="40" cy="38" r="3" fill={C.navy} />
          <circle cx="32" cy="8" r="6" fill={C.sun} />
        </g>
      );
    case 'keys':
      return (
        <g>
          <circle cx="16" cy="20" r="8" fill={C.pink} />
          <rect x="34" y="12" width="22" height="16" rx="3" fill={C.blue} />
          <path d="M26 54c-3-12 2-18 6-18s9 4 7 16" stroke={C.mint2} strokeWidth="3" fill="none" strokeLinecap="round" />
        </g>
      );
    case 'cave':
      return (
        <g>
          <path d="M4 56Q4 8 32 8T60 56z" fill="#a8743f" />
          <path d="M16 56Q16 24 32 24T48 56z" fill="#3b2412" />
          <circle cx="30" cy="50" r="4" fill={C.sun} />
          <circle cx="37" cy="52" r="3" fill={C.sun} />
        </g>
      );
    case 'gear':
      return (
        <g>
          <g fill={C.purple}>
            {Array.from({ length: 8 }, (_, i) => (
              <rect key={i} x="28" y="4" width="8" height="12" rx="2" transform={`rotate(${i * 45} 32 32)`} />
            ))}
          </g>
          <circle cx="32" cy="32" r="18" fill={C.purple} />
          <circle cx="32" cy="32" r="7" fill={C.white} />
        </g>
      );
    case 'pics':
      return (
        <g>
          <rect x="6" y="10" width="24" height="22" rx="5" fill={C.sun} />
          <rect x="34" y="10" width="24" height="22" rx="5" fill={C.mint} />
          <rect x="6" y="36" width="24" height="22" rx="5" fill={C.sky} />
          <rect x="34" y="36" width="24" height="22" rx="5" fill={C.pink} />
        </g>
      );
    case 'chat':
      return (
        <g>
          <rect x="16" y="4" width="32" height="56" rx="7" fill={C.navy} />
          <rect x="20" y="12" width="24" height="36" rx="3" fill={C.white} />
          <rect x="23" y="16" width="14" height="6" rx="3" fill={C.coral} />
          <rect x="27" y="26" width="14" height="6" rx="3" fill={C.blue} />
          <path d="M44 38l12 18H32z" fill={C.sun} stroke={C.navy} strokeWidth="2" />
          <rect x="43" y="44" width="2" height="6" fill={C.navy} />
        </g>
      );
    case 'castle':
      return (
        <g>
          <rect x="10" y="22" width="44" height="36" fill="#b9c6dd" />
          <path d="M10 22v-8h6v4h6v-4h6v4h8v-4h6v4h6v-4h6v8z" fill="#9fb0cc" />
          <path d="M26 58v-14a6 6 0 0 1 12 0v14z" fill={C.navy} />
          <path d="M32 4v12M32 4l10 4-10 4" stroke={C.coral} strokeWidth="3" fill={C.coral} />
        </g>
      );
    case 'trophy':
      return (
        <g>
          <path d="M18 8h28v14c0 10-6 16-14 16S18 32 18 22z" fill={C.sun} />
          <path d="M18 12H8c0 10 6 14 12 14M46 12h10c0 10-6 14-12 14" stroke={C.sun2} strokeWidth="4" fill="none" />
          <rect x="28" y="38" width="8" height="10" fill={C.sun2} />
          <rect x="18" y="48" width="28" height="8" rx="3" fill={C.brown} />
        </g>
      );
    case 'game':
      return (
        <g>
          <rect x="4" y="18" width="56" height="30" rx="15" fill={C.coral} />
          <path d="M16 33h12M22 27v12" stroke={C.white} strokeWidth="4" strokeLinecap="round" />
          <circle cx="42" cy="29" r="4" fill={C.sun} />
          <circle cx="50" cy="37" r="4" fill={C.mint} />
        </g>
      );
    case 'shield':
      return (
        <g>
          <path d="M32 4L56 13V31C56 46 45 55 32 60C19 55 8 46 8 31V13Z" fill={C.blue} />
          <path d="M22 32l7 7 14-15" stroke={C.white} strokeWidth="6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      );
    case 'lock':
      return (
        <g>
          <rect x="14" y="28" width="36" height="28" rx="6" fill={C.sun2} />
          <path d="M22 28v-8a10 10 0 0 1 20 0v8" stroke={C.sun2} strokeWidth="6" fill="none" />
          <circle cx="32" cy="42" r="4" fill={C.navy} />
        </g>
      );
    case 'share':
      return (
        <g>
          <path d="M8 14h48v30H30l-12 10v-10H8z" fill={C.mint} />
          <path d="M20 26h24M20 34h16" stroke={C.white} strokeWidth="4" strokeLinecap="round" />
        </g>
      );
    case 'target':
      return (
        <g>
          <circle cx="32" cy="32" r="24" fill={C.coral} />
          <circle cx="32" cy="32" r="16" fill={C.white} />
          <circle cx="32" cy="32" r="8" fill={C.coral} />
          <path d="M32 32 L54 10 M48 10 h6 v6" stroke={C.navy} strokeWidth="4" strokeLinecap="round" fill="none" />
        </g>
      );
    case 'map':
      return (
        <g>
          <path d="M6 14 L22 8 L42 14 L58 8 V50 L42 56 L22 50 L6 56 Z" fill={C.cream} stroke={C.brown} strokeWidth="2" />
          <path d="M22 8 V50 M42 14 V56" stroke={C.brown} strokeWidth="2" opacity=".5" />
          <path d="M12 42 C20 30 28 40 34 28 S48 22 52 18" stroke={C.coral} strokeWidth="3" strokeDasharray="4 3" fill="none" />
          <circle cx="52" cy="18" r="4" fill={C.mint} />
        </g>
      );
    default:
      return <circle cx="32" cy="32" r="22" fill={C.grey} />;
  }
}

export function ThingIcon({ id, size = 48, label }: { id: string; size?: number; label?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true}>
      <Thing id={id} />
    </svg>
  );
}

export const STATION_ICON: Record<string, string> = { secrets: 'chest', identity: 'gate', keys: 'keys', alibaba: 'cave', factory: 'gear', pictures: 'pics', message: 'chat' };
export const STATION_COLOR: Record<string, string> = { secrets: '#ffb347', identity: '#4d93ff', keys: '#3ec7a0', alibaba: '#e0a35c', factory: '#9b6bff', pictures: '#ff8fd0', message: '#ff6b6b' };
