import { Gamepad2, Images, WifiOff } from 'lucide-react';
import { TeacherArt, Tatreez } from './art';
import { Wordmark } from '../components/Brand';

export const PRODUCT = 'IBRAHI8M SECURE ME';
export const PRODUCT_SUB = 'SECURE ME';
export const TAGLINE = 'رحلة تفاعلية في أمن وحماية المعلومات · تكنولوجيا الصف السادس';

export function SmWordmark({ size = 'md' }: { size?: 'sm' | 'md' | 'lg' | 'xl' }) {
  return (
    <span className="sm-wordmark" aria-label={PRODUCT} role="img">
      <Wordmark size={size} />
      <span className="brand-sub sm-sub" dir="ltr" aria-hidden="true">
        {PRODUCT_SUB}
      </span>
    </span>
  );
}

/** The indigo welcome panel beside every sign-in form. */
export function AuthAside() {
  return (
    <aside className="sm-aside" aria-label={PRODUCT}>
      <Tatreez className="sm-aside-band" />
      <div className="sm-aside-top">
        <span className="sm-aside-name" dir="ltr">
          IBRAHI8M <b>SECURE ME</b>
        </span>
        <h2>تعلّم كيف تحمي معلوماتك</h2>
        <p>رحلة تفاعلية في أمن وحماية المعلومات لطلاب الصف السادس.</p>
      </div>
      <TeacherArt size={170} />
      <ul className="sm-aside-list">
        <li>
          <Gamepad2 size={18} aria-hidden="true" /> 7 محطات بألعاب قصيرة
        </li>
        <li>
          <Images size={18} aria-hidden="true" /> الطالب يصنع بطاقة حارس ويدخل
        </li>
        <li>
          <WifiOff size={18} aria-hidden="true" /> يعمل بدون إنترنت
        </li>
      </ul>
      <p className="sm-aside-credit">إعداد: إبراهيم سمير الخطيب · إشراف: أ.د. مجدي عقل</p>
    </aside>
  );
}
