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
