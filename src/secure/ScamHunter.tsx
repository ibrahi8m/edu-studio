import { useEffect, useState } from 'react';
import { Lightbulb, Search } from 'lucide-react';
import { confetti, play, praise } from './fx';

/* ───────── صائد الاحتيال: find the five warning signs in each fake message ───────── */
/* All names, numbers and links are invented for the game. */

type Flag = { id: string; why: string };
type Piece = string | { flag: string; text: string };
interface Round {
  kind: 'sms' | 'mail' | 'site';
  title: string;
  flags: Flag[];
  from?: Piece[];
  subject?: Piece[];
  body: Piece[][];
  action?: Piece[];
  url?: Piece[];
}

const ROUNDS: Round[] = [
  {
    kind: 'sms',
    title: 'رسالة نصية',
    flags: [
      { id: 'num', why: 'رقم غريب وطويل، وليس رقم البنك المعروف.' },
      { id: 'urgent', why: 'الاستعجال والتهديد بإغلاق الحساب خدعة ليضغطوا عليك.' },
      { id: 'link', why: 'رابط غريب لا يشبه موقع البنك الحقيقي.' },
      { id: 'pin', why: 'البنك لا يطلب رمز البطاقة السري أبدًا.' },
      { id: 'spell', why: 'أخطاء إملائية: الجهات الرسمية تكتب بعناية.' },
    ],
    from: [{ flag: 'num', text: '+00 7781 220 9934 51' }],
    body: [
      ['عميلنا العزيز، ', { flag: 'urgent', text: 'سيتم ايقاف حسابك خلال ساعة واحدة!' }],
      ['لتفعيله ادخل هنا: ', { flag: 'link', text: 'bank-nakhla.verify-now.xyz' }],
      ['و ', { flag: 'pin', text: 'اكتب رقم بطاقتك ورمزها السري' }, ' ', { flag: 'spell', text: 'فورن لتجنب الغرامه' }],
    ],
  },
  {
    kind: 'mail',
    title: 'بريد إلكتروني',
    flags: [
      { id: 'sender', why: 'عنوان المرسل غريب ومليء بالأرقام.' },
      { id: 'prize', why: 'جائزة لم تشارك في مسابقتها؟ عرض أجمل من أن يكون حقيقيًا.' },
      { id: 'secret', why: 'يطلبون منك أن تخفي الأمر عن أهلك: علامة خطر كبيرة.' },
      { id: 'data', why: 'يطلبون عنوان البيت ورقم الهوية: معلومات شخصية سرية.' },
      { id: 'attach', why: 'ملف تنزيل غريب (.exe) قد يكون برنامجًا ضارًا.' },
    ],
    from: [{ flag: 'sender', text: 'prize.winner.8812@free-gifts-99.co' }],
    subject: [{ flag: 'prize', text: 'مبروك! ربحت جهاز لوحي مجانًا 🎁' }],
    body: [
      ['مرحبًا، تم اختيارك من بين مليون شخص لتربح الجائزة.'],
      [{ flag: 'secret', text: 'لا تخبر والديك حتى تصلك المفاجأة.' }],
      ['أرسل لنا ', { flag: 'data', text: 'عنوان بيتك ورقم هويتك' }, ' لنرسلها لك.'],
    ],
    action: [{ flag: 'attach', text: '📎 استلم-الجائزة.exe' }],
  },
  {
    kind: 'site',
    title: 'صفحة دخول',
    flags: [
      { id: 'domain', why: 'اسم الموقع مكتوب خطأ (sadeeqi بدل sadiqi): موقع مقلّد.' },
      { id: 'nolock', why: 'لا يوجد قفل https: الاتصال غير آمن.' },
      { id: 'popup', why: 'نافذة تقول إن جهازك مصاب: تخويف لتضغط بسرعة.' },
      { id: 'extra', why: 'صفحة الدخول لا تحتاج كلمة مرور بريدك ولا هاتف أمك.' },
      { id: 'timer', why: 'عدّاد تنازلي ليجعلك تتسرّع ولا تفكّر.' },
    ],
    url: [{ flag: 'nolock', text: 'http://' }, { flag: 'domain', text: 'www.sadeeqi-login.net' }],
    body: [
      ['شبكة صديقي · تسجيل الدخول'],
      [{ flag: 'popup', text: '⚠ جهازك مصاب بـ 5 فيروسات! سجّل الدخول لإصلاحه' }],
      ['اسم المستخدم', '|', 'كلمة المرور'],
      [{ flag: 'extra', text: 'كلمة مرور بريدك الإلكتروني + رقم هاتف أمك' }],
      [{ flag: 'timer', text: 'العرض ينتهي خلال 00:59' }],
    ],
  },
];

export function ScamHunter({ onFinish }: { onFinish: (found: number, total: number) => void }) {
  const [r, setR] = useState(0);
  const [found, setFound] = useState<string[]>([]);
  const [total, setTotal] = useState(0);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [miss, setMiss] = useState<{ x: number; y: number } | null>(null);
  const round = ROUNDS[r];
  const done = found.length === round.flags.length;

  useEffect(() => {
    if (!done) return;
    play('win');
    confetti(90);
    praise(true, 'كشفت كل الخدع!');
  }, [done]);

  const hit = (flag: string) => {
    if (found.includes(flag)) return;
    const f = round.flags.find((x) => x.id === flag)!;
    play('right');
    setFound((x) => [...x, flag]);
    setTotal((t) => t + 1);
    setMsg({ ok: true, text: f.why });
  };
  const missAt = (e: React.MouseEvent) => {
    if ((e.target as HTMLElement).closest('.sm-flag')) return;
    const box = (e.currentTarget as HTMLElement).getBoundingClientRect();
    setMiss({ x: e.clientX - box.left, y: e.clientY - box.top });
    play('tap');
    setTimeout(() => setMiss(null), 500);
  };
  const hint = () => {
    const left = round.flags.find((f) => !found.includes(f.id));
    if (!left) return;
    const el = document.querySelector<HTMLElement>(`[data-flag="${left.id}"]`);
    el?.classList.add('is-hint');
    setTimeout(() => el?.classList.remove('is-hint'), 1600);
  };
  const piece = (p: Piece, k: number) =>
    typeof p === 'string' ? (
      <span key={k}>{p}</span>
    ) : (
      <button key={k} type="button" className={`sm-flag ${found.includes(p.flag) ? 'is-found' : ''}`} data-flag={p.flag} onClick={() => hit(p.flag)} data-testid="scam-flag">
        {p.text}
      </button>
    );

  return (
    <div className="sm-game sm-scam" data-testid="scam-game">
      <div className="sm-scam-head">
        <span className="sm-kicker">
          الجولة {r + 1} من {ROUNDS.length} · {round.title}
        </span>
        <span className="sm-scam-count" data-testid="scam-count">
          <Search size={16} aria-hidden="true" /> {found.length}/{round.flags.length}
        </span>
      </div>
      <p className="sm-small-note">اضغط على كل شيء مشبوه. في كل رسالة 5 علامات خطر.</p>
      <div className={`sm-scam-card kind-${round.kind}`} onClick={missAt} key={r}>
        {miss && <span className="sm-scam-miss" style={{ left: miss.x, top: miss.y }} aria-hidden="true" />}
        {round.kind === 'site' && <div className="sm-scam-url">{round.url!.map(piece)}</div>}
        {round.kind !== 'site' && (
          <div className="sm-scam-from">
            <small>{round.kind === 'sms' ? 'من' : 'المرسل'}</small>
            <span dir="ltr">{round.from?.map(piece)}</span>
          </div>
        )}
        {round.subject && (
          <div className="sm-scam-subject">
            <small>الموضوع</small> {round.subject.map(piece)}
          </div>
        )}
        <div className="sm-scam-body">
          {round.body.map((line, i) =>
            line.length === 3 && line[1] === '|' ? (
              <div key={i} className="sm-scam-fields">
                <span>{line[0] as string}</span>
                <span>{line[2] as string}</span>
              </div>
            ) : (
              <p key={i}>{line.map(piece)}</p>
            ),
          )}
          {round.action && <div className="sm-scam-attach">{round.action.map(piece)}</div>}
        </div>
      </div>
      {msg && <p className={`sm-say ${msg.ok ? 'is-right' : 'is-wrong'}`}>✓ {msg.text}</p>}
      <div className="sm-reward-actions">
        {!done && (
          <button type="button" className="sm-btn-soft" onClick={hint} data-testid="scam-hint">
            <Lightbulb size={16} aria-hidden="true" /> تلميح
          </button>
        )}
        {done && (
          <button
            type="button"
            className="sm-cta"
            onClick={() => {
              if (r + 1 >= ROUNDS.length) onFinish(total, ROUNDS.reduce((n, x) => n + x.flags.length, 0));
              else {
                setR(r + 1);
                setFound([]);
                setMsg(null);
                play('whoosh');
              }
            }}
            data-testid="scam-next"
          >
            {r + 1 >= ROUNDS.length ? 'أنهيت الصيد!' : 'الجولة التالية'}
          </button>
        )}
      </div>
    </div>
  );
}

export const SCAM_TOTAL = ROUNDS.reduce((n, x) => n + x.flags.length, 0);
